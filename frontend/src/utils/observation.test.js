import { describe, expect, it } from 'vitest'
import { CRITERIA, levelOf, observationDocument, rankOf, scoreSteps, summary } from './observation'
import { TEACHER_TASKS } from '../data/teacherTasks'
import { markdownToHtml } from './markdown'

describe('lesson observation form (Phụ lục V, CV 5512)', () => {
  it('has twelve criteria worth twenty points', () => {
    expect(CRITERIA).toHaveLength(12)
    expect(CRITERIA.reduce((sum, item) => sum + item.max, 0)).toBe(20)
    expect(scoreSteps(1)).toEqual([1, 0.75, 0.5, 0.25, 0])
  })

  it('ranks at the published limits', () => {
    expect([20, 18, 17.75, 13.5, 13.25, 10, 9.75].map(rankOf)).toEqual(['Giỏi', 'Giỏi', 'Khá', 'Khá', 'Trung bình', 'Trung bình', 'Không đạt'])
    expect([2, 1.5, 1.25, 1, 0.75].map((score) => levelOf(score, 2))).toEqual(['Mức 3', 'Mức 2', 'Mức 1', 'Mức 1', 'Dưới mức 1'])
  })

  it('gives no rank until every criterion is marked, and a zero counts as marked', () => {
    const scores = CRITERIA.map((item) => item.max)
    expect(summary(scores)).toMatchObject({ total: 20, complete: true, rank: 'Giỏi' })
    scores[0] = null
    expect(summary(scores)).toMatchObject({ total: 19, complete: false, rank: null })
    scores[0] = 0
    expect(summary(scores)).toMatchObject({ total: 19, complete: true })
  })

  it('keeps the table whole when a note has bars, line breaks or tags', () => {
    const notes = CRITERIA.map(() => '')
    notes[0] = 'Tốt | rõ\n<b>dòng 2</b>'
    const html = markdownToHtml(observationDocument({}, CRITERIA.map(() => 1), notes))
    expect(html.match(/<tr>/g)).toHaveLength(14)
    expect(html).toContain('Tốt / rõ; &lt;b&gt;dòng 2')
  })
})

describe('teacher tasks', () => {
  it('each has a label, its official basis and ready requests the server accepts', () => {
    expect(new Set(TEACHER_TASKS.map((task) => task.id)).size).toBe(9)
    for (const task of TEACHER_TASKS) {
      expect(task.icon && task.basis && task.templates.length).toBeTruthy()
      for (const [, text] of task.templates) expect(text.length).toBeLessThan(6000)
    }
  })
})
