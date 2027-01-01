import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Bot, Cog, Lightbulb, UsersRound } from 'lucide-react'
import { isJudgeUser } from '../components/DemoNotice'
import { VR_LABS } from '../data/vrLabs'
import { useAuthStore } from '../store'
import { canActAsTeacher } from '../utils/roles'

const QUESTION = 'Which stroke of a four-stroke engine produces work, and why?'
const QUESTION_VI = 'Kì nào của động cơ 4 kì sinh công, vì sao?'

const TOUR = [
  {
    id: 'lamp', icon: Lightbulb, time: '2 min', role: 'student', title: 'Wire a staircase lamp safely', to: '/vr-lab/den-cau-thang',
    steps: [
      ['Before anything else, click a terminal in the 3D room. The lab stops you and says why.', null],
      ['Tick the gloves, the boots and “remove metal”, then press', 'Đã mặc xong'],
      ['Switch the breaker off', 'Gạt aptomat xuống OFF'],
      ['Check that the wire is dead', 'Chạm bút thử điện vào cực ra của aptomat'],
      ['Now wiring is allowed: two switches, one lamp, five wires. Go on, or move to step 2.', null],
    ],
    notice: 'The order of the steps is the lesson: no wiring before the power is off and tested.',
  },
  {
    id: 'ai', icon: Bot, time: '1 min', role: 'student', title: 'Ask the AI tutor one question', to: '/lessons/110602/chat',
    steps: [
      ['The question is already in the box. Send it', 'Gửi'],
      ['Now demand the final answer. It still gives a hint, not the solution.', null],
    ],
    notice: 'The tutor starts with a hint and a question back. A full solution comes only after the student has tried.',
  },
  {
    id: 'engine', icon: Cog, time: '1 min', role: 'student', title: 'Run a four-stroke engine', to: '/vr-lab/dong-co',
    steps: [
      ['Intake stroke: piston down', '↓ Đi xuống'],
      ['Intake valve open, exhaust valve closed', 'Mở / Đóng'],
      ['Run it', 'Cho chạy'],
      ['Try a wrong setting too: the engine refuses and names the part to check.', null],
    ],
    notice: 'Students set each stroke themselves instead of watching an animation.',
  },
  {
    id: 'teacher', icon: UsersRound, time: '1 min', role: 'teacher', title: 'Switch to the teacher', to: '/classroom',
    steps: [
      ['Open the class report', 'Báo cáo lớp'],
      ['Three students are made up: one ahead, one to review, one who stopped. What you did as a student is there too.', null],
      ['Then open the AI workspace: lesson plans, tests and rubrics as drafts', 'Không gian AI'],
    ],
    notice: 'The teacher sees who needs help. AI drafts are never sent to students without the teacher.',
  },
]
const WORDS = [
  ['Trang chủ', 'Home'], ['Phòng lab', 'Labs'], ['Không gian AI', 'AI workspace'], ['Luyện tập', 'Practice'], ['Lớp học', 'Classroom'], ['Phòng quiz', 'Live quiz'],
  ['Tiến độ', 'Progress'], ['Về bài học', 'Back to the lesson'], ['Hướng dẫn / Kiểm tra', 'Guided / Test mode'], ['Làm lại', 'Start again'], ['THCS / THPT', 'Grades 6–9 / 10–12'], ['Đăng xuất', 'Sign out'],
]
// Written out so that this public page does not load the whole catalogue; thptQuestionBank.test.js checks them
const FACTS = [
  ['149', 'lessons, grades 6–12'], [VR_LABS.filter((lab) => lab.to).length, 'labs'], ['938', 'quick-test questions'],
]

/** English page for the judges of a competition: how to get in, what to open in five minutes, what the buttons say. */
export default function Judges() {
  const navigate = useNavigate()
  const { user, isAuthenticated, isLoading, login, startDemo } = useAuthStore()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const role = !isAuthenticated ? null : canActAsTeacher(user) ? 'teacher' : 'student'

  // With the jury's password: the lasting account. Without: a fresh visitor account.
  const enter = async (wanted, to) => {
    setError('')
    if (role === wanted && (!password || isJudgeUser(user))) { navigate(to); return }
    const code = password.trim()
    const result = code ? await login(`judge-${wanted}`, code, wanted) : await startDemo(wanted)
    if (result.success) navigate(to)
    else {
      setError(code ? 'That password was not accepted. Check it, or clear the box to continue as a visitor.' : 'Could not open a visitor account just now. Please try again in a few minutes.')
      document.getElementById('enter')?.scrollIntoView({ block: 'center' })
    }
  }
  const open = (stop) => enter(stop.role, stop.id === 'ai' ? `${stop.to}?hoi=${encodeURIComponent(password || isJudgeUser(user) ? QUESTION : QUESTION_VI)}` : stop.to)

  return (
    <main lang="en" className="page-container max-w-5xl">
      <h1 className="text-3xl font-bold text-slate-950 sm:text-4xl">See EngineLab AI in five minutes</h1>
      <p className="mt-3 max-w-3xl text-lg leading-8 text-slate-700">
        EngineLab AI helps Vietnamese students in grades 6 to 12 learn the school subject Technology: engines, electricity, drawing, farming and food. They practise in labs, ask an AI tutor that gives hints first, and the teacher sees who needs help.
      </p>
      <p className="mt-2 max-w-3xl leading-7 text-slate-600">The site is in Vietnamese. Below, each button you need is shown as it appears on screen. In Chrome you can also right-click and choose “Translate to English”.</p>

      <section id="enter" aria-labelledby="enter-title" className="mt-6 scroll-mt-24 rounded-xl border border-blue-200 bg-blue-50 p-5">
        <h2 id="enter-title" className="text-xl font-bold text-slate-950">Judge password</h2>
        <p className="mt-1 leading-7 text-slate-700">It was sent with our entry. These accounts do not expire and allow 100 AI requests a day. No password? Leave the box empty: you get a visitor account for two hours with 5 AI requests.</p>
        <form className="mt-3 flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); open(TOUR[0]) }}>
          <label className="min-w-0 flex-1 text-sm font-semibold text-slate-800 sm:max-w-xs">Password
            <input type="password" autoComplete="off" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 block min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-base text-slate-950" />
          </label>
          <button type="submit" disabled={isLoading} className="primary-button min-h-11">Start the tour</button>
        </form>
        {error && <p role="alert" className="mt-3 font-semibold text-red-800">{error}</p>}
      </section>

      <ol className="mt-8 grid gap-4 md:grid-cols-2">
        {TOUR.map((stop, index) => {
          const Icon = stop.icon
          return (
            <li key={stop.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="flex items-start gap-3 text-xl font-bold text-slate-950"><Icon size={26} className="mt-0.5 shrink-0 text-orange-600" aria-hidden="true" /><span>{index + 1}. {stop.title}</span></h2>
              <p className="mt-1 text-sm font-semibold text-slate-600">{stop.time}, as a {stop.role}</p>
              <ul className="mt-3 flex-1 list-disc space-y-2 pl-5 leading-6 text-slate-700">
                {stop.steps.map(([text, button]) => <li key={text}>{text}{button && <> <span lang="vi" className="whitespace-nowrap rounded border border-slate-400 bg-slate-50 px-1.5 py-0.5 text-sm font-semibold text-slate-900 max-sm:whitespace-normal">{button}</span></>}</li>)}
              </ul>
              <p className="mt-3 leading-6 text-slate-900"><strong>Notice:</strong> {stop.notice}</p>
              <button type="button" disabled={isLoading} onClick={() => open(stop)} className="primary-button mt-4 inline-flex items-center justify-center gap-2">Open step {index + 1} <ArrowRight size={18} aria-hidden="true" /></button>
            </li>
          )
        })}
      </ol>
      <p className="mt-3 text-sm text-slate-600">To come back here, use “5-minute tour” at the top or “English tour” at the bottom of any page.</p>

      <section className="mt-10 grid gap-8 lg:grid-cols-2">
        <video controls preload="none" poster={`${import.meta.env.BASE_URL}video/enginelab-tour-en.webp`} className="h-auto w-full self-start rounded-xl border border-slate-200 bg-slate-900" width="1280" height="720" aria-label="EngineLab AI in one minute, with English voice and subtitles">
          <source src={`${import.meta.env.BASE_URL}video/enginelab-tour-en.mp4`} type="video/mp4" />
        </video>
        <div>
          <h2 className="text-2xl font-bold text-slate-950">What the buttons say</h2>
          <dl className="mt-3 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">{WORDS.map(([vi, en]) => <div key={vi} className="flex justify-between gap-3 border-b border-slate-200 py-2"><dt lang="vi" className="font-semibold text-slate-950">{vi}</dt><dd className="text-right text-slate-700">{en}</dd></div>)}</dl>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold text-slate-950">What is inside, and what is not proven yet</h2>
        <dl className="mt-3 flex flex-wrap gap-x-10 gap-y-3">{FACTS.map(([value, name]) => <div key={name}><dd className="text-3xl font-bold text-blue-800">{value}</dd><dt className="text-slate-700">{name}</dt></div>)}</dl>
        <ul className="mt-4 list-disc space-y-1 pl-5 leading-7 text-slate-700">
          <li>The AI is Google Gemini, with our own rules for hints, safety and daily limits. It can be wrong, and the pages say so.</li>
          <li>Lessons follow the order of a Vietnamese textbook series. We wrote them with AI help, and independent teachers have not yet reviewed all of them.</li>
          <li>We have not run a controlled study of learning results.</li>
        </ul>
        <p className="mt-3"><Link to="/ghi-cong#english" className="font-semibold text-blue-800 underline">Credits: AI model, 3D, pictures, textbook</Link></p>
      </section>
    </main>
  )
}
