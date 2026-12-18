export type AgentName =
  | 'Business Insights'
  | 'Knowledge Intelligence'
  | 'Response Generation'
  | 'Ticket Intelligence'
  | 'Supervisor'

export interface RoutingResult {
  agent: AgentName
  matchedTerm: string | null
  reason: string
  draft?: string
}

interface Rule {
  agent: Exclude<AgentName, 'Supervisor'>
  terms: Array<{ label: string; test: (text: string) => boolean }>
  reason: (label: string) => string
}

const RULES: Rule[] = [
  {
    agent: 'Business Insights',
    terms: [
      'insight',
      'trend',
      'analytics',
      'recurring complaints',
      'common complaints',
      'executive summary',
      'business report',
    ].map((label) => ({
      label,
      test: (text) => text.includes(label),
    })),
    reason: (label) => `Matched "${label}", so this request goes to reporting and trends.`,
  },
  {
    agent: 'Knowledge Intelligence',
    terms: [
      { label: 'document', test: (text) => text.includes('document') },
      { label: 'policy', test: (text) => text.includes('policy') },
      { label: 'sla', test: (text) => /\bsla\b/i.test(text) },
      { label: 'knowledge', test: (text) => text.includes('knowledge') },
      { label: 'refund rules', test: (text) => text.includes('refund rules') },
      { label: 'handbook', test: (text) => text.includes('handbook') },
      { label: 'manual', test: (text) => text.includes('manual') },
    ],
    reason: (label) => `Matched "${label}", so Knowledge Intelligence looks up the source rules.`,
  },
  {
    agent: 'Response Generation',
    terms: [
      'reply',
      'respond',
      'draft',
      'email to customer',
      'customer response',
    ].map((label) => ({
      label,
      test: (text) => text.includes(label),
    })),
    reason: (label) => `Matched "${label}", so Response Generation prepares a draft for approval.`,
  },
  {
    agent: 'Ticket Intelligence',
    terms: ['ticket', 'complaint', 'issue', 'defect', 'classify', 'triage'].map(
      (label) => ({
        label,
        test: (text) => text.includes(label),
      }),
    ),
    reason: (label) => `Matched "${label}", so Ticket Intelligence categorises and routes the case.`,
  },
]

const SAMPLE_DRAFT =
  'Hi David,\n\nI have confirmed your billing credit on the account and it will appear on your next statement within 3 to 5 business days. Let me know if you need anything else.\n\nBest,\nSupport Team'

export function routeRequest(input: string): RoutingResult {
  const normalized = input.toLowerCase()

  for (const rule of RULES) {
    for (const term of rule.terms) {
      if (term.test(normalized)) {
        return {
          agent: rule.agent,
          matchedTerm: term.label,
          reason: rule.reason(term.label),
          draft: rule.agent === 'Response Generation' ? SAMPLE_DRAFT : undefined,
        }
      }
    }
  }

  return {
    agent: 'Supervisor',
    matchedTerm: null,
    reason: 'No specialist rule matched, so the request stays with the Supervisor.',
  }
}

export const ALL_AGENTS: AgentName[] = [
  'Supervisor',
  'Business Insights',
  'Knowledge Intelligence',
  'Response Generation',
  'Ticket Intelligence',
]
