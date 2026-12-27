export default function GradeTabs({ value, onChange }) {
  return (
    <div className="inline-flex w-fit rounded-lg border border-slate-300 bg-white p-1" role="group" aria-label="Chọn khối lớp">
      {[10, 11, 12].map((grade) => (
        <button key={grade} type="button" aria-pressed={value === grade} onClick={() => onChange(grade)} className={`rounded-md px-4 py-2 text-sm font-semibold ${value === grade ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>Khối {grade}</button>
      ))}
    </div>
  )
}
