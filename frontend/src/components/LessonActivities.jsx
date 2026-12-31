import { useMemo, useState } from 'react'

const Card = ({ title, children }) => <section className="panel p-5"><h2 className="text-lg font-bold text-slate-950">{title}</h2>{children}</section>

function Flashcards({ cards }) {
  const [at, setAt] = useState(0)
  const [open, setOpen] = useState(false)
  const card = cards[at]
  const go = (step) => { setAt((at + step + cards.length) % cards.length); setOpen(false) }
  return (
    <Card title="Thẻ ghi nhớ">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={`mt-3 grid min-h-36 w-full place-items-center rounded-xl border-2 p-5 text-center transition ${open ? 'border-emerald-300 bg-emerald-50' : 'border-blue-200 bg-blue-50 hover:border-blue-500'}`}>
        <span><span className="block text-base font-bold leading-7 text-slate-950">{open ? card.back : card.front}</span><span className="mt-2 block text-xs text-slate-600">{open ? 'Bấm để xem lại câu hỏi' : 'Tự trả lời rồi bấm để lật'}</span></span>
      </button>
      <div className="mt-3 flex items-center justify-between gap-2">
        <button type="button" className="secondary-button" onClick={() => go(-1)}>Trước</button>
        <span className="text-sm font-semibold text-slate-600">{at + 1}/{cards.length}</span>
        <button type="button" className="secondary-button" onClick={() => go(1)}>Tiếp</button>
      </div>
    </Card>
  )
}

/** Tap a term, then its meaning. Right pairs stay; a wrong one shakes nothing and says try again. */
function Matching({ pairs, title }) {
  const [picked, setPicked] = useState(null)
  const [done, setDone] = useState([])
  const [missed, setMissed] = useState(null)
  // A fixed mix: the meaning never stands beside its own term
  const answers = useMemo(() => pairs.map((_, index) => (index * 2 + 1) % pairs.length).filter((value, index, all) => all.indexOf(value) === index), [pairs])
  const order = answers.length === pairs.length ? answers : pairs.map((_, index) => (index + 1) % pairs.length)
  const choose = (index) => {
    if (picked === null) return
    if (index === picked) { setDone([...done, index]); setMissed(null) } else setMissed(index)
    setPicked(null)
  }
  return (
    <Card title={title}>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="space-y-2" role="group" aria-label="Khái niệm">
          {pairs.map((pair, index) => <button key={pair.term} type="button" disabled={done.includes(index)} aria-pressed={picked === index} onClick={() => { setPicked(index); setMissed(null) }} className={`min-h-14 w-full rounded-lg border-2 px-3 py-2 text-left text-sm font-bold ${done.includes(index) ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : picked === index ? 'border-blue-700 bg-blue-50' : 'border-slate-200 bg-white'}`}>{pair.term}</button>)}
        </div>
        <div className="space-y-2" role="group" aria-label="Ý nghĩa">
          {order.map((index) => <button key={pairs[index].answer} type="button" disabled={done.includes(index)} onClick={() => choose(index)} className={`min-h-14 w-full rounded-lg border-2 px-3 py-2 text-left text-sm ${done.includes(index) ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : missed === index ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-white'}`}>{pairs[index].answer}</button>)}
        </div>
      </div>
      <p role="status" className="mt-3 text-sm font-semibold text-slate-700">{done.length === pairs.length ? '✓ Ghép đúng hết!' : missed !== null ? 'Chưa đúng, thử cặp khác.' : picked === null ? 'Chọn một ô bên trái.' : 'Chọn ý nghĩa bên phải.'}</p>
      {done.length === pairs.length && <button type="button" className="secondary-button mt-2" onClick={() => { setDone([]); setPicked(null) }}>Làm lại</button>}
    </Card>
  )
}

function Scenario({ scenario }) {
  const [picked, setPicked] = useState(null)
  return (
    <Card title="Tình huống">
      <p className="mt-2 font-semibold leading-7 text-slate-900">{scenario.prompt}</p>
      <div className="mt-3 grid gap-2">
        {scenario.options.map((option) => <button key={option.text} type="button" onClick={() => setPicked(option)} className={`min-h-11 rounded-lg border-2 px-3 py-2 text-left text-sm ${picked === option ? (option.correct ? 'border-emerald-500 bg-emerald-50' : 'border-red-400 bg-red-50') : 'border-slate-200 bg-white hover:border-blue-400'}`}>{option.text}</button>)}
      </div>
      {picked && <p role="status" className={`mt-3 rounded-lg p-3 text-sm leading-6 ${picked.correct ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'}`}>{picked.feedback}</p>}
    </Card>
  )
}

function Explain({ items }) {
  const [ticked, setTicked] = useState([])
  return (
    <Card title={`Tự giải thích · ${ticked.length}/${items.length}`}>
      <div className="mt-3 grid gap-2">
        {items.map((item) => (
          <label key={item} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-3 py-2 text-sm">
            <input type="checkbox" className="h-5 !min-h-0 w-5 shrink-0 rounded" checked={ticked.includes(item)} onChange={() => setTicked(ticked.includes(item) ? ticked.filter((value) => value !== item) : [...ticked, item])} />{item}
          </label>
        ))}
      </div>
    </Card>
  )
}

export default function LessonActivities({ activity }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {activity.flashcards.length > 0 && <Flashcards cards={activity.flashcards} />}
      {activity.matching.length > 1 && <Matching pairs={activity.matching} title={activity.matchTitle} />}
      {activity.scenario && <Scenario scenario={activity.scenario} />}
      {activity.explain.length > 0 && <Explain items={activity.explain} />}
    </div>
  )
}
