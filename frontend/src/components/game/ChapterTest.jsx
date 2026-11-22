import { useEffect, useState } from 'react'
import { gblAPI } from '../../services/api'

/** The chapter's pre-test or post-test; the server grades it and keeps one of each per student. */
export default function ChapterTest({ courseId, phase, onDone }) {
  const [questions, setQuestions] = useState(null)
  const [answers, setAnswers] = useState({})
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    gblAPI.test(courseId).then(({ data }) => setQuestions(data)).catch(() => setError('Chưa tải được bài kiểm tra.'))
  }, [courseId])

  const submit = async (event) => {
    event.preventDefault()
    setSending(true)
    setError('')
    try {
      const { data } = await gblAPI.submitTest(courseId, { phase, answers })
      onDone(data)
    } catch (failure) {
      setError(failure.response?.data?.detail || 'Chưa nộp được bài, em thử lại nhé.')
    } finally {
      setSending(false)
    }
  }

  if (!questions) return <p className="text-sm text-slate-600">{error || 'Đang tải bài kiểm tra…'}</p>
  const answered = questions.filter((question) => answers[question.id]).length

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="rounded-lg bg-sky-50 p-3 text-sm text-sky-900">
        {phase === 'pre'
          ? 'Bài kiểm tra đầu vào giúp đo xem em đã biết gì trước khi chơi. Làm hết sức, không cần lo về điểm.'
          : 'Bài kiểm tra sau gồm đúng các câu của bài đầu vào, để so sánh em đã tiến bộ bao nhiêu.'}
        {' '}Mỗi bài chỉ làm một lần.
      </p>
      {questions.map((question, index) => (
        <fieldset key={question.id} className="rounded-lg border border-slate-200 bg-white p-4">
          <legend className="px-1 text-sm font-bold text-slate-900">Câu {index + 1}. {question.text}</legend>
          <div className="mt-2 space-y-1.5">
            {question.options.map((option) => (
              <label key={option.id} className="flex cursor-pointer items-start gap-2 rounded-md px-2 py-1 text-sm hover:bg-slate-50">
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  checked={answers[question.id] === option.id}
                  onChange={() => setAnswers((current) => ({ ...current, [question.id]: option.id }))}
                  className="mt-1"
                />
                <span>{option.text}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {error && <p role="alert" className="text-sm font-semibold text-rose-700">{error}</p>}
      <button type="submit" disabled={sending || answered < questions.length} className="primary-button disabled:opacity-50">
        {sending ? 'Đang nộp…' : `Nộp bài (${answered}/${questions.length} câu)`}
      </button>
    </form>
  )
}
