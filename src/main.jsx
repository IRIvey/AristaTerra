import React from 'react'
import ReactDOM from 'react-dom/client'

// Self-hosted fonts (no CDN — keeps the demo working offline)
import '@fontsource-variable/manrope'
import '@fontsource-variable/anek-bangla'
import '@fontsource/fragment-mono'

import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import Root from './Root.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
)
