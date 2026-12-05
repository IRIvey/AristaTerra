import { useEffect, useState } from 'react'
import { Icon, Logo } from './ui.jsx'

const LINKS = [
  ['home', '#top', 'home'],
  ['features', '#features'],
  ['how', '#how'],
  ['partners', '#partners'],
]

export default function Nav({ t, onToggleLang }) {
  const [active, setActive] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Highlight the pill item for the section currently in view
  useEffect(() => {
    const ids = ['features', 'how', 'partners']
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    const top = () => window.scrollY < 300 && setActive('home')
    window.addEventListener('scroll', top, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', top)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''} ${open ? 'nav--open' : ''}`}>
      <div className="nav__inner container">
        <a href="#top" className="nav__brand" aria-label="AristaTerra home">
          <Logo />
        </a>

        <nav className="nav__pill" aria-label="Primary">
          {LINKS.map(([key, href, icon]) => (
            <a
              key={key}
              href={href}
              className={`nav__link ${active === key ? 'is-active' : ''}`}
              aria-current={active === key ? 'true' : undefined}
            >
              {icon && <Icon name={icon} size={20} />}
              {t.nav[key]}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <button type="button" className="nav__lang" onClick={onToggleLang} aria-label={t.switchLabel}>
            <Icon name="globe" size={18} />
            <span lang={t.switchTo === 'English' ? 'en' : 'bn'}>{t.switchTo}</span>
          </button>
          <a href="#/app/home" className="nav__signin">
            {t.nav.signIn}
          </a>
          <a href="#/app/home" className="btn-outline">
            {t.nav.cta}
          </a>
          <button
            type="button"
            className="nav__burger"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.close : t.nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </div>

      <div id="mobile-menu" className={`mobile-menu ${open ? 'is-open' : ''}`} hidden={!open}>
        <nav aria-label="Mobile">
          {LINKS.map(([key, href]) => (
            <a key={key} href={href} onClick={() => setOpen(false)}>
              {t.nav[key]}
              <Icon name="arrowUpRight" size={20} />
            </a>
          ))}
        </nav>
        <div className="mobile-menu__foot">
          <button type="button" className="btn-outline btn-outline--light" onClick={onToggleLang}>
            <Icon name="globe" size={18} /> {t.switchTo}
          </button>
          <a href="#/app/home" className="btn-light" onClick={() => setOpen(false)}>
            {t.nav.cta}
          </a>
        </div>
      </div>
    </header>
  )
}
