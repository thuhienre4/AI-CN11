import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'
import { learningAPI } from '../services/api'
import { useAuthStore } from '../store'
import ChapterMap from '../components/ChapterMap'
import { startingGrade } from '../utils/gradeChoice'
import JourneyPanel from '../components/JourneyPanel'
import { getSampleLesson } from '../data/courseCatalog'
import { buildLocalLearningDashboard } from '../utils/learningProgress'

const formatDuration = (seconds = 0) => {
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} phút`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} giờ ${rest} phút` : `${hours} giờ`
}

const statusLabel = {
  not_started: 'Chưa học',
  in_progress: 'Đang học',
  completed: 'Hoàn thành',
  needs_review: 'Cần ôn lại',
}

const statusClass = {
  not_started: 'bg-slate-100 text-slate-600',
  in_progress: 'bg-blue-50 text-blue-700',
  completed: 'bg-emerald-50 text-emerald-700',
  needs_review: 'bg-amber-50 text-amber-700',
}

const EVENT_NAMES = {
  lesson_viewed: 'Mở bài', lesson_session: 'Học bài', lesson_completed: 'Hoàn thành bài', simulation_opened: 'Mở mô hình 3D', simulation_completed: 'Làm phòng lab, mô phỏng',
  assistant_question: 'Hỏi AI', quiz_submitted: 'Làm kiểm tra', game_played: 'Chơi trò chơi',
}
const lessonTitle = (id, lesson) => lesson?.title || getSampleLesson(id)?.title || `Bài ${id}`

export default function PersonalProgress() {
  const user = useAuthStore((state) => state.user)
  const [dashboard, setDashboard] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [source, setSource] = useState('backend')

  useEffect(() => {
    loadDashboard()
  }, [user?.id])

  useEffect(() => {
    const refreshFromRealtime = (event) => {
      if (!user?.id || String(event.detail?.user_id) !== String(user.id)) return
      loadDashboard({ quiet: true })
    }
    window.addEventListener('enginelab:learning-update', refreshFromRealtime)
    return () => window.removeEventListener('enginelab:learning-update', refreshFromRealtime)
  }, [user?.id])

  const loadDashboard = async ({ quiet = false } = {}) => {
    if (!user?.id) return

    if (!quiet) setIsLoading(true)
    const localDashboard = buildLocalLearningDashboard(user.id, user.student_class)
    try {
      const response = await learningAPI.getDashboard(user.id)
      const backendDashboard = response.data
      const getActivityScore = (data) => {
        const rows = data?.lesson_progress || []
        return (
          (data?.recent_events?.length || 0) * 3 +
          (data?.completed_lessons || 0) * 20 +
          rows.reduce((sum, item) => sum + (item.progress_percent || 0), 0)
        )
      }

      if (getActivityScore(localDashboard) > getActivityScore(backendDashboard)) {
        setDashboard(localDashboard)
        setSource('local-newer')
      } else {
        setDashboard(backendDashboard)
        setSource('backend')
      }
    } catch {
      setDashboard(localDashboard)
      setSource('local')
    } finally {
      setIsLoading(false)
    }
  }

  const activeLessons = useMemo(() => {
    if (!dashboard?.lesson_progress) return []
    return [...dashboard.lesson_progress]
      .filter((item) => item.progress_percent > 0 || item.status !== 'not_started')
      .sort((a, b) => {
        const aTime = new Date(a.last_accessed_at || 0).getTime()
        const bTime = new Date(b.last_accessed_at || 0).getTime()
        return bTime - aTime
      })
  }, [dashboard])

  const evidenceStats = useMemo(() => {
    const rows = dashboard?.lesson_progress || []
    const quizAttempts = rows.reduce((total, item) => total + (item.quiz_attempt_count || 0), 0)
    const simulationViews = rows.reduce((total, item) => total + (item.simulation_count || 0), 0)
    const assistantQuestions =
      dashboard?.assistant_questions || rows.reduce((total, item) => total + (item.assistant_question_count || 0), 0)
    return { quizAttempts, simulationViews, assistantQuestions }
  }, [dashboard])
  const smartAnalytics = useMemo(() => {
    const localDashboard = user?.id ? buildLocalLearningDashboard(user.id, user.student_class) : null
    return {
      mastery_score: dashboard?.mastery_score ?? localDashboard?.mastery_score ?? 0,
      engagement_score: dashboard?.engagement_score ?? localDashboard?.engagement_score ?? 0,
      learning_path: dashboard?.learning_path ?? localDashboard?.learning_path ?? [],
      weak_alerts: (dashboard?.weak_alerts ?? localDashboard?.weak_alerts ?? []).map((item) => ({
        ...item,
        lesson: item.lesson || { title: item.title },
        analytics: item.analytics || { risk_reasons: [item.reason] },
      })),
      score_note:
        dashboard?.score_note ||
        'Điểm do quy tắc tạm thời tạo ra, chưa được hiệu chuẩn bằng dữ liệu thực; không dùng để chẩn đoán năng lực hoặc kết luận nguy cơ.',
    }
  }, [dashboard, user?.id])

  if (isLoading) {
    return <div className="page-container text-center text-slate-600">Đang tải tiến độ cá nhân...</div>
  }

  return (
    <div className="nova-content-page nova-profile-page page-container space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-950 sm:text-3xl">Tiến độ của em</h1>
        <button type="button" onClick={() => loadDashboard()} aria-label="Cập nhật dữ liệu" title="Cập nhật dữ liệu" className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"><RefreshCw size={18} /></button>
      </div>
      {source !== 'backend' && <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{source === 'local' ? 'Mất kết nối máy chủ: đang hiện dữ liệu trên máy này.' : 'Còn hoạt động chưa gửi lên máy chủ: đang hiện dữ liệu trên máy này.'}</p>}

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ['Bài hoàn thành', `${dashboard?.completed_lessons || 0}/${dashboard?.total_lessons || 0}`, 'text-emerald-700'],
          ['Đang học', dashboard?.in_progress_lessons || 0, 'text-slate-950'],
          ['Điểm kiểm tra', evidenceStats.quizAttempts ? `${dashboard?.average_quiz_score || 0}%` : '—', 'text-amber-700'],
          ['Thời gian học', formatDuration(dashboard?.total_time_spent_seconds || 0), 'text-blue-700'],
        ].map(([name, value, colour]) => <div key={name} className="panel p-4"><dt className="text-sm text-slate-600">{name}</dt><dd className={`mt-1 text-2xl font-bold ${colour}`}>{value}</dd></div>)}
      </dl>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 [&>*]:min-w-0">
        <JourneyPanel userId={user?.id} showLeaderboard={user?.role === 'student'} />
        <section className="panel self-start p-6">
          <h2 className="text-xl font-bold text-slate-950">Học tiếp</h2>
          <ul className="mt-3 divide-y divide-slate-100">
            {smartAnalytics.learning_path.map((item) => <li key={`${item.type}-${item.lesson_id}`}><Link to={item.to} className="flex min-h-12 items-center justify-between gap-3 py-2 font-semibold text-slate-900 hover:text-blue-800">{lessonTitle(item.lesson_id, { title: item.title })}<span aria-hidden="true">→</span></Link></li>)}
          </ul>
          {!smartAnalytics.learning_path.length && <Link to="/" className="primary-button mt-3">Chọn bài để học</Link>}
          {smartAnalytics.weak_alerts.length > 0 && (
            <>
              <h3 className="mt-4 font-bold text-amber-900">Nên ôn lại</h3>
              <ul className="mt-1 divide-y divide-slate-100">{smartAnalytics.weak_alerts.map((item) => <li key={item.lesson_id}><Link to={`/lessons/${item.lesson_id}`} className="flex min-h-12 items-center justify-between gap-3 py-2 font-semibold text-slate-900 hover:text-blue-800">{lessonTitle(item.lesson_id, item.lesson)}<span aria-hidden="true">→</span></Link></li>)}</ul>
            </>
          )}
        </section>
      </div>

      <ChapterMap lessonProgress={dashboard?.lesson_progress || []} defaultGrade={startingGrade(user)} />

      <details className="fold">
        <summary>Bài đã học ({activeLessons.length})</summary>
        <div>
          {!activeLessons.length && <p className="text-sm text-slate-600">Chưa có bài nào.</p>}
          <ul className="divide-y divide-slate-100">
            {activeLessons.map((item) => (
              <li key={item.lesson_id}>
                <Link to={`/lessons/${item.lesson_id}`} className="block py-3 hover:text-blue-800">
                  <span className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{lessonTitle(item.lesson_id, item.lesson)}</span><span className={`rounded-md px-2 py-1 text-xs font-semibold ${statusClass[item.status] || statusClass.not_started}`}>{statusLabel[item.status] || item.status}</span></span>
                  <span className="mt-2 flex items-center gap-3 text-xs text-slate-600"><span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200"><span className="block h-full bg-blue-600" style={{ width: `${item.progress_percent || 0}%` }} /></span>{Math.round(item.progress_percent || 0)}%{item.quiz_attempt_count > 0 && ` · kiểm tra ${Math.round(item.best_quiz_score || 0)}%`}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </details>

      <details className="fold">
        <summary>Số liệu chi tiết</summary>
        <div className="space-y-4 text-sm text-slate-700">
          <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {[
              ['Tiến độ trung bình', `${dashboard?.average_progress || 0}%`], ['Lượt làm kiểm tra', evidenceStats.quizAttempts], ['Lượt mở mô phỏng', evidenceStats.simulationViews],
              ['Câu hỏi AI', evidenceStats.assistantQuestions], ['Mức nắm bài (tham khảo)', `${smartAnalytics.mastery_score}%`], ['Mức tham gia (tham khảo)', `${smartAnalytics.engagement_score}%`],
            ].map(([name, value]) => <div key={name} className="flex justify-between border-b border-slate-100 py-1"><dt>{name}</dt><dd className="font-bold text-slate-950">{value}</dd></div>)}
          </dl>
          <p className="text-xs leading-5 text-slate-600">{smartAnalytics.score_note}</p>
          {dashboard?.recent_events?.length > 0 && (
            <div><h3 className="font-bold text-slate-950">Gần đây</h3><ul className="mt-1 space-y-1">{dashboard.recent_events.map((event) => <li key={event.id}>{EVENT_NAMES[event.event_type] || 'Hoạt động khác'}{event.lesson_id ? ` · ${lessonTitle(event.lesson_id)}` : ''}</li>)}</ul></div>
          )}
        </div>
      </details>
    </div>
  )
}
