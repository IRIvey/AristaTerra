import { useMemo, useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { CANDIDATE_DATES, FARM, KB, STRESS_RULES, computeRiskReport } from '../data/demo.js'
import { useApp, useTool } from '../store.jsx'
import { AboutData, Advice, Badge, Because, Card, DemoNote, KbQuote, PageHeader, Segmented, Skeleton, SourceLink, Stat, levelTone, useLevelLabel } from '../ui/kit.jsx'
import { DateChart, FloodChart, RiskHistogram } from '../ui/charts.jsx'

/* ═══ F2 Flood early warning ═════════════════════════════════════════ */
export function Flood() {
  const { fmt } = useApp()
  const L = fmt.L
  const level = useLevelLabel()
  const { data, loading } = useTool('get_flood_outlook', { lat: FARM.lat, lon: FARM.lon, days: 30 })
  const r = data?.result
  const levels = ['normal', 'watch', 'warning', 'severe']

  return (
    <div className="pg">
      <PageHeader
        icon="wave"
        eyebrow={L('Climate Shield · F2', 'জলবায়ু ঢাল · F2')}
        title={L('Flood early warning', 'বন্যার আগাম সতর্কতা')}
        sub={L('A 30-day river-flow forecast for the river cell nearest your field, compared with what is normal for this river in this month.', 'আপনার জমির সবচেয়ে কাছের নদী-অংশের ৩০ দিনের প্রবাহ পূর্বাভাস, এই মাসে এই নদীর স্বাভাবিক মাত্রার সঙ্গে তুলনা করে।')}
      />
      {loading || !r ? (
        <Skeleton h={420} label={L('Fetching GloFAS forecast…', 'GloFAS পূর্বাভাস আনছি…')} />
      ) : (
        <>
          <div className="level-meter" role="img" aria-label={level(r.level)}>
            {levels.map((l) => (
              <span key={l} className={`lvl lvl--${levelTone(l)} ${r.level === l ? 'is-on' : ''}`}>
                {level(l)}
              </span>
            ))}
          </div>
          <Advice tone={levelTone(r.level)} icon="wave" title={L(`Watch: river may rise above its usual March level from ${fmt.date(r.first_cross_date)}`, `নজর রাখুন: ${fmt.date(r.first_cross_date)} থেকে নদীর পানি মার্চের স্বাভাবিক মাত্রার ওপরে উঠতে পারে`)} foot={<SourceLink tool="get_flood_outlook" />}>
            {L(
              `Your rice will be at ${r.stage_on_date.en.toLowerCase()} then. No harvest action is needed — keep drains and bund outlets open.`,
              `তখন আপনার ধানে ${r.stage_on_date.bn} অবস্থা থাকবে। ফসল কাটার মতো কিছু করতে হবে না — নালা ও আইলের মুখ খোলা রাখুন।`,
            )}
          </Advice>
          <div className="stats-row stats-row--4">
            <Stat label={L('Today', 'আজ')} value={`${fmt.num(r.forecast[0].discharge)} m³/s`} />
            <Stat label={L('Peak', 'সর্বোচ্চ')} value={`${fmt.num(r.peak.discharge)} m³/s`} sub={fmt.date(r.peak.date)} tone="watch" />
            <Stat label={L('Usual March high (p75)', 'মার্চের স্বাভাবিক উচ্চ (p75)')} value={`${fmt.num(r.percentiles.p75)} m³/s`} />
            <Stat label={L('Crop stage then', 'তখন ফসলের অবস্থা')} value={L(r.stage_on_date.en, r.stage_on_date.bn)} />
          </div>
          <div className="grid-2 grid-2--wide">
            <Card title={L('River flow, next 30 days', 'আগামী ৩০ দিন নদীর প্রবাহ')} icon="chart">
              <FloodChart forecast={r.forecast} percentiles={r.percentiles} />
              <p className="hint">{L('Bands: green = normal, amber = above the 75th percentile, orange = above the 90th, red = above the 98th (1995–2024, same month).', 'রং: সবুজ = স্বাভাবিক, হলুদ = ৭৫তম পার্সেন্টাইলের ওপরে, কমলা = ৯০তম-এর ওপরে, লাল = ৯৮তম-এর ওপরে (১৯৯৫–২০২৪, একই মাস)।')}</p>
            </Card>
            <div className="stack">
              <Card title={L('Heavy rain on your field', 'আপনার জমিতে ভারী বৃষ্টি')} icon="rain" action={<SourceLink tool="get_weather" />}>
                {r.heavy_rain_days.map((d) => (
                  <p key={d.date} className="rain-row">
                    <b>{fmt.date(d.date, { weekday: 'short', day: 'numeric', month: 'short' })}</b>
                    <span>{fmt.num(d.mm)} mm</span>
                    <Badge tone="watch">{L('local waterlogging: low', 'স্থানীয় জলাবদ্ধতা: কম')}</Badge>
                  </p>
                ))}
              </Card>
              <KbQuote kb={KB.flood_pi} />
              <Because items={r.because} />
            </div>
          </div>
          <AboutData>
            <ul>
              <li>{L('GloFAS river cells are about 5 km wide and suit large rivers. They do not capture flash floods in the haor well.', 'GloFAS নদী-অংশ প্রায় ৫ কিমি চওড়া এবং বড় নদীর জন্য উপযোগী। হাওরের আকস্মিক বন্যা এটি ভালোভাবে ধরতে পারে না।')}</li>
              <li>{L('This is a model forecast, not an official BWDB / FFWC warning. Always follow official warnings.', 'এটি একটি মডেল পূর্বাভাস, BWDB / FFWC-র সরকারি সতর্কবার্তা নয়। সবসময় সরকারি সতর্কবার্তা মেনে চলুন।')}</li>
              <li>{L('Normal bands come from the same river cell’s daily history (1995–2024), per calendar month.', 'স্বাভাবিক মাত্রা একই নদী-অংশের দৈনিক ইতিহাস (১৯৯৫–২০২৪) থেকে, মাসভিত্তিক।')}</li>
            </ul>
          </AboutData>
          <DemoNote />
        </>
      )}
    </div>
  )
}

/* ═══ F3 30-season risk test + safest sowing date ════════════════════ */
export function Risk() {
  const { fmt, callTool } = useApp()
  const L = fmt.L
  const { data, loading } = useTool('run_climate_risk', { crop: 'boro_rice', lat: FARM.lat, lon: FARM.lon, years: '1995-2024', dates: CANDIDATE_DATES })
  const [date, setDate] = useState(FARM.transplant_date)
  const [showRules, setShowRules] = useState(false)
  const r = useMemo(() => (data ? computeRiskReport({ date }) : null), [data, date])
  const pick = (d) => {
    setDate(d)
    callTool('run_climate_risk', { crop: 'boro_rice', transplant_date: d, years: '1995-2024' })
  }
  const jan10 = data && data.result.date_options.find((o) => o.date === '2027-01-10')
  const rec = data && data.result.date_options.find((o) => o.date === data.result.recommended_date)

  return (
    <div className="pg">
      <PageHeader
        icon="target"
        eyebrow={L('Climate Shield · F3', 'জলবায়ু ঢাল · F3')}
        title={L('30-season risk test', '৩০ মৌসুমের ঝুঁকি পরীক্ষা')}
        sub={L('We replay your exact plan over the real weather of the last 30 seasons at your field — and count how often you would have lost money.', 'আপনার জমির গত ৩০ মৌসুমের আসল আবহাওয়ায় আপনার পরিকল্পনা আবার চালাই — আর গুনি কতবার লোকসান হতো।')}
      />
      {loading || !r ? (
        <Skeleton h={420} label={L('Reading 30 years of ERA5 weather…', '৩০ বছরের ERA5 আবহাওয়া পড়ছি…')} />
      ) : (
        <>
          <Advice tone="ok" icon="target" title={L(`Transplant on ${fmt.date(data.result.recommended_date)}, not Jan 10`, `১০ জানুয়ারি নয়, ${fmt.date(data.result.recommended_date)} রোপণ করুন`)} foot={<SourceLink tool="run_climate_risk" />}>
            {L(
              `If you had transplanted on Jan 10, you would have lost money in ${jan10.losses} of the last 30 seasons. On ${fmt.date(rec.date)}, only ${rec.losses}.`,
              `১০ জানুয়ারি রোপণ করলে গত ৩০ মৌসুমের ${fmt.num(jan10.losses)}টিতে লোকসান হতো। ${fmt.date(rec.date)} রোপণ করলে মাত্র ${fmt.num(rec.losses)}টিতে।`,
            )}
          </Advice>

          <Card title={L('Try a transplanting date', 'রোপণের তারিখ বদলে দেখুন')} icon="calendar">
            <Segmented value={date} onChange={pick} options={CANDIDATE_DATES.map((d) => ({ value: d, label: fmt.date(d) }))} label="date" />
            <div className="stats-row stats-row--4">
              <Stat big label={L('Chance of a loss', 'লোকসানের সম্ভাবনা')} value={`${fmt.num(r.p_loss * 100)}%`} sub={L(`${r.losses} of 30 seasons`, `৩০টির মধ্যে ${fmt.num(r.losses)}টি মৌসুম`)} tone={r.p_loss > 0.1 ? 'severe' : r.p_loss > 0.05 ? 'watch' : 'ok'} />
              <Stat big label={L('Typical profit (median)', 'সাধারণ লাভ (মধ্যমা)')} value={fmt.money(r.median_profit)} />
              <Stat big label={L('Bad year (worst 10%)', 'খারাপ বছর (সবচেয়ে খারাপ ১০%)')} value={fmt.money(r.p10_profit)} tone={r.p10_profit < 0 ? 'severe' : undefined} />
              <Stat big label={L('Most frequent stress', 'সবচেয়ে বেশি ঝুঁকি')} value={r.top_risks[0] ? L(STRESS_RULES.find((s) => s.id === r.top_risks[0].id).en.split(':')[0], STRESS_RULES.find((s) => s.id === r.top_risks[0].id).bn.split(':')[0]) : '—'} sub={r.top_risks[0] && L(`${r.top_risks[0].years} seasons`, `${fmt.num(r.top_risks[0].years)} মৌসুম`)} />
            </div>
          </Card>

          <div className="grid-2">
            <Card title={L('Profit in each of the last 30 seasons', 'গত ৩০ মৌসুমের প্রতিটির লাভ')} icon="chart">
              <RiskHistogram years={r.years} />
              <div className="legend legend--dots">
                <span><i style={{ background: '#7cc48d' }} />{L('normal season', 'স্বাভাবিক মৌসুম')}</span>
                <span><i style={{ background: '#c98a1d' }} />{L('stress, still profit', 'ঝুঁকি, তবুও লাভ')}</span>
                <span><i style={{ background: '#c0392b' }} />{L('loss year', 'লোকসানের বছর')}</span>
              </div>
            </Card>
            <Card title={L('Seasons with a loss, by date', 'তারিখ অনুযায়ী লোকসানের মৌসুম')} icon="calendar">
              <DateChart options={data.result.date_options} recommended={data.result.recommended_date} current={date} />
              <p className="hint">{L('Green = recommended. Number on each bar = loss seasons out of 30. Ties are broken by median profit.', 'সবুজ = প্রস্তাবিত। প্রতিটি দণ্ডের ওপরের সংখ্যা = ৩০টির মধ্যে লোকসানের মৌসুম। সমান হলে মধ্যমা লাভ দেখে ঠিক করা হয়।')}</p>
            </Card>
          </div>

          <div className="about is-open">
            <button type="button" className="about__toggle" aria-expanded={showRules} onClick={() => setShowRules((v) => !v)}>
              <Icon name="flask" size={16} /> {L('How we calculated this', 'কীভাবে হিসাব করেছি')}
              <Icon name="chevronDown" size={16} className="about__chev" />
            </button>
            {showRules && (
              <div className="about__body">
                <ol className="steps-list">
                  <li>{L('Pull daily weather for 1995–2024 at your field (ERA5) and river history (GloFAS).', 'আপনার জমির ১৯৯৫–২০২৪ সালের দৈনিক আবহাওয়া (ERA5) ও নদীর ইতিহাস (GloFAS) আনা।')}</li>
                  <li>{L('Shift your crop’s growth stages onto each year, starting on the same transplanting day.', 'প্রতি বছরে একই রোপণ দিন থেকে ফসলের বৃদ্ধির ধাপগুলো বসানো।')}</li>
                  <li>{L('Check each stress rule below; each hit cuts the yield by its listed fraction.', 'নিচের প্রতিটি ঝুঁকির নিয়ম পরীক্ষা করা; প্রতিটি মিললে ফলন নির্দিষ্ট অংশ কমে।')}</li>
                  <li>{L('Run the finance engine with that yield → profit for that year.', 'সেই ফলন দিয়ে ফিন্যান্স ইঞ্জিন চালানো → সেই বছরের লাভ।')}</li>
                </ol>
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>{L('Stress rule', 'ঝুঁকির নিয়ম')}</th>
                      <th>{L('Years', 'বছর')}</th>
                      <th>{L('Source', 'উৎস')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {STRESS_RULES.map((s) => (
                      <tr key={s.id}>
                        <td>{L(s.en, s.bn)}</td>
                        <td className="t-mono">{s.years.join(', ')}</td>
                        <td className="t-mono muted">{s.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <Because items={data.because} />
          <p className="honest">
            <Icon name="info" size={16} /> {L('Based on 30 years of past weather — not a forecast.', '৩০ বছরের অতীত আবহাওয়ার ভিত্তিতে — এটি পূর্বাভাস নয়।')}
          </p>
          <DemoNote>{L('Demo: yields per year come from the demo stress rules, not yet from real ERA5 data. The method and screens are final.', 'ডেমো: প্রতি বছরের ফলন ডেমো নিয়ম থেকে, এখনো আসল ERA5 ডেটা থেকে নয়। পদ্ধতি ও স্ক্রিন চূড়ান্ত।')}</DemoNote>
        </>
      )}
    </div>
  )
}
