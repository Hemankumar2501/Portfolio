import { useState } from 'react'
import { Button } from '../components/Button'
import { OPSMIND_SAMPLES } from '../content'
import { routeRequest } from '../lib/routing'
import type { AgentName, RoutingResult } from '../lib/routing'

const SPECIALISTS: Exclude<AgentName, 'Supervisor'>[] = [
  'Business Insights',
  'Knowledge Intelligence',
  'Response Generation',
  'Ticket Intelligence',
]

export function TicketRouter() {
  const [input, setInput] = useState<string>(OPSMIND_SAMPLES[0])
  const [result, setResult] = useState<RoutingResult>(() =>
    routeRequest(OPSMIND_SAMPLES[0]),
  )
  const [routeKey, setRouteKey] = useState(0)
  const [draftState, setDraftState] = useState<'pending' | 'approved' | 'returned'>(
    'pending',
  )

  const handleSend = (text: string) => {
    setResult(routeRequest(text))
    setDraftState('pending')
    setRouteKey((k) => k + 1)
  }

  return (
    <div className="flex flex-col gap-3 h-full">
      <div className="flex flex-wrap gap-2">
        {OPSMIND_SAMPLES.map((sample, idx) => (
          <button
            key={sample}
            type="button"
            onClick={() => {
              setInput(sample)
              handleSend(sample)
            }}
            className={`min-h-[44px] rounded-[10px] px-3 text-[13px] border text-left transition-[background-color,color,border-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)] cursor-pointer ${
              input === sample
                ? 'bg-iris text-pupil border-iris font-medium'
                : 'bg-transparent text-white border-white/25 hover:border-iris'
            }`}
          >
            Sample {idx + 1}
          </button>
        ))}
      </div>

      <form
        className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-end"
        onSubmit={(event) => {
          event.preventDefault()
          handleSend(input)
        }}
      >
        <div className="flex-1 flex flex-col gap-1">
          <label htmlFor="opsmind-request" className="text-[14px] font-medium text-ash">
            Support request
          </label>
          <input
            id="opsmind-request"
            name="request"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            className="w-full min-h-[44px] rounded-[14px] border border-white/25 bg-pupil px-3.5 py-2 text-[15px] text-white focus:border-iris"
            placeholder="Describe a ticket or question..."
          />
        </div>
        <Button type="submit" variant="iris-on-pupil">
          Send
        </Button>
      </form>

      {/* Supervisor -> Specialist routing diagram */}
      <div className="rounded-[14px] border border-white/15 p-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div
            className={`rounded-[10px] px-3 py-1.5 text-[13px] font-semibold border ${
              result.agent === 'Supervisor'
                ? 'border-iris bg-iris text-pupil'
                : 'border-white/30 text-white'
            }`}
          >
            Supervisor
          </div>
          <span className="text-[12px] text-ash">First matching rule wins</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {SPECIALISTS.map((agent) => {
            const active = result.agent === agent
            return (
              <div
                key={`${agent}-${active ? routeKey : 0}`}
                className={`relative rounded-[10px] px-2.5 py-2 border text-[13px] flex items-center gap-2 transition-[border-color,background-color] duration-150 ${
                  active
                    ? 'border-iris bg-iris/15 text-iris font-semibold'
                    : 'border-white/15 text-ash'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-0.5 w-5 shrink-0 origin-left transition-transform duration-250 ease-[cubic-bezier(0.2,0,0,1)] ${
                    active ? 'bg-iris scale-x-100' : 'bg-white/20 scale-x-50'
                  }`}
                />
                <span className="truncate">{agent}</span>
              </div>
            )
          })}
        </div>

        <p aria-live="polite" className="text-[14px] leading-[1.4] text-white">
          <strong className="text-iris font-semibold">{result.agent}:</strong>{' '}
          {result.reason}
        </p>
      </div>

      {result.draft ? (
        <div className="rounded-[14px] border border-iris/60 p-3 flex flex-col gap-2">
          <p className="text-[13px] leading-[1.4] text-white line-clamp-3">
            {result.draft.replace(/\n+/g, ' ')}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={draftState === 'approved' ? 'iris-on-pupil' : 'outline-on-pupil'}
              onClick={() => setDraftState('approved')}
              className="text-[13px] px-4"
            >
              {draftState === 'approved' ? 'Approved' : 'Approve'}
            </Button>
            <Button
              variant="outline-on-pupil"
              onClick={() => setDraftState('returned')}
              className="text-[13px] px-4"
            >
              Send back
            </Button>
            {draftState === 'returned' ? (
              <span className="text-[13px] text-ash" aria-live="polite">
                Sent back for revision
              </span>
            ) : null}
          </div>
        </div>
      ) : null}

      <p className="mt-auto text-[13px] text-ash">
        Routing runs on the project&apos;s real rules. The draft is a sample.
      </p>
    </div>
  )
}
