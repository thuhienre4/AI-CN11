import { Link } from 'react-router-dom'

export const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || 'dothuhien_c3nguyenvancu@hanoi.edu.vn'

export default function SiteFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="mt-10 border-t border-slate-200 bg-white/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <p>© {year} EngineLab AI</p>
        <nav aria-label="Thông tin" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link to="/guide" className="hover:text-blue-800 hover:underline">Hướng dẫn</Link>
          <Link to="/chinh-sach-bao-mat" className="hover:text-blue-800 hover:underline">Bảo mật</Link>
          <Link to="/dieu-khoan" className="hover:text-blue-800 hover:underline">Điều khoản</Link>
          <Link to="/ghi-cong" className="hover:text-blue-800 hover:underline">Ghi công</Link>
          <Link to="/judges" lang="en" className="hover:text-blue-800 hover:underline">English tour</Link>
          {CONTACT_EMAIL
            ? <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-blue-800 hover:underline">Liên hệ</a>
            : <Link to="/chinh-sach-bao-mat#lien-he" className="hover:text-blue-800 hover:underline">Liên hệ</Link>}
        </nav>
      </div>
    </footer>
  )
}
