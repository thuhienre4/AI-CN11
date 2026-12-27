/** Tick several lessons, or a whole chapter at once. `lessons`: [{ id, title, chapter }], `value`: ticked ids, `hint`: shown while none is ticked. */
export default function LessonPicker({ lessons, loading, value, onChange, hint = 'Tích một hoặc nhiều bài' }) {
  const chapters = [...new Set(lessons.map((lesson) => lesson.chapter || 'Bài học'))]
    .map((name) => ({ name, ids: lessons.filter((lesson) => (lesson.chapter || 'Bài học') === name).map((lesson) => lesson.id) }))
  const set = (ids, on) => onChange(on ? [...new Set([...value, ...ids])] : value.filter((id) => !ids.includes(id)))
  return (
    <div role="group" aria-label="Chọn bài học" className="mt-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold">Bài học <span className="ml-1 text-sm font-normal text-slate-600" aria-live="polite">{value.length ? `Đã chọn ${value.length} bài` : hint}</span></p>
        {value.length > 0 && <button type="button" className="text-sm font-semibold underline" onClick={() => onChange([])}>Bỏ chọn</button>}
      </div>
      <div className="mt-2 max-h-72 overflow-y-auto rounded-lg border border-slate-300 bg-white">
        {!lessons.length && <p className="p-3 text-sm text-slate-600">{loading ? 'Đang tải bài học…' : 'Chưa có bài học'}</p>}
        {chapters.map(({ name, ids }) => {
          const count = ids.filter((id) => value.includes(id)).length
          return (
            <div key={name}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 border-b border-slate-200 bg-slate-100 px-3 py-2 text-sm font-bold">
                <input type="checkbox" checked={count === ids.length} ref={(box) => { if (box) box.indeterminate = count > 0 && count < ids.length }} onChange={(event) => set(ids, event.target.checked)} className="h-5 w-5 rounded" />{name}
              </label>
              {lessons.filter((lesson) => ids.includes(lesson.id)).map((lesson) => (
                <label key={lesson.id} className="flex min-h-11 cursor-pointer items-center gap-3 border-b border-slate-100 px-3 py-2 pl-6 text-sm">
                  <input type="checkbox" checked={value.includes(lesson.id)} onChange={(event) => set([lesson.id], event.target.checked)} className="h-5 w-5 rounded" />{lesson.title}
                </label>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
