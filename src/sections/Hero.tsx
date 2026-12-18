import { motion } from 'motion/react'
import { Avatar } from '../components/Avatar'
import { LinkButton } from '../components/Button'
import { EyeDive } from '../components/EyeDive'
import { NAV_LINKS, PERSON } from '../content'

export function Hero() {
  return (
    <section aria-label="Introduction" className="relative w-full bg-cobalt">
      <EyeDive direction="in" anchorId="top">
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
                className="hidden sm:inline-flex min-h-[44px] items-center text-[16px] font-medium text-white no-underline hover:underline underline-offset-4"
              >
                {PERSON.fullName}
              </a>

              <nav
                aria-label="Primary"
                className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-4 sm:gap-7"
              >
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    className="inline-flex min-h-[44px] items-center text-[16px] text-white no-underline hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            </motion.header>

            {/* Giant Name behind avatar */}
            <h1
              aria-label="Hemankumar"
              className="page-pad pointer-events-none select-none absolute inset-x-0 top-[13svh] sm:top-[20vh] z-10 flex flex-col sm:flex-row sm:items-start sm:justify-between font-display text-iris leading-[0.74] tracking-[-0.02em]"
            >
              <motion.span
                style={{ x: nameLeftX, willChange: 'transform' }}
                className="block self-start text-[43vw] sm:text-[17.2vw]"
              >
                {PERSON.firstHalf}
              </motion.span>
              <motion.span
                style={{ x: nameRightX, willChange: 'transform' }}
                className="block self-end text-[43vw] sm:text-[17.2vw]"
              >
                {PERSON.secondHalf}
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

            {/* Mobile shirt continuation panel (#1B1918) down to bottom edge */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: chromeOpacity }}
              className="sm:hidden absolute inset-x-0 bottom-0 z-20 h-[156px] bg-shirt pointer-events-none"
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
