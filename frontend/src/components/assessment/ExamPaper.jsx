import { LEVELS } from '../../data/thptQuestionBank'

const LETTERS = 'ABCD'
// 0.25 reads "0,25" and 1.5 reads "1,5"
export const points = (value) => String(Math.round(value * 100) / 100).replace('.', ',')

function Tag({ children, show }) {
  if (!show) return null
  return <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-600 print:hidden">{children}</span>
}

/** The three parts of a 45-minute test: multiple choice, true/false, essays. The page keeps the answers and the time. */
export default function ExamPaper({ exam, teacher, answers, setAnswers, submitted, reviewing }) {
  return (
    <>
      <h2 className="mb-2 font-black text-slate-950">Phần I. Trắc nghiệm nhiều lựa chọn (3,0 điểm)</h2>
      <div className="grid gap-3">
        {exam.multipleChoice.map((item, number) => (
          <fieldset key={item.key} className="rounded-lg border border-slate-200 bg-white p-4 print:break-inside-avoid">
            <legend className="sr-only">Câu {number + 1}</legend>
            <p className="font-semibold text-slate-950">
              <span className="font-black">Câu {number + 1}.</span> {item.text}
              <Tag show={teacher}>{item.chapter} – {item.level}</Tag>
            </p>
            <div className="mt-2 grid gap-1">
              {item.options.map((option, index) => {
                const right = reviewing && option === item.correct
                const wrong = submitted && answers.choice[item.key] === option && option !== item.correct
                return (
                  <label key={option} className={`flex cursor-pointer gap-2 rounded-md px-2 py-1.5 text-sm ${right ? 'bg-emerald-50 font-semibold text-emerald-900' : wrong ? 'bg-rose-50 text-rose-900' : 'hover:bg-slate-50'}`}>
                    <input type="radio" name={item.key} checked={answers.choice[item.key] === option} disabled={submitted}
                      onChange={() => setAnswers((current) => ({ ...current, choice: { ...current.choice, [item.key]: option } }))} />
                    <span>{LETTERS[index]}. {option}</span>
                  </label>
                )
              })}
            </div>
            {reviewing && item.explanation && <p className="mt-2 text-sm text-slate-600">{item.explanation} ({LEVELS[item.level]})</p>}
          </fieldset>
        ))}
      </div>

      <h2 className="mb-2 mt-6 font-black text-slate-950">Phần II. Trắc nghiệm đúng – sai (4,0 điểm)</h2>
      <div className="grid gap-3">
        {exam.trueFalse.map((cluster, number) => (
          <fieldset key={cluster.key} className="rounded-lg border border-slate-200 bg-white p-4 print:break-inside-avoid">
            <legend className="sr-only">Câu {number + 1} phần II</legend>
            <p className="font-semibold text-slate-950"><span className="font-black">Câu {number + 1}.</span> {cluster.stem}<Tag show={teacher}>{cluster.chapter}</Tag></p>
            <div className="mt-2 grid gap-2">
              {cluster.items.map((statement, index) => {
                const chosen = answers.truth[cluster.key]?.[index]
                return (
                  <div key={statement.text} className={`flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md px-2 py-1 text-sm ${submitted ? (chosen === statement.truth ? 'bg-emerald-50' : 'bg-rose-50') : ''}`}>
                    <span className="min-w-0 flex-1 basis-64">{'abcd'[index]}) {statement.text}<Tag show={teacher}>{statement.level}</Tag></span>
                    {[[true, 'Đúng'], [false, 'Sai']].map(([value, label]) => (
                      <label key={label} className="flex items-center gap-1 print:hidden">
                        <input type="radio" name={`${cluster.key}-${index}`} checked={chosen === value} disabled={submitted}
                          onChange={() => setAnswers((current) => ({ ...current, truth: { ...current.truth, [cluster.key]: { ...current.truth[cluster.key], [index]: value } } }))} />
                        {label}
                      </label>
                    ))}
                    {reviewing && <span className="font-semibold">Đáp án: {statement.truth ? 'Đúng' : 'Sai'}</span>}
                  </div>
                )
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <h2 className="mb-2 mt-6 font-black text-slate-950">Phần III. Tự luận (3,0 điểm)</h2>
      <div className="grid gap-3">
        {exam.essays.map((essay, number) => (
          <section key={essay.key} className="rounded-lg border border-slate-200 bg-white p-4 print:break-inside-avoid">
            <p className="font-semibold text-slate-950">
              <span className="font-black">Câu {number + 1}</span> ({points(essay.points)} điểm). {essay.prompt}
              <Tag show={teacher}>{essay.chapter} – VD</Tag>
            </p>
            {essay.table && (
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <caption className="text-left text-slate-700">{essay.table.caption}</caption>
                  <thead><tr>{essay.table.head.map((name) => <th key={name} className="border border-slate-200 px-2 py-1">{name}</th>)}</tr></thead>
                  <tbody>{essay.table.rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index} className="border border-slate-200 px-2 py-1">{cell}</td>)}</tr>)}</tbody>
                </table>
              </div>
            )}
            <label className="sr-only" htmlFor={essay.key}>Bài làm câu {number + 1}</label>
            <textarea id={essay.key} rows={5} className="field-control mt-2 print:hidden" disabled={submitted}
              value={answers.essay[essay.key] || ''}
              onChange={(event) => setAnswers((current) => ({ ...current, essay: { ...current.essay, [essay.key]: event.target.value } }))} />
            {reviewing && (
              <table className="mt-3 w-full text-left text-sm">
                <caption className="text-left font-semibold text-slate-900">Hướng dẫn chấm</caption>
                <tbody>
                  {essay.rubric.map((row) => (
                    <tr key={row.text} className="border-t border-slate-100">
                      <td className="py-1 pr-3">{row.text}</td>
                      <td className="w-16 py-1 text-right font-semibold">{points(row.points)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        ))}
      </div>
    </>
  )
}
