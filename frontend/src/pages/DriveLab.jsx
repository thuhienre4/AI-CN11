import { useState } from 'react'
import MissionLab, { BenchPanel, BenchPicture, CheckWork, Choices } from '../components/lab/MissionLab'
import { DRIVE_MISSIONS, checkDrive, outputSpeed, sameDirection } from '../simulations/thcsLabs'

function Wheel({ x, r, teeth, speed, back, colour, label }) {
  // Real speeds are too fast to watch: 60 rpm turns once in 4 seconds on screen, and nothing goes under half a second
  const seconds = Math.max(0.5, 240 / speed)
  return (
    <g transform={`translate(${x} 130)`}>
      <g className="motion-safe:animate-spin" style={{ animationDuration: `${seconds}s`, animationDirection: back ? 'reverse' : 'normal' }}>
        <circle r={r} fill={colour} stroke="#334155" strokeWidth={teeth ? 7 : 3} strokeDasharray={teeth ? `${(Math.PI * r) / teeth} ${(Math.PI * r) / teeth}` : undefined} />
        <circle r={r * 0.82} fill={colour} /><path d={`M0 0V${-r * 0.75}`} stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
      </g>
      <circle r="5" fill="#0f172a" /><text y={118} textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">{label}</text>
    </g>
  )
}

function Bench({ mission, solved, solve, miss, foot }) {
  const [first, setFirst] = useState(mission.first[0])
  const [second, setSecond] = useState(mission.second[0])
  const [idler, setIdler] = useState(false)
  const [problems, setProblems] = useState([])
  const speed = outputSpeed(mission, first, second)
  const largest = Math.max(...mission.first, ...mission.second)
  const radius = (size) => Math.max(20, (size / largest) * (mission.kind === 'gear' ? 58 : 74))
  const [a, b] = [radius(first), radius(second)]
  const middle = 26
  const gear = mission.kind === 'gear'
  const ax = gear ? 175 - (a + b + (idler ? 2 * middle : 0)) / 2 : 90
  const bx = gear ? ax + a + b + (idler ? 2 * middle : 0) : 265
  const teeth = (size) => (mission.unit === 'răng' ? size : 0)
  const change = (set) => (value) => { setProblems([]); set(value) }
  const check = () => {
    const found = checkDrive(mission, first, second, idler)
    setProblems(found)
    if (found.length) miss()
    else solve(`${first}/${second} ${mission.unit}, ${speed} vòng/phút`)
  }
  return (
    <>
      <BenchPicture>
        <svg role="img" aria-label={`Bánh vào ${first} ${mission.unit}, bánh ra ${second} ${mission.unit}${idler ? ', có bánh trung gian' : ''}`} viewBox="0 0 350 265" className="mx-auto max-h-[46vh] w-full">
          {!gear && [-1, 1].map((side) => <path key={side} d={`M${ax} ${130 + side * a}L${bx} ${130 + side * b}`} stroke="#0f172a" strokeWidth={mission.kind === 'chain' ? 5 : 8} strokeDasharray={mission.kind === 'chain' ? '9 5' : undefined} />)}
          <Wheel x={ax} r={a} teeth={teeth(first)} speed={mission.input} colour="#93c5fd" label="Bánh vào" />
          {idler && <Wheel x={ax + a + middle} r={middle} teeth={18} speed={(mission.input * first) / 18} back colour="#cbd5e1" label="" />}
          <Wheel x={bx} r={b} teeth={teeth(second)} speed={speed} back={!sameDirection(mission, idler)} colour="#fdba74" label="Bánh ra" />
        </svg>
        <p className="mt-2 text-center text-sm text-slate-600">Hình quay chậm hơn thật.</p>
      </BenchPicture>
      <BenchPanel mission={mission}>
        {mission.first.length > 1 && <Choices label="Bánh vào (dẫn)" disabled={solved} value={first} options={mission.first.map((size) => [size, `${size} ${mission.unit}`])} onChange={change(setFirst)} />}
        <Choices label={mission.id === 'bike' ? 'Líp (bánh ra)' : 'Bánh ra (bị dẫn)'} disabled={solved} value={second} options={mission.second.map((size) => [size, `${size} ${mission.unit}`])} onChange={change(setSecond)} />
        {mission.idler && <Choices label="Bánh trung gian" disabled={solved} value={idler} options={[[false, 'Không lắp'], [true, 'Lắp thêm một bánh']]} onChange={change(setIdler)} />}
        <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-800">Tốc độ bánh ra = tốc độ bánh vào × ({mission.unit === 'răng' ? 'số răng' : 'đường kính'} bánh vào : {mission.unit === 'răng' ? 'số răng' : 'đường kính'} bánh ra)</p>
        <CheckWork label="Cho chạy" problems={problems} solved={solved} good={`Bánh ra quay đúng ${mission.want} vòng/phút.`} onCheck={check} />
        {foot}
      </BenchPanel>
    </>
  )
}

export default function DriveLab() {
  return <MissionLab lab="drives" title="Bánh răng, dây đai, xích" lessonId={80202} missions={DRIVE_MISSIONS} bench={Bench} note="Bỏ qua hiện tượng trượt của dây đai." />
}
