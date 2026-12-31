import { useState } from 'react'
import MissionLab, { BenchPanel, BenchPicture, Choices } from '../components/lab/MissionLab'
import { LabNotice } from '../components/lab/LabParts'
import { CLAMP_MISSION, METER_MISSIONS, METER_RANGES, readClamp, readMeter } from '../simulations/thcsLabs'

const OBJECTS = {
  socket: <><rect x="20" y="70" width="90" height="90" rx="12" fill="#f8fafc" stroke="#475569" strokeWidth="3" /><circle cx="50" cy="115" r="7" fill="#0f172a" /><circle cx="80" cy="115" r="7" fill="#0f172a" /></>,
  battery: <><rect x="28" y="80" width="74" height="90" rx="6" fill="#1e293b" /><rect x="28" y="80" width="74" height="28" fill="#f59e0b" /><circle cx="50" cy="76" r="8" fill="#cbd5e1" /><circle cx="80" cy="76" r="8" fill="#cbd5e1" /><text x="65" y="145" textAnchor="middle" fontSize="20" fontWeight="700" fill="#ffffff">9 V</text></>,
  fuse: <><rect x="24" y="100" width="84" height="30" rx="8" fill="#e0f2fe" stroke="#475569" strokeWidth="2" /><rect x="18" y="98" width="18" height="34" fill="#94a3b8" /><rect x="96" y="98" width="18" height="34" fill="#94a3b8" /><path d="M36 115h60" stroke="#b45309" strokeWidth="2" /></>,
}
const TIPS = { socket: [[50, 115], [80, 115]], battery: [[50, 72], [80, 72]], fuse: [[27, 115], [105, 115]] }

function MeterBench({ mission, solved, solve, miss, foot }) {
  const [range, setRange] = useState(null)
  const [powered, setPowered] = useState(Boolean(mission.power))
  const [reading, setReading] = useState(null)
  const measure = () => {
    const result = readMeter(mission, range, powered)
    setReading(result)
    if (result.good) solve(`${METER_RANGES.find((item) => item.id === range).label}: ${mission.reads}`)
    else miss()
  }
  const angle = -50 + (reading?.needle || 0) * 100
  return (
    <>
      <BenchPicture>
        <svg role="img" aria-label={reading ? reading.text : 'Đồng hồ vạn năng và vật cần đo, chưa đo'} viewBox="0 0 350 290" className="mx-auto max-h-[48vh] w-full">
          <g>{OBJECTS[mission.id]}</g>
          <rect x="165" y="20" width="165" height="245" rx="16" fill="#334155" /><path d="M178 125a70 70 0 0 1 139 0z" fill="#f8fafc" />
          <path d="M194 92a62 62 0 0 1 107 0" fill="none" stroke="#0f172a" strokeWidth="2" />
          <path d="M247.5 122V68" stroke={reading?.burnt ? '#dc2626' : '#0f172a'} strokeWidth="3" style={{ transform: `rotate(${angle}deg)`, transformOrigin: '247.5px 122px', transition: 'transform .6s' }} />
          <circle cx="247.5" cy="188" r="38" fill="#0f172a" stroke="#cbd5e1" strokeWidth="3" /><text x="247.5" y="193" textAnchor="middle" fontSize="14" fontWeight="700" fill="#fde047">{METER_RANGES.find((item) => item.id === range)?.label || 'TẮT'}</text>
          {reading && !reading.shock && TIPS[mission.id].map(([px, py], index) => <path key={px} d={`M${225 + index * 45} 262C${200 + index * 20} 300 ${px} 250 ${px} ${py}`} fill="none" stroke={index ? '#0f172a' : '#dc2626'} strokeWidth="4" />)}
          {(reading?.burnt || reading?.shock) && <text x="65" y="48" textAnchor="middle" fontSize="30" fill="#dc2626">⚠</text>}
        </svg>
      </BenchPicture>
      <BenchPanel mission={mission}>
        {mission.power && <Choices label="Aptomat của mạch" disabled={solved} value={powered} options={[[true, 'Đang đóng (có điện)'], [false, 'Ngắt điện']]} onChange={(value) => { setPowered(value); setReading(null) }} />}
        <Choices label="Xoay núm về" disabled={solved} value={range} options={METER_RANGES.map((item) => [item.id, item.label])} onChange={(value) => { setRange(value); setReading(null) }} />
        {!solved && <button type="button" className="primary-button w-full" disabled={!range} onClick={measure}>Chạm hai que đo</button>}
        {reading && <LabNotice good={reading.good}>{reading.text}</LabNotice>}
        {foot}
      </BenchPanel>
    </>
  )
}

function ClampBench({ mission, solved, solve, miss, foot }) {
  const [where, setWhere] = useState(null)
  const reading = where && readClamp(where)
  const choose = (id) => {
    setWhere(id)
    if (readClamp(id).good) solve('Kẹp một dây pha: 5 A')
    else miss()
  }
  const live = { live: 118, both: 118, none: 60 }[where] ?? 60
  const neutral = where === 'both' ? 138 : 210
  return (
    <>
      <BenchPicture>
        <svg role="img" aria-label={reading ? reading.text : 'Ampe kìm và hai dây dẫn'} viewBox="0 0 350 280" className="mx-auto max-h-[48vh] w-full">
          <circle cx="128" cy="105" r="46" fill="none" stroke="#f59e0b" strokeWidth="20" /><rect x="96" y="150" width="64" height="118" rx="12" fill="#334155" /><rect x="104" y="166" width="48" height="30" rx="4" fill="#d9f99d" /><text x="128" y="188" textAnchor="middle" fontSize="19" fontWeight="700" fill="#0f172a">{reading ? `${reading.amps} A` : '--'}</text>
          <path d={`M${live} 0V145`} stroke="#dc2626" strokeWidth="8" style={{ transition: 'd .4s' }} /><path d={`M${neutral} 0V145`} stroke="#1d4ed8" strokeWidth="8" />
          <text x="240" y="40" fontSize="14" fontWeight="700" fill="#b91c1c">Đỏ: dây pha</text><text x="240" y="62" fontSize="14" fontWeight="700" fill="#1d4ed8">Xanh: trung tính</text>
        </svg>
      </BenchPicture>
      <BenchPanel mission={mission}>
        <Choices label="Kẹp vào" disabled={solved} value={where} options={mission.options} onChange={choose} />
        {reading && <LabNotice good={reading.good}>{reading.text}</LabNotice>}
        {foot}
      </BenchPanel>
    </>
  )
}

const Bench = (props) => (props.mission.id === 'clamp' ? <ClampBench {...props} /> : <MeterBench {...props} />)

export default function MeterLab() {
  return <MissionLab lab="multimeter" title="Đo điện bằng đồng hồ" lessonId={90202} missions={[...METER_MISSIONS, CLAMP_MISSION]} bench={Bench} note="Mô phỏng để tập trước. Ngoài đời chỉ đo điện lưới khi có thầy cô hoặc người lớn." />
}
