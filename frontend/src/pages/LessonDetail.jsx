import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import { CAREER_LESSONS } from '../data/careerGames'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Bot, BriefcaseBusiness, ClipboardCheck, Cuboid, FlaskConical, Gamepad2 } from 'lucide-react'
import { SHOW_CAREERS, SHOW_MATERIALS } from '../data/features'
import { materialsForLesson } from '../data/lessonMaterials'
import { learningAPI, lessonsAPI } from '../services/api'
import { useAuthStore } from '../store'
import { getSampleLesson } from '../data/courseCatalog'
import { loadDeepLesson } from '../data/deepLessons'
import { LESSON_DIAGRAMS } from '../data/lessonDiagrams'
import { allThptQuestions } from '../data/thptQuestionBank'
import { readEvents, recordLocalLearningEvent } from '../utils/learningEvents'
import { useLearningSession } from '../hooks/useLearningSession'
import { canActAsTeacher } from '../utils/roles'
import { buildLessonActivity } from '../utils/lessonActivity'
import { lessonReading } from '../utils/lessonReading'
import { FINISH_SCORE } from '../utils/journey'
import LessonActivities from '../components/LessonActivities'
import LessonSelfAssessment from '../components/assessment/LessonSelfAssessment'
import { DeepNotes, DrawingTasks, LessonQuestions } from '../components/DeepLesson'
import { hasModel } from '../data/modelLessons'
import { labsForLesson } from '../data/vrLabs'

const LessonFigure = lazy(() => import('../components/LessonFigure'))
// Lessons with a dedicated model keep the steps written for them; everywhere else the chapter-wide steps gave way
// to the diagram of the lesson itself
const OWN_STEPS = ['11-12', '11-17', '11-18', '11-19', '11-21', '12-21', '12-23']

const TABS = [['learn', 'Học'], ['practice', 'Luyện'], ['check', 'Tự kiểm tra']]

export default function LessonDetail() {
  const { lessonId } = useParams()
  const [params, setParams] = useSearchParams()
  const user = useAuthStore((state) => state.user)
  const [lesson, setLesson] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [best, setBest] = useState(null)
  const [deep, setDeep] = useState(null)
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

  useEffect(() => {
    let active = true
    setDeep(null)
    loadDeepLesson(lesson).then((notes) => active && setDeep(notes)).catch(() => {})
    return () => { active = false }
  }, [lesson])

  // The best quick test decides whether the lesson is finished
  useEffect(() => {
    if (!user?.id) return undefined
    let active = true
    const here = readEvents().filter((event) => String(event.user_id) === String(user.id) && event.event_type === 'quiz_submitted' && Number(event.lesson_id) === Number(lessonId)).map((event) => Number(event.score || 0))
    setBest(here.length ? Math.max(...here) : null)
    learningAPI.getDashboard(user.id).then(({ data }) => {
      const row = data?.lesson_progress?.find((item) => item.lesson_id === Number(lessonId))
      if (active && row?.quiz_attempt_count > 0) setBest((value) => Math.max(value ?? 0, row.best_quiz_score))
    }).catch(() => {})
    return () => { active = false }
  }, [user?.id, lessonId])

  const activity = useMemo(() => {
    const number = Number(/^Bài\s+(\d+)/.exec(lesson?.title || '')?.[1])
    return buildLessonActivity({
      deep,
      model: LESSON_DIAGRAMS[`${lesson?.grade_level}-${number}`],
      questions: allThptQuestions().filter((item) => item.grade === Number(lesson?.grade_level) && item.lesson === number),
      keyPoints: lesson?.key_points || [],
    })
  }, [deep, lesson])

  if (isLoading) return <div className="page-container text-center text-slate-600">Đang tải...</div>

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

          <DeepNotes deep={deep} />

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
          {best !== null && best >= FINISH_SCORE
            ? <p className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-center font-bold text-emerald-900">✓ Đã hoàn thành bài · {Math.round(best)}%</p>
            : <Link to={`/lessons/${lessonId}/quiz`} className="primary-button min-h-12 w-full">{best === null ? 'Kiểm tra nhanh để hoàn thành bài' : `Lần trước đạt ${Math.round(best)}%. Làm lại để hoàn thành`}</Link>}
        </div>

        <div id="part-practice" role="tabpanel" aria-labelledby="tab-practice" hidden={tab !== 'practice'} className="space-y-4">
          <DrawingTasks lesson={lesson} />
          <LessonActivities key={`${lessonId}-${Boolean(deep)}`} activity={activity} />
          <LessonQuestions lesson={lesson} />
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
