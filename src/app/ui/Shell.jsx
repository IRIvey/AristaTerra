import { useEffect, useRef, useState } from 'react'
import { Icon, Logo } from '../../components/ui.jsx'
import { DEMO_TODAY, FIELD, dat } from '../data/demo.js'
import { useApp } from '../store.jsx'

export const NAV = [
  { group: null, items: [
    { path: '/app/home', icon: 'home', en: 'Home', bn: 'হোম' },
    { path: '/app/chat', icon: 'chat', en: 'Ask AristaTerra', bn: 'প্রশ্ন করুন' },
    { path: '/app/alerts', icon: 'bell', en: 'Alerts', bn: 'সতর্কবার্তা', badge: true },
  ] },
  { group: ['Field Watch', 'মাঠ পাহারা'], items: [
    { path: '/app/field', icon: 'satellite', en: 'Crop health', bn: 'ফসলের স্বাস্থ্য', tag: 'F1' },
    { path: '/app/disease', icon: 'camera', en: 'Leaf scan & outbreaks', bn: 'পাতা স্ক্যান ও প্রাদুর্ভাব', tag: 'F6' },
  ] },
  { group: ['Climate Shield', 'জলবায়ু ঢাল'], items: [
    { path: '/app/flood', icon: 'wave', en: 'Flood warning', bn: 'বন্যা সতর্কতা', tag: 'F2' },
    { path: '/app/risk', icon: 'target', en: '30-season risk test', bn: '৩০ মৌসুমের ঝুঁকি', tag: 'F3' },
  ] },
  { group: ['Smart Inputs', 'স্মার্ট উপকরণ'], items: [
    { path: '/app/water', icon: 'drop', en: 'Water this week', bn: 'এই সপ্তাহের সেচ', tag: 'F4' },
    { path: '/app/soil', icon: 'flask', en: 'Soil', bn: 'মাটি', tag: 'F5' },
    { path: '/app/fertilizer', icon: 'leaf', en: 'Fertilizer & pests', bn: 'সার ও বালাই', tag: 'B5·B6' },
  ] },
  { group: ['Plan & money', 'পরিকল্পনা ও টাকা'], items: [
    { path: '/app/plan', icon: 'calendar', en: 'Season plan & crops', bn: 'মৌসুম পরিকল্পনা ও ফসল', tag: 'B2·B3' },
    { path: '/app/finance', icon: 'coins', en: 'Money & what-if', bn: 'টাকা ও “যদি”', tag: 'B4·B7' },
  ] },
  { group: ['For partners', 'পার্টনারদের জন্য'], items: [{ path: '/app/report', icon: 'file', en: 'Farm risk report', bn: 'খামার ঝুঁকি রিপোর্ট', tag: 'B2B' }] },
]

const TABS = [
  { path: '/app/home', icon: 'home', en: 'Home', bn: 'হোম' },
  { path: '/app/chat', icon: 'chat', en: 'Ask', bn: 'প্রশ্ন' },
  { path: '/app/field', icon: 'satellite', en: 'Field', bn: 'জমি' },
  { path: '/app/alerts', icon: 'bell', en: 'Alerts', bn: 'বার্তা', badge: true },
]

export function Shell({ route, children }) {
  const app = useApp()
  const { fmt, unread, monitor, runMonitoring, traceOpen, setTraceOpen, trace, lang, setLang, toast } = app
  const [drawer, setDrawer] = useState(false)
  const bare = route.startsWith('/app/onboarding')

  useEffect(() => setDrawer(false), [route])

  const toggleLang = () => setLang(lang === 'en' ? 'bn' : 'en')
  const calls = trace.filter((s) => s.kind === 'tool_call').length

  return (
    <div className={`shell ${traceOpen ? 'shell--trace' : ''} ${bare ? 'shell--bare' : ''}`}>
      {!bare && (
        <aside className={`side ${drawer ? 'is-open' : ''}`} aria-label={fmt.L('App navigation', 'অ্যাপ নেভিগেশন')}>
          <div className="side__brand">
            <a href="#/">
              <Logo light />
            </a>
            <button type="button" className="side__close" onClick={() => setDrawer(false)} aria-label="Close">
              <Icon name="close" size={20} />
            </button>
          </div>
          <div className="side__farm">
            <span className="side__farm-icon">
              <Icon name="pin" size={18} />
            </span>
            <div>
              <p className="side__farm-name">{fmt.L(FIELD.name_en, FIELD.name_bn)}</p>
              <p className="side__farm-sub">
                {fmt.L('Boro rice', 'বোরো ধান')} · {fmt.num(0.66, 2)} {fmt.L('acre', 'একর')}
              </p>
            </div>
          </div>
          <nav className="side__nav">
            {NAV.map((g, gi) => (
              <div className="side__group" key={gi}>
                {g.group && <p className="side__label">{fmt.L(g.group[0], g.group[1])}</p>}
                {g.items.map((it) => (
                  <a key={it.path} href={`#${it.path}`} className={`side__link ${route.startsWith(it.path) ? 'is-active' : ''}`}>
                    <Icon name={it.icon} size={19} />
                    <span>{fmt.L(it.en, it.bn)}</span>
                    {it.badge && unread > 0 && <b className="side__count">{fmt.num(unread)}</b>}
                    {it.tag && <em className="side__tag">{it.tag}</em>}
                  </a>
                ))}
              </div>
            ))}
          </nav>
          <div className="side__foot">
            <a href="#/app/onboarding" className="side__new">
              <Icon name="plus" size={18} />
              {fmt.L('Set up a new farm', 'নতুন খামার যোগ করুন')}
            </a>
            <a href="#/" className="side__back">
              <Icon name="chevronLeft" size={16} />
              {fmt.L('Back to website', 'ওয়েবসাইটে ফিরুন')}
            </a>
          </div>
        </aside>
      )}
      {drawer && <button type="button" className="side-scrim" aria-label="Close menu" onClick={() => setDrawer(false)} />}

      <div className="main">
        <header className="topbar">
          {!bare && (
            <button type="button" className="topbar__menu" onClick={() => setDrawer(true)} aria-label={fmt.L('Open menu', 'মেনু খুলুন')}>
              <Icon name="menu" size={22} />
            </button>
          )}
          {bare && (
            <a href="#/" className="topbar__brand">
              <Logo />
            </a>
          )}
          <div className="topbar__date" title={fmt.L('Simulated date for the demo season', 'ডেমো মৌসুমের কাল্পনিক তারিখ')}>
            <span className="demo-pill">{fmt.L('DEMO', 'ডেমো')}</span>
            <span className="topbar__date-text">
              {fmt.date(DEMO_TODAY, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
              {!bare && (
                <em>
                  {' '}
                  · {fmt.L('day', 'দিন')} {fmt.num(dat())}
                </em>
              )}
            </span>
          </div>
          <div className="topbar__actions">
            <button type="button" className="tb-btn" onClick={toggleLang} aria-label={lang === 'en' ? 'বাংলায় দেখুন' : 'Switch to English'}>
              <Icon name="globe" size={18} />
              <span>{lang === 'en' ? 'বাংলা' : 'English'}</span>
            </button>
            {!bare && (
              <button type="button" className={`tb-btn tb-btn--run ${monitor.running ? 'is-busy' : ''}`} onClick={runMonitoring} disabled={monitor.running}>
                <Icon name={monitor.running ? 'refresh' : 'bolt'} size={18} className={monitor.running ? 'spin' : ''} />
                <span>{monitor.running ? fmt.L('Checking…', 'পরীক্ষা চলছে…') : fmt.L('Run monitoring now', 'এখনই নজরদারি চালান')}</span>
              </button>
            )}
            <button type="button" className={`tb-btn tb-btn--proof ${traceOpen ? 'is-on' : ''}`} onClick={() => setTraceOpen(!traceOpen)} aria-pressed={traceOpen}>
              <Icon name="code" size={18} />
              <span>{fmt.L('Proof mode', 'প্রমাণ মোড')}</span>
              <b>{fmt.num(calls)}</b>
            </button>
          </div>
        </header>
        <main className="page" id="app-main">
          {children}
        </main>
        {!bare && (
          <nav className="tabbar" aria-label={fmt.L('Quick navigation', 'দ্রুত নেভিগেশন')}>
            {TABS.map((t) => (
              <a key={t.path} href={`#${t.path}`} className={route.startsWith(t.path) ? 'is-active' : ''}>
                <span className="tabbar__icon">
                  <Icon name={t.icon} size={22} />
                  {t.badge && unread > 0 && <b>{fmt.num(unread)}</b>}
                </span>
                {fmt.L(t.en, t.bn)}
              </a>
            ))}
            <button type="button" onClick={() => setDrawer(true)}>
              <span className="tabbar__icon">
                <Icon name="layers" size={22} />
              </span>
              {fmt.L('More', 'আরও')}
            </button>
          </nav>
        )}
      </div>

      <TracePanel />
      {toast && (
        <div className="toast" role="status">
          <Icon name="bell" size={18} />
          {fmt.L(toast.en, toast.bn)}
          <a href="#/app/alerts">{fmt.L('View', 'দেখুন')}</a>
        </div>
      )}
    </div>
  )
}

const SESSIONS = [
  ['all', 'All', 'সব'],
  ['chat', 'Chat', 'চ্যাট'],
  ['monitor', 'Monitoring', 'নজরদারি'],
  ['page', 'Screens', 'স্ক্রিন'],
  ['intake', 'Intake', 'তথ্য সংগ্রহ'],
]

function TracePanel() {
  const { trace, traceOpen, setTraceOpen, fmt, highlight, setHighlight, clearTrace } = useApp()
  const [filter, setFilter] = useState('all')
  const listRef = useRef(null)
  const steps = filter === 'all' ? trace : trace.filter((s) => s.session === filter)

  useEffect(() => {
    const el = listRef.current
    if (!el) return
    if (highlight) {
      const target = [...el.querySelectorAll(`[data-tool="${highlight}"]`)].at(-1)
      if (target) {
        target.scrollIntoView({ block: 'center', behavior: 'smooth' })
        target.classList.add('is-flash')
        setTimeout(() => target.classList.remove('is-flash'), 1800)
      }
      setHighlight(null)
    } else {
      el.scrollTop = el.scrollHeight
    }
  }, [trace.length, highlight, traceOpen, setHighlight])

  return (
    <aside className={`trace-panel ${traceOpen ? 'is-open' : ''}`} aria-label="Agent trace" aria-hidden={!traceOpen}>
      <div className="tp__head">
        <div>
          <p className="tp__title">
            <span className="tp__pulse" />
            {fmt.L('Agent trace', 'এজেন্ট ট্রেস')}
          </p>
          <p className="tp__sub">{fmt.L('Every tool call: what was sent, what came back, from where.', 'প্রতিটি টুল কল: কী পাঠানো হলো, কী ফিরল, কোথা থেকে।')}</p>
        </div>
        <button type="button" className="tp__close" onClick={() => setTraceOpen(false)} aria-label="Close trace">
          <Icon name="close" size={20} />
        </button>
      </div>
      <div className="tp__filters">
        {SESSIONS.map(([k, en, bn]) => (
          <button key={k} type="button" className={filter === k ? 'is-on' : ''} onClick={() => setFilter(k)}>
            {fmt.L(en, bn)}
          </button>
        ))}
        <button type="button" className="tp__clear" onClick={clearTrace}>
          {fmt.L('Clear', 'মুছুন')}
        </button>
      </div>
      <ol className="tp__list" ref={listRef}>
        {steps.length === 0 && <li className="tp__empty">{fmt.L('Nothing yet. Open a screen, ask a question or run monitoring.', 'এখনো কিছু নেই। একটি স্ক্রিন খুলুন, প্রশ্ন করুন বা নজরদারি চালান।')}</li>}
        {steps.map((s, i) => (
          <TraceStep key={s.id} step={s} n={i + 1} />
        ))}
      </ol>
    </aside>
  )
}

function TraceStep({ step: s, n }) {
  const { fmt } = useApp()
  const [open, setOpen] = useState(false)
  if (s.kind === 'thought') {
    return (
      <li className="ts ts--thought">
        <span className="ts__n">{String(n).padStart(2, '0')}</span>
        <p>
          <Icon name="spark" size={14} /> {fmt.L(s.text_en, s.text_bn ?? s.text_en)}
        </p>
      </li>
    )
  }
  if (s.kind === 'substitution') {
    return (
      <li className="ts ts--sub" data-tool={s.tool}>
        <span className="ts__n">{String(n).padStart(2, '0')}</span>
        <div>
          <p className="ts__kind">substitution · grounding guard</p>
          <p className="ts__subtext">{s.text_en}</p>
          <pre className="ts__json">{JSON.stringify(s.params, null, 2)}</pre>
        </div>
      </li>
    )
  }
  return (
    <li className={`ts ts--call ${s.pending ? 'is-pending' : ''}`} data-tool={s.tool}>
      <span className="ts__n">{String(n).padStart(2, '0')}</span>
      <div className="ts__body">
        <button type="button" className="ts__row" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          <span className={`ts__dot ${s.pending ? 'is-busy' : s.cached ? 'is-cache' : 'is-ok'}`} />
          <code>{s.tool}</code>
          <span className="ts__meta">{s.pending ? '…' : s.cached ? 'api_cache' : `${fmt.num(s.duration_ms)} ms`}</span>
          <em className="ts__session">{s.session}</em>
          <Icon name="chevronDown" size={14} className="ts__chev" />
        </button>
        <p className="ts__src">{s.source?.api}</p>
        {open && (
          <div className="ts__detail">
            <p className="ts__label">params</p>
            <pre className="ts__json">{JSON.stringify(s.params, null, 2)}</pre>
            {s.source?.url && (
              <>
                <p className="ts__label">source</p>
                <pre className="ts__json ts__url">{s.source.url}</pre>
              </>
            )}
            {s.because && (
              <>
                <p className="ts__label">because</p>
                <ul className="ts__because">
                  {s.because.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </>
            )}
            {s.result && (
              <>
                <p className="ts__label">result {s.cached ? '(cached)' : ''} · demo</p>
                <pre className="ts__json ts__result">{JSON.stringify(s.result, null, 2).slice(0, 4000)}</pre>
              </>
            )}
          </div>
        )}
      </div>
    </li>
  )
}
