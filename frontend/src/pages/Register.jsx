import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  ArrowLeft, ArrowRight, AtSign, BookOpenCheck, Check, CheckCircle2, Cog, Eye, EyeOff,
  GraduationCap, LockKeyhole, Mail, Phone, School, ShieldCheck, Sparkles, UserRound, UsersRound,
} from 'lucide-react'
import { useAuthStore } from '../store'
import GoogleSchoolButton from '../components/GoogleSchoolButton'
import { authAPI } from '../services/api'
import { PASSWORD_HINT, passwordProblem } from '../utils/passwordRules'

const roles = [
  {
    value: 'student',
    title: 'Học sinh THCS, THPT',
    shortTitle: 'Học sinh',
    subtitle: 'Học tập và phát triển năng lực',
    note: 'Tham gia bài học, làm quiz, nộp nhiệm vụ và theo dõi tiến độ cá nhân.',
    icon: GraduationCap,
  },
  {
    value: 'teacher',
    title: 'Giáo viên Công nghệ',
    shortTitle: 'Giáo viên',
    subtitle: 'Tổ chức và quản lý lớp học',
    note: 'Cần Mã mời giáo viên do quản trị viên của trường cấp. Nhập đúng mã là được xác minh ngay và nhận lớp phụ trách.',
    icon: UsersRound,
  },
]

const highlights = [
  { icon: BookOpenCheck, title: 'Học liệu tích hợp', text: 'Bài học, quiz và mô phỏng trực quan.' },
  { icon: Sparkles, title: 'Trợ giảng AI', text: 'Hỗ trợ giải đáp trong suốt hành trình học.' },
  { icon: ShieldCheck, title: 'Tiến độ được lưu riêng', text: 'Chỉ bạn và giáo viên lớp mình xem được kết quả học tập.' },
]

const Brand = () => (
  <Link to="/" className="register-brand" aria-label="EngineLab AI - Trang chủ">
    <span><Cog aria-hidden="true" /></span>
    <div><strong>EngineLab</strong><em>AI</em><small>Công nghệ lớp 6–12</small></div>
  </Link>
)

const Field = ({ icon: FieldIcon, label, hint, children }) => (
  <label className="register-field">
    <span className="register-field-label">{label}{hint && <small>{hint}</small>}</span>
    <span className="register-input">
      <FieldIcon aria-hidden="true" />
      {children}
    </span>
  </label>
)

export default function Register() {
  const navigate = useNavigate()
  const { register, isLoading, error } = useAuthStore()
  const [showPassword, setShowPassword] = useState(false)
  // A student joins with the teacher's class code, or types the class and school when there is no code yet
  const [noClassCode, setNoClassCode] = useState(false)
  const [agreed, setAgreed] = useState(false)
  // A teacher is verified by the school's invite code, or by signing in with a Google account the school listed
  const [verifyBy, setVerifyBy] = useState('invite')
  const [google, setGoogle] = useState({ enabled: false, client_id: null })
  const [googleAccount, setGoogleAccount] = useState(null)
  // School names for a student who types a class (class names repeat between schools)
  const [schools, setSchools] = useState([])
  useEffect(() => {
    authAPI.googleConfig().then(({ data }) => data?.enabled && setGoogle(data)).catch(() => {})
    authAPI.publicSchools().then(({ data }) => {
      setSchools(data || [])
      if (data?.length === 1) setFormData((current) => ({ ...current, school_id: String(data[0].id) }))
    }).catch(() => {})
  }, [])
  const handleGoogleCredential = useCallback((credential, email) => {
    setGoogleAccount({ credential, email })
    if (email) setFormData((current) => ({ ...current, email }))
  }, [])
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    full_name: '',
    student_class: '',
    class_code: '',
    role: 'student',
    invite_code: '',
    school_id: '',
  })

  const handleChange = ({ target: { name, value } }) => {
    setFormData((current) => ({ ...current, [name]: value }))
  }

  const chooseRole = (role) => {
    setFormData((current) => ({
      ...current,
      role,
      student_class: role === 'teacher' ? '' : current.student_class,
    }))
  }

  const passwordScore = useMemo(() => {
    const password = formData.password
    return [
      password.length >= 8,
      /[A-ZÀ-Ỹ]/.test(password) && /[a-zà-ỹ]/.test(password),
      /\d/.test(password),
      /[^A-Za-zÀ-ỹ0-9]/.test(password),
    ].filter(Boolean).length
  }, [formData.password])

  const passwordLabel = ['Chưa nhập', 'Yếu', 'Trung bình', 'Khá tốt', 'Mạnh'][passwordScore]
  const selectedRole = roles.find((role) => role.value === formData.role)
  const SelectedRoleIcon = selectedRole.icon

  const handleSubmit = async (event) => {
    event.preventDefault()

    const weakPassword = passwordProblem(formData.password, formData.username)
    if (weakPassword) {
      toast.error(weakPassword)
      return
    }

    const byGoogle = formData.role === 'teacher' && verifyBy === 'google'
    if (formData.role === 'teacher' && !byGoogle && !formData.invite_code.trim()) {
      toast.error('Giáo viên cần nhập Mã trường do quản trị viên của trường cấp')
      return
    }
    if (byGoogle && !googleAccount) {
      toast.error('Hãy bấm nút Google và chọn tài khoản email của trường')
      return
    }
    if (!formData.full_name.trim()) {
      toast.error('Vui lòng nhập họ và tên')
      return
    }

    if (!agreed) {
      toast.error('Hãy đọc và đồng ý với Điều khoản sử dụng và Chính sách bảo mật')
      return
    }

    if (formData.role === 'student' && !formData.student_class.trim() && !formData.class_code.trim()) {
      toast.error('Học sinh cần nhập lớp hoặc mã lớp')
      return
    }
    const typesClass = formData.role === 'student' && !formData.class_code.trim()
    if (typesClass && schools.length > 0 && !formData.school_id) {
      toast.error('Hãy chọn trường của em')
      return
    }

    const result = await register(
      formData.username.trim(),
      formData.email.trim(),
      formData.password,
      formData.full_name.trim(),
      formData.role,
      formData.student_class.trim(),
      formData.role === 'student' ? formData.class_code.trim() : '',
      formData.role === 'teacher'
        ? byGoogle ? { google_credential: googleAccount.credential } : { invite_code: formData.invite_code.trim() }
        : { school_id: typesClass && formData.school_id ? Number(formData.school_id) : null }
    )

    if (result.success) {
      toast.success(
        formData.role === 'teacher'
          ? 'Tạo tài khoản thành công. Mã trường đã xác minh bạn là giáo viên.'
          : formData.class_code.trim()
            ? 'Tạo tài khoản thành công. Bạn đã vào lớp bằng mã của giáo viên.'
            : 'Tạo tài khoản thành công. Giáo viên sẽ xác nhận bạn vào lớp.'
      )
      navigate('/login', { state: { role: formData.role, username: formData.username.trim() } })
    } else {
      toast.error(result.error || error || 'Tạo tài khoản thất bại')
    }
  }

  return (
    <main className="register-shell">
      <div className="register-grid" aria-hidden="true" />
      <aside className="register-story">
        <div className="register-story-inner">
          <Brand />

          <div className="register-intro">
            <span className="register-kicker"><i /> Nền tảng học tập ứng dụng AI</span>
            <h1>Khởi đầu hành trình<br /><em>môn Công nghệ.</em></h1>
            <p>Một không gian học tập dành riêng cho môn Công nghệ lớp 6 đến 12 — trực quan, chủ động và phù hợp với từng người học.</p>
          </div>

          <div className="register-highlights">
            {highlights.map(({ icon: HighlightIcon, title, text }) => (
              <article key={title}>
                <span><HighlightIcon aria-hidden="true" /></span>
                <div><h2>{title}</h2><p>{text}</p></div>
                <CheckCircle2 aria-hidden="true" />
              </article>
            ))}
          </div>

        </div>
      </aside>

      <section className="register-workspace">
        <header className="register-mobile-header">
          <Brand />
          <Link to="/login">Đăng nhập</Link>
        </header>

        <div className="register-form-wrap">
          <Link to="/login" className="register-back"><ArrowLeft aria-hidden="true" /> Quay lại đăng nhập</Link>

          <div className="register-heading">
            <span>THIẾT LẬP TÀI KHOẢN</span>
            <h2>Tạo tài khoản của bạn</h2>
            <p>Chỉ mất khoảng một phút để bắt đầu trải nghiệm.</p>
          </div>

          <div className="register-role-picker" role="radiogroup" aria-label="Bạn tham gia với vai trò">
            <p>Bạn tham gia với vai trò</p>
            <div>
              {roles.map((role) => {
                const RoleIcon = role.icon
                const active = formData.role === role.value
                return (
                  <button
                    key={role.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={`Vai trò ${role.title}: ${role.subtitle}`}
                    className={active ? 'active' : ''}
                    onClick={() => chooseRole(role.value)}
                  >
                    <span><RoleIcon aria-hidden="true" /></span>
                    <div><strong>{role.shortTitle}</strong><small>{role.subtitle}</small></div>
                    <i>{active && <Check aria-hidden="true" />}</i>
                  </button>
                )
              })}
            </div>
            <aside><SelectedRoleIcon aria-hidden="true" /><span><strong>{selectedRole.title}</strong>{selectedRole.note}</span></aside>
          </div>

          <form onSubmit={handleSubmit} className="register-form">
            <div className="register-form-row">
              <Field icon={UserRound} label="Họ và tên" hint="bắt buộc">
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder={formData.role === 'student' ? 'VD: Nguyễn Minh An' : 'VD: Cô Nguyễn Thị Lan'}
                  autoComplete="name"
                  required
                />
              </Field>

              {formData.role === 'student' ? (
                <>
                  {noClassCode ? (
                    <Field icon={School} label="Lớp" hint="giáo viên sẽ xác nhận">
                      <input
                        type="text"
                        name="student_class"
                        value={formData.student_class}
                        onChange={handleChange}
                        placeholder="VD: 8A1, 11A1"
                        autoComplete="organization"
                        required
                      />
                    </Field>
                  ) : (
                    <Field icon={School} label="Mã lớp" hint="giáo viên cung cấp">
                      <input
                        type="text"
                        name="class_code"
                        value={formData.class_code}
                        onChange={handleChange}
                        placeholder="VD: K7M2QX9T"
                        autoComplete="off"
                        maxLength={16}
                        required
                      />
                    </Field>
                  )}
                  <p className="register-password-hint" style={{ gridColumn: '1 / -1' }}>
                    {noClassCode ? 'Đã có mã lớp? ' : 'Chưa có mã lớp? '}
                    <button
                      type="button"
                      className="font-semibold underline"
                      onClick={() => {
                        setNoClassCode((current) => !current)
                        setFormData((current) => ({ ...current, class_code: '', student_class: '' }))
                      }}
                    >
                      {noClassCode ? 'Nhập mã lớp' : 'Tự nhập lớp và trường'}
                    </button>
                  </p>
                  {noClassCode && schools.length > 0 && (
                    <Field icon={School} label="Trường" hint="khi tự nhập lớp">
                      <select name="school_id" value={formData.school_id} onChange={handleChange}>
                        <option value="">Chọn trường của em</option>
                        {schools.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                      </select>
                    </Field>
                  )}
                </>
              ) : (
                verifyBy === 'google' ? (
                  <div className="register-field">
                    <span className="register-field-label">Gmail của trường<small>Google xác nhận</small></span>
                    {googleAccount
                      ? <p className="register-google-ok">✓ {googleAccount.email || 'Đã chọn tài khoản Google'} <button type="button" className="underline" onClick={() => setGoogleAccount(null)}>Đổi</button></p>
                      : <GoogleSchoolButton clientId={google.client_id} onCredential={handleGoogleCredential} />}
                  </div>
                ) : (
                <Field icon={ShieldCheck} label="Mã trường" hint="hoặc mã mời · bắt buộc">
                  <input
                    required
                    type="text"
                    name="invite_code"
                    value={formData.invite_code}
                    onChange={handleChange}
                    placeholder="VD: 7HQK2M9X"
                    autoComplete="off"
                    maxLength={16}
                  />
                </Field>
                )
              )}
            </div>

            {formData.role === 'teacher' && google.enabled && (
              <div className="register-verify-choice" role="radiogroup" aria-label="Cách xác minh giáo viên">
                {[['invite', 'Mã trường'], ['google', 'Gmail của trường']].map(([value, label]) => (
                  <button key={value} type="button" role="radio" aria-checked={verifyBy === value} onClick={() => { setVerifyBy(value); setGoogleAccount(null) }}>{label}</button>
                ))}
              </div>
            )}
            {formData.role === 'teacher' && (
              <p className="register-password-hint">
                {verifyBy === 'google'
                  ? 'Chọn tài khoản Google do trường cấp (hoặc địa chỉ Gmail nhà trường đã đăng kí). Tài khoản dùng chính email này.'
                  : 'Chưa có mã? Liên hệ quản trị viên của trường để được cấp Mã trường.'}
              </p>
            )}
            {formData.role === 'teacher' && (
              <Field icon={School} label="Lớp bạn dạy" hint="cách nhau bởi dấu phẩy">
                <input
                  type="text"
                  name="student_class"
                  value={formData.student_class}
                  onChange={handleChange}
                  placeholder="VD: 10A1, 11A2, 12A3"
                  maxLength={255}
                  autoComplete="off"
                />
              </Field>
            )}

            <div className="register-form-row">
              <Field icon={AtSign} label="Tên đăng nhập" hint="tối thiểu 3 kí tự">
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="VD: minhan11a1"
                  autoComplete="username"
                  minLength="3"
                  required
                />
              </Field>
              <Field icon={Mail} label="Email">
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="ban@example.com"
                  autoComplete="email"
                  readOnly={formData.role === 'teacher' && verifyBy === 'google' && Boolean(googleAccount)}
                  required
                />
              </Field>
            </div>

            <Field icon={LockKeyhole} label="Mật khẩu" hint="tối thiểu 8 kí tự">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Nhập mật khẩu an toàn"
                autoComplete="new-password"
                minLength="8"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
              </button>
            </Field>

            <div className={`register-strength score-${passwordScore}`}>
              <div>{[1, 2, 3, 4].map((level) => <i key={level} className={passwordScore >= level ? 'filled' : ''} />)}</div>
              <span>Độ an toàn: <strong>{passwordLabel}</strong></span>
            </div>
            <p className="register-password-hint">{PASSWORD_HINT}</p>

            <label className="register-password-hint" style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
              <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} required style={{ marginTop: '0.3rem' }} />
              <span>
                Tôi đồng ý với <Link to="/dieu-khoan" target="_blank" className="underline">Điều khoản sử dụng</Link> và <Link to="/chinh-sach-bao-mat" target="_blank" className="underline">Chính sách bảo mật</Link>.
                {formData.role === 'student' && ' Nếu em dưới 16 tuổi, cha mẹ hoặc người giám hộ đã đồng ý cho em đăng kí.'}
              </span>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="register-submit"
              aria-label={`Tạo tài khoản ${selectedRole.title}`}
            >
              <span>{isLoading ? 'Đang tạo tài khoản...' : `Tạo tài khoản ${selectedRole.shortTitle.toLowerCase()}`}</span>
              {!isLoading && <ArrowRight aria-hidden="true" />}
            </button>

          </form>

          <p className="register-login-link">Đã có tài khoản? <Link to="/login">Đăng nhập ngay <ArrowRight aria-hidden="true" /></Link></p>
        </div>
      </section>
    </main>
  )
}
