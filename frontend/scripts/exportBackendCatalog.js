import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { grade6DeepLessons } from '../src/data/grade6DeepLessons'
import { grade7DeepLessons } from '../src/data/grade7DeepLessons'
import { grade8DeepLessons } from '../src/data/grade8DeepLessons'
import { grade9DeepLessons } from '../src/data/grade9DeepLessons'
import { grade10DeepLessons } from '../src/data/grade10DeepLessons'
import { grade11DeepLessons } from '../src/data/grade11DeepLessons'
import { grade12DeepLessons } from '../src/data/grade12DeepLessons'
import { sampleQuestions } from '../src/data/catalogQuestions'
import { sampleCourses, sampleLessons } from '../src/data/courseCatalog'

const scriptDirectory = dirname(fileURLToPath(import.meta.url))
const defaultOutput = resolve(scriptDirectory, '../../backend/data/course_catalog.json')
const outputPath = resolve(process.argv[2] || defaultOutput)

const asText = (value, fallback = '') => {
  if (typeof value === 'string') return value
  if (value == null) return fallback
  return JSON.stringify(value)
}

// Source questions list the correct answer first; rotate ids and order so neither reveals it.
const rotateOptions = (options, questionId) => {
  const sorted = [...options].sort((a, b) => a.order - b.order)
  const ids = sorted.map((option) => option.id)
  const orders = sorted.map((option) => option.order)
  const shift = questionId % Math.max(sorted.length, 1)
  return sorted
    .map((option, index) => ({
      ...option,
      id: ids[(index + shift) % sorted.length],
      order: orders[(index + shift) % sorted.length],
    }))
    .sort((a, b) => a.order - b.order)
}

// The tutor answers from the lesson content, so it gets the in-depth notes the student reads
const DEEP = { 6: grade6DeepLessons, 7: grade7DeepLessons, 8: grade8DeepLessons, 9: grade9DeepLessons, 10: grade10DeepLessons, 11: grade11DeepLessons, 12: grade12DeepLessons }
const withNotes = (lesson) => {
  const deep = DEEP[lesson.grade_level]?.[Number(/^Bài\s+(\d+)/.exec(lesson.title)?.[1])]
  const content = asText(lesson.content)
  if (!deep) return content
  return [content, 'KIẾN THỨC CHI TIẾT:', ...deep.sections.map(({ title, points }) => `${title}\n${points.map((point) => `- ${point}`).join('\n')}`),
    `Lỗi hay gặp:\n${deep.mistakes.map((item) => `- ${item}`).join('\n')}`].join('\n')
}

const catalog = {
  generated_at: new Date().toISOString(),
  courses: sampleCourses.map((course) => ({
    id: Number(course.id),
    title: asText(course.title, `Khóa học ${course.id}`),
    description: asText(course.description),
    content: asText(course.content),
    thumbnail_url: course.thumbnail_url || course.image_url || null,
  })),
  lessons: sampleLessons.map((lesson, index) => ({
    id: Number(lesson.id),
    course_id: Number(lesson.course_id),
    title: asText(lesson.title, `Bài học ${lesson.id}`),
    description: asText(lesson.description),
    content: withNotes(lesson),
    model_3d_url: lesson.model_3d_url || null,
    order: Number(lesson.order ?? lesson.lesson_order ?? index + 1),
  })),
  questions: sampleQuestions.map((question) => ({
    id: Number(question.id),
    lesson_id: Number(question.lesson_id),
    text: asText(question.text || question.question_text || question.question),
    question_type: question.question_type || 'multiple_choice',
    difficulty: question.difficulty || 'medium',
    points: Number(question.points || 1),
    options: rotateOptions(
      (question.options || []).map((option, index) => ({
        id: Number(option.id),
        text: asText(option.text || option.option_text || option.label),
        is_correct: Boolean(option.is_correct ?? option.correct),
        order: Number(option.order ?? index + 1),
      })),
      Number(question.id),
    ),
  })),
}

await mkdir(dirname(outputPath), { recursive: true })
await writeFile(outputPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8')

console.log(
  `Exported ${catalog.courses.length} courses, ${catalog.lessons.length} lessons, ` +
    `${catalog.questions.length} questions to ${outputPath}`,
)
