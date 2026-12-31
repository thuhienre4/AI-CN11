import { describe, expect, it } from 'vitest'
import { getSampleQuestionsByLesson } from '../data/catalogQuestions'
import { sampleLessons } from '../data/courseCatalog'
import { DEEP_LOADERS, deepLessonNumber } from '../data/deepLessons'
import { LESSON_DIAGRAMS } from '../data/lessonDiagrams'
import { allThptQuestions } from '../data/thptQuestionBank'
import { buildLessonActivity } from './lessonActivity'
import { QUIZ_LENGTH, pickQuestions } from './quickTest'

const books = Object.fromEntries(await Promise.all(Object.entries(DEEP_LOADERS).map(async ([grade, load]) => [grade, await load()])))
const bank = allThptQuestions()

describe('practice of a lesson', () => {
  const made = sampleLessons.map((lesson) => {
    const number = deepLessonNumber(lesson)
    const deep = books[lesson.grade_level][number]
    return { lesson, deep, activity: buildLessonActivity({ deep, model: LESSON_DIAGRAMS[`${lesson.grade_level}-${number}`], questions: bank.filter((item) => item.grade === lesson.grade_level && item.lesson === number) }) }
  })

  it('has in-depth notes with a complete table for all 135 lessons', () => {
    made.forEach(({ lesson, deep }) => {
      expect(deep, lesson.title).toBeTruthy()
      expect(deep.sections.length, lesson.title).toBeGreaterThan(0)
      expect(deep.example.steps.length, lesson.title).toBeGreaterThan(1)
      deep.table.rows.forEach((row) => expect(row, lesson.title).toHaveLength(deep.table.head.length))
    })
  })

  it('shows different cards, pairs and situations in every lesson', () => {
    const unique = (pick) => new Set(made.map(({ activity }) => JSON.stringify(pick(activity)))).size
    expect(unique((item) => item.flashcards)).toBe(135)
    expect(unique((item) => item.matching)).toBe(135)
    expect(unique((item) => item.scenario.prompt)).toBe(135)
    made.forEach(({ lesson, activity }) => {
      expect(activity.flashcards.length, lesson.title).toBeGreaterThan(2)
      expect(activity.matching.length, lesson.title).toBeGreaterThan(2)
      expect(new Set(activity.matching.map((item) => item.answer)).size).toBe(activity.matching.length)
      expect(activity.scenario.options.filter((option) => option.correct)).toHaveLength(1)
    })
  })
})

describe('quick test', () => {
  it('asks five questions and starts a new try with the unseen ones', () => {
    const pool = getSampleQuestionsByLesson(110602)
    expect(pool.length).toBeGreaterThan(QUIZ_LENGTH)
    const store = new Map()
    globalThis.localStorage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) }
    const first = pickQuestions(pool, 1, 110602)
    expect(first).toHaveLength(QUIZ_LENGTH)
    store.set('engine_lab_quick_test_1_110602', JSON.stringify(first.map((item) => item.id)))
    const unseen = pool.filter((item) => !first.some((other) => other.id === item.id))
    expect(pickQuestions(pool, 1, 110602).map((item) => item.id)).toEqual(expect.arrayContaining(unseen.map((item) => item.id)))
  })
})
