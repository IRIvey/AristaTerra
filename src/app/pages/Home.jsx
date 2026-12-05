import { Icon } from '../../components/ui.jsx'
import { Veggie } from '../../components/Veggies.jsx'
import { DEMO_TODAY, FARM, FIELD, GROWTH_STAGES, PLAN, dat, stageOn } from '../data/demo.js'
import { useApp, useTool } from '../store.jsx'
import { Badge, Card, DemoNote, Skeleton, SourceLink, levelTone, useLevelLabel } from '../ui/kit.jsx'
import { Sparkline } from '../ui/charts.jsx'
import { daysBetween } from '../lib/format.js'

function StatusCard({ to, icon, tone, title, line, sub, tool, loading, children }) {
  const { fmt } = useApp()
  return (
    <article className={`scard scard--${tone}`}>
      <a href={`#${to}`} className="scard__link" aria-label={title} />
      <div className="scard__top">
        <span className="scard__icon">
          <Icon name={icon} size={24} />
        </span>
        <span className="scard__title">{title}</span>
        <Icon name="chevronRight" size={18} className="scard__chev" />
      </div>
      {loading ? (
        <p className="scard__line scard__line--loading">{fmt.L('Checking…', 'দেখছি…')}</p>
      ) : (
        <>
          <p className="scard__line">{line}</p>
          {sub && <p className="scard__sub">{sub}</p>}
          {children}
        </>
      )}
      <div className="scard__foot">
        <SourceLink tool={tool} />
      </div>
    </article>
  )
}

export default function Home() {
  const { fmt, alerts, runMonitoring, monitor } = useApp()
  const L = fmt.L
  const level = useLevelLabel()
  const ndvi = useTool('get_field_health', { field_id: FIELD.id })
  const flood = useTool('get_flood_outlook', { lat: FARM.lat, lon: FARM.lon, days: 30 })
  const water = useTool('plan_irrigation', { field_id: FIELD.id, days: 7 })
  const out = useTool('get_outbreaks', { lat: FARM.lat, lon: FARM.lon, radius_km: 10, days: 14 })
  const wx = useTool('get_weather', { lat: FARM.lat, lon: FARM.lon, days: 16 })

  const stage = stageOn(DEMO_TODAY)
  const day = dat()
  const total = 112
  const harvest = PLAN.find((p) => p.id === 'harvest')
  const todayWater = water.data?.result.days[0]
  const tomorrow = water.data?.result.days[1]
  const blast = out.data?.result.alerts.find((a) => a.disease === 'Rice blast')
  const recent = alerts.slice(0, 3)

  const todos = [
    { icon: 'drop', en: 'No irrigation today or tomorrow — rain on Friday covers it', bn: 'আজ ও কাল সেচ নয় — শুক্রবারের বৃষ্টিতেই হবে', to: '/app/water' },
    { icon: 'leaf', en: 'Urea dose 2 moved from Feb 19 to Feb 21 (rain)', bn: 'ইউরিয়ার ২য় কিস্তি ১৯ থেকে ২১ ফেব্রুয়ারি (বৃষ্টির কারণে)', to: '/app/fertilizer' },
    { icon: 'camera', en: 'Scan a leaf from the north-west corner', bn: 'উত্তর-পশ্চিম কোণের একটি পাতা স্ক্যান করুন', to: '/app/disease' },
  ]

  return (
    <div className="home">
      <section className="hello">
        <div className="hello__text">
          <p className="hello__eyebrow">
            {L('Good morning', 'শুভ সকাল')} · {fmt.L(FARM.location_en, FARM.location_bn)}
          </p>
          <h1 className="hello__title">{L('Your field at a glance', 'এক নজরে আপনার জমি')}</h1>
          <div className="hello__chips">
            <span className="chip">
              <Veggie kind="paddy" size={22} float={false} className="chip__veg" />
              {L('Boro rice', 'বোরো ধান')} · {FARM.variety}
            </span>
            <span className="chip">
              {L(stage.en, stage.bn)} · {L('day', 'দিন')} {fmt.num(day)}
            </span>
            <span className="chip">
              {L('Harvest in about', 'ফসল কাটা প্রায়')} {fmt.num(daysBetween(DEMO_TODAY, harvest.date))} {L('days', 'দিন পর')}
            </span>
          </div>
        </div>
        <div className="season-bar" aria-label={L('Season progress', 'মৌসুমের অগ্রগতি')}>
          <div className="season-bar__track">
            {GROWTH_STAGES.map((s) => (
              <span key={s.id} style={{ flex: s.to - s.from + 1 }} className={s.id === stage.id ? 'is-now' : day > s.to ? 'is-done' : ''}>
                <em>{L(s.en, s.bn)}</em>
              </span>
            ))}
            <i className="season-bar__now" style={{ left: `${(day / total) * 100}%` }} />
          </div>
        </div>
      </section>

      <div className="scards">
        <StatusCard
          to="/app/field"
          icon="satellite"
          tool="get_field_health"
          loading={ndvi.loading}
          tone={ndvi.data?.result.flagged_zones.length ? 'warning' : 'ok'}
          title={L('Crop health', 'ফসলের স্বাস্থ্য')}
          line={L('North-west corner looks weaker — scan a leaf there', 'উত্তর-পশ্চিম কোণ দুর্বল — ওখানকার পাতা স্ক্যান করুন')}
          sub={ndvi.data && `${L('Satellite', 'স্যাটেলাইট')} · ${fmt.date(ndvi.data.result.last_clear)} · NDVI ${fmt.num(ndvi.data.result.scenes.at(-1).ndvi_mean, 2)}`}
        >
          {ndvi.data && <Sparkline values={ndvi.data.result.scenes.map((s) => s.ndvi_mean)} />}
        </StatusCard>

        <StatusCard
          to="/app/flood"
          icon="wave"
          tool="get_flood_outlook"
          loading={flood.loading}
          tone={levelTone(flood.data?.result.level)}
          title={L('Flood', 'বন্যা')}
          line={flood.data && (flood.data.result.level === 'normal' ? L('River flow normal for 30 days', '৩০ দিন নদীর প্রবাহ স্বাভাবিক') : L(`River may rise above normal around ${fmt.date(flood.data.result.first_cross_date)}`, `${fmt.date(flood.data.result.first_cross_date)}-এর দিকে নদীর পানি স্বাভাবিকের ওপরে উঠতে পারে`))}
          sub={flood.data && `${level(flood.data.result.level)} · ${L('no action needed now', 'এখন কিছু করতে হবে না')}`}
        >
          {flood.data && <Sparkline values={flood.data.result.forecast.map((f) => f.discharge)} color="#2a6f97" />}
        </StatusCard>

        <StatusCard
          to="/app/water"
          icon="drop"
          tool="plan_irrigation"
          loading={water.loading}
          tone="sky"
          title={L('Water today', 'আজকের পানি')}
          line={L('No irrigation today. Skip tomorrow — rain is coming.', 'আজ সেচ নয়। কালও না — বৃষ্টি আসছে।')}
          sub={todayWater && `${L('AWD tube', 'AWD পাইপ')}: ${fmt.num(todayWater.level_start_cm, 1)} cm · ${L('rain Fri', 'শুক্র বৃষ্টি')} ${fmt.num(tomorrow.rain)} mm`}
        />

        <StatusCard
          to="/app/disease"
          icon="camera"
          tool="get_outbreaks"
          loading={out.loading}
          tone={blast ? 'severe' : 'ok'}
          title={L('Disease nearby', 'কাছাকাছি রোগ')}
          line={blast ? L(`${blast.n} blast reports within 10 km — check your rice`, `১০ কিমির মধ্যে ${fmt.num(blast.n)}টি ব্লাস্ট রিপোর্ট — ধান দেখুন`) : L('No outbreaks nearby', 'কাছে কোনো প্রাদুর্ভাব নেই')}
          sub={L('Last 14 days · seeded demo reports', 'গত ১৪ দিন · ডেমো রিপোর্ট')}
        />
      </div>

      <div className="home__grid">
        <Card title={L('Today', 'আজকের কাজ')} icon="check">
          <ul className="todo">
            {todos.map((t, i) => (
              <li key={i}>
                <a href={`#${t.to}`}>
                  <span className="todo__icon">
                    <Icon name={t.icon} size={18} />
                  </span>
                  <span>{L(t.en, t.bn)}</span>
                  <Icon name="chevronRight" size={16} />
                </a>
              </li>
            ))}
          </ul>
        </Card>

        <Card title={L('Next 7 days', 'আগামী ৭ দিন')} icon="rain" action={<SourceLink tool="get_weather" />}>
          {wx.loading ? (
            <Skeleton h={120} />
          ) : (
            <div className="wx">
              {wx.data.result.daily.slice(0, 7).map((d) => (
                <div key={d.date} className={`wx__day ${d.precipitation_sum >= 20 ? 'is-heavy' : ''}`}>
                  <span className="wx__wd">{fmt.weekday(d.date)}</span>
                  <Icon name={d.precipitation_sum >= 5 ? 'rain' : 'sun'} size={22} />
                  <span className="wx__t">
                    {fmt.num(d.temperature_2m_max)}°<em>{fmt.num(d.temperature_2m_min)}°</em>
                  </span>
                  <span className="wx__r">{d.precipitation_sum > 0 ? `${fmt.num(d.precipitation_sum)} mm` : '—'}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card
          title={L('Latest alerts', 'সাম্প্রতিক সতর্কবার্তা')}
          icon="bell"
          action={
            <a href="#/app/alerts" className="link-sm">
              {L('All alerts', 'সব বার্তা')}
            </a>
          }
          className="home__alerts"
        >
          <ul className="mini-alerts">
            {recent.map((a) => (
              <li key={a.id}>
                <Badge tone={levelTone(a.level)}>{level(a.level)}</Badge>
                <a href={`#${a.route}`}>{L(a.title_en, a.title_bn)}</a>
                <time>{fmt.date(a.created)}</time>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn--dark btn--block" onClick={runMonitoring} disabled={monitor.running}>
            <Icon name="bolt" size={18} />
            {monitor.running ? L('Checking satellite, river, weather…', 'স্যাটেলাইট, নদী, আবহাওয়া দেখছি…') : L('Run today’s monitoring now', 'আজকের নজরদারি এখনই চালান')}
          </button>
          <p className="hint">{L('Normally runs by itself every morning. This button is for the demo.', 'সাধারণত প্রতিদিন সকালে নিজে থেকেই চলে। এই বোতামটি ডেমোর জন্য।')}</p>
        </Card>

        <Card title={L('Ask in your own words', 'নিজের ভাষায় প্রশ্ন করুন')} icon="mic" className="home__ask">
          <div className="ask-chips">
            {[
              ['Should I irrigate today?', 'আজ কি সেচ দেব?'],
              ['When should I apply urea?', 'ইউরিয়া কখন দেব?'],
              ['How much will I earn?', 'কত লাভ হবে?'],
              ['What if rain is 30% less?', 'বৃষ্টি ৩০% কম হলে কী হবে?'],
            ].map(([en, bn]) => (
              <a key={en} href={`#/app/chat?q=${encodeURIComponent(L(en, bn))}`} className="ask-chip">
                {L(en, bn)}
              </a>
            ))}
          </div>
          <a href="#/app/chat" className="ask-bar">
            <Icon name="mic" size={20} />
            {L('Tap to speak or type…', 'বলতে বা লিখতে ট্যাপ করুন…')}
          </a>
        </Card>
      </div>
      <DemoNote />
    </div>
  )
}
