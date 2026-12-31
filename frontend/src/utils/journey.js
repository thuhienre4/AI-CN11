// Learning journey for the offline mode: the same rules as backend/journey.py, which is the reference.
// Both are checked against backend/data/journey_cases.json, so a change on one side fails the other's test.

export const XP = { lessonCompleted: 40, quizMax: 40, modelOpened: 10, activeDay: 5, dailyTasks: 15, challengeMax: 20 }
export const CHALLENGE_EVENT = 'challenge_completed'

// From this day on points need evidence; earlier days keep the rule they were earned under (see backend/journey.py)
const EVIDENCE_SINCE = '2026-12-31'
export const FINISH_SCORE = 70
export const PASS_SCORE = 60
const WORK_EVENTS = ['quiz_submitted', 'simulation_completed', 'challenge_completed', 'game_played', 'assistant_question', 'self_assessment']

const DAILY_TASKS = [
  ['study', 'Học xong một bài', ['lesson_completed']],
  ['quiz', 'Đạt một bài kiểm tra nhanh', ['quiz_submitted']],
  ['model', 'Mở mô hình 3D hoặc phòng lab', ['simulation_opened', 'simulation_completed']],
]

const BADGES = [
  ['first_lesson', 'Bước đầu tiên', 'Hoàn thành bài học đầu tiên', 'completed', 1],
  ['five_lessons', 'Chăm chỉ', 'Hoàn thành 5 bài học', 'completed', 5],
  ['twenty_lessons', 'Bền bỉ', 'Hoàn thành 20 bài học', 'completed', 20],
  ['solid_three', 'Nắm chắc', 'Đạt từ 80 điểm kiểm tra nhanh ở 3 bài', 'solid', 3],
  ['perfect', 'Chính xác', 'Đạt 100 điểm kiểm tra nhanh ở một bài', 'perfect', 1],
  ['retry', 'Kiên trì', 'Làm lại bài kiểm tra và đạt từ 80 điểm', 'retry', 1],
  ['explorer', 'Khám phá', 'Mở mô hình 3D hoặc làm phòng lab ở 5 bài', 'models', 5],
  ['streak_three', 'Đều đặn', 'Học 3 ngày liên tiếp', 'best_streak', 3],
  ['streak_seven', 'Thói quen tốt', 'Học 7 ngày liên tiếp', 'best_streak', 7],
  ['challenge_seven', 'Bền chí', 'Làm thử thách hằng ngày trong 7 ngày', 'challenges', 7],
  ['challenge_perfect', 'Tinh thông', 'Trả lời đúng cả 5 câu thử thách', 'challenge_perfect', 1],
]

// What each level is called; past the list the last title stays
const LEVEL_TITLES = ['Người mới bắt đầu', 'Học viên', 'Thợ phụ', 'Thợ lành nghề', 'Kĩ thuật viên', 'Kĩ thuật viên bậc cao', 'Kĩ sư', 'Kĩ sư chính', 'Chuyên gia công nghệ']
export const levelTitle = (level) => LEVEL_TITLES[Math.min(LEVEL_TITLES.length, Math.max(1, level)) - 1]

const DAY_MS = 24 * 60 * 60 * 1000

/** The Vietnam calendar day of a moment, as YYYY-MM-DD. */
export const localDay = (moment) => new Date(new Date(moment).getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10)

export const levelFloor = (level) => 50 * level * (level - 1)

export const levelFor = (xp) => {
  let level = 1
  while (levelFloor(level + 1) <= xp) level += 1
  return level
}

const streaks = (days, today) => {
  if (!days.length) return [0, 0]
  const ordered = [...days].sort().map((day) => Date.parse(`${day}T00:00:00Z`))
  let best = 1
  let run = 1
  for (let index = 1; index < ordered.length; index += 1) {
    run = ordered[index] - ordered[index - 1] === DAY_MS ? run + 1 : 1
    best = Math.max(best, run)
  }
  if (Date.parse(`${today}T00:00:00Z`) - ordered[ordered.length - 1] > DAY_MS) return [0, best]
  let current = 1
  for (let index = ordered.length - 1; index > 0; index -= 1) {
    if (ordered[index] - ordered[index - 1] !== DAY_MS) break
    current += 1
  }
  return [current, best]
}

const clampScore = (score) => Math.min(100, Math.max(0, score || 0))

/** lessons: rows with status, best_quiz_score, quiz_attempt_count, simulation_count.
 * events: [type, local day] or [type, local day, score]. A lesson counts as finished once its quick test was taken. */
export const buildJourney = (lessons, events, today) => {
  const tested = lessons.filter((item) => (item.quiz_attempt_count || 0) > 0)
  const completed = tested.filter((item) => item.status === 'completed').length
  const challenges = events.filter(([type]) => type === CHALLENGE_EVENT).map(([, , score]) => clampScore(score))
  const todayChallenge = events.find(([type, day]) => type === CHALLENGE_EVENT && day === today)
  const quizXp = tested.reduce(
    (sum, item) => sum + Math.floor((Math.min(100, Math.max(0, item.best_quiz_score || 0)) * XP.quizMax) / 100 + 0.5),
    0
  )
  const models = lessons.filter((item) => (item.simulation_count || 0) > 0).length

  const typesByDay = new Map()
  for (const [type, day] of events) {
    if (!typesByDay.has(day)) typesByDay.set(day, new Set())
    typesByDay.get(day).add(type)
  }
  const bestTest = new Map()
  for (const [type, day, score] of events) if (type === 'quiz_submitted') bestTest.set(day, Math.max(bestTest.get(day) || 0, score || 0))
  // Opening pages all day is not a day of study
  const worked = [...typesByDay].filter(([day, types]) => day < EVIDENCE_SINCE || WORK_EVENTS.some((type) => types.has(type))).map(([day]) => day)
  const done = (day, id, wanted) => {
    const types = typesByDay.get(day) || new Set()
    const seen = wanted.some((type) => types.has(type))
    if (day < EVIDENCE_SINCE) return seen || (id === 'study' && types.has('lesson_viewed'))
    if (id === 'study') return (bestTest.get(day) || 0) >= FINISH_SCORE
    if (id === 'quiz') return (bestTest.get(day) || 0) >= PASS_SCORE
    return seen
  }
  const fullDays = [...typesByDay.keys()].filter((day) => DAILY_TASKS.every(([id, , wanted]) => done(day, id, wanted))).length
  const [current, best] = streaks(worked, today)

  const breakdown = {
    lessons: completed * XP.lessonCompleted,
    quizzes: quizXp,
    models: models * XP.modelOpened,
    active_days: worked.length * XP.activeDay,
    daily_tasks: fullDays * XP.dailyTasks,
    challenges: challenges.reduce((sum, score) => sum + Math.floor((score * XP.challengeMax) / 100 + 0.5), 0),
  }
  const xp = Object.values(breakdown).reduce((sum, value) => sum + value, 0)
  const level = levelFor(xp)
  const counters = {
    completed,
    solid: tested.filter((item) => (item.best_quiz_score || 0) >= 80).length,
    perfect: tested.filter((item) => (item.best_quiz_score || 0) >= 100).length,
    retry: tested.filter((item) => (item.quiz_attempt_count || 0) >= 2 && (item.best_quiz_score || 0) >= 80).length,
    models,
    best_streak: best,
    challenges: challenges.length,
    challenge_perfect: challenges.filter((score) => score >= 100).length,
  }
  return {
    xp,
    level,
    level_floor: levelFloor(level),
    next_level_xp: levelFloor(level + 1),
    breakdown,
    streak: { current, best },
    active_days: worked.length,
    challenge_today: todayChallenge ? clampScore(todayChallenge[2]) : null,
    daily_tasks: DAILY_TASKS.map(([id, title, wanted]) => ({ id, title, done: done(today, id, wanted) })),
    badges: BADGES.map(([id, title, description, counter, target]) => ({
      id,
      title,
      description,
      earned: counters[counter] >= target,
      current: Math.min(counters[counter], target),
      target,
    })),
  }
}
