import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { analyzeReview } from './authenticity.ts'

describe('analyzeReview', () => {
  it('scores the genuine sample accurately (~73, Genuine)', () => {
    const result = analyzeReview(
      'I bought this for my father in March. We charge it every 3 days, and in 4 months I have dropped it 2 times. The strap wore out first.',
    )
    assert.equal(result.verdict, 'Genuine')
    assert.ok(
      Math.abs(result.score - 73) <= 3,
      `Expected score within 3 of 73, got ${result.score}`,
    )
  })

  it('scores the generic sample accurately (~26, Potentially fake)', () => {
    const result = analyzeReview(
      'Awesome! Best purchase ever. Great product, good quality, value for money. Must buy, highly recommend to everyone!',
    )
    assert.equal(result.verdict, 'Potentially fake')
    assert.ok(
      Math.abs(result.score - 26) <= 3,
      `Expected score within 3 of 26, got ${result.score}`,
    )
  })

  it('scores the mixed sample accurately (~53, Likely genuine)', () => {
    const result = analyzeReview(
      'Sound is decent for the price. Battery lasts about 5 hours. The case feels cheap.',
    )
    assert.equal(result.verdict, 'Likely genuine')
    assert.ok(
      Math.abs(result.score - 53) <= 3,
      `Expected score within 3 of 53, got ${result.score}`,
    )
  })

  it('clamps score inside 0..100 and handles empty input', () => {
    const empty = analyzeReview('')
    assert.equal(empty.score, 50)
    assert.equal(empty.verdict, 'Likely genuine')
    assert.equal(empty.segments.length, 0)
  })
})
