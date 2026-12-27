import { COMPETENCIES, LEVELS } from '../data/thptQuestionBank'

export default function ChoiceQuestion({ item, number, value, reviewing, onChoose }) {
  return (
    <fieldset className="rounded-lg border border-slate-200 bg-white p-4">
      <legend className="sr-only">Câu {number}</legend>
      <p className="font-semibold text-slate-950"><span className="font-black">Câu {number}.</span> {item.text}</p>
      <div className="mt-2 grid gap-1">
        {item.options.map((option, index) => {
          const isRight = reviewing && option === item.correct
          const isWrong = reviewing && option === value && option !== item.correct
          return (
            <label key={option} className={`flex cursor-pointer gap-2 rounded-md px-2 py-1.5 text-sm ${isRight ? 'bg-emerald-50 font-semibold text-emerald-900' : isWrong ? 'bg-rose-50 text-rose-900' : 'hover:bg-slate-50'}`}>
              <input type="radio" name={item.key} checked={value === option} disabled={reviewing} onChange={() => onChoose(option)} />
              <span>{'ABCD'[index]}. {option}</span>
            </label>
          )
        })}
      </div>
      {reviewing && (
        <p className="mt-2 text-sm text-slate-600">
          {item.explanation} <span className="text-slate-500">({LEVELS[item.level]} · {COMPETENCIES[item.competency]} · Lớp {item.grade}, Bài {item.lesson})</span>
        </p>
      )}
    </fieldset>
  )
}
