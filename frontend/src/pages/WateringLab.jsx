import { useState } from 'react'
import MissionLab, { BenchPanel, BenchPicture, CheckWork, Choices } from '../components/lab/MissionLab'
import { WATER_MISSIONS, checkWatering, runWatering } from '../simulations/thcsLabs'

const x = (hour) => 40 + (hour / 48) * 295
const y = (moisture) => 190 - moisture * 1.7

function Bench({ mission, solved, solve, miss, foot }) {
  // The kit arrives wired to the wrong contact: finding that out is part of the work
  const [contact, setContact] = useState('NC')
  const [threshold, setThreshold] = useState(30)
  const [run, setRun] = useState(null)
  const [problems, setProblems] = useState([])
  const change = (set) => (value) => { set(value); setRun(null); setProblems([]) }
  const check = () => {
    const found = checkWatering(mission, contact, threshold)
    setRun(runWatering({ contact, threshold, start: mission.start }))
    setProblems(found)
    if (found.length) miss()
    else solve(`Chân ${contact}, ngưỡng ${threshold}%`)
  }
  return (
    <>
      <BenchPicture>
        <svg role="img" aria-label="Sơ đồ: cảm biến độ ẩm đất, mô đun rơ le, máy bơm" viewBox="0 0 350 130" className="w-full">
          {[[8, 'Cảm biến', 'độ ẩm đất', '#bbf7d0'], [128, 'Mô đun', `ngưỡng ${threshold}%`, '#bfdbfe'], [248, 'Máy bơm', 'tải', '#fed7aa']].map(([left, name, line, colour]) => (
            <g key={name}><rect x={left} y="32" width="94" height="62" rx="10" fill={colour} stroke="#475569" strokeWidth="2" /><text x={left + 47} y="60" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">{name}</text><text x={left + 47} y="79" textAnchor="middle" fontSize="12" fill="#0f172a">{line}</text></g>
          ))}
          <path d="M102 63H128M222 63H248" stroke="#334155" strokeWidth="4" /><text x="235" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1d4ed8">COM – {contact}</text>
        </svg>
        <svg role="img" aria-label={run ? `Độ ẩm trong hai ngày: thấp nhất ${Math.min(...run.map((row) => row.moisture))}%, cao nhất ${Math.max(...run.map((row) => row.moisture))}%` : 'Biểu đồ độ ẩm, chưa chạy'} viewBox="0 0 350 222" className="w-full">
          <rect x="40" y={y(mission.high)} width="295" height={y(mission.low) - y(mission.high)} fill="#bbf7d0" />
          <path d={`M40 ${y(100)}V190H335`} stroke="#475569" strokeWidth="2" fill="none" />
          {[0, 50, 100].map((value) => <text key={value} x="34" y={y(value) + 4} textAnchor="end" fontSize="12" fill="#334155">{value}%</text>)}
          {[0, 24, 48].map((hour) => <text key={hour} x={x(hour)} y="208" textAnchor={hour === 48 ? 'end' : 'middle'} fontSize="12" fill="#334155">{hour} giờ</text>)}
          <text x="330" y={y(mission.high) + 14} textAnchor="end" fontSize="12" fontWeight="700" fill="#166534">Vùng cây thích</text>
          {run && <>{run.filter((row) => row.pump).map((row) => <rect key={row.hour} x={x(row.hour) - 3} y="184" width="6" height="6" fill="#0284c7" />)}<polyline points={run.map((row) => `${x(row.hour)},${y(row.moisture)}`).join(' ')} fill="none" stroke="#1d4ed8" strokeWidth="3" /></>}
        </svg>
        <p className="text-sm text-slate-600">Đường xanh: độ ẩm đất. Vạch xanh dưới trục: lúc bơm chạy.</p>
      </BenchPicture>
      <BenchPanel mission={mission}>
        <p className="rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-800">Đất khô hơn ngưỡng: rơ le nối COM với <strong>NO</strong>. Đất đủ ẩm: rơ le nối COM với <strong>NC</strong>.</p>
        <Choices label="Nối máy bơm vào chân" disabled={solved} value={contact} options={[['NO', 'NO (thường mở)'], ['NC', 'NC (thường đóng)']]} onChange={change(setContact)} />
        <label className="block text-sm font-semibold text-slate-700">Ngưỡng độ ẩm: {threshold}%
          <input type="range" min="10" max="90" step="5" disabled={solved} value={threshold} onChange={(event) => change(setThreshold)(Number(event.target.value))} className="mt-2 h-8 w-full accent-blue-700" />
        </label>
        <CheckWork label="Chạy thử 48 giờ" problems={problems} solved={solved} good="Đất luôn nằm trong vùng cây thích." onCheck={check} />
        {foot}
      </BenchPanel>
    </>
  )
}

export default function WateringLab() {
  return <MissionLab lab="auto-watering" title="Tưới cây tự động" lessonId={80503} missions={WATER_MISSIONS} bench={Bench} note="Mô phỏng: mỗi giờ đất khô đi 2%, bơm chạy làm đất ẩm thêm 8%." />
}
