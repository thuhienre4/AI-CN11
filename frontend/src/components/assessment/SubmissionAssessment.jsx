import { useState } from 'react'
import toast from 'react-hot-toast'
import { classroomAPI } from '../../services/api'
import { RUBRIC_LEVELS, levelsComplete } from '../../utils/assessment'
import RubricLevelPicker from './RubricLevelPicker'

/** The teacher grades one submission: by rubric when the assignment has one, otherwise with a single score. */
export function SubmissionGrader({ submission, rubric, onGraded }) {
  const [levels, setLevels] = useState(submission.rubric_levels || [])
  const [score, setScore] = useState(submission.score ?? '')
  const [feedback, setFeedback] = useState(submission.feedback || '')
  const [saving, setSaving] = useState(false)
  const hasRubric = Boolean(rubric?.length)

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    try {
      const { data } = await classroomAPI.gradeSubmission(submission.id, hasRubric
        ? { rubric_levels: levels, feedback }
        : { score: score === '' ? null : Number(score), feedback })
      onGraded?.(data)
      toast.success(`Đã lưu điểm ${data.score ?? ''} cho ${submission.student_name}`)
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Không lưu được điểm')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="mt-3 space-y-2 rounded-md border border-violet-100 bg-violet-50/50 p-3">
      <p className="text-sm font-bold text-violet-950">Chấm bài{hasRubric ? ' theo tiêu chí' : ''}</p>
      {submission.self_assessment_note && (
        <p className="text-xs text-slate-600"><strong>Học sinh tự nhận xét:</strong> {submission.self_assessment_note}</p>
      )}
      {hasRubric ? (
        <RubricLevelPicker
          rubric={rubric}
          levels={levels}
          onChange={setLevels}
          name={`grade-${submission.id}`}
          compareLevels={submission.self_assessment_levels}
          compareLabel="Học sinh tự đánh giá"
        />
      ) : (
        <label className="block text-sm">
          Điểm
          <input type="number" min="0" max="10" step="0.25" value={score} onChange={(event) => setScore(event.target.value)}
            className="ml-2 w-24 rounded-md border-slate-300 px-2 py-1 text-sm" />
        </label>
      )}
      <textarea
        aria-label={`Nhận xét cho ${submission.student_name}`}
        value={feedback}
        onChange={(event) => setFeedback(event.target.value)}
        placeholder="Nhận xét: điểm làm tốt, điều cần cải thiện, gợi ý bước tiếp theo"
        rows="2"
        className="w-full rounded-md border-slate-300 px-3 py-2 text-sm"
      />
      <button type="submit" disabled={saving || (hasRubric && !levelsComplete(rubric, levels))} className="primary-button disabled:opacity-50">
        {saving ? 'Đang lưu…' : submission.graded_at ? 'Cập nhật điểm' : 'Lưu điểm'}
      </button>
    </form>
  )
}

/** What the student sees after the teacher graded: score, level per criterion beside their own rating, feedback. */
export function SubmissionResult({ submission, rubric }) {
  if (!submission.graded_at) {
    return <p className="mt-2 text-xs font-semibold text-amber-700">Giáo viên chưa chấm bài này.</p>
  }
  return (
    <div className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm">
      <p className="font-bold text-emerald-900">Điểm: {submission.score ?? '—'}</p>
      {rubric?.length > 0 && Array.isArray(submission.rubric_levels) && (
        <table className="mt-2 w-full text-left text-xs">
          <thead>
            <tr className="text-slate-500"><th className="py-1">Tiêu chí</th><th>Em tự đánh giá</th><th>Giáo viên đánh giá</th></tr>
          </thead>
          <tbody>
            {rubric.map((criterion, index) => {
              const own = submission.self_assessment_levels?.[index]
              const teacher = submission.rubric_levels[index]
              return (
                <tr key={criterion.name + index} className="border-t border-emerald-100">
                  <td className="py-1 pr-2 font-semibold text-slate-800">{criterion.name}</td>
                  <td>{Number.isInteger(own) ? RUBRIC_LEVELS[own].label : '—'}</td>
                  <td className={Number.isInteger(own) && own !== teacher ? 'font-bold text-violet-800' : ''}>{RUBRIC_LEVELS[teacher]?.label}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
      {submission.feedback && <p className="mt-2 text-slate-700"><strong>Nhận xét:</strong> {submission.feedback}</p>}
    </div>
  )
}
