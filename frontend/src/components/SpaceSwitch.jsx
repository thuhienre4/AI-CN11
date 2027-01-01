import { Link } from 'react-router-dom'
import { SHOW_THCS } from '../data/features'
import { useAuthStore } from '../store'
import { chooseSpace, useSpace } from '../utils/space'

const SPACES = [['thcs', 'THCS', '/thcs', 'lớp 6 đến 9'], ['thpt', 'THPT', '/', 'lớp 10 đến 12']]

/** Goes between the two platforms; the choice is kept for this person. */
export default function SpaceSwitch() {
  const user = useAuthStore((state) => state.user)
  const space = useSpace(user)
  if (!SHOW_THCS) return null
  return (
    <div role="group" aria-label="Chọn cấp học" className="inline-flex shrink-0 rounded-lg border border-slate-300 bg-white p-0.5">
      {SPACES.map(([id, label, to, grades]) => (
        <Link key={id} to={to} aria-label={`${label}, ${grades}`} aria-current={space === id ? 'true' : undefined} onClick={() => chooseSpace(user, id)}
          className={`inline-flex min-h-9 items-center rounded-md px-2.5 text-xs font-bold ${space === id ? 'bg-blue-800 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>{label}</Link>
      ))}
    </div>
  )
}
