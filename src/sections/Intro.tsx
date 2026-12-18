import { WordReveal } from '../components/WordReveal'
import { INTRO_TEXT } from '../content'

export function Intro() {
  return (
    <section
      id="intro"
      data-surface="white"
      aria-label="About Hemankumar"
      className="page-pad relative z-10 flex min-h-[100svh] w-full items-center bg-white text-pupil rounded-t-[40px] -mt-10 pt-24 pb-32 sm:pt-32 sm:pb-40"
    >
      <div className="w-full max-w-[1440px] mx-auto grid grid-cols-12">
        <div className="col-span-12 lg:col-span-9">
          <WordReveal
            text={INTRO_TEXT}
            className="text-pupil font-semibold leading-[1.2] tracking-[-0.015em] max-w-[22em]"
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
