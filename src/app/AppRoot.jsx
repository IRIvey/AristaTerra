import { Component } from 'react'
import { AppProvider } from './store.jsx'
import { Shell } from './ui/Shell.jsx'
import Home from './pages/Home.jsx'
import Chat from './pages/Chat.jsx'
import Alerts from './pages/Alerts.jsx'
import Report from './pages/Report.jsx'
import Onboarding from './pages/Onboarding.jsx'
import { Disease, FieldHealth } from './pages/Field.jsx'
import { Flood, Risk } from './pages/Climate.jsx'
import { Fertilizer, Soil, Water } from './pages/Inputs.jsx'
import { Finance, Plan } from './pages/Plan.jsx'
import './app.css'

const PAGES = {
  home: Home,
  onboarding: Onboarding,
  chat: Chat,
  alerts: Alerts,
  field: FieldHealth,
  disease: Disease,
  flood: Flood,
  risk: Risk,
  water: Water,
  soil: Soil,
  fertilizer: Fertilizer,
  plan: Plan,
  finance: Finance,
  report: Report,
}

class PageBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="pg">
        <p className="honest">This screen hit an error in the demo: {String(this.state.error.message)}</p>
        <a className="btn btn--dark" href="#/app/home" onClick={() => this.setState({ error: null })}>
          Back to home
        </a>
      </div>
    )
  }
}

export default function AppRoot({ route, lang, setLang }) {
  const [path, qs = ''] = route.split('?')
  const name = path.replace(/^\/app\/?/, '').split('/')[0] || 'home'
  const Page = PAGES[name] ?? Home
  const query = new URLSearchParams(qs).get('q')
  const clean = PAGES[name] ? path : '/app/home'
  return (
    <AppProvider lang={lang} setLang={setLang}>
      <Shell route={clean}>
        <PageBoundary key={name}>
          <Page query={query} />
        </PageBoundary>
      </Shell>
    </AppProvider>
  )
}
