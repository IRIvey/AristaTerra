import { Suspense, lazy, useEffect, useState } from 'react'
import Landing from './App.jsx'

const AppRoot = lazy(() => import('./app/AppRoot.jsx'))

const STORAGE_KEY = 'aristaterra.lang'

function initialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'bn') return saved
  } catch {
    /* storage unavailable */
  }
  return 'en'
}

/* Hash routing keeps the build deployable as plain static files:
   "#features" etc. are landing anchors, "#/app/..." are app screens. */
function readRoute() {
  const h = window.location.hash
  return h.startsWith('#/') ? h.slice(1) : null
}

export default function Root() {
  const [lang, setLang] = useState(initialLang)
  const [route, setRoute] = useState(readRoute)

  useEffect(() => {
    const on = () => {
      const next = readRoute()
      setRoute((prev) => {
        if (next !== prev && next) window.scrollTo({ top: 0, behavior: 'instant' })
        return next
      })
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      /* ignore */
    }
  }, [lang])

  if (route && route.startsWith('/app')) {
    return (
      <Suspense fallback={<div className="app-loading">AristaTerra…</div>}>
        <AppRoot route={route} lang={lang} setLang={setLang} />
      </Suspense>
    )
  }
  return <Landing lang={lang} setLang={setLang} />
}
