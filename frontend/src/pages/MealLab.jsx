import { useState } from 'react'
import MissionLab, { BenchPanel, BenchPicture, CheckWork } from '../components/lab/MissionLab'
import { DISHES, GROUPS, MEAL_MISSIONS, checkMeal, mealPrice } from '../simulations/thcsLabs'

const SPOTS = [[95, 95], [205, 80], [270, 150], [85, 195], [180, 185], [265, 235], [130, 265], [205, 270]]

function Bench({ mission, solved, solve, miss, foot }) {
  const [tray, setTray] = useState([])
  const [problems, setProblems] = useState([])
  const price = mealPrice(tray)
  const toggle = (id) => { setProblems([]); setTray(tray.includes(id) ? tray.filter((item) => item !== id) : [...tray, id].slice(-SPOTS.length)) }
  const check = () => {
    const found = checkMeal(mission, tray)
    setProblems(found)
    if (found.length) miss()
    else solve(`${tray.length} món, ${price} nghìn đồng`)
  }
  const dishes = tray.map((id) => DISHES.find((dish) => dish.id === id))
  return (
    <>
      <BenchPicture>
        <svg role="img" aria-label={dishes.length ? `Khay có: ${dishes.map((dish) => dish.name).join(', ')}` : 'Khay còn trống'} viewBox="0 0 350 330" className="mx-auto max-h-[46vh] w-full">
          <rect x="15" y="20" width="320" height="295" rx="28" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="4" />
          {dishes.map((dish, index) => (
            <g key={dish.id} transform={`translate(${SPOTS[index]})`}>
              <circle r="44" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" /><circle r="31" fill={dish.colour} stroke="#475569" strokeWidth="1" />
              <text y="58" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a" stroke="#e2e8f0" strokeWidth="4" paintOrder="stroke">{dish.name}</text>
            </g>
          ))}
          {!dishes.length && <text x="175" y="172" textAnchor="middle" fontSize="17" fill="#475569">Chọn món để bày lên khay</text>}
        </svg>
        <ul className="mt-3 grid grid-cols-2 gap-2 text-sm font-semibold">
          {Object.entries(GROUPS).map(([id, name]) => {
            const has = dishes.some((dish) => dish.groups.includes(id))
            return <li key={id} className={`rounded-lg border px-3 py-2 ${has ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-white text-slate-600'}`}>{has ? '✓' : '○'} {name}</li>
          })}
        </ul>
      </BenchPicture>
      <BenchPanel mission={mission}>
        <p className={`text-lg font-bold ${price > mission.budget ? 'text-red-800' : 'text-slate-950'}`}>{price}/{mission.budget} nghìn đồng</p>
        <div role="group" aria-label="Món ăn" className="grid grid-cols-2 gap-2">
          {DISHES.map((dish) => (
            <button key={dish.id} type="button" disabled={solved} aria-pressed={tray.includes(dish.id)} onClick={() => toggle(dish.id)} className={`min-h-12 rounded-lg border-2 px-3 py-1 text-left text-sm font-semibold leading-5 ${tray.includes(dish.id) ? 'border-blue-700 bg-blue-50 text-blue-900' : 'border-slate-200 bg-white text-slate-800 hover:border-blue-400'}`}>
              {dish.name} <span className="block text-xs font-normal text-slate-600">{dish.price ? `${dish.price} nghìn` : 'Miễn phí'}</span>
            </button>
          ))}
        </div>
        <CheckWork label="Dọn bữa" problems={problems} solved={solved} good="Bữa ăn hợp lí, đủ bốn nhóm chất." onCheck={check} disabled={!tray.length} />
        {foot}
      </BenchPanel>
    </>
  )
}

export default function MealLab() {
  return <MissionLab lab="balanced-meal" title="Bữa ăn cân bằng" lessonId={60201} missions={MEAL_MISSIONS} bench={Bench} note="Giá món chỉ là ví dụ để luyện tính toán." />
}
