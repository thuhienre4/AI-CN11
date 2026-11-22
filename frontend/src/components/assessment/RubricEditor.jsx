import { MAX_RUBRIC_CRITERIA, RUBRIC_LEVELS, RUBRIC_TEMPLATES, rubricTotal } from '../../utils/assessment'

const emptyCriterion = () => ({ name: '', description: '', points: 2 })

/** The teacher's list of assessment criteria for an assignment; an empty list means a plain score. */
export default function RubricEditor({ value, onChange }) {
  const criteria = value || []
  const update = (index, field, fieldValue) =>
    onChange(criteria.map((item, position) => (position === index ? { ...item, [field]: fieldValue } : item)))

  return (
    <fieldset className="rounded-md border border-sky-200 bg-white p-3">
      <legend className="px-1 text-sm font-bold text-slate-900">Tiêu chí đánh giá (rubric)</legend>
      <p className="text-xs leading-5 text-slate-600">
        Mỗi tiêu chí được chấm theo 4 mức: {RUBRIC_LEVELS.map((level) => `${level.label} ${level.fraction * 100}%`).join(' · ')}.
        Học sinh tự đánh giá theo cùng tiêu chí khi nộp bài. Bỏ trống nếu chỉ cần chấm một điểm chung.
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {Object.entries(RUBRIC_TEMPLATES).map(([key, template]) => (
          <button key={key} type="button" className="secondary-button text-xs" onClick={() => onChange(template.criteria.map((item) => ({ ...item })))}>
            Mẫu: {template.label}
          </button>
        ))}
      </div>
      {criteria.length > 0 && (
        <div className="mt-3 space-y-2">
          {criteria.map((item, index) => (
            <div key={index} className="grid grid-cols-[1fr_72px_auto] gap-2 rounded-md bg-slate-50 p-2">
              <input
                aria-label={`Tên tiêu chí ${index + 1}`}
                value={item.name}
                onChange={(event) => update(index, 'name', event.target.value)}
                placeholder="Tên tiêu chí"
                maxLength={120}
                className="col-span-3 rounded-md border-slate-300 px-3 py-1.5 text-sm font-semibold"
              />
              <input
                aria-label={`Mô tả tiêu chí ${index + 1}`}
                value={item.description}
                onChange={(event) => update(index, 'description', event.target.value)}
                placeholder="Mô tả mức Xuất sắc"
                maxLength={500}
                className="rounded-md border-slate-300 px-3 py-1.5 text-sm"
              />
              <input
                aria-label={`Điểm tiêu chí ${index + 1}`}
                type="number"
                min="0.25"
                max="10"
                step="0.25"
                value={item.points}
                onChange={(event) => update(index, 'points', event.target.value)}
                className="rounded-md border-slate-300 px-3 py-1.5 text-sm"
              />
              <button type="button" className="text-sm text-red-700 underline" onClick={() => onChange(criteria.filter((_, position) => position !== index))}>
                Xóa
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          className="text-sm font-semibold text-sky-800 underline disabled:opacity-50"
          disabled={criteria.length >= MAX_RUBRIC_CRITERIA}
          onClick={() => onChange([...criteria, emptyCriterion()])}
        >
          + Thêm tiêu chí
        </button>
        {criteria.length > 0 && (
          <span className={`text-sm font-bold ${rubricTotal(criteria) === 10 ? 'text-emerald-700' : 'text-amber-700'}`}>
            Tổng: {rubricTotal(criteria)} điểm{rubricTotal(criteria) === 10 ? '' : ' (thang 10 cần tổng bằng 10)'}
          </span>
        )}
      </div>
    </fieldset>
  )
}
