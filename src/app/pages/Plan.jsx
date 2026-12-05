import { useEffect, useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { Veggie } from '../../components/Veggies.jsx'
import { DEMO_TODAY, FARM, PLAN, PRICE } from '../data/demo.js'
import { daysBetween } from '../lib/format.js'
import { useApp, useTool } from '../store.jsx'
import { AboutData, Advice, Badge, Because, Card, DemoNote, PageHeader, Skeleton, SourceLink, Stat } from '../ui/kit.jsx'

/* ═══ B2 Crop ranking + B3 Season plan ═══════════════════════════════ */
const KIND_ICON = { sow: 'leaf', prep: 'layers', fert: 'flask', water: 'drop', check: 'eye', stage: 'spark', harvest: 'check' }

export function Plan() {
  const { fmt } = useApp()
  const L = fmt.L
  const crops = useTool('recommend_crops', { season: 'boro', soil: 'loam', water: 'tubewell', budget_bdt: FARM.budget_bdt })
  const plan = useTool('build_season_plan', { crop: 'boro_rice', variety: FARM.variety, transplant_date: FARM.transplant_date })
  const waterLbl = { high: L('High water', 'বেশি পানি'), medium: L('Medium water', 'মাঝারি পানি'), low: L('Low water', 'কম পানি') }

  const first = PLAN[0].date
  const last = PLAN.at(-1).date
  const span = daysBetween(first, last)
  const pos = (d) => `${(daysBetween(first, d) / span) * 100}%`

  return (
    <div className="pg">
      <PageHeader
        icon="calendar"
        eyebrow={L('Plan & money · B2 · B3', 'পরিকল্পনা ও টাকা · B2 · B3')}
        title={L('Season plan & crop choice', 'মৌসুম পরিকল্পনা ও ফসল বাছাই')}
        sub={L('Which crop fits your land, water and budget — and every step of the season, dated.', 'কোন ফসল আপনার জমি, পানি ও বাজেটে মানায় — আর পুরো মৌসুমের প্রতিটি কাজ তারিখসহ।')}
      />

      <h2 className="section-title">
        <Icon name="leaf" size={20} /> {L('Crops ranked for your field', 'আপনার জমির জন্য ফসলের ক্রম')}
        <SourceLink tool="recommend_crops" />
      </h2>
      {crops.loading ? (
        <Skeleton h={200} />
      ) : (
        <div className="crops">
          {crops.data.result.options.map((c, i) => (
            <article key={c.id} className={`crop ${i === 0 ? 'crop--top' : ''} ${c.fits_budget ? '' : 'crop--over'}`}>
              <div className="crop__head">
                <Veggie kind={c.veg} size={44} float={false} />
                <div>
                  <h3>
                    {fmt.num(i + 1)}. {L(c.en, c.bn)}
                  </h3>
                  <p className="muted">{c.variety}</p>
                </div>
                {i === 0 && <Badge tone="ok">{L('Chosen', 'বাছাই করা')}</Badge>}
              </div>
              <div className="crop__score">
                <span style={{ width: `${c.score * 100}%` }} />
              </div>
              <dl className="crop__nums">
                <dt>{L('Cost', 'খরচ')}</dt>
                <dd>{fmt.money(c.cost)}</dd>
                <dt>{L('Profit (typical)', 'লাভ (সাধারণ)')}</dt>
                <dd>{fmt.money(c.profit)}</dd>
                <dt>{L('Loss seasons', 'লোকসানের মৌসুম')}</dt>
                <dd>
                  {fmt.num(Math.round(c.p_loss * 30))} / {fmt.num(30)}
                </dd>
                <dt>{L('Water', 'পানি')}</dt>
                <dd>{waterLbl[c.water]}</dd>
              </dl>
              {!c.fits_budget && (
                <p className="crop__warn">
                  <Icon name="alert" size={15} /> {L(`Needs more than your ৳${FARM.budget_bdt.toLocaleString('en-US')} budget`, `আপনার ৳${fmt.num(FARM.budget_bdt)} বাজেটের বেশি লাগবে`)}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      <Card
        title={L(`${FARM.variety} · transplanted ${fmt.date(FARM.transplant_date)}`, `${FARM.variety} · রোপণ ${fmt.date(FARM.transplant_date)}`)}
        icon="calendar"
        action={<SourceLink tool="build_season_plan" />}
        className="plan-card"
      >
        {plan.loading ? (
          <Skeleton h={300} />
        ) : (
          <>
            <div className="gantt" aria-hidden="true">
              <div className="gantt__axis">
                {['2026-12-01', '2027-01-01', '2027-02-01', '2027-03-01', '2027-04-01', '2027-05-01'].map((m) =>
                  daysBetween(first, m) >= 0 && daysBetween(m, last) >= 0 ? (
                    <span key={m} style={{ left: pos(m) }}>
                      {fmt.date(m, { month: 'short' })}
                    </span>
                  ) : null,
                )}
              </div>
              <div className="gantt__track">
                {plan.data.result.events.map((e) => (
                  <i key={e.id} className={`gantt__ev gantt__ev--${e.kind} ${e.end ? 'is-span' : ''}`} style={{ left: pos(e.date), width: e.end ? `calc(${pos(e.end)} - ${pos(e.date)})` : undefined }} />
                ))}
                <b className="gantt__today" style={{ left: pos(DEMO_TODAY) }}>
                  <em>{L('Today', 'আজ')}</em>
                </b>
              </div>
            </div>
            <ol className="timeline">
              {plan.data.result.events.map((e) => {
                const past = daysBetween(e.end ?? e.date, DEMO_TODAY) > 0
                const now = daysBetween(e.date, DEMO_TODAY) >= 0 && daysBetween(DEMO_TODAY, e.end ?? e.date) >= 0
                const soon = !past && !now && daysBetween(DEMO_TODAY, e.date) <= 7
                return (
                  <li key={e.id} className={`tl tl--${e.kind} ${past ? 'is-past' : ''} ${now ? 'is-now' : ''} ${soon ? 'is-soon' : ''}`}>
                    <span className="tl__dot">
                      <Icon name={KIND_ICON[e.kind]} size={15} />
                    </span>
                    <div className="tl__date">
                      <b>{fmt.date(e.date)}</b>
                      {e.end && <span>→ {fmt.date(e.end)}</span>}
                    </div>
                    <div className="tl__body">
                      <p>{L(e.en, e.bn)}</p>
                      {e.planned && (
                        <p className="tl__moved">
                          <Icon name="rain" size={14} /> {L(`was ${fmt.date(e.planned)}`, `আগে ছিল ${fmt.date(e.planned)}`)}
                        </p>
                      )}
                    </div>
                    {now && <Badge tone="info">{L('Now', 'এখন')}</Badge>}
                    {soon && <Badge tone="watch">{L('This week', 'এ সপ্তাহে')}</Badge>}
                    {past && <Icon name="check" size={16} className="tl__done" />}
                  </li>
                )
              })}
            </ol>
          </>
        )}
      </Card>
      {plan.data && <Because items={plan.data.because.concat(crops.data?.because ?? [])} />}
      <DemoNote />
    </div>
  )
}

/* ═══ B4 Finance + B7 What-if ════════════════════════════════════════ */
const PRESETS = [
  { id: 'base', en: 'My plan', bn: 'আমার পরিকল্পনা', v: { rain: 0, budget: 0, price: 0 } },
  { id: 'dry', en: 'Rain 30% less', bn: 'বৃষ্টি ৩০% কম', v: { rain: -0.3, budget: 0, price: 0 } },
  { id: 'cut', en: 'Budget 40% less', bn: 'বাজেট ৪০% কম', v: { rain: 0, budget: -0.4, price: 0 } },
  { id: 'price', en: 'Price falls 15%', bn: 'দাম ১৫% কমে', v: { rain: 0, budget: 0, price: -0.15 } },
]

function Slider({ label, value, onChange, min, max, step = 0.05 }) {
  const { fmt } = useApp()
  return (
    <label className="slider">
      <span className="slider__top">
        <span>{label}</span>
        <b className={value < 0 ? 'neg' : value > 0 ? 'pos' : ''}>{value === 0 ? fmt.L('as planned', 'পরিকল্পনামতো') : `${fmt.signed(Math.round(value * 100))}%`}</b>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  )
}

export function Finance() {
  const { fmt, callTool } = useApp()
  const L = fmt.L
  const fin = useTool('compute_financials', { field_id: 'fld_demo_01', crop: 'boro_rice', area_acres: FARM.size_acres })
  const [inp, setInp] = useState({ rain: 0, budget: 0, price: 0 })
  const [sim, setSim] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let live = true
    const t = setTimeout(async () => {
      setBusy(true)
      const out = await callTool('simulate_scenario', inp)
      if (live) {
        setSim(out.result)
        setBusy(false)
      }
    }, 350)
    return () => {
      live = false
      clearTimeout(t)
    }
  }, [inp, callTool])

  const f = fin.data?.result
  const rowLbl = {
    total_cost: L('Total cost', 'মোট খরচ'),
    yield_kg: L('Yield', 'ফলন'),
    revenue: L('Sales', 'বিক্রি'),
    net_profit: L('Profit', 'লাভ'),
    roi: L('Return on money', 'বিনিয়োগে লাভ'),
    p_loss: L('Loss seasons (of 30)', 'লোকসানের মৌসুম (৩০টির মধ্যে)'),
    median_profit: L('Profit in a normal year', 'সাধারণ বছরে লাভ'),
  }
  const show = (k, v) => (k === 'roi' ? fmt.pct(v) : k === 'p_loss' ? fmt.num(Math.round(v * 30)) : k === 'yield_kg' ? `${fmt.num(v)} ${L('kg', 'কেজি')}` : fmt.money(v))
  const showDiff = (k, d) => {
    if (Math.abs(d) < 0.0005) return '—'
    if (k === 'roi') return `${fmt.signed(Math.round(d * 100))} pt`
    if (k === 'p_loss') return fmt.signed(Math.round(d * 30))
    if (k === 'yield_kg') return `${fmt.signed(Math.round(d))} ${L('kg', 'কেজি')}`
    return `${d > 0 ? '+' : '−'}${fmt.money(Math.abs(d))}`
  }
  const good = (k, d) => (k === 'total_cost' || k === 'p_loss' ? d < 0 : d > 0)
  const noteLbl = {
    fert: L('Fertilizer cut', 'সার কমানো'),
    weed: L('Weeding labour cut', 'আগাছা শ্রমিক কমানো'),
    ipm: L('Pest control cut', 'বালাই দমন কমানো'),
    area: L('Smaller area planted', 'কম জমিতে চাষ'),
  }
  const presetOn = PRESETS.find((p) => p.v.rain === inp.rain && p.v.budget === inp.budget && p.v.price === inp.price)?.id

  return (
    <div className="pg">
      <PageHeader
        icon="coins"
        eyebrow={L('Plan & money · B4 · B7', 'পরিকল্পনা ও টাকা · B4 · B7')}
        title={L('Money & what-if', 'টাকা ও “যদি এমন হয়”')}
        sub={L('Every taka itemised for your 0.66 acre. Then change rain, budget or price and see what happens — same engine, new inputs.', 'আপনার ০.৬৬ একরের প্রতিটি টাকার হিসাব। তারপর বৃষ্টি, বাজেট বা দাম বদলে দেখুন কী হয় — একই হিসাব, নতুন তথ্য।')}
      />
      {fin.loading ? (
        <Skeleton h={360} />
      ) : (
        <>
          <div className="stats-row stats-row--4">
            <Stat big label={L('Total cost', 'মোট খরচ')} value={fmt.money(f.total_cost)} sub={L(`budget ${fmt.money(FARM.budget_bdt)}`, `বাজেট ${fmt.money(FARM.budget_bdt)}`)} />
            <Stat big label={L('Expected sales', 'আশা করা বিক্রি')} value={fmt.money(f.revenue)} sub={`${fmt.num(f.yield_kg)} ${L('kg', 'কেজি')} × ৳${fmt.num(f.price_bdt_per_kg, 2)}`} />
            <Stat big tone="ok" label={L('Profit', 'লাভ')} value={fmt.money(f.net_profit)} sub={L(`${fmt.pct(f.roi)} return`, `${fmt.pct(f.roi)} লাভের হার`)} />
            <Stat big label={L('Break-even yield', 'লাভ-ক্ষতিহীন ফলন')} value={`${fmt.num(f.breakeven_yield_kg)} ${L('kg', 'কেজি')}`} sub={L(`or price ৳${f.breakeven_price.toFixed(2)}/kg`, `বা দাম ৳${fmt.num(f.breakeven_price, 2)}/কেজি`)} />
          </div>
          <div className="grid-2 grid-2--wide">
            <Card title={L('Where the money goes', 'টাকা কোথায় যায়')} icon="coins" action={<SourceLink tool="compute_financials" />}>
              <table className="tbl tbl--money">
                <tbody>
                  {f.items.map((i) => (
                    <tr key={i.key}>
                      <th>{L(i.en, i.bn)}</th>
                      <td className="tbl__bar">
                        <span style={{ width: `${(i.bdt / f.total_cost) * 100}%` }} />
                      </td>
                      <td>{fmt.money(i.bdt)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th>{L('Total', 'মোট')}</th>
                    <td />
                    <td>{fmt.money(f.total_cost)}</td>
                  </tr>
                </tfoot>
              </table>
            </Card>
            <div className="stack">
              <Advice tone="watch" icon="alert" title={L('Selling price is a seeded reference, not a live market price', 'বিক্রয়মূল্য একটি নির্ধারিত রেফারেন্স, বাজারের আসল দাম নয়')}>
                {L(
                  `We use ৳${PRICE.bdt_per_maund.toLocaleString('en-US')} per maund (৳${PRICE.bdt_per_kg}/kg) from market_prices.json. Change it in What-if below to test your own price.`,
                  `market_prices.json থেকে প্রতি মণ ৳${fmt.num(PRICE.bdt_per_maund)} (৳${fmt.num(PRICE.bdt_per_kg, 2)}/কেজি) ধরা হয়েছে। নিচের “যদি”-তে নিজের দাম বসিয়ে দেখুন।`,
                )}
              </Advice>
              <Because items={fin.data.because} />
            </div>
          </div>
        </>
      )}

      <Card title={L('What if…?', 'যদি এমন হয়…?')} icon="sliders" action={<SourceLink tool="simulate_scenario" />} className="whatif">
        <div className="whatif__presets">
          {PRESETS.map((p) => (
            <button key={p.id} type="button" className={`chip-btn ${presetOn === p.id ? 'is-on' : ''}`} onClick={() => setInp(p.v)}>
              {L(p.en, p.bn)}
            </button>
          ))}
        </div>
        <div className="whatif__grid">
          <div className="whatif__sliders">
            <Slider label={L('Rain this season', 'এ মৌসুমের বৃষ্টি')} value={inp.rain} min={-0.3} max={0} step={0.3} onChange={(rain) => setInp({ rain, budget: 0, price: 0 })} />
            <Slider label={L('My budget', 'আমার বাজেট')} value={inp.budget} min={-0.4} max={0} step={0.4} onChange={(budget) => setInp({ rain: 0, budget, price: 0 })} />
            <Slider label={L('Selling price', 'বিক্রয়মূল্য')} value={inp.price} min={-0.15} max={0} step={0.15} onChange={(price) => setInp({ rain: 0, budget: 0, price })} />
            {sim?.notes.length > 0 && (
              <div className="whatif__notes">
                <p className="because__title">{L('To fit the budget we…', 'বাজেটে মেলাতে আমরা…')}</p>
                <ul>
                  {sim.notes.map((n) => (
                    <li key={n.key}>
                      {noteLbl[n.key]} — {fmt.pct(n.frac)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className={`whatif__table ${busy ? 'is-busy' : ''}`}>
            {!sim ? (
              <Skeleton h={260} />
            ) : (
              <table className="tbl tbl--diff">
                <thead>
                  <tr>
                    <th />
                    <th>{L('My plan', 'আমার পরিকল্পনা')}</th>
                    <th>{L('What if', 'যদি')}</th>
                    <th>{L('Change', 'পরিবর্তন')}</th>
                  </tr>
                </thead>
                <tbody>
                  {sim.rows.map((r) => (
                    <tr key={r.key} className={r.key === 'net_profit' ? 'is-key' : ''}>
                      <th>{rowLbl[r.key]}</th>
                      <td>{show(r.key, r.base)}</td>
                      <td>{show(r.key, r.now)}</td>
                      <td className={Math.abs(r.diff) < 0.0005 ? '' : good(r.key, r.diff) ? 'pos' : 'neg'}>{showDiff(r.key, r.diff)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </Card>
      <AboutData>
        <ul>
          <li>{L('The what-if engine does not guess: it re-runs the same finance arithmetic and the same 30-season risk test with your changed inputs.', '“যদি” অংশ অনুমান করে না: বদলানো তথ্য দিয়ে একই হিসাব আর একই ৩০ মৌসুমের ঝুঁকি পরীক্ষা আবার চালায়।')}</li>
          <li>{L('Less rain means more pump hours and lower yield; a smaller budget cuts fertilizer and labour first, then area.', 'কম বৃষ্টি মানে বেশি পাম্প চালানো ও কম ফলন; কম বাজেটে আগে সার ও শ্রমিক কমে, তারপর জমি।')}</li>
        </ul>
      </AboutData>
      <DemoNote />
    </div>
  )
}
