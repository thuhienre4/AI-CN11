import { useState } from 'react'
import toast from 'react-hot-toast'

import { chatAPI } from '../services/api'
import { looksLikeKey, maskKey, readPersonalKey, removePersonalKey, savePersonalKey } from '../utils/personalAiKey'

const detail = (error, fallback) => (typeof error?.response?.data?.detail === 'string' ? error.response.data.detail : fallback)

/** A teacher may use their own Gemini key: kept in this browser only, checked before it is saved. */
export default function PersonalAiKey() {
  const [saved, setSaved] = useState(readPersonalKey())
  const [value, setValue] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)

  const check = async (event) => {
    event.preventDefault()
    const key = value.trim()
    if (!looksLikeKey(key)) {
      toast.error('Khóa API thường dài hơn 20 kí tự và không có khoảng trắng.')
      return
    }
    setBusy(true)
    try {
      await chatAPI.checkKey(key)
      savePersonalKey(key)
      setSaved(key)
      setValue('')
      toast.success('Khóa hoạt động. Từ giờ AI dùng khóa riêng của bạn trên trình duyệt này.')
    } catch (error) {
      toast.error(detail(error, 'Chưa kiểm tra được khóa. Hãy thử lại.'))
    } finally {
      setBusy(false)
    }
  }

  const remove = () => {
    removePersonalKey()
    setSaved('')
    toast.success('Đã xóa khóa riêng. AI dùng lại khóa của trường.')
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold text-slate-950">Khóa API Gemini riêng</h2>
      <div className="mt-3 space-y-3 text-sm leading-6 text-slate-700">
        <p>
          Không bắt buộc. Khi có khóa riêng, trợ lý AI và Không gian AI dùng tài khoản Gemini của bạn: không bị giới hạn lượt
          mỗi ngày của trường, chi phí tính vào tài khoản Google của bạn.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Khóa chỉ lưu trên <strong>trình duyệt này</strong>, gửi kèm mỗi yêu cầu AI; máy chủ dùng xong không lưu lại.</li>
          <li>Không dùng trên máy tính dùng chung. Đăng xuất không xóa khóa; hãy bấm “Xóa khóa” trước khi rời máy.</li>
          <li>Tạo khóa tại <a className="font-semibold text-blue-800 underline" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">aistudio.google.com/apikey</a>. Xem hướng dẫn chi tiết ở trang Hướng dẫn, mục AI.</li>
        </ul>
        {saved ? (
          <div className="flex flex-wrap items-center gap-3 rounded-md bg-emerald-50 p-3">
            <span>Đang dùng khóa riêng: <code className="font-mono">{maskKey(saved)}</code></span>
            <button type="button" className="secondary-button" onClick={remove}>Xóa khóa</button>
          </div>
        ) : (
          <p className="rounded-md bg-slate-50 p-3">Đang dùng khóa AI của trường.</p>
        )}
        <form onSubmit={check} className="flex flex-wrap gap-2">
          <input
            type={show ? 'text' : 'password'}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={saved ? 'Nhập khóa khác để thay' : 'Dán khóa API Gemini'}
            autoComplete="off"
            spellCheck={false}
            aria-label="Khóa API Gemini"
            className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2 font-mono text-sm"
          />
          <button type="button" className="secondary-button" onClick={() => setShow(!show)}>{show ? 'Ẩn' : 'Hiện'}</button>
          <button type="submit" className="primary-button" disabled={busy || !value.trim()}>{busy ? 'Đang kiểm tra…' : 'Kiểm tra và lưu'}</button>
        </form>
      </div>
    </section>
  )
}
