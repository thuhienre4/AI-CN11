import { useMemo, useState } from 'react'
import { LabDots, LabHeader, LabNotice, LabQuestion, LabResult } from '../components/lab/LabParts'
import { DrawingSheet, IsometricPicture, ObliquePicture } from '../components/drawing/DrawingFigures'
import { BLOCK_MISSIONS, EDGE_MM, KIND_NAMES, SIDE, blockPoints, boardShape, drawnLength, emptyBoard, wrongViews } from '../simulations/blockLab'
import { threeViews } from '../utils/drawingGeometry'

const LESSON = 'Bài 11. Hình chiếu trục đo'
const LESSON_ID = 100204

export default function BlockLab() {
  const [index, setIndex] = useState(0)
  const [board, setBoard] = useState(emptyBoard)
  const [wrong, setWrong] = useState(null)
  const [failed, setFailed] = useState(0)
  const [picked, setPicked] = useState(null)
  const [rows, setRows] = useState([])
  const [times, setTimes] = useState({ start: Date.now(), end: null })
  const mission = BLOCK_MISSIONS[index]
  const { kind, ask } = mission
  const done = times.end !== null
  const built = wrong?.length === 0
  const shape = useMemo(() => boardShape(board), [board])
  const target = useMemo(() => boardShape(mission.board), [mission])
  const views = useMemo(() => threeViews(target), [target])
  const drawn = drawnLength(kind, ask.axis)
  const answer = ask.options.indexOf(drawn)

  const stack = (x, y) => {
    if (built) return
    setBoard(board.map((row, at) => (at === y ? row.map((height, col) => (col === x ? (height + 1) % (SIDE + 1) : height)) : row)))
    setWrong(null)
  }
  const check = () => {
    const result = wrongViews(board, mission.board)
    setWrong(result)
    if (result.length) setFailed(failed + 1)
  }
  const next = () => {
    setRows([...rows, [mission.name, failed + 1, picked === answer ? 'Đúng' : 'Sai', blockPoints(failed, picked === answer)]])
    if (index + 1 === BLOCK_MISSIONS.length) { setTimes({ ...times, end: Date.now() }); return }
    setIndex(index + 1); setBoard(emptyBoard()); setWrong(null); setFailed(0); setPicked(null)
  }
  const restart = () => { setIndex(0); setBoard(emptyBoard()); setWrong(null); setFailed(0); setPicked(null); setRows([]); setTimes({ start: Date.now(), end: null }) }
  const Picture = kind === 'iso' ? IsometricPicture : ObliquePicture

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <LabHeader title="Xếp khối trục đo" lesson={LESSON} lessonId={LESSON_ID} task={done ? '' : mission.name}>{!done && <LabDots count={BLOCK_MISSIONS.length} at={index} />}</LabHeader>
      {done ? (
        <LabResult lab="block-building" title="Xếp khối trục đo" lesson={LESSON} lessonId={LESSON_ID} points={Math.round(rows.reduce((sum, row) => sum + row[3], 0) / rows.length)} seconds={Math.round((times.end - times.start) / 1000)} head={['Vật thể', 'Số lần kiểm tra', 'Câu hỏi', 'Điểm']} rows={rows} onRestart={restart} />
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section className="panel min-w-0 p-4">
            <h2 className="mb-2 text-lg font-bold text-slate-950">Xếp khối đúng với bản vẽ này</h2>
            <DrawingSheet shape={target} views={views} label="Ba hình chiếu của vật thể cần xếp" />
          </section>
          <section className="panel min-w-0 space-y-4 p-4">
            <div className="flex min-h-40 flex-col justify-end">
              {board.flat().some(Boolean)
                ? <Picture shape={shape} unit={26} arrow={false} label={`Hình chiếu trục đo ${KIND_NAMES[kind]} của khối đang xếp`} />
                : <p className="m-auto text-sm text-slate-500">Bấm ô bên dưới để đặt khối đầu tiên.</p>}
              <p className="mt-1 text-center text-xs text-slate-600">Trục đo {KIND_NAMES[kind]}</p>
            </div>
            {built ? (
              <>
                <LabNotice good>Khớp cả ba hình chiếu.</LabNotice>
                <LabQuestion text={`Mỗi ô 10 mm. ${ask.edge[0].toUpperCase()}${ask.edge.slice(1)} ${EDGE_MM} mm của khối vẽ dài bao nhiêu trên hình trục đo ${KIND_NAMES[kind]}?`} options={ask.options.map((value) => `${value} mm`)} answer={answer} picked={picked} onPick={setPicked}
                  why={kind === 'iso' ? 'Vuông góc đều: p = q = r = 1.' : `Xiên góc cân: p = r = 1, q = 0,5; chỉ chiều rộng (trục O′y′) giảm một nửa.`} />
                {picked !== null && <button type="button" className="primary-button w-full" onClick={next}>{index + 1 < BLOCK_MISSIONS.length ? 'Vật tiếp theo' : 'Xem kết quả'}</button>}
              </>
            ) : (
              <>
                <div role="group" aria-label="Bàn xếp nhìn từ trên" className="mx-auto w-full max-w-60">
                  <div className="grid grid-cols-3 gap-1.5">
                    {[2, 1, 0].flatMap((y) => [0, 1, 2].map((x) => <button key={`${x}${y}`} type="button" aria-label={`Cột ${x + 1}, hàng ${y + 1} từ trước, cao ${board[y][x]}`} onClick={() => stack(x, y)} className={`aspect-square rounded-md border-2 text-xl font-bold ${['border-slate-300 bg-white text-slate-400', 'border-blue-300 bg-blue-50 text-blue-950', 'border-blue-500 bg-blue-200 text-blue-950', 'border-blue-800 bg-blue-700 text-white'][board[y][x]]}`}>{board[y][x]}</button>))}
                  </div>
                  <p className="mt-1 text-center text-xs text-slate-600">▲ phía trước · số là số khối chồng lên</p>
                </div>
                {wrong && <LabNotice>Chưa khớp: {wrong.join(', ').toLowerCase()}.</LabNotice>}
                <button type="button" className="primary-button w-full" disabled={Boolean(wrong) || board.flat().every((height) => !height)} onClick={check}>Kiểm tra</button>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  )
}
