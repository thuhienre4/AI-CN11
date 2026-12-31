// "Hoạt động ghi nhớ" of one lesson, made from that lesson's own table, diagram and questions, so that no two lessons
// show the same cards.
const rotate = (items, by) => items.map((_, index) => items[(index + by) % items.length])

/** deep: in-depth notes; model: { stages: [name, shape, note] }; questions: bank questions of the lesson. */
export const buildLessonActivity = ({ deep, model, questions = [], keyPoints = [] }) => {
  const [, ...columns] = deep?.table.head || []
  const rows = deep?.table.rows || []
  const flashcards = rows.slice(0, 5).map((row, index) => {
    const column = index % columns.length
    return { front: `${row[0]}: ${columns[column][0].toLowerCase()}${columns[column].slice(1)}?`, back: row[column + 1] }
  }).filter((card) => card.back && card.back !== '—')
  ;(deep?.mistakes || []).slice(0, 2).forEach((mistake) => {
    const [wrong, ...why] = mistake.split(': ')
    if (why.length) flashcards.push({ front: `Sai ở đâu? “${wrong}”`, back: why.join(': ') })
  })

  questions.filter((question) => question.level === 'B').slice(0, Math.max(0, 5 - flashcards.length)).forEach((question) => flashcards.push({ front: `${question.text.replace(/\?$/, '')}…`, back: question.correct }))

  const stages = (model?.stages || []).map(([term, , answer]) => ({ term, answer }))
  const named = deep?.pairs?.map(([term, answer]) => ({ term, answer }))
  const pairs = named || (stages.length >= 3 ? stages : rows.map((row) => ({ term: row[0], answer: row[1] })))
  const seen = new Set()
  const matching = pairs.filter(({ term, answer }) => answer && !seen.has(answer) && seen.add(answer) && term).slice(0, 5)

  const applied = questions.filter((question) => question.level === 'V')
  const situation = applied[applied.length - 1] || questions[questions.length - 1]
  const scenario = situation && {
    prompt: situation.text,
    options: rotate([situation.correct, ...situation.distractors], situation.text.length % 4).map((text) => ({
      text, correct: text === situation.correct, feedback: text === situation.correct ? `Đúng. ${situation.explanation}` : 'Chưa đúng. Thử nghĩ lại rồi chọn phương án khác.',
    })),
  }
  const explain = (deep?.sections || []).slice(0, 4).map(({ title }) => `Nói lại bằng lời của em: ${title.replace(/^[IVX]+\.\s*/, '').replace(/^\d+\.\s*/, '')}`)
  // A table that compares things: say which of them the pairs are about
  const compares = !named && stages.length < 3 && deep?.table.head[0] === 'Tiêu chí'
  return { flashcards, matching, matchTitle: compares ? `Ghép cặp: ${columns[0]}` : 'Ghép cặp', scenario, explain: explain.length ? explain : keyPoints }
}
