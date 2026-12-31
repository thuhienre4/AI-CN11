import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProjectionBoxScene from '../components/drawing/ProjectionBoxScene'
import { LabQuestion } from '../components/lab/LabParts'
import { DRAWING_OBJECTS, findDrawingObject } from '../data/drawingPractice'
import {
  BOX_VIEWS, LINE_POINTS, PLACE_POINTS, SLOTS, VIEW_IDS, boxScore, finishObject, placeCard, sheetLines, startBox, submitLines, submitPlacement, toLines, toggleLine,
} from '../simulations/projectionBox'
import { useLabLesson } from '../hooks/useLabLesson'
import { useLabOpened } from '../hooks/useLabOpened'
import { useAuthStore } from '../store'
import { joinLines } from '../utils/drawingGeometry'
import { printLabSlip } from '../utils/drawingPaper'
import { recordLocalLearningEvent } from '../utils/learningEvents'

const LESSON_ID = 100202 // Công nghệ 10 – Bài 9
const STEPS = [['project', 'Chiếu và mở hộp'], ['place', 'Xếp hình chiếu'], ['lines', 'Chọn nét khuất'], ['done', 'Kết quả']]
const LOOKS = [['free', 'Tự do'], ['front', 'Từ trước'], ['top', 'Từ trên'], ['left', 'Từ trái']]
const CELL = 24
const GRID_AREA = { above: '1 / 2', leftSide: '2 / 1', centre: '2 / 2', right: '2 / 3', below: '3 / 2' }
const clock = (seconds) => `${Math.floor(seconds / 60)} phút ${seconds % 60} giây`

/** One view with every line solid, as shown on a card. */
function CardPicture({ card }) {
  const { cols, rows } = card.size
  const plain = Object.fromEntries(Object.keys(card.segments).map((key) => [key, 'visible']))
  return (
    <svg aria-hidden="true" viewBox={`-6 -6 ${cols * CELL + 12} ${rows * CELL + 12}`} className="mx-auto max-h-full w-full" style={{ maxWidth: cols * CELL }}>
      {joinLines(plain).map((line) => <line key={line.keys[0]} x1={line.u1 * CELL} y1={(rows - line.v1) * CELL} x2={line.u2 * CELL} y2={(rows - line.v2) * CELL} stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />)}
    </svg>
  )
}

/** The three views in place; each line is a button that switches between solid and dashed. */
function LineSheet({ object, lines, hidden, check, onToggle }) {
  const [length, width, height] = object.size
  const size = 40
  const origin = { front: [1, 1, height], left: [length + 3, 1, height], top: [1, height + 3, width] }
  const locked = !onToggle
  return (
    <svg role="group" aria-label="Bản vẽ ba hình chiếu, bấm vào một nét để đổi loại nét" viewBox={`0 0 ${(length + width + 4) * size} ${(height + width + 3.6) * size}`} className="mx-auto w-full touch-manipulation select-none" style={{ maxWidth: (length + width + 4) * size * 1.2 }}>
      {VIEW_IDS.map((view) => <text key={view} x={origin[view][0] * size} y={origin[view][1] * size - 14} fontSize="15" fontWeight="600" fill={BOX_VIEWS[view].colour}>{BOX_VIEWS[view].label}</text>)}
      {lines.map((line, index) => {
        const [ox, oy, rows] = origin[line.view]
        const place = { x1: (ox + line.u1) * size, y1: (oy + rows - line.v1) * size, x2: (ox + line.u2) * size, y2: (oy + rows - line.v2) * size }
        const dashed = hidden.includes(line.id)
        const wrong = check?.wrong.includes(line.id)
        const press = () => onToggle?.(line.id)
        return (
          <g key={line.id} role="button" tabIndex={locked ? -1 : 0} aria-disabled={locked} aria-pressed={dashed}
            aria-label={`${BOX_VIEWS[line.view].label}, nét ${line.u1 === line.u2 ? 'dọc' : 'ngang'} số ${index + 1}: ${dashed ? 'nét đứt' : 'nét liền'}${wrong ? ', chưa đúng' : ''}`}
            className={`group outline-none ${locked ? '' : 'cursor-pointer'}`} onClick={press}
            onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); press() } }}>
            <line {...place} stroke="transparent" strokeWidth="22" className={locked ? '' : 'group-hover:stroke-blue-500/20 group-focus-visible:stroke-orange-500/40'} />
            <line {...place} stroke={wrong ? '#dc2626' : '#0f172a'} strokeWidth={dashed ? 2.4 : 4} strokeDasharray={dashed ? '9 6' : undefined} strokeLinecap={dashed ? 'butt' : 'square'} />
          </g>
        )
      })}
    </svg>
  )
}

const Notice = ({ good, children }) => <div role="status" className={`rounded-xl border p-3 text-sm leading-6 ${good ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>{children}</div>

export default function ProjectionBoxLab() {
  const { lessonId, title: lessonTitle } = useLabLesson(LESSON_ID)
  // Figure numbers belong to the grade 10 book
  const nameOf = (item) => (lessonId === LESSON_ID ? item.name : item.name.replace(/ \(theo Hình [^)]*\)/, ''))
  const lessonLabel = `Công nghệ ${Math.floor(lessonId / 10000)} · ${lessonTitle}`
  useLabOpened(lessonId)
  const user = useAuthStore((state) => state.user)
  const [lab, setLab] = useState(() => startBox('guided', 'gia-do'))
  const [projected, setProjected] = useState([])
  const [active, setActive] = useState(null)
  const [fold, setFold] = useState(0)
  const [look, setLook] = useState({ from: 'free' })
  const [peek, setPeek] = useState(false)
  const [third, setThird] = useState(null)
  const object = findDrawingObject(lab.objectId)
  const lines = useMemo(() => sheetLines(lab.objectId), [lab.objectId])
  const exam = lab.mode === 'exam'
  const box = lab.step === 'project' || peek
  const stepNo = STEPS.findIndex(([id]) => id === lab.step)
  const steps = STEPS.filter(([id]) => !exam || id !== 'project')
  const result = lab.step === 'done' ? boxScore(lab) : null

  const closeBox = () => { setFold(0); setActive(null); setLook({ from: 'free' }) }
  const start = (mode, objectId) => {
    setLab(startBox(mode, objectId))
    setProjected([])
    setPeek(false)
    setThird(null)
    closeBox()
  }
  const project = (view) => {
    closeBox()
    setActive(view)
    if (!projected.includes(view)) setProjected([...projected, view])
  }
  const leaveBox = () => {
    closeBox()
    if (peek) setPeek(false)
    else setLab({ ...lab, step: 'place' })
  }
  const next = () => { setLab(finishObject(lab)); closeBox() }

  // One learning event per finished run, so the result counts in the student's progress
  const recorded = useRef(null)
  useEffect(() => {
    if (lab.step !== 'done' || recorded.current === lab.finishedAt) return
    recorded.current = lab.finishedAt
    const { points, passed, seconds } = boxScore(lab)
    recordLocalLearningEvent(user?.id, {
      lesson_id: lessonId, event_type: 'simulation_completed', duration_seconds: seconds, score: points,
      payload: { lab: 'projection-box', mode: lab.mode, passed, objects: lab.results },
    })
  }, [lab, lessonId, user?.id])

  const printSlip = () => printLabSlip({
    title: 'Phiếu kết quả: Hộp chiếu 3D',
    subtitle: lessonLabel,
    facts: [
      ['Học sinh', user?.full_name || user?.username || ''], ['Lớp', user?.student_class || ''],
      ['Chế độ', exam ? 'Kiểm tra' : 'Hướng dẫn'], ['Ngày làm', new Date(lab.finishedAt).toLocaleString('vi-VN')],
      ['Thời gian', clock(result.seconds)], ['Điểm', `${result.points}/100 (${result.passed ? 'Đạt' : 'Chưa đạt'})`],
    ],
    head: ['Vật thể', `Xếp hình (${PLACE_POINTS})`, `Nét khuất (${LINE_POINTS})`, 'Tổng'],
    rows: lab.results.map((item) => [nameOf(findDrawingObject(item.objectId)), item.place, item.lines, item.points]),
  })

  return (
    <main className="mx-auto max-w-7xl px-4 py-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Phòng lab 3D · {lessonLabel}</p>
          <h1 className="text-2xl font-bold text-slate-950">Hộp chiếu 3D</h1>
          <p className="mt-1 text-sm text-slate-600">Chiếu → mở hộp → xếp hình → chọn nét khuất.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-lg border border-slate-300 bg-white p-1" role="group" aria-label="Chế độ">
            {[['guided', 'Hướng dẫn'], ['exam', 'Kiểm tra']].map(([mode, label]) => (
              <button key={mode} type="button" aria-pressed={lab.mode === mode} onClick={() => start(mode)} className={`rounded-md px-3 py-1 text-sm font-semibold ${lab.mode === mode ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>{label}</button>
            ))}
          </div>
          <Link to="/vr-lab" className="secondary-button">Các phòng lab</Link>
          <Link to={`/lessons/${lessonId}`} className="secondary-button">Về bài học</Link>
        </div>
      </div>

      <ol className="mt-4 flex flex-wrap gap-2 text-sm">
        {steps.map(([id, name], index) => {
          const at = STEPS.findIndex(([step]) => step === id)
          return <li key={id} aria-current={at === stepNo ? 'step' : undefined} className={`rounded-full px-3 py-1 font-semibold ${at === stepNo ? 'bg-slate-900 text-white' : at < stepNo ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-100 text-slate-600'}`}>{at < stepNo ? '✓' : index + 1} {name}</li>
        })}
      </ol>

      {lab.step !== 'done' && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-slate-950">{exam ? `Vật thể ${lab.index + 1}/3: ` : ''}{nameOf(object)} <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-600">{object.level}</span></h2>
              {!exam && (
                <select aria-label="Chọn vật thể" value={lab.objectId} onChange={(event) => start('guided', event.target.value)} className="max-w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-sm">
                  {DRAWING_OBJECTS.map((item) => <option key={item.id} value={item.id}>{nameOf(item)} ({item.level})</option>)}
                </select>
              )}
            </div>
            <div className="mt-2 h-[48vh] min-h-[320px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 lg:h-[58vh]">
              <ProjectionBoxScene shape={object} box={box} projected={projected} active={active} fold={box ? fold : 0} look={look} label={`${nameOf(object)} trong hình 3D. ${object.note}`} />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label="Góc nhìn">
              <span className="text-sm font-semibold text-slate-700">Góc nhìn:</span>
              {LOOKS.map(([from, name]) => <button key={from} type="button" disabled={box && fold > 0} onClick={() => setLook({ from })} className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50">{name}</button>)}
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-600">Kéo để xoay, cuộn hoặc chụm để phóng to. Mặt màu xanh dương nhìn từ trước, xanh lá nhìn từ trên, cam nhìn từ trái.</p>
          </section>

          <section className="min-w-0 space-y-3">
            {box && (
              <div className="panel space-y-4 p-5">
                <div>
                  <h2 className="font-bold text-slate-950">Chiếu vật thể lên ba mặt</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-700">Tia chiếu đi từ mắt người nhìn, qua vật thể, rồi tới mặt phẳng ở phía sau. Bấm từng hướng để xem.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {VIEW_IDS.map((view) => <button key={view} type="button" onClick={() => project(view)} className="rounded-md px-3 py-2 text-sm font-semibold text-white" style={{ background: BOX_VIEWS[view].colour }}>{projected.includes(view) ? '✓ ' : ''}{BOX_VIEWS[view].from}</button>)}
                  </div>
                  {active && <p role="status" className="mt-3 text-sm leading-6 text-slate-800"><strong>{BOX_VIEWS[active].label}.</strong> {BOX_VIEWS[active].rule}</p>}
                </div>
                <div>
                  <label htmlFor="box-fold" className="font-bold text-slate-950">Mở hộp thành bản vẽ</label>
                  <p className="mt-1 text-sm leading-6 text-slate-700">{projected.length < 3 ? `Chiếu đủ ba hướng rồi mới mở hộp (${projected.length}/3).` : 'Kéo thanh trượt: mặt dưới xoay xuống, mặt bên xoay sang phải.'}</p>
                  <input id="box-fold" type="range" min="0" max="100" value={Math.round(fold * 100)} disabled={projected.length < 3} onChange={(event) => { setActive(null); setFold(Number(event.target.value) / 100) }} className="mt-2 w-full accent-slate-900" />
                  <div className="flex justify-between text-xs text-slate-600"><span>Hộp đóng</span><span>Mở phẳng</span></div>
                </div>
                <button type="button" className={fold === 1 || peek ? 'primary-button' : 'secondary-button'} onClick={leaveBox}>{peek ? 'Quay lại làm bài' : fold === 1 ? 'Tự xếp hình chiếu' : 'Bỏ qua, tự xếp luôn'}</button>
              </div>
            )}

            {lab.step === 'place' && !box && (
              <div className="panel space-y-3 p-5">
                <h2 className="font-bold text-slate-950">Xếp ba hình chiếu vào đúng chỗ</h2>
                <p className="text-sm leading-6 text-slate-700">Chọn một thẻ rồi bấm vào ô. Có hai thẻ không dùng tới. Mọi nét trên thẻ đang vẽ liền; bước sau mới chọn nét khuất.</p>
                <div className="grid grid-cols-5 gap-2" role="group" aria-label="Các thẻ hình chiếu">
                  {lab.cards.map((card, index) => {
                    const used = Object.values(lab.placed).includes(index)
                    return <button key={index} type="button" aria-pressed={lab.selected === index} aria-label={`Thẻ ${index + 1}${used ? ', đã xếp' : ''}`} disabled={exam && Boolean(lab.placeCheck)} onClick={() => setLab({ ...lab, selected: lab.selected === index ? null : index })} className={`grid h-20 place-items-center rounded-lg border-2 bg-white p-1.5 sm:h-24 ${lab.selected === index ? 'border-blue-600 ring-2 ring-blue-200' : 'border-slate-300 hover:border-slate-500'} ${used ? 'opacity-40' : ''}`}><CardPicture card={card} /></button>
                  })}
                </div>
                <div className="grid grid-cols-3 gap-2" role="group" aria-label="Vị trí trên bản vẽ">
                  {Object.entries(SLOTS).map(([slot, name]) => {
                    const card = lab.cards[lab.placed[slot]]
                    const state = lab.placeCheck?.slots[slot]
                    const tone = state === true ? 'border-emerald-500 bg-emerald-50' : state === false ? 'border-red-500 bg-red-50' : 'border-slate-300 bg-slate-50 hover:border-blue-500'
                    return (
                      <button key={slot} type="button" style={{ gridArea: GRID_AREA[slot] }} aria-label={`${name}: ${card ? `thẻ ${lab.placed[slot] + 1}` : 'trống'}${state === true ? ', đúng' : state === false ? ', chưa đúng' : ''}`} onClick={() => setLab(placeCard(lab, slot))} className={`grid h-24 place-items-center rounded-lg border-2 border-dashed p-2 text-xs text-slate-600 sm:h-28 ${tone}`}>
                        {card ? <CardPicture card={card} /> : name}
                      </button>
                    )
                  })}
                </div>
                {lab.placeCheck && (
                  <Notice good={lab.placeCheck.correct}>
                    {lab.placeCheck.correct ? 'Đúng cả ba vị trí. Đây là cách sắp xếp của phương pháp chiếu góc thứ nhất.' : <><p className="font-semibold">Chưa đúng:</p><ul className="list-disc pl-5">{lab.placeCheck.errors.map((error) => <li key={error}>{error}</li>)}</ul></>}
                  </Notice>
                )}
                {!exam && lab.placeCheck?.correct && (
                  <LabQuestion text="Theo phương pháp chiếu góc thứ ba, hình chiếu bằng đặt ở đâu?" options={['Phía dưới hình chiếu đứng', 'Phía trên hình chiếu đứng', 'Bên phải hình chiếu đứng']} answer={1} picked={third} onPick={setThird}
                    why="Ở góc thứ ba, mặt phẳng hình chiếu nằm giữa người quan sát và vật thể: hình chiếu bằng ở trên, hình chiếu cạnh ở bên trái. Nước ta thường dùng góc thứ nhất." />
                )}
                <div className="flex flex-wrap gap-2">
                  {lab.placeCheck && (exam || lab.placeCheck.correct)
                    ? <button type="button" className="primary-button" onClick={() => setLab(toLines(lab))}>Chọn nét khuất</button>
                    : <button type="button" className="primary-button" disabled={Object.keys(lab.placed).length !== 3 || Boolean(lab.placeCheck)} onClick={() => setLab(submitPlacement(lab))}>{exam ? 'Nộp phần xếp hình' : 'Kiểm tra'}</button>}
                  {!exam && <button type="button" className="secondary-button" onClick={() => setPeek(true)}>Xem lại hộp chiếu</button>}
                </div>
              </div>
            )}

            {lab.step === 'lines' && !box && (
              <div className="panel space-y-3 p-5">
                <h2 className="font-bold text-slate-950">Cạnh nào bị khuất?</h2>
                <p className="text-sm leading-6 text-slate-700">Bấm vào nét để đổi giữa nét liền đậm (cạnh thấy) và nét đứt mảnh (cạnh khuất).</p>
                <LineSheet object={object} lines={lines} hidden={lab.hidden} check={lab.lineCheck} onToggle={lab.lineCheck?.correct || (exam && lab.lineCheck) ? null : (id) => setLab(toggleLine(lab, id))} />
                {lab.lineCheck && <Notice good={lab.lineCheck.correct}>{lab.lineCheck.correct ? 'Chính xác, tất cả các nét đều đúng loại.' : `${lab.lineCheck.wrong.length} nét màu đỏ chưa đúng loại. ${object.hint}`}</Notice>}
                <div className="flex flex-wrap gap-2">
                  {lab.lineCheck && (exam || lab.lineCheck.correct)
                    ? <button type="button" className="primary-button" onClick={next}>{lab.index + 1 < lab.queue.length ? 'Vật thể tiếp theo' : 'Xem kết quả'}</button>
                    : <button type="button" className="primary-button" disabled={Boolean(lab.lineCheck)} onClick={() => setLab(submitLines(lab))}>{exam ? 'Nộp phần chọn nét' : 'Kiểm tra'}</button>}
                  {!exam && <button type="button" className="secondary-button" onClick={() => setPeek(true)}>Xem lại hộp chiếu</button>}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {result && (
        <section className="panel mt-4 max-w-2xl p-6">
          <h2 className="text-2xl font-bold text-slate-950">{result.points}/100 điểm · {result.passed ? 'Đạt' : 'Chưa đạt'}</h2>
          <p className="mt-1 text-sm text-slate-600">Thời gian {clock(result.seconds)}, chế độ {exam ? 'Kiểm tra' : 'Hướng dẫn'}. Điểm tính theo lần kiểm tra đầu tiên của mỗi phần; đạt từ 70 điểm.</p>
          <table className="mt-4 w-full text-left text-sm">
            <thead><tr className="border-b border-slate-300 text-slate-600"><th className="py-2">Vật thể</th><th>Xếp hình</th><th>Nét khuất</th><th>Tổng</th></tr></thead>
            <tbody>{lab.results.map((item) => <tr key={item.objectId} className="border-b border-slate-100"><td className="py-2 font-semibold">{nameOf(findDrawingObject(item.objectId))}</td><td>{item.place}/{PLACE_POINTS}</td><td>{item.lines}/{LINE_POINTS}</td><td>{item.points}</td></tr>)}</tbody>
          </table>
          <div className="mt-5 flex flex-wrap gap-2">
            {exam
              ? <button type="button" className="primary-button" onClick={() => start('exam')}>Làm đề khác</button>
              : <button type="button" className="primary-button" onClick={() => start('guided', DRAWING_OBJECTS[(DRAWING_OBJECTS.indexOf(object) + 1) % DRAWING_OBJECTS.length].id)}>Vật thể tiếp theo</button>}
            <button type="button" className="secondary-button" onClick={printSlip}>In phiếu nộp cô</button>
            <Link to="/drawing-practice?tab=draw&lesson=9" className="secondary-button">Tự vẽ ba hình chiếu</Link>
          </div>
        </section>
      )}
    </main>
  )
}
