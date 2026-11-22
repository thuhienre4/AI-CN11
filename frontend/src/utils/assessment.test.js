import { describe, expect, it } from 'vitest'
import { RUBRIC_TEMPLATES, cleanRubric, levelsComplete, rubricScore, rubricTotal } from './assessment'

const rubric = [{ name: 'Nội dung', points: 4 }, { name: 'Hình', points: 3 }, { name: 'Trình bày', points: 3 }]

describe('rubric assessment', () => {
  it('scores each criterion by the fraction of the level reached, as the server does', () => {
    expect(rubricScore(rubric, [3, 1, 2])).toBe(7.75)
    expect(rubricScore(rubric, [3, 3, 3])).toBe(rubricTotal(rubric))
    expect(rubricScore(rubric, [])).toBe(0)
  })

  it('needs one level per criterion before a rating counts', () => {
    expect(levelsComplete(rubric, [3, 1])).toBe(false)
    expect(levelsComplete(rubric, [3, 1, 0])).toBe(true)
    expect(levelsComplete([], [])).toBe(false)
  })

  it('drops unnamed or pointless criteria before sending', () => {
    expect(cleanRubric([{ name: '  ', points: 2 }, { name: ' Đúng ', description: '', points: '2.5' }, { name: 'X', points: 0 }]))
      .toEqual([{ name: 'Đúng', description: '', points: 2.5 }])
  })

  it('offers templates that add up to a ten-point scale', () => {
    for (const template of Object.values(RUBRIC_TEMPLATES)) expect(rubricTotal(template.criteria)).toBe(10)
  })
})
