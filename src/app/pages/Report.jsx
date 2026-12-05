import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { DEMO_TODAY, FARM, FIELD, STRESS_RULES } from '../data/demo.js'
import { useApp, useTool } from '../store.jsx'
import { Badge, DemoNote, PageHeader, Segmented, Skeleton, SourceLink, levelTone, useLevelLabel } from '../ui/kit.jsx'
import { RiskHistogram, Sparkline } from '../ui/charts.jsx'

const AUDIENCE = {
  lender: {
    en: 'Lender view', bn: 'ঋণদাতার দৃষ্টিতে',
    focus_en: 'Can this plan repay a ৳30,000 input loan?', focus_bn: 'এই পরিকল্পনা কি ৳৩০,০০০ উপকরণ ঋণ শোধ করতে পারবে?',
  },
  insurer: {
    en: 'Insurer view', bn: 'বিমাকারীর দৃষ্টিতে',
    focus_en: 'How often, and from what, does this farm lose money?', focus_bn: 'এই খামারে কত ঘন ঘন, কী কারণে লোকসান হয়?',
  },
  ngo: {
    en: 'NGO view', bn: 'এনজিওর দৃষ্টিতে',
    focus_en: 'Is the farmer following good practice and getting advice?', focus_bn: 'কৃষক কি ভালো চর্চা মানছেন ও পরামর্শ পাচ্ছেন?',
  },
}

const grade = (p) => (p <= 0.05 ? 'A' : p <= 0.12 ? 'B' : p <= 0.2 ? 'C' : 'D')

export default function Report() {
  const { fmt, soil } = useApp()
  const L = fmt.L
  const level = useLevelLabel()
  const [aud, setAud] = useState('lender')
  const risk = useTool('run_climate_risk', { crop: 'boro_rice', lat: FARM.lat, lon: FARM.lon, years: '1995-2024', transplant_date: FARM.transplant_date })
  const fin = useTool('compute_financials', { field_id: FIELD.id, crop: 'boro_rice', area_acres: FARM.size_acres })
  const flood = useTool('get_flood_outlook', { lat: FARM.lat, lon: FARM.lon, days: 30 })
  const ndvi = useTool('get_field_health', { field_id: FIELD.id })

  const r = risk.data?.result
  const f = fin.data?.result
  const fl = flood.data?.result
  const nd = ndvi.data?.result
  const ready = !!(r && f && fl && nd)
  const g = ready && grade(r.p_loss)
  const A = AUDIENCE[aud]

  const checks = ready && [
    [true, L('Transplanted on the lowest-risk date of 7 tested', '৭টি পরীক্ষিত তারিখের মধ্যে সবচেয়ে কম ঝুঁকির দিনে রোপণ')],
    [f.total_cost <= FARM.budget_bdt, L(`Plan cost ${fmt.money(f.total_cost)} fits the ${fmt.money(FARM.budget_bdt)} budget`, `পরিকল্পনার খরচ ${fmt.money(f.total_cost)}, ${fmt.money(FARM.budget_bdt)} বাজেটের মধ্যে`)],
    [soil.status !== 'pending', soil.status !== 'pending' ? L('Soil type confirmed by the farmer', 'মাটির ধরন কৃষক নিশ্চিত করেছেন') : L('Soil type not yet confirmed by the farmer', 'মাটির ধরন কৃষক এখনো নিশ্চিত করেননি')],
    [true, L('Fertilizer from BARC FRG-2018; urea moved around heavy rain', 'সার BARC FRG-2018 অনুযায়ী; ভারী বৃষ্টির জন্য ইউরিয়া পিছানো')],
    [true, L('Water saving method (AWD) in use', 'পানি সাশ্রয়ী পদ্ধতি (AWD) চালু')],
    [!nd.flagged_zones.length, nd.flagged_zones.length ? L('One zone weaker on latest satellite image — follow-up advised', 'সর্বশেষ স্যাটেলাইট ছবিতে একটি অংশ দুর্বল — খোঁজ নেওয়া দরকার') : L('Crop growing evenly', 'ফসল সমানভাবে বাড়ছে')],
  ]

  const order = {
    lender: ['money', 'risk', 'flood', 'health', 'plan'],
    insurer: ['risk', 'flood', 'health', 'money', 'plan'],
    ngo: ['plan', 'health', 'risk', 'money', 'flood'],
  }[aud]

  const blocks = ready && {
    money: (
      <section key="money" className="rep__sec">
        <h3>{L('Money', 'টাকা')} <SourceLink tool="compute_financials" /></h3>
        <dl className="rep__dl">
          <dt>{L('Total cost', 'মোট খরচ')}</dt>
          <dd>{fmt.money(f.total_cost)}</dd>
          <dt>{L('Expected profit', 'আশা করা লাভ')}</dt>
          <dd>{fmt.money(f.net_profit)}</dd>
          <dt>{L('Profit in a normal year (median of 30)', 'সাধারণ বছরে লাভ (৩০টির মধ্যমা)')}</dt>
          <dd>{fmt.money(r.median_profit)}</dd>
          <dt>{L('Profit in a bad year (worst 10%)', 'খারাপ বছরে লাভ (সবচেয়ে খারাপ ১০%)')}</dt>
          <dd>{fmt.money(r.p10_profit)}</dd>
          <dt>{L('Break-even yield', 'লাভ-ক্ষতিহীন ফলন')}</dt>
          <dd>
            {fmt.num(f.breakeven_yield_kg)} {L('kg', 'কেজি')} ({fmt.pct(f.breakeven_yield_kg / f.yield_kg)} {L('of expected', 'আশা করা ফলনের')})
          </dd>
        </dl>
      </section>
    ),
    risk: (
      <section key="risk" className="rep__sec">
        <h3>{L('30-season risk test', '৩০ মৌসুমের ঝুঁকি পরীক্ষা')} <SourceLink tool="run_climate_risk" /></h3>
        <RiskHistogram years={r.years} />
        <p className="rep__note">
          {L(`Lost money in ${r.losses} of 30 seasons. Main causes:`, `৩০ মৌসুমের ${fmt.num(r.losses)}টিতে লোকসান। মূল কারণ:`)}{' '}
          {r.top_risks
            .map((t) => {
              const rule = STRESS_RULES.find((s) => s.id === t.id)
              return `${L(rule.en.split(':')[0], rule.bn.split(':')[0])} (${fmt.num(t.years)})`
            })
            .join(', ')}
        </p>
      </section>
    ),
    flood: (
      <section key="flood" className="rep__sec">
        <h3>{L('Flood exposure', 'বন্যার ঝুঁকি')} <SourceLink tool="get_flood_outlook" /></h3>
        <p>
          <Badge tone={levelTone(fl.level)}>{level(fl.level)}</Badge>{' '}
          {L(`30-day outlook peaks at ${fl.peak.discharge} m³/s on ${fmt.date(fl.peak.date)} (normal March p75 = ${fl.percentiles.p75}).`, `৩০ দিনের পূর্বাভাসে সর্বোচ্চ ${fmt.num(fl.peak.discharge, 1)} m³/s, ${fmt.date(fl.peak.date)} (মার্চের স্বাভাবিক p75 = ${fmt.num(fl.percentiles.p75)})।`)}
        </p>
        <Sparkline values={fl.forecast.map((x) => x.discharge)} color="#2a6f97" h={48} />
      </section>
    ),
    health: (
      <section key="health" className="rep__sec">
        <h3>{L('Crop health from satellite', 'স্যাটেলাইটে ফসলের স্বাস্থ্য')} <SourceLink tool="get_field_health" /></h3>
        <Sparkline values={nd.scenes.map((s) => s.ndvi_mean)} h={48} />
        <p className="rep__note">
          {L(`${nd.scenes.filter((s) => s.ndvi_mean != null).length} clear Sentinel-2 images since transplanting. Latest NDVI ${nd.scenes.at(-1).ndvi_mean} (${fmt.date(nd.last_clear)}).`, `রোপণের পর ${fmt.num(nd.scenes.filter((s) => s.ndvi_mean != null).length)}টি পরিষ্কার Sentinel-2 ছবি। সর্বশেষ NDVI ${fmt.num(nd.scenes.at(-1).ndvi_mean, 2)} (${fmt.date(nd.last_clear)})।`)}
        </p>
      </section>
    ),
    plan: (
      <section key="plan" className="rep__sec">
        <h3>{L('Plan quality', 'পরিকল্পনার মান')}</h3>
        <ul className="checks">
          {checks.map(([ok, text], i) => (
            <li key={i} className={ok ? 'is-ok' : 'is-flag'}>
              <Icon name={ok ? 'check' : 'alert'} size={16} /> {text}
            </li>
          ))}
        </ul>
      </section>
    ),
  }

  return (
    <div className="pg">
      <PageHeader
        icon="file"
        eyebrow={L('For partners · B2B', 'পার্টনারদের জন্য · B2B')}
        title={L('Farm risk report', 'খামার ঝুঁকি রিপোর্ট')}
        sub={L('The same evidence the farmer sees, packaged for a lender, insurer or NGO. Shared only with the farmer’s consent.', 'কৃষক যে প্রমাণ দেখেন, সেটাই ঋণদাতা, বিমাকারী বা এনজিওর জন্য সাজানো। শুধু কৃষকের সম্মতিতে শেয়ার হয়।')}
        actions={
          <button type="button" className="btn btn--dark" onClick={() => window.print()}>
            <Icon name="printer" size={18} /> {L('Print / save PDF', 'প্রিন্ট / PDF')}
          </button>
        }
      />
      <div className="rep__bar no-print">
        <Segmented value={aud} onChange={setAud} label={L('Report for', 'রিপোর্ট কার জন্য')} options={Object.entries(AUDIENCE).map(([k, v]) => ({ value: k, label: L(v.en, v.bn) }))} />
      </div>
      {!ready ? (
        <Skeleton h={520} label={L('Collecting evidence…', 'প্রমাণ সংগ্রহ করছি…')} />
      ) : (
        <article className="rep">
          <header className="rep__head">
            <div>
              <p className="t-mono rep__id">
                AT-RPT · {FIELD.id} · {DEMO_TODAY}
              </p>
              <h2>{L(FARM.farmer_en, FARM.farmer_bn)} — {L(FARM.location_en, FARM.location_bn)}</h2>
              <p className="muted">
                {L('Boro rice', 'বোরো ধান')} {FARM.variety} · {fmt.num(FARM.size_acres, 2)} {L('acre', 'একর')} ({fmt.num(FARM.size_stated.value)} {L('bigha', 'বিঘা')}) · {L('tubewell', 'নলকূপ')} · {L('transplanted', 'রোপণ')} {fmt.date(FARM.transplant_date)}
              </p>
              <p className="rep__focus">
                <Icon name="target" size={16} /> {L(A.focus_en, A.focus_bn)}
              </p>
            </div>
            <div className={`grade grade--${g}`}>
              <span>{L('Risk grade', 'ঝুঁকি গ্রেড')}</span>
              <b>{g}</b>
              <em>{L(`${r.losses} loss seasons of 30`, `৩০-এ ${fmt.num(r.losses)}টি লোকসানের মৌসুম`)}</em>
            </div>
          </header>
          <div className="rep__kpis">
            <div>
              <span>{L('Chance of a loss', 'লোকসানের সম্ভাবনা')}</span>
              <b>{fmt.pct(r.p_loss, 1)}</b>
            </div>
            <div>
              <span>{L('Median profit', 'মধ্যমা লাভ')}</span>
              <b>{fmt.money(r.median_profit)}</b>
            </div>
            <div>
              <span>{L('Bad-year profit (p10)', 'খারাপ বছরে লাভ (p10)')}</span>
              <b>{fmt.money(r.p10_profit)}</b>
            </div>
            <div>
              <span>{L('Flood outlook', 'বন্যার পূর্বাভাস')}</span>
              <b>{level(fl.level)}</b>
            </div>
          </div>
          <div className="rep__body">{order.map((k) => blocks[k])}</div>
          <footer className="rep__foot">
            <h3>{L('Sources', 'উৎস')}</h3>
            <ul className="t-mono">
              <li>ERA5 reanalysis 1995–2024 via Open-Meteo Historical API</li>
              <li>GloFAS river discharge via Open-Meteo Flood API</li>
              <li>Sentinel-2 L2A via Microsoft Planetary Computer</li>
              <li>ISRIC SoilGrids v2 · BARC FRG-2018 · BRRI AWD guide</li>
              <li>{L('Selling price: seeded reference (mock), not a live market price', 'বিক্রয়মূল্য: নির্ধারিত রেফারেন্স (মক), বাজারের আসল দাম নয়')}</li>
            </ul>
            <p className="rep__honest">
              {L('Risk is a replay of past weather, not a forecast of this season. Every number links back to the tool call that produced it.', 'ঝুঁকি অতীত আবহাওয়ার পুনরাবৃত্তি, এ মৌসুমের পূর্বাভাস নয়। প্রতিটি সংখ্যা যে টুল থেকে এসেছে তার লিংক আছে।')}
            </p>
          </footer>
        </article>
      )}
      <DemoNote>{L('Demo report — the farmer, field and all figures are demo data. Not for real lending or insurance decisions.', 'ডেমো রিপোর্ট — কৃষক, জমি ও সব সংখ্যা ডেমো। আসল ঋণ বা বিমার সিদ্ধান্তে ব্যবহারযোগ্য নয়।')}</DemoNote>
    </div>
  )
}
