import { useMemo, useState } from 'react'
import { ROUND_POINTS, shuffled } from '../../data/chapterGames'

/**
 * Put the steps in order by tapping them one after another. The first check scores the round (points for
 * every step already in its place); the student then fixes the rest and reads why each step sits where it does.
 */
export default function SequenceRound({ round, onDone }) {
  const pool = useMemo(() => shuffled(round.items, round.id), [round])
  const [order, setOrder] = useState([])
  const [checked, setChecked] = useState(null) // per position: true / false after a check
  const [score, setScore] = useState(null)
  const solved = checked?.length === round.items.length && checked.every(Boolean)

  const add = (item) => {
    if (order.includes(item) || solved) return
    setOrder([...order, item])
    setChecked(null)
  }
  const removeFrom = (index) => {
    if (solved) return
    setOrder(order.slice(0, index))
    setChecked(null)
  }
  const check = () => {
    const result = order.map((item, index) => item === round.items[index])
    setChecked(result)
    if (score === null) setScore(Math.round((ROUND_POINTS * result.filter(Boolean).length) / round.items.length))
  }
  const keepCorrectPrefix = () => {
    const firstWrong = checked.findIndex((value) => !value)
    setOrder(order.slice(0, firstWrong))
    setChecked(null)
  }

  return (
    <div>
      <p className="text-sm font-semibold text-slate-700">{round.prompt}</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-slate-500">Các bước (bấm để xếp vào)</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {pool.map((item) => (
              <button
                key={item.name}
                type="button"
                disabled={order.includes(item) || solved}
                onClick={() => add(item)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-blue-500 disabled:opacity-30"
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-slate-500">Thứ tự của em (bấm một bước để gỡ từ đó trở đi)</p>
          <ol className="mt-2 space-y-2">
            {round.items.map((_, index) => {
              const item = order[index]
              const state = checked?.[index]
              return (
                <li
                  key={index}
                  className={`flex min-h-[44px] items-start gap-3 rounded-lg border px-3 py-2 text-sm ${
                    state === true ? 'border-emerald-400 bg-emerald-50' : state === false ? 'border-rose-400 bg-rose-50' : 'border-dashed border-slate-300 bg-white'
                  }`}
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-black">{index + 1}</span>
                  {item ? (
                    <button type="button" className="text-left" onClick={() => removeFrom(index)} disabled={solved}>
                      <span className="font-semibold text-slate-900">{item.name}</span>
                      {solved && <span className="block text-xs text-slate-600">{item.note}</span>}
                    </button>
                  ) : <span className="text-slate-400">…</span>}
                </li>
              )
            })}
          </ol>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {!solved && (
          <button type="button" className="primary-button disabled:opacity-50" disabled={order.length !== round.items.length || Boolean(checked)} onClick={check}>
            Kiểm tra
          </button>
        )}
        {checked && !solved && (
          <button type="button" className="secondary-button" onClick={keepCorrectPrefix}>Giữ phần đúng, xếp lại phần sai</button>
        )}
        {solved && <button type="button" className="primary-button" onClick={() => onDone(score)}>Tiếp tục</button>}
        {score !== null && (
          <span role="status" className="text-sm font-bold text-slate-700">
            Điểm vòng này: {score}/{ROUND_POINTS}{solved ? ' · Đã xếp đúng toàn bộ, đọc lại giải thích từng bước.' : ' · Sửa lại để xem giải thích.'}
          </span>
        )}
      </div>
    </div>
  )
}
