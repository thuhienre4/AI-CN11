import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import { questionsAPI, quizAPI } from '../services/api'
import { useAuthStore } from '../store'
import { getSampleQuestionsByLesson } from '../data/catalogQuestions'
import { getSampleLesson } from '../data/courseCatalog'
import { FINISH_SCORE } from '../utils/journey'
import { recordLocalLearningEvent, syncPendingLearningEvents } from '../utils/learningEvents'
import { QUIZ_LENGTH, pickQuestions, rememberAsked } from '../utils/quickTest'

export default function Quiz() {
  const { lessonId } = useParams()
  const user = useAuthStore((state) => state.user)
  const [questions, setQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [busy, setBusy] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const [attemptId, setAttemptId] = useState(null)
  const lesson = getSampleLesson(lessonId)

  const start = useCallback(async () => {
    const known = getSampleQuestionsByLesson(lessonId)
    let pool = known
    try {
      const response = await questionsAPI.list(lessonId)
      if (Array.isArray(response.data) && response.data.length) pool = response.data
    } catch {
      // Without the server the test runs from the questions in the app
    }
    let attempt = null
    if (user?.id) {
      try {
        attempt = (await quizAPI.startAttempt(user.id, lessonId)).data.id
      } catch {
        attempt = null
      }
    }
    // The server never sends the answers with the questions; explanations come from the app's own copy
    const byId = new Map(known.map((question) => [question.id, question]))
    setQuestions(pickQuestions(pool, user?.id, lessonId).map((question) => ({ ...question, known: byId.get(question.id) })))
    setAttemptId(attempt)
    setCurrentIndex(0)
    setAnswers([])
    setFeedback(null)
    setQuizSubmitted(false)
    setIsLoading(false)
  }, [lessonId, user?.id])

  useEffect(() => { void start() }, [start])

  const handleAnswer = async (option) => {
    if (busy || feedback) return
    setBusy(true)
    const question = questions[currentIndex]
    const knownRight = question.known?.options.find((item) => item.is_correct)?.text
    let isCorrect = option.is_correct ?? option.text === knownRight
    let right = question.options.find((item) => item.is_correct)?.text || knownRight
    try {
      const { data } = await quizAPI.submit(user?.id || 1, { question_id: question.id, attempt_id: attemptId, selected_answer: String(option.id), time_spent_seconds: 30 })
      isCorrect = Boolean(data?.is_correct)
      right = question.options.find((item) => item.id === data?.correct_option_id)?.text || right
    } catch {
      // Offline mode: kiểm tra vẫn chạy khi backend chưa bật.
    }
    // A question its teacher has rewritten must not get the explanation of the old one
    const outcome = { id: question.id, text: question.text, chosen: option.text, right, isCorrect, explanation: right === knownRight ? question.known?.explanation : undefined }
    setAnswers((current) => [...current, outcome])
    setFeedback(outcome)
    setBusy(false)
  }

  const handleNext = async () => {
    if (currentIndex < questions.length - 1) {
      setFeedback(null)
      setCurrentIndex(currentIndex + 1)
      return
    }
    setBusy(true)
    const correct = answers.filter((item) => item.isCorrect).length
    rememberAsked(user?.id, lessonId, questions.map((question) => question.id))
    const localEvent = recordLocalLearningEvent(user?.id, {
      lesson_id: Number(lessonId),
      event_type: 'quiz_submitted',
      duration_seconds: 30 * questions.length,
      score: Math.round((correct / questions.length) * 100),
      payload: { correct_answers: correct, total_questions: questions.length },
      auto_sync: false,
    })
    if (attemptId) {
      try {
        await quizAPI.finalizeAttempt(attemptId, { client_event_id: localEvent?.client_event_id })
      } catch {
        void syncPendingLearningEvents(user?.id)
      }
    } else {
      void syncPendingLearningEvents(user?.id)
    }
    setBusy(false)
    setQuizSubmitted(true)
  }

  if (isLoading) return <div className="page-container text-center text-slate-600">Đang tải bài kiểm tra...</div>
  if (questions.length === 0) return <div className="page-container text-center text-slate-600">Bài này chưa có câu hỏi kiểm tra.</div>

  if (quizSubmitted) {
    const correct = answers.filter((item) => item.isCorrect).length
    const percentage = Math.round((correct / questions.length) * 100)
    const finished = percentage >= FINISH_SCORE
    const wrong = answers.filter((item) => !item.isCorrect)
    return (
      <div className="nova-quiz-page page-container">
        <div className="nova-quiz-result panel mx-auto max-w-2xl p-5 sm:p-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-slate-950">Hoàn thành kiểm tra nhanh</h1>
            <p className={`mt-4 text-5xl font-bold ${finished ? 'text-emerald-700' : 'text-amber-700'}`}>{correct}/{questions.length}</p>
            <p className="mt-2 font-semibold text-slate-800">{finished ? '✓ Em đã hoàn thành bài học này.' : `Cần đúng từ ${Math.ceil((questions.length * FINISH_SCORE) / 100)} câu để hoàn thành bài. Xem lại chỗ sai rồi thử lại nhé.`}</p>
          </div>
          {wrong.length > 0 && (
            <section aria-label="Xem lại câu sai" className="mt-6">
              <h2 className="font-bold text-slate-950">Xem lại {wrong.length} câu sai</h2>
              <ol className="mt-2 space-y-3">
                {wrong.map((item) => (
                  <li key={item.id} className="rounded-lg border border-slate-200 p-4 text-sm leading-6">
                    <p className="font-semibold text-slate-950">{item.text}</p>
                    <p className="mt-1 text-red-800">Em chọn: {item.chosen}</p>
                    {item.right && <p className="font-semibold text-emerald-800">Đáp án đúng: {item.right}</p>}
                    {item.explanation && <p className="mt-1 text-slate-700">{item.explanation}</p>}
                  </li>
                ))}
              </ol>
            </section>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => { setIsLoading(true); void start() }} className={finished ? 'secondary-button' : 'primary-button'}>Làm lại, câu khác</button>
            <Link to={`/lessons/${lessonId}`} className={finished ? 'primary-button' : 'secondary-button'}>{finished ? 'Về bài học' : 'Ôn lại bài học'}</Link>
          </div>
        </div>
      </div>
    )
  }

  const question = questions[currentIndex]
  return (
    <div className="nova-quiz-page page-container">
      <div className="nova-quiz-card panel mx-auto max-w-3xl p-5 sm:p-8">
        <p className="text-sm font-semibold text-slate-600">{lesson?.title || 'Kiểm tra nhanh'}</p>
        <div className="mt-3 flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-blue-600 transition-all" style={{ width: `${((currentIndex + (feedback ? 1 : 0)) / questions.length) * 100}%` }} /></div>
          <span className="text-sm font-semibold text-slate-600">Câu {currentIndex + 1}/{questions.length}</span>
        </div>
        <h1 className="mt-5 text-xl font-bold leading-8 text-slate-950 sm:text-2xl">{question.text}</h1>
        <div className="mt-5 space-y-3">
          {question.options.map((option, index) => {
            const isRight = feedback && option.text === feedback.right
            const isWrong = feedback && !feedback.isCorrect && option.text === feedback.chosen
            return (
              <button key={option.id} type="button" onClick={() => handleAnswer(option)} disabled={busy || Boolean(feedback)}
                className={`flex w-full items-start gap-3 rounded-lg border p-4 text-left transition ${isRight ? 'border-emerald-500 bg-emerald-50' : isWrong ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50'}`}>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-100 text-sm font-bold text-slate-700">{String.fromCharCode(65 + index)}</span>
                <span className="flex-1 text-slate-900">{option.text}</span>
                {isRight && <Check size={20} className="shrink-0 text-emerald-700" aria-label="đáp án đúng" />}
                {isWrong && <X size={20} className="shrink-0 text-red-700" aria-label="em chọn sai" />}
              </button>
            )
          })}
        </div>
        {feedback && (
          <div role="status" className={`mt-5 rounded-lg p-4 text-sm leading-6 ${feedback.isCorrect ? 'bg-emerald-50 text-emerald-950' : 'bg-amber-50 text-amber-950'}`}>
            <strong>{feedback.isCorrect ? 'Chính xác.' : `Chưa đúng. Đáp án: ${feedback.right || 'xem lại bài học'}.`}</strong> {feedback.explanation}
          </div>
        )}
        {feedback && <button type="button" onClick={handleNext} disabled={busy} className="primary-button mt-4 min-h-12 w-full">{currentIndex < questions.length - 1 ? 'Câu tiếp theo' : 'Xem kết quả'}</button>}
        {!feedback && currentIndex === 0 && <p className="mt-4 text-sm text-slate-600">{Math.min(QUIZ_LENGTH, questions.length)} câu. Mỗi câu chỉ tính lần chọn đầu tiên.</p>}
      </div>
    </div>
  )
}
