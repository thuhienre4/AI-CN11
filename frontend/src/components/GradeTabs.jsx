import { useAuthStore } from '../store'
import { LEVELS } from '../utils/grades'
import { useSpace } from '../utils/space'

/** Pick a school level, then a grade of it. The level only changes which grades show; `onChange` gets a grade.
 * Within one platform only its own grades are offered: the switch in the header goes to the other one. */
export default function GradeTabs({ value, onChange }) {
  const ownLevel = (useSpace(useAuthStore((state) => state.user)) === 'thcs') === (value < 10)
  const level = LEVELS.find((item) => item.grades.includes(value)) || LEVELS.at(-1)
  return (
    <div className="flex max-w-full flex-wrap items-center gap-2">
      {!ownLevel && <div className="inline-flex w-fit rounded-lg border border-slate-300 bg-white p-1" role="group" aria-label="Chọn cấp học">
        {LEVELS.map((item) => (
          <button key={item.id} type="button" aria-pressed={item === level} onClick={() => item !== level && onChange(item.grades[0])} className={`rounded-md px-3 py-2 text-sm font-semibold ${item === level ? 'bg-blue-800 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>{item.label}</button>
        ))}
      </div>}
      <div className="inline-flex w-fit max-w-full rounded-lg border border-slate-300 bg-white p-1" role="group" aria-label="Chọn khối lớp">
        {level.grades.map((grade) => (
          <button key={grade} type="button" aria-pressed={value === grade} onClick={() => onChange(grade)} className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold ${value === grade ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>Khối {grade}</button>
        ))}
      </div>
    </div>
  )
}
