import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
// Bricolage Grotesque (sidebar) via @fontsource — weights used by index.css
import '@fontsource/bricolage-grotesque/400.css'
import '@fontsource/bricolage-grotesque/500.css'
import '@fontsource/bricolage-grotesque/600.css'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

// In dev mode, vite-plugin-pwa doesn't register a service worker.
// Register sw-push.js manually so push notifications work during development.
if (import.meta.env.DEV && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw-push.js').then((reg) => {
    console.log('[Dev] Push SW registered, scope:', reg.scope)
    // Force update check so latest push handlers are always active
    reg.update()
  }).catch((err) => {
    console.warn('[Dev] Push SW registration failed:', err)
  })
}
