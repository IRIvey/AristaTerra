import fieldRows from '../assets/field-rows.webp'
import fieldTea from '../assets/field-tea.webp'
import fieldVeg from '../assets/field-vegetable.webp'
import { ButtonPrimary, Eyebrow, Icon, Logo, useReveal } from './ui.jsx'
import { Veggie } from './Veggies.jsx'

/* ── Stats band ─────────────────────────────────────────────── */
export function Stats({ t, lang }) {
  const ref = useReveal([lang])
  return (
    <section className="stats" aria-label="Key figures" ref={ref}>
      <div className="container">
        <dl className="stats__grid">
          {t.stats.items.map((s, i) => (
            <div className="stats__item reveal" style={{ '--d': `${i * 80}ms` }} key={i}>
              <dt className="stats__label t-small">{s.label}</dt>
              <dd className="stats__value">{s.value}</dd>
            </div>
          ))}
        </dl>
        <p className="stats__note t-mono">{t.stats.note}</p>
      </div>
    </section>
  )
}

/* ── Problem ────────────────────────────────────────────────── */
const DECISION_ICONS = ['leaf', 'drop', 'spark', 'wave']

export function Problem({ t, lang }) {
  const ref = useReveal([lang])
  const p = t.problem
  return (
    <section className="section problem" ref={ref}>
      <div className="container problem__grid">
        <div className="problem__copy">
          <div className="reveal">
            <Eyebrow>{p.label}</Eyebrow>
          </div>
          <h2 className="t-h2 reveal" style={{ '--d': '80ms' }}>
            {p.title}
          </h2>
          {p.body.map((para, i) => (
            <p className="t-lead reveal" style={{ '--d': `${160 + i * 80}ms` }} key={i}>
              {para}
            </p>
          ))}
        </div>

        <div className="board reveal" style={{ '--d': '200ms' }}>
          <div className="board__head">
            <span className="t-mono">01 — 04</span>
            <h3 className="t-h3">{p.boardTitle}</h3>
          </div>
          <ol className="board__list">
            {p.decisions.map((d, i) => (
              <li key={i} className="board__row">
                <span className="board__icon">
                  <Icon name={DECISION_ICONS[i]} size={20} />
                </span>
                <span className="board__k">{d.k}</span>
                <span className="board__risk">{d.risk}</span>
              </li>
            ))}
          </ol>
          <Veggie kind="seedling" size={64} className="board__veg" />
        </div>
      </div>
    </section>
  )
}

/* ── Three pillars ──────────────────────────────────────────── */
const PILLAR_META = [
  { img: fieldRows, icon: 'satellite', ids: ['F1', 'F6'] },
  { img: fieldTea, icon: 'wave', ids: ['F2', 'F3'] },
  { img: fieldVeg, icon: 'drop', ids: ['F4', 'F5'] },
]

export function Pillars({ t, lang }) {
  const ref = useReveal([lang])
  const p = t.pillars
  return (
    <section className="section pillars" id="features" ref={ref}>
      <div className="container">
        <header className="section-head section-head--split">
          <div>
            <div className="reveal">
              <Eyebrow>{p.label}</Eyebrow>
            </div>
            <h2 className="t-h2 reveal" style={{ '--d': '80ms' }}>
              {p.title}
            </h2>
          </div>
          <p className="t-lead reveal" style={{ '--d': '160ms' }}>
            {p.intro}
          </p>
        </header>

        <div className="pillars__grid">
          {p.cards.map((c, i) => (
            <article className="pillar reveal" style={{ '--d': `${i * 110}ms` }} key={i}>
              <div className="pillar__media">
                <img src={PILLAR_META[i].img} alt={c.alt} loading="lazy" width="436" height="516" />
                <span className="pillar__tag">
                  <Icon name={PILLAR_META[i].icon} size={18} />
                  {c.tag}
                </span>
              </div>
              <div className="pillar__body">
                <h3 className="t-h3">{c.title}</h3>
                <ul className="pillar__list">
                  {c.items.map((item, j) => (
                    <li key={j}>
                      <Icon name="check" size={18} strokeWidth={2} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="pillar__ids t-mono">{PILLAR_META[i].ids.join(' · ')}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── How it works ───────────────────────────────────────────── */
const STEP_ICONS = ['mic', 'map', 'radar', 'chat']

export function HowItWorks({ t, lang }) {
  const ref = useReveal([lang])
  const h = t.how
  return (
    <section className="section how" id="how" ref={ref}>
      <div className="container">
        <header className="section-head section-head--center">
          <div className="reveal">
            <Eyebrow>{h.label}</Eyebrow>
          </div>
          <h2 className="t-h2 reveal" style={{ '--d': '80ms' }}>
            {h.title}
          </h2>
        </header>
        <ol className="steps">
          {h.steps.map((s, i) => (
            <li className="step reveal" style={{ '--d': `${i * 90}ms` }} key={i}>
              <div className="step__top">
                <span className="step__n">{s.n}</span>
                <span className="step__icon">
                  <Icon name={STEP_ICONS[i]} size={22} />
                </span>
              </div>
              <h3 className="t-h3">{s.title}</h3>
              <p className="t-body">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ── App preview (dark) ─────────────────────────────────────── */
const CARD_META = {
  health: { icon: 'satellite', tone: 'amber' },
  flood: { icon: 'wave', tone: 'ok' },
  water: { icon: 'drop', tone: 'sky' },
  disease: { icon: 'camera', tone: 'alert' },
}

const TRACE = [
  { tool: 'get_weather', args: '{ lat, lon, days: 16 }', src: 'Open-Meteo · forecast', ms: '412 ms' },
  { tool: 'get_flood_outlook', args: '{ lat, lon, days: 30 }', src: 'GloFAS · Open-Meteo Flood', ms: '388 ms' },
  { tool: 'get_field_health', args: '{ field_id }', src: 'Sentinel-2 L2A · STAC', ms: '2.1 s' },
  { tool: 'plan_irrigation', args: '{ crop: "boro", stage }', src: 'FAO-56 water balance', ms: '9 ms' },
  { tool: 'search_knowledge', args: '{ topic: "AWD" }', src: 'BRRI guide · KB', ms: '64 ms' },
]

export function AppPreview({ t, lang }) {
  const ref = useReveal([lang])
  const p = t.preview
  return (
    <section className="section preview" ref={ref}>
      <Veggie kind="corn" size={76} className="preview__veg preview__veg--a" style={{ '--dur': '8s', '--tilt': '12deg' }} />
      <Veggie kind="potato" size={54} className="preview__veg preview__veg--b" style={{ '--dur': '7s', '--tilt': '-10deg' }} />
      <div className="container preview__grid">
        <div className="preview__copy">
          <div className="reveal">
            <Eyebrow light>{p.label}</Eyebrow>
          </div>
          <h2 className="t-h2 reveal" style={{ '--d': '80ms' }}>
            {p.title}
          </h2>
          <p className="t-lead reveal" style={{ '--d': '160ms' }}>
            {p.body}
          </p>
          <ul className="preview__points">
            {p.points.map((pt, i) => (
              <li className="reveal" style={{ '--d': `${220 + i * 70}ms` }} key={i}>
                <Icon name="check" size={18} strokeWidth={2} />
                {pt}
              </li>
            ))}
          </ul>
        </div>

        <div className="preview__stage reveal" style={{ '--d': '160ms' }}>
          {/* Phone */}
          <div className="phone" role="img" aria-label={`${p.phone.title} — ${p.phone.cards.map((c) => c.title).join(', ')}`}>
            <div className="phone__notch" />
            <div className="phone__screen">
              <div className="phone__head">
                <div>
                  <p className="phone__title">{p.phone.title}</p>
                  <p className="phone__sub">{p.phone.sub}</p>
                </div>
                <span className="phone__avatar">
                  <Icon name="leaf" size={18} />
                </span>
              </div>
              <div className="phone__cards">
                {p.phone.cards.map((c) => (
                  <div className={`status status--${CARD_META[c.key].tone}`} key={c.key}>
                    <span className="status__icon">
                      <Icon name={CARD_META[c.key].icon} size={20} />
                    </span>
                    <p className="status__title">{c.title}</p>
                    <p className="status__text">{c.text}</p>
                  </div>
                ))}
              </div>
              <div className="phone__input">
                <span>{p.phone.input}</span>
                <span className="phone__btns">
                  <Icon name="camera" size={18} />
                  <span className="phone__mic">
                    <Icon name="mic" size={18} />
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Trace */}
          <div className="trace">
            <div className="trace__head">
              <span className="trace__title">{p.trace.title}</span>
              <span className="trace__badge">
                <span className="trace__pulse" aria-hidden="true" />
                {p.trace.badge}
              </span>
            </div>
            <ol className="trace__list">
              {TRACE.map((r, i) => (
                <li key={r.tool} className="trace__row" style={{ '--i': i }}>
                  <span className="trace__step t-mono">{String(i + 1).padStart(2, '0')}</span>
                  <div className="trace__main">
                    <code className="trace__call">
                      {r.tool}
                      <span>{r.args}</span>
                    </code>
                    <span className="trace__src">{r.src}</span>
                  </div>
                  <span className="trace__ms t-mono">{r.ms}</span>
                </li>
              ))}
            </ol>
            <p className="trace__note">{p.trace.note}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── Grounding table ────────────────────────────────────────── */
export function Sources({ t, lang }) {
  const ref = useReveal([lang])
  const s = t.sources
  return (
    <section className="section sources" ref={ref}>
      <div className="container sources__grid">
        <header className="sources__head">
          <div className="reveal">
            <Eyebrow>{s.label}</Eyebrow>
          </div>
          <h2 className="t-h2 reveal" style={{ '--d': '80ms' }}>
            {s.title}
          </h2>
          <p className="t-lead reveal" style={{ '--d': '160ms' }}>
            {s.lead}
          </p>
        </header>

        <div className="ledger reveal" style={{ '--d': '200ms' }}>
          <div className="ledger__row ledger__row--head" role="row">
            {s.head.map((h, i) => (
              <span key={i} role="columnheader">
                {h}
              </span>
            ))}
          </div>
          <div role="rowgroup">
            {s.rows.map((r, i) => (
              <div className={`ledger__row ${r.yes ? 'ledger__row--yes' : ''}`} role="row" key={i}>
                <span className="ledger__fact" role="cell">
                  {r.fact}
                </span>
                <span className="ledger__src" role="cell">
                  {r.src}
                </span>
                <span className={`ledger__ai ${r.yes ? 'is-yes' : r.ai ? 'is-quote' : 'is-no'}`} role="cell">
                  <i aria-hidden="true" />
                  {r.ai || s.no}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── Partners / business model ──────────────────────────────── */
const PARTNER_ICONS = ['leaf', 'chat', 'wave', 'map']

export function Partners({ t, lang }) {
  const ref = useReveal([lang])
  const p = t.partners
  return (
    <section className="section partners" id="partners" ref={ref}>
      <div className="container">
        <header className="section-head section-head--center">
          <div className="reveal">
            <Eyebrow>{p.label}</Eyebrow>
          </div>
          <h2 className="t-h2 reveal" style={{ '--d': '80ms' }}>
            {p.title}
          </h2>
        </header>
        <div className="partners__grid">
          {p.cards.map((c, i) => (
            <article className={`partner reveal ${i === 0 ? 'partner--farmer' : ''}`} style={{ '--d': `${i * 90}ms` }} key={i}>
              <span className="partner__icon">
                <Icon name={PARTNER_ICONS[i]} size={22} />
              </span>
              <p className="partner__who">{c.who}</p>
              <h3 className="t-h3">{c.what}</h3>
              <p className="t-body">{c.body}</p>
            </article>
          ))}
        </div>
        <p className="partners__note t-small reveal">{p.note}</p>
      </div>
    </section>
  )
}

/* ── SDG impact band ────────────────────────────────────────── */
export function Impact({ t, lang }) {
  const ref = useReveal([lang])
  const m = t.impact
  return (
    <section className="impact" ref={ref}>
      <div className="container impact__grid">
        <div className="impact__head">
          <div className="reveal">
            <Eyebrow>{m.label}</Eyebrow>
          </div>
          <h2 className="t-h2 reveal" style={{ '--d': '80ms' }}>
            {m.title}
          </h2>
        </div>
        {m.items.map((it, i) => (
          <div className="impact__item reveal" style={{ '--d': `${120 + i * 90}ms` }} key={i}>
            <span className="impact__n">{it.n}</span>
            <h3 className="t-h3">{it.title}</h3>
            <p className="t-body">{it.body}</p>
          </div>
        ))}
        <div className="impact__measure reveal" style={{ '--d': '300ms' }}>
          <p className="t-mono">{m.measure}</p>
          <ul>
            {m.metrics.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/* ── Team ───────────────────────────────────────────────────── */
export function Team({ t, lang }) {
  const ref = useReveal([lang])
  const m = t.team
  const initials = (n) =>
    n
      .split(' ')
      .filter((_, i, a) => i === 0 || i === a.length - 1)
      .map((w) => w[0])
      .join('')
  return (
    <section className="section team" id="team" ref={ref}>
      <div className="container team__grid">
        <header>
          <div className="reveal">
            <Eyebrow>{m.label}</Eyebrow>
          </div>
          <h2 className="t-h2 reveal" style={{ '--d': '80ms' }} lang="en">
            {m.title}
          </h2>
          <p className="t-body team__sub reveal" style={{ '--d': '140ms' }}>
            {m.sub}
          </p>
        </header>
        <ul className="team__list">
          {m.members.map((p, i) => (
            <li className="member reveal" style={{ '--d': `${i * 90}ms` }} key={i}>
              <span className="member__avatar" aria-hidden="true">
                {initials(p.name)}
              </span>
              <div>
                <p className="member__name" lang="en">
                  {p.name}
                </p>
                <p className="member__uni t-small">{p.uni}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ── Final call to action ───────────────────────────────────── */
export function Cta({ t, lang }) {
  const ref = useReveal([lang])
  return (
    <section className="cta" id="cta" ref={ref}>
      <div className="container">
        <div className="cta__panel reveal">
          <img src={fieldRows} alt="" className="cta__bg" loading="lazy" />
          <Veggie kind="tomato" size={70} className="cta__veg cta__veg--a" style={{ '--dur': '7s', '--tilt': '10deg' }} />
          <Veggie kind="paddy" size={86} className="cta__veg cta__veg--b" style={{ '--dur': '8s', '--tilt': '-8deg' }} />
          <Veggie kind="chili" size={56} className="cta__veg cta__veg--c" style={{ '--dur': '6s', '--tilt': '-12deg' }} />
          <div className="cta__copy">
            <h2 className="t-h2">{t.cta.title}</h2>
            <p className="t-lead">{t.cta.body}</p>
            <ButtonPrimary href="#/app/onboarding" className="btn-primary--light">
              {t.cta.button}
            </ButtonPrimary>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── Footer ─────────────────────────────────────────────────── */
export function Footer({ t }) {
  const f = t.footer
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo />
            <p className="footer__tagline">{f.tagline}</p>
          </div>
          {f.cols.map((c) => (
            <div className="footer__col" key={c.title}>
              <p className="footer__title">{c.title}</p>
              <ul>
                {c.links.map(([label, href]) => (
                  <li key={label}>
                    <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="footer__word" aria-hidden="true">
          AristaTerra
        </p>
        <div className="footer__bottom t-small">
          <span>{f.legal}</span>
          <span>{f.credit}</span>
        </div>
      </div>
    </footer>
  )
}
