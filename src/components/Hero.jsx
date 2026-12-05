import heroField from '../assets/hero-field.webp'
import heroField1600 from '../assets/hero-field-1600.webp'
import { ButtonPrimary, Eyebrow } from './ui.jsx'
import { Veggie } from './Veggies.jsx'

export default function Hero({ t }) {
  return (
    <section className="hero" id="top">
      {/* Dashed column guides — same positions as the template artwork */}
      <div className="hero__guides" aria-hidden="true">
        <span style={{ left: '11.9%' }} />
        <span style={{ left: '37.3%' }} />
        <span style={{ left: '62.7%' }} />
        <span style={{ left: '88.1%' }} />
      </div>

      <Veggie kind="paddy" size={112} className="hero__veg hero__veg--a" style={{ '--dur': '7s', '--tilt': '-8deg' }} />
      <Veggie kind="tomato" size={68} className="hero__veg hero__veg--b" style={{ '--dur': '6s', '--tilt': '10deg' }} />
      <Veggie kind="chili" size={64} className="hero__veg hero__veg--c" style={{ '--dur': '8s', '--tilt': '-14deg' }} />
      <Veggie kind="brinjal" size={78} className="hero__veg hero__veg--d" style={{ '--dur': '7.5s', '--tilt': '9deg' }} />
      <Veggie kind="carrot" size={58} className="hero__veg hero__veg--e" style={{ '--dur': '6.5s', '--tilt': '-10deg' }} />

      <div className="hero__copy container">
        <div className="hero__eyebrow rise" style={{ '--d': '60ms' }}>
          <Eyebrow>{t.hero.eyebrow}</Eyebrow>
        </div>
        <h1 className="t-display hero__title">
          <span className="rise" style={{ '--d': '140ms' }}>{t.hero.title[0]}</span>
          <span className="rise" style={{ '--d': '220ms' }}>{t.hero.title[1]}</span>
        </h1>
        <p className="t-lead hero__lead rise" style={{ '--d': '320ms' }}>
          {t.hero.lead}
        </p>
        <div className="hero__actions rise" style={{ '--d': '420ms' }}>
          <ButtonPrimary href="#/app/onboarding">{t.hero.cta}</ButtonPrimary>
          <a href="#how" className="hero__secondary">
            {t.hero.secondary}
          </a>
        </div>
      </div>

      <div className="hero__media">
        <img
          src={heroField1600}
          srcSet={`${heroField1600} 1600w, ${heroField} 3420w`}
          sizes="100vw"
          alt={t.hero.imageAlt}
          width="3420"
          height="945"
          fetchpriority="high"
        />
      </div>
    </section>
  )
}
