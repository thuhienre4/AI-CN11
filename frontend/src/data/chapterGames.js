// A game for every chapter of the Kết nối tri thức books, built from the per-lesson models that the 3D
// simulations use (knttLessonModels.js), so the game and the model teach the same thing.
// A lesson whose stages are a sequence becomes a "sequence" round (put the steps in order); any lesson
// becomes a "match" round (pair each component with its role). Chapters whose lessons have a dedicated
// 3D model instead of stages get hand-written rounds below.
import { sampleCourses, sampleLessons } from './courseCatalog'
import { LESSON_DIAGRAMS } from './lessonDiagrams'
import { THCS_SEQUENCES } from './thcsLessonModels'

export const ROUND_POINTS = 100
export const MAX_SEQUENCE_ITEMS = 7
export const MAX_MATCH_PAIRS = 5
const ROUNDS_PER_GAME = 3

// Lessons whose stages follow a real order: a process, a flow of energy or signal, or a chronology.
// Other lessons list parallel groups (criteria, component kinds) and only become "match" rounds.
export const SEQUENCE_LESSONS = new Set([
  '10-2', '10-6', '10-9', '10-10', '10-11', '10-16', '10-17', '10-18', '10-21', '10-22',
  '11-1', '11-7', '11-9', '11-10', '11-11', '11-13', '11-15', '11-22', '11-23', '11-24', '11-25',
  '12-1', '12-4', '12-5', '12-6', '12-7', '12-8', '12-10', '12-17', '12-20',
  ...THCS_SEQUENCES,
])

const lessonNumber = (title = '') => Number(/^Bài\s+(\d+)/.exec(title)?.[1])
const toItems = (stages) => stages.map(([name, , note]) => ({ name, note }))

const EXTRA_ROUNDS = {
  // Công nghệ 11, Chương VI: Bài 17-19 use the dedicated engine model
  1106: [
    {
      type: 'sequence',
      lesson: 'Bài 18. Nguyên lí làm việc của động cơ đốt trong',
      prompt: 'Sắp xếp bốn kì của động cơ bốn kì theo đúng thứ tự một chu trình.',
      items: [
        { name: 'Kì nạp', note: 'Pít tông đi từ ĐCT xuống ĐCD, xu páp nạp mở, môi chất được nạp vào xi lanh.' },
        { name: 'Kì nén', note: 'Pít tông đi từ ĐCD lên ĐCT, hai xu páp đóng, môi chất bị nén.' },
        { name: 'Kì cháy – giãn nở', note: 'Nhiên liệu cháy, khí cháy giãn nở đẩy pít tông xuống: kì duy nhất sinh công.' },
        { name: 'Kì thải', note: 'Pít tông đi từ ĐCD lên ĐCT, xu páp thải mở, khí thải bị đẩy ra ngoài.' },
      ],
    },
    {
      type: 'match',
      lesson: 'Bài 19. Các cơ cấu trong động cơ đốt trong',
      prompt: 'Ghép mỗi chi tiết của cơ cấu trục khuỷu – thanh truyền và cơ cấu phối khí với nhiệm vụ của nó.',
      items: [
        { name: 'Pít tông', note: 'Nhận áp lực khí cháy, chuyển động tịnh tiến trong xi lanh.' },
        { name: 'Thanh truyền', note: 'Nối pít tông với trục khuỷu, truyền lực giữa hai chi tiết.' },
        { name: 'Trục khuỷu', note: 'Biến chuyển động tịnh tiến của pít tông thành chuyển động quay.' },
        { name: 'Trục cam', note: 'Điều khiển xu páp đóng, mở đúng thời điểm.' },
        { name: 'Xu páp', note: 'Đóng, mở đường nạp và đường thải.' },
      ],
    },
  ],
  // Công nghệ 12, Chương VIII: Bài 21 and 23 use the dedicated logic board
  1208: [
    {
      type: 'match',
      lesson: 'Bài 21. Tín hiệu số và các cổng logic cơ bản',
      prompt: 'Ghép mỗi cổng logic với quy tắc tạo tín hiệu ra của nó.',
      items: [
        { name: 'Cổng AND', note: 'Đầu ra bằng 1 chỉ khi tất cả đầu vào bằng 1.' },
        { name: 'Cổng OR', note: 'Đầu ra bằng 1 khi có ít nhất một đầu vào bằng 1.' },
        { name: 'Cổng NOT', note: 'Đầu ra luôn ngược với đầu vào.' },
      ],
    },
  ],
}

const lessonRounds = (lesson) => {
  const key = `${lesson.grade_level}-${lessonNumber(lesson.title)}`
  const model = LESSON_DIAGRAMS[key]
  if (!model || model.stages.length < 3) return []
  const base = { lesson: lesson.title, objective: model.objective }
  const rounds = []
  if (SEQUENCE_LESSONS.has(key) && model.arrows !== false && model.stages.length <= MAX_SEQUENCE_ITEMS) {
    rounds.push({ ...base, type: 'sequence', prompt: `Sắp xếp theo đúng thứ tự: ${model.objective}`, items: toItems(model.stages) })
  }
  rounds.push({
    ...base,
    type: 'match',
    prompt: `Ghép mỗi mục với mô tả đúng. ${model.objective}`,
    items: toItems(model.stages).slice(0, MAX_MATCH_PAIRS),
  })
  return rounds
}

/** Up to three rounds from different lessons, alternating sequence and match where the chapter allows. */
const pickRounds = (allCandidates) => {
  // Hand-written rounds first, then the longest processes: they carry the most to put in order
  const generated = allCandidates.filter((round) => !round.handWritten)
  const candidates = [
    ...allCandidates.filter((round) => round.handWritten),
    ...generated.filter((round) => round.type === 'sequence').sort((a, b) => b.items.length - a.items.length),
    ...generated.filter((round) => round.type !== 'sequence'),
  ]
  const chosen = []
  const usedLessons = new Set()
  const take = (type) => {
    const round = candidates.find((item) => item.type === type && !usedLessons.has(item.lesson))
    if (!round) return false
    chosen.push(round)
    usedLessons.add(round.lesson)
    return true
  }
  for (const type of ['sequence', 'match', 'sequence', 'match']) {
    if (chosen.length >= ROUNDS_PER_GAME) break
    take(type)
  }
  // A small chapter may need a second round from a lesson already used
  for (const round of candidates) {
    if (chosen.length >= ROUNDS_PER_GAME) break
    if (!chosen.includes(round) && !chosen.some((item) => item.lesson === round.lesson && item.type === round.type)) chosen.push(round)
  }
  return chosen
}

const buildChapterGame = (course) => {
  const lessons = sampleLessons.filter((lesson) => lesson.course_id === course.id)
  const candidates = [
    ...(EXTRA_ROUNDS[course.id] || []).map((round) => ({ ...round, handWritten: true })),
    ...lessons.flatMap(lessonRounds),
  ]
  return {
    courseId: course.id,
    gradeLevel: course.grade_level,
    title: course.title,
    rounds: pickRounds(candidates).map((round, index) => ({ ...round, id: `${course.id}-${index + 1}` })),
  }
}

export const CHAPTER_GAMES = Object.fromEntries(sampleCourses.map((course) => [course.id, buildChapterGame(course)]))

export const getChapterGame = (courseId) => CHAPTER_GAMES[Number(courseId)] || null

export const starsFor = (percent) => (percent >= 90 ? 3 : percent >= 70 ? 2 : percent >= 40 ? 1 : 0)

// Deterministic shuffle so a round looks the same after a reload but never shows the answer order
export const shuffled = (items, seed) => {
  const result = [...items]
  let state = [...String(seed)].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7)
  for (let index = result.length - 1; index > 0; index -= 1) {
    state = (state * 1103515245 + 12345) >>> 0
    const swap = state % (index + 1)
    ;[result[index], result[swap]] = [result[swap], result[index]]
  }
  if (result.length > 1 && result.every((item, index) => item === items[index])) result.push(result.shift())
  return result
}
