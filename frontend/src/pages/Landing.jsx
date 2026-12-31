import { Link } from 'react-router-dom'
import { ArrowRight, Bot, Box, BriefcaseBusiness, ClipboardList, GraduationCap, School, UsersRound } from 'lucide-react'
import DemoButtons from '../components/DemoButtons'

const asset = (name) => `${import.meta.env.BASE_URL}landing/${name}`
const pictureSet = (name) => `${asset(name.replace('.webp', '-800.webp'))} 800w, ${asset(name)} 1200w`

const features = [
  {
    icon: Box,
    title: 'Mô hình 3D và phòng lab',
    text: 'Xoay, phóng to, xem động cơ bốn kì chạy từng kì, hệ thống truyền lực hay hình chiếu vuông góc ngay trên trình duyệt.',
    image: 'mo-hinh-3d.webp',
    alt: 'Ảnh giao diện mô hình 3D động cơ bốn kì trong EngineLab AI',
  },
  {
    icon: BriefcaseBusiness,
    title: 'Một ngày làm nghề',
    text: 'Nhập vai kĩ thuật viên, xử lí tình huống ở nơi làm việc của 15 nghề kĩ thuật để định hướng nghề nghiệp.',
    image: 'mot-ngay-lam-nghe.webp',
    alt: 'Ảnh giao diện trải nghiệm Một ngày làm nghề',
  },
  {
    icon: Bot,
    title: 'Gia sư AI theo bài đang học',
    text: 'Gợi ý từng bước thay vì đưa đáp án ngay. Hệ thống tự che email, số điện thoại trước khi gửi câu hỏi cho AI.',
    image: 'gia-su-ai.webp',
    alt: 'Ảnh giao diện gia sư AI trả lời câu hỏi về động cơ bốn kì',
  },
  {
    icon: ClipboardList,
    title: 'Trợ lý và lớp học cho thầy cô',
    text: 'Soạn bài, tạo đề, xây dựng tiêu chí đánh giá; giao nhiệm vụ, chấm theo tiêu chí và theo dõi tiến độ cả lớp.',
    image: 'tro-ly-giao-vien.webp',
    alt: 'Ảnh giao diện trợ lý giảng dạy dành cho giáo viên',
  },
]

const audiences = [
  { icon: GraduationCap, title: 'Học sinh lớp 10–12', text: 'Học môn Công nghệ theo sách Kết nối tri thức, ôn tập theo chương và luyện đề tốt nghiệp THPT.' },
  { icon: UsersRound, title: 'Giáo viên Công nghệ', text: 'Tổ chức lớp học trực tuyến, giao bài, chấm theo tiêu chí và nhận cảnh báo học sinh cần hỗ trợ.' },
  { icon: School, title: 'Nhà trường', text: 'Cấp Mã trường cho giáo viên, quản lí lớp trong trường mình; dữ liệu mỗi trường tách riêng.' },
]

export default function Landing() {
  return (
    <main className="page-container">
      <section className="grid items-center gap-8 py-6 lg:grid-cols-[1.05fr_1fr] lg:py-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-orange-700">Nền tảng học Công nghệ THPT ứng dụng AI</p>
          <h1 className="mt-3 max-w-xl text-3xl font-black leading-tight text-slate-950 sm:text-4xl lg:text-[2.75rem]">
            Học Công nghệ trực quan hơn, dạy nhẹ nhàng hơn.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
            EngineLab AI biến bài học Công nghệ lớp 10–12 thành mô hình 3D, phòng lab, trò chơi và tình huống nghề nghiệp, kèm gia sư AI cho học sinh và trợ lý soạn bài cho giáo viên.
          </p>
          <DemoButtons className="mt-6" />
          <p className="mt-2 text-sm text-slate-500">Không cần đăng kí. Tài khoản dùng thử của riêng bạn, tự xoá sau vài giờ.</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
            <Link to="/register" className="inline-flex items-center gap-1 text-blue-800 hover:underline">Đăng kí tài khoản <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link to="/login" className="text-slate-700 hover:underline">Đăng nhập</Link>
            <Link to="/guide" className="text-slate-700 hover:underline">Xem hướng dẫn sử dụng</Link>
          </div>
        </div>
        <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          {/* index.html preloads this picture: keep srcSet and sizes the same in both */}
          <img src={asset('mo-hinh-3d.webp')} srcSet={pictureSet('mo-hinh-3d.webp')} sizes="(min-width: 1024px) 560px, calc(100vw - 32px)" fetchpriority="high" alt="Ảnh giao diện EngineLab AI: mô hình 3D động cơ bốn kì" width="1200" height="675" className="block h-auto w-full" />
        </figure>
      </section>

      <section aria-labelledby="features" className="mt-10">
        <h2 id="features" className="text-2xl font-bold text-slate-950">Có gì trong EngineLab AI</h2>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          {features.map(({ icon: Icon, title, text, image, alt }) => (
            <article key={title} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <img src={asset(image)} srcSet={pictureSet(image)} sizes="(min-width: 768px) 560px, calc(100vw - 32px)" alt={alt} width="1200" height="675" loading="lazy" className="block h-auto w-full border-b border-slate-100" />
              <div className="p-5">
                <h3 className="flex items-center gap-2 text-lg font-bold text-slate-950"><Icon size={20} className="text-orange-600" aria-hidden="true" />{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="audience" className="mt-12">
        <h2 id="audience" className="text-2xl font-bold text-slate-950">Dành cho ai</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {audiences.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-xl border border-slate-200 bg-white p-5">
              <Icon size={24} className="text-blue-800" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-slate-950">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-xl bg-slate-900 p-6 text-white sm:p-8">
        <h2 className="text-2xl font-bold">Thử ngay trong một phút</h2>
        <p className="mt-2 max-w-2xl text-slate-300">Chọn vai trò để vào thẳng ứng dụng. Tài khoản giáo viên dùng thử có sẵn một lớp với 3 học sinh mẫu.</p>
        <DemoButtons className="mt-5" />
      </section>
    </main>
  )
}
