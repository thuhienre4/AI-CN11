import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { getSampleLessonsByCourse, sampleCourses } from './courseCatalog'
import { MODEL_LESSON_IDS } from './modelLessons'
import { VR_LABS } from './vrLabs'
import { getDeviceModel } from '../simulations/devices'

const lessons = sampleCourses.flatMap((course) => getSampleLessonsByCourse(course.id))
const byId = new Map(lessons.map((lesson) => [lesson.id, lesson]))

it('keeps every device model and only lessons that exist', () => {
  lessons.filter(getDeviceModel).forEach((lesson) => expect(MODEL_LESSON_IDS, lesson.title).toContain(lesson.id))
  MODEL_LESSON_IDS.forEach((id) => expect(byId.has(id)).toBe(true))
  VR_LABS.filter((lab) => lab.to).forEach((lab) => lab.lessonIds.forEach((id) => expect(byId.get(id)?.grade_level, lab.title).toBe(lab.grade)))
})

it('matches the list the server uses', () => {
  const server = JSON.parse(readFileSync(new URL('../../../backend/data/hands_on_lessons.json', import.meta.url), 'utf8'))
  expect(server.models).toEqual(MODEL_LESSON_IDS)
  expect(server.labs).toEqual([...new Set(VR_LABS.flatMap((lab) => lab.lessonIds || []))].sort())
})
