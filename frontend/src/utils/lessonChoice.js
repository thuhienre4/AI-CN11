import { sampleCourses, sampleLessons } from '../data/courseCatalog'
import { allThptQuestions, arrangeOptions } from '../data/thptQuestionBank'

/** The lessons of a grade for LessonPicker. */
export const gradeLessons = (grade) =>
  sampleCourses
    .filter((course) => course.grade_level === Number(grade))
    .flatMap((course) => sampleLessons
      .filter((lesson) => lesson.course_id === course.id)
      .sort((a, b) => a.order - b.order)
      .map(({ id, title }) => ({ id, title, chapter: course.title, grade: course.grade_level, number: Number(/^Bài\s+(\d+)/.exec(title)?.[1]) })))

/** Lessons of a grade that have questions in the bank. */
export const lessonsWithQuestions = (grade) => {
  const numbers = new Set(allThptQuestions().filter((item) => item.grade === Number(grade)).map((item) => item.lesson))
  return gradeLessons(grade).filter((lesson) => numbers.has(lesson.number))
}

/** The bank questions of one lesson, options in the order the bank shows them. */
export const questionsOfLesson = ({ grade, number }) =>
  allThptQuestions()
    .filter((item) => item.grade === grade && item.lesson === number)
    .map((item) => ({ ...item, options: arrangeOptions(item) }))

const shuffle = (items, random) => {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1))
    ;[copy[index], copy[other]] = [copy[other], copy[index]]
  }
  return copy
}

/** Draws `count` questions evenly from `groups` (one list per lesson), then returns them in lesson order. */
export const drawEvenly = (groups, count, random = Math.random) => {
  const piles = shuffle(groups.map((items) => shuffle(items, random)), random)
  const drawn = new Set()
  for (let round = 0; drawn.size < count && piles.some((pile) => pile.length > round); round += 1) {
    piles.forEach((pile) => { if (pile[round] && drawn.size < count) drawn.add(pile[round]) })
  }
  return groups.flat().filter((item) => drawn.has(item))
}
