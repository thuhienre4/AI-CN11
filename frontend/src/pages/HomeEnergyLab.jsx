import { useState } from 'react'
import MissionLab, { BenchPanel, BenchPicture, CheckWork, Choices } from '../components/lab/MissionLab'
import {
  ENERGY_MISSIONS, HOME_DEVICES, PRICE_PER_KWH, SOCKET_DEVICES, SOCKET_LIMIT, SOCKET_MISSION, checkHome, checkSocket, homeKwh, monthlyKwh, socketLoad,
} from '../simulations/thcsLabs'

const vn = (value) => value.toLocaleString('vi-VN', { maximumFractionDigits: 1 })
const HIGHEST = Math.max(...HOME_DEVICES.map((device) => monthlyKwh(device)))

function BillBench({ mission, solved, solve, miss, foot }) {
  const [picks, setPicks] = useState({})
  const [problems, setProblems] = useState([])
  const total = homeKwh(picks)
  const check = () => {
    const found = checkHome(mission, picks)
    setProblems(found)
    if (found.length) miss()
    else solve(`${vn(total)} kWh mỗi tháng`)
  }
  return (
    <>
      <BenchPicture>
        <p className="text-sm text-slate-600">Điện dùng trong một tháng</p>
        <p className={`text-3xl font-bold ${total > mission.target ? 'text-amber-800' : 'text-emerald-800'}`}>{vn(total)} kWh <span className="text-base font-semibold text-slate-600">≈ {vn(Math.round(total * PRICE_PER_KWH))} nghìn đồng</span></p>
        <ul className="mt-4 space-y-3">
          {HOME_DEVICES.map((device) => {
            const used = monthlyKwh(device, picks[device.id] || 0)
            return (
              <li key={device.id}>
                <p className="flex justify-between text-sm font-semibold text-slate-900"><span>{device.name}</span><span>{vn(used)} kWh</span></p>
                <div className="mt-1 h-4 overflow-hidden rounded bg-slate-100"><div className="h-full rounded bg-blue-700 transition-all duration-500" style={{ width: `${(used / HIGHEST) * 100}%` }} /></div>
              </li>
            )
          })}
        </ul>
      </BenchPicture>
      <BenchPanel mission={mission}>
        {HOME_DEVICES.map((device) => (device.fixed
          ? <p key={device.id} className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700"><strong>{device.name}.</strong> {device.fixed}</p>
          : (
            <label key={device.id} className="block text-sm font-semibold text-slate-800">{device.name}
              <select aria-label={device.name} disabled={solved} value={picks[device.id] || 0} onChange={(event) => { setProblems([]); setPicks({ ...picks, [device.id]: Number(event.target.value) }) }} className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base font-normal">
                {device.choices.map(([text], index) => <option key={text} value={index}>{text}</option>)}
              </select>
            </label>
          )))}
        <CheckWork problems={problems} solved={solved} good="Đạt mục tiêu mà nhà vẫn đủ tiện nghi." onCheck={check} />
        {foot}
      </BenchPanel>
    </>
  )
}

function SocketBench({ mission, solved, solve, miss, foot }) {
  const [plugged, setPlugged] = useState([])
  const [problems, setProblems] = useState([])
  const load = socketLoad(plugged)
  const over = load > SOCKET_LIMIT
  const check = () => {
    const found = checkSocket(plugged)
    setProblems(found)
    if (found.length) miss()
    else solve(`${plugged.length} đồ, ${load} W`)
  }
  return (
    <>
      <BenchPicture>
        <svg role="img" aria-label={`Ổ nối dài đang chịu ${load} W trên ${SOCKET_LIMIT} W${over ? ', quá tải' : ''}`} viewBox="0 0 350 230" className="w-full">
          <path d="M0 120H40" stroke={over ? '#dc2626' : '#334155'} strokeWidth="9" />
          <rect x="38" y="80" width="295" height="80" rx="14" fill={over ? '#fecaca' : '#f8fafc'} stroke={over ? '#dc2626' : '#475569'} strokeWidth="4" />
          {SOCKET_DEVICES.map(([id, name], index) => {
            const x = 64 + index * 48
            const on = plugged.includes(id)
            return (
              <g key={id}>
                <circle cx={x} cy="120" r="17" fill="#e2e8f0" stroke="#64748b" /><circle cx={x - 6} cy="120" r="3" fill="#0f172a" /><circle cx={x + 6} cy="120" r="3" fill="#0f172a" />
                {on && <><rect x={x - 13} y="106" width="26" height="28" rx="6" fill="#1d4e79" /><path d={`M${x} 106V${index % 2 ? 48 : 66}`} stroke="#1d4e79" strokeWidth="5" /><text x={x} y={index % 2 ? 40 : 60} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">{name}</text></>}
              </g>
            )
          })}
          <rect x="40" y="185" width="290" height="18" rx="9" fill="#e2e8f0" /><rect x="40" y="185" width={Math.min(290, (load / SOCKET_LIMIT) * 290)} height="18" rx="9" fill={over ? '#dc2626' : '#047857'} />
          <text x="185" y="222" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">{load} / {SOCKET_LIMIT} W{over ? ' – QUÁ TẢI' : ''}</text>
        </svg>
      </BenchPicture>
      <BenchPanel mission={mission}>
        <Choices label="Cắm vào ổ" disabled={solved} value={plugged} options={SOCKET_DEVICES.map(([id, name, watts]) => [id, `${name} · ${watts} W`])} onChange={(id) => { setProblems([]); setPlugged(plugged.includes(id) ? plugged.filter((item) => item !== id) : [...plugged, id]) }} />
        <CheckWork label="Bật tất cả" problems={problems} solved={solved} good="Tổng công suất nằm trong mức ổ chịu được." onCheck={check} disabled={!plugged.length} />
        {foot}
      </BenchPanel>
    </>
  )
}

const Bench = (props) => (props.mission.id === 'socket' ? <SocketBench {...props} /> : <BillBench {...props} />)

export default function HomeEnergyLab() {
  return <MissionLab lab="home-energy" title="Ngôi nhà tiết kiệm điện" lessonId={60405} missions={[...ENERGY_MISSIONS, SOCKET_MISSION]} bench={Bench} note="Công suất là số điển hình, giá điện làm tròn 2 nghìn đồng mỗi kWh." />
}
