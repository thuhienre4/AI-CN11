import { useState } from 'react'
import { AirVent, Apple, ArrowRight, BellRing, Cpu, CupSoda, Flame, Lightbulb, Plug, Snowflake, Sun, Thermometer, Undo2, Volume1, Volume2 } from 'lucide-react'
import { LabDots, LabHeader, LabNotice, LabResult } from '../components/lab/LabParts'
import { HOME_MISSIONS, INPUTS, OUTPUTS, checkHome, homePoints } from '../simulations/smartHome'

const LESSON = 'Bài 2. Hệ thống kĩ thuật'
const LESSON_ID = 100102
const ICONS = { power: Plug, sound: Volume1, detect: Flame, sun: Sun, air: AirVent, fruit: Apple, loud: Volume2, heat: Thermometer, lamp: Lightbulb, smoothie: CupSoda, alarm: BellRing, cool: Snowflake }
const EMPTY = { input: null, output: null, loop: null }

function Slot({ name, item, right }) {
  const Icon = item && ICONS[item.id]
  const tone = right === undefined ? (item ? 'border-slate-900 bg-white' : 'border-dashed border-slate-400 bg-slate-50') : right ? 'border-emerald-600 bg-emerald-50' : 'border-red-500 bg-red-50'
  return (
    <div className={`grid min-h-28 min-w-0 flex-1 place-items-center rounded-xl border-2 p-2 text-center ${tone}`}>
      <div><span className="text-xs font-semibold text-slate-600">{name}</span>{Icon ? <><Icon size={34} className="mx-auto my-1 text-slate-900" /><p className="text-xs font-semibold sm:text-sm">{item.name}</p></> : <p className="py-3 text-2xl text-slate-400" aria-label="chưa chọn">?</p>}</div>
    </div>
  )
}

function Parts({ name, items, value, onPick, locked }) {
  return (
    <div role="group" aria-label={name}>
      <p className="mb-2 text-sm font-semibold text-slate-700">{name}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {items.map((item) => {
          const Icon = ICONS[item.id]
          return <button key={item.id} type="button" disabled={locked} aria-pressed={value === item.id} onClick={() => onPick(item.id)} className={`grid min-h-20 place-items-center rounded-lg border-2 p-2 text-xs font-semibold ${value === item.id ? 'border-blue-700 bg-blue-50 text-blue-950' : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400'}`}><Icon size={26} className="mb-1" />{item.name}</button>
        })}
      </div>
    </div>
  )
}

export default function SmartHomeLab() {
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState(EMPTY)
  const [check, setCheck] = useState(null)
  const [results, setResults] = useState([])
  const [times, setTimes] = useState({ start: Date.now(), end: null })
  const mission = HOME_MISSIONS[index]
  const done = times.end !== null
  const asksLoop = mission.loop !== null
  const ready = choice.input && choice.output && (!asksLoop || choice.loop !== null)
  const run = () => {
    const result = checkHome(mission, choice)
    setCheck(result)
    setResults([...results, result])
  }
  const next = () => {
    if (index + 1 === HOME_MISSIONS.length) { setTimes({ ...times, end: Date.now() }); return }
    setIndex(index + 1); setChoice(EMPTY); setCheck(null)
  }
  const restart = () => { setIndex(0); setChoice(EMPTY); setCheck(null); setResults([]); setTimes({ start: Date.now(), end: null }) }
  const answer = `${INPUTS.find((item) => item.id === mission.input).name} → ${OUTPUTS.find((item) => item.id === mission.output).name}.`

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <LabHeader title="Ghép hệ thống kĩ thuật" lesson={LESSON} lessonId={LESSON_ID} task={done ? '' : mission.name}>{!done && <LabDots count={HOME_MISSIONS.length} at={index} />}</LabHeader>
      {done ? (
        <LabResult lab="smart-home" title="Ghép hệ thống kĩ thuật" lesson={LESSON} lessonId={LESSON_ID} points={homePoints(results)} seconds={Math.round((times.end - times.start) / 1000)} head={['Hệ thống', 'Phần đúng']} rows={results.map((item, at) => [HOME_MISSIONS[at].name, `${item.right}/${item.total}`])} onRestart={restart} />
      ) : (
        <section className="panel mt-4 space-y-5 p-5">
          <h2 className="text-center text-xl font-bold text-slate-950">{mission.goal}</h2>
          <div className="flex items-center gap-1 sm:gap-3">
            <Slot name="Đầu vào" item={INPUTS.find((item) => item.id === choice.input)} right={check?.parts.input} />
            <ArrowRight aria-hidden="true" className="shrink-0 text-slate-500" />
            <div className="grid min-h-28 min-w-0 flex-1 place-items-center rounded-xl border-2 border-slate-900 bg-slate-900 p-2 text-center text-white"><div><span className="text-xs font-semibold text-slate-300">Bộ phận xử lí</span><Cpu size={34} className="mx-auto my-1" /><p className="text-xs font-semibold sm:text-sm">{mission.processor}</p></div></div>
            <ArrowRight aria-hidden="true" className="shrink-0 text-slate-500" />
            <Slot name="Đầu ra" item={OUTPUTS.find((item) => item.id === choice.output)} right={check?.parts.output} />
          </div>
          {choice.loop && <p className="flex items-center justify-center gap-2 rounded-md border-2 border-dashed border-blue-400 py-1 text-sm font-semibold text-blue-900"><Undo2 size={16} />Tín hiệu phản hồi</p>}
          <Parts name="Chọn đầu vào" items={INPUTS} value={choice.input} locked={Boolean(check)} onPick={(input) => setChoice({ ...choice, input })} />
          <Parts name="Chọn đầu ra" items={OUTPUTS} value={choice.output} locked={Boolean(check)} onPick={(output) => setChoice({ ...choice, output })} />
          {asksLoop && (
            <div role="group" aria-label="Loại mạch" className="grid grid-cols-2 gap-2">
              {[[true, 'Mạch kín', 'có phản hồi'], [false, 'Mạch hở', 'không phản hồi']].map(([value, name, note]) => <button key={name} type="button" disabled={Boolean(check)} aria-pressed={choice.loop === value} onClick={() => setChoice({ ...choice, loop: value })} className={`min-h-14 rounded-lg border-2 px-3 text-sm font-bold ${check && value === mission.loop ? 'border-emerald-600 bg-emerald-50' : check && choice.loop === value ? 'border-red-500 bg-red-50' : choice.loop === value ? 'border-blue-700 bg-blue-50' : 'border-slate-200 bg-white hover:border-slate-400'}`}>{name}<span className="block text-xs font-normal text-slate-600">{note}</span></button>)}
            </div>
          )}
          {check && <LabNotice good={check.correct}>{!check.correct && <strong>Đáp án: {answer} </strong>}{mission.why}</LabNotice>}
          {check
            ? <button type="button" className="primary-button w-full" onClick={next}>{index + 1 < HOME_MISSIONS.length ? 'Hệ thống tiếp theo' : 'Xem kết quả'}</button>
            : <button type="button" className="primary-button w-full" disabled={!ready} onClick={run}>Chạy thử</button>}
        </section>
      )}
    </main>
  )
}
