import { useMemo, useState } from 'react'
import { ROUND_POINTS, shuffled } from '../../data/chapterGames'

/** Pair each name with its description: choose a name, then a description. A pair right at the first try scores. */
export default function MatchRound({ round, onDone }) {
  const names = useMemo(() => shuffled(round.items, `${round.id}-names`), [round])
  const notes = useMemo(() => shuffled(round.items, `${round.id}-notes`), [round])
  const [selected, setSelected] = useState(null)
  const [matched, setMatched] = useState([])
  const [missed, setMissed] = useState([]) // names that had a wrong attempt
  const [wrongNote, setWrongNote] = useState(null)
  const done = matched.length === round.items.length
  const score = Math.round((ROUND_POINTS * matched.filter((item) => !missed.includes(item)).length) / round.items.length)

  const pickNote = (item) => {
    if (!selected || matched.includes(item)) return
    if (item === selected) {
      setMatched([...matched, item])
      setSelected(null)
      setWrongNote(null)
    } else {
      if (!missed.includes(selected)) setMissed([...missed, selected])
      setWrongNote(item)
    }
  }

  return (
    <div>
      <p className="text-sm font-semibold text-slate-700">{round.prompt}</p>
      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="space-y-2">
          {names.map((item) => (
            <button
              key={item.name}
              type="button"
              aria-pressed={selected === item}
              disabled={matched.includes(item)}
              onClick={() => { setSelected(item); setWrongNote(null) }}
              className={`w-full rounded-lg border px-3 py-2 text-left text-sm font-semibold transition ${
                matched.includes(item) ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : selected === item ? 'border-blue-500 bg-blue-50 text-blue-900' : 'border-slate-300 bg-white text-slate-800 hover:border-blue-400'
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {notes.map((item) => (
            <button
              key={item.note}
              type="button"
              disabled={matched.includes(item) || !selected}
              onClick={() => pickNote(item)}
              className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition ${
                matched.includes(item) ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : wrongNote === item ? 'border-rose-400 bg-rose-50 text-rose-900' : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400 disabled:hover:border-slate-200'
              }`}
            >
              {matched.includes(item) && <strong className="mr-1">{item.name}:</strong>}
              {item.note}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {!done && <span className="text-sm text-slate-600">{selected ? `Chọn mô tả đúng cho “${selected.name}”.` : 'Chọn một mục ở cột trái.'}</span>}
        {wrongNote && <span role="status" className="text-sm font-semibold text-rose-700">Chưa đúng, thử mô tả khác.</span>}
        {done && (
          <>
            <span role="status" className="text-sm font-bold text-slate-700">Điểm vòng này: {score}/{ROUND_POINTS}</span>
            <button type="button" className="primary-button" onClick={() => onDone(score)}>Tiếp tục</button>
          </>
        )}
      </div>
    </div>
  )
}
