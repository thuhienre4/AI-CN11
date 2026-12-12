import { Link } from 'react-router-dom'

export const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || 'dothuhien_c3nguyenvancu@hanoi.edu.vn'

export default function SiteFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <p>© {year} EngineLab AI · Học Công nghệ THPT trực quan hơn</p>
        <nav aria-label="Thông tin" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link to="/guide" className="hover:text-blue-800 hover:underline">Hướng dẫn sử dụng</Link>
          <Link to="/chinh-sach-bao-mat" className="hover:text-blue-800 hover:underline">Chính sách bảo mật</Link>
          <Link to="/dieu-khoan" className="hover:text-blue-800 hover:underline">Điều khoản sử dụng</Link>
          {CONTACT_EMAIL
            ? <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-blue-800 hover:underline">Liên hệ</a>
            : <Link to="/chinh-sach-bao-mat#lien-he" className="hover:text-blue-800 hover:underline">Liên hệ</Link>}
        </nav>
      </div>
    </footer>
  )
}
