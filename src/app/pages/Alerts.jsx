import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useApp } from '../store.jsx'
import { Badge, Card, DemoNote, PageHeader, levelTone, useLevelLabel } from '../ui/kit.jsx'

const KIND_ICON = { ndvi: 'satellite', heavy_rain: 'rain', flood: 'wave', outbreak: 'bug', fertilizer: 'leaf' }

const STEPS = [
  ['satellite', 'Satellite image', 'স্যাটেলাইট ছবি', 'satellite'],
  ['weather', 'Weather & water', 'আবহাওয়া ও সেচ', 'rain'],
  ['flood', 'River flow', 'নদীর প্রবাহ', 'wave'],
  ['outbreak', 'Nearby disease reports', 'কাছের রোগের রিপোর্ট', 'bug'],
]

export default function Alerts() {
  const { fmt, alerts, markAllRead, unread, runMonitoring, monitor } = useApp()
  const L = fmt.L
  const level = useLevelLabel()
  const [open, setOpen] = useState(null)
  const stepIdx = STEPS.findIndex((s) => s[0] === monitor.step)

  return (
    <div className="pg">
      <PageHeader
        icon="bell"
        eyebrow={L('Background monitoring', 'পটভূমিতে নজরদারি')}
        title={L('Alerts', 'সতর্কবার্তা')}
        sub={L('Every morning AristaTerra checks your field from space, the river forecast, the weather and nearby disease reports — and only messages you when something needs you.', 'প্রতিদিন সকালে AristaTerra মহাকাশ থেকে আপনার জমি, নদীর পূর্বাভাস, আবহাওয়া ও কাছের রোগের রিপোর্ট দেখে — আর শুধু দরকার হলেই আপনাকে জানায়।')}
        actions={
          <button type="button" className="btn btn--ghost" onClick={markAllRead} disabled={!unread}>
            <Icon name="check" size={16} /> {L('Mark all read', 'সব পড়া হয়েছে')}
          </button>
        }
      />

      <Card className="monitor" tone="dark">
        <div className="monitor__row">
          <div>
            <p className="monitor__title">{L('Daily check · 6:00 am', 'দৈনিক পরীক্ষা · সকাল ৬টা')}</p>
            <p className="monitor__sub">
              {monitor.lastRun
                ? L('Last run just now. Results below and in Proof mode.', 'এইমাত্র চলেছে। ফলাফল নিচে ও প্রমাণ মোডে।')
                : L('In the real app this runs on a schedule. For the demo, run it now and watch each step.', 'আসল অ্যাপে এটি নির্ধারিত সময়ে চলে। ডেমোর জন্য এখনই চালান, প্রতিটি ধাপ দেখুন।')}
            </p>
          </div>
          <button type="button" className="btn btn--ok" onClick={runMonitoring} disabled={monitor.running}>
            <Icon name={monitor.running ? 'refresh' : 'bolt'} size={18} className={monitor.running ? 'spin' : ''} />
            {monitor.running ? L('Running…', 'চলছে…') : L('Run monitoring now', 'এখনই নজরদারি চালান')}
          </button>
        </div>
        <ol className="monitor__steps">
          {STEPS.map(([id, en, bn, icon], i) => {
            const state = monitor.running ? (i < stepIdx ? 'done' : i === stepIdx ? 'now' : 'wait') : monitor.lastRun ? 'done' : 'wait'
            return (
              <li key={id} className={`mstep mstep--${state}`}>
                <span className="mstep__icon">
                  <Icon name={state === 'done' ? 'check' : icon} size={16} />
                </span>
                {L(en, bn)}
              </li>
            )
          })}
        </ol>
      </Card>

      <ul className="alerts">
        {alerts.map((a) => (
          <li key={a.id} className={`alert alert--${levelTone(a.level)} ${a.read ? '' : 'is-unread'}`}>
            <span className="alert__icon">
              <Icon name={KIND_ICON[a.kind] ?? 'bell'} size={20} />
            </span>
            <div className="alert__main">
              <div className="alert__top">
                <Badge tone={levelTone(a.level)}>{level(a.level)}</Badge>
                <time>{fmt.date(a.created, { day: 'numeric', month: 'short', year: 'numeric' })}</time>
                {!a.read && <span className="alert__new">{L('New', 'নতুন')}</span>}
              </div>
              <h3>{L(a.title_en, a.title_bn)}</h3>
              <p>{L(a.body_en, a.body_bn)}</p>
              <div className="alert__actions">
                <a className="btn btn--dark btn--sm" href={`#${a.route}`}>
                  {L('Open', 'খুলুন')} <Icon name="chevronRight" size={15} />
                </a>
                <button type="button" className="link-sm" onClick={() => setOpen(open === a.id ? null : a.id)} aria-expanded={open === a.id}>
                  <Icon name="info" size={14} /> {L('Why am I seeing this?', 'কেন এই বার্তা?')}
                </button>
              </div>
              {open === a.id && (
                <div className="because">
                  <p className="because__title">{L('Because', 'কারণ')}</p>
                  <ul>
                    {a.because.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                  <p className="because__src t-mono">{Object.values(a.source).flat().join(' · ')}</p>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      <DemoNote />
    </div>
  )
}
