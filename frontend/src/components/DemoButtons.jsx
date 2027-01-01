import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { GraduationCap, UsersRound } from 'lucide-react'
import { useAuthStore } from '../store'

// "Dùng thử không cần đăng kí": each visitor gets a fresh account of their own, removed after a few hours
export default function DemoButtons({ className = '', compact = false, home = '/' }) {
  const navigate = useNavigate()
  const startDemo = useAuthStore((state) => state.startDemo)
  const isLoading = useAuthStore((state) => state.isLoading)

  const start = async (role) => {
    const result = await startDemo(role)
    if (!result.success) {
      toast.error(result.error)
      return
    }
    toast.success(role === 'teacher' ? 'Đã mở lớp học dùng thử với 3 học sinh mẫu.' : 'Đã mở tài khoản học sinh dùng thử.')
    navigate(result.role === 'teacher' ? '/classroom' : home, { replace: true })
  }

  const base = 'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition disabled:cursor-wait disabled:opacity-60'
  const size = compact ? 'px-3 py-2 text-sm' : 'px-3 py-3 text-sm sm:px-4 sm:text-base'
  return (
    <div className={`grid grid-cols-2 gap-2 sm:flex sm:flex-wrap ${className}`}>
      <button
        type="button"
        disabled={isLoading}
        onClick={() => start('student')}
        aria-label="Dùng thử với vai trò học sinh, không cần đăng kí"
        className={`${base} ${size} bg-blue-800 text-white hover:bg-blue-900`}
      >
        <GraduationCap size={18} aria-hidden="true" /><span><span className="hidden sm:inline">Dùng thử: </span>Học sinh</span>
      </button>
      <button
        type="button"
        disabled={isLoading}
        onClick={() => start('teacher')}
        aria-label="Dùng thử với vai trò giáo viên, không cần đăng kí"
        className={`${base} ${size} border border-slate-300 bg-white text-slate-900 hover:bg-slate-50`}
      >
        <UsersRound size={18} aria-hidden="true" /><span><span className="hidden sm:inline">Dùng thử: </span>Giáo viên</span>
      </button>
    </div>
  )
}
