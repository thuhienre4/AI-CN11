import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { sampleCourses } from '../data/courseCatalog'
import { gblAPI } from '../services/api'

const GROUP_OPTIONS = [
  ['experimental', 'Thực nghiệm (chơi game)'],
  ['control', 'Đối chứng (không chơi)'],
  ['open', 'Không tham gia so sánh'],
]
const value = (number, suffix = '') => (number === null || number === undefined ? '—' : `${number}${suffix}`)

function GroupRow({ label, data }) {
  return (
    <tr className="border-t border-slate-100">
      <td className="py-2 pr-3 font-semibold text-slate-900">{label}</td>
      <td className="px-2 text-right tabular-nums">{data.n}/{data.students}</td>
      <td className="px-2 text-right tabular-nums">{value(data.mean_pre)}{data.sd_pre !== null ? ` ± ${data.sd_pre}` : ''}</td>
      <td className="px-2 text-right tabular-nums">{value(data.mean_post)}{data.sd_post !== null ? ` ± ${data.sd_post}` : ''}</td>
      <td className="px-2 text-right tabular-nums">{value(data.mean_gain)}</td>
      <td className="px-2 text-right tabular-nums">{value(data.normalized_gain)}</td>
      <td className="px-2 text-right tabular-nums">{data.t === null ? '—' : `t(${data.df}) = ${data.t}`}</td>
      <td className="px-2 text-right tabular-nums">{value(data.p)}</td>
      <td className="py-2 pl-2 text-right tabular-nums">{value(data.cohen_d)} <span className="text-xs text-slate-500">({data.effect})</span></td>
    </tr>
  )
}

/** Set up and read a pre-test / game / post-test trial for one chapter, comparing experimental and control classes. */
export default function GblExperimentPanel() {
  const [courseId, setCourseId] = useState(1106)
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setError('')
    gblAPI.report(courseId).then(({ data }) => setReport(data)).catch((failure) => {
      setReport(null)
      setError(failure.response?.data?.detail || 'Chưa tải được số liệu thử nghiệm. Tính năng cần máy chủ và tài khoản giáo viên đã xác minh.')
    })
  }, [courseId])
  useEffect(() => { load() }, [load])

  const setGroup = async (className, group) => {
    try {
      await gblAPI.setGroup({ course_id: courseId, class_name: className, group })
      toast.success(`Lớp ${className}: ${GROUP_OPTIONS.find(([key]) => key === group)[1]}`)
      load()
    } catch (failure) {
      toast.error(failure.response?.data?.detail || 'Không đổi được nhóm')
    }
  }

  const download = async () => {
    try {
      const { data } = await gblAPI.reportCsv(courseId)
      const url = URL.createObjectURL(data)
      const link = document.createElement('a')
      link.href = url
      link.download = `thu-nghiem-gbl-chuong-${courseId}.csv`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      toast.error('Không tải được file CSV')
    }
  }

  const comparison = report?.comparison
  return (
    <section className="rounded-lg border border-violet-200 bg-white p-6 shadow-sm" aria-labelledby="gbl-trial">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-violet-700">Thử nghiệm sư phạm</p>
          <h2 id="gbl-trial" className="text-xl font-bold text-slate-950">Học qua trò chơi: kiểm tra trước và sau</h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
            Chọn chương, gán lớp vào nhóm thực nghiệm (làm bài đầu vào, chơi game, làm bài kiểm tra sau) hoặc nhóm đối chứng
            (hai bài kiểm tra, không chơi game). Hai bài kiểm tra dùng cùng bộ câu hỏi và do máy chủ chấm.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select aria-label="Chương thử nghiệm" value={courseId} onChange={(event) => setCourseId(Number(event.target.value))}
            className="rounded-md border-slate-300 text-sm">
            {[10, 11, 12].map((grade) => (
              <optgroup key={grade} label={`Khối ${grade}`}>
                {sampleCourses.filter((course) => course.grade_level === grade).map((course) => (
                  <option key={course.id} value={course.id}>{course.title}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <Link to={`/courses/${courseId}/game`} className="secondary-button">Xem trước game</Link>
          <button type="button" className="rounded-md bg-slate-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
            disabled={!report?.students.length} onClick={download}>Tải số liệu (CSV)</button>
        </div>
      </div>

      {error && <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
      {report && (
        <>
          <h3 className="mb-2 mt-5 text-sm font-bold uppercase tracking-wide text-slate-500">Nhóm của từng lớp</h3>
          {report.classes.length ? (
            <div className="flex flex-wrap gap-3">
              {report.classes.map((item) => (
                <label key={item.class_name} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
                  <span className="font-semibold">Lớp {item.class_name}</span>
                  <select value={item.group} onChange={(event) => setGroup(item.class_name, event.target.value)} className="rounded-md border-slate-300 py-1 text-sm">
                    {GROUP_OPTIONS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                  </select>
                </label>
              ))}
            </div>
          ) : <p className="text-sm text-slate-600">Chưa có lớp nào trong phân công của bạn.</p>}

          <h3 className="mb-2 mt-6 text-sm font-bold uppercase tracking-wide text-slate-500">
            Kết quả ({report.question_count} câu mỗi bài kiểm tra, thang 100)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Nhóm</th><th className="px-2 text-right">Đủ 2 bài / sĩ số</th><th className="px-2 text-right">Trước (TB ± ĐLC)</th>
                  <th className="px-2 text-right">Sau (TB ± ĐLC)</th><th className="px-2 text-right">Tiến bộ</th><th className="px-2 text-right">g (Hake)</th>
                  <th className="px-2 text-right">t ghép cặp</th><th className="px-2 text-right">p</th><th className="py-2 pl-2 text-right">Cohen&apos;s d</th>
                </tr>
              </thead>
              <tbody>
                <GroupRow label="Thực nghiệm" data={report.groups.experimental} />
                <GroupRow label="Đối chứng" data={report.groups.control} />
              </tbody>
            </table>
          </div>
          <p className="mt-3 rounded-lg bg-violet-50 p-3 text-sm text-violet-950">
            {comparison
              ? <>So sánh mức tiến bộ hai nhóm (Welch): chênh lệch {comparison.difference_in_gain} điểm, t({comparison.df}) = {comparison.t}, p = {comparison.p}, d = {comparison.cohen_d} (ảnh hưởng {comparison.effect}).
                {comparison.p < 0.05 ? ' Khác biệt có ý nghĩa thống kê ở mức 0,05.' : ' Chưa đủ bằng chứng về khác biệt ở mức 0,05.'}</>
              : 'So sánh hai nhóm cần ít nhất 2 học sinh mỗi nhóm đã làm đủ hai bài kiểm tra.'}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            g = (sau − trước) / (100 − trước) của trung bình nhóm; g ≥ 0,3 thường được xem là tiến bộ trung bình, ≥ 0,7 là cao.
            Đây là thiết kế tựa thực nghiệm theo lớp: cần mô tả sự tương đương ban đầu của các lớp (điểm đầu vào) khi báo cáo.
          </p>

          {report.students.length > 0 && (
            <details className="mt-4">
              <summary className="cursor-pointer text-sm font-semibold text-slate-800">Từng học sinh ({report.students.length})</summary>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="text-xs uppercase tracking-wide text-slate-500">
                    <tr><th className="py-2 pr-3">Học sinh</th><th className="px-2">Lớp</th><th className="px-2 text-right">Trước</th><th className="px-2 text-right">Sau</th><th className="px-2 text-right">Tiến bộ</th><th className="px-2 text-right">Lượt chơi</th><th className="py-2 pl-2 text-right">Game cao nhất</th></tr>
                  </thead>
                  <tbody>
                    {report.students.map((row) => (
                      <tr key={row.student_id} className="border-t border-slate-100">
                        <td className="py-1.5 pr-3">{row.name}</td><td className="px-2">{row.class_name}</td>
                        <td className="px-2 text-right tabular-nums">{value(row.pre)}</td><td className="px-2 text-right tabular-nums">{value(row.post)}</td>
                        <td className="px-2 text-right tabular-nums">{value(row.gain)}</td><td className="px-2 text-right tabular-nums">{row.sessions}</td>
                        <td className="py-1.5 pl-2 text-right tabular-nums">{value(row.best_game_percent, '%')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}
        </>
      )}
    </section>
  )
}
