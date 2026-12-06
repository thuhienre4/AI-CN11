import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SchoolGoogleAccounts, Schools, TeacherInvites } from '../components/admin/TeacherAccess'
import { accountsAPI, adminDashboardAPI } from '../services/api'

const ROLE_LABELS = { student: 'Học sinh', teacher: 'Giáo viên', admin: 'Quản trị viên', moderator: 'Quản trị viên' }
const STATUS_LABELS = { verified: 'Đã xác minh', pending: 'Chờ duyệt', rejected: 'Từ chối' }
const REASON_LABELS = {
  ok: 'Thành công',
  wrong_password: 'Sai mật khẩu',
  unknown_account: 'Không có tài khoản',
  inactive: 'Tài khoản bị khóa',
  rejected: 'Tài khoản bị từ chối',
  locked: 'Tạm khóa do sai nhiều lần',
}

const errorMessage = (error, fallback) => {
  const detail = error?.response?.data?.detail
  return typeof detail === 'string' ? detail : fallback
}
const dateTime = (value) => (value ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value)) : '—')
const shortDate = (iso) => { const [, month, day] = iso.split('-'); return `${day}/${month}` }

function StatTile({ label, value, note }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-950">{value}</p>
      {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
    </div>
  )
}

/** People who signed in each day: one series, so the title names it and no legend is needed. */
function DailyChart({ days }) {
  const [hover, setHover] = useState(null)
  const max = Math.max(1, ...days.map((day) => day.people))
  const width = 640
  const height = 180
  const gap = 6
  const bar = (width - gap * (days.length - 1)) / days.length
  const scale = (value) => (value / max) * (height - 24)
  return (
    <figure className="rounded-lg border border-slate-200 bg-white p-4">
      <figcaption className="text-sm font-bold text-slate-900">Số người đăng nhập mỗi ngày (14 ngày gần nhất)</figcaption>
      <div className="relative mt-3">
        <svg viewBox={`0 0 ${width} ${height + 20}`} className="w-full" role="img" aria-label="Biểu đồ số người đăng nhập mỗi ngày; số liệu chi tiết ở bảng bên dưới">
          {[0.5, 1].map((share) => (
            <line key={share} x1="0" x2={width} y1={height - (height - 24) * share} y2={height - (height - 24) * share} stroke="currentColor" className="text-slate-200" strokeWidth="1" />
          ))}
          <line x1="0" x2={width} y1={height} y2={height} stroke="currentColor" className="text-slate-300" strokeWidth="1" />
          {days.map((day, index) => {
            const x = index * (bar + gap)
            const h = scale(day.people)
            return (
              <g key={day.date} onMouseEnter={() => setHover(index)} onMouseLeave={() => setHover(null)}>
                {/* the hit area is the whole column, larger than the bar */}
                <rect x={x} y="0" width={bar} height={height} fill="transparent" />
                {h > 0 && <path d={`M${x},${height} v${-(h - 4)} q0,-4 4,-4 h${bar - 8} q4,0 4,4 v${h - 4} z`} className="fill-[var(--bp-blue,#1f4e79)]" opacity={hover === null || hover === index ? 1 : 0.55} />}
                {(index % 2 === 1 || days.length <= 7) && <text x={x + bar / 2} y={height + 15} textAnchor="middle" className="fill-slate-500 text-[11px]">{shortDate(day.date)}</text>}
              </g>
            )
          })}
          <text x="2" y="12" className="fill-slate-500 text-[11px]">{max}</text>
        </svg>
        {hover !== null && (
          <div className="pointer-events-none absolute top-0 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow" style={{ left: `${Math.min(80, (hover / days.length) * 100)}%` }}>
            <strong>{shortDate(days[hover].date)}</strong>: {days[hover].people} người đăng nhập · {days[hover].failed} lần sai
          </div>
        )}
      </div>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-slate-600">Xem bảng số liệu</summary>
        <table className="mt-2 w-full text-left text-xs">
          <thead><tr className="text-slate-500"><th className="py-1">Ngày</th><th>Người đăng nhập</th><th>Lần đăng nhập sai</th></tr></thead>
          <tbody>{days.map((day) => <tr key={day.date} className="border-t border-slate-100"><td className="py-1">{shortDate(day.date)}</td><td>{day.people}</td><td>{day.failed}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  )
}

/** Forgotten password: a one-time code the administrator hands over in person or by phone. */
function ResetCodeButton({ account, onIssued }) {
  const [busy, setBusy] = useState(false)
  const issue = async () => {
    if (!window.confirm(`Cấp mã đặt lại mật khẩu cho ${account.full_name || account.username}?\nChỉ cấp khi đã chắc chắn đúng người đang hỏi (gặp trực tiếp hoặc gọi điện).`)) return
    setBusy(true)
    try {
      const { data } = await accountsAPI.passwordResetCode(account.id)
      onIssued({ ...data, name: account.full_name || account.username })
    } catch (failure) {
      onIssued({ error: errorMessage(failure, 'Chưa cấp được mã.') })
    } finally {
      setBusy(false)
    }
  }
  return <button type="button" className="secondary-button whitespace-nowrap text-xs" disabled={busy} onClick={issue}>Cấp mã đặt lại</button>
}

function IssuedCode({ issued, onClose }) {
  if (issued.error) return <p role="alert" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{issued.error}</p>
  const copy = () => navigator.clipboard?.writeText(issued.code).catch(() => {})
  return (
    <div role="status" className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
      <p>Mã đặt lại mật khẩu cho <strong>{issued.name}</strong> (tên đăng nhập <strong>{issued.username}</strong>):</p>
      <p className="my-2 font-mono text-2xl font-bold tracking-widest">{issued.code}</p>
      <p>Dùng một lần, hết hạn {dateTime(issued.expires_at)}. Mã chỉ hiện lúc này: hãy đọc hoặc gửi riêng cho người đó. Họ vào trang đăng nhập → <em>Quên mật khẩu?</em> để đặt mật khẩu mới.</p>
      <div className="mt-2 flex gap-2"><button type="button" className="secondary-button" onClick={copy}>Sao chép mã</button><button type="button" className="secondary-button" onClick={onClose}>Đóng</button></div>
    </div>
  )
}

function Accounts() {
  const [issued, setIssued] = useState(null)
  const [filters, setFilters] = useState({ q: '', role: 'all', state: 'all', page: 1 })
  const [data, setData] = useState({ total: 0, items: [], size: 50 })
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      adminDashboardAPI.accounts(filters)
        .then(({ data: response }) => { if (active) { setData(response); setError('') } })
        .catch((failure) => active && setError(errorMessage(failure, 'Chưa tải được danh sách tài khoản.')))
    }, 250)
    return () => { active = false; clearTimeout(timer) }
  }, [filters])

  const pages = Math.max(1, Math.ceil(data.total / data.size))
  const set = (patch) => setFilters((current) => ({ ...current, page: 1, ...patch }))
  const field = 'rounded-md border border-slate-300 px-3 py-2 text-sm'
  return (
    <section className="mt-8">
      <h2 className="text-lg font-bold text-slate-950">Tài khoản ({data.total})</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <input value={filters.q} onChange={(event) => set({ q: event.target.value })} placeholder="Tìm tên, email, lớp…" aria-label="Tìm tài khoản" className={`${field} min-w-56 flex-1`} />
        <select value={filters.role} onChange={(event) => set({ role: event.target.value })} aria-label="Vai trò" className={field}>
          <option value="all">Mọi vai trò</option><option value="student">Học sinh</option><option value="teacher">Giáo viên</option><option value="admin">Quản trị viên</option>
        </select>
        <select value={filters.state} onChange={(event) => set({ state: event.target.value })} aria-label="Trạng thái" className={field}>
          <option value="all">Mọi trạng thái</option><option value="verified">Đã xác minh</option><option value="pending">Chờ duyệt</option><option value="rejected">Từ chối</option><option value="never_signed_in">Chưa từng đăng nhập</option>
        </select>
      </div>
      {error && <p role="alert" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
      {issued && <IssuedCode issued={issued} onClose={() => setIssued(null)} />}
      <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-2">Tài khoản</th><th className="p-2">Vai trò</th><th className="p-2">Lớp</th><th className="p-2">Trạng thái</th><th className="p-2">Tạo lúc</th><th className="p-2">Đăng nhập gần nhất</th><th className="p-2">Quên mật khẩu</th></tr></thead>
          <tbody>
            {data.items.map((item) => (
              <tr key={item.id} className="border-t border-slate-100">
                <td className="p-2"><strong className="block">{item.full_name || item.username}</strong><span className="text-xs text-slate-500">{item.username} · {item.email}</span></td>
                <td className="p-2">{ROLE_LABELS[item.role] || item.role}</td>
                <td className="p-2">{item.student_class || '—'}</td>
                <td className="p-2">{STATUS_LABELS[item.account_status] || item.account_status}</td>
                <td className="p-2 text-xs">{dateTime(item.created_at)}</td>
                <td className="p-2 text-xs">{item.last_login_at ? dateTime(item.last_login_at) : <span className="text-slate-400">Chưa đăng nhập</span>}</td>
                <td className="p-2">{ROLE_LABELS[item.role] && !['admin', 'moderator'].includes(item.role) ? <ResetCodeButton account={item} onIssued={setIssued} /> : <span className="text-xs text-slate-400">—</span>}</td>
              </tr>
            ))}
            {!data.items.length && <tr><td colSpan={7} className="p-4 text-center text-slate-500">Không có tài khoản phù hợp.</td></tr>}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="mt-3 flex items-center gap-2 text-sm">
          <button type="button" className="secondary-button" disabled={filters.page <= 1} onClick={() => setFilters((current) => ({ ...current, page: current.page - 1 }))}>Trước</button>
          <span>Trang {filters.page}/{pages}</span>
          <button type="button" className="secondary-button" disabled={filters.page >= pages} onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))}>Sau</button>
        </div>
      )}
    </section>
  )
}

function LoginLog() {
  const [result, setResult] = useState('all')
  const [q, setQ] = useState('')
  const [rows, setRows] = useState([])
  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      adminDashboardAPI.logins({ result, q }).then(({ data }) => active && setRows(data)).catch(() => active && setRows([]))
    }, 250)
    return () => { active = false; clearTimeout(timer) }
  }, [result, q])
  return (
    <section className="mt-8">
      <h2 className="text-lg font-bold text-slate-950">Nhật ký đăng nhập</h2>
      <p className="mt-1 text-sm text-slate-600">100 lần gần nhất; lưu 90 ngày. Không lưu mật khẩu, chỉ lưu tóm tắt trình duyệt và hệ điều hành.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Tìm tài khoản hoặc địa chỉ IP…" aria-label="Tìm trong nhật ký" className="min-w-56 flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm" />
        {[['all', 'Tất cả'], ['success', 'Thành công'], ['failed', 'Thất bại']].map(([value, label]) => (
          <button key={value} type="button" aria-pressed={result === value} onClick={() => setResult(value)} className={result === value ? 'primary-button' : 'secondary-button'}>{label}</button>
        ))}
      </div>
      <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-2">Thời điểm</th><th className="p-2">Tài khoản</th><th className="p-2">Kết quả</th><th className="p-2">Thiết bị</th><th className="p-2">Địa chỉ IP</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-slate-100">
                <td className="p-2 text-xs">{dateTime(row.created_at)}</td>
                <td className="p-2"><strong className="block">{row.name || row.account}</strong>{row.name && <span className="text-xs text-slate-500">{row.account} · {ROLE_LABELS[row.role] || ''}</span>}</td>
                <td className="p-2"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${row.success ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>{row.success ? '✓ ' : '✕ '}{REASON_LABELS[row.reason] || row.reason}</span></td>
                <td className="p-2 text-xs">{row.device}</td>
                <td className="p-2 font-mono text-xs">{row.ip_address}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={5} className="p-4 text-center text-slate-500">Chưa có lượt đăng nhập phù hợp.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  )
}

const TABS = [
  ['overview', 'Tổng quan'],
  ['schools', 'Trường'],
  ['invites', 'Mã mời giáo viên'],
  ['google', 'Gmail của trường'],
  ['accounts', 'Tài khoản'],
  ['logins', 'Nhật ký đăng nhập'],
]

function InviteTab({ kind }) {
  const [invites, setInvites] = useState([])
  const [google, setGoogle] = useState({ enabled: false, items: [] })
  const [schools, setSchools] = useState([])
  const [error, setError] = useState('')
  const load = useCallback(() => {
    const request = kind === 'invites' ? accountsAPI.teacherInvites() : kind === 'google' ? accountsAPI.googleAccounts() : Promise.resolve(null)
    Promise.all([request, accountsAPI.schools()])
      .then(([response, schoolResponse]) => {
        if (kind === 'invites') setInvites(response.data)
        if (kind === 'google') setGoogle(response.data)
        setSchools(schoolResponse.data)
        setError('')
      })
      .catch((failure) => setError(errorMessage(failure, 'Chưa tải được dữ liệu.')))
  }, [kind])
  useEffect(() => { load() }, [load])
  if (error) return <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{error}</p>
  if (kind === 'schools') return <Schools schools={schools} onChanged={load} />
  if (!schools.length) return <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Hãy tạo trường ở thẻ <strong>Trường</strong> trước.</p>
  return kind === 'invites'
    ? <TeacherInvites invites={invites} schools={schools} onChanged={load} />
    : <SchoolGoogleAccounts state={google} schools={schools} onChanged={load} />
}

export default function AdminDashboard() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.some(([id]) => id === params.get('tab')) ? params.get('tab') : 'overview'
  const chooseTab = (id) => setParams(id === 'overview' ? {} : { tab: id }, { replace: true })
  const [overview, setOverview] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(() => {
    adminDashboardAPI.overview()
      .then(({ data }) => { setOverview(data); setError('') })
      .catch((failure) => setError(errorMessage(failure, 'Chưa tải được dashboard. Trang này dành cho quản trị viên và cần máy chủ.')))
  }, [])
  useEffect(() => { load() }, [load])
  const accounts = overview?.accounts
  const signIns = overview?.sign_ins
  const daily = useMemo(() => overview?.daily || [], [overview])

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Quản trị</h1>
          <p className="mt-1 text-sm text-slate-600">Tài khoản, mã mời giáo viên và lượt truy cập của toàn trường. Giờ tính theo giờ Việt Nam.</p>
        </div>
        {tab === 'overview' && <button type="button" className="secondary-button" onClick={load}>Làm mới</button>}
      </div>
      <nav className="mt-5 flex flex-wrap gap-1 border-b border-slate-200" role="tablist" aria-label="Mục quản trị">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => chooseTab(id)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold ${tab === id ? 'border-[var(--bp-accent,#e2661f)] text-slate-950' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
            {label}
          </button>
        ))}
      </nav>
      {error && <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
      {tab === 'overview' && overview && (
        <>
          <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile label="Tổng tài khoản" value={accounts.total} note={`${accounts.students} học sinh · ${accounts.teachers} giáo viên · ${accounts.administrators} quản trị`} />
            <StatTile label="Tài khoản mới (7 ngày)" value={accounts.new_this_week} note={accounts.pending ? `${accounts.pending} đang chờ duyệt` : 'Không có tài khoản chờ duyệt'} />
            <StatTile label="Đăng nhập hôm nay" value={signIns.people_today} note={`${signIns.people_7_days} người trong 7 ngày`} />
            <StatTile label="Đăng nhập sai hôm nay" value={signIns.failed_today} note="Sai mật khẩu, không có tài khoản, bị khóa" />
          </section>
          <div className="mt-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
            <DailyChart days={daily} />
            <section className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="text-sm font-bold text-slate-900">Cảnh báo đăng nhập sai (24 giờ)</h2>
              {overview.suspicious_addresses.length ? (
                <>
                  <p className="mt-1 text-xs text-slate-600">Địa chỉ IP có từ 5 lần đăng nhập sai trở lên: có thể đang đoán mật khẩu.</p>
                  <ul className="mt-2 space-y-1 text-sm">{overview.suspicious_addresses.map((item) => <li key={item.ip_address} className="flex justify-between gap-2"><span className="font-mono text-xs">⚠ {item.ip_address}</span><strong>{item.failed} lần</strong></li>)}</ul>
                </>
              ) : <p className="mt-2 text-sm text-slate-600">✓ Không có địa chỉ nào đăng nhập sai bất thường.</p>}
            </section>
          </div>
        </>
      )}
      {tab === 'schools' && <InviteTab kind="schools" />}
      {tab === 'invites' && <InviteTab kind="invites" />}
      {tab === 'google' && <InviteTab kind="google" />}
      {tab === 'accounts' && <Accounts />}
      {tab === 'logins' && <LoginLog />}
    </main>
  )
}
