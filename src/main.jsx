import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
// The one bundled typeface, Inter, in the three weights the site uses.
// It loads before index.css so its theme tokens name a family that is already declared.
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import './index.css'
import App from './App.jsx'
import { computeBasename } from './basename.js'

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
