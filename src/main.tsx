import '@fontsource-variable/anybody/wdth.css'
import '@fontsource-variable/instrument-sans'
import '@fontsource/metal-mania'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
