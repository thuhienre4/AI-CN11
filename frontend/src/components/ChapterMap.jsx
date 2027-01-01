import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { getSampleLessonsByCourse, sampleCourses } from '../data/courseCatalog'
import { isModule, studiedModule } from '../utils/modules'
import GradeTabs from './GradeTabs'

// A lesson is mastered once its quick test reaches 80, finished once marked done, and so on down
export const lessonState = (row) => {
  if (!row || (row.progress_percent || 0) <= 0) return 'new'
  if ((row.quiz_attempt_count || 0) > 0 && (row.best_quiz_score || 0) >= 80) return 'mastered'
  if (row.status === 'completed') return 'done'
  if (row.status === 'needs_review') return 'review'
  return 'learning'
}

const STATES = {
  mastered: ['Nắm chắc', 'bg-emerald-600 border-emerald-700'],
  done: ['Đã xong', 'bg-emerald-200 border-emerald-400'],
  learning: ['Đang học', 'bg-blue-200 border-blue-400'],
  review: ['Cần ôn lại', 'bg-amber-300 border-amber-500'],
  new: ['Chưa học', 'bg-white border-slate-300'],
}

/** Every chapter of a grade as a row of lessons, coloured by how far the student has got. */
export default function ChapterMap({ lessonProgress = [], defaultGrade = 11 }) {
  const [grade, setGrade] = useState(defaultGrade)
  const byLesson = useMemo(() => new Map(lessonProgress.map((row) => [Number(row.lesson_id), row])), [lessonProgress])
  const moduleId = useMemo(() => studiedModule(lessonProgress.filter((row) => row.progress_percent > 0).map((row) => row.lesson_id)), [lessonProgress])
  const chapters = useMemo(
    () =>
      sampleCourses
        .filter((course) => Number(course.grade_level) === grade)
        .map((course) => {
          const lessons = getSampleLessonsByCourse(course.id).map((lesson) => ({ lesson, state: lessonState(byLesson.get(lesson.id)) }))
          return { course, lessons, mastered: lessons.filter((item) => item.state === 'mastered').length }
        })
        // A grade 9 class studies one module; the others show only once a lesson of theirs was opened
        .filter(({ course, lessons }) => !isModule(course.id) || course.id === moduleId || lessons.some((item) => item.state !== 'new')),
    [grade, byLesson, moduleId]
  )
  const total = chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0)
  const mastered = chapters.reduce((sum, chapter) => sum + chapter.mastered, 0)

  return (
    <section className="panel p-6" aria-labelledby="chapter-map">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="chapter-map" className="text-xl font-bold text-slate-950">Em đã đi được bao xa</h2>
          <p className="mt-1 text-sm text-slate-600">Nắm chắc {mastered}/{total} bài khối {grade}</p>
        </div>
        <GradeTabs value={grade} onChange={setGrade} />
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600" aria-label="Chú thích">
        {Object.entries(STATES).map(([key, [label, colour]]) => (
          <li key={key} className="flex items-center gap-1.5"><span className={`h-3 w-3 rounded-sm border ${colour}`} aria-hidden="true" />{label}</li>
        ))}
      </ul>

      <ol className="mt-4 space-y-3">
        {chapters.map(({ course, lessons, mastered: count }) => (
          <li key={course.id} className="grid gap-2 sm:grid-cols-[minmax(0,15rem)_1fr] sm:items-center">
            <div className="min-w-0">
              <Link to={`/courses/${course.id}`} className="block truncate text-sm font-semibold text-slate-900 hover:text-blue-800" title={course.title}>{course.title}</Link>
              <p className="text-xs text-slate-500">{count}/{lessons.length} nắm chắc</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {lessons.map(({ lesson, state }) => (
                <Link
                  key={lesson.id}
                  to={`/lessons/${lesson.id}`}
                  title={`${lesson.title}: ${STATES[state][0]}`}
                  aria-label={`${lesson.title}: ${STATES[state][0]}`}
                  className={`h-7 w-7 rounded border-2 transition hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700 ${STATES[state][1]}`}
                />
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
