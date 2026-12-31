// Five questions a time; a new try starts with the ones the student has not just seen, so that remembering the last
// answers is not enough to pass. The server counts missing answers as wrong (backend/routes/quiz.py).
export const QUIZ_LENGTH = 5
const key = (userId, lessonId) => `engine_lab_quick_test_${userId || 'guest'}_${lessonId}`

const readAsked = (userId, lessonId) => {
  try {
    const value = JSON.parse(localStorage.getItem(key(userId, lessonId)) || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export const rememberAsked = (userId, lessonId, ids) => {
  try { localStorage.setItem(key(userId, lessonId), JSON.stringify(ids)) } catch { /* a full or blocked storage only means a repeat */ }
}

const shuffled = (items, random) => {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1))
    ;[copy[index], copy[other]] = [copy[other], copy[index]]
  }
  return copy
}

export const pickQuestions = (pool, userId, lessonId, random = Math.random) => {
  const asked = new Set(readAsked(userId, lessonId))
  const mixed = shuffled(pool, random)
  return [...mixed.filter((item) => !asked.has(item.id)), ...mixed.filter((item) => asked.has(item.id))]
    .slice(0, QUIZ_LENGTH)
    .map((question) => ({ ...question, options: shuffled(question.options, random) }))
}
