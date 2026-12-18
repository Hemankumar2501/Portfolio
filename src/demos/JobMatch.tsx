import { useMemo, useState } from 'react'
import { ALLOYNEXT_SAMPLE_POST, CANDIDATE_SKILLS } from '../content'
import { matchJobSkills } from '../lib/match'

export function JobMatch() {
  const [post, setPost] = useState<string>(ALLOYNEXT_SAMPLE_POST)
  const result = useMemo(() => matchJobSkills(post, CANDIDATE_SKILLS), [post])

  return (
    <div className="flex flex-col gap-3 h-full">
      <div className="flex flex-col gap-1">
        <label htmlFor="alloynext-job-post" className="text-[14px] font-medium text-ash">
          Paste a job post
        </label>
        <textarea
          id="alloynext-job-post"
          name="jobPost"
          value={post}
          onChange={(event) => setPost(event.target.value)}
          rows={6}
          className="w-full rounded-[14px] border border-white/25 bg-pupil px-3.5 py-2 text-[14px] leading-[1.35] text-white resize-none focus:border-iris"
          placeholder="Paste the requirements section of a job post..."
        />
      </div>

      <div aria-live="polite" className="flex flex-col gap-3">
        {result.score === null ? (
          <p className="rounded-[14px] border border-white/15 p-4 text-[16px] text-white">
            No skills found in that text. Paste the requirements section.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-y border-white/15 py-2.5">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-[36px] sm:text-[42px] leading-none text-iris tabular-nums">
                  {result.score}%
                </span>
                <span className="text-[16px] text-ash">
                  {result.matched.length} of {result.mentioned.length} mentioned
                </span>
              </div>
              <span className="text-[14px] text-ash">
                Matched divided by mentioned
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <h4 className="text-[14px] font-semibold text-iris">
                  Matches ({result.matched.length})
                </h4>
                {result.matched.length === 0 ? (
                  <p className="text-[14px] text-ash">None matched.</p>
                ) : (
                  <ul className="flex flex-wrap gap-1.5">
                    {result.matched.map((skill) => (
                      <li
                        key={skill}
                        className="rounded-[10px] bg-iris text-pupil px-2.5 py-1 text-[14px] font-medium"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <h4 className="text-[14px] font-semibold text-white">
                  Missing ({result.missing.length})
                </h4>
                {result.missing.length === 0 ? (
                  <p className="text-[14px] text-ash">No gaps in that post.</p>
                ) : (
                  <ul className="flex flex-wrap gap-1.5">
                    {result.missing.map((skill) => (
                      <li
                        key={skill}
                        className="rounded-[10px] border border-white/30 text-white px-2.5 py-1 text-[14px]"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      <p className="mt-auto text-[13px] text-ash">
        Honest match with no floor or padding. Whole-term matching keeps Java separate from JavaScript.
      </p>
    </div>
  )
}
