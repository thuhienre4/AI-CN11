import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store'

export const isDemoUser = (user) =>
  Boolean(user?.demo || /@dungthu\.example$/i.test(user?.email || '') || String(user?.username || '').startsWith('dungthu-'))

// A visitor on a try-it account is told it is temporary, and can leave it to sign up
export const isJudgeUser = (user) => /@giamkhao\.example$/i.test(user?.email || '')

export default function DemoNotice() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  if (isJudgeUser(user)) return (
    <div role="status" lang="en" className="border-b border-blue-200 bg-blue-50 px-4 py-1.5 text-center text-xs text-blue-950 sm:text-sm">
      <strong>Judge account</strong><span className="hidden sm:inline"> · shared by the jury, please type no personal details</span> · <Link to="/judges" className="font-semibold underline">5-minute tour</Link>
    </div>
  )
  if (!isDemoUser(user)) return null

  const signUp = () => {
    logout()
    navigate('/register')
  }

  return (
    <div role="status" className="border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-center text-xs text-amber-900 sm:text-sm">
      <strong>Tài khoản dùng thử</strong> · tự xoá sau vài giờ{user.role === 'teacher' && ' · số liệu lớp là mẫu'}<span className="hidden sm:inline"> · 5 lượt AI/ngày</span> ·{' '}
      <button type="button" onClick={signUp} className="font-semibold underline hover:text-amber-950">Đăng kí thật</button>
    </div>
  )
}
