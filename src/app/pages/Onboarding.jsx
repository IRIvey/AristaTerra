import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { Veggie } from '../../components/Veggies.jsx'
import { FARM, FIELD_CENTER, FIELD_RING } from '../data/demo.js'
import { SQM_PER_ACRE, polygonAreaSqm, toAcres, toEnDigits } from '../lib/format.js'
import { sleep, useApp } from '../store.jsx'
import { Badge, Skeleton, Stat } from '../ui/kit.jsx'
import { DrawFieldMap } from '../ui/maps.jsx'

/* ── deterministic intake parser (stand-in for the LLM extraction step) ── */
// Bangla "য়" exists precomposed and decomposed; NFC folds both to one form.
const R = (src) => new RegExp(src.normalize('NFC'), 'i')
const PLACES = [
  [R('ময়মনসিংহ|mymensingh'), 'Mymensingh'],
  [R('রংপুর|rangpur'), 'Rangpur'],
  [R('বগুড়া|bogura|bogra'), 'Bogura'],
  [R('সিলেট|sylhet'), 'Sylhet'],
  [R('যশোর|jashore|jessore'), 'Jashore'],
]
const UNITS = [
  ['বিঘা|bigha', 'bigha'],
  ['একর|acres?', 'acre'],
  ['কাঠা|katha', 'katha'],
  ['শতাংশ|শতক|decimals?', 'decimal'],
  ['হেক্টর|hectares?', 'ha'],
]
const WATER = [
  [R('নলকূপ|টিউবওয়েল|tube ?well|pump|পাম্প|শ্যালো|shallow'), 'tubewell'],
  [R('খাল|নদী|canal|river'), 'canal'],
  [R('বৃষ্টি|rain ?fed|only rain'), 'rainfed'],
]

export function parseIntake(raw) {
  const t = toEnDigits(raw).normalize('NFC')
  const out = {}
  for (const [re, name] of PLACES) if (re.test(t)) out.location = name
  for (const [src, unit] of UNITS) {
    const m = t.match(R(`(\\d+(?:\\.\\d+)?)\\s*(?:${src})`))
    if (m) {
      out.size = { value: +m[1], unit }
      break
    }
  }
  if (R('বোরো|boro').test(t)) out.crop = 'boro_rice'
  else if (R('ধান|rice|paddy').test(t)) out.crop = 'rice'
  else if (R('আলু|potato').test(t)) out.crop = 'potato'
  for (const [re, w] of WATER) if (re.test(t)) out.water_source = w
  if (R('budget|বাজেট|টাকা|taka|৳|tk|হাজার|thousand').test(t)) {
    const m = t.match(R('(\\d+(?:\\.\\d+)?)\\s*(হাজার|thousand|k(?![a-z]))')) || t.match(/(?:৳|tk\.?)\s*(\d[\d,]*)/i) || t.match(R('(\\d[\\d,]{3,})\\s*(?:টাকা|taka)'))
    if (m) out.budget_bdt = Math.round(parseFloat(m[1].replace(/,/g, '')) * (m[2] ? 1000 : 1))
  }
  if (!out.budget_bdt && R('small|little|অল্প|কম|সামান্য|not much').test(t) && R('budget|বাজেট|টাকা|money|taka').test(t)) out.budget_vague = true
  return out
}

const WATER_CHIPS = [
  ['tubewell', 'Tubewell / pump', 'নলকূপ / পাম্প'],
  ['canal', 'Canal or river', 'খাল বা নদী'],
  ['rainfed', 'Only rain', 'শুধু বৃষ্টি'],
]

function Steps({ step }) {
  const { fmt } = useApp()
  const names = [
    ['Language', 'ভাষা'],
    ['Your farm', 'আপনার খামার'],
    ['Draw field', 'জমি আঁকুন'],
    ['Soil', 'মাটি'],
    ['Your plan', 'পরিকল্পনা'],
  ]
  return (
    <ol className="ob-steps">
      {names.map(([en, bn], i) => (
        <li key={en} className={i < step ? 'is-done' : i === step ? 'is-now' : ''}>
          <span>{i < step ? <Icon name="check" size={14} /> : fmt.num(i + 1)}</span>
          <em>{fmt.L(en, bn)}</em>
        </li>
      ))}
    </ol>
  )
}

/* ── Step 1: chat intake ─────────────────────────────────────────────── */
function Intake({ onDone }) {
  const { fmt, callTool, thought, setTraceOpen } = useApp()
  const L = fmt.L
  const [msgs, setMsgs] = useState([{ who: 'bot', en: 'Assalamu alaikum! Tell me about your farm in your own words — where it is, how big, and what you want to grow.', bn: 'আসসালামু আলাইকুম! নিজের ভাষায় আপনার খামারের কথা বলুন — কোথায়, কত বড়, কী চাষ করতে চান।' }])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [p, setP] = useState({})
  const [ask, setAsk] = useState('first') // first | water | budget | budget_number | done
  const end = useRef(null)
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [msgs, busy])

  const bot = (en, bn, extra) => setMsgs((m) => [...m, { who: 'bot', en, bn, ...extra }])
  const S = 'intake'

  async function handle(raw) {
    if (!raw.trim() || busy) return
    setMsgs((m) => [...m, { who: 'me', text: raw }])
    setText('')
    setBusy(true)
    if (window.matchMedia('(min-width: 1280px)').matches) setTraceOpen(true) // docks beside content only on wide screens
    const got = parseIntake(raw)
    const next = { ...p }
    thought(`Extract farm facts from: “${raw}”`, `বার্তা থেকে খামারের তথ্য বের করছি: “${raw}”`, S)
    await sleep(500)
    const found = Object.keys(got).filter((k) => k !== 'budget_vague')
    thought(found.length ? `Found: ${found.join(', ')}` : 'No new facts found', found.length ? `পাওয়া গেছে: ${found.join(', ')}` : 'নতুন তথ্য পাওয়া যায়নি', S)

    if (got.location && !next.location) {
      const g = await callTool('geocode_location', { name: got.location, country: 'BD' }, { session: S, fresh: true })
      next.location = got.location
      next.lat = g.result.lat
      next.lon = g.result.lon
    }
    if (got.size && !next.size) {
      const c = await callTool('convert_units', got.size, { session: S, fresh: true })
      next.size = got.size
      next.size_acres = c.result.acres
    }
    if (got.crop) next.crop = got.crop
    if (got.water_source) next.water_source = got.water_source
    if (got.budget_bdt) next.budget_bdt = got.budget_bdt

    const fresh = Object.fromEntries(Object.entries(next).filter(([k, v]) => p[k] !== v))
    if (Object.keys(fresh).length) await callTool('update_farm_profile', fresh, { session: S, fresh: true })
    setP(next)

    // what is still missing? ask one thing at a time
    if (!next.location || !next.size) {
      thought('Missing location or size → ask', 'জায়গা বা আকার নেই → জিজ্ঞেস করি', S)
      bot(
        !next.location ? 'Which district or upazila is your land in?' : 'How much land? You can say bigha, katha, decimal or acre.',
        !next.location ? 'আপনার জমি কোন জেলা বা উপজেলায়?' : 'কতটুকু জমি? বিঘা, কাঠা, শতাংশ বা একরে বলতে পারেন।',
      )
      setAsk('first')
    } else if (!next.water_source) {
      thought('Missing water_source → ask with choices', 'পানির উৎস নেই → বিকল্পসহ জিজ্ঞেস করি', S)
      bot(
        `Got it: ${next.location}, ${next.size.value} ${next.size.unit} (${next.size_acres} acre). How do you water the land?`,
        `বুঝেছি: ${next.location === 'Mymensingh' ? 'ময়মনসিংহ' : next.location}, ${fmt.num(next.size.value)} ${next.size.unit === 'bigha' ? 'বিঘা' : next.size.unit} (${fmt.num(next.size_acres, 2)} একর)। জমিতে পানি দেন কীভাবে?`,
        { chips: 'water' },
      )
      setAsk('water')
    } else if (!next.budget_bdt) {
      if (got.budget_vague) {
        thought('Budget is vague (“small”) → never invent a number; ask for one', 'বাজেট অস্পষ্ট (“কম”) → নিজে সংখ্যা বানাব না; সংখ্যা জিজ্ঞেস করি', S)
        bot('I don’t want to guess your money. Roughly how many taka can you spend this season? Even “25 thousand” is fine.', 'আপনার টাকা আমি আন্দাজ করতে চাই না। এ মৌসুমে মোটামুটি কত টাকা খরচ করতে পারবেন? “২৫ হাজার” বললেও চলবে।', { chips: 'budget' })
        setAsk('budget_number')
      } else {
        thought('Missing budget → ask', 'বাজেট নেই → জিজ্ঞেস করি', S)
        bot('How much money can you spend on this crop?', 'এই ফসলে কত টাকা খরচ করতে পারবেন?', { chips: 'budget' })
        setAsk('budget')
      }
    } else {
      thought('Profile complete → next: draw the field', 'প্রোফাইল সম্পূর্ণ → এবার জমি আঁকা', S)
      bot('Thank you! Your farm profile is ready. Now let’s mark the field on the map.', 'ধন্যবাদ! আপনার খামারের প্রোফাইল তৈরি। এবার মানচিত্রে জমিটা চিহ্নিত করি।', { done: true })
      setAsk('done')
    }
    setBusy(false)
  }

  const demoLine = L('I have 2 bigha of land in Mymensingh, I want to grow Boro rice', 'আমার ময়মনসিংহে ২ বিঘা জমি আছে, বোরো ধান করতে চাই')
  const waterLbl = { tubewell: L('Tubewell', 'নলকূপ'), canal: L('Canal', 'খাল'), rainfed: L('Rain-fed', 'বৃষ্টিনির্ভর') }

  return (
    <div className="ob-intake">
      <div className="ob-chat">
        <div className="ob-chat__log">
          {msgs.map((m, i) => (
            <div key={i} className={`bubble bubble--${m.who}`}>
              {m.who === 'me' ? m.text : L(m.en, m.bn)}
              {m.chips === 'water' && ask === 'water' && i === msgs.length - 1 && (
                <div className="bubble__chips">
                  {WATER_CHIPS.map(([k, en, bn]) => (
                    <button key={k} type="button" className="chip-btn" onClick={() => handle(L(en, bn))}>
                      {L(en, bn)}
                    </button>
                  ))}
                </div>
              )}
              {m.chips === 'budget' && (ask === 'budget' || ask === 'budget_number') && i === msgs.length - 1 && (
                <div className="bubble__chips">
                  {ask === 'budget' && (
                    <button type="button" className="chip-btn" onClick={() => handle(L('Only a small budget', 'বাজেট অল্প'))}>
                      {L('Only a small budget', 'বাজেট অল্প')}
                    </button>
                  )}
                  <button type="button" className="chip-btn" onClick={() => handle(L('30 thousand taka', '৩০ হাজার টাকা'))}>
                    {L('30 thousand taka', '৩০ হাজার টাকা')}
                  </button>
                </div>
              )}
              {m.done && (
                <button type="button" className="btn btn--ok bubble__cta" onClick={() => onDone(p)}>
                  {L('Draw my field', 'জমি আঁকি')} <Icon name="arrow" size={16} />
                </button>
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
        {msgs.length === 1 && (
          <button type="button" className="ob-demo-line" onClick={() => handle(demoLine)}>
            <Icon name="mic" size={16} /> {L('Try:', 'চেষ্টা করুন:')} “{demoLine}”
          </button>
        )}
        <form
          className="ob-chat__input"
          onSubmit={(e) => {
            e.preventDefault()
            handle(text)
          }}
        >
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={L('Type or speak…', 'লিখুন বা বলুন…')} aria-label={L('Message', 'বার্তা')} disabled={ask === 'done'} />
          <button type="submit" className="btn btn--dark" disabled={!text.trim() || busy} aria-label={L('Send', 'পাঠান')}>
            <Icon name="send" size={18} />
          </button>
        </form>
      </div>
      <aside className="ob-profile">
        <p className="ob-profile__title">{L('Farm profile', 'খামারের প্রোফাইল')}</p>
        <dl>
          {[
            ['location', L('Location', 'জায়গা'), p.location && (fmt.bn && p.location === 'Mymensingh' ? 'ময়মনসিংহ' : p.location)],
            ['size', L('Land', 'জমি'), p.size && `${fmt.num(p.size.value)} ${p.size.unit === 'bigha' ? L('bigha', 'বিঘা') : p.size.unit} = ${fmt.num(p.size_acres, 2)} ${L('acre', 'একর')}`],
            ['crop', L('Crop', 'ফসল'), p.crop && (p.crop === 'boro_rice' ? L('Boro rice', 'বোরো ধান') : p.crop)],
            ['water', L('Water', 'পানি'), p.water_source && waterLbl[p.water_source]],
            ['budget', L('Budget', 'বাজেট'), p.budget_bdt && fmt.money(p.budget_bdt)],
          ].map(([k, label, v]) => (
            <div key={k} className={v ? 'is-set' : ''}>
              <dt>{label}</dt>
              <dd>{v || <span className="muted">{L('not yet', 'এখনো নয়')}</span>}</dd>
            </div>
          ))}
        </dl>
        <p className="hint">{L('Every value comes from what you said. Nothing is filled in for you.', 'প্রতিটি তথ্য আপনার কথা থেকে। নিজে থেকে কিছু বসানো হয় না।')}</p>
      </aside>
    </div>
  )
}

/* ── Step 2: draw field ──────────────────────────────────────────────── */
function DrawStep({ stated, onDone }) {
  const { fmt, callTool } = useApp()
  const L = fmt.L
  const [pts, setPts] = useState([])
  const acres = pts.length >= 3 ? polygonAreaSqm(pts) / SQM_PER_ACRE : 0
  const statedAcres = stated ?? FARM.size_acres
  const diff = acres ? (acres - statedAcres) / statedAcres : 0
  const save = async () => {
    await callTool('update_farm_profile', { field_polygon: `${pts.length} points`, area_acres_calc: +acres.toFixed(2) }, { session: 'intake', fresh: true })
    onDone()
  }
  return (
    <div className="ob-draw">
      <div className="ob-draw__map">
        <DrawFieldMap center={FIELD_CENTER} points={pts} onAdd={(p) => setPts((x) => [...x, p])} height={420} />
        <div className="ob-draw__tools">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPts((x) => x.slice(0, -1))} disabled={!pts.length}>
            <Icon name="undo" size={15} /> {L('Undo', 'ফিরুন')}
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPts([])} disabled={!pts.length}>
            <Icon name="close" size={15} /> {L('Clear', 'মুছুন')}
          </button>
          <button type="button" className="btn btn--dark btn--sm" onClick={() => setPts(FIELD_RING)}>
            <Icon name="map" size={15} /> {L('Use demo field', 'ডেমো জমি নিন')}
          </button>
        </div>
      </div>
      <div className="ob-draw__side">
        <h3>{L('Tap the corners of your field', 'জমির কোণগুলোতে ট্যাপ করুন')}</h3>
        <p className="muted">{L('Satellite view. Zoom in until you can see the bunds (আইল), then tap each corner. We watch only this shape from space.', 'স্যাটেলাইট ছবি। আইল দেখা না যাওয়া পর্যন্ত জুম করুন, তারপর প্রতিটি কোণে ট্যাপ করুন। মহাকাশ থেকে শুধু এই অংশটাই দেখা হবে।')}</p>
        <div className="stats-row">
          <Stat label={L('Corners', 'কোণ')} value={fmt.num(pts.length)} />
          <Stat label={L('Drawn area', 'আঁকা জমি')} value={acres ? `${fmt.num(acres, 2)} ${L('acre', 'একর')}` : '—'} />
          <Stat label={L('You said', 'আপনি বলেছেন')} value={`${fmt.num(statedAcres, 2)} ${L('acre', 'একর')}`} />
        </div>
        {acres > 0 &&
          (Math.abs(diff) <= 0.25 ? (
            <p className="ob-ok">
              <Icon name="check" size={16} /> {L(`Matches what you told us (${fmt.signed(Math.round(diff * 100))}%).`, `আপনার বলা মাপের সাথে মিলছে (${fmt.signed(Math.round(diff * 100))}%)।`)}
            </p>
          ) : (
            <p className="ob-warn">
              <Icon name="alert" size={16} /> {L(`Drawn area is ${fmt.signed(Math.round(diff * 100))}% off what you said. Check the corners — or keep it, we will use the drawing.`, `আঁকা জমি আপনার বলা মাপ থেকে ${fmt.signed(Math.round(diff * 100))}% আলাদা। কোণগুলো দেখুন — বা রেখে দিন, আঁকাটাই ব্যবহার হবে।`)}
            </p>
          ))}
        <button type="button" className="btn btn--ok btn--block" disabled={pts.length < 3} onClick={save}>
          {L('Save field', 'জমি সংরক্ষণ')} <Icon name="arrow" size={16} />
        </button>
      </div>
    </div>
  )
}

/* ── Step 3: soil ────────────────────────────────────────────────────── */
function SoilStep({ onDone }) {
  const { fmt, callTool, setSoil } = useApp()
  const L = fmt.L
  const [r, setR] = useState(null)
  useEffect(() => {
    callTool('get_soil_profile', { lat: FARM.lat, lon: FARM.lon, depths: ['0-5cm', '5-15cm'] }, { session: 'intake' }).then((o) => setR(o.result))
  }, [callTool])
  const pick = async (cls) => {
    setSoil({ status: cls === 'loam' ? 'confirmed' : 'corrected', farmer_class: cls })
    await callTool('update_farm_profile', { soil_class: cls, soil_source: cls === 'loam' ? 'soilgrids_confirmed' : 'farmer_stated' }, { session: 'intake', fresh: true })
    onDone()
  }
  if (!r) return <Skeleton h={280} label={L('Reading the soil map (ISRIC SoilGrids)…', 'মাটির মানচিত্র পড়ছি (ISRIC SoilGrids)…')} />
  return (
    <div className="ob-soil">
      <div className="ob-soil__card">
        <Veggie kind="seedling" size={72} />
        <h3>{L('Your soil looks loamy (দোআঁশ) and slightly acidic.', 'আপনার মাটি দোআঁশ ও সামান্য অম্লীয় মনে হচ্ছে।')}</h3>
        <div className="stats-row">
          <Stat label="pH" value={fmt.num(r.ph, 1)} />
          <Stat label={L('Clay', 'কাদা')} value={`${fmt.num(r.clay_pct, 1)}%`} />
          <Stat label={L('Sand', 'বালি')} value={`${fmt.num(r.sand_pct, 1)}%`} />
        </div>
        <p className="hint">{L(r.confidence_note, 'আনুমানিক মান — ২৫০ মি মাটির মানচিত্র থেকে, ল্যাব পরীক্ষা নয়।')}</p>
      </div>
      <div className="ob-soil__ask">
        <p>
          <b>{L('Does that sound right?', 'ঠিক মনে হচ্ছে?')}</b> {L('Loam feels smooth and a little gritty when wet.', 'ভেজা দোআঁশ মাটি মসৃণ ও একটু খসখসে লাগে।')}
        </p>
        <div className="choice">
          <button type="button" className="choice__btn is-on" onClick={() => pick('loam')}>
            {L('Yes, loam', 'হ্যাঁ, দোআঁশ')}
          </button>
          <button type="button" className="choice__btn" onClick={() => pick('clay')}>
            {L('No — sticky clay', 'না — এঁটেল')}
          </button>
          <button type="button" className="choice__btn" onClick={() => pick('sandy')}>
            {L('No — sandy', 'না — বেলে')}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Step 4: plan ────────────────────────────────────────────────────── */
function PlanStep() {
  const { fmt, callTool } = useApp()
  const L = fmt.L
  const [crops, setCrops] = useState(null)
  const [risk, setRisk] = useState(null)
  useEffect(() => {
    callTool('recommend_crops', { season: 'boro', soil: 'loam', water: 'tubewell', budget_bdt: FARM.budget_bdt }, { session: 'intake' }).then((o) => setCrops(o.result.options))
    callTool('run_climate_risk', { crop: 'boro_rice', lat: FARM.lat, lon: FARM.lon, years: '1995-2024', dates: ['2026-12-31', '2027-01-05', '2027-01-10', '2027-01-15', '2027-01-20', '2027-01-25', '2027-01-30'] }, { session: 'intake' }).then((o) => setRisk(o.result))
  }, [callTool])
  if (!crops || !risk) return <Skeleton h={300} label={L('Testing crops against 30 seasons of weather…', '৩০ মৌসুমের আবহাওয়ায় ফসল পরীক্ষা করছি…')} />
  const rec = risk.date_options.find((o) => o.date === risk.recommended_date)
  return (
    <div className="ob-plan">
      <div className="ob-plan__crops">
        {crops.slice(0, 3).map((c, i) => (
          <div key={c.id} className={`ob-crop ${i === 0 ? 'is-top' : ''}`}>
            <Veggie kind={c.veg} size={i === 0 ? 76 : 52} float={i === 0} />
            <div>
              <p className="ob-crop__name">
                {L(c.en, c.bn)} {i === 0 && <Badge tone="ok">{L('Best fit', 'সবচেয়ে উপযুক্ত')}</Badge>}
              </p>
              <p className="muted">
                {L('Profit', 'লাভ')} {fmt.money(c.profit)} · {L('loss in', 'লোকসান')} {fmt.num(Math.round(c.p_loss * 30))}/{fmt.num(30)} {L('seasons', 'মৌসুমে')}
                {!c.fits_budget && ` · ${L('over budget', 'বাজেটের বেশি')}`}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="ob-plan__date">
        <Icon name="calendar" size={22} />
        <p>
          {L(`Safest transplanting date: ${fmt.date(rec.date, { day: 'numeric', month: 'long' })}. Losses in ${rec.losses} of the last 30 seasons.`, `সবচেয়ে নিরাপদ রোপণের তারিখ: ${fmt.date(rec.date, { day: 'numeric', month: 'long' })}। গত ৩০ মৌসুমের ${fmt.num(rec.losses)}টিতে লোকসান।`)}
        </p>
      </div>
      <a href="#/app/home" className="btn btn--ok btn--lg">
        {L('Open my dashboard', 'আমার ড্যাশবোর্ড খুলুন')} <Icon name="arrow" size={18} />
      </a>
      <p className="hint">{L('The demo then jumps to mid-season (18 Feb 2027) so every feature has something to show.', 'এরপর ডেমো মৌসুমের মাঝামাঝি (১৮ ফেব্রুয়ারি ২০২৭) চলে যায়, যাতে প্রতিটি ফিচার দেখানো যায়।')}</p>
    </div>
  )
}

/* ── Wizard ──────────────────────────────────────────────────────────── */
export default function Onboarding() {
  const { fmt, lang, setLang, setProfile } = useApp()
  const L = fmt.L
  const [step, setStep] = useState(0)
  const [stated, setStated] = useState(null)
  const titles = [
    [L('Choose your language', 'ভাষা বেছে নিন'), L('You can change this any time.', 'যেকোনো সময় বদলাতে পারবেন।')],
    [L('Tell us about your farm', 'আপনার খামারের কথা বলুন'), L('Just talk — no forms. We pick out the facts and ask only for what is missing.', 'শুধু কথা বলুন — ফর্ম নেই। আমরা তথ্য বুঝে নিই, যা নেই শুধু সেটাই জিজ্ঞেস করি।')],
    [L('Mark your field', 'জমি চিহ্নিত করুন'), L('So the satellite watches your land — not your neighbour’s.', 'যাতে স্যাটেলাইট আপনার জমিই দেখে — প্রতিবেশীর নয়।')],
    [L('Check your soil', 'মাটি যাচাই করুন'), L('From global soil maps. You have the final word.', 'বৈশ্বিক মাটির মানচিত্র থেকে। শেষ কথা আপনার।')],
    [L('Your season, planned', 'আপনার মৌসুমের পরিকল্পনা'), L('Ranked against your land, water, budget and 30 seasons of weather.', 'আপনার জমি, পানি, বাজেট আর ৩০ মৌসুমের আবহাওয়ার ভিত্তিতে সাজানো।')],
  ]
  return (
    <div className="ob">
      <div className="ob__top">
        <Steps step={step} />
      </div>
      <div className="ob__head">
        <h1>{titles[step][0]}</h1>
        <p>{titles[step][1]}</p>
      </div>
      <div className="ob__body">
        {step === 0 && (
          <div className="ob-lang">
            {[
              ['bn', 'বাংলা', 'Bangla — recommended'],
              ['en', 'English', 'ইংরেজি'],
            ].map(([k, big, small]) => (
              <button
                key={k}
                type="button"
                className={`ob-lang__btn ${lang === k ? 'is-on' : ''}`}
                onClick={() => {
                  setLang(k)
                  setStep(1)
                }}
              >
                <b>{big}</b>
                <span>{small}</span>
              </button>
            ))}
          </div>
        )}
        {step === 1 && (
          <Intake
            onDone={(p) => {
              setStated(p.size_acres ?? null)
              setProfile((prev) => ({ ...prev, ...p }))
              setStep(2)
            }}
          />
        )}
        {step === 2 && <DrawStep stated={stated} onDone={() => setStep(3)} />}
        {step === 3 && <SoilStep onDone={() => setStep(4)} />}
        {step === 4 && <PlanStep />}
      </div>
      {step > 0 && step < 4 && (
        <div className="ob__foot">
          <button type="button" className="link-sm" onClick={() => setStep((s) => s - 1)}>
            <Icon name="chevronLeft" size={15} /> {L('Back', 'পেছনে')}
          </button>
          <a href="#/app/home" className="link-sm">
            {L('Skip to the demo dashboard', 'সরাসরি ডেমো ড্যাশবোর্ডে যান')} <Icon name="chevronRight" size={15} />
          </a>
        </div>
      )}
    </div>
  )
}
