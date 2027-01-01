import { describe, expect, it } from 'vitest'
import { MODULES, studiedModule } from '../utils/modules'
import { scoreChapterExam } from './chapterExams'
import { sampleLessons } from './courseCatalog'
import { PERIODS, TESTS_PER_PERIOD, buildThcsExam, examMatrix, numberOfLesson, periodLessons, rubricOf } from './thcsExams'
import { THCS_TRUE_FALSE } from './thcsTrueFalse'

const lessonsOf = (grade) => sampleLessons.filter((lesson) => lesson.grade_level === grade).map(numberOfLesson)
const SCOPES = [6, 7, 8, 9].flatMap((grade) => (grade === 9 ? MODULES.map((item) => item.courseId) : [null])
  .flatMap((moduleId) => PERIODS.map(({ id }) => [grade, id, moduleId])))

describe('true/false bank', () => {
  it('has one question for every lesson, four different statements, not always the same number of them true', () => {
    for (const grade of [6, 7, 8, 9]) {
      expect(Object.keys(THCS_TRUE_FALSE[grade]).map(Number)).toEqual(lessonsOf(grade))
      const trueCounts = Object.values(THCS_TRUE_FALSE[grade]).map(([stem, ...items]) => {
        expect(items, stem).toHaveLength(4)
        expect(new Set(items).size).toBe(4)
        return items.filter((text) => !text.startsWith('!')).length
      })
      expect(new Set(trueCounts).size).toBeGreaterThanOrEqual(3)
    }
  })
})

describe('term tests', () => {
  it.each(SCOPES)('grade %i %s module %s keeps the matrix in every test', async (grade, period, moduleId) => {
    const lessons = periodLessons(grade, period, moduleId)
    lessons.forEach((lesson) => expect(lessonsOf(grade)).toContain(lesson))
    for (let number = 1; number <= TESTS_PER_PERIOD; number += 1) {
      const exam = await buildThcsExam({ grade, lessons, number })
      expect(exam.multipleChoice.filter((item) => item.level === 'B')).toHaveLength(8)
      expect(exam.multipleChoice.filter((item) => item.level === 'H')).toHaveLength(4)
      expect(new Set(exam.multipleChoice.map((item) => item.key)).size).toBe(12)
      expect(exam.trueFalse).toHaveLength(4)
      expect(exam.essays).toHaveLength(2)
      exam.essays.forEach((essay) => expect(essay.rubric.reduce((sum, row) => sum + row.points, 0)).toBe(1.5))
      ;[...exam.multipleChoice, ...exam.trueFalse, ...exam.essays].forEach((item) => expect(lessons).toContain(item.lesson))
      expect(examMatrix(exam).reduce((sum, row) => sum + row.points, 0)).toBe(10)
      const key = {
        choice: Object.fromEntries(exam.multipleChoice.map((item) => [item.key, item.correct])),
        truth: Object.fromEntries(exam.trueFalse.map((item) => [item.key, Object.fromEntries(item.items.map((row, index) => [index, row.truth]))])),
      }
      expect(scoreChapterExam(exam, key).objective).toBe(7)
    }
  })

  it('gives a class the same test for the same number, and different tests for different numbers', async () => {
    const lessons = periodLessons(8, 'ck2')
    const [one, again, two] = await Promise.all([1, 1, 2].map((number) => buildThcsExam({ grade: 8, lessons, number })))
    expect(again).toEqual(one)
    expect(two.multipleChoice.map((item) => item.key)).not.toEqual(one.multipleChoice.map((item) => item.key))
  })

  it('marks long answers too', () => {
    expect(rubricOf({ steps: ['a', 'b', 'c', 'd', 'e'], answer: 'x' }).map((row) => row.points)).toEqual([0.25, 0.25, 0.25, 0.25, 0.5])
  })
})

it('takes the module a student opened most as the one they study', () => {
  expect(studiedModule([])).toBe(902)
  expect(studiedModule([90101, 90401, 90402, 90201])).toBe(904)
})
