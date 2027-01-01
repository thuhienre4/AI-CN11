import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Bot, ChartNoAxesCombined, CircleHelp, ClipboardCheck, Cog, FileText, FlaskConical, Gamepad2, GraduationCap, House, LayoutDashboard, LogOut, Menu, ShieldAlert, ShieldCheck, X } from 'lucide-react'
import { useAuthStore } from '../store'
import NotificationBell from './NotificationBell'
import SpaceSwitch from './SpaceSwitch'
import { useSpace } from '../utils/space'
import { canActAsTeacher, isStaffRole, isVerified } from '../utils/roles'
import { SHOW_MATERIALS } from '../data/features'

export default function Navigation() {
  const { user, isAuthenticated, logout } = useAuthStore()
  const space = useSpace(user)
  const home = space === 'thcs' ? '/thcs' : '/'
  const location = useLocation()
  const [open, setOpen] = useState(false)
  useEffect(() => { setOpen(false) }, [location.pathname])
  useEffect(() => {
    const close = (event) => { if (event.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])
  if (['/login', '/register'].includes(location.pathname)) return null
  const teacher = canActAsTeacher(user)
  const awaitingReview = isStaffRole(user) && !isVerified(user)
  const links = [[home, 'Trang chủ', House], ['/ai-workspace', 'Không gian AI', Bot], ['/classroom', 'Lớp học', GraduationCap], ['/vr-lab', 'Phòng lab', FlaskConical], ['/practice-bank', teacher ? 'Kho đề' : 'Luyện tập', ClipboardCheck], [teacher ? '/game-rooms' : '/game-rooms/join', 'Phòng quiz', Gamepad2], ...(SHOW_MATERIALS ? [['/materials', 'Tài liệu', FileText]] : []), ['/progress', 'Tiến độ', ChartNoAxesCombined]]
  const canReviewAccounts = teacher
  if (canReviewAccounts) links.splice(3, 0, ['/accounts', 'Xác minh', ShieldCheck])
  if (teacher) links.splice(2, 0, ['/ai-safety', 'An toàn AI', ShieldAlert])
  // Administrators only: accounts and sign-ins of the whole school
  if (['admin', 'moderator'].includes(user?.role) && isVerified(user)) links.unshift(['/admin', 'Quản trị', LayoutDashboard])
  // On a phone the five places used most stay one tap away; the rest is in the menu
  const quick = [home, '/vr-lab', '/practice-bank', '/classroom', '/progress'].map((to) => links.find((link) => link[0] === to))
  return <><header className="app-header"><div className="app-header-inner">
    <div className="flex items-center gap-3"><Link to={home} className={`app-brand ${isAuthenticated ? '' : 'app-brand-guest'}`} aria-label="EngineLab AI — Trang chủ"><span className="app-brand-mark"><Cog size={21} strokeWidth={1.8} /></span><strong>EngineLab<span> AI</span></strong></Link><SpaceSwitch /></div>
    {isAuthenticated ? <><nav className="app-desktop-nav" aria-label="Điều hướng chính">{links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}</nav><div className="app-account">{teacher && !String(localStorage.getItem('token') || '').startsWith('local-token-') && <NotificationBell />}<Link to="/guide" className="app-help-link" aria-label="Hướng dẫn sử dụng" title="Hướng dẫn sử dụng"><CircleHelp size={19} /></Link><Link to="/account" title="Tài khoản, bảo mật và dữ liệu"><span><strong>{user?.full_name || user?.username}</strong><small>{awaitingReview ? 'Chờ xác minh' : user?.role === 'teacher' ? (user?.account_status === 'verified' ? 'Giáo viên ✓' : 'Giáo viên') : teacher ? 'Quản trị viên' : 'Học sinh'}</small></span></Link><button type="button" onClick={logout} aria-label="Đăng xuất" title="Đăng xuất"><LogOut size={18} /></button></div><button type="button" className="app-menu-toggle" aria-label={open ? 'Đóng menu' : 'Mở menu'} aria-expanded={open} aria-controls="app-mobile-menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button></> : <div className="flex items-center gap-2"><Link to="/guide" className="hidden whitespace-nowrap sm:inline text-sm font-semibold text-slate-700 hover:text-blue-800">Hướng dẫn</Link><Link to="/login" className="studio-button">Đăng nhập</Link></div>}
    </div>{isAuthenticated && open && <nav id="app-mobile-menu" className="app-mobile-menu" aria-label="Điều hướng di động">{links.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/'}><Icon size={18} />{label}</NavLink>)}<NavLink to="/account"><ShieldCheck size={18} />Tài khoản và dữ liệu</NavLink><NavLink to="/guide"><CircleHelp size={18} />Hướng dẫn sử dụng</NavLink><button type="button" onClick={logout}><LogOut size={18} />Đăng xuất</button></nav>}
  </header>
  {isAuthenticated && <nav className="app-bottom-nav" aria-label="Lối tắt dưới màn hình">{quick.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/'}><Icon size={21} strokeWidth={1.8} aria-hidden="true" />{label}</NavLink>)}</nav>}</>
}
