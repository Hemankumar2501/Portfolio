import { motion } from 'motion/react'
import { Avatar } from '../components/Avatar'
import { LinkButton } from '../components/Button'
import { EyeDive } from '../components/EyeDive'
import { NAV_LINKS, PERSON, assetUrl } from '../content'

export function Hero() {
  return (
    <section aria-label="Introduction" className="relative w-full bg-[#090304]">
      <EyeDive
        direction="in"
        anchorId="top"
        stageBgClass="bg-[#090304]"
        background={
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <img
              src={assetUrl('hero/city-red-bg.webp')}
              alt=""
              width={1672}
              height={941}
              decoding="sync"
              fetchPriority="high"
              draggable={false}
              className="h-full w-full object-cover object-center select-none"
            />
            {/* Subtle dark top/bottom scrims keep nav and intro copy crisp over bright crimson clouds & amber windows */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(8,2,3,0.58) 0%, rgba(12,2,3,0.16) 28%, rgba(12,2,3,0.14) 64%, rgba(6,2,2,0.72) 100%)',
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
              className="page-pad absolute inset-x-0 top-0 z-30 flex items-center justify-between pt-5 sm:pt-6"
            >
              <a
                href="#top"
                className="hidden sm:inline-flex btn-pill btn-pill-sm btn-pill-on-dark px-4 min-h-[38px] text-[13.5px]"
              >
                {PERSON.fullName}
              </a>

              <nav
                aria-label="Primary"
                className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-1.5 sm:gap-3"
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
              </nav>
            </motion.header>

            {/* Giant Name behind avatar */}
            <h1
              aria-label="Hemankumar"
              className="page-pad pointer-events-none select-none absolute inset-x-0 top-[14svh] sm:top-[22vh] z-10 flex flex-col sm:flex-row sm:items-start sm:justify-between text-iris leading-[0.86]"
            >
              <motion.span
                style={{ x: nameLeftX, willChange: 'transform' }}
                className="block self-start text-[23vw] sm:text-[10.8vw]"
              >
                <span className="font-slash uppercase drop-shadow-[0_6px_22px_rgba(0,0,0,0.72)]">
                  {PERSON.firstHalf}
                </span>
              </motion.span>
              <motion.span
                style={{ x: nameRightX, willChange: 'transform' }}
                className="block self-end text-[23vw] sm:text-[10.8vw]"
              >
                <span className="font-slash uppercase drop-shadow-[0_6px_22px_rgba(0,0,0,0.72)]">
                  {PERSON.secondHalf}
                </span>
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

            {/* Mobile bottom continuation panel blending cleanly into dark skyline */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: chromeOpacity }}
              className="sm:hidden absolute inset-x-0 bottom-0 z-20 h-[156px] bg-[#0B0404] pointer-events-none"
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
