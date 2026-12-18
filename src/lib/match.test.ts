import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { CANDIDATE_SKILLS } from '../content.ts'
import { matchJobSkills } from './match.ts'

describe('matchJobSkills', () => {
  it('does not match java inside javascript', () => {
    const res = matchJobSkills('We need strong JavaScript and React skills.', CANDIDATE_SKILLS)
    assert.ok(res.mentioned.includes('javascript'))
    assert.ok(!res.mentioned.includes('java'))
    assert.equal(res.score, 100)
  })

  it('matches c++ and node.js cleanly and calculates honest matched/mentioned', () => {
    const res = matchJobSkills(
      'Required: Python, Node.js, C++, Docker',
      CANDIDATE_SKILLS,
    )
    assert.deepEqual(res.matched.sort(), ['node.js', 'python'])
    assert.deepEqual(res.missing.sort(), ['c++', 'docker'])
    assert.equal(res.score, 50)
  })

  it('returns null score when no tracked skills are mentioned', () => {
    const res = matchJobSkills('Must love collaborating with friendly humans.', CANDIDATE_SKILLS)
    assert.equal(res.mentioned.length, 0)
    assert.equal(res.score, null)
  })
})
