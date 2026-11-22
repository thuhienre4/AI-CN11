import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ChapterTest from '../components/game/ChapterTest'
import MatchRound from '../components/game/MatchRound'
import SequenceRound from '../components/game/SequenceRound'
import { ROUND_POINTS, getChapterGame, starsFor } from '../data/chapterGames'
import { gblAPI } from '../services/api'

const ROUND_LABELS = { sequence: 'Sắp xếp quy trình', match: 'Ghép nối' }

function Stars({ count }) {
  return (
    <span aria-label={`${count} trên 3 sao`} className="text-2xl tracking-widest">
      {[0, 1, 2].map((index) => <span key={index} className={index < count ? 'text-amber-400' : 'text-slate-300'}>★</span>)}
    </span>
  )
}

function Step({ number, title, state, children }) {
  const tone = state === 'done' ? 'border-emerald-300 bg-emerald-50' : state === 'current' ? 'border-blue-400 bg-blue-50' : 'border-slate-200 bg-white'
  return (
    <li className={`rounded-xl border p-4 ${tone}`}>
      <p className="text-xs font-black uppercase tracking-wide text-slate-500">Bước {number}{state === 'done' ? ' · Xong' : ''}</p>
      <p className="mt-1 font-bold text-slate-900">{title}</p>
      <div className="mt-2 text-sm text-slate-700">{children}</div>
    </li>
  )
}

export default function ChapterGame() {
  const { courseId } = useParams()
  const game = getChapterGame(courseId)
  const [status, setStatus] = useState(undefined) // undefined: loading, null: no server (practice only)
  const [view, setView] = useState('overview')
  const [roundIndex, setRoundIndex] = useState(0)
  const [scores, setScores] = useState([])
  const [lastResult, setLastResult] = useState(null)
  const startedAt = useRef(0)

  const loadStatus = useCallback(() => {
    gblAPI.status(courseId).then(({ data }) => setStatus(data)).catch(() => setStatus(null))
  }, [courseId])
  useEffect(() => { loadStatus() }, [loadStatus])

  if (!game) return <main className="page-container"><p>Không tìm thấy chương học.</p></main>

  const isStudent = status?.role === 'student'
  const canPlay = status === null || status?.role === 'staff' || status?.can_play
  const maxScore = game.rounds.length * ROUND_POINTS

  const startGame = () => {
    setScores([])
    setRoundIndex(0)
    startedAt.current = Date.now()
    setView('game')
  }

  const finishRound = async (score) => {
    const next = [...scores, score]
    setScores(next)
    if (next.length < game.rounds.length) {
      setRoundIndex(next.length)
      return
    }
    const total = next.reduce((sum, value) => sum + value, 0)
    const result = { total, percent: Math.round((100 * total) / maxScore), recorded: false }
    if (isStudent) {
      try {
        await gblAPI.recordGame(courseId, {
          score: total,
          max_score: maxScore,
          duration_seconds: Math.round((Date.now() - startedAt.current) / 1000),
          rounds: game.rounds.map((round, index) => ({ type: round.type, lesson: round.lesson, score: next[index] })),
        })
        result.recorded = true
      } catch {
        result.recorded = false
      }
    }
    setLastResult(result)
    setView('result')
    loadStatus()
  }

  const afterTest = () => {
    setView('overview')
    loadStatus()
  }

  const round = game.rounds[roundIndex]

  return (
    <main className="page-container max-w-6xl">
      <header className="mb-6 rounded-3xl bp-sheet-dark p-6 text-white">
        <p className="text-sm text-teal-300">Học qua trò chơi · Khối {game.gradeLevel}</p>
        <h1 className="mt-2 text-3xl font-bold">{game.title}</h1>
        <p className="mt-3 max-w-3xl text-slate-200">
          {game.rounds.length} vòng chơi bám theo mô hình 3D của các bài trong chương: sắp xếp quy trình và ghép bộ phận với chức năng.
          Mỗi vòng có giải thích để em tự sửa sai.
        </p>
        <Link to={`/courses/${game.courseId}`} className="mt-4 inline-block text-sm text-teal-200 underline">← Về chương học</Link>
      </header>

      {view === 'overview' && (
        <section aria-busy={status === undefined}>
          {status === null && (
            <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              Chưa kết nối máy chủ: em vẫn chơi được để ôn tập, nhưng kết quả và bài kiểm tra không được ghi nhận.
            </p>
          )}
          {status?.role === 'staff' && (
            <p className="mb-4 rounded-lg bg-sky-50 p-3 text-sm text-sky-900">
              Chế độ xem trước cho giáo viên: chơi thử không ghi kết quả. Thiết lập nhóm thực nghiệm, đối chứng và xem số liệu ở trang Lớp học.
            </p>
          )}
          {isStudent && (
            <>
              {status.group !== 'open' && (
                <p className="mb-4 text-sm text-slate-600">
                  Lớp em đang tham gia thử nghiệm của chương này, nhóm <strong>{status.group_label}</strong>.
                  {status.group === 'control' && ' Nhóm đối chứng học như bình thường, không chơi trò chơi, và làm hai bài kiểm tra.'}
                </p>
              )}
              <ol className="grid gap-4 md:grid-cols-3">
                <Step number={1} title="Kiểm tra đầu vào" state={status.pre ? 'done' : 'current'}>
                  {status.pre ? `Em đạt ${status.pre.score}/100 (${status.pre.correct}/${status.pre.total} câu).` : `${status.question_count} câu trắc nghiệm, khoảng 5 phút.`}
                  {status.next_test === 'pre' && (
                    <button type="button" className="primary-button mt-3 w-full" onClick={() => setView('pre')}>Làm bài đầu vào</button>
                  )}
                </Step>
                <Step number={2} title={status.group === 'control' ? 'Học bài trên lớp' : 'Chơi trò chơi của chương'}
                  state={status.group === 'control' ? (status.pre ? 'done' : 'todo') : status.sessions ? 'done' : status.can_play ? 'current' : 'todo'}>
                  {status.group === 'control'
                    ? 'Học các bài của chương theo hướng dẫn của giáo viên.'
                    : status.sessions
                      ? `Đã chơi ${status.sessions} lượt, cao nhất ${status.best_game_percent}%. Em có thể chơi lại để ôn.`
                      : 'Mở sau khi làm bài đầu vào.'}
                  {status.can_play && (
                    <button type="button" className="primary-button mt-3 w-full" onClick={startGame}>{status.sessions ? 'Chơi lại' : 'Bắt đầu chơi'}</button>
                  )}
                </Step>
                <Step number={3} title="Kiểm tra sau" state={status.post ? 'done' : status.next_test === 'post' ? 'current' : 'todo'}>
                  {status.post
                    ? `Em đạt ${status.post.score}/100: ${status.post.score >= status.pre.score ? 'tăng' : 'giảm'} ${Math.abs(Math.round((status.post.score - status.pre.score) * 10) / 10)} điểm so với đầu vào.`
                    : status.group === 'control' ? 'Làm sau khi học xong chương.' : 'Mở sau khi em chơi xong ít nhất một lượt.'}
                  {status.next_test === 'post' && (
                    <button type="button" className="primary-button mt-3 w-full" onClick={() => setView('post')}>Làm bài kiểm tra sau</button>
                  )}
                </Step>
              </ol>
            </>
          )}
          {(status === null || status?.role === 'staff') && (
            <button type="button" className="primary-button" onClick={startGame}>Chơi thử</button>
          )}
          <h2 className="mb-2 mt-8 text-sm font-black uppercase tracking-wide text-slate-500">Các vòng chơi</h2>
          <ul className="grid gap-3 md:grid-cols-3">
            {game.rounds.map((item, index) => (
              <li key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-black uppercase tracking-wide text-blue-700">Vòng {index + 1} · {ROUND_LABELS[item.type]}</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{item.lesson}</p>
                <p className="mt-1 text-xs text-slate-500">{item.items.length} mục</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(view === 'pre' || view === 'post') && (
        <section>
          <h2 className="mb-3 text-xl font-bold text-slate-950">{view === 'pre' ? 'Kiểm tra đầu vào' : 'Kiểm tra sau'}</h2>
          <ChapterTest courseId={game.courseId} phase={view} onDone={afterTest} />
          <button type="button" className="mt-3 text-sm underline" onClick={() => setView('overview')}>Quay lại</button>
        </section>
      )}

      {view === 'game' && canPlay && round && (
        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-wide text-blue-700">
                Vòng {roundIndex + 1}/{game.rounds.length} · {ROUND_LABELS[round.type]}
              </p>
              <h2 className="text-lg font-bold text-slate-950">{round.lesson}</h2>
            </div>
            <div className="flex items-center gap-2" aria-label="Tiến độ các vòng">
              {game.rounds.map((item, index) => (
                <span key={item.id} className={`h-2.5 w-10 rounded-full ${index < scores.length ? 'bg-emerald-500' : index === roundIndex ? 'bg-blue-500' : 'bg-slate-200'}`} />
              ))}
              <span className="ml-2 text-sm font-bold tabular-nums text-slate-700">{scores.reduce((sum, value) => sum + value, 0)} điểm</span>
            </div>
          </div>
          {round.type === 'sequence'
            ? <SequenceRound key={round.id} round={round} onDone={finishRound} />
            : <MatchRound key={round.id} round={round} onDone={finishRound} />}
        </section>
      )}

      {view === 'result' && lastResult && (
        <section className="rounded-2xl border border-emerald-200 bg-white p-6 text-center">
          <Stars count={starsFor(lastResult.percent)} />
          <h2 className="mt-2 text-2xl font-bold text-slate-950">{lastResult.total}/{maxScore} điểm · {lastResult.percent}%</h2>
          <ul className="mx-auto mt-3 max-w-md text-left text-sm text-slate-700">
            {game.rounds.map((item, index) => (
              <li key={item.id} className="flex justify-between border-b border-slate-100 py-1">
                <span>Vòng {index + 1}: {item.lesson}</span><span className="font-bold tabular-nums">{scores[index]}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-slate-600">
            {isStudent ? (lastResult.recorded ? 'Kết quả đã được ghi nhận.' : 'Chưa ghi nhận được kết quả trên máy chủ.') : 'Chế độ chơi thử: kết quả không được ghi nhận.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button type="button" className="secondary-button" onClick={startGame}>Chơi lại</button>
            <button type="button" className="primary-button" onClick={() => setView(isStudent && status?.next_test === 'post' ? 'post' : 'overview')}>
              {isStudent && status?.next_test === 'post' ? 'Làm bài kiểm tra sau' : 'Về tổng quan'}
            </button>
          </div>
        </section>
      )}
    </main>
  )
}
