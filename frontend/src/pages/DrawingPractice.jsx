import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DrawingSheet, FloorPlan, IsometricPicture, ObliquePicture, ThreadAnswer } from '../components/drawing/DrawingFigures'
import { CALCULATIONS, DRAWING_OBJECTS, PAPER_TASKS, SECTION_TASKS, findDrawingObject, parseNumber, readingChoices } from '../data/drawingPractice'
import { useAuthStore } from '../store'
import { breakViews, compareDrawing, fullSection, segmentsBetween, threeViews } from '../utils/drawingGeometry'
import { PAPER_STYLES, printPaper } from '../utils/drawingPaper'

const TABS = [
  { id: 'draw', label: 'Vẽ ba hình chiếu', lessons: 'Bài 9', intro: 'Nhìn vật thể, kẻ đủ cạnh thấy và cạnh khuất trên ba hình chiếu theo phương pháp chiếu góc thứ nhất.' },
  { id: 'fix', label: 'Sửa bản vẽ sai', lessons: 'Bài 8, 9', intro: 'Mỗi bản vẽ có ba lỗi: thiếu một đường, sai loại nét một đường và thừa một nét. Tìm và sửa lại cho đúng.' },
  { id: 'section', label: 'Vẽ hình cắt', lessons: 'Bài 10', intro: 'Mặt phẳng cắt song song với mặt trước và đi giữa chiều rộng. Kẻ cạnh thấy sau khi cắt, rồi gạch phần vật liệu bị cắt. Hình cắt ở đây không vẽ nét khuất.' },
  { id: 'read', label: 'Đọc bản vẽ', lessons: 'Bài 9, 11', intro: 'Từ ba hình chiếu, chọn đúng vật thể. Cả bốn hình đều nhìn từ phía trước, bên trái và phía trên.' },
  { id: 'calc', label: 'Tính toán bản vẽ', lessons: 'Bài 8 – 16', intro: 'Bài tính nhanh với số liệu đổi mới liên tục.' },
  { id: 'paper', label: 'Bài vẽ trên giấy', lessons: 'Bài 8 – 16', intro: 'Bài tập vẽ tay và vẽ máy có các bước làm, tiêu chí chấm 10 điểm. In giấy A4 có sẵn khung để vẽ.' },
]

const loadDone = (key) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function useDone() {
  const userId = useAuthStore((state) => state.user?.id)
  const key = `enginelab-drawing-practice-${userId || 'guest'}`
  const [done, setDone] = useState(() => loadDone(key))
  const save = (next) => {
    setDone(next)
    try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* the page still works without storage */ }
  }
  return {
    has: (id) => done.includes(id),
    add: (id) => { if (!done.includes(id)) save([...done, id]) },
    toggle: (id) => save(done.includes(id) ? done.filter((item) => item !== id) : [...done, id]),
  }
}

const chip = (active) => `rounded-md border px-3 py-2 text-sm font-semibold ${active ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`

function TaskPicker({ items, value, onChange, done, prefix }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Chọn bài">
      {items.map((item, index) => (
        <button key={item.id} type="button" aria-pressed={value === index} onClick={() => onChange(index)} className={chip(value === index)}>
          {index + 1}. {item.name}{done.has(`${prefix}:${item.id}`) && <span aria-label="đã làm đúng"> ✓</span>}
        </button>
      ))}
    </div>
  )
}

const dimensions = ({ size: [length, width, height] }) => `Dài ${length * 10}, rộng ${width * 10}, cao ${height * 10} (mm); mỗi ô lưới là 10 mm.`

function ObjectCard({ item }) {
  const [turned, setTurned] = useState(false)
  return (
    <section className="panel p-5">
      <h2 className="text-lg font-bold text-slate-950">{item.name} <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-600">{item.level || 'Hình cắt'}</span></h2>
      <p className="mt-1 text-sm leading-6 text-slate-700">{dimensions(item)} {item.note}</p>
      <div className="mt-3"><IsometricPicture shape={item} turned={turned} label={`${item.name}, ${turned ? 'nhìn từ phía sau' : 'nhìn từ phía trước, bên trái'}`} /></div>
      <button type="button" className="secondary-button mt-3" aria-pressed={turned} onClick={() => setTurned(!turned)}>{turned ? 'Nhìn lại từ phía trước' : 'Nhìn từ phía sau'}</button>
      {item.hint && <details className="mt-3 text-sm text-slate-700"><summary className="cursor-pointer font-semibold">Gợi ý</summary><p className="mt-1 leading-6">{item.hint}</p></details>}
    </section>
  )
}

/** Drawing board. `answer` and `initial` are { viewId: segments, hatch?: cells }. */
function DrawingBoard({ item, answer, initial, only, onSolved }) {
  const [history, setHistory] = useState([initial])
  const [tool, setTool] = useState('visible')
  const [start, setStart] = useState(null)
  const [checked, setChecked] = useState(false)
  const [showAnswer, setShowAnswer] = useState(false)
  const [message, setMessage] = useState('')
  const drawing = history[history.length - 1]

  const change = (part, next) => {
    setHistory([...history, { ...drawing, [part]: next }])
    setChecked(false)
    setMessage('')
  }
  const pressNode = (node) => {
    if (!start || start.view !== node.view) { setStart(node); setMessage(''); return }
    if (start.u === node.u && start.v === node.v) { setStart(null); return }
    const keys = segmentsBetween(start, node)
    if (!keys) { setMessage('Chỉ kẻ đường ngang hoặc đường dọc. Chọn điểm cuối khác.'); return }
    const next = { ...drawing[node.view] }
    keys.forEach((key) => { if (tool === 'erase') delete next[key]; else next[key] = tool })
    setStart(null)
    change(node.view, next)
  }
  const pressCell = (key) => {
    const next = { ...drawing.hatch }
    if (next[key]) delete next[key]; else next[key] = 'hatch'
    change('hatch', next)
  }

  const results = Object.keys(answer).map((part) => [part, compareDrawing(answer[part], drawing[part])])
  const check = () => {
    const solved = results.every(([, result]) => result.correct)
    setChecked(true)
    setStart(null)
    if (solved) {
      setMessage('Chính xác! Bản vẽ đã đủ và đúng loại nét.')
      if (!showAnswer) onSolved()
      return
    }
    const names = { front: only ? 'hình cắt' : 'hình chiếu đứng', top: 'hình chiếu bằng', left: 'hình chiếu cạnh', hatch: 'gạch vật liệu' }
    setMessage(`Chưa đúng. ${results.filter(([, result]) => !result.correct).map(([part, { missing, wrongType, extra }]) => {
      const piece = part === 'hatch' ? 'ô' : 'đoạn'
      const faults = [missing.length && `thiếu ${missing.length} ${piece}`, wrongType.length && `sai loại nét ${wrongType.length} ${piece}`, extra.length && `thừa ${extra.length} ${piece}`].filter(Boolean)
      return `${names[part][0].toUpperCase()}${names[part].slice(1)}: ${faults.join(', ')}`
    }).join('. ')}.`)
  }
  const marks = checked ? Object.fromEntries(results.map(([part, { wrongType, extra }]) => [part, Object.fromEntries([...wrongType.map((key) => [key, 'wrongType']), ...extra.map((key) => [key, 'extra'])])])) : {}
  const tools = [['visible', 'Liền đậm'], ['hidden', 'Nét đứt'], ...(answer.hatch ? [['hatch', 'Gạch vật liệu']] : []), ['erase', 'Tẩy nét']].filter(([id]) => !(only && id === 'hidden'))

  return (
    <section className="panel p-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Dụng cụ vẽ">
        {tools.map(([id, label]) => <button key={id} type="button" aria-pressed={tool === id} onClick={() => { setTool(id); setStart(null) }} className={chip(tool === id)}>{label}</button>)}
        <button type="button" className={chip(false)} disabled={history.length === 1} onClick={() => { setHistory(history.slice(0, -1)); setChecked(false); setStart(null); setMessage('') }}>Hoàn tác</button>
      </div>
      <p className="mt-2 text-sm text-slate-600">{tool === 'hatch' ? 'Bấm vào ô để gạch vật liệu, bấm lại để bỏ.' : 'Bấm điểm đầu rồi bấm điểm cuối của đường thẳng. Mỗi đoạn dài một ô lưới.'}</p>
      <div className="mt-3 rounded-lg border border-slate-200 bg-white">
        <DrawingSheet shape={item} views={drawing} only={only} hatch={showAnswer && answer.hatch ? answer.hatch : drawing.hatch} answer={showAnswer ? answer : undefined} marks={marks} start={start}
          onNode={tool === 'hatch' ? undefined : pressNode} onCell={tool === 'hatch' ? pressCell : undefined} label="Bảng vẽ" />
      </div>
      <p role="status" className={`mt-3 min-h-6 text-sm font-semibold ${checked && results.every(([, result]) => result.correct) ? 'text-emerald-700' : 'text-slate-800'}`}>{message}</p>
      {checked && results.some(([, result]) => result.wrongType.length || result.extra.length) && <p className="text-sm text-slate-600">Màu cam: sai loại nét. Màu đỏ: nét hoặc ô thừa.</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="primary-button" onClick={check}>Kiểm tra</button>
        <button type="button" className="secondary-button" aria-pressed={showAnswer} onClick={() => setShowAnswer(!showAnswer)}>{showAnswer ? 'Ẩn đáp án' : 'Xem đáp án'}</button>
        <button type="button" className="secondary-button" onClick={() => { setHistory([initial]); setChecked(false); setStart(null); setMessage(''); setShowAnswer(false) }}>Làm lại</button>
      </div>
      {showAnswer && (
        <div className="mt-4 border-t border-slate-200 pt-4">
          <h3 className="font-bold text-slate-950">Đáp án</h3>
          <DrawingSheet shape={item} views={answer} only={only} hatch={answer.hatch} label="Đáp án" />
        </div>
      )}
    </section>
  )
}

function DrawTasks({ mode, done }) {
  const [index, setIndex] = useState(0)
  const items = mode === 'section' ? SECTION_TASKS : DRAWING_OBJECTS
  const item = items[index]
  const task = useMemo(() => {
    if (mode === 'section') {
      const { lines, hatch } = fullSection(item, item.cut)
      return { answer: { front: lines, hatch }, initial: { front: {}, hatch: {} } }
    }
    const answer = threeViews(item)
    return { answer, initial: mode === 'fix' ? breakViews(answer) : { front: {}, top: {}, left: {} } }
  }, [mode, item])
  return (
    <div className="grid gap-4">
      <TaskPicker items={items} value={index} onChange={setIndex} done={done} prefix={mode} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <ObjectCard key={`card-${item.id}`} item={item} />
        <DrawingBoard key={item.id} item={item} {...task} only={mode === 'section' ? 'front' : undefined} onSolved={() => done.add(`${mode}:${item.id}`)} />
      </div>
    </div>
  )
}

function ReadTasks({ done }) {
  const [index, setIndex] = useState(0)
  const [chosen, setChosen] = useState(null)
  const item = DRAWING_OBJECTS[index]
  const { choices, correct } = useMemo(() => readingChoices(item), [item])
  const go = (next) => { setIndex(next); setChosen(null) }
  // The names would give the answer away, so the buttons only carry numbers.
  const items = DRAWING_OBJECTS.map((object, number) => ({ id: object.id, name: `Bản vẽ ${number + 1}` }))
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Chọn bài">
        {items.map((entry, number) => <button key={entry.id} type="button" aria-label={entry.name} aria-pressed={number === index} onClick={() => go(number)} className={chip(number === index)}>{number + 1}{done.has(`read:${entry.id}`) && ' ✓'}</button>)}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className="panel p-5">
          <h2 className="text-lg font-bold text-slate-950">Bản vẽ {index + 1}</h2>
          <DrawingSheet shape={item} views={threeViews(item)} label={`Ba hình chiếu của bản vẽ ${index + 1}`} />
        </section>
        <section className="panel p-5">
          <h2 className="text-lg font-bold text-slate-950">Vật thể nào ứng với bản vẽ?</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {choices.map((shape, number) => {
              const state = chosen === null ? 'border-slate-200 hover:border-blue-500' : number === correct ? 'border-emerald-500 bg-emerald-50' : number === chosen ? 'border-rose-500 bg-rose-50' : 'border-slate-200'
              return (
                <button key={number} type="button" aria-label={`Vật thể ${'ABCD'[number]}`} disabled={chosen !== null} onClick={() => { setChosen(number); if (number === correct) done.add(`read:${item.id}`) }} className={`rounded-lg border-2 bg-white p-2 text-left ${state}`}>
                  <span className="font-bold text-slate-950">{'ABCD'[number]}</span>
                  <IsometricPicture shape={shape} arrow={false} label="" />
                </button>
              )
            })}
          </div>
          <p role="status" className="mt-3 min-h-6 text-sm leading-6 text-slate-800">{chosen !== null && <><strong>{chosen === correct ? 'Đúng.' : `Chưa đúng, đáp án là ${'ABCD'[correct]}.`}</strong> {item.name}. {item.note} {item.hint}</>}</p>
          {chosen !== null && <div className="mt-3 flex flex-wrap gap-2"><button type="button" className="secondary-button" onClick={() => setChosen(null)}>Chọn lại</button><button type="button" className="primary-button" onClick={() => go((index + 1) % DRAWING_OBJECTS.length)}>Bản vẽ tiếp theo</button></div>}
        </section>
      </div>
    </div>
  )
}

function LessonFilter({ lessons, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo bài">
      <button type="button" aria-pressed={!value} className={chip(!value)} onClick={() => onChange(0)}>Tất cả</button>
      {lessons.map((lesson) => <button key={lesson} type="button" aria-pressed={value === lesson} className={chip(value === lesson)} onClick={() => onChange(lesson)}>Bài {lesson}</button>)}
    </div>
  )
}

function CalcTasks({ lesson, setLesson }) {
  const lessons = [...new Set(CALCULATIONS.map((item) => item.lesson))]
  const active = lessons.includes(lesson) ? lesson : 0
  const make = (from) => {
    const pool = CALCULATIONS.filter((item) => !from || item.lesson === from)
    const kind = pool[Math.floor(Math.random() * pool.length)]
    return { ...kind, ...kind.make(Math.random) }
  }
  const [question, setQuestion] = useState(() => make(active))
  const [value, setValue] = useState('')
  const [result, setResult] = useState(null)
  const [score, setScore] = useState({ right: 0, total: 0 })
  const next = (from = active) => { setQuestion(make(from)); setValue(''); setResult(null) }
  const submit = (event) => {
    event.preventDefault()
    if (result) { next(); return }
    const number = parseNumber(value)
    if (Number.isNaN(number)) { setResult(null); return }
    const right = Math.abs(number - question.answer) < 0.006
    setResult({ right })
    setScore({ right: score.right + (right ? 1 : 0), total: score.total + 1 })
  }
  return (
    <div className="grid gap-4">
      <LessonFilter lessons={lessons} value={active} onChange={(picked) => { setLesson(picked); next(picked) }} />
      <form onSubmit={submit} className="panel max-w-3xl p-6">
        <div className="flex flex-wrap justify-between gap-2 text-sm font-semibold text-slate-600"><span>Bài {question.lesson} · {question.title}</span><span>Đúng {score.right}/{score.total}</span></div>
        <label htmlFor="calc-answer" className="mt-3 block text-lg leading-8 text-slate-950">{question.prompt}</label>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input id="calc-answer" inputMode="decimal" autoComplete="off" required pattern="\s*\d+([.,]\d+)?\s*" title="Nhập một số, ví dụ 12,5" readOnly={Boolean(result)} value={value} onChange={(event) => setValue(event.target.value)} className="w-40 rounded-md border border-slate-300 px-3 py-2" />
          <span className="font-semibold text-slate-700">{question.unit}</span>
          <button type="submit" className="primary-button">{result ? 'Câu tiếp theo' : 'Kiểm tra'}</button>
        </div>
        <p role="status" className={`mt-3 min-h-6 leading-7 ${result?.right ? 'text-emerald-800' : 'text-slate-800'}`}>{result && <><strong>{result.right ? 'Đúng.' : 'Chưa đúng.'}</strong> {question.explain}</>}</p>
      </form>
    </div>
  )
}

function PaperTask({ task, done }) {
  const object = task.object && findDrawingObject(task.object)
  const finished = done.has(`paper:${task.id}`)
  return (
    <article className="panel p-5">
      <p className="text-sm font-semibold text-slate-600">Bài {task.lesson} · khoảng {task.minutes} phút{finished && ' · đã làm ✓'}</p>
      <h2 className="mt-1 text-lg font-bold text-slate-950">{task.title}</h2>
      <p className="mt-2 leading-7 text-slate-800">{task.brief}</p>
      {object && <p className="mt-1 text-sm leading-6 text-slate-600">{dimensions(object)} {object.note}</p>}
      {object && <div className="mt-3">{task.views ? <DrawingSheet shape={object} views={threeViews(object)} label={`Ba hình chiếu của ${object.name}`} /> : <IsometricPicture shape={object} label={object.name} />}</div>}
      {task.figure === 'plan' && <div className="mt-3"><FloorPlan /></div>}
      <h3 className="mt-4 font-bold text-slate-950">Các bước</h3>
      <ol className="mt-1 list-decimal space-y-1 pl-5 leading-7 text-slate-700">{task.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      <details className="mt-3">
        <summary className="cursor-pointer font-semibold text-slate-950">Tiêu chí chấm (10 điểm){(object || task.answer || task.key) && ' và đáp án'}</summary>
        <ul className="mt-2 space-y-1 text-slate-700">{task.criteria.map(([points, text]) => <li key={text} className="flex gap-3"><strong className="w-14 shrink-0">{points} điểm</strong><span>{text}</span></li>)}</ul>
        {task.key && <p className="mt-3 leading-7 text-slate-800"><strong>Đáp án:</strong> {task.key}</p>}
        {task.answer && <div className="mt-3"><ThreadAnswer kind={task.answer} /></div>}
        {object && !task.views && task.lesson !== 12 && task.id !== '10b' && <DrawingSheet shape={object} views={threeViews(object)} label={`Đáp án: ba hình chiếu của ${object.name}`} />}
        {task.views && (task.oblique ? <ObliquePicture shape={object} label={`Đáp án: ${object.name}, trục đo xiên góc cân`} /> : <IsometricPicture shape={object} arrow={false} label={`Đáp án: ${object.name}, trục đo vuông góc đều`} />)}
        {task.id === '10b' && <SectionAnswer object={object} />}
      </details>
      <button type="button" aria-pressed={finished} className="secondary-button mt-4" onClick={() => done.toggle(`paper:${task.id}`)}>{finished ? 'Bỏ đánh dấu' : 'Đánh dấu đã làm'}</button>
    </article>
  )
}

function SectionAnswer({ object }) {
  const { lines, hatch } = fullSection(object, object.size[1] / 2)
  return <DrawingSheet shape={object} views={{ front: lines }} hatch={hatch} only="front" label={`Đáp án: hình cắt A–A của ${object.name}`} />
}

function PaperTasks({ lesson, setLesson, done }) {
  const lessons = [...new Set(PAPER_TASKS.map((task) => task.lesson))]
  const active = lessons.includes(lesson) ? lesson : 8
  return (
    <div className="grid gap-4">
      <section className="panel flex flex-wrap items-center gap-2 p-4">
        <p className="mr-2 text-sm font-semibold text-slate-800">In giấy A4 có khung và khung tên:</p>
        {Object.entries(PAPER_STYLES).map(([id, label]) => <button key={id} type="button" className="secondary-button" onClick={() => printPaper(id)}>{label}</button>)}
        <p className="w-full text-sm text-slate-600">Khi in, chọn khổ A4 và tỉ lệ 100% để khung đúng kích thước.</p>
      </section>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Chọn bài học">{lessons.map((item) => <button key={item} type="button" aria-pressed={active === item} className={chip(active === item)} onClick={() => setLesson(item)}>Bài {item}</button>)}</div>
      <div className="grid items-start gap-4 lg:grid-cols-2">{PAPER_TASKS.filter((task) => task.lesson === active).map((task) => <PaperTask key={task.id} task={task} done={done} />)}</div>
    </div>
  )
}

export default function DrawingPractice() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((item) => item.id === params.get('tab')) || TABS[0]
  const lesson = Number(params.get('lesson')) || 0
  const done = useDone()
  const open = (id, picked = lesson) => setParams(picked ? { tab: id, lesson: String(picked) } : { tab: id }, { replace: true })
  const setLesson = (picked) => open(tab.id, picked)

  return (
    <div className="page-container">
      <Link to="/" className="text-sm font-semibold text-blue-700 hover:underline">← Về tổng quan</Link>
      <h1 className="mt-2 text-2xl font-bold text-slate-950">Xưởng thực hành bản vẽ kĩ thuật</h1>
      <p className="mt-1 max-w-3xl text-slate-600">Công nghệ 10, Chương II (Bài 8 – 16). Phần luyện tập được chấm ngay trên máy; dấu ✓ lưu trên thiết bị này.</p>
      <nav className="mt-4 flex flex-wrap gap-2" aria-label="Loại bài thực hành">
        {TABS.map((item) => <button key={item.id} type="button" aria-current={item.id === tab.id ? 'page' : undefined} onClick={() => open(item.id)} className={chip(item.id === tab.id)}>{item.label}</button>)}
      </nav>
      <p className="my-4 max-w-3xl text-sm leading-6 text-slate-700"><strong>{tab.lessons}.</strong> {tab.intro}</p>
      {['draw', 'fix', 'section'].includes(tab.id) && <DrawTasks key={tab.id} mode={tab.id} done={done} />}
      {tab.id === 'read' && <ReadTasks done={done} />}
      {tab.id === 'calc' && <CalcTasks lesson={lesson} setLesson={setLesson} />}
      {tab.id === 'paper' && <PaperTasks lesson={lesson} setLesson={setLesson} done={done} />}
    </div>
  )
}
