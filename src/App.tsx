import { useEffect, useState } from 'react'
import { CompactNav } from './components/CompactNav'
import MarbleAvalanche from './components/originkit/ui/marble-avalanche'
import { assetUrl } from './content'
import { Contact } from './sections/Contact'
import { Hero } from './sections/Hero'
import { Intro } from './sections/Intro'
import { RawFeed } from './sections/RawFeed'
import type { TourismRow } from './sections/RawFeed'
import { Record } from './sections/Record'
import { Stages } from './sections/Stages'
import { Work } from './sections/Work'

export function App() {
  const [tourismRows, setTourismRows] = useState<TourismRow[]>([])

  useEffect(() => {
    let cancelled = false
    fetch(assetUrl('data/tourism.json'))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json() as Promise<TourismRow[]>
      })
      .then((data) => {
        if (!cancelled && Array.isArray(data)) {
          setTourismRows(data)
        }
      })
      .catch(() => {
        // RawFeed has a small fallback; CityPrices handles empty rows gracefully
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <CompactNav />
      <main id="main" className="w-full overflow-x-clip">
        <Hero />
        <Intro />
        <RawFeed tourismRows={tourismRows} />
        <Stages />
        <Work tourismRows={tourismRows} />
        <Record />
        <Contact />
        <section
          id="marbles"
          aria-label="Interactive glass marbles"
          className="relative w-full bg-[#0E0807] flex items-center justify-center overflow-hidden"
        >
          <div className="w-full h-[clamp(360px,66.67vw,100svh)]">
            <MarbleAvalanche />
          </div>
        </section>
      </main>
    </>
  )
}
