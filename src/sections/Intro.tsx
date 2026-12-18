import { WordReveal } from '../components/WordReveal'
import { INTRO_TEXT } from '../content'

export function Intro() {
  return (
    <section
      id="intro"
      aria-label="About Hemankumar"
      className="page-pad flex min-h-[100svh] w-full items-center bg-pupil py-24 sm:py-32"
    >
      <div className="w-full max-w-[1440px] mx-auto grid grid-cols-12">
        <div className="col-span-12 lg:col-span-9">
          <WordReveal
            text={INTRO_TEXT}
            className="text-white font-semibold leading-[1.2] tracking-[-0.015em] max-w-[22em]"
          />
          <style>{`
            section[aria-label="About Hemankumar"] p {
              font-size: clamp(28px, 3.4vw, 48px);
            }
          `}</style>
        </div>
      </div>
    </section>
  )
}
