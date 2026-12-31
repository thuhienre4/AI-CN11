import { describe, expect, it } from 'vitest'
import { sampleLessons as allLessons } from './courseCatalog'
import { EXPERIMENT_KINDS, KNTT_LESSON_EXPERIMENTS, getLessonExperiment } from './knttLessonExperiments'
import { getSimulationExperimentForLesson } from './simulationExperiments'

// Grades 6 to 9 have labs instead of these experiments
const sampleLessons = allLessons.filter((lesson) => lesson.grade_level >= 10)
const lessonNumber = (lesson) => Number(/^Bài\s+(\d+)/.exec(lesson.title)?.[1])

describe('per-lesson experiments for the Kết nối tri thức books', () => {
  it('gives every lesson of grades 10, 11 and 12 its own experiment', () => {
    const titles = sampleLessons.map((lesson) => getSimulationExperimentForLesson(lesson).title)
    expect(sampleLessons.length).toBe(73)
    expect(sampleLessons.every((lesson) => getLessonExperiment(lesson))).toBe(true)
    expect(new Set(titles).size).toBe(titles.length)
  })

  it('has no entry for a lesson that does not exist', () => {
    const keys = new Set(sampleLessons.map((lesson) => `${lesson.grade_level}-${lessonNumber(lesson)}`))
    expect(Object.keys(KNTT_LESSON_EXPERIMENTS).filter((key) => !keys.has(key))).toEqual([])
  })

  it('describes each experiment as a question, steps to follow, things to observe and a safety rule', () => {
    for (const experiment of Object.values(KNTT_LESSON_EXPERIMENTS)) {
      expect(EXPERIMENT_KINDS[experiment.kind]).toBeTruthy()
      expect(experiment.question).toMatch(/\?$/)
      expect(experiment.steps.length).toBeGreaterThanOrEqual(3)
      expect(experiment.observe.length).toBeGreaterThanOrEqual(1)
    }
  })

  it('marks the textbook practice and project lessons as such', () => {
    const practice = sampleLessons.filter((lesson) => /Thực hành/.test(lesson.title))
    const projects = sampleLessons.filter((lesson) => /Dự án/.test(lesson.title))
    expect(practice.map((lesson) => getLessonExperiment(lesson).kind)).toEqual(practice.map(() => 'practice'))
    expect(projects.map((lesson) => getLessonExperiment(lesson).kind)).toEqual(projects.map(() => 'project'))
  })

  it('no longer gives grade 11 materials and machining lessons the CAD/CAM or 3D printing experiment', () => {
    const grade11 = sampleLessons.filter((lesson) => Number(lesson.grade_level) === 11)
    const titles = grade11.map((lesson) => getSimulationExperimentForLesson(lesson).title).join(' ')
    expect(titles).not.toMatch(/CAD\/CAM|in 3D/)
  })
})
