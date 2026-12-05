import { useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { useApp } from '../store.jsx'

export function PageHeader({ eyebrow, title, sub, actions, icon }) {
  return (
    <header className="ph">
      <div className="ph__text">
        {eyebrow && (
          <p className="ph__eyebrow">
            {icon && <Icon name={icon} size={16} />}
            {eyebrow}
          </p>
        )}
        <h1 className="ph__title">{title}</h1>
        {sub && <p className="ph__sub">{sub}</p>}
      </div>
      {actions && <div className="ph__actions">{actions}</div>}
    </header>
  )
}

export function Card({ title, icon, action, children, className = '', tone, pad = true, id }) {
  return (
    <section className={`card ${tone ? `card--${tone}` : ''} ${pad ? '' : 'card--flush'} ${className}`} id={id}>
      {(title || action) && (
        <div className="card__head">
          {title && (
            <h2 className="card__title">
              {icon && <Icon name={icon} size={18} />}
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function Badge({ tone = 'info', children, dot = true }) {
  return (
    <span className={`badge badge--${tone}`}>
      {dot && <i aria-hidden="true" />}
      {children}
    </span>
  )
}

export function Stat({ label, value, sub, tone, big }) {
  return (
    <div className={`stat ${tone ? `stat--${tone}` : ''} ${big ? 'stat--big' : ''}`}>
      <span className="stat__label">{label}</span>
      <span className="stat__value">{value}</span>
      {sub && <span className="stat__sub">{sub}</span>}
    </div>
  )
}

/** "ⓘ where this came from" — opens the trace panel at the tool call */
export function SourceLink({ tool, label }) {
  const { showSource, fmt } = useApp()
  return (
    <button type="button" className="srclink" onClick={() => showSource(tool)}>
      <Icon name="info" size={14} />
      {label ?? fmt.L('Where this came from', 'তথ্যের উৎস')}
    </button>
  )
}

export function Because({ items, source }) {
  const { fmt } = useApp()
  if (!items?.length) return null
  return (
    <div className="because">
      <p className="because__title">{fmt.L('Because', 'কারণ')}</p>
      <ul>
        {items.map((b, i) => (
          <li key={i}>{b}</li>
        ))}
      </ul>
      {source && <p className="because__src t-mono">{source}</p>}
    </div>
  )
}

export function AboutData({ children, title }) {
  const { fmt } = useApp()
  const [open, setOpen] = useState(false)
  return (
    <div className={`about ${open ? 'is-open' : ''}`}>
      <button type="button" className="about__toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <Icon name="info" size={16} />
        {title ?? fmt.L('About this data', 'এই তথ্য সম্পর্কে')}
        <Icon name="chevronDown" size={16} className="about__chev" />
      </button>
      {open && <div className="about__body">{children}</div>}
    </div>
  )
}

export function Skeleton({ h = 160, label }) {
  return (
    <div className="skeleton" style={{ height: h }}>
      <span className="skeleton__spin" />
      {label && <span>{label}</span>}
    </div>
  )
}

export function Segmented({ value, onChange, options, label }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={value === o.value ? 'is-on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function DemoNote({ children }) {
  const { fmt } = useApp()
  return (
    <p className="demo-note">
      <Icon name="eye" size={15} />
      <span>{children ?? fmt.L('Demo data — shaped like the real tool output. Live data arrives in the build window.', 'ডেমো ডেটা — আসল টুলের ফলাফলের মতো করে সাজানো। আসল ডেটা বিল্ড উইন্ডোতে যুক্ত হবে।')}</span>
    </p>
  )
}

export function Advice({ icon = 'chat', tone = 'ok', title, children, foot }) {
  return (
    <div className={`advice advice--${tone}`}>
      <span className="advice__icon">
        <Icon name={icon} size={20} />
      </span>
      <div className="advice__body">
        {title && <p className="advice__title">{title}</p>}
        <div className="advice__text">{children}</div>
        {foot && <div className="advice__foot">{foot}</div>}
      </div>
    </div>
  )
}

export function KbQuote({ kb }) {
  const { fmt } = useApp()
  if (!kb) return null
  return (
    <blockquote className="kbq">
      <p>{fmt.L(kb.en, kb.bn)}</p>
      <cite>
        <Icon name="file" size={14} /> {kb.doc} — {kb.section}
      </cite>
    </blockquote>
  )
}

export const levelTone = (l) => ({ normal: 'ok', watch: 'watch', warning: 'warning', severe: 'severe', high: 'severe', medium: 'watch', low: 'ok', info: 'info' })[l] ?? 'info'

export function useLevelLabel() {
  const { fmt } = useApp()
  return (l) =>
    ({
      normal: fmt.L('Normal', 'স্বাভাবিক'),
      watch: fmt.L('Watch', 'নজর রাখুন'),
      warning: fmt.L('Warning', 'সতর্কতা'),
      severe: fmt.L('Severe', 'গুরুতর'),
      high: fmt.L('High', 'উচ্চ'),
      medium: fmt.L('Medium', 'মাঝারি'),
      low: fmt.L('Low', 'কম'),
      info: fmt.L('Info', 'তথ্য'),
    })[l] ?? l
}
