import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { grade10DeepLessons } from '../data/grade10DeepLessons'
import { LEVELS, allThptQuestions, arrangeOptions } from '../data/thptQuestionBank'

// Where "practise" leads for each drawing lesson; lesson 12 has paper tasks only.
const DRAWING_TABS = { 8: 'calc', 9: 'draw', 10: 'section', 11: 'read', 12: 'paper', 13: 'calc', 14: 'calc', 15: 'calc', 16: 'calc' }

const chapterOf = (lesson) => (lesson <= 7 ? 'I' : lesson <= 16 ? 'II' : 'III')

function LessonPractice({ lessonNumber }) {
  const questions = useMemo(
    () => allThptQuestions()
      .filter((item) => item.grade === 10 && item.lesson === lessonNumber)
      .map((item) => ({ ...item, options: arrangeOptions(item) })),
    [lessonNumber],
  )
  const [answers, setAnswers] = useState({})
  const answered = Object.keys(answers).length
  const right = questions.filter((item) => answers[item.key] === item.correct).length

  return (
    <section className="panel p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-950">Luyện tập theo bài ({questions.length} câu)</h2>
        <p role="status" className="text-sm font-semibold text-slate-600">Đã làm {answered}/{questions.length} · Đúng {right}</p>
      </div>
      <div className="mt-4 grid gap-3">
        {questions.map((item, number) => {
          const chosen = answers[item.key]
          return (
            <fieldset key={item.key} className="rounded-lg border border-slate-200 bg-white p-4">
              <legend className="sr-only">Câu {number + 1}</legend>
              <p className="font-semibold text-slate-950">
                <span className="font-black">Câu {number + 1}.</span> {item.text}
                <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-600">{LEVELS[item.level]}</span>
              </p>
              <div className="mt-2 grid gap-1">
                {item.options.map((option, index) => {
                  const isRight = chosen && option === item.correct
                  const isWrong = chosen === option && option !== item.correct
                  return (
                    <label key={option} className={`flex cursor-pointer gap-2 rounded-md px-2 py-1.5 text-sm ${isRight ? 'bg-emerald-50 font-semibold text-emerald-900' : isWrong ? 'bg-rose-50 text-rose-900' : 'hover:bg-slate-50'}`}>
                      <input
                        type="radio"
                        className="mt-0.5 h-4 !min-h-0 w-4 shrink-0"
                        name={`practice-${item.key}`}
                        checked={chosen === option}
                        disabled={Boolean(chosen)}
                        onChange={() => setAnswers((current) => ({ ...current, [item.key]: option }))}
                      />
                      <span>{'ABCD'[index]}. {option}</span>
                    </label>
                  )
                })}
              </div>
              {chosen && (
                <p className="mt-2 text-sm text-slate-700">
                  <strong>{chosen === item.correct ? 'Đúng.' : 'Chưa đúng.'}</strong> {item.explanation}
                </p>
              )}
            </fieldset>
          )
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {answered > 0 && <button type="button" className="secondary-button" onClick={() => setAnswers({})}>Làm lại</button>}
        <Link to={`/chapter-exam?grade=10&scope=${chapterOf(lessonNumber)}`} className="primary-button">Làm đề Chương {chapterOf(lessonNumber)}</Link>
      </div>
    </section>
  )
}

const deepNumber = (lesson) => {
  const number = Number(/^Bài\s+(\d+)/.exec(lesson?.title || '')?.[1])
  return Number(lesson?.grade_level) === 10 && grade10DeepLessons[number] ? number : null
}

/** In-depth notes for a grade 10 lesson, one fold per part; nothing for other lessons. */
export function DeepNotes({ lesson }) {
  const number = deepNumber(lesson)
  if (!number) return null
  const deep = grade10DeepLessons[number]
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold text-slate-950">Bài giảng chuyên sâu</h2>
      {deep.sections.map((section, index) => (
        <details key={section.title} className="fold" open={index === 0}>
          <summary>{section.title}</summary>
          <div><ul className="list-disc space-y-1.5 pl-5 text-base leading-7 text-slate-700">{section.points.map((point) => <li key={point}>{point}</li>)}</ul></div>
        </details>
      ))}
      <details className="fold">
        <summary>{deep.table.caption}</summary>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-700"><tr>{deep.table.head.map((cell) => <th key={cell} scope="col" className="px-3 py-2">{cell}</th>)}</tr></thead>
            <tbody>
              {deep.table.rows.map((row) => (
                <tr key={row[0]} className="border-t border-slate-100 align-top">{row.map((cell, index) => <td key={deep.table.head[index]} className={`px-3 py-2 ${index ? 'text-slate-700' : 'font-semibold text-slate-900'}`}>{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <details className="fold">
        <summary>Ví dụ có lời giải</summary>
        <div className="leading-7 text-slate-800">
          <p>{deep.example.problem}</p>
          <details className="mt-2">
            <summary className="cursor-pointer font-semibold text-blue-800">Xem lời giải</summary>
            <ol className="mt-2 list-decimal space-y-1 pl-5">{deep.example.steps.map((step) => <li key={step}>{step}</li>)}</ol>
            <p className="mt-2"><strong>Kết luận:</strong> {deep.example.answer}</p>
          </details>
        </div>
      </details>
      <details className="fold">
        <summary>Lỗi hay gặp</summary>
        <div><ul className="list-disc space-y-1 pl-5 leading-7 text-slate-800">{deep.mistakes.map((mistake) => <li key={mistake}>{mistake}</li>)}</ul></div>
      </details>
    </section>
  )
}

export function DrawingTasks({ lesson }) {
  const number = deepNumber(lesson)
  const tab = DRAWING_TABS[number]
  if (!tab) return null
  return (
    <section className="panel flex flex-wrap items-center justify-between gap-3 p-5">
      <h2 className="text-lg font-bold text-slate-950">Thực hành bản vẽ</h2>
      <div className="flex flex-wrap gap-2">
        {tab !== 'paper' && <Link to={`/drawing-practice?tab=${tab}&lesson=${number}`} className="primary-button">Luyện trên máy</Link>}
        <Link to={`/drawing-practice?tab=paper&lesson=${number}`} className="secondary-button">Vẽ trên giấy</Link>
      </div>
    </section>
  )
}

export function LessonQuestions({ lesson }) {
  const number = deepNumber(lesson)
  return number ? <LessonPractice key={number} lessonNumber={number} /> : null
}
