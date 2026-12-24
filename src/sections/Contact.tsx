import { Check, Copy } from 'lucide-react'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Button } from '../components/Button'
import { SakuraBreeze } from '../components/SakuraBreeze'
import StillSunsetMeadow from '../components/originkit/ui/still-sunset-meadow'
import { CONTACT_COPY, PERSON, assetUrl } from '../content'

const RubiksCube = lazy(() =>
  import('../components/RubiksCube').then((mod) => ({ default: mod.RubiksCube })),
)

export function Contact() {
  const [copied, setCopied] = useState(false)
  const resetTimerRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current)
    }
  }, [])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PERSON.email)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = PERSON.email
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    setCopied(true)
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current)
    resetTimerRef.current = window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <section
      id="contact"
      data-surface="pupil"
      aria-label="Contact"
      className="relative w-full min-h-[100svh] bg-[#2E4410] text-white flex items-center overflow-hidden"
    >
      {/* Full-bleed interactive 3D voxel sunset meadow replacing the static background image */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <StillSunsetMeadow />
      </div>

      {/* Subtle warm dusk scrim keeps text sharp while preserving sun, clouds & swaying voxel flowers */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-0 z-[5]"
        style={{
          background:
            'linear-gradient(96deg, rgba(22,12,24,0.68) 0%, rgba(28,16,30,0.44) 40%, rgba(30,18,28,0.10) 70%, rgba(22,14,22,0.08) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none lg:hidden absolute inset-0 z-[5]"
        style={{
          background:
            'linear-gradient(180deg, rgba(24,14,28,0.66) 0%, rgba(28,16,32,0.54) 44%, rgba(20,14,22,0.16) 72%, rgba(16,18,12,0.28) 100%)',
        }}
      />

      {/* Gentle breeze of very small drifting cherry blossom petals */}
      <SakuraBreeze />

      <div className="page-pad pointer-events-none relative z-20 w-full max-w-[1440px] mx-auto py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-8">
        {/* Text block on left (top on mobile) */}
        <div className="lg:col-span-6 xl:col-span-7 flex flex-col gap-5 sm:gap-7">
          <h2
            className="font-display text-iris leading-[0.88] tracking-[0.04em] drop-shadow-[0_6px_26px_rgba(14,8,16,0.52)]"
            style={{ fontSize: 'clamp(3.8rem, 11vw, 9.5rem)' }}
          >
            {CONTACT_COPY.heading}
          </h2>

          <p className="text-[18px] sm:text-[22px] leading-[1.45] text-white max-w-[34ch] xl:max-w-[38ch] drop-shadow-[0_2px_12px_rgba(14,8,16,0.55)]">
            {CONTACT_COPY.body}
          </p>

          <div className="pointer-events-auto flex flex-col items-start xl:flex-row xl:items-center gap-3.5 xl:gap-4 pt-2">
            <a
              href={`mailto:${PERSON.email}`}
              className="inline-flex min-h-[44px] items-center text-[clamp(1.05rem,1.85vw,1.65rem)] font-semibold text-white underline decoration-2 underline-offset-4 hover:text-iris transition-colors duration-150 break-all sm:break-normal drop-shadow-[0_2px_12px_rgba(8,16,32,0.5)]"
            >
              {PERSON.email}
            </a>

            <Button
              variant="white-on-cobalt"
              onClick={handleCopy}
              className="gap-2 px-5 text-[14px]"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy email</span>
                </>
              )}
            </Button>
          </div>

          <span aria-live="polite" className="sr-only">
            {copied ? 'Email address copied to clipboard' : ''}
          </span>

          <nav aria-label="External links" className="pointer-events-auto flex flex-wrap items-center gap-3 pt-2">
            <a
              href={PERSON.github}
              target="_blank"
              rel="noreferrer"
              className="btn-pill btn-pill-sm px-4 min-h-[38px] text-[13.5px]"
            >
              GitHub
            </a>
            <a
              href={PERSON.linkedin}
              target="_blank"
              rel="noreferrer"
              className="btn-pill btn-pill-sm px-4 min-h-[38px] text-[13.5px]"
            >
              LinkedIn
            </a>
            <a
              href={assetUrl(PERSON.resumePath)}
              download="Hemankumar_C_Resume.pdf"
              className="btn-pill btn-pill-sm btn-pill-iris px-4 min-h-[38px] text-[13.5px]"
            >
              Resume
            </a>
          </nav>
        </div>

        {/* Auto-turning 3D Rubik's Cube */}
        <div className="pointer-events-auto lg:col-span-6 xl:col-span-5 flex items-center justify-center">
          <Suspense
            fallback={
              <div className="w-full aspect-square max-w-[340px] sm:max-w-[460px] lg:max-w-[540px]" />
            }
          >
            <RubiksCube />
          </Suspense>
        </div>
      </div>
    </section>
  )
}
