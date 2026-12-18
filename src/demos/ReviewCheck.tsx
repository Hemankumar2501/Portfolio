import { useMemo, useState } from 'react'
import { TRUTHLENS_SAMPLES } from '../content'
import { analyzeReview } from '../lib/authenticity'

export function ReviewCheck() {
  const [text, setText] = useState<string>(TRUTHLENS_SAMPLES[0].text)
  const result = useMemo(() => analyzeReview(text), [text])

  const verdictColor =
    result.verdict === 'Genuine'
      ? 'text-iris'
      : result.verdict === 'Likely genuine'
        ? 'text-white'
        : 'text-ash'

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex flex-wrap gap-2">
        {TRUTHLENS_SAMPLES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => setText(sample.text)}
            className={`min-h-[44px] rounded-[10px] px-3.5 text-[14px] font-medium border transition-[background-color,color,border-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)] cursor-pointer ${
              text === sample.text
                ? 'bg-iris text-pupil border-iris'
                : 'bg-transparent text-white border-white/25 hover:border-iris'
            }`}
          >
            {sample.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="truthlens-review" className="text-[14px] font-medium text-ash">
          Review text
        </label>
        <textarea
          id="truthlens-review"
          name="review"
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={4}
          className="w-full rounded-[14px] border border-white/25 bg-pupil px-4 py-2.5 text-[15px] leading-[1.4] text-white resize-none focus:border-iris"
          placeholder="Type or paste a product review..."
        />
      </div>

      <div
        aria-live="polite"
        className="flex flex-wrap items-baseline justify-between gap-3 border-y border-white/15 py-3"
      >
        <div className="flex items-baseline gap-3">
          <span className="font-display text-[40px] sm:text-[48px] leading-none text-white tabular-nums">
            {result.score}
          </span>
          <span className="text-[16px] text-ash">out of 100</span>
        </div>
        <span className={`text-[20px] font-semibold ${verdictColor}`}>
          {result.verdict}
        </span>
      </div>

      <div className="rounded-[14px] border border-white/15 p-3.5 text-[16px] leading-[1.55] text-white">
        {result.segments.length === 0 ? (
          <span className="text-ash">Marked review text appears here.</span>
        ) : (
          result.segments.map((seg, idx) => {
            if (seg.kind === 'raise') {
              return (
                <mark
                  key={idx}
                  className="bg-iris text-pupil rounded-[4px] px-1 py-0"
                >
                  {seg.text}
                </mark>
              )
            }
            if (seg.kind === 'lower') {
              return (
                <span
                  key={idx}
                  className="underline decoration-white decoration-2 underline-offset-4"
                >
                  {seg.text}
                </span>
              )
            }
            return <span key={idx}>{seg.text}</span>
          })
        )}
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 text-[13px] text-ash">
        <div className="flex items-center gap-4">
          <span>
            <span className="inline-block w-2.5 h-2.5 bg-iris rounded-[2px] mr-1.5 align-middle" />
            Raised score
          </span>
          <span>
            <span className="underline decoration-white decoration-2 underline-offset-2 mr-1">
              word
            </span>
            Lowered score
          </span>
        </div>
        <span>The full version reads grammar with spaCy. This one uses a word list.</span>
      </div>
    </div>
  )
}
