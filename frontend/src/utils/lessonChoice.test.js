import { describe, expect, it } from 'vitest'

import { drawEvenly, lessonsWithQuestions, questionsOfLesson } from './lessonChoice'
import { testPaperHtml } from './drawingPaper'

describe('choosing several lessons', () => {
  it('lists every bank lesson of a grade with its chapter and questions', () => {
    for (const grade of [10, 11, 12]) {
      const lessons = lessonsWithQuestions(grade)
      expect(lessons.length).toBeGreaterThan(20)
      lessons.forEach((lesson) => {
        expect(lesson.chapter).toBeTruthy()
        const items = questionsOfLesson(lesson)
        expect(items.length).toBeGreaterThan(0)
        items.forEach((item) => expect(item.options).toContain(item.correct))
      })
    }
  })

  it('draws evenly, without repeats, and stops when the questions run out', () => {
    const groups = [['a1', 'a2', 'a3', 'a4'], ['b1', 'b2', 'b3'], ['c1']]
    const six = drawEvenly(groups, 6)
    expect(new Set(six).size).toBe(6)
    expect(six.filter((item) => item[0] === 'c')).toHaveLength(1)
    expect(six.filter((item) => item[0] === 'b').length).toBeGreaterThanOrEqual(2)
    expect(drawEvenly(groups, 3).map((item) => item[0])).toEqual(['a', 'b', 'c'])
    expect(drawEvenly(groups, 50)).toEqual(groups.flat())
  })
})

describe('the printed test', () => {
  it('has the questions, then the key on its own page, with text escaped', () => {
    const html = testPaperHtml({ title: 'Đề', scope: 'Bài 8', items: [{ text: 'a < b?', options: ['1', '2', '3', '4'], correct: '3' }] })
    expect(html).toContain('a &#60; b?')
    expect(html.indexOf('class="key"')).toBeGreaterThan(html.indexOf('D. 4'))
    expect(html).toContain('<td>1</td><td>C</td>')
  })
})
