import { Suspense, lazy, useEffect, useState } from 'react'
import { CAREER_LESSONS } from '../data/careerGames'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Bot, BriefcaseBusiness, ClipboardCheck, Cuboid, FlaskConical, Gamepad2 } from 'lucide-react'
import { SHOW_CAREERS, SHOW_MATERIALS } from '../data/features'
import { materialsForLesson } from '../data/lessonMaterials'
import toast from 'react-hot-toast'
import { lessonsAPI } from '../services/api'
import { useAuthStore } from '../store'
import { getInteractiveActivity, getSampleLesson } from '../data/courseCatalog'
import { recordLocalLearningEvent } from '../utils/learningEvents'
import { useLearningSession } from '../hooks/useLearningSession'
import { canActAsTeacher } from '../utils/roles'
import { lessonReading } from '../utils/lessonReading'
import LessonSelfAssessment from '../components/assessment/LessonSelfAssessment'
import { DeepNotes, DrawingTasks, LessonQuestions } from '../components/DeepLesson'
import { hasModel } from '../data/modelLessons'
import { labsForLesson } from '../data/vrLabs'

const LessonFigure = lazy(() => import('../components/LessonFigure'))
// Lessons with a dedicated model keep the steps written for them; everywhere else the chapter-wide steps gave way
// to the diagram of the lesson itself
const OWN_STEPS = ['11-12', '11-17', '11-18', '11-19', '11-21', '12-21', '12-23']

const TABS = [['learn', 'Học'], ['practice', 'Luyện'], ['check', 'Tự kiểm tra']]

function InteractiveLearning({ activity }) {
  const [openCard, setOpenCard] = useState(null)
  const [selectedTerm, setSelectedTerm] = useState(activity.matching[0]?.term || '')
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [matchFeedback, setMatchFeedback] = useState(null)
  const [scenarioFeedback, setScenarioFeedback] = useState(null)
  const [checkedItems, setCheckedItems] = useState([])

  const currentMatch = activity.matching.find((item) => item.term === selectedTerm)

  const checkMatch = () => {
    const isCorrect = selectedAnswer === currentMatch?.answer
    setMatchFeedback(
      isCorrect
        ? 'Đúng. Em đã ghép đúng nhiệm vụ của bộ phận/hệ thống.'
        : 'Chưa đúng. Hãy đọc lại nhiệm vụ rồi thử ghép lại.'
    )
  }

  const toggleChecklist = (item) => {
    setCheckedItems((prev) =>
      prev.includes(item) ? prev.filter((value) => value !== item) : [...prev, item]
    )
  }

  return (
    <details className="fold">
      <summary>Hoạt động ghi nhớ</summary>
      <div className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="font-bold text-slate-950">1. Thẻ lật ghi nhớ</h3>
          <div className="mt-3 space-y-3">
            {activity.flashcards.map((card, index) => (
              <button
                key={card.front}
                type="button"
                onClick={() => setOpenCard(openCard === index ? null : index)}
                className="w-full rounded-md border border-slate-200 bg-white p-4 text-left transition hover:border-blue-300"
              >
                <p className="text-sm font-semibold text-slate-900">{card.front}</p>
                {openCard === index && (
                  <p className="mt-3 rounded-md bg-blue-50 p-3 text-sm leading-6 text-blue-900">
                    {card.back}
                  </p>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="font-bold text-slate-950">2. Ghép cặp khái niệm - ý nghĩa</h3>
          <div className="mt-3 space-y-3">
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">Khái niệm</label>
              <select
                value={selectedTerm}
                onChange={(event) => {
                  setSelectedTerm(event.target.value)
                  setSelectedAnswer('')
                  setMatchFeedback(null)
                }}
                className="w-full rounded-md border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
              >
                {activity.matching.map((item) => (
                  <option key={item.term} value={item.term}>
                    {item.term}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">Ý nghĩa / nhiệm vụ</label>
              <select
                value={selectedAnswer}
                onChange={(event) => {
                  setSelectedAnswer(event.target.value)
                  setMatchFeedback(null)
                }}
                className="w-full rounded-md border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="">Chọn ý nghĩa phù hợp</option>
                {activity.matching.map((item) => (
                  <option key={item.answer} value={item.answer}>
                    {item.answer}
                  </option>
                ))}
              </select>
            </div>
            <button type="button" onClick={checkMatch} className="primary-button w-full">
              Kiểm tra ghép cặp
            </button>
            {matchFeedback && (
              <p className="rounded-md bg-white p-3 text-sm leading-6 text-slate-700">{matchFeedback}</p>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="font-bold text-slate-950">3. {activity.scenario.title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{activity.scenario.prompt}</p>
          <div className="mt-3 space-y-2">
            {activity.scenario.options.map((option) => (
              <button
                key={option.text}
                type="button"
                onClick={() => setScenarioFeedback(option)}
                className="w-full rounded-md border border-slate-200 bg-white p-3 text-left text-sm transition hover:border-blue-300 hover:bg-blue-50"
              >
                {option.text}
              </button>
            ))}
          </div>
          {scenarioFeedback && (
            <div
              className={`mt-3 rounded-md p-3 text-sm leading-6 ${
                scenarioFeedback.correct ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'
              }`}
            >
              {scenarioFeedback.feedback}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="font-bold text-slate-950">4. Tự giải thích trước khi kiểm tra nhanh</h3>
          <div className="mt-3 space-y-3">
            {activity.explainChecklist.map((item) => (
              <label key={item} className="flex gap-3 rounded-md bg-white p-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={checkedItems.includes(item)}
                  onChange={() => toggleChecklist(item)}
                  className="mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>{item}</span>
              </label>
            ))}
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-blue-600 transition-all"
              style={{ width: `${(checkedItems.length / activity.explainChecklist.length) * 100}%` }}
            ></div>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Hoàn thành {checkedItems.length}/{activity.explainChecklist.length} ý.
          </p>
        </div>
      </div>
    </details>
  )
}

export default function LessonDetail() {
  const { lessonId } = useParams()
  const [params, setParams] = useSearchParams()
  const user = useAuthStore((state) => state.user)
  const [lesson, setLesson] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isCompleted, setIsCompleted] = useState(false)
  useLearningSession({ userId: user?.id, lessonId, eventType: 'lesson_session' })

  useEffect(() => {
    fetchLesson()
  }, [lessonId])

  useEffect(() => {
    if (!user?.id || !lessonId) return
    recordLocalLearningEvent(user.id, {
      lesson_id: Number(lessonId),
      event_type: 'lesson_viewed',
      duration_seconds: 0,
    })
  }, [user?.id, lessonId])

  const fetchLesson = async () => {
    const catalogLesson = getSampleLesson(lessonId)
    try {
      const response = await lessonsAPI.get(lessonId)
      setLesson(catalogLesson || response.data)
    } catch (error) {
      setLesson(catalogLesson)
    } finally {
      setIsLoading(false)
    }
  }

  const markLessonCompleted = () => {
    recordLocalLearningEvent(user?.id, {
      lesson_id: Number(lessonId),
      event_type: 'lesson_completed',
      duration_seconds: 180,
      payload: { source: 'manual_complete_button' },
    })
    setIsCompleted(true)
    toast.success('Đã cập nhật hoàn thành bài học')
  }

  if (isLoading) return <div className="page-container text-center text-slate-600">Đang tải...</div>

  const activity = getInteractiveActivity(lessonId)
  // Teachers open a quiz room seeded with this lesson's questions; students join one with its code
  const lessonNumber = Number(/^Bài\s+(\d+)/.exec(lesson?.title || '')?.[1]) || ''
  const quizRoomLink = canActAsTeacher(user)
    ? `/game-rooms?grade=${lesson?.grade_level || ''}&lesson=${lessonNumber}`
    : '/game-rooms/join'
  const usesEngineLabels = lesson?.flow === 'engine'
  const lessonFiles = SHOW_MATERIALS ? materialsForLesson(lesson) : []
  const reading = lessonReading(lesson)
  const stageKey = `${lesson?.grade_level || Math.floor(Number(lessonId) / 10000)}-${lessonNumber}`
  const tools = [
    ...(hasModel(lessonId) ? [[`/lessons/${lessonId}/3d`, Cuboid, 'Mô hình 3D']] : []),
    ...labsForLesson(lessonId).map((lab) => [lab.to, FlaskConical, 'Phòng lab', lab.title]),
    ...(SHOW_CAREERS && CAREER_LESSONS[Number(lessonId)] ? [[`/lessons/${lessonId}/career`, BriefcaseBusiness, 'Trải nghiệm nghề']] : []),
    [`/lessons/${lessonId}/chat`, Bot, 'Hỏi AI'],
    [quizRoomLink, Gamepad2, canActAsTeacher(user) ? 'Tạo phòng quiz' : 'Phòng quiz'],
    [`/lessons/${lessonId}/quiz`, ClipboardCheck, 'Kiểm tra nhanh'],
  ]
  const tab = TABS.some(([id]) => id === params.get('tab')) ? params.get('tab') : 'learn'

  return (
    <div className="nova-content-page nova-lesson-page page-container">
      <p className="text-sm font-semibold"><Link to={lesson?.course_id ? `/courses/${lesson.course_id}` : '/'} className="text-blue-800 hover:underline">← Về chương</Link></p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{lesson?.title}</h1>
      <nav aria-label="Công cụ của bài" className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {tools.map(([to, Icon, label, detail]) => (
          <Link key={to} to={to} aria-label={detail ? `${label}: ${detail}` : undefined} title={detail} className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 hover:border-blue-700"><Icon size={18} className="text-blue-800" />{label}</Link>
        ))}
      </nav>
      <div className="mt-5 grid grid-cols-3 rounded-lg border border-slate-300 bg-white p-1" role="tablist" aria-label="Phần của bài">
        {TABS.map(([id, label]) => <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`part-${id}`} onClick={() => setParams(id === 'learn' ? {} : { tab: id }, { replace: true })} className={`min-h-11 rounded-md text-sm font-bold ${tab === id ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>{label}</button>)}
      </div>

      <div className="mt-5">
        <div id="part-learn" role="tabpanel" aria-labelledby="tab-learn" hidden={tab !== 'learn'} className="space-y-4">
          <Suspense fallback={<div className="h-72 animate-pulse rounded-lg bg-slate-100" aria-hidden="true" />}>
            <LessonFigure lesson={lesson} lessonId={lessonId} stageKey={stageKey} />
          </Suspense>
          <section className="panel p-6">
            {!reading.paragraph && lesson?.description && <p className="text-base leading-8 text-slate-700">{lesson.description}</p>}
            {reading.paragraph && <p className="text-base leading-8 text-slate-700">{reading.paragraph}</p>}
            {reading.points.length > 0 && (
              <>
                <h2 className="mt-5 font-bold text-slate-950">Cần nhớ</h2>
                <ol className="mt-3 space-y-3">
                  {reading.points.map((point, index) => (
                    <li key={point} className="flex gap-3 text-base leading-7 text-slate-800">
                      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blue-50 text-sm font-black text-blue-800">{index + 1}</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}
            {!reading.paragraph && !reading.points.length && <p className="text-base leading-8 text-slate-700">Nội dung bài học đang được cập nhật.</p>}
          </section>

          <DeepNotes lesson={lesson} />

          {lesson?.visual_steps && OWN_STEPS.includes(stageKey) && (
            <details className="fold">
              <summary>Sơ đồ từng bước</summary>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {lesson.visual_steps.map((step, index) => (
                  <div key={step.name} className={`rounded-lg border p-4 text-sm leading-6 ${step.color || 'border-slate-200 bg-slate-50 text-slate-800'}`}>
                    <h3 className="mb-1 text-base font-bold">{index + 1}. {step.name}</h3>
                    <p><span className="font-semibold">{usesEngineLabels ? 'Pít tông' : 'Thao tác'}:</span> {step.piston}</p>
                    <p><span className="font-semibold">{usesEngineLabels ? 'Xu páp' : 'Yêu cầu'}:</span> {step.valve}</p>
                    <p><span className="font-semibold">Kết quả:</span> {step.result}</p>
                  </div>
                ))}
              </div>
            </details>
          )}
          {reading.sections.map((section) => (
            <details key={section.title} className="fold">
              <summary>{section.title}</summary>
              <div><ul className="list-disc space-y-1.5 pl-5 leading-7 text-slate-700">{section.items.map((item) => <li key={item}>{item}</li>)}</ul></div>
            </details>
          ))}
          <button type="button" onClick={markLessonCompleted} disabled={isCompleted} className="primary-button min-h-12 w-full disabled:opacity-60">{isCompleted ? '✓ Đã hoàn thành' : 'Đánh dấu hoàn thành'}</button>
        </div>

        <div id="part-practice" role="tabpanel" aria-labelledby="tab-practice" hidden={tab !== 'practice'} className="space-y-4">
          <DrawingTasks lesson={lesson} />
          <LessonQuestions lesson={lesson} />
          <InteractiveLearning activity={activity} />
        </div>

        <div id="part-check" role="tabpanel" aria-labelledby="tab-check" hidden={tab !== 'check'} className="space-y-4">
          <Link to={`/lessons/${lessonId}/quiz`} className="primary-button min-h-12 w-full"><ClipboardCheck size={18} className="mr-2" />Làm bài kiểm tra nhanh</Link>
          <LessonSelfAssessment lessonId={Number(lessonId)} objectives={reading.points} />
        </div>

          {SHOW_MATERIALS && (
          <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-5">
            <h3 className="font-bold text-emerald-950">Tài liệu của bài</h3>
            {lessonFiles.length ? (
              <ul className="mt-3 space-y-2">
                {lessonFiles.map((file) => (
                  <li key={file.id} className="rounded-md border border-emerald-200 bg-white p-3">
                    <p className="text-sm font-semibold text-slate-900">
                      <span className={`mr-1.5 rounded px-1.5 py-0.5 text-[10px] font-black ${file.kind === 'PDF' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-900'}`}>{file.kind}</span>
                      {file.title}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <a href={file.viewUrl} target="_blank" rel="noreferrer" className="primary-button flex-1 justify-center !py-1.5 text-sm">Xem ↗</a>
                      <a href={file.downloadUrl} className="secondary-button flex-1 justify-center !py-1.5 text-sm">Tải về</a>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm leading-6 text-emerald-900">Bài này chưa có bài giảng riêng.</p>
            )}
            <Link to={`/materials?grade=${lesson?.grade_level || 11}`} className="mt-3 inline-block text-sm font-semibold text-emerald-800 hover:underline">Mở thư viện tài liệu →</Link>
          </section>
          )}
      </div>
    </div>
  )
}
