import { LinkButton } from '../components/Button'
import {
  AWARD,
  COURSES,
  EDUCATION,
  EXPERIENCE,
  PERSON,
  PRACTICE_LINKS,
  assetUrl,
} from '../content'

export function Record() {
  return (
    <section
      id="record"
      aria-label="Record"
      className="page-pad w-full bg-pupil text-white py-24 sm:py-32"
    >
      <div className="max-w-[1440px] mx-auto">
        <h2 className="section-heading text-white mb-12 sm:mb-16">Record</h2>

        <table className="w-full border-collapse text-left">
          <caption className="sr-only">
            Experience, education, award, courses and coding practice for Hemankumar C
          </caption>
          <tbody>
            {/* Experience */}
            {EXPERIENCE.map((item, idx) => (
              <tr
                key={item.role}
                className={`${idx === 0 ? 'border-t border-white/15' : ''} border-b border-white/15 align-top`}
              >
                <th
                  scope="row"
                  className="py-6 pr-6 sm:pr-10 w-[34%] sm:w-[28%] font-normal text-[16px] text-ash"
                >
                  {idx === 0 ? (
                    <span className="block text-white font-semibold mb-1">
                      Experience
                    </span>
                  ) : null}
                  {item.dates}
                </th>
                <td className="py-6 text-[18px] leading-[1.5]">
                  <p className="font-semibold text-white">
                    {item.role}, {item.org}
                  </p>
                  <p className="text-ash mt-1 max-w-[60ch]">{item.detail}</p>
                </td>
              </tr>
            ))}

            {/* Education */}
            {EDUCATION.map((item, idx) => (
              <tr key={item.degree} className="border-b border-white/15 align-top">
                <th
                  scope="row"
                  className="py-6 pr-6 sm:pr-10 font-normal text-[16px] text-ash"
                >
                  {idx === 0 ? (
                    <span className="block text-white font-semibold mb-1">
                      Education
                    </span>
                  ) : null}
                  {item.dates}
                </th>
                <td className="py-6 text-[18px] leading-[1.5]">
                  <p className="font-semibold text-white">{item.degree}</p>
                  <p className="text-ash mt-1">{item.org}</p>
                </td>
              </tr>
            ))}

            {/* Award */}
            <tr className="border-b border-white/15 align-top">
              <th
                scope="row"
                className="py-6 pr-6 sm:pr-10 font-semibold text-[16px] text-white"
              >
                Award
              </th>
              <td className="py-6 text-[18px] leading-[1.5] text-white">
                {AWARD}
              </td>
            </tr>

            {/* Courses */}
            <tr className="border-b border-white/15 align-top">
              <th
                scope="row"
                className="py-6 pr-6 sm:pr-10 font-semibold text-[16px] text-white"
              >
                Courses
              </th>
              <td className="py-6 text-[18px] leading-[1.5] text-white">
                <ul className="flex flex-col gap-2">
                  {COURSES.map((course) => (
                    <li key={course}>{course}</li>
                  ))}
                </ul>
              </td>
            </tr>

            {/* Practice */}
            <tr className="border-b border-white/15 align-top">
              <th
                scope="row"
                className="py-6 pr-6 sm:pr-10 font-semibold text-[16px] text-white"
              >
                Practice
              </th>
              <td className="py-6 text-[18px] leading-[1.5] text-white">
                <ul className="flex flex-col gap-2">
                  {PRACTICE_LINKS.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[44px] items-center text-white underline decoration-white/50 underline-offset-4 hover:text-iris hover:decoration-iris transition-colors duration-150"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </td>
            </tr>
          </tbody>
        </table>

        <div className="mt-12">
          <LinkButton
            href={assetUrl(PERSON.resumePath)}
            download="Hemankumar_C_Resume.pdf"
            variant="iris-on-pupil"
          >
            Download resume (PDF)
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
