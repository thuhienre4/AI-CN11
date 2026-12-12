import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Cog, Eye, EyeOff } from 'lucide-react'
import { useAuthStore } from '../store'
import { HAS_SERVER } from '../services/api'
import DemoButtons from '../components/DemoButtons'

function Brand() { return <Link to="/" className="app-brand"><span className="app-brand-mark"><Cog size={21} strokeWidth={1.8} /></span><strong>EngineLab<span> AI</span></strong></Link> }

// Only an address inside this app is followed after sign-in
const returnPath = (from) =>
  typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') && !/^\/(login|register|forgot-password)(\/|\?|#|$)/.test(from) ? from : '/'

// The page opened after sign-in is fetched while the form is being filled in, so it appears at once
const prefetchNextPage = () => import('./Dashboard').catch(() => {})

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isLoading } = useAuthStore()
  const remembered = localStorage.getItem('enginelab-remembered-user') || ''
  const [username, setUsername] = useState(location.state?.username || remembered)
  const [password, setPassword] = useState('')
  // With a server the account decides the role; the tabs only choose the role of a demo account on this device
  const [role, setRole] = useState(location.state?.role || 'student')
  const [remember, setRemember] = useState(Boolean(remembered))
  const [show, setShow] = useState(false)
  const [capsLock, setCapsLock] = useState(false)
  const [error, setError] = useState('')
  const passwordRef = useRef(null)
  const usernameRef = useRef(null)

  useEffect(() => {
    ;(username ? passwordRef : usernameRef).current?.focus()
    const idle = window.requestIdleCallback || ((callback) => window.setTimeout(callback, 1200))
    const cancel = window.cancelIdleCallback || window.clearTimeout
    const handle = idle(prefetchNextPage)
    return () => cancel(handle)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    const result = await login(username.trim(), password, HAS_SERVER ? null : role)
    if (!result.success) {
      setError(result.error || 'Không thể đăng nhập. Vui lòng kiểm tra thông tin.')
      passwordRef.current?.select()
      return
    }
    if (remember) localStorage.setItem('enginelab-remembered-user', username.trim())
    else localStorage.removeItem('enginelab-remembered-user')
    navigate(returnPath(location.state?.from), { replace: true })
  }

  const watchCapsLock = (event) => setCapsLock(Boolean(event.getModifierState?.('CapsLock')))

  return (
    <main className="studio-auth">
      <section className="studio-auth-story">
        <Brand />
        <div>
          <span className="studio-tag">CÔNG NGHỆ THPT · LỚP 10 — 12</span>
          <h1 className="mt-6">Hiểu sâu hơn.<br />Tiến xa hơn.</h1>
          <p>Không gian học tập và giảng dạy với trợ lý AI, bài học tương tác và thực hành kĩ thuật.</p>
        </div>
        <small>EngineLab AI · Đồng hành cùng học sinh và giáo viên</small>
      </section>
      <section className="studio-auth-form">
        <div className="studio-auth-card">
          <div className="studio-auth-mobile-brand"><Brand /></div>
          <h2>Chào mừng trở lại</h2>
          <p>{HAS_SERVER ? 'Học sinh, giáo viên và quản trị viên đăng nhập cùng một nơi.' : 'Bản dùng thử: tài khoản được lưu trên máy này.'}</p>
          {!HAS_SERVER && (
            <div className="studio-tabs" role="group" aria-label="Vai trò dùng thử">
              {['student', 'teacher'].map((value) => (
                <button type="button" key={value} aria-pressed={role === value} onClick={() => setRole(value)}>{value === 'student' ? 'Học sinh' : 'Giáo viên'}</button>
              ))}
            </div>
          )}
          <form onSubmit={submit}>
            <div className="studio-auth-field">
              <label htmlFor="username">Tên đăng nhập hoặc email</label>
              <input id="username" ref={usernameRef} autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Nhập tài khoản của bạn" autoCapitalize="none" spellCheck={false} />
            </div>
            <div className="studio-auth-field">
              <label htmlFor="password">Mật khẩu</label>
              <input id="password" ref={passwordRef} type={show ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} onKeyUp={watchCapsLock} onKeyDown={watchCapsLock} placeholder="Nhập mật khẩu" />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            {capsLock && <p className="studio-auth-hint" role="status">Phím Caps Lock đang bật.</p>}
            <label className="studio-remember"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />Ghi nhớ tên đăng nhập</label>
            {error && <div role="alert" className="studio-auth-error">{error}</div>}
            <button type="submit" className="studio-button" disabled={isLoading}>{isLoading ? 'Đang đăng nhập…' : 'Đăng nhập'}<ArrowRight size={17} /></button>
          </form>
          <p className="studio-auth-signup">{HAS_SERVER ? <Link to="/forgot-password" state={{ username: username.trim() }}>Quên mật khẩu?</Link> : 'Quên mật khẩu? Nhờ giáo viên chủ nhiệm hoặc quản trị viên của trường hỗ trợ.'}</p>
          <p className="studio-auth-signup">Chưa có tài khoản? <Link to="/register">Đăng kí</Link> · <Link to="/guide">Hướng dẫn sử dụng</Link></p>
          <div className="mt-5 border-t border-slate-200 pt-4">
            <p className="mb-2 text-sm font-semibold text-slate-700">Hoặc dùng thử, không cần đăng kí</p>
            <DemoButtons compact />
          </div>
        </div>
      </section>
    </main>
  )
}
