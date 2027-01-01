import { Link } from 'react-router-dom'
import { ArrowRight, Bot, ClipboardCheck, ClipboardList, FlaskConical } from 'lucide-react'
import DemoButtons from '../components/DemoButtons'
import { MODEL_LESSON_IDS } from '../data/modelLessons'
import { VR_LABS } from '../data/vrLabs'
import { GRADES } from '../utils/grades'

const asset = (name) => `${import.meta.env.BASE_URL}landing/${name}`
const pictureSet = (name) => `${asset(name.replace('.webp', '-800.webp'))} 800w, ${asset(name)} 1200w`

const LAB_COUNT = VR_LABS.filter((lab) => lab.to).length

const features = [
  { icon: FlaskConical, title: 'Phòng lab', points: ['Chiếu vật thể', 'Cắt khối', 'Lắp mạch điện'], image: 'phong-lab.webp', alt: 'Phòng lab Hộp chiếu 3D trong EngineLab' },
  { icon: Bot, title: 'Gia sư AI', points: ['Gợi ý từng bước', 'Theo bài đang học'], image: 'gia-su-ai.webp', alt: 'Gia sư AI trả lời câu hỏi về động cơ bốn kì' },
  { icon: ClipboardCheck, title: 'Luyện đề', points: ['Theo bài', 'Theo chương', 'Tốt nghiệp THPT'], image: 'luyen-de.webp', alt: 'Trang luyện tập với đề theo bài, chương và đề tốt nghiệp' },
  { icon: ClipboardList, title: 'Trợ lý giáo viên', points: ['Soạn bài', 'Tạo đề', 'Chấm bài', 'Báo cáo lớp'], image: 'tro-ly-giao-vien.webp', alt: 'Trợ lý giảng dạy dành cho giáo viên' },
]

const numbers = [['149', 'bài học'], [LAB_COUNT, 'phòng lab'], [MODEL_LESSON_IDS.length, 'mô hình 3D'], [GRADES.length, 'khối lớp']]

export default function Landing() {
  return (
    <main className="page-container">
      <section className="grid items-center gap-8 py-6 lg:grid-cols-[1.05fr_1fr] lg:py-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-orange-700">Công nghệ cấp 2, cấp 3 · có AI</p>
          <h1 className="mt-3 max-w-xl text-3xl font-black leading-tight text-slate-950 sm:text-4xl lg:text-[2.75rem]">
            Học Công nghệ trực quan hơn, dạy nhẹ nhàng hơn.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
            Mô hình 3D, phòng lab và gia sư AI cho lớp 6 đến lớp 12.
          </p>
          <p className="mt-4"><Link to="/thcs" className="inline-flex items-center gap-1 font-semibold text-blue-800 hover:underline">Vào trang THCS, lớp 6–9 <ArrowRight size={16} aria-hidden="true" /></Link></p>
          <p className="mt-6 text-sm font-semibold text-slate-700">Dùng thử ngay, không cần đăng kí</p>
          <DemoButtons className="mt-2" />
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
            <Link to="/register" className="inline-flex items-center gap-1 text-blue-800 hover:underline">Đăng kí <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link to="/login" className="text-slate-700 hover:underline">Đăng nhập</Link>
            <Link to="/guide" className="text-slate-700 hover:underline">Hướng dẫn</Link>
            <Link to="/judges" lang="en" className="text-slate-700 hover:underline">English: 5-minute tour</Link>
          </div>
        </div>
        <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          {/* index.html preloads this picture: keep srcSet and sizes the same in both */}
          <img src={asset('mo-hinh-3d.webp')} srcSet={pictureSet('mo-hinh-3d.webp')} sizes="(min-width: 1024px) 560px, calc(100vw - 32px)" fetchpriority="high" alt="Ảnh giao diện EngineLab AI: mô hình 3D động cơ bốn kì" width="1200" height="675" className="block h-auto w-full" />
        </figure>
      </section>

      <dl className="mt-4 grid grid-cols-4 gap-1 rounded-xl border border-slate-200 bg-white px-2 py-4 text-center sm:py-5">
        {numbers.map(([value, name]) => (
          <div key={name} className="flex flex-col-reverse"><dt className="text-xs text-slate-600 sm:text-sm">{name}</dt><dd className="text-xl font-bold text-blue-800 sm:text-3xl">{value}</dd></div>
        ))}
      </dl>

      <section aria-labelledby="features" className="mt-10">
        <h2 id="features" className="text-2xl font-bold text-slate-950">Tính năng nổi bật</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 md:gap-6">
          {features.map(({ icon: Icon, title, points, image, alt }) => (
            <article key={title} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <img src={asset(image)} srcSet={pictureSet(image)} sizes="(min-width: 768px) 560px, calc(100vw - 32px)" alt={alt} width="1200" height="600" loading="lazy" className="block aspect-[2/1] w-full border-b border-slate-100 object-cover object-top" />
              <div className="p-4">
                <h3 className="flex items-center gap-2 text-lg font-bold text-slate-950"><Icon size={20} className="text-orange-600" aria-hidden="true" />{title}</h3>
                <ul className="mt-2 flex flex-wrap gap-1.5">{points.map((point) => <li key={point} className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-900">{point}</li>)}</ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-xl border border-blue-200 bg-blue-50 p-6 text-slate-950 sm:p-8">
        <h2 className="text-2xl font-bold">Thử ngay</h2>
        <DemoButtons className="mt-5" />
      </section>
    </main>
  )
}
