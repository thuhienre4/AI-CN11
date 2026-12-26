import { describe, expect, it } from 'vitest'
import { scoreChapterExam } from './chapterExams'
import { grade10DeepLessons } from './grade10DeepLessons'
import { GRADE10_SCOPES, TESTS_PER_SCOPE, buildGrade10Test } from './grade10ExamSets'
import { grade10ExtraQuestions } from './grade10ExtraQuestions'
import { allThptQuestions } from './thptQuestionBank'

const LESSONS = Array.from({ length: 22 }, (_, index) => index + 1)
const NUMBERS = Array.from({ length: TESTS_PER_SCOPE }, (_, index) => index + 1)
const close = (a, b) => Math.abs(a - b) < 1e-9
const every = GRADE10_SCOPES.flatMap(({ id }) => NUMBERS.map((number) => [id, number]))

describe('grade 10 extra questions', () => {
  it.each(LESSONS)('lesson %i has six new questions: 3 B, 2 H, 1 V, with four different options', (lesson) => {
    const questions = grade10ExtraQuestions[lesson]
    expect(questions.map(([level]) => level).join('')).toBe('BBBHHV')
    for (const [, , , correct, distractors, explanation] of questions) {
      expect(new Set([correct, ...distractors]).size).toBe(4)
      expect(explanation).toBeTruthy()
    }
  })

  it('never repeats a stem in the grade 10 bank', () => {
    const stems = allThptQuestions().filter((q) => q.grade === 10).map((q) => q.text)
    expect(stems).toHaveLength(176)
    expect(new Set(stems).size).toBe(stems.length)
  })

  it('does not make the right answer the longest one too often', () => {
    const all = Object.values(grade10ExtraQuestions).flat()
    const longest = all.filter(([, , , correct, distractors]) => correct.length > Math.max(...distractors.map((d) => d.length)))
    expect(longest.length / all.length).toBeLessThan(0.35)
  })
})

describe('numbered grade 10 tests', () => {
  it.each(every)('scope %s, test %i: 12 + 4 + 2 questions, Biết 4 – Hiểu 3 – Vận dụng 3', (scope, number) => {
    const exam = buildGrade10Test(scope, number)
    expect(exam.multipleChoice).toHaveLength(12)
    expect(exam.trueFalse).toHaveLength(4)
    expect(exam.essays).toHaveLength(2)
    const statements = exam.trueFalse.flatMap((item) => item.items)
    const levelPoints = (level) => 0.25 * (exam.multipleChoice.filter((q) => q.level === level).length
      + statements.filter((s) => s.level === level).length)
    expect(close(levelPoints('B'), 4)).toBe(true)
    expect(close(levelPoints('H'), 3)).toBe(true)
    exam.essays.forEach((essay) => expect(close(essay.points, 1.5)).toBe(true))
    const keys = [...exam.multipleChoice, ...exam.trueFalse, ...exam.essays].map((item) => item.key)
    expect(new Set(keys).size).toBe(18)
    exam.multipleChoice.forEach((q) => expect(q.options).toContain(q.correct))
    exam.trueFalse.forEach((item) => expect(new Set(item.items.map((s) => s.truth)).size).toBe(2))
    if (scope !== 'year') [...exam.multipleChoice, ...exam.trueFalse, ...exam.essays].forEach((item) => expect(item.chapter).toBe(scope))
  })

  it.each(GRADE10_SCOPES.map(({ id }) => id))('scope %s: tests 1 and 2 share no question', (scope) => {
    const keys = (number) => {
      const exam = buildGrade10Test(scope, number)
      return [...exam.multipleChoice, ...exam.trueFalse, ...exam.essays].map((item) => item.key)
    }
    const first = new Set(keys(1))
    expect(keys(2).filter((key) => first.has(key))).toEqual([])
  })

  it('gives 7 objective points when everything is right', () => {
    const exam = buildGrade10Test('II', 3)
    expect(scoreChapterExam(exam, {
      choice: Object.fromEntries(exam.multipleChoice.map((q) => [q.key, q.correct])),
      truth: Object.fromEntries(exam.trueFalse.map((c) => [c.key, c.items.map((s) => s.truth)])),
    }).objective).toBe(7)
  })
})

describe('in-depth lessons', () => {
  it.each(LESSONS)('lesson %i has notes, a table with full rows, a worked example and common mistakes', (lesson) => {
    const deep = grade10DeepLessons[lesson]
    expect(deep.sections.length).toBeGreaterThanOrEqual(2)
    deep.table.rows.forEach((row) => expect(row).toHaveLength(deep.table.head.length))
    expect(new Set(deep.table.rows.map((row) => row[0])).size).toBe(deep.table.rows.length)
    expect(deep.example.steps.length).toBeGreaterThanOrEqual(2)
    expect(deep.example.answer).toBeTruthy()
    expect(deep.mistakes.length).toBeGreaterThanOrEqual(2)
  })
})
