import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Blocks, Box, Camera, DoorOpen, Glasses, House, Droplets, Lightbulb, Wrench, Scissors, Bird, Car, Cog, Drill, Fish, FlaskConical, Gauge, Sprout, Utensils, Zap, Cable, Calculator, CookingPot, HeartPulse, KeyRound, Ruler, Salad, Shirt, TreePine, Waves } from 'lucide-react'
import GradeTabs from '../components/GradeTabs'
import { VR_LABS } from '../data/vrLabs'
import { useAuthStore } from '../store'
import { rememberGrade, startingGrade } from '../utils/gradeChoice'

const ICONS = { home: House, box: Box, cut: Scissors, filter: Droplets, lamp: Lightbulb, blocks: Blocks, camera: Camera, nut: Wrench, plan: DoorOpen, material: FlaskConical, lathe: Drill, engine: Cog, gearbox: Car, food: Utensils, power: Zap, sprout: Sprout, bird: Bird, fish: Fish, meter: Gauge, salad: Salad, shirt: Shirt, pot: CookingPot, tree: TreePine, waves: Waves, ruler: Ruler, key: KeyRound, aid: HeartPulse, cable: Cable, calculator: Calculator }

export default function VrLabs() {
  const user = useAuthStore((state) => state.user)
  const [grade, setGrade] = useState(() => startingGrade(user))
  const labs = VR_LABS.filter((lab) => lab.grade === grade)
  const ready = labs.filter((lab) => lab.to)
  const coming = labs.filter((lab) => !lab.to)

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-950">Phòng lab</h1>
        <GradeTabs value={grade} onChange={(value) => { setGrade(value); rememberGrade(user, value) }} />
      </div>
      {ready.length > 0 && (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {ready.map((lab) => {
            const Icon = ICONS[lab.icon]
            return (
              <Link key={lab.id} to={lab.to} className="group rounded-xl border border-slate-200 bg-white p-4 text-center transition hover:border-blue-700">
                <span className="mx-auto grid h-20 w-20 place-items-center rounded-2xl bg-blue-50 text-blue-800 group-hover:bg-blue-700 group-hover:text-white"><Icon size={40} strokeWidth={1.6} /></span>
                <h2 className="mt-3 font-bold text-slate-950">{lab.title}</h2>
                <p className="mt-1 text-xs text-slate-600">{lab.lessons} · {lab.minutes} phút</p>
                {lab.headset && <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-900"><Glasses size={13} />Kính VR</p>}
              </Link>
            )
          })}
        </div>
      )}
      {coming.length > 0 && (
        <section className="mt-6">
          <h2 className="text-sm font-semibold text-slate-600">Sắp có</h2>
          <ul className="mt-2 flex flex-wrap gap-2">{coming.map((lab) => <li key={lab.id} className="rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 text-sm text-slate-700">{lab.title} <span className="text-xs text-slate-500">({lab.lessons})</span></li>)}</ul>
        </section>
      )}
    </main>
  )
}
