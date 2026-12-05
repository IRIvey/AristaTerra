import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { FARM, FERTILIZER, FIELD, KB } from '../data/demo.js'
import { toEnDigits } from '../lib/format.js'
import { useApp, useTool } from '../store.jsx'
import { AboutData, Advice, Badge, Because, Card, DemoNote, KbQuote, PageHeader, Skeleton, SourceLink, Stat, levelTone, useLevelLabel } from '../ui/kit.jsx'
import { WaterLevelChart } from '../ui/charts.jsx'

/* ═══ F4 Smart irrigation budget ═════════════════════════════════════ */
export function Water() {
  const { fmt, pumpCost, setPumpCost } = useApp()
  const L = fmt.L
  const { data, loading } = useTool('plan_irrigation', { field_id: FIELD.id, days: 7 }, [pumpCost])
  const [draft, setDraft] = useState(pumpCost ?? '')
  const r = data?.result
  const next = r?.days.find((d) => d.action === 'irrigate')
  const actLabel = { irrigate: L('Irrigate', 'সেচ দিন'), skip: L('Skip — rain', 'বাদ — বৃষ্টি'), none: L('No water needed', 'পানি লাগবে না') }

  return (
    <div className="pg">
      <PageHeader
        icon="drop"
        eyebrow={L('Smart Inputs · F4', 'স্মার্ট উপকরণ · F4')}
        title={L('Water this week', 'এই সপ্তাহের সেচ')}
        sub={L('A daily water balance for your field (FAO-56). For rice we follow BRRI’s Alternate Wetting and Drying: irrigate only when the water in the field tube drops 15 cm.', 'আপনার জমির দৈনিক পানির হিসাব (FAO-56)। ধানের জন্য ব্রি-র পর্যায়ক্রমে ভেজানো ও শুকানো পদ্ধতি: মাঠের পাইপে পানি ১৫ সেমি নামলে তবেই সেচ।')}
      />
      {loading || !r ? (
        <Skeleton h={380} />
      ) : (
        <>
          <Advice tone="sky" icon="drop" title={L('No irrigation today. Skip Friday — 22 mm of rain is forecast.', 'আজ সেচ নয়। শুক্রবারও না — ২২ মিমি বৃষ্টির পূর্বাভাস।')} foot={<SourceLink tool="plan_irrigation" />}>
            {next && L(
              `Next irrigation: ${fmt.date(next.date, { weekday: 'long', day: 'numeric', month: 'short' })}, about ${fmt.num(next.depth_mm / 10, 1)} cm. This week’s plan saves ${r.pump_runs_saved} pump runs compared with watering every 3 days.`,
              `পরের সেচ: ${fmt.date(next.date, { weekday: 'long', day: 'numeric', month: 'short' })}, প্রায় ${fmt.num(next.depth_mm / 10, 1)} সেমি। প্রতি ৩ দিনে সেচের তুলনায় এ সপ্তাহে ${fmt.num(r.pump_runs_saved)} বার পাম্প চালানো বাঁচবে।`,
            )}
          </Advice>

          <div className="week">
            {r.days.map((d) => (
              <div key={d.date} className={`day day--${d.action}`}>
                <p className="day__wd">{fmt.weekday(d.date)}</p>
                <p className="day__date">{fmt.date(d.date)}</p>
                <span className="day__icon">
                  <Icon name={d.action === 'irrigate' ? 'drop' : d.rain >= 5 ? 'rain' : 'sun'} size={24} />
                </span>
                <p className="day__act">{actLabel[d.action]}</p>
                {d.action === 'irrigate' && <p className="day__depth">≈ {fmt.num(d.depth_mm / 10, 1)} cm</p>}
                <dl className="day__nums">
                  <dt>{L('Rain', 'বৃষ্টি')}</dt>
                  <dd>{fmt.num(d.rain, 1)} mm</dd>
                  <dt>ETc</dt>
                  <dd>{fmt.num(d.etc, 1)} mm</dd>
                  <dt>{L('Tube', 'পাইপ')}</dt>
                  <dd>{fmt.num(d.level_end_cm, 1)} cm</dd>
                </dl>
              </div>
            ))}
          </div>

          <div className="grid-2">
            <Card title={L('Water in the AWD tube', 'AWD পাইপে পানির স্তর')} icon="chart">
              <WaterLevelChart days={r.days} />
              <KbQuote kb={KB.awd} />
            </Card>
            <div className="stack">
              <Card title={L('What does a pump run cost you?', 'একবার পাম্প চালাতে আপনার কত খরচ?')} icon="coins">
                <p className="hint">{L('We never assume a diesel or electricity price. Tell us yours and we will show the money saved.', 'আমরা কখনো ডিজেল বা বিদ্যুতের দাম ধরে নিই না। আপনার খরচ বলুন, আমরা সাশ্রয় দেখাব।')}</p>
                <form
                  className="inline-form"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const n = Number(toEnDigits(String(draft)).replace(/[^\d.]/g, ''))
                    setPumpCost(n > 0 ? n : null)
                  }}
                >
                  <label>
                    <span>৳</span>
                    <input inputMode="numeric" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={L('e.g. 350', 'যেমন ৩৫০')} aria-label={L('Taka per irrigation', 'প্রতি সেচে টাকা')} />
                    <em>{L('per irrigation', 'প্রতি সেচে')}</em>
                  </label>
                  <button className="btn btn--dark" type="submit">
                    {L('Save', 'সংরক্ষণ')}
                  </button>
                </form>
                <div className="stats-row">
                  <Stat label={L('Irrigations this week', 'এ সপ্তাহে সেচ')} value={fmt.num(r.weekly_irrigations)} sub={L(`usual: ${r.fixed_schedule_irrigations}`, `সাধারণত: ${fmt.num(r.fixed_schedule_irrigations)}`)} />
                  <Stat label={L('Money saved this week', 'এ সপ্তাহে সাশ্রয়')} value={r.est_savings_bdt == null ? '—' : fmt.money(r.est_savings_bdt)} sub={r.est_savings_bdt == null ? L('tell us your pump cost', 'পাম্প খরচ জানান') : L(`${r.pump_runs_saved} runs × ৳${pumpCost}`, `${fmt.num(r.pump_runs_saved)} বার × ৳${fmt.num(pumpCost)}`)} tone={r.est_savings_bdt ? 'ok' : undefined} />
                </div>
              </Card>
              <Because items={r.because} />
            </div>
          </div>
          <AboutData>
            <ul>
              <li>{L('ET₀ (how much water the air pulls out) and rain come from the Open-Meteo forecast. Crop coefficient Kc from FAO-56 Table 12.', 'ET₀ (বাতাস কতটা পানি টেনে নেয়) ও বৃষ্টি Open-Meteo পূর্বাভাস থেকে। ফসল সহগ Kc আসে FAO-56 টেবিল ১২ থেকে।')}</li>
              <li>{L('Forecast soil moisture is used only as a starting check, never trusted blindly.', 'পূর্বাভাসের মাটির আর্দ্রতা শুধু শুরুর যাচাই হিসেবে ব্যবহার করি, অন্ধভাবে বিশ্বাস করি না।')}</li>
              <li>{L('Keep 3–5 cm standing water around flowering — AWD pauses then.', 'ফুল আসার সময় ৩–৫ সেমি পানি রাখুন — তখন AWD বন্ধ থাকে।')}</li>
            </ul>
          </AboutData>
          <DemoNote />
        </>
      )}
    </div>
  )
}

/* ═══ F5 Soil without a lab ══════════════════════════════════════════ */
function TextureTriangle({ clay, sand, silt }) {
  const T = [130, 14]
  const BL = [16, 211]
  const BR = [244, 211]
  const P = (c, s, si) => [(c * T[0] + s * BL[0] + si * BR[0]) / 100, (c * T[1] + s * BL[1] + si * BR[1]) / 100]
  const lines = []
  for (const f of [20, 40, 60, 80]) {
    lines.push([P(f, 100 - f, 0), P(f, 0, 100 - f)])
    lines.push([P(100 - f, f, 0), P(0, f, 100 - f)])
    lines.push([P(100 - f, 0, f), P(0, 100 - f, f)])
  }
  const [x, y] = P(clay, sand, silt)
  // loam region (USDA) outline, approximate
  const loam = [P(27, 23, 50), P(27, 45, 28), P(20, 52, 28), P(7, 52, 41), P(7, 43, 50)]
  return (
    <svg viewBox="0 0 260 236" className="tri" role="img" aria-label={`Texture: clay ${clay}%, sand ${sand}%, silt ${silt}%`}>
      <polygon points={[T, BL, BR].map((p) => p.join(',')).join(' ')} fill="#f6f3ec" stroke="#22282b" strokeWidth="1.5" />
      {lines.map(([a, b], i) => (
        <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="rgba(34,40,43,.12)" />
      ))}
      <polygon points={loam.map((p) => p.join(',')).join(' ')} fill="rgba(31,107,52,.16)" stroke="#1f6b34" strokeDasharray="4 3" />
      <circle cx={x} cy={y} r="11" fill="rgba(192,57,43,.18)" />
      <circle cx={x} cy={y} r="5.5" fill="#c0392b" stroke="#fff" strokeWidth="2" />
      <text x={T[0]} y={T[1] - 4} textAnchor="middle" className="tri__lbl">clay</text>
      <text x={BL[0]} y={BL[1] + 18} textAnchor="start" className="tri__lbl">sand</text>
      <text x={BR[0]} y={BR[1] + 18} textAnchor="end" className="tri__lbl">silt</text>
      <text x={P(16, 38, 46)[0]} y={P(16, 38, 46)[1] + 4} textAnchor="middle" className="tri__zone">loam</text>
    </svg>
  )
}

const CLASSES = [
  ['loam', 'Loam', 'দোআঁশ'],
  ['clay', 'Clay', 'এঁটেল'],
  ['sandy', 'Sandy', 'বেলে'],
  ['silt', 'Silty', 'পলি'],
]

export function Soil() {
  const { fmt, soil, setSoil, callTool } = useApp()
  const L = fmt.L
  const { data, loading } = useTool('get_soil_profile', { lat: FARM.lat, lon: FARM.lon, depths: ['0-5cm', '5-15cm'] })
  const r = data?.result
  const choose = (cls) => {
    const status = cls === 'loam' ? 'confirmed' : 'corrected'
    setSoil({ status, farmer_class: cls })
    callTool('update_farm_profile', { soil_class: cls, soil_source: status === 'confirmed' ? 'soilgrids_confirmed' : 'farmer_stated' }, { fresh: true })
  }
  return (
    <div className="pg">
      <PageHeader
        icon="flask"
        eyebrow={L('Smart Inputs · F5', 'স্মার্ট উপকরণ · F5')}
        title={L('Soil without a lab', 'ল্যাব ছাড়াই মাটি পরীক্ষা')}
        sub={L('Global soil maps (ISRIC SoilGrids, 250 m) estimate your soil. You confirm it — then fertilizer advice uses it.', 'বৈশ্বিক মাটির মানচিত্র (ISRIC SoilGrids, ২৫০ মি) আপনার মাটি অনুমান করে। আপনি নিশ্চিত করেন — তারপর সারের পরামর্শে তা ব্যবহার হয়।')}
      />
      {loading || !r ? (
        <Skeleton h={380} />
      ) : (
        <>
          <div className="grid-2">
            <Card title={L('What the soil map says', 'মাটির মানচিত্র যা বলে')} icon="flask" action={<SourceLink tool="get_soil_profile" />}>
              <p className="soil-lead">
                {L('Slightly acidic', 'সামান্য অম্লীয়')} <b>(pH {fmt.num(r.ph, 1)})</b> {L('and', 'এবং')} <b>{L('loamy', 'দোআঁশ')}</b>.
              </p>
              <div className="soil-grid">
                <Stat label="pH" value={fmt.num(r.ph, 1)} sub={L('real value · SoilGrids', 'আসল মান · SoilGrids')} tone="ok" />
                <Stat label={L('Clay', 'কাদা')} value={`${fmt.num(r.clay_pct, 1)}%`} sub={L('real value · SoilGrids', 'আসল মান · SoilGrids')} tone="ok" />
                <Stat label={L('Sand', 'বালি')} value={`${fmt.num(r.sand_pct, 1)}%`} />
                <Stat label={L('Silt', 'পলি')} value={`${fmt.num(r.silt_pct, 1)}%`} />
                <Stat label={L('Organic carbon', 'জৈব কার্বন')} value={`${fmt.num(r.soc_g_kg, 1)} g/kg`} />
                <Stat label={L('Nitrogen', 'নাইট্রোজেন')} value={`${fmt.num(r.nitrogen_g_kg, 2)} g/kg`} />
              </div>
              <p className="hint">{L(`Point used: ${r.point_used.note} (${r.point_used.lat}, ${r.point_used.lon}), depth 0–15 cm.`, `ব্যবহৃত বিন্দু: জমির কেন্দ্র (${fmt.D(r.point_used.lat)}, ${fmt.D(r.point_used.lon)}), গভীরতা ০–১৫ সেমি।`)}</p>
            </Card>
            <Card title={L('Texture triangle', 'বুনটের ত্রিভুজ')} icon="target">
              <TextureTriangle clay={r.clay_pct} sand={r.sand_pct} silt={r.silt_pct} />
              <p className="hint center">{L('USDA class: Loam → farmer class “loam (দোআঁশ)”', 'USDA শ্রেণি: Loam → কৃষকের শ্রেণি “দোআঁশ”')}</p>
            </Card>
          </div>
          <Card title={L('Is that right? Feel your soil.', 'ঠিক আছে? মাটি হাতে নিয়ে দেখুন।')} icon="chat" className="confirm">
            <p>{L('Wet a pinch of soil and roll it. Loam feels smooth and slightly gritty, and holds a shape but cracks.', 'এক চিমটি মাটি ভিজিয়ে গড়িয়ে দেখুন। দোআঁশ মাটি মসৃণ ও সামান্য খসখসে, আকার ধরে কিন্তু ফেটে যায়।')}</p>
            <div className="choice">
              {CLASSES.map(([k, en, bn]) => (
                <button key={k} type="button" className={`choice__btn ${soil.farmer_class === k && soil.status !== 'pending' ? 'is-on' : ''}`} onClick={() => choose(k)}>
                  {k === 'loam' ? L(`Yes, ${en.toLowerCase()}`, `হ্যাঁ, ${bn}`) : L(`No, it is ${en.toLowerCase()}`, `না, ${bn}`)}
                </button>
              ))}
            </div>
            {soil.status !== 'pending' && (
              <p className="confirm__done">
                <Icon name="check" size={18} />
                {soil.status === 'confirmed' ? L('Saved: soil = loam (SoilGrids, confirmed by you).', 'সংরক্ষিত: মাটি = দোআঁশ (SoilGrids, আপনি নিশ্চিত করেছেন)।') : L('Saved your answer. We use what you told us (farmer_stated).', 'আপনার উত্তর সংরক্ষিত। আপনি যা বলেছেন তা-ই ব্যবহার করব।')}
              </p>
            )}
          </Card>
          <Advice tone="ok" icon="leaf" title={L('No lime needed', 'চুন লাগবে না')} foot={<a className="inline-link" href="#/app/fertilizer">{L('See fertilizer doses →', 'সারের মাত্রা দেখুন →')}</a>}>
            {L(FERTILIZER.lime.reason_en, FERTILIZER.lime.reason_bn)}. {L('Organic carbon is medium, so standard nitrogen doses apply.', 'জৈব কার্বন মাঝারি, তাই সাধারণ নাইট্রোজেন মাত্রাই প্রযোজ্য।')}
          </Advice>
          <KbQuote kb={KB.lime} />
          <p className="honest">
            <Icon name="info" size={16} /> {L(r.confidence_note, 'আনুমানিক মান — ২৫০ মি মাটির মানচিত্র থেকে, ল্যাব পরীক্ষা নয়।')}
          </p>
          <DemoNote>{L('pH 5.9 and clay 23.8% are real SoilGrids values for Mymensingh (tested 5 Dec 2026). Other values are demo.', 'pH ৫.৯ ও কাদা ২৩.৮% ময়মনসিংহের আসল SoilGrids মান (৫ ডিসেম্বর ২০২৬ যাচাই)। বাকি মান ডেমো।')}</DemoNote>
        </>
      )}
    </div>
  )
}

/* ═══ B5 Fertilizer + B6 Pest risk ═══════════════════════════════════ */
export function Fertilizer() {
  const { fmt } = useApp()
  const L = fmt.L
  const level = useLevelLabel()
  const f = useTool('build_fertilizer_schedule', { crop: 'boro_rice', area_acres: 0.66, soil: 'loam', ph: 5.9 })
  const p = useTool('assess_pest_risk', { field_id: FIELD.id, stage: 'tillering' })
  const status = { done: [L('Done', 'সম্পন্ন'), 'ok'], moved: [L('Moved for rain', 'বৃষ্টির জন্য পিছানো'), 'watch'], upcoming: [L('Upcoming', 'আসছে'), 'info'] }
  const prices = FERTILIZER.prices

  return (
    <div className="pg">
      <PageHeader
        icon="leaf"
        eyebrow={L('Smart Inputs · B5 · B6', 'স্মার্ট উপকরণ · B5 · B6')}
        title={L('Fertilizer & pest risk', 'সার ও বালাই ঝুঁকি')}
        sub={L('Doses from the BARC Fertilizer Recommendation Guide 2018, scaled to your 0.66 acre and adjusted for your soil and the weather.', 'BARC সার সুপারিশ নির্দেশিকা ২০১৮ থেকে মাত্রা, আপনার ০.৬৬ একর, মাটি ও আবহাওয়া অনুযায়ী ঠিক করা।')}
      />
      {f.loading ? (
        <Skeleton h={300} />
      ) : (
        <>
          <Advice tone="watch" icon="rain" title={L('Urea dose 2 moved from Feb 19 to Feb 21', 'ইউরিয়ার ২য় কিস্তি ১৯ থেকে ২১ ফেব্রুয়ারিতে সরানো হয়েছে')} foot={<SourceLink tool="build_fertilizer_schedule" />}>
            {L('22 mm of rain is forecast on Feb 19. Urea applied before heavy rain washes away — wait two days.', '১৯ ফেব্রুয়ারি ২২ মিমি বৃষ্টির পূর্বাভাস। ভারী বৃষ্টির আগে ইউরিয়া দিলে ধুয়ে যায় — দুই দিন অপেক্ষা করুন।')}
          </Advice>
          <div className="fert">
            {f.data.result.applications.map((a) => (
              <article key={a.id} className={`fert__item fert__item--${a.status}`}>
                <div className="fert__date">
                  <b>{fmt.date(a.date)}</b>
                  {a.planned && <s>{fmt.date(a.planned)}</s>}
                </div>
                <div className="fert__body">
                  <Badge tone={status[a.status][1]}>{status[a.status][0]}</Badge>
                  <p className="fert__when">{L(a.en, a.bn)}</p>
                  <ul>
                    {a.items.map(([name, kg]) => (
                      <li key={name}>
                        <span>{name}</span>
                        <b>
                          {fmt.num(kg, 1)} {L('kg', 'কেজি')}
                        </b>
                        <em>{fmt.money(kg * prices[name])}</em>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
          <div className="grid-2">
            <KbQuote kb={KB.urea_rain} />
            <Because items={f.data.because} />
          </div>
        </>
      )}

      <h2 className="section-title">
        <Icon name="bug" size={20} /> {L('Pest & disease risk this week', 'এ সপ্তাহে বালাই ও রোগের ঝুঁকি')}
        <SourceLink tool="assess_pest_risk" />
      </h2>
      {p.loading ? (
        <Skeleton h={200} />
      ) : (
        <div className="pests">
          {p.data.result.risks.map((x) => (
            <article key={x.id} className={`pest pest--${levelTone(x.level)}`}>
              <div className="pest__head">
                <h3>{L(x.en, x.bn)}</h3>
                <Badge tone={levelTone(x.level)}>{level(x.level)}</Badge>
              </div>
              <dl>
                <dt>{L('Stage window', 'ধাপের সময়')}</dt>
                <dd>{L(x.window_en, x.window_bn)}</dd>
                <dt>{L('Weather', 'আবহাওয়া')}</dt>
                <dd>{L(x.weather_en, x.weather_bn)}</dd>
                <dt>{L('Nearby reports', 'কাছের রিপোর্ট')}</dt>
                <dd>{L(x.reports_en, x.reports_bn)}</dd>
              </dl>
              <p className="pest__act">
                <Icon name="check" size={16} /> {L(x.action_en, x.action_bn)}
              </p>
            </article>
          ))}
        </div>
      )}
      <DemoNote />
    </div>
  )
}
