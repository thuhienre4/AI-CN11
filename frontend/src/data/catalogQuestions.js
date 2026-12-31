// The questions of the catalog. Kept apart from courseCatalog.js so that pages which only list lessons, such as the
// dashboard, do not load them.
import { sampleCourses, sampleLessons, thptAssessments } from './courseCatalog'
import { allThptQuestions, arrangeOptions, bankSize, withThptBank } from './thptQuestionBank'

// Ids follow the lesson: lesson 100101 has questions 1001011, 1001012... Saved results point to them.
export const sampleQuestions = sampleLessons.flatMap((lesson) =>
  Array.from({ length: bankSize(lesson.grade_level, lesson.title) }, (_, index) =>
    withThptBank({
      id: lesson.id * 10 + index + 1,
      lesson_id: lesson.id,
      question_type: 'multiple_choice',
      points: 1,
      grade_level: lesson.grade_level,
      grade_label: lesson.grade_label,
    }, lesson, lesson.grade_level, index)))

export const getSampleQuestionsByLesson = (lessonId) =>
  sampleQuestions.filter((question) => question.lesson_id === Number(lessonId))

const TEST_SIZE = 10

/** A chapter test of grades 6 to 9: ten questions dealt from the chapter's lessons in turn. */
const thcsAssessment = (course) => {
  const lessons = sampleLessons.filter((lesson) => lesson.course_id === course.id)
  const byLesson = lessons.map((lesson) => {
    const number = Number(/^Bài\s+(\d+)/.exec(lesson.title)[1])
    return allThptQuestions().filter((item) => item.grade === course.grade_level && item.lesson === number)
  })
  // Understanding and application first: the quick tests already ask the recall questions
  const turns = byLesson.map((items) => [...items].sort((a, b) => 'HVB'.indexOf(a.level) - 'HVB'.indexOf(b.level)))
  const picked = []
  for (let turn = 0; picked.length < TEST_SIZE; turn += 1) turns.forEach((items) => picked.length < TEST_SIZE && picked.push(items[turn]))
  return {
    id: `g${course.grade_level}-c${course.id}`,
    course_id: course.id,
    grade_level: course.grade_level,
    grade_label: course.grade_label,
    chapter: `${course.grade_label} - ${course.title}`,
    title: 'Bài kiểm tra cuối chương',
    description: `${TEST_SIZE} câu trải đều các bài của chương.`,
    duration_minutes: 15,
    questions: picked.map((item) => {
      const options = arrangeOptions(item)
      return { id: `t${item.key}`, question_type: 'multiple_choice', points: 1, text: item.text, options, correctIndex: options.indexOf(item.correct), explanation: item.explanation }
    }),
  }
}

export const chapterAssessments = [...thptAssessments, ...sampleCourses.filter((course) => course.grade_level < 10).map(thcsAssessment)]

export const getChapterAssessmentsByCourse = (courseId) =>
  chapterAssessments.filter((assessment) => assessment.course_id === Number(courseId))
