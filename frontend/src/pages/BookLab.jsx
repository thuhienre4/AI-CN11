import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import MissionLab, { BenchPanel, BenchPicture, CheckWork, Choices } from '../components/lab/MissionLab'
import { askedLesson } from '../hooks/useLabLesson'
import { VR_LABS } from '../data/vrLabs'
import { LabNotice } from '../components/lab/LabParts'
import { PickScene, Realistic, SetScene, StepScene } from '../components/lab/BookScenes'
import { BreakerPicture, CaliperPicture, ClassroomDiagram, FilePicture, FrameDrawing, SupportDrawing, WiringBoard } from '../components/lab/BookDrawings'
import {
  BOOK_LABS, BREAKERS, CLOTHES, COST_ITEMS, COST_TOTAL, FISH_PLAN, TERMINAL_NAMES, checkBreaker, checkCaliper, checkCost, checkField, checkFile,
  checkLabel, checkPlan, checkSet, checkWires, judgeStep, planCost, runCircuit, stepChoices,
} from '../simulations/thcsBookLabs'

// The source names a page of the lab's own book, so it is left out when another grade borrows the lab (?bai=)
const Source = ({ children }) => {
  const { pathname, search } = useLocation()
  const asked = askedLesson(pathname, search)
  const own = VR_LABS.find((lab) => lab.to === pathname)
  if (asked && own && Math.floor(asked / 10000) !== own.grade) return null
  return <p className="mt-3 text-xs text-slate-600">SGK: {children}</p>
}
const money = (value) => value.toLocaleString('vi-VN')
const field = 'min-h-11 w-full rounded-lg border-2 border-slate-300 bg-white px-3 text-base font-semibold text-slate-950'

function StepsBench({ mission, solved, solve, miss, foot }) {
  const [done, setDone] = useState([])
  const [hint, setHint] = useState('')
  const press = (id) => {
    const { good, text } = judgeStep(mission, done, id)
    if (!good) { setHint(text); miss(); return }
    setHint('')
    setDone([...done, id])
    if (done.length + 1 === mission.steps.length) solve('Đúng trình tự')
  }
  return (
    <>
      <BenchPicture><StepScene mission={mission} done={done} /><Source>{mission.source}</Source></BenchPicture>
      <BenchPanel mission={mission}>
        {done.length > 0 && <ol className="space-y-1 text-sm font-semibold text-emerald-900">{done.map((id, index) => <li key={id}>{index + 1}. {mission.steps[index][1]}</li>)}</ol>}
        {!solved && <Choices wide label={`Bước ${done.length + 1}: làm gì?`} options={stepChoices(mission).filter(([id]) => !done.includes(id))} onChange={press} />}
        {hint && <LabNotice>{hint}</LabNotice>}
        {solved && <LabNotice good>Đúng trình tự.</LabNotice>}
        {foot}
      </BenchPanel>
    </>
  )
}

function PickBench({ mission, solved, solve, miss, foot }) {
  const [choice, setChoice] = useState(null)
  const [tried, setTried] = useState([])
  const option = mission.options.find(([id]) => id === choice)
  const press = (id) => {
    setChoice(id)
    if (id === mission.best) solve(mission.options.find(([key]) => key === id)[1])
    else if (!tried.includes(id)) { setTried([...tried, id]); miss() }
  }
  return (
    <>
      <BenchPicture><PickScene mission={mission} choice={choice} /><Source>{mission.source}</Source></BenchPicture>
      <BenchPanel mission={mission}>
        <Choices wide label="Em chọn" options={mission.options} value={choice} disabled={solved} onChange={press} />
        {option && <LabNotice good={solved}>{option[2]}</LabNotice>}
        {foot}
      </BenchPanel>
    </>
  )
}

/** State shared by the benches that are judged with a button: a change clears the last verdict. */
function useCheck({ solve, miss }) {
  const [problems, setProblems] = useState([])
  const judge = (found, summary) => { setProblems(found); if (found.length) miss(); else solve(summary) }
  return { problems, judge, clear: () => setProblems([]) }
}

function SetBench({ mission, solved, solve, miss, foot }) {
  const [chosen, setChosen] = useState([])
  const { problems, judge, clear } = useCheck({ solve, miss })
  const toggle = (id) => { clear(); setChosen(chosen.includes(id) ? chosen.filter((item) => item !== id) : [...chosen, id]) }
  return (
    <>
      <BenchPicture><SetScene mission={mission} chosen={chosen} /><Source>{mission.source}</Source></BenchPicture>
      <BenchPanel mission={mission}>
        <Choices label="Chọn các thứ cần" options={mission.items} value={chosen} disabled={solved} onChange={toggle} />
        <CheckWork problems={problems} solved={solved} good={mission.good} disabled={!chosen.length} onCheck={() => judge(checkSet(mission, chosen), `Chọn đúng ${mission.need.length} thứ`)} />
        {foot}
      </BenchPanel>
    </>
  )
}

const SYMBOLS = {
  machine: <><path d="M4 14Q10 20 16 14T28 14T40 14T52 14L46 42H10Z" /><text x="28" y="36" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a" stroke="none">40</text></>,
  hand: <><path d="M4 14Q10 20 16 14T28 14T40 14T52 14L46 42H10Z" /><path d="M20 4L30 30M26 2L35 27M33 4L40 26" strokeWidth="4" stroke="#b45309" /></>,
  dry: <><circle cx="28" cy="26" r="18" /><text x="28" y="32" textAnchor="middle" fontSize="17" fontWeight="700" fill="#0f172a" stroke="none">P</text></>,
  tumble: <><rect x="8" y="6" width="40" height="38" /><circle cx="28" cy="25" r="15" /></>,
  line: <><rect x="8" y="6" width="40" height="38" /><circle cx="28" cy="25" r="15" /><path d="M6 4L50 46M50 4L6 46" stroke="#b91c1c" /></>,
}
const iron = (dots) => <><path d="M4 40H52L46 16H20M10 24Q4 30 4 40M10 24H48" />{dots ? Array.from({ length: dots }, (_, index) => <circle key={index} cx={28 + (index - (dots - 1) / 2) * 9} cy="32" r="2.6" fill="#0f172a" />) : <path d="M6 10L50 46M50 10L6 46" stroke="#b91c1c" />}</>
const Symbol = ({ id }) => <g fill="none" stroke="#0f172a" strokeWidth="2.5">{typeof id === 'number' ? iron(id) : SYMBOLS[id]}</g>

function LabelBench({ mission, solved, solve, miss, foot }) {
  const [picks, setPicks] = useState({})
  const { problems, judge, clear } = useCheck({ solve, miss })
  const set = (key) => (id) => { clear(); setPicks({ ...picks, [key]: id }) }
  const { wash, drying, iron: heat } = mission.want
  return (
    <>
      <BenchPicture>
        <svg role="img" aria-label={`${mission.name} và nhãn có ba kí hiệu: giặt, sấy, là`} viewBox="0 0 350 290" className="mx-auto max-h-[46vh] w-full rounded-lg bg-slate-50">
          <defs>
            <filter id="weave" x="-5%" y="-5%" width="110%" height="115%">
              <feTurbulence type="fractalNoise" baseFrequency="0.022 0.007" numOctaves="2" seed="4" result="folds" />
              <feDiffuseLighting in="folds" surfaceScale="5" lightingColor="#ffffff" result="light"><feDistantLight azimuth="235" elevation="58" /></feDiffuseLighting>
              <feComposite in="light" in2="SourceGraphic" operator="in" result="lit" /><feBlend in="SourceGraphic" in2="lit" mode="multiply" result="cloth" />
              <feDropShadow in="cloth" dx="2" dy="5" stdDeviation="5" floodOpacity="0.35" />
            </filter>
          </defs>
          <g filter="url(#weave)"><path d="M120 20L70 45L30 115L70 138L90 108V190H260V108L280 138L320 115L280 45L230 20Q175 52 120 20Z" fill={mission.colour} /></g>
          <path d="M120 20Q175 52 230 20M126 27Q175 58 224 27M76 52Q92 80 90 108M274 52Q258 80 260 108M36 106L75 129M314 106L275 129" fill="none" stroke="#334155" strokeOpacity=".45" strokeWidth="1.5" />
          <rect x="50" y="160" width="250" height="118" rx="8" fill="#fff" stroke="#334155" strokeWidth="2" /><text x="175" y="184" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">Nhãn áo</text>
          {[wash, drying, heat].map((id, index) => <g key={index} transform={`translate(${68 + index * 76} 198) scale(1.2)`}><Symbol id={id} /></g>)}
        </svg>
        <details className="mt-3 rounded-lg border border-slate-200 p-3 text-sm">
          <summary className="cursor-pointer font-semibold text-slate-900">Bảng kí hiệu</summary>
          <ul className="mt-2 grid grid-cols-2 gap-2">{[...CLOTHES.wash, ...CLOTHES.drying, ...CLOTHES.iron].map(([id, text]) => <li key={id} className="flex items-center gap-2"><svg viewBox="0 0 56 50" className="h-9 w-10 shrink-0" aria-hidden="true"><Symbol id={id} /></svg>{text}</li>)}</ul>
        </details>
        <Source>{mission.source}</Source>
      </BenchPicture>
      <BenchPanel mission={mission}>
        <Choices label="Giặt" options={CLOTHES.wash} value={picks.wash} disabled={solved} onChange={set('wash')} />
        <Choices label="Làm khô" options={CLOTHES.drying} value={picks.drying} disabled={solved} onChange={set('drying')} />
        <Choices label="Là" options={CLOTHES.iron} value={picks.iron} disabled={solved} onChange={set('iron')} />
        <CheckWork problems={problems} solved={solved} good="Đúng theo nhãn áo." disabled={Object.keys(picks).length < 3} onCheck={() => judge(checkLabel(mission, picks), 'Đọc đúng ba kí hiệu')} />
        {foot}
      </BenchPanel>
    </>
  )
}

const FISH = { guppy: [10, '#0ea5e9', 0.55], gold: [4, '#f97316', 0.9], dragon: [1, '#dc2626', 2] }
function PlanBench({ mission, solved, solve, miss, foot }) {
  const [picks, setPicks] = useState({})
  const { problems, judge, clear } = useCheck({ solve, miss })
  const cost = planCost(picks)
  const width = { small: 150, medium: 220, large: 310 }[picks.tank] || 0
  const [count, colour, size] = FISH[picks.fish] || [0]
  const left = 175 - width / 2
  return (
    <>
      <BenchPicture>
        <Realistic scene="aquarium" state={{ tank: picks.tank, fish: picks.fish, filter: picks.filter }} label={width ? 'Bể cá em chọn' : 'Chưa chọn bể'} flat={<svg role="img" aria-label={width ? 'Bể cá em chọn' : 'Chưa chọn bể'} viewBox="0 0 350 250" className="mx-auto max-h-[40vh] w-full rounded-lg bg-slate-50">
          <rect y="205" width="350" height="45" fill="#d6b48a" />
          {width > 0 && <><rect x={left} y={205 - width * 0.55} width={width} height={width * 0.55} fill="#bae6fd" stroke="#0369a1" strokeWidth="4" /><rect x={left + 3} y="193" width={width - 6} height="10" fill="#fde68a" /></>}
          {width > 0 && Array.from({ length: count }, (_, index) => <g key={index} transform={`translate(${left + width * (count === 1 ? 0.5 : 0.15 + (index % 4) * 0.22)} ${205 - width * (count === 1 ? 0.28 : 0.42 - Math.floor(index / 4) * 0.13)}) scale(${size})`}><ellipse rx="13" ry="7" fill={colour} /><path d="M10 0L22 -8V8Z" fill={colour} /></g>)}
          {width > 0 && picks.filter && picks.filter !== 'none' && <><rect x={left + width - 18} y={199 - width * 0.55} width="26" height="40" rx="4" fill="#334155" />{[0, 14, 28].map((y) => <circle key={y} cx={left + width - 26} cy={180 - y} r="4" fill="#fff" stroke="#0369a1" />)}</>}
          {!width && <text x="175" y="120" textAnchor="middle" fontSize="16" fontWeight="700" fill="#475569">Chọn bể và cá</text>}
        </svg>} />
        <p className={`mt-3 text-lg font-bold ${cost > mission.budget ? 'text-red-800' : 'text-slate-950'}`}>{money(cost)}/{money(mission.budget)} nghìn đồng</p>
        <Source>{mission.source}</Source>
      </BenchPicture>
      <BenchPanel mission={mission}>
        {Object.entries(FISH_PLAN).map(([key, { label, options }]) => <Choices key={key} label={label} options={options.map(([id, text, price]) => [id, `${text}${price && !['food', 'care'].includes(key) ? ` · ${money(price)} nghìn` : ''}`])} value={picks[key]} disabled={solved} onChange={(id) => { clear(); setPicks({ ...picks, [key]: id }) }} />)}
        <CheckWork problems={problems} solved={solved} good="Kế hoạch hợp lí, đủ tiền cho cả năm." onCheck={() => judge(checkPlan(mission, picks), `${money(cost)} nghìn đồng`)} />
        {foot}
      </BenchPanel>
    </>
  )
}

function ReadBench({ mission, solved, solve, miss, foot }) {
  const [picks, setPicks] = useState({})
  const { problems, judge, clear } = useCheck({ solve, miss })
  const Drawing = mission.scene === 'support' ? SupportDrawing : FrameDrawing
  const check = () => judge(mission.fields.filter((item) => !checkField(item, picks[item[0]])).map(([, label]) => `Đọc lại: ${label}.`), `Đọc đúng ${mission.fields.length} nội dung`)
  return (
    <>
      <BenchPicture><Drawing /><Source>{mission.source} (vẽ lại)</Source></BenchPicture>
      <BenchPanel mission={mission}>
        {mission.fields.map(([id, label, options]) => <Choices key={id} label={label} options={options.map((text, index) => [index, text])} value={picks[id]} disabled={solved} onChange={(index) => { clear(); setPicks({ ...picks, [id]: index }) }} />)}
        <CheckWork problems={problems} solved={solved} good="Đọc đúng bản vẽ." disabled={Object.keys(picks).length < mission.fields.length} onCheck={check} />
        {foot}
      </BenchPanel>
    </>
  )
}

function CaliperBench({ mission, solved, solve, miss, foot }) {
  const [text, setText] = useState('')
  const { problems, judge, clear } = useCheck({ solve, miss })
  const check = () => { const problem = checkCaliper(mission, text); judge(problem ? [problem] : [], `${text} mm`) }
  return (
    <>
      <BenchPicture><CaliperPicture value={mission.value} /><Source>{mission.source}</Source></BenchPicture>
      <BenchPanel mission={mission}>
        <ol className="list-decimal space-y-1 pl-5 text-sm leading-6 text-slate-800"><li>Phần nguyên: vạch thước chính ngay bên trái vạch 0 của du xích.</li><li>Phần lẻ: vạch du xích nào thẳng hàng với một vạch thước chính?</li></ol>
        <label className="block text-sm font-semibold text-slate-700">Chiều rộng (mm)<input inputMode="decimal" className={`mt-1 ${field}`} value={text} disabled={solved} onChange={(event) => { clear(); setText(event.target.value) }} /></label>
        <CheckWork problems={problems} solved={solved} good="Đọc đúng thước cặp." disabled={!text.trim()} onCheck={check} />
        {foot}
      </BenchPanel>
    </>
  )
}

function FileBench({ mission, solved, solve, miss, foot }) {
  const [size, setSize] = useState(mission.start)
  const [shown, setShown] = useState(true)
  const { problems, judge, clear } = useCheck({ solve, miss })
  const short = size < mission.want - mission.slack - 1e-9
  const cut = (amount) => { clear(); setShown(false); setSize(Math.round((size - amount) * 10) / 10) }
  const check = () => { const problem = checkFile(mission, size); setShown(true); judge(problem ? [problem] : [], `${money(size)} mm`) }
  return (
    <>
      <BenchPicture><Realistic scene="filing" state={{ size, want: mission.want }} label={shown ? `Chi tiết dài ${money(size)} mm` : 'Chi tiết kẹp trên ê tô, chưa đo'} caption={shown ? `${money(size)} mm` : 'Chưa đo. Vạch đỏ: 50 mm'} flat={<FilePicture size={size} want={mission.want} shown={shown} />} /><Source>{mission.source}</Source></BenchPicture>
      <BenchPanel mission={mission}>
        {!solved && (
          <div className="grid gap-2 sm:grid-cols-2">
            {mission.strokes.map(([id, label, amount]) => <button key={id} type="button" className="secondary-button" disabled={size < 46} onClick={() => cut(amount)}>{label} (−{money(amount)} mm)</button>)}
            <button type="button" className="secondary-button" onClick={() => { clear(); setShown(true) }}>Đo bằng thước cặp</button>
            <button type="button" className="secondary-button" onClick={() => { clear(); setShown(true); setSize(mission.start) }}>Lấy phôi mới</button>
          </div>
        )}
        {shown && short && !problems.length && <LabNotice>Chi tiết đã hụt. Cần lấy phôi mới.</LabNotice>}
        <CheckWork label="Nộp chi tiết" problems={problems} solved={solved} good={`Đạt: ${money(size)} mm.`} onCheck={check} />
        {foot}
      </BenchPanel>
    </>
  )
}

function WiresBench({ mission, solved, solve, miss, foot }) {
  const [wires, setWires] = useState([])
  const [picked, setPicked] = useState(null)
  const [position, setPosition] = useState(mission.positions[0][0])
  const [powered, setPowered] = useState(false)
  const { problems, judge, clear } = useCheck({ solve, miss })
  const change = (next) => { clear(); setPowered(false); setPicked(null); setWires(next) }
  const tap = (id) => {
    if (picked === null) { setPicked(id); return }
    if (picked === id) { setPicked(null); return }
    const same = ([a, b]) => (a === picked && b === id) || (a === id && b === picked)
    change(wires.some(same) ? wires.filter((wire) => !same(wire)) : [...wires, [picked, id]])
  }
  const now = powered ? runCircuit(mission, wires, position) : { lit: [], short: false }
  const check = () => { setPicked(null); setPowered(true); judge(checkWires(mission, wires), `Đúng mạch, ${wires.length} dây`) }
  return (
    <>
      <BenchPicture>
        <WiringBoard mission={mission} names={TERMINAL_NAMES} wires={wires} position={position} lit={now.short ? [] : now.lit} blown={now.short} picked={picked} onPick={tap} disabled={solved} />
        <Source>{mission.source}</Source>
      </BenchPicture>
      <BenchPanel mission={mission}>
        <p className="text-sm leading-6 text-slate-800">{picked ? `Đang giữ dây ở: ${TERMINAL_NAMES[picked]}. Chạm đầu còn lại.` : 'Chạm hai đầu nối để nối dây. Chạm lại để gỡ.'}</p>
        <Choices label="Công tắc" options={mission.positions.map(([id, label]) => [id, label])} value={position} onChange={setPosition} />
        {!solved && <div className="flex flex-wrap gap-2"><button type="button" className="secondary-button" disabled={!wires.length} onClick={() => change(wires.slice(0, -1))}>Gỡ dây cuối</button><button type="button" className="secondary-button" disabled={!wires.length} onClick={() => change([])}>Gỡ hết</button></div>}
        <CheckWork label="Đóng điện thử" problems={problems} solved={solved} good="Mạch chạy đúng. Gạt công tắc để xem." disabled={!wires.length} onCheck={check} />
        {foot}
      </BenchPanel>
    </>
  )
}

function BreakerBench({ mission, solved, solve, miss, foot }) {
  const [amps, setAmps] = useState(null)
  const { problems, judge, clear } = useCheck({ solve, miss })
  const check = () => { const problem = checkBreaker(mission, amps); judge(problem ? [problem] : [], `${amps} A`) }
  const trips = problems.some((text) => text.startsWith('Nhỏ'))
  return (
    <>
      <BenchPicture><Realistic scene="breaker" state={{ amps, watts: mission.watts, trips }} label={amps ? `Aptomat ${amps} A, đồ dùng ${mission.watts} W${trips ? ', đã ngắt' : ''}` : 'Chưa chọn aptomat'} caption={trips ? 'Aptomat đã ngắt' : ''} flat={<BreakerPicture amps={amps} watts={mission.watts} trips={trips} />} /><Source>{mission.source}</Source></BenchPicture>
      <BenchPanel mission={mission}>
        <ol className="list-decimal space-y-1 pl-5 text-sm leading-6 text-slate-800"><li>Dòng điện: I = P : U, với U = 220 V.</li><li>Dự phòng: nhân với 1,3.</li><li>Chọn cỡ gần nhất, không nhỏ hơn kết quả.</li></ol>
        <Choices label="Aptomat" options={BREAKERS.map((size) => [size, `${size} A`])} value={amps} disabled={solved} onChange={(size) => { clear(); setAmps(size) }} />
        <CheckWork problems={problems} solved={solved} good="Đúng cỡ." disabled={!amps} onCheck={check} />
        {foot}
      </BenchPanel>
    </>
  )
}

function CostBench({ mission, solved, solve, miss, foot }) {
  const [values, setValues] = useState({})
  const { problems, judge, clear } = useCheck({ solve, miss })
  const total = mission.part === 'total'
  const items = COST_ITEMS.filter((item) => mission.items.includes(item.id))
  const set = (id) => (event) => { clear(); setValues({ ...values, [id]: event.target.value }) }
  const filled = total ? values.total?.trim() : mission.items.every((id) => values[id]?.trim())
  const input = (id, label) => <input aria-label={label} inputMode="numeric" className={field} value={values[id] || ''} disabled={solved} onChange={set(id)} />
  return (
    <>
      <BenchPicture><ClassroomDiagram /><Source>{mission.source}</Source></BenchPicture>
      <BenchPanel mission={mission}>
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-slate-300 text-slate-600"><th className="py-2 pr-2">Tên</th><th className="w-24 py-2 pr-2">Số lượng</th>{total && <th className="py-2 text-right">Đơn giá (đ)</th>}</tr></thead>
          <tbody>{items.map((item) => <tr key={item.id} className="border-b border-slate-100"><td className="py-2 pr-2 font-semibold">{item.name}</td><td className="py-2 pr-2">{total ? `${item.count} ${item.unit}` : <span className="flex items-center gap-2">{input(item.id, item.name)}{item.unit}</span>}</td>{total && <td className="py-2 text-right">{money(item.price)}</td>}</tr>)}</tbody>
        </table>
        {total && <label className="block text-sm font-semibold text-slate-700">Tổng chi phí (đồng){input('total', 'Tổng chi phí (đồng)')}</label>}
        <CheckWork problems={problems} solved={solved} good={total ? `Đúng: ${money(COST_TOTAL)} đồng.` : 'Bảng kê đúng.'} disabled={!filled} onCheck={() => judge(checkCost(mission, values), total ? `${money(COST_TOTAL)} đồng` : 'Bảng kê đúng')} />
        {foot}
      </BenchPanel>
    </>
  )
}

const BENCHES = { steps: StepsBench, pick: PickBench, set: SetBench, label: LabelBench, plan: PlanBench, read: ReadBench, caliper: CaliperBench, file: FileBench, wires: WiresBench, breaker: BreakerBench, cost: CostBench }
function Bench(props) {
  const Kind = BENCHES[props.mission.kind]
  return <Kind {...props} />
}

export default function BookLab({ lab }) {
  const { title, lessonId, missions, note } = BOOK_LABS[lab]
  return <MissionLab lab={`sgk-${lab}`} title={title} lessonId={lessonId} missions={missions} bench={Bench} note={note} />
}
