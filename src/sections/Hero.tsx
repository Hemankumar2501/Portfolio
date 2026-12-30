import { motion } from 'motion/react'
import { useRef } from 'react'
import { Avatar } from '../components/Avatar'
import { LinkButton } from '../components/Button'
import { EyeDive } from '../components/EyeDive'
import { ScribbleLoopOverlay } from '../components/ScribbleLoopOverlay'
import { NAV_LINKS, PERSON, assetUrl } from '../content'

export function Hero() {
  const navRef = useRef<HTMLElement>(null)

  return (
    <section aria-label="Introduction" className="relative w-full bg-[#090909]">
      <EyeDive
        direction="in"
        anchorId="top"
        stageBgClass="bg-[#090909]"
        background={
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <picture className="block h-full w-full">
              <source
                media="(max-width: 639px)"
                srcSet={assetUrl('hero/brush-bg-mobile.webp')}
                width={640}
                height={1136}
              />
              <img
                src={assetUrl('hero/brush-bg.webp')}
                alt=""
                width={1136}
                height={640}
                decoding="sync"
                fetchPriority="high"
                draggable={false}
                className="h-full w-full object-cover object-center select-none"
              />
            </picture>
            {/* Balanced dark scrim preserves bold brushstroke texture while keeping white scribble, yellow name, and white intro copy crisp */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(6,6,6,0.72) 0%, rgba(8,8,8,0.44) 24%, rgba(8,8,8,0.42) 64%, rgba(6,6,6,0.78) 100%)',
              }}
            />
            <div
              className="absolute inset-0 hidden sm:block"
              style={{
                background:
                  'radial-gradient(ellipse 46% 36% at 0% 100%, rgba(5,5,5,0.78) 0%, rgba(5,5,5,0.35) 58%, transparent 100%)',
              }}
            />
          </div>
        }
      >
        {({
          avatarTransform,
          avatarOpacity,
          avatarVisibility,
          avatarRestRef,
          gazeScale,
          blinkBlockedRef,
          nameLeftX,
          nameRightX,
          chromeOpacity,
        }) => (
          <>
            {/* Top Nav */}
            <motion.header
              style={{ opacity: chromeOpacity }}
              className="page-pad absolute inset-x-0 top-0 z-30 flex items-center justify-center pt-5 sm:pt-7"
            >
              <nav
                ref={navRef}
                aria-label="Primary"
                className="relative flex w-full sm:w-auto items-center justify-center gap-3 sm:gap-7 md:gap-9 lg:gap-11"
              >
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    className="btn-pill btn-pill-sm btn-pill-on-dark px-2.5 sm:px-4 min-h-[34px] sm:min-h-[38px] text-[11px] sm:text-[13.5px]"
                  >
                    {link.label}
                  </a>
                ))}
                <ScribbleLoopOverlay
                  containerRef={navRef}
                  activeIndex={-1}
                  demo
                  strokeColor="#FFFFFF"
                  strokeWidth={2.2}
                />
              </nav>
            </motion.header>

            {/* Centered 3D metallic Name behind avatar */}
            <h1
              aria-label="Hemankumar"
              className="page-pad pointer-events-none select-none absolute inset-x-0 top-[11svh] sm:top-[clamp(80px,13vh,130px)] z-10 flex flex-col sm:flex-row items-center justify-center font-display leading-[0.76] tracking-[0.01em]"
            >
              <span className="sr-only">
                {PERSON.firstHalf}
                {PERSON.secondHalf}
              </span>
              <motion.span
                aria-hidden="true"
                style={{ x: nameLeftX, willChange: 'transform' }}
                className="hero-name-3d block text-[42vw] sm:text-[19.5vw] sm:pr-[0.01em]"
              >
                <span className="hero-name-3d-extrude block">{PERSON.firstHalf}</span>
                <span className="hero-name-3d-face block">{PERSON.firstHalf}</span>
              </motion.span>
              <motion.span
                aria-hidden="true"
                style={{ x: nameRightX, willChange: 'transform' }}
                className="hero-name-3d block text-[42vw] sm:text-[19.5vw]"
              >
                <span className="hero-name-3d-extrude block">{PERSON.secondHalf}</span>
                <span className="hero-name-3d-face block">{PERSON.secondHalf}</span>
              </motion.span>
            </h1>

            {/* Avatar (untransformed rest box measured by EyeDive, inner motion layer zoomed) */}
            <div
              ref={avatarRestRef}
              className="absolute bottom-[136px] sm:bottom-[-22px] left-1/2 -translate-x-1/2 z-20 h-[96vw] sm:h-[min(86vh,63vw)] aspect-[1464/1479] pointer-events-none"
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
                />
              </motion.div>
            </div>

            {/* Mobile bottom continuation panel blending cleanly into dark canvas */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: chromeOpacity }}
              className="sm:hidden absolute inset-x-0 bottom-0 z-20 h-[156px] bg-[#090909] pointer-events-none"
            />

            {/* Bottom bar: sentence + button */}
            <motion.div
              style={{ opacity: chromeOpacity }}
              className="page-pad absolute inset-x-0 bottom-0 z-30 flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-4 pb-5 sm:pt-0 sm:pb-8 h-[156px] sm:h-auto"
            >
              <p className="text-[16px] sm:text-[20px] leading-[1.35] text-white sm:max-w-[15em]">
                {PERSON.heroSentence}
              </p>

              <LinkButton
                href="#work"
                variant="white-on-cobalt"
                className="w-full sm:w-auto"
              >
                See the work
              </LinkButton>
            </motion.div>
          </>
        )}
      </EyeDive>
    </section>
  )
}
