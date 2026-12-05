import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { teacherVerificationAPI } from '../services/api'
import { useAuthStore } from '../store'

const detail = (error, fallback) => (typeof error?.response?.data?.detail === 'string' ? error.response.data.detail : fallback)
const formatDate = (value) => new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short' }).format(new Date(value))

/** The two automatic ways a waiting teacher gets verified: a code to the school address, or colleagues confirming. */
export default function TeacherSelfVerification() {
  const user = useAuthStore((state) => state.user)
  const [state, setState] = useState(null)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState('')

  const load = useCallback(async () => {
    try {
      const { data } = await teacherVerificationAPI.status()
      setState(data)
      if (data.account_status !== user?.account_status && user) {
        useAuthStore.setState({ user: { ...user, account_status: data.account_status } })
      }
    } catch {
      setState(null)
    }
  }, [user])

  useEffect(() => { load() }, [load])

  if (!state || user?.role !== 'teacher' || state.account_status !== 'pending') return null

  const run = async (name, action) => {
    setBusy(name)
    try {
      await action()
    } catch (error) {
      toast.error(detail(error, 'Không thực hiện được. Hãy thử lại.'))
    } finally {
      setBusy('')
    }
  }

  const requestCode = (event) => {
    event.preventDefault()
    run('request', async () => {
      const { data } = await teacherVerificationAPI.requestCode({ email: email.trim() })
      toast.success(`Đã gửi mã tới ${data.sent_to}. Mã có hiệu lực ${data.expires_in_minutes} phút.`)
      load()
    })
  }

  const confirmCode = (event) => {
    event.preventDefault()
    run('confirm', async () => {
      await teacherVerificationAPI.confirmCode({ code: code.trim() })
      toast.success('Đã xác minh bằng email trường. Quản trị viên sẽ gán lớp phụ trách cho bạn.')
      useAuthStore.setState({ user: { ...user, account_status: 'verified', student_class: '' } })
      setState({ ...state, account_status: 'verified' })
    })
  }

  const field = 'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm'
  return (
    <section id="xac-minh" className="rounded-lg border border-amber-200 bg-amber-50/50 p-5">
      <h2 className="text-lg font-bold text-slate-950">Xác minh giáo viên tự động</h2>
      <p className="mt-1 text-sm leading-6 text-slate-700">
        Không cần chờ quản trị viên: chọn một trong hai cách dưới đây. Sau khi được xác minh, quản trị viên gán lớp phụ trách cho bạn.
        {state.expires_at && <> Yêu cầu tự hết hạn ngày <strong>{formatDate(state.expires_at)}</strong>.</>}
      </p>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-md border border-slate-200 bg-white p-4">
          <h3 className="font-bold text-slate-900">1. Email của trường</h3>
          {state.email_available ? (
            <>
              <p className="mt-1 text-sm text-slate-600">
                Nhập email do trường cấp. Tên miền được chấp nhận: {state.school_domains.map((item) => `@${item.domain} (${item.school_name})`).join(', ')}.
              </p>
              <form onSubmit={requestCode} className="mt-3 flex gap-2">
                <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="ten@truong.edu.vn" className={field} aria-label="Email của trường" />
                <button type="submit" disabled={busy === 'request'} className="secondary-button whitespace-nowrap">Gửi mã</button>
              </form>
              {state.code_sent_to && (
                <form onSubmit={confirmCode} className="mt-3 flex gap-2">
                  <input inputMode="numeric" pattern="\d{6}" maxLength={6} required value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))} placeholder="Mã 6 số" className={field} aria-label="Mã xác minh" />
                  <button type="submit" disabled={busy === 'confirm'} className="primary-button whitespace-nowrap">Xác minh</button>
                </form>
              )}
              {state.code_sent_to && <p className="mt-1 text-xs text-slate-500">Mã đã gửi tới {state.code_sent_to}.</p>}
            </>
          ) : (
            <p className="mt-1 text-sm text-slate-600">Trường của bạn chưa đăng kí tên miền email với hệ thống, hoặc hệ thống chưa bật gửi email. Hãy dùng cách 2.</p>
          )}
        </div>

        <div className="rounded-md border border-slate-200 bg-white p-4">
          <h3 className="font-bold text-slate-900">2. Đồng nghiệp xác nhận</h3>
          <p className="mt-1 text-sm text-slate-600">
            Nhờ {state.vouches_required} giáo viên đã xác minh của <strong>{state.school_name || 'trường bạn khai'}</strong> vào mục <em>Xác minh</em> và bấm xác nhận cho bạn.
          </p>
          <p className="mt-3 text-2xl font-bold text-slate-950">{state.vouches}/{state.vouches_required}</p>
          <p className="text-xs text-slate-500">đồng nghiệp đã xác nhận</p>
          <button type="button" className="mt-2 text-sm font-semibold text-blue-800 underline" onClick={load}>Cập nhật</button>
        </div>
      </div>
    </section>
  )
}
