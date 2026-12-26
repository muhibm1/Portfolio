import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
// The bundled typefaces: Hanken Grotesk in the three weights the site uses, and Geist Mono for
// the small labels. They load before index.css so its theme tokens name declared families.
import '@fontsource/hanken-grotesk/400.css'
import '@fontsource/hanken-grotesk/500.css'
import '@fontsource/hanken-grotesk/600.css'
import '@fontsource/geist-mono/400.css'
import './index.css'
import App from './App.jsx'
import { computeBasename } from './basename.js'
import { startCounting } from './visitCounter.js'

const container = document.getElementById('root')
const app = (
  <StrictMode>
    <BrowserRouter basename={computeBasename(import.meta.env.BASE_URL)}>
      <App />
    </BrowserRouter>
  </StrictMode>
)

// A prerendered page ships #root already full of markup (ADR 0001); hydrate it instead of
// discarding and re-rendering. npm run dev still serves the unrendered shell, so this mounts
// fresh there, same as before.
if (container.hasChildNodes()) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}

startCounting(computeBasename(import.meta.env.BASE_URL))
