import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Cog, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import GoogleSchoolButton from '../components/GoogleSchoolButton'
import { authAPI } from '../services/api'

function Brand() { return <Link to="/" className="app-brand"><span className="app-brand-mark"><Cog size={21} strokeWidth={1.8} /></span><strong>EngineLab<span> AI</span></strong></Link> }

const errorMessage = (error) => {
  const detail = error?.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) return 'Kiểm tra lại: mật khẩu mới cần ít nhất 8 kí tự, có cả chữ và số.'
  return 'Chưa kết nối được máy chủ. Vui lòng thử lại.'
}

/** Password fields shared by both ways of recovering an account. */
function NewPassword({ value, onChange, confirm, onConfirm }) {
  const [show, setShow] = useState(false)
  return (
    <>
      <div className="studio-auth-field">
        <label htmlFor="new-password">Mật khẩu mới</label>
        <input id="new-password" type={show ? 'text' : 'password'} autoComplete="new-password" required minLength={8} maxLength={128} value={value} onChange={(event) => onChange(event.target.value)} placeholder="Ít nhất 8 kí tự, có chữ và số" />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </div>
      <div className="studio-auth-field">
        <label htmlFor="confirm-password">Nhập lại mật khẩu mới</label>
        <input id="confirm-password" type={show ? 'text' : 'password'} autoComplete="new-password" required value={confirm} onChange={(event) => onConfirm(event.target.value)} />
      </div>
    </>
  )
}

export default function ForgotPassword() {
  const navigate = useNavigate()
  const location = useLocation()
  const [way, setWay] = useState('code')
  const [username, setUsername] = useState(location.state?.username || '')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [google, setGoogle] = useState({ enabled: false, client_id: null })
  const [googleCredential, setGoogleCredential] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    authAPI.googleConfig().then(({ data }) => setGoogle(data)).catch(() => {})
  }, [])

  const onCredential = useCallback((credential, email) => {
    setGoogleCredential({ credential, email })
    setError('')
  }, [])

  const finished = (data) => {
    toast.success('Đã đổi mật khẩu. Hãy đăng nhập bằng mật khẩu mới.')
    navigate('/login', { replace: true, state: { username: data.username } })
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (password !== confirm) {
      setError('Hai lần nhập mật khẩu mới chưa giống nhau.')
      return
    }
    if (way === 'google' && !googleCredential) {
      setError('Hãy bấm nút Google để xác nhận tài khoản trước.')
      return
    }
    setBusy(true)
    try {
      const { data } = way === 'code'
        ? await authAPI.resetPassword({ username: username.trim(), code: code.trim(), new_password: password })
        : await authAPI.resetPasswordWithGoogle({ google_credential: googleCredential.credential, new_password: password })
      finished(data)
    } catch (failure) {
      setError(errorMessage(failure))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="studio-auth">
      <section className="studio-auth-story">
        <Brand />
        <div>
          <span className="studio-tag">KHÔI PHỤC TÀI KHOẢN</span>
          <h1 className="mt-6">Quên mật khẩu?<br />Đặt mật khẩu mới.</h1>
          <p>Mật khẩu được lưu ở dạng mã hoá nên không ai xem lại được, kể cả quản trị viên. Bạn sẽ chọn một mật khẩu mới.</p>
        </div>
        <small>EngineLab AI · Đồng hành cùng học sinh và giáo viên</small>
      </section>
      <section className="studio-auth-form">
        <div className="studio-auth-card">
          <div className="studio-auth-mobile-brand"><Brand /></div>
          <h2>Đặt lại mật khẩu</h2>
          {google.enabled && (
            <div className="studio-tabs" role="group" aria-label="Cách xác nhận">
              <button type="button" aria-pressed={way === 'code'} onClick={() => setWay('code')}>Mã từ quản trị viên</button>
              <button type="button" aria-pressed={way === 'google'} onClick={() => setWay('google')}>Gmail của trường</button>
            </div>
          )}
          <form onSubmit={submit}>
            {way === 'code' ? (
              <>
                <p className="register-password-hint" style={{ margin: '0 0 20px' }}>
                  Liên hệ quản trị viên của trường (gặp trực tiếp hoặc gọi điện) để nhận <strong>mã đặt lại mật khẩu</strong>. Mã dùng một lần, hiệu lực 24 giờ.
                </p>
                <div className="studio-auth-field">
                  <label htmlFor="username">Tên đăng nhập hoặc email</label>
                  <input id="username" autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} autoCapitalize="none" spellCheck={false} />
                </div>
                <div className="studio-auth-field">
                  <label htmlFor="reset-code">Mã đặt lại</label>
                  <input id="reset-code" required autoComplete="one-time-code" value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="VD: K7M2QX9P" autoCapitalize="characters" spellCheck={false} maxLength={20} className="font-mono tracking-widest" />
                </div>
              </>
            ) : (
              <div className="studio-auth-field">
                <p className="register-password-hint" style={{ margin: '0 0 12px' }}>
                  Dành cho giáo viên đăng kí bằng Gmail của trường: xác nhận bằng chính tài khoản Google đó.
                </p>
                {googleCredential
                  ? <p className="register-password-hint" style={{ margin: 0 }}>✓ Đã xác nhận <strong>{googleCredential.email}</strong> · <button type="button" className="underline" onClick={() => setGoogleCredential(null)}>Đổi tài khoản</button></p>
                  : <GoogleSchoolButton clientId={google.client_id} onCredential={onCredential} />}
              </div>
            )}
            <NewPassword value={password} onChange={setPassword} confirm={confirm} onConfirm={setConfirm} />
            {error && <div role="alert" className="studio-auth-error">{error}</div>}
            <button type="submit" className="studio-button" disabled={busy}>{busy ? 'Đang đổi mật khẩu…' : 'Đổi mật khẩu'}<ArrowRight size={17} /></button>
          </form>
          <p className="studio-auth-signup"><Link to="/login">Quay lại đăng nhập</Link></p>
        </div>
      </section>
    </main>
  )
}
