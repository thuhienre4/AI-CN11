// Term tests of grades 6 to 9: middle and end of each term, or any four lessons and more that a teacher ticks.
// 45 minutes: 12 multiple choice (3 points), 4 true/false (4 points), 2 essays (3 points). Biết 4 – Hiểu 3 – Vận dụng 3.
// The 7:3 split and the three parts follow Công văn 7991/BGDĐT-GDTrH; which lessons each test covers is EngineLab's
// suggestion, because every school sets its own teaching plan.
import { sampleLessons } from './courseCatalog'
import { loadDeepLesson } from './deepLessons'
import { THCS_TRUE_FALSE } from './thcsTrueFalse'
import { allThptQuestions } from './thptQuestionBank'
import { MODULES } from '../utils/modules'

export const PERIODS = [
  { id: 'gk1', label: 'Giữa kì I' }, { id: 'ck1', label: 'Cuối kì I' },
  { id: 'gk2', label: 'Giữa kì II' }, { id: 'ck2', label: 'Cuối kì II' },
]
const RANGES = {
  6: { gk1: [1, 4], ck1: [1, 6], gk2: [7, 10], ck2: [7, 14] },
  7: { gk1: [1, 4], ck1: [1, 8], gk2: [9, 12], ck2: [9, 16] },
  8: { gk1: [1, 5], ck1: [1, 10], gk2: [11, 15], ck2: [11, 20] },
}
export const TESTS_PER_PERIOD = 4
export const MIN_LESSONS = 4
const PICK = { B: 8, H: 4 }

export const numberOfLesson = (lesson) => Number(/^Bài\s+(\d+)/.exec(lesson.title)[1])

/** Lesson numbers a test covers. Grade 9: the career part in term I, the school's module in term II. */
export const periodLessons = (grade, period, moduleId) => {
  let [from, to] = RANGES[grade]?.[period] || [0, 0]
  if (grade === 9) {
    const first = MODULES.find((item) => item.courseId === moduleId)?.firstLesson ?? MODULES[0].firstLesson
    ;[from, to] = { gk1: [1, 4], ck1: [1, 5], gk2: [first, first + 3], ck2: [first, first + 6] }[period]
  }
  return Array.from({ length: to - from + 1 }, (_, index) => from + index)
}

const random = (seed) => {
  let state = [...String(seed)].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0, 7)
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}
const shuffled = (items, next) => {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(next() * (index + 1))
    ;[copy[index], copy[other]] = [copy[other], copy[index]]
  }
  return copy
}
/** Takes one from each group in turn, so no lesson is left out while another gives several */
const deal = (groups, count) => {
  const taken = []
  for (let turn = 0; taken.length < count && groups.some((group) => group.length > turn); turn += 1) {
    groups.forEach((group) => { if (taken.length < count && group.length > turn) taken.push(group[turn]) })
  }
  return taken
}

/** 1.5 points over the steps of a worked answer, in quarters, the conclusion worth half a point */
export const rubricOf = ({ steps, answer }) => {
  const shown = steps.slice(0, 4)
  const quarters = shown.map((_, index) => Math.floor(4 / shown.length) + (index < 4 % shown.length ? 1 : 0))
  // Steps beyond the fourth are marked together with it
  if (steps.length > 4) shown[3] = steps.slice(3).join(' ')
  return [...shown.map((text, index) => ({ text, points: quarters[index] * 0.25 })), { text: `Kết luận: ${answer}`, points: 0.5 }]
}
// A situation that points to a table of its lesson is printed with that table
const NEEDS_TABLE = /theo bảng|bảng trên|bảng tính|thực đơn trên|phiếu mẫu/i

/** The same lessons, and the same test number, always give the same test. */
export const buildThcsExam = async ({ grade, lessons, number = 1 }) => {
  const next = random(`${grade}:${lessons.join(',')}:${number}`)
  const order = shuffled(lessons, next)
  const bank = allThptQuestions().filter((item) => item.grade === grade)
  const ofLevel = (level) => order.map((lesson) => shuffled(bank.filter((item) => item.lesson === lesson && item.level === level), next))
  const multipleChoice = [...deal(ofLevel('B'), PICK.B), ...deal(ofLevel('H').reverse(), PICK.H)]
    .sort((a, b) => a.lesson - b.lesson)
    .map((item) => ({ ...item, chapter: `Bài ${item.lesson}`, options: shuffled([item.correct, ...item.distractors], next) }))

  const trueFalse = shuffled(lessons, next).slice(0, 4).sort((a, b) => a - b).map((lesson) => {
    const [stem, ...statements] = THCS_TRUE_FALSE[grade][lesson]
    return {
      key: `tf-${grade}-${lesson}`, chapter: `Bài ${lesson}`, lesson, stem,
      // Shuffled within each level, so the recall statements still come first
      items: [...shuffled(statements.slice(0, 2), next), ...shuffled(statements.slice(2), next)]
        .map((text, index) => ({ text: text.replace(/^!/, ''), truth: !text.startsWith('!'), level: index < 2 ? 'B' : 'H' })),
    }
  })

  const catalog = sampleLessons.filter((item) => item.grade_level === grade)
  const essayLessons = shuffled(lessons, next).slice(0, 2).sort((a, b) => a - b)
  const essays = await Promise.all(essayLessons.map(async (lesson) => {
    const { example, table } = await loadDeepLesson(catalog.find((item) => numberOfLesson(item) === lesson))
    return { key: `es-${grade}-${lesson}`, chapter: `Bài ${lesson}`, lesson, points: 1.5, prompt: example.problem, table: NEEDS_TABLE.test(example.problem) ? table : null, rubric: rubricOf(example) }
  }))
  return { grade, lessons, number, multipleChoice, trueFalse, essays }
}

/** Rows of the matrix: what each lesson gives the test */
export const examMatrix = (exam) => exam.lessons.map((lesson) => {
  const choice = exam.multipleChoice.filter((item) => item.lesson === lesson)
  const truth = exam.trueFalse.filter((item) => item.lesson === lesson).length
  const essays = exam.essays.filter((item) => item.lesson === lesson).length
  const B = choice.filter((item) => item.level === 'B').length
  const H = choice.length - B
  return { lesson, B, H, truth, essays, points: choice.length * 0.25 + truth + essays * 1.5 }
})
