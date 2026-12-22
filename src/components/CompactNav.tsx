import { useEffect, useRef, useState } from 'react'
import { NAV_LINKS } from '../content'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'

export function CompactNav() {
  const [visible, setVisible] = useState(false)
  const [activeId, setActiveId] = useState<string>('work')
  const lastScrollYRef = useRef(0)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((link) => link.id)

    const onScroll = () => {
      const y = window.scrollY
      const pastHero = reduced
        ? y > window.innerHeight * 0.85
        : y > window.innerHeight * 2.4
      const recordEl = document.getElementById('record')
      const recordRect = recordEl?.getBoundingClientRect()
      const insideRecord =
        recordRect !== undefined &&
        recordRect.top <= 16 &&
        recordRect.bottom >= window.innerHeight * 0.8

      if (!pastHero || insideRecord) {
        setVisible(false)
      } else if (reduced) {
        setVisible(true)
      } else if (y < lastScrollYRef.current - 6) {
        setVisible(true)
      } else if (y > lastScrollYRef.current + 6) {
        setVisible(false)
      }
      lastScrollYRef.current = y

      // Update active section indicator based on true DOM vertical order
      const probe = y + window.innerHeight * 0.35
      const ordered = sectionIds
        .map((id) => {
          const el = document.getElementById(id)
          if (!el) return null
          return { id: id as string, top: el.getBoundingClientRect().top + y }
        })
        .filter((entry): entry is { id: string; top: number } => entry !== null)
        .sort((a, b) => a.top - b.top)

      let current = ''
      for (const item of ordered) {
        if (probe >= item.top) current = item.id
      }
      setActiveId(current)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [reduced])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-transform duration-150 ease-[cubic-bezier(0.2,0,0,1)] ${
        visible ? 'translate-y-0' : '-translate-y-full pointer-events-none'
      }`}
    >
      <nav
        aria-label="Section navigation"
        className="page-pad flex items-center justify-end gap-5 sm:gap-7 bg-pupil border-b border-white/15 h-14"
      >
        {NAV_LINKS.map((link) => {
          const isActive = activeId === link.id
          return (
            <a
              key={link.id}
              href={link.href}
              aria-current={isActive ? 'true' : undefined}
              className={`text-[16px] text-white whitespace-nowrap py-2 min-h-[44px] inline-flex items-center hover:underline underline-offset-4 ${
                isActive ? 'underline decoration-iris decoration-2' : ''
              }`}
            >
              {link.label}
            </a>
          )
        })}
      </nav>
    </header>
  )
}
