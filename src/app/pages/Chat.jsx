import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { CANDIDATE_DATES, FARM, FIELD } from '../data/demo.js'
import { toEnDigits } from '../lib/format.js'
import { sleep, useApp } from '../store.jsx'
import { Badge, KbQuote, SourceLink, levelTone, useLevelLabel } from '../ui/kit.jsx'
import { Sparkline } from '../ui/charts.jsx'

/* Scripted agent — the same tool calls the real LLM loop would make
   (spec §3.3), with replies built only from tool results. */

const R = (s) => new RegExp(s.normalize('NFC'), 'i')
const INTENTS = [
  ['whatif', R('what if|what happens if|যদি|হলে কী|কম হলে|বেশি হলে')],
  ['fertilizer', R('urea|fertili[sz]|সার|ইউরিয়া')],
  ['irrigate', R('irrigat|water|pump|সেচ|পানি')],
  ['disease', R('disease|blast|spot|leaf|pest|insect|রোগ|পাতা|ব্লাস্ট|পোকা|বালাই')],
  ['flood', R('flood|river|বন্যা|নদী')],
  ['risk', R('sow|transplant|plant|when.*(rice|boro)|risk|রোপণ|বপন|লাগাব|ঝুঁকি|কবে')],
  ['health', R('health|ndvi|satellite|green|how is my|স্বাস্থ্য|স্যাটেলাইট|সবুজ|কেমন')],
  ['money', R('earn|profit|money|cost|income|লাভ|খরচ|টাকা|আয়')],
]
const detect = (t) => INTENTS.find(([, re]) => re.test(t.normalize('NFC')))?.[0] ?? 'fallback'

const SUGGEST = [
  ['Should I irrigate today?', 'আজ কি সেচ দেব?'],
  ['When should I apply urea?', 'ইউরিয়া কখন দেব?'],
  ['Is there disease near me?', 'আশেপাশে কি রোগ আছে?'],
  ['Will there be a flood?', 'বন্যা হবে কি?'],
  ['How much will I earn?', 'কত লাভ হবে?'],
  ['What if rain is 30% less?', 'বৃষ্টি ৩০% কম হলে কী হবে?'],
  ['How is my crop doing?', 'আমার ফসল কেমন আছে?'],
  ['When is the safest time to transplant?', 'কবে রোপণ করা সবচেয়ে নিরাপদ?'],
]

function parseWhatIf(t) {
  const s = toEnDigits(t).normalize('NFC')
  const m = s.match(/(\d+(?:\.\d+)?)\s*%/)
  const less = R('less|lower|fall|drop|down|cut|কম|কমে|কমলে').test(s)
  const more = R('more|higher|rise|up|বেশি|বাড়ে|বাড়লে').test(s)
  const field = R('rain|বৃষ্টি').test(s) ? 'rain' : R('budget|বাজেট|money|টাকা').test(s) ? 'budget' : R('price|দাম').test(s) ? 'price' : null
  if (!m || !field || (!less && !more)) return { field, missing: true }
  const v = (+m[1] / 100) * (less ? -1 : 1)
  return { field, value: v }
}

export default function Chat({ query }) {
  const app = useApp()
  const { fmt, callTool, thought, substitution, setTraceOpen } = app
  const L = fmt.L
  const level = useLevelLabel()
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const end = useRef(null)
  const asked = useRef(null)

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [msgs, busy])

  const reply = (m) => setMsgs((x) => [...x, { who: 'bot', ...m }])
  const think = (en, bn) => thought(en, bn, 'chat')
  const call = (name, params) => callTool(name, params, { session: 'chat' })

  const scripts = {
    async irrigate() {
      think('Question about irrigation → need forecast rain/ET₀ and the field water balance', 'সেচের প্রশ্ন → বৃষ্টি/ET₀ পূর্বাভাস ও জমির পানির হিসাব দরকার')
      const wx = await call('get_weather', { lat: FARM.lat, lon: FARM.lon, days: 16 })
      const fri = wx.result.daily[1]
      think('Model drafted plan_irrigation with rain_mm=5 — checking against get_weather', 'মডেল plan_irrigation-এ rain_mm=5 দিয়েছে — get_weather-এর সাথে মেলাচ্ছি')
      await sleep(300)
      substitution('plan_irrigation', 'rain_mm', 5, fri.precipitation_sum)
      const ir = await call('plan_irrigation', { field_id: FIELD.id, days: 7, rain_mm: fri.precipitation_sum })
      const r = ir.result
      const today = r.days[0]
      const next = r.days.find((d) => d.action === 'irrigate')
      reply({
        en: (fmt) => `No, not today. Your AWD tube is at ${today.level_start_cm} cm, and ${fri.precipitation_sum} mm of rain is forecast for ${fmt.date(fri.date, { weekday: 'long' })} — that refills the field for free. Next irrigation: ${fmt.date(next.date, { weekday: 'long', day: 'numeric', month: 'short' })}.`,
        bn: (fmt) => `না, আজ নয়। আপনার AWD পাইপে পানি ${fmt.num(today.level_start_cm, 1)} সেমি, আর ${fmt.date(fri.date, { weekday: 'long' })} ${fmt.num(fri.precipitation_sum)} মিমি বৃষ্টির পূর্বাভাস — বিনা খরচে জমি ভরে যাবে। পরের সেচ: ${fmt.date(next.date, { weekday: 'long', day: 'numeric', month: 'short' })}।`,
        card: { kind: 'week', days: r.days },
        tool: 'plan_irrigation',
        link: ['/app/water', 'Water plan', 'সেচ পরিকল্পনা'],
      })
    },
    async fertilizer() {
      think('Urea timing depends on the schedule and rain in the next 48 h', 'ইউরিয়ার সময় নির্ভর করে তালিকা ও পরের ৪৮ ঘণ্টার বৃষ্টির ওপর')
      const f = await call('build_fertilizer_schedule', { crop: 'boro_rice', area_acres: FARM.size_acres, soil: 'loam', ph: 5.9 })
      await call('get_weather', { lat: FARM.lat, lon: FARM.lon, days: 16 })
      const kb = await call('search_knowledge', { topic: 'urea_rain', query: 'urea before heavy rain', crop: 'rice' })
      const u = f.result.applications.find((a) => a.id === 'urea2')
      reply({
        en: (fmt) => `Apply urea dose 2 on ${fmt.date(u.date, { weekday: 'long', day: 'numeric', month: 'short' })} — ${u.items[0][1]} kg on the whole plot. It was due ${fmt.date(u.planned)}, but heavy rain that day would wash it away.`,
        bn: (fmt) => `ইউরিয়ার ২য় কিস্তি দিন ${fmt.date(u.date, { weekday: 'long', day: 'numeric', month: 'short' })} — পুরো জমিতে ${fmt.num(u.items[0][1])} কেজি। দেওয়ার কথা ছিল ${fmt.date(u.planned)}, কিন্তু সেদিনের ভারী বৃষ্টিতে ধুয়ে যেত।`,
        kb: kb.result.chunks[0],
        tool: 'build_fertilizer_schedule',
        link: ['/app/fertilizer', 'Full schedule', 'পুরো তালিকা'],
      })
    },
    async disease() {
      think('Check nearby outbreak reports, stage-based pest risk and the IPM guide', 'কাছের রোগের রিপোর্ট, ধাপভিত্তিক বালাই ঝুঁকি ও আইপিএম নির্দেশিকা দেখি')
      const ob = await call('get_outbreaks', { lat: FARM.lat, lon: FARM.lon, radius_km: 10, days: 14 })
      const pr = await call('assess_pest_risk', { field_id: FIELD.id, stage: 'tillering' })
      const kb = await call('search_knowledge', { topic: 'blast', query: 'rice blast management IPM', crop: 'rice' })
      const blast = ob.result.alerts.find((a) => a.disease === 'Rice blast')
      const top = pr.result.risks[0]
      reply({
        en: (fmt) => `Yes — ${blast.n} farmers within 10 km reported rice blast in the last 14 days, and rain plus cool nights this week favour it. Blast risk for you: ${top.level}. Take a photo of a leaf from the north-west corner and I will check it.`,
        bn: (fmt) => `হ্যাঁ — গত ১৪ দিনে ১০ কিমির মধ্যে ${fmt.num(blast.n)} জন কৃষক ব্লাস্ট রোগের খবর দিয়েছেন, আর এ সপ্তাহের বৃষ্টি ও ঠান্ডা রাত রোগটির জন্য অনুকূল। আপনার ব্লাস্ট ঝুঁকি: ${{ high: 'উচ্চ', medium: 'মাঝারি', low: 'কম' }[top.level]}। উত্তর-পশ্চিম কোণের একটি পাতার ছবি তুলুন, আমি দেখে দেব।`,
        kb: kb.result.chunks[0],
        tool: 'get_outbreaks',
        link: ['/app/disease', 'Scan a leaf', 'পাতা স্ক্যান করুন'],
      })
    },
    async flood() {
      think('Flood question → 30-day GloFAS river discharge vs. historical percentiles', 'বন্যার প্রশ্ন → ৩০ দিনের GloFAS নদীর প্রবাহ বনাম ঐতিহাসিক পার্সেন্টাইল')
      const f = await call('get_flood_outlook', { lat: FARM.lat, lon: FARM.lon, days: 30 })
      const r = f.result
      reply({
        en: (fmt) => `Not a flood warning — a “watch”. The river near you may rise above its usual March level around ${fmt.date(r.first_cross_date)} (peak about ${r.peak.discharge} m³/s). Your rice will be at ${r.stage_on_date.en.toLowerCase()} then. Keep drains and bund outlets clear.`,
        bn: (fmt) => `বন্যার সতর্কতা নয় — “নজর রাখুন” পর্যায়। ${fmt.date(r.first_cross_date)}-এর দিকে কাছের নদীর পানি মার্চের স্বাভাবিক মাত্রার ওপরে উঠতে পারে (সর্বোচ্চ প্রায় ${fmt.num(r.peak.discharge, 1)} m³/s)। তখন ধানে ${r.stage_on_date.bn} হবে। নালা ও আইলের মুখ খোলা রাখুন।`,
        card: { kind: 'spark', values: r.forecast.map((x) => x.discharge), color: '#2a6f97', badge: r.level },
        tool: 'get_flood_outlook',
        link: ['/app/flood', 'Flood details', 'বন্যার বিস্তারিত'],
      })
    },
    async risk() {
      think('Sowing-date question → replay 7 candidate dates over 30 seasons of ERA5 weather', 'রোপণের তারিখের প্রশ্ন → ৭টি তারিখ ৩০ মৌসুমের ERA5 আবহাওয়ায় পরীক্ষা')
      const r = await call('run_climate_risk', { crop: 'boro_rice', lat: FARM.lat, lon: FARM.lon, years: '1995-2024', dates: CANDIDATE_DATES })
      const o = r.result.date_options
      const rec = o.find((x) => x.date === r.result.recommended_date)
      const jan10 = o.find((x) => x.date === '2027-01-10')
      reply({
        en: (fmt) => `Transplant around ${fmt.date(rec.date, { day: 'numeric', month: 'long' })}. Over the last 30 seasons that date lost money only ${rec.losses} time${rec.losses === 1 ? '' : 's'}; Jan 10 lost ${jan10.losses} times (cold spells while seedlings are young).`,
        bn: (fmt) => `${fmt.date(rec.date, { day: 'numeric', month: 'long' })}-এর দিকে রোপণ করুন। গত ৩০ মৌসুমে ওই তারিখে মাত্র ${fmt.num(rec.losses)} বার লোকসান হয়েছে; ১০ জানুয়ারিতে ${fmt.num(jan10.losses)} বার (চারা ছোট থাকতে শৈত্যপ্রবাহ)।`,
        card: { kind: 'dates', options: o, rec: rec.date },
        tool: 'run_climate_risk',
        link: ['/app/risk', 'See the 30 seasons', '৩০ মৌসুম দেখুন'],
      })
    },
    async health() {
      think('Crop-health question → latest clear Sentinel-2 scenes, zone change vs. neighbours', 'ফসলের স্বাস্থ্য → সর্বশেষ পরিষ্কার Sentinel-2 ছবি, অংশভিত্তিক পরিবর্তন বনাম প্রতিবেশী')
      const n = await call('get_field_health', { field_id: FIELD.id })
      const r = n.result
      const nw = r.zone_change.NW
      reply({
        en: (fmt) => `Mostly growing well, but the north-west corner is ${Math.round(Math.abs(nw) * 100)}% less green than on the previous clear image, while nearby fields got ${Math.round(r.change_vs_neighbours * 100)}% greener (image ${fmt.date(r.last_clear)}). Walk there and scan a leaf.`,
        bn: (fmt) => `বেশির ভাগ ভালো বাড়ছে, তবে উত্তর-পশ্চিম কোণ আগের পরিষ্কার ছবির চেয়ে ${fmt.num(Math.round(Math.abs(nw) * 100))}% কম সবুজ, অথচ আশপাশের জমি ${fmt.num(Math.round(r.change_vs_neighbours * 100))}% বেশি সবুজ হয়েছে (ছবি ${fmt.date(r.last_clear)})। ওখানে গিয়ে একটি পাতা স্ক্যান করুন।`,
        card: { kind: 'spark', values: r.scenes.map((s) => s.ndvi_mean), color: '#01761b' },
        tool: 'get_field_health',
        link: ['/app/field', 'Field map', 'জমির মানচিত্র'],
      })
    },
    async money() {
      think('Money question → itemised cost, expected yield × seeded price', 'টাকার প্রশ্ন → খরচের হিসাব, আশা করা ফলন × নির্ধারিত দাম')
      const f = await call('compute_financials', { field_id: FIELD.id, crop: 'boro_rice', area_acres: FARM.size_acres })
      const r = f.result
      reply({
        en: (fmt) => `About ${fmt.money(r.net_profit)} profit: costs ${fmt.money(r.total_cost)}, sales ${fmt.money(r.revenue)} (${fmt.num(r.yield_kg)} kg at ৳${r.price_bdt_per_kg}/kg). The price is a seeded reference, not today’s market.`,
        bn: (fmt) => `প্রায় ${fmt.money(r.net_profit)} লাভ: খরচ ${fmt.money(r.total_cost)}, বিক্রি ${fmt.money(r.revenue)} (${fmt.num(r.yield_kg)} কেজি, ৳${fmt.num(r.price_bdt_per_kg, 2)}/কেজি)। দামটি নির্ধারিত রেফারেন্স, আজকের বাজারদর নয়।`,
        card: { kind: 'stats', items: (fmt) => [[fmt.L('Cost', 'খরচ'), fmt.money(r.total_cost)], [fmt.L('Sales', 'বিক্রি'), fmt.money(r.revenue)], [fmt.L('Profit', 'লাভ'), fmt.money(r.net_profit)]] },
        tool: 'compute_financials',
        link: ['/app/finance', 'Money details', 'টাকার বিস্তারিত'],
      })
    },
    async whatif(t) {
      const w = parseWhatIf(t)
      if (w.missing) {
        think('What-if without a number → ask; never assume one', '“যদি” প্রশ্নে সংখ্যা নেই → জিজ্ঞেস করি; নিজে ধরে নিই না')
        reply({
          en: 'How much change should I test? For example “rain 30% less” or “budget 40% less”.',
          bn: 'কতটা পরিবর্তন পরীক্ষা করব? যেমন “বৃষ্টি ৩০% কম” বা “বাজেট ৪০% কম”।',
          chips: [
            ['Rain 30% less', 'বৃষ্টি ৩০% কম হলে'],
            ['Budget 40% less', 'বাজেট ৪০% কম হলে'],
          ],
        })
        return
      }
      think(`Scenario: ${w.field} ${w.value > 0 ? '+' : ''}${Math.round(w.value * 100)}% → re-run finance + 30-season risk`, `পরিস্থিতি: ${w.field} ${Math.round(w.value * 100)}% → হিসাব ও ৩০ মৌসুমের ঝুঁকি আবার চালাই`)
      const s = await call('simulate_scenario', { rain: 0, budget: 0, price: 0, [w.field]: w.value })
      const row = (k) => s.result.rows.find((x) => x.key === k)
      const p = row('net_profit')
      const pl = row('p_loss')
      const whatEn = { rain: 'rain', budget: 'budget', price: 'price' }[w.field]
      const whatBn = { rain: 'বৃষ্টি', budget: 'বাজেট', price: 'দাম' }[w.field]
      reply({
        en: (fmt) => `With ${whatEn} ${Math.round(Math.abs(w.value) * 100)}% ${w.value < 0 ? 'lower' : 'higher'}, profit goes from ${fmt.money(p.base)} to ${fmt.money(p.now)}, and loss seasons from ${Math.round(pl.base * 30)} to ${Math.round(pl.now * 30)} of 30.`,
        bn: (fmt) => `${whatBn} ${fmt.num(Math.round(Math.abs(w.value) * 100))}% ${w.value < 0 ? 'কম' : 'বেশি'} হলে লাভ ${fmt.money(p.base)} থেকে ${fmt.money(p.now)} হবে, আর লোকসানের মৌসুম ৩০-এ ${fmt.num(Math.round(pl.base * 30))} থেকে ${fmt.num(Math.round(pl.now * 30))}।`,
        card: { kind: 'stats', items: (fmt) => [[fmt.L('Profit now', 'এখন লাভ'), fmt.money(p.base)], [fmt.L('What if', 'যদি'), fmt.money(p.now)], [fmt.L('Change', 'পরিবর্তন'), `${p.diff < 0 ? '−' : '+'}${fmt.money(Math.abs(p.diff))}`]] },
        tool: 'simulate_scenario',
        link: ['/app/finance', 'Try other what-ifs', 'অন্য “যদি” দেখুন'],
      })
    },
    async fallback() {
      think('No matching intent → offer what I can answer', 'মিলছে না → কী কী পারি তা জানাই')
      await sleep(300)
      reply({
        en: 'I can help with irrigation, fertilizer, disease, flood, the safest sowing date, crop health and money. Try one of these:',
        bn: 'সেচ, সার, রোগ, বন্যা, নিরাপদ রোপণের তারিখ, ফসলের স্বাস্থ্য আর টাকার হিসাবে সাহায্য করতে পারি। এগুলোর একটি জিজ্ঞেস করুন:',
        chips: SUGGEST.slice(0, 4),
      })
    },
  }

  async function ask(t) {
    if (!t.trim() || busy) return
    setMsgs((x) => [...x, { who: 'me', text: t }])
    setText('')
    setBusy(true)
    if (window.matchMedia('(min-width: 1280px)').matches) setTraceOpen(true) // docks beside content only on wide screens
    const intent = detect(t)
    thought(`Intent: ${intent}`, `উদ্দেশ্য: ${intent}`, 'chat')
    await sleep(250)
    await scripts[intent](t)
    setBusy(false)
  }

  useEffect(() => {
    if (query && asked.current !== query) {
      asked.current = query
      ask(query)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  const mic = async () => {
    if (listening || busy) return
    setListening(true)
    await sleep(1600)
    setListening(false)
    ask(L('Should I irrigate today?', 'আজ কি সেচ দেব?'))
  }

  return (
    <div className="chat">
      <div className="chat__log">
        {msgs.length === 0 && (
          <div className="chat__empty">
            <p className="chat__hi">{L('Ask anything about your field.', 'আপনার জমি নিয়ে যেকোনো প্রশ্ন করুন।')}</p>
            <p className="muted">{L('Every answer shows its sources. Open Proof mode to watch each step.', 'প্রতিটি উত্তরের উৎস দেখা যায়। প্রতিটি ধাপ দেখতে প্রমাণ মোড খুলুন।')}</p>
            <div className="ask-chips">
              {SUGGEST.map(([en, bn]) => (
                <button key={en} type="button" className="ask-chip" onClick={() => ask(L(en, bn))}>
                  {L(en, bn)}
                </button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={`bubble bubble--${m.who}`}>
            {m.who === 'me' ? m.text : typeof m.en === 'function' ? L(m.en(fmt), m.bn(fmt)) : L(m.en, m.bn)}
            {m.card?.kind === 'week' && (
              <div className="mini-week">
                {m.card.days.map((d) => (
                  <span key={d.date} className={`mini-week__d mini-week__d--${d.action}`}>
                    <em>{fmt.weekday(d.date)}</em>
                    <Icon name={d.action === 'irrigate' ? 'drop' : d.rain >= 5 ? 'rain' : 'sun'} size={18} />
                  </span>
                ))}
              </div>
            )}
            {m.card?.kind === 'spark' && (
              <div className="mini-spark">
                {m.card.badge && <Badge tone={levelTone(m.card.badge)}>{level(m.card.badge)}</Badge>}
                <Sparkline values={m.card.values} color={m.card.color} h={44} />
              </div>
            )}
            {m.card?.kind === 'dates' && (
              <div className="mini-dates">
                {m.card.options.map((o) => (
                  <span key={o.date} className={o.date === m.card.rec ? 'is-rec' : ''} style={{ '--h': `${Math.max(6, (o.losses / 6) * 100)}%` }}>
                    <i />
                    <em>{fmt.date(o.date)}</em>
                  </span>
                ))}
              </div>
            )}
            {m.card?.kind === 'stats' && (
              <div className="mini-stats">
                {(typeof m.card.items === 'function' ? m.card.items(fmt) : m.card.items).map(([k, v]) => (
                  <span key={k}>
                    <em>{k}</em>
                    <b>{v}</b>
                  </span>
                ))}
              </div>
            )}
            {m.kb && <KbQuote kb={m.kb} />}
            {m.chips && (
              <div className="bubble__chips">
                {m.chips.map(([en, bn]) => (
                  <button key={en} type="button" className="chip-btn" onClick={() => ask(L(en, bn))}>
                    {L(en, bn)}
                  </button>
                ))}
              </div>
            )}
            {(m.tool || m.link) && (
              <div className="bubble__foot">
                {m.tool && <SourceLink tool={m.tool} />}
                {m.link && (
                  <a href={`#${m.link[0]}`} className="link-sm">
                    {L(m.link[1], m.link[2])} <Icon name="chevronRight" size={14} />
                  </a>
                )}
              </div>
            )}
          </div>
        ))}
        {busy && (
          <div className="bubble bubble--bot bubble--typing">
            <i />
            <i />
            <i />
          </div>
        )}
        <span ref={end} />
      </div>
      <form
        className="chat__input"
        onSubmit={(e) => {
          e.preventDefault()
          ask(text)
        }}
      >
        <a href="#/app/disease" className="chat__icon" aria-label={L('Scan a leaf', 'পাতা স্ক্যান')}>
          <Icon name="camera" size={20} />
        </a>
        <input value={listening ? '' : text} onChange={(e) => setText(e.target.value)} placeholder={listening ? L('Listening… (voice demo)', 'শুনছি… (ভয়েস ডেমো)') : L('Type your question…', 'আপনার প্রশ্ন লিখুন…')} aria-label={L('Question', 'প্রশ্ন')} />
        <button type="button" className={`chat__icon chat__mic ${listening ? 'is-on' : ''}`} onClick={mic} aria-label={L('Speak', 'বলুন')}>
          <Icon name="mic" size={20} />
        </button>
        <button type="submit" className="btn btn--dark" disabled={!text.trim() || busy} aria-label={L('Send', 'পাঠান')}>
          <Icon name="send" size={18} />
        </button>
      </form>
    </div>
  )
}
