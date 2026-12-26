import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Glasses } from 'lucide-react'
import { VR_LABS } from '../data/vrLabs'
import { isImmersiveVrSupported } from '../simulations/vrSupport'

export default function VrLabs() {
  const [vr, setVr] = useState(false)
  useEffect(() => { isImmersiveVrSupported().then(setVr) }, [])
  const ready = VR_LABS.filter((lab) => lab.to)
  const coming = VR_LABS.filter((lab) => !lab.to)

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Học qua trải nghiệm</p>
      <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold text-slate-950"><Glasses size={26} /> Phòng lab VR</h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
        Thực hành trong phòng ảo những việc khó hình dung trên giấy hoặc nguy hiểm khi làm thật, như dựng hình chiếu hay đấu điện 220 V. Mỗi phòng lab có chế độ Hướng dẫn và Kiểm tra; kết quả ghi vào Tiến độ.
      </p>
      <p className={`mt-3 rounded-lg border p-3 text-sm ${vr ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-white text-slate-700'}`}>
        {vr
          ? 'Trình duyệt này hỗ trợ kính VR: mở phòng lab có nhãn “Kính VR” rồi bấm “Vào phòng lab bằng kính VR”.'
          : 'Trên máy tính và điện thoại, phòng lab dùng bằng chuột hoặc chạm. Muốn trải nghiệm VR: mở trang này bằng trình duyệt trên kính VR (ví dụ Meta Quest Browser), đăng nhập rồi chọn phòng lab có nhãn “Kính VR”.'}
      </p>

      <h2 className="mt-8 text-lg font-bold text-slate-950">Đang mở</h2>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        {ready.map((lab) => (
          <Link key={lab.id} to={lab.to} className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-400 hover:shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Công nghệ {lab.grade} · {lab.lessons} · khoảng {lab.minutes} phút</p>
            <h3 className="mt-1 text-lg font-bold text-slate-950">{lab.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{lab.summary}</p>
            <div className="mt-3 flex flex-wrap gap-1">{lab.headset && <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-900">Kính VR</span>}{lab.skills.map((skill) => <span key={skill} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{skill}</span>)}</div>
            <span className="mt-4 inline-block font-semibold text-blue-800 group-hover:underline">Vào phòng lab →</span>
          </Link>
        ))}
      </div>

      <h2 className="mt-8 text-lg font-bold text-slate-950">Sắp có</h2>
      <div className="mt-3 grid gap-4 md:grid-cols-3">
        {coming.map((lab) => (
          <div key={lab.id} className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4" aria-label={`${lab.title}, sắp có`}>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Công nghệ {lab.grade} · {lab.lessons}</p>
            <h3 className="mt-1 font-bold text-slate-800">{lab.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{lab.summary}</p>
            <span className="mt-2 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">Sắp có</span>
          </div>
        ))}
      </div>
    </main>
  )
}
