import { RUBRIC_LEVELS, rubricScore, rubricTotal } from '../../utils/assessment'

/**
 * One row per criterion, one radio per level. `compareLevels` shows another rating beside the choice,
 * for example the student's own rating while the teacher grades.
 */
export default function RubricLevelPicker({ rubric, levels, onChange, name, compareLevels, compareLabel, disabled = false }) {
  const choose = (index, level) => {
    const next = [...levels]
    next[index] = level
    onChange(next)
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead>
          <tr className="text-xs text-slate-500">
            <th className="py-1 pr-2 font-semibold">Tiêu chí</th>
            {RUBRIC_LEVELS.map((level) => <th key={level.label} className="px-1 py-1 text-center font-semibold">{level.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rubric.map((criterion, index) => (
            <tr key={criterion.name + index} className="border-t border-slate-100">
              <td className="py-2 pr-2 align-top">
                <span className="font-semibold text-slate-900">{criterion.name}</span>
                <span className="text-slate-500"> · {criterion.points} điểm</span>
                {criterion.description && <span className="block text-xs text-slate-500">{criterion.description}</span>}
                {compareLevels && Number.isInteger(compareLevels[index]) && (
                  <span className="mt-1 block text-xs font-semibold text-violet-700">
                    {compareLabel}: {RUBRIC_LEVELS[compareLevels[index]].label}
                  </span>
                )}
              </td>
              {RUBRIC_LEVELS.map((level, levelIndex) => (
                <td key={level.label} className="px-1 py-2 text-center">
                  <input
                    type="radio"
                    name={`${name}-${index}`}
                    aria-label={`${criterion.name}: ${level.label}`}
                    checked={levels[index] === levelIndex}
                    onChange={() => choose(index, levelIndex)}
                    disabled={disabled}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-sm font-bold text-slate-800">
        Điểm theo tiêu chí: {rubricScore(rubric, levels)} / {rubricTotal(rubric)}
      </p>
    </div>
  )
}
