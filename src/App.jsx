import Hero from './components/Hero.jsx'
import Nav from './components/Nav.jsx'
import {
  AppPreview,
  Cta,
  Footer,
  HowItWorks,
  Impact,
  Partners,
  Pillars,
  Problem,
  Sources,
  Stats,
  Team,
} from './components/Sections.jsx'
import { dictionaries } from './lib/i18n.js'

export default function Landing({ lang, setLang }) {
  const t = dictionaries[lang]
  const toggle = () => setLang((l) => (l === 'en' ? 'bn' : 'en'))

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Nav t={t} onToggleLang={toggle} />
      <main id="main">
        <Hero t={t} />
        <Stats t={t} lang={lang} />
        <Problem t={t} lang={lang} />
        <Pillars t={t} lang={lang} />
        <HowItWorks t={t} lang={lang} />
        <AppPreview t={t} lang={lang} />
        <Sources t={t} lang={lang} />
        <Partners t={t} lang={lang} />
        <Impact t={t} lang={lang} />
        <Team t={t} lang={lang} />
        <Cta t={t} lang={lang} />
      </main>
      <Footer t={t} />
    </>
  )
}
