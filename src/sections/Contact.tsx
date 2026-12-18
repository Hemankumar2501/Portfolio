import { Check, Copy } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Avatar } from '../components/Avatar'
import { Button } from '../components/Button'
import { EyeDive } from '../components/EyeDive'
import { CONTACT_COPY, PERSON, assetUrl } from '../content'

export function Contact() {
  const emailRef = useRef<HTMLAnchorElement>(null)
  const [copied, setCopied] = useState(false)
  const [doubleBlinkSignal, setDoubleBlinkSignal] = useState(0)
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
    setDoubleBlinkSignal((n) => n + 1)
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current)
    resetTimerRef.current = window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <section aria-label="Contact" className="relative w-full bg-cobalt">
      <EyeDive direction="out" anchorId="contact" anchorAtEnd>
        {({
          avatarTransform,
          avatarOpacity,
          avatarVisibility,
          avatarRestRef,
          gazeScale,
          blinkBlockedRef,
          chromeOpacity,
        }) => (
          <>
            {/* Text block on left (top on mobile) */}
            <motion.div
              style={{ opacity: chromeOpacity }}
              className="page-pad relative z-30 h-full w-full max-w-[1440px] mx-auto flex flex-col justify-start pt-14 sm:pt-0 sm:justify-center"
            >
              <div className="max-w-[440px] lg:max-w-[460px] xl:max-w-[680px] flex flex-col gap-5 sm:gap-7">
                <h2
                  className="font-display text-iris leading-[0.88] tracking-[0.04em]"
                  style={{ fontSize: 'clamp(4rem, 13vw, 12rem)' }}
                >
                  {CONTACT_COPY.heading}
                </h2>

                <p className="text-[18px] sm:text-[22px] leading-[1.45] text-white max-w-[30ch] xl:max-w-[40ch]">
                  {CONTACT_COPY.body}
                </p>

                <div className="flex flex-col items-start xl:flex-row xl:items-center gap-3.5 xl:gap-4 pt-2">
                  <a
                    ref={emailRef}
                    href={`mailto:${PERSON.email}`}
                    className="inline-flex min-h-[44px] items-center text-[clamp(1.05rem,2vw,1.75rem)] font-semibold text-white underline decoration-2 underline-offset-4 hover:text-iris transition-colors duration-150 break-all sm:break-normal"
                  >
                    {PERSON.email}
                  </a>

                  <Button
                    variant="white-on-cobalt"
                    onClick={handleCopy}
                    className="gap-2 px-4 text-[15px]"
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

                <nav aria-label="External links" className="flex flex-wrap items-center gap-7 pt-2">
                  <a
                    href={PERSON.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center text-[18px] text-white underline underline-offset-4 hover:text-iris transition-colors duration-150"
                  >
                    GitHub
                  </a>
                  <a
                    href={PERSON.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center text-[18px] text-white underline underline-offset-4 hover:text-iris transition-colors duration-150"
                  >
                    LinkedIn
                  </a>
                  <a
                    href={assetUrl(PERSON.resumePath)}
                    download="Hemankumar_C_Resume.pdf"
                    className="inline-flex min-h-[44px] items-center text-[18px] text-white underline underline-offset-4 hover:text-iris transition-colors duration-150"
                  >
                    Resume
                  </a>
                </nav>
              </div>
            </motion.div>

            {/* Avatar bottom-right 78vh on desktop, centered below text cut off by bottom edge on mobile */}
            <div
              ref={avatarRestRef}
              className="absolute bottom-[-12vw] left-1/2 -translate-x-1/2 sm:translate-x-0 sm:left-auto sm:right-[clamp(20px,2.4vw,48px)] sm:bottom-[-20px] z-20 h-[76vw] sm:h-[80vh] aspect-[1464/1479] pointer-events-none"
            >
              <motion.div
                style={{
                  transform: avatarTransform,
                  opacity: avatarOpacity,
                  visibility: avatarVisibility,
                  transformOrigin: '61.73% 52.77%',
                }}
                className="w-full h-full"
              >
                <Avatar
                  className="w-full h-full block"
                  gazeScale={gazeScale}
                  blinkBlockedRef={blinkBlockedRef}
                  defaultTargetRef={emailRef}
                  idleReturnMs={1600}
                  doubleBlinkSignal={doubleBlinkSignal}
                />
              </motion.div>
            </div>
          </>
        )}
      </EyeDive>
    </section>
  )
}
