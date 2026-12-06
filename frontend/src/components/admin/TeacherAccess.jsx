import { useState } from 'react'
import toast from 'react-hot-toast'
import { accountsAPI } from '../../services/api'

const errorMessage = (error, fallback) => {
  const detail = error?.response?.data?.detail
  return typeof detail === 'string' ? detail : fallback
}

const formatDate = (value) =>
  new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))

/** Pick one of the schools; the first one is chosen when there is only one. */
function SchoolSelect({ schools, value, onChange, className }) {
  return (
    <select required value={value} onChange={(event) => onChange(event.target.value)} className={className}>
      {schools.length !== 1 && <option value="">Chọn trường</option>}
      {schools.map((school) => <option key={school.id} value={school.id}>{school.name}</option>)}
    </select>
  )
}

/** Schools: each has a code its teachers type at sign-up; classes are named inside a school. */
export function Schools({ schools, onChanged }) {
  const [name, setName] = useState('')
  const [editing, setEditing] = useState(null)
  const [newName, setNewName] = useState('')
  const field = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm'

  const create = async (event) => {
    event.preventDefault()
    try {
      const { data } = await accountsAPI.createSchool({ name })
      toast.success(`Đã tạo trường ${data.name}, mã ${data.code}`)
      setName('')
      onChanged()
    } catch (error) {
      toast.error(errorMessage(error, 'Chưa tạo được trường.'))
    }
  }

  const update = async (school, change, message) => {
    try {
      const { data } = await accountsAPI.updateSchool(school.id, change)
      toast.success(message(data))
      setEditing(null)
      onChanged()
    } catch (error) {
      toast.error(errorMessage(error, 'Chưa lưu được.'))
    }
  }

  const newCode = (school) => {
    if (!window.confirm(`Đổi mã của ${school.name}? Mã ${school.code} sẽ không dùng được nữa; giáo viên đã đăng kí không bị ảnh hưởng.`)) return
    update(school, { new_code: true }, (data) => `Mã mới của ${data.name}: ${data.code}`)
  }

  const copy = async (school) => {
    try {
      await navigator.clipboard.writeText(school.code)
      toast.success('Đã sao chép mã trường')
    } catch {
      toast.error('Trình duyệt không cho sao chép; hãy chép mã thủ công.')
    }
  }

  return (
    <section className="mt-6">
      <h2 className="text-lg font-bold text-slate-950">Trường</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">
        Mỗi trường có một <strong>mã trường</strong> dùng lâu dài. Giáo viên nhập mã này khi đăng kí thì được xác minh ngay, rồi tự ghi các lớp mình dạy.
        Lớp được tính trong từng trường, nên lớp 11A1 của hai trường không bao giờ lẫn nhau. Chỉ đưa mã cho giáo viên (không đưa học sinh); nếu mã bị lộ, bấm <em>Đổi mã</em>.
      </p>
      <form onSubmit={create} className="mt-3 flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <label className="min-w-64 flex-1 text-sm font-semibold text-slate-700">Tên trường mới<input required minLength={3} maxLength={150} value={name} onChange={(event) => setName(event.target.value)} className={field} placeholder="VD: THPT Nguyễn Huệ" /></label>
        <button type="submit" className="primary-button">Tạo trường</button>
      </form>
      {schools.length > 0 && (
        <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
          {schools.map((school) => (
            <li key={school.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
              {editing === school.id ? (
                <form className="flex flex-1 flex-wrap gap-2" onSubmit={(event) => { event.preventDefault(); update(school, { name: newName }, (data) => `Đã đổi tên thành ${data.name}`) }}>
                  <input aria-label="Tên trường" required minLength={3} maxLength={150} value={newName} onChange={(event) => setNewName(event.target.value)} className="min-w-56 flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm" />
                  <button type="submit" className="primary-button">Lưu</button>
                  <button type="button" className="secondary-button" onClick={() => setEditing(null)}>Huỷ</button>
                </form>
              ) : (
                <>
                  <span>
                    <strong className="block text-slate-950">{school.name}</strong>
                    Mã trường: <strong className="font-mono text-base tracking-widest">{school.code}</strong>
                    <span className="block text-slate-500">{school.teachers} giáo viên · {school.students} học sinh</span>
                  </span>
                  <span className="flex flex-wrap gap-2">
                    <button type="button" className="secondary-button" onClick={() => copy(school)}>Sao chép mã</button>
                    <button type="button" className="secondary-button" onClick={() => { setEditing(school.id); setNewName(school.name) }}>Đổi tên</button>
                    <button type="button" className="secondary-button" onClick={() => newCode(school)}>Đổi mã</button>
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function SchoolGoogleAccounts({ state, schools, onChanged }) {
  const [entry, setEntry] = useState('')
  const [schoolId, setSchoolId] = useState('')
  const [classes, setClasses] = useState('')
  const field = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm'

  const add = async (event) => {
    event.preventDefault()
    try {
      await accountsAPI.addGoogleAccount({ entry, school_id: Number(schoolId || schools[0]?.id), classes })
      toast.success(`Đã thêm ${entry}`)
      setEntry('')
      onChanged()
    } catch (error) {
      toast.error(errorMessage(error, 'Chưa thêm được.'))
    }
  }

  const remove = async (item) => {
    try {
      await accountsAPI.removeGoogleAccount(item.id)
      onChanged()
    } catch (error) {
      toast.error(errorMessage(error, 'Chưa xoá được.'))
    }
  }

  return (
    <section className="mt-6">
      <h2 className="text-lg font-bold text-slate-950">Gmail của trường</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">
        Giáo viên chọn “Gmail của trường” khi đăng kí và đăng nhập bằng Google. Tài khoản Google thuộc tên miền (hoặc đúng địa chỉ) trong danh sách này được xác minh ngay và nhận các lớp ghi kèm.
        Trường dùng Google Workspace: nhập tên miền, ví dụ <code>nguyenhue.edu.vn</code>. Giáo viên dùng Gmail thường: nhập từng địa chỉ đầy đủ.
      </p>
      {!state.enabled && (
        <p className="mt-2 rounded-md bg-amber-50 p-3 text-sm text-amber-900">
          Nút Google chưa bật trên máy chủ: cần đặt biến <code>ENGINE_LAB_GOOGLE_CLIENT_ID</code> (xem hướng dẫn cấu hình). Danh sách vẫn lưu được và có tác dụng khi bật.
        </p>
      )}
      <form onSubmit={add} className="mt-3 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-[1.3fr_1fr_0.8fr_auto]">
        <label className="text-sm font-semibold text-slate-700">Tên miền hoặc địa chỉ Gmail<input required value={entry} onChange={(event) => setEntry(event.target.value)} className={field} placeholder="nguyenhue.edu.vn hoặc gv.lan@gmail.com" /></label>
        <label className="text-sm font-semibold text-slate-700">Trường<SchoolSelect schools={schools} value={schoolId || (schools.length === 1 ? schools[0].id : '')} onChange={setSchoolId} className={field} /></label>
        <label className="text-sm font-semibold text-slate-700">Lớp phụ trách<input value={classes} maxLength={50} onChange={(event) => setClasses(event.target.value)} className={field} placeholder="11A1,11A2" /></label>
        <div className="flex items-end"><button type="submit" className="primary-button">Thêm</button></div>
      </form>
      {state.items.length > 0 && (
        <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
          {state.items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
              <span><strong>{item.entry.includes('@') ? item.entry : `@${item.entry}`}</strong> · {item.school_name}{item.classes ? ` · lớp ${item.classes}` : ''}</span>
              <button type="button" className="secondary-button" onClick={() => remove(item)}>Xoá</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/** Inline form to correct one invite: school, classes, seats, a later end date, or a fresh code. */
function InviteEditor({ invite, schools, onDone, onCancel }) {
  const [schoolId, setSchoolId] = useState(invite.school_id || '')
  const [classes, setClasses] = useState(invite.classes)
  const [maxUses, setMaxUses] = useState(invite.max_uses)
  const [extendDays, setExtendDays] = useState(0)
  const [freshCode, setFreshCode] = useState(false)
  const [saving, setSaving] = useState(false)
  const field = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm'

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    try {
      const { data } = await accountsAPI.updateTeacherInvite(invite.id, {
        ...(schoolId ? { school_id: Number(schoolId) } : {}), classes, max_uses: maxUses, extend_days: extendDays, new_code: freshCode,
      })
      toast.success(freshCode ? `Đã lưu. Mã mới: ${data.code} (mã cũ không dùng được nữa)` : 'Đã lưu thay đổi mã mời')
      onDone()
    } catch (error) {
      toast.error(errorMessage(error, 'Chưa lưu được thay đổi.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="mt-3 grid w-full gap-3 rounded-md bg-slate-50 p-3 sm:grid-cols-2 lg:grid-cols-4">
      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Trường<SchoolSelect schools={schools} value={schoolId} onChange={setSchoolId} className={field} /></label>
      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Lớp phụ trách<input maxLength={50} value={classes} onChange={(event) => setClasses(event.target.value)} className={field} placeholder="VD: 11A1,11A2" /></label>
      <label className="text-sm font-semibold text-slate-700">Số giáo viên dùng được<input type="number" min={Math.max(1, invite.used_count)} max={50} value={maxUses} onChange={(event) => setMaxUses(Number(event.target.value))} className={field} /></label>
      <label className="text-sm font-semibold text-slate-700">
        Hạn dùng
        <select value={extendDays} onChange={(event) => setExtendDays(Number(event.target.value))} className={field}>
          <option value={0}>Giữ nguyên ({formatDate(invite.expires_at)})</option>
          {[1, 3, 7, 14, 30].map((days) => <option key={days} value={days}>Còn {days} ngày kể từ hôm nay</option>)}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
        <input type="checkbox" checked={freshCode} onChange={(event) => setFreshCode(event.target.checked)} />
        Đổi sang mã mới (khi mã cũ bị lộ; giáo viên đã đăng kí không bị ảnh hưởng)
      </label>
      <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
        <button type="submit" className="primary-button" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu'}</button>
        <button type="button" className="secondary-button" onClick={onCancel}>Huỷ</button>
      </div>
    </form>
  )
}

export function TeacherInvites({ invites, schools, onChanged }) {
  const [editing, setEditing] = useState(null)
  const [schoolId, setSchoolId] = useState('')
  const [classes, setClasses] = useState('')
  const [validDays, setValidDays] = useState(7)
  const [maxUses, setMaxUses] = useState(5)
  const field = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm'

  const create = async (event) => {
    event.preventDefault()
    try {
      const { data } = await accountsAPI.createTeacherInvite({ school_id: Number(schoolId || schools[0]?.id), classes, valid_days: validDays, max_uses: maxUses })
      toast.success(`Đã tạo mã mời ${data.code} cho ${data.school_name}`)
      setClasses('')
      onChanged()
    } catch (error) {
      toast.error(errorMessage(error, 'Chưa tạo được mã mời.'))
    }
  }

  const revoke = async (invite) => {
    try {
      await accountsAPI.revokeTeacherInvite(invite.id)
      toast.success(`Đã thu hồi mã mời ${invite.code}`)
      onChanged()
    } catch (error) {
      toast.error(errorMessage(error, 'Chưa thu hồi được mã mời.'))
    }
  }

  const copy = async (invite) => {
    try {
      await navigator.clipboard.writeText(invite.code)
      toast.success('Đã sao chép mã mời')
    } catch {
      toast.error('Trình duyệt không cho sao chép; hãy chép mã thủ công.')
    }
  }

  return (
    <section className="mt-6">
      <h2 className="text-lg font-bold text-slate-950">Mã mời giáo viên</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">
        Mã mời là mã có hạn dùng và giới hạn số giáo viên, dành khi không muốn đưa mã trường (ví dụ giáo viên thỉnh giảng). Thông thường chỉ cần đưa <strong>mã trường</strong> ở thẻ Trường. Lớp phụ trách không bắt buộc: giáo viên tự ghi lớp mình dạy. Không đăng mã lên nơi công khai.
      </p>
      <form onSubmit={create} className="mt-3 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
          Trường
          <SchoolSelect schools={schools} value={schoolId || (schools.length === 1 ? schools[0].id : '')} onChange={setSchoolId} className={field} />
        </label>
        <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
          Lớp phụ trách (không bắt buộc)
          <input maxLength={50} value={classes} onChange={(event) => setClasses(event.target.value)} className={field} placeholder="VD: 11A1,11A2" />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Hiệu lực (ngày)
          <input type="number" min={1} max={30} value={validDays} onChange={(event) => setValidDays(Number(event.target.value))} className={field} />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Số giáo viên dùng được
          <input type="number" min={1} max={50} value={maxUses} onChange={(event) => setMaxUses(Number(event.target.value))} className={field} />
        </label>
        <div className="flex items-end sm:col-span-2">
          <button type="submit" className="primary-button">Tạo mã mời</button>
        </div>
      </form>
      {invites.length > 0 && (
        <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
          {invites.map((invite) => (
            <li key={invite.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
              <span>
                <strong className="font-mono text-base tracking-widest">{invite.code}</strong>
                {' · '}{invite.school_name}{invite.classes ? ` · lớp ${invite.classes}` : ''}
                <span className="block text-slate-500">Đã dùng {invite.used_count}/{invite.max_uses} · hết hạn {formatDate(invite.expires_at)}</span>
              </span>
              <span className="flex gap-2">
                <button type="button" className="secondary-button" onClick={() => copy(invite)}>Sao chép</button>
                <button type="button" className="secondary-button" aria-expanded={editing === invite.id} onClick={() => setEditing(editing === invite.id ? null : invite.id)}>Sửa</button>
                <button type="button" className="secondary-button" onClick={() => revoke(invite)}>Thu hồi</button>
              </span>
              {editing === invite.id && (
                <InviteEditor invite={invite} schools={schools} onCancel={() => setEditing(null)} onDone={() => { setEditing(null); onChanged() }} />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
