import { useState } from 'react'
import MissionLab, { BenchPanel, BenchPicture, Choices } from '../components/lab/MissionLab'
import { LabNotice } from '../components/lab/LabParts'
import { CARE_LABS, judgeCare } from '../simulations/thcsLabs'

const Leaf = ({ x, y, side, droop, colour }) => <ellipse cx={x + side * 13} cy={y + (droop ? 7 : -3)} rx="14" ry="6" fill={colour} transform={`rotate(${side * (droop ? 40 : -22)} ${x} ${y})`} />

function Garden({ look }) {
  const xs = look.crowded ? [60, 85, 110, 135, 160, 185, 210, 235, 260, 285] : [70, 140, 210, 280]
  const colour = look.pale ? '#d9c94a' : look.dry ? '#8a9a3b' : '#2f8f3a'
  const top = 220 - look.height * 1.9
  return (
    <>
      <rect width="350" height="300" fill="#e0f2fe" /><circle cx="300" cy="45" r="22" fill={look.flood ? '#94a3b8' : '#facc15'} />
      <rect y="220" width="350" height="80" fill={look.dry ? '#d6b98c' : '#7c4a21'} />
      {look.dry && <path d="M40 225l12 22-10 20M130 224l-9 20 14 24M225 226l10 24-12 18M300 224l-10 28 9 20" stroke="#8b6b3e" strokeWidth="3" fill="none" />}
      {xs.map((x) => (
        <g key={x}>
          <path d={`M${x} 222V${top}`} stroke={colour} strokeWidth={look.crowded ? 2.5 : 5} />
          {Array.from({ length: Math.max(2, Math.round(look.height / 12)) }, (_, index) => {
            const y = 214 - index * ((214 - top) / Math.max(1, Math.round(look.height / 12)))
            return <g key={y}><Leaf x={x} y={y} side={1} droop={look.dry} colour={colour} /><Leaf x={x} y={y} side={-1} droop={look.dry} colour={colour} />{look.bugs && index % 2 === 0 && <circle cx={x + 15} cy={y - 7} r="4" fill="#e0f2fe" />}</g>
          })}
        </g>
      ))}
      {look.bugs && [[88, 175], [152, 150], [292, 185]].map(([x, y]) => <g key={x}><path d={`M${x - 11} ${y}q5 -9 11 0t11 0`} stroke="#4d7c0f" strokeWidth="7" strokeLinecap="round" fill="none" /><circle cx={x + 12} cy={y} r="4" fill="#1a2e05" /></g>)}
      {look.flood && <rect y="204" width="350" height="34" fill="#60a5fa" opacity="0.75" />}
    </>
  )
}

const Chick = ({ x, y, sick, panting }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse rx={sick ? 15 : 12} ry="10" fill={sick ? '#d6d3a8' : '#fbbf24'} stroke={sick ? '#a8a29e' : '#d97706'} strokeWidth={sick ? 3 : 1} strokeDasharray={sick ? '3 2' : undefined} />
    <circle cx="9" cy={sick ? 2 : -9} r="7" fill={sick ? '#d6d3a8' : '#fbbf24'} /><circle cx="11" cy={sick ? 1 : -10} r="1.4" fill="#0f172a" />
    <path d={panting ? 'M15 -12l8 -3M15 -8l8 4' : `M15 ${sick ? 2 : -9}l6 2`} stroke="#c2410c" strokeWidth="3" />
  </g>
)
const FLOCKS = {
  huddle: [[150, 205], [172, 200], [194, 206], [158, 222], [182, 222], [168, 238], [192, 236]],
  away: [[50, 180], [60, 245], [110, 262], [290, 182], [300, 245], [245, 264], [172, 268]],
  side: [[50, 190], [72, 206], [52, 222], [78, 232], [56, 250], [96, 214], [92, 250]],
  even: [[62, 188], [130, 212], [205, 190], [278, 206], [88, 248], [180, 250], [262, 252]],
}
function Chicks({ look }) {
  return (
    <>
      <rect width="350" height="300" fill="#fef3c7" /><ellipse cx="175" cy="222" rx="160" ry="66" fill={look.dirty ? '#8b6b3e' : '#f3d9a4'} stroke="#92400e" strokeWidth="6" />
      {look.dirty && [[90, 200], [150, 240], [230, 225], [270, 235]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="20" ry="7" fill="#57422a" />)}
      {look.flock === 'side' && <><path d="M326 196v44" stroke="#fef3c7" strokeWidth="12" /><path d="M345 208h-42m10 -6l-12 6 12 6M345 228h-42m10 -6l-12 6 12 6" stroke="#0284c7" strokeWidth="3" fill="none" /></>}
      <path d="M175 0V92" stroke="#334155" strokeWidth="3" /><path d="M150 112l12 -22h26l12 22z" fill="#334155" /><circle cx="175" cy="116" r="11" fill="#fde047" /><path d="M150 128L110 176M200 128L240 176M175 132V170" stroke="#facc15" strokeWidth="3" opacity="0.7" />
      <rect x="216" y="262" width="46" height="13" rx="5" fill={look.dirty ? '#65531f' : '#7dd3fc'} stroke="#475569" strokeWidth="2" />
      {FLOCKS[look.flock].map(([x, y], index) => <Chick key={x} x={x} y={y} panting={look.flock === 'away'} sick={look.sick && index === 3} />)}
    </>
  )
}

const Fish = ({ x, y, tilt = 0, spots }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <ellipse rx="23" ry="10" fill="#f1f5f9" stroke="#475569" strokeWidth="1.5" /><path d="M-21 0l-14 -9v18z" fill="#94a3b8" /><circle cx="14" cy="-2" r="2" fill="#0f172a" />
    {spots && <><circle cx="-4" cy="-2" r="4" fill="#dc2626" /><circle cx="5" cy="4" r="3" fill="#dc2626" /></>}
  </g>
)
function Pond({ look }) {
  const fish = look.gasping ? [[60, 104], [120, 101], [180, 104], [240, 101], [298, 104]] : [[80, 190], [160, 225], [235, 180], [290, 230], [120, 255]]
  return (
    <>
      <rect width="350" height="95" fill="#e0f2fe" /><rect y="95" width="350" height="205" fill={look.water === 'black' ? '#33402f' : '#86b84a'} />
      <path d="M0 95H350" stroke="#ffffff" strokeWidth="3" />
      {fish.map(([x, y], index) => { const ill = look.sick && index < 2; return <Fish key={x} x={x} y={ill ? 112 : y} tilt={look.gasping ? -40 : ill ? 65 : 0} spots={ill} /> })}
      {look.gasping && fish.map(([x]) => <circle key={x} cx={x + 20} cy="86" r="4" fill="none" stroke="#0284c7" strokeWidth="2" />)}
      {look.food && Array.from({ length: 26 }, (_, index) => <circle key={index} cx={18 + index * 12.5} cy={94 + (index % 3) * 3} r="4" fill="#92400e" />)}
      {look.water === 'black' && [[60, 250], [75, 205], [180, 265], [190, 160], [285, 200], [300, 150]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="7" fill="none" stroke="#cbd5e1" strokeWidth="2" />)}
    </>
  )
}
const PICTURES = { garden: Garden, chicks: Chicks, pond: Pond }

function Bench({ mission, solved, solve, miss, foot }) {
  const [choice, setChoice] = useState(null)
  const verdict = choice && judgeCare(mission, choice)
  const Picture = PICTURES[mission.picture]
  const act = (id) => {
    setChoice(id)
    if (judgeCare(mission, id).good) solve(mission.actions.find(([key]) => key === id)[1])
    else miss()
  }
  return (
    <>
      <BenchPicture><svg role="img" aria-label={mission.seen} viewBox="0 0 350 300" className="mx-auto max-h-[48vh] w-full overflow-hidden rounded-xl"><Picture look={mission.look} /></svg></BenchPicture>
      <BenchPanel mission={mission}>
        <Choices label="Chọn việc cần làm" wide disabled={solved} value={choice} options={mission.actions} onChange={act} />
        {verdict && <LabNotice good={verdict.good}>{verdict.text}</LabNotice>}
        {foot}
      </BenchPanel>
    </>
  )
}

/** One lab for three books of care: the garden, the chicks and the pond. */
export default function CareLab({ kind }) {
  const lab = CARE_LABS[kind]
  const missions = lab.days.map((day, index) => ({
    ...day, id: day.at, name: `${lab.unit} ${day.at}`, task: index ? '' : 'Nhìn hình, tìm dấu hiệu lạ rồi chọn một việc.', actions: lab.actions, picture: lab.picture, ask: index === lab.days.length - 1 ? lab.ask : undefined,
  }))
  return <MissionLab lab={`care-${kind}`} title={lab.title} lessonId={lab.lessonId} missions={missions} bench={Bench} />
}
