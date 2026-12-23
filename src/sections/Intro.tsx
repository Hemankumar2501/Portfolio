import { WordReveal } from '../components/WordReveal'
import { INTRO_TEXT, assetUrl } from '../content'

export function Intro() {
  return (
    <section
      id="intro"
      data-surface="white"
      aria-label="About Hemankumar"
      className="page-pad relative z-10 flex min-h-[100svh] w-full items-center bg-[#FFFFFF] text-pupil rounded-t-[40px] -mt-10 pt-36 pb-36 sm:pt-44 sm:pb-44 lg:pt-48 lg:pb-48 overflow-hidden"
    >
      {/* Clean transparent corner spider webs framing the bio on both desktop and mobile */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-t-[40px] overflow-hidden"
      >
        <img
          src={assetUrl('intro/web-tl.webp')}
          alt=""
          width={549}
          height={342}
          decoding="async"
          draggable={false}
          className="absolute top-0 left-0 w-[210px] sm:w-[270px] lg:w-[315px] xl:w-[355px] h-auto select-none"
        />
        <img
          src={assetUrl('intro/web-br.webp')}
          alt=""
          width={560}
          height={355}
          decoding="async"
          draggable={false}
          className="absolute bottom-10 right-0 w-[225px] sm:w-[300px] lg:w-[375px] xl:w-[430px] h-auto select-none"
        />
      </div>

      <div className="relative z-10 w-full max-w-[1440px] mx-auto grid grid-cols-12">
        <div className="col-span-12 lg:col-start-2 lg:col-span-9">
          <WordReveal
            text={INTRO_TEXT}
            className="text-pupil font-semibold leading-[1.2] tracking-[-0.015em] max-w-[22em]"
          />
          <style>{`
            section[aria-label="About Hemankumar"] p {
              font-size: clamp(27px, 3.3vw, 46px);
            }
          `}</style>
        </div>
      </div>
    </section>
  )
}
