import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { notificationsAPI } from '../services/api'

const KIND_LABELS = {
  joined: 'Vào lớp',
  pending: 'Chờ xác nhận',
  submission: 'Bài nộp',
  chapter_test: 'Kiểm tra',
  support: 'Cần hỗ trợ',
}
const POLL_MS = 60_000

const timeAgo = (value) => {
  const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60000)
  if (minutes < 1) return 'vừa xong'
  if (minutes < 60) return `${minutes} phút trước`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} giờ trước`
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short' }).format(new Date(value))
}

/** Notices about the students of a teacher's classes (or the whole school, for administrators). */
export default function NotificationBell() {
  const navigate = useNavigate()
  const [unread, setUnread] = useState(0)
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const box = useRef(null)

  const refreshCount = useCallback(() => {
    notificationsAPI.unreadCount().then(({ data }) => setUnread(data.unread || 0)).catch(() => {})
  }, [])

  useEffect(() => {
    refreshCount()
    const timer = window.setInterval(refreshCount, POLL_MS)
    window.addEventListener('focus', refreshCount)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', refreshCount) }
  }, [refreshCount])

  useEffect(() => {
    if (!open) return undefined
    notificationsAPI.list().then(({ data }) => setItems(data)).catch(() => setItems([]))
    const close = (event) => { if (box.current && !box.current.contains(event.target)) setOpen(false) }
    const escape = (event) => event.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', escape) }
  }, [open])

  const openItem = async (item) => {
    if (!item.read) {
      await notificationsAPI.markRead(item.id).catch(() => {})
      setItems((current) => current.map((entry) => (entry.id === item.id ? { ...entry, read: true } : entry)))
      setUnread((count) => Math.max(0, count - 1))
    }
    if (item.link) { setOpen(false); navigate(item.link) }
  }

  const readAll = async () => {
    await notificationsAPI.markAllRead().catch(() => {})
    setItems((current) => current.map((entry) => ({ ...entry, read: true })))
    setUnread(0)
  }

  return (
    <div className="notification-bell" ref={box}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="dialog"
        aria-label={unread ? `Thông báo, ${unread} chưa đọc` : 'Thông báo'} title="Thông báo">
        <Bell size={19} />
        {unread > 0 && <span className="notification-badge">{unread > 99 ? '99+' : unread}</span>}
      </button>
      {open && (
        <div className="notification-panel" role="dialog" aria-label="Thông báo">
          <div className="notification-head">
            <strong>Thông báo</strong>
            {items.some((item) => !item.read) && <button type="button" onClick={readAll}>Đánh dấu đã đọc</button>}
          </div>
          {items.length === 0 ? (
            <p className="notification-empty">Chưa có thông báo nào.</p>
          ) : (
            <ul>
              {items.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => openItem(item)} className={`notification-item ${item.read ? '' : 'is-unread'} ${item.kind === 'support' ? 'is-support' : ''}`}>
                    <span className="notification-kind">{item.kind === 'support' ? '⚠ ' : ''}{KIND_LABELS[item.kind] || 'Thông báo'} · {timeAgo(item.created_at)}</span>
                    <span className="notification-title">{item.title}</span>
                    <span className="notification-body">{item.body}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
