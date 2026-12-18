import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { routeRequest } from './routing.ts'

describe('routeRequest', () => {
  it('routes refund policy question to Knowledge Intelligence', () => {
    const res = routeRequest('What does our refund policy say about opened boxes?')
    assert.equal(res.agent, 'Knowledge Intelligence')
    assert.equal(res.matchedTerm, 'policy')
  })

  it('routes draft reply request to Response Generation with a prepared draft', () => {
    const res = routeRequest('Draft a reply to David about his billing credit')
    assert.equal(res.agent, 'Response Generation')
    assert.ok(res.draft && res.draft.includes('David'))
  })

  it('routes ticket classification to Ticket Intelligence', () => {
    const res = routeRequest('Classify this ticket: parcel arrived broken')
    assert.equal(res.agent, 'Ticket Intelligence')
  })

  it('routes trend request to Business Insights', () => {
    const res = routeRequest('What trends are we seeing this month?')
    assert.equal(res.agent, 'Business Insights')
    assert.equal(res.matchedTerm, 'trend')
  })

  it('enforces rule precedence (recurring complaints -> Business Insights)', () => {
    const res = routeRequest('Summarize recurring complaints about shipping')
    assert.equal(res.agent, 'Business Insights')
  })

  it('matches SLA as a whole word only', () => {
    const nonMatch = routeRequest('This island shipment arrived late')
    assert.equal(nonMatch.agent, 'Supervisor')

    const match = routeRequest('Check our SLA window for enterprise plans')
    assert.equal(match.agent, 'Knowledge Intelligence')
    assert.equal(match.matchedTerm, 'sla')
  })
})
