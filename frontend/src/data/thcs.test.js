import { describe, expect, it, vi } from 'vitest'
import { ICONS } from '../components/LessonFigure'
import { gradeOfClass, gradeOfLessonId } from '../utils/grades'
import { startingGrade } from '../utils/gradeChoice'
import { chapterAssessments } from './catalogQuestions'
import { sampleCourses, sampleLessons } from './courseCatalog'
import { THCS_GRADES } from './thcsCourses'
import { THCS_LESSON_MODELS } from './thcsLessonModels'
import { labsForLesson } from './vrLabs'

vi.mock('../store', () => ({ useAuthStore: () => null }))

const lessons = sampleLessons.filter((lesson) => lesson.grade_level < 10)
const numberOf = (lesson) => Number(/^Bài\s+(\d+)/.exec(lesson.title)[1])

describe('grades 6 to 9', () => {
  it('has the 62 lessons of the books, with ids that start with the grade', () => {
    expect([6, 7, 8, 9].map((grade) => lessons.filter((lesson) => lesson.grade_level === grade).length)).toEqual([14, 16, 20, 12])
    lessons.forEach((lesson) => {
      expect(gradeOfLessonId(lesson.id)).toBe(lesson.grade_level)
      expect(sampleCourses.find((course) => course.id === lesson.course_id).grade_level).toBe(lesson.grade_level)
      expect(lesson.key_points).toHaveLength(3)
    })
    expect(new Set(sampleLessons.map((lesson) => lesson.id)).size).toBe(sampleLessons.length)
  })

  it('draws a diagram for every lesson with icons that exist', () => {
    expect(Object.keys(THCS_LESSON_MODELS).sort()).toEqual(lessons.map((lesson) => `${lesson.grade_level}-${numberOf(lesson)}`).sort())
    Object.entries(THCS_LESSON_MODELS).forEach(([key, model]) => {
      expect(model.stages.length, key).toBeGreaterThanOrEqual(3)
      model.stages.forEach(([name, icon, note]) => { expect(ICONS[icon], `${key} ${icon}`).toBeTruthy(); expect(name && note).toBeTruthy() })
    })
  })

  it('tests each chapter with ten different questions from all its lessons', () => {
    const tests = chapterAssessments.filter((test) => test.grade_level < 10)
    expect(tests).toHaveLength(15)
    tests.forEach((test) => {
      expect(new Set(test.questions.map((question) => question.id)).size, test.chapter).toBe(10)
      test.questions.forEach((question) => { expect(question.options).toHaveLength(4); expect(question.correctIndex).toBeGreaterThanOrEqual(0) })
      const inChapter = lessons.filter((lesson) => lesson.course_id === test.course_id)
      expect(new Set(test.questions.map((question) => question.id.split('-')[1])).size).toBe(inChapter.length)
    })
  })

  it('has labs in every grade', () => {
    THCS_GRADES.forEach((grade) => expect(lessons.filter((lesson) => lesson.grade_level === grade && labsForLesson(lesson.id).length).length).toBeGreaterThanOrEqual(3))
  })

  it('reads the grade from a class name', () => {
    expect(['6A1', '9B', '10A2', 'lớp 7C', '11', '12A', '61', '5A', '', null].map(gradeOfClass)).toEqual([6, 9, 10, 7, 11, 12, null, null, null, null])
    expect(startingGrade({ student_class: '8A3' })).toBe(8)
  })
})
