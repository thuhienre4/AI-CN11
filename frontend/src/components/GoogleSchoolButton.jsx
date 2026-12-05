import { useEffect, useRef, useState } from 'react'

const SCRIPT_URL = 'https://accounts.google.com/gsi/client'
let scriptPromise = null

// Google Identity Services is loaded only on the page that shows the button
const loadGoogleScript = () => {
  if (window.google?.accounts?.id) return Promise.resolve()
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = SCRIPT_URL
      script.async = true
      script.onload = resolve
      script.onerror = () => { scriptPromise = null; reject(new Error('Google script')) }
      document.head.appendChild(script)
    })
  }
  return scriptPromise
}

// The address inside Google's credential, only to show it; the server checks the credential itself
export const emailInCredential = (credential) => {
  try {
    const payload = credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(atob(payload).split('').map((ch) => `%${ch.charCodeAt(0).toString(16).padStart(2, '0')}`).join(''))
    return JSON.parse(json).email || ''
  } catch {
    return ''
  }
}

/** "Sign in with Google" for a teacher's school account. Calls onCredential(credential, email). */
export default function GoogleSchoolButton({ clientId, onCredential }) {
  const holder = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    loadGoogleScript()
      .then(() => {
        if (!active || !holder.current) return
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: ({ credential }) => onCredential(credential, emailInCredential(credential)),
          ux_mode: 'popup',
        })
        window.google.accounts.id.renderButton(holder.current, { theme: 'outline', size: 'large', text: 'continue_with', locale: 'vi', width: 300 })
      })
      .catch(() => active && setFailed(true))
    return () => { active = false }
  }, [clientId, onCredential])

  return failed
    ? <p className="register-password-hint">Không tải được nút Google. Kiểm tra mạng hoặc dùng Mã mời.</p>
    : <div ref={holder} aria-label="Xác minh bằng tài khoản Google của trường" />
}
