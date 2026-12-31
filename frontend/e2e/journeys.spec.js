// End-to-end journeys through the real interface and the real API.
import { expect, test } from '@playwright/test'
import { API, E2E_ADMIN } from '../playwright.config.js'
import { allThptQuestions } from '../src/data/thptQuestionBank.js'
import { SHOW_CAREERS } from '../src/data/features.js'

const run = Date.now().toString(36)
const PASSWORD = 'MatKhau#2026'

async function register(page, { role, username, fullName, studentClass = '', inviteCode = '' }) {
  await page.goto('/register')
  if (role === 'teacher') await page.getByRole('radio', { name: /Giáo viên/ }).click()
  await page.locator('input[name="full_name"]').fill(fullName)
  if (inviteCode) await page.locator('input[name="invite_code"]').fill(inviteCode)
  if (role !== 'teacher') await page.getByRole('button', { name: 'Tự nhập lớp và trường' }).click()
  if (studentClass) await page.locator('input[name="student_class"]').fill(studentClass)
  // A student who types a class picks the school (class names repeat between schools)
  const school = page.locator('select[name="school_id"]')
  if (role !== 'teacher' && await school.count()) await school.selectOption({ index: 1 })
  await page.locator('input[name="username"]').fill(username)
  await page.locator('input[name="email"]').fill(`${username}@example.com`)
  await page.locator('input[name="password"]').fill(PASSWORD)
  await page.locator('.register-form input[type="checkbox"]').check()
  await page.locator('button[type="submit"]').click()
  try {
    await expect(page).toHaveURL(/\/login/, { timeout: 10_000 })
  } catch (error) {
    const messages = await page.locator('[role="status"]').allInnerTexts()
    throw new Error(`Registration did not finish: ${messages.join(' | ')}`, { cause: error })
  }
}

// One form for every role: the server knows which role an account has
// A school's invite code made by the administrator through the API
async function teacherInvite(request, classes, schoolName = 'THPT Kiểm thử E2E') {
  const admin = await (await request.post(`${API}/api/auth/login`, { data: E2E_ADMIN })).json()
  const response = await request.post(`${API}/api/accounts/teacher-invites`, {
    headers: { Authorization: `Bearer ${admin.access_token}` },
    data: { school_name: schoolName, classes, valid_days: 1, max_uses: 1 },
  })
  expect(response.ok()).toBe(true)
  return (await response.json()).code
}

async function login(page, username) {
  if (!page.url().includes('/login')) await page.goto('/login')
  await page.fill('#username', username)
  await page.fill('#password', PASSWORD)
  await page.click('button[type="submit"]')
  await expect(page).not.toHaveURL(/\/login/)
  const token = await page.evaluate(() => localStorage.getItem('token'))
  expect(token, 'a real server token, not the offline fallback').not.toMatch(/^local-token-/)
  return token
}

const careers = SHOW_CAREERS ? test : test.skip

test('a career link leads home while the feature is hidden', async ({ page }) => {
  test.skip(SHOW_CAREERS)
  await page.goto('/')
  await expect(page.getByText('Một ngày làm nghề')).toHaveCount(0)
  await page.getByRole('button', { name: /Dùng thử với vai trò học sinh/ }).first().click()
  await expect(page.getByText('Tài khoản dùng thử')).toBeVisible()
  await page.goto('/career')
  await expect(page).toHaveURL(/\/$/)
  await page.goto('/mechanical-workshop')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByText('Xưởng cơ khí')).toHaveCount(0)
  await page.goto('/lessons/110102/career')
  await expect(page).toHaveURL(/\/lessons\/110102$/)
  await expect(page.getByText('Trải nghiệm nghề')).toHaveCount(0)
})

// Five questions; each answer is explained before the next question
async function takeQuickTest(page) {
  for (let question = 0; question < 5; question += 1) {
    const stem = await page.locator('.nova-quiz-card').getByRole('heading', { level: 1 }).innerText()
    const answer = allThptQuestions().find((item) => item.text === stem).correct
    await page.locator('.nova-quiz-card button').filter({ has: page.getByText(answer, { exact: true }) }).click()
    await expect(page.getByText('Chính xác.')).toBeVisible()
    await page.getByRole('button', { name: /Câu tiếp theo|Xem kết quả/ }).click()
  }
}

test('a guest is sent to the login page', async ({ page }) => {
  await page.goto('/classroom')
  await expect(page).toHaveURL(/\/login/)
})

test('a student registers, studies Bài 18 and the server scores the quiz', async ({ page, request }) => {
  const username = `hs${run}`
  await register(page, { role: 'student', username, fullName: 'Học sinh E2E', studentClass: '11A1' })
  const token = await login(page, username)

  await page.goto('/lessons/110602')
  await expect(page.getByRole('heading', { name: /Bài 18/ }).first()).toBeVisible()

  await page.goto('/lessons/110602/quiz')
  await takeQuickTest(page)
  await expect(page.getByText('Hoàn thành kiểm tra nhanh')).toBeVisible()

  const me = await (await request.get(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })).json()
  const attempts = await (await request.get(`${API}/api/quiz/attempts/user/${me.id}`, { headers: { Authorization: `Bearer ${token}` } })).json()
  const attempt = attempts.find((item) => item.lesson_id === 110602)
  expect(attempt, 'the attempt was recorded by the server').toBeTruthy()
  expect(attempt.total_questions).toBe(5)
  expect(attempt.results).toHaveLength(5)
})

test('teacher sign-up asks only for the school invite code and refuses an account without one', async ({ page }) => {
  await page.goto('/register')
  await page.getByRole('radio', { name: /Giáo viên/ }).click()
  await expect(page.locator('input[name="invite_code"]')).toBeVisible()
  for (const field of ['school_name', 'staff_id', 'school_phone', 'subjects']) {
    await expect(page.locator(`input[name="${field}"]`)).toHaveCount(0)
  }
  await page.locator('input[name="full_name"]').fill('Giáo viên E2E')
  await page.locator('input[name="username"]').fill(`gv${run}`)
  await page.locator('input[name="email"]').fill(`gv${run}@example.com`)
  await page.locator('input[name="password"]').fill(PASSWORD)
  await page.locator('input[name="invite_code"]').fill('ZZZZZZZZ')
  await page.locator('.register-form input[type="checkbox"]').check()
  await page.locator('button[type="submit"]').click()
  await expect(page.getByText(/Mã mời giáo viên không đúng hoặc đã hết hạn/)).toBeVisible()
  await expect(page).toHaveURL(/\/register/)
})

test('a school invite code made in the page verifies a teacher at once', async ({ page, request }) => {
  const admin = await (await request.post(`${API}/api/auth/login`, { data: E2E_ADMIN })).json()
  const adminHeaders = { Authorization: `Bearer ${admin.access_token}` }

  // An administrator signs in through the same form as everyone
  await page.goto('/login')
  await page.fill('#username', E2E_ADMIN.username)
  await page.fill('#password', E2E_ADMIN.password)
  await page.click('button[type="submit"]')
  await expect(page).not.toHaveURL(/\/login/)
  // The administrator makes a school in the page; its code verifies teachers, who write their own classes
  await page.goto('/admin?tab=schools')
  const schoolName = `THPT Mã trường ${run}`
  await page.getByPlaceholder('VD: THPT Nguyễn Huệ').fill(schoolName)
  await page.getByRole('button', { name: 'Tạo trường' }).click()
  await expect(page.getByText(new RegExp(`Đã tạo trường ${schoolName}`))).toBeVisible()
  const schools = await (await request.get(`${API}/api/accounts/schools`, { headers: adminHeaders })).json()
  const school = schools.find((item) => item.name === schoolName)
  await page.goto('/admin?tab=invites')

  // An invite made for the school in the page verifies a teacher with its classes
  const invitePanel = page.locator('section', { has: page.getByRole('heading', { name: 'Mã mời giáo viên' }) })
  await invitePanel.locator('select').first().selectOption(String(school.id))
  await invitePanel.getByPlaceholder('VD: 11A1,11A2').fill('10A3')
  await invitePanel.getByRole('button', { name: 'Tạo mã mời' }).click()
  await expect(page.getByText(/Đã tạo mã mời/)).toBeVisible()
  const invites = await (await request.get(`${API}/api/accounts/teacher-invites`, { headers: adminHeaders })).json()
  const invite = invites.find((item) => item.school_id === school.id)
  expect(invite).toBeTruthy()

  await page.evaluate(() => localStorage.clear())
  const invited = `gvm${run}`
  await register(page, { role: 'teacher', username: invited, fullName: 'Thầy Mã mời', inviteCode: invite.code })
  const token = await login(page, invited, 'teacher')
  await expect(page.getByText('Giáo viên ✓').first()).toBeVisible()
  const me = await (await request.get(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })).json()
  expect(me.account_status).toBe('verified')
  expect(me.student_class).toBe('10A3')

  // The school code itself also verifies a teacher, who writes the classes they teach
  await page.evaluate(() => localStorage.clear())
  const bySchool = `gvt${run}`
  await register(page, { role: 'teacher', username: bySchool, fullName: 'Cô Mã trường', inviteCode: school.code, studentClass: '11A4, 12A2' })
  const schoolToken = await login(page, bySchool, 'teacher')
  const teacher = await (await request.get(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${schoolToken}` } })).json()
  expect([teacher.account_status, teacher.school_id, teacher.student_class]).toEqual(['verified', school.id, '11A4,12A2'])
})

test('the chapter test follows its blueprint and scores the objective part', async ({ page }) => {
  const username = `hs2${run}`
  await register(page, { role: 'student', username, fullName: 'Học sinh hai', studentClass: '12A1' })
  await login(page, username)
  await page.goto('/chapter-exam')
  await page.getByRole('button', { name: 'Lớp 12' }).click()
  await expect(page.locator('table').first().locator('tbody tr')).toHaveCount(10) // 9 chapters + total
  await expect(page.locator('fieldset')).toHaveCount(16) // 12 multiple choice + 4 true/false
  await page.getByRole('button', { name: 'Nộp bài' }).click()
  await expect(page.getByText('Trắc nghiệm: 0 / 7 điểm')).toBeVisible()
  await expect(page.getByText('Hướng dẫn chấm')).toHaveCount(2)
})

test('a teacher runs a live quiz room and a student plays it on another device', async ({ page, browser, request }) => {
  // The teacher signs up with the invite code the school gave
  const teacherName = `gvq${run}`
  await register(page, { role: 'teacher', username: teacherName, fullName: 'Cô Hiền', inviteCode: await teacherInvite(request, '11A1') })
  await login(page, teacherName, 'teacher')

  // Design a one-question game and open the room
  await page.goto('/game-rooms')
  await page.getByPlaceholder(/Ai nhanh hơn/).fill('Thi nhanh Bài 18')
  await page.getByRole('button', { name: '+ Câu tự soạn' }).click()
  await page.getByLabel('Nội dung câu 1').fill('Kì nào hai xu páp đều đóng?')
  const options = page.getByPlaceholder(/Phương án/)
  await options.nth(0).fill('Kì nạp')
  await options.nth(1).fill('Kì nén')
  await page.getByLabel('Phương án B là đáp án đúng').check()

  // The design is kept with the account: another browser sees it after signing in
  await page.getByRole('button', { name: 'Lưu thiết kế' }).click()
  await expect(page.getByText('Đã lưu vào tài khoản')).toBeVisible()
  const otherDevice = await browser.newContext()
  const otherPage = await otherDevice.newPage()
  await login(otherPage, teacherName, 'teacher')
  await otherPage.goto('/game-rooms')
  await expect(otherPage.getByText('Thi nhanh Bài 18', { exact: true })).toBeVisible()
  await otherDevice.close()

  await page.getByRole('button', { name: 'Mở phòng trực tuyến' }).click()
  const code = (await page.locator('p.font-mono').innerText()).trim()
  expect(code).toMatch(/^\d{6}$/)

  // A student joins from a separate browser
  const studentContext = await browser.newContext()
  const student = await studentContext.newPage()
  const studentName = `hsq${run}`
  await register(student, { role: 'student', username: studentName, fullName: 'Bạn An', studentClass: '11A1' })
  await login(student, studentName)
  await student.goto(`/game-rooms/join?code=${code}`)
  await student.getByRole('button', { name: 'Vào phòng' }).click()
  await expect(student.getByText('Bạn đã vào phòng!')).toBeVisible()
  await expect(page.getByText('Bạn An')).toBeVisible()

  // Play: the student answers, the room reveals once everyone has answered
  await page.getByRole('button', { name: /Bắt đầu/ }).click()
  await student.getByRole('button', { name: /Kì nén/ }).click()
  await expect(student.getByText(/Chính xác! \+\d+/)).toBeVisible()
  await page.getByRole('button', { name: 'Xem kết quả chung cuộc' }).click()
  await expect(student.getByText('Kết thúc!')).toBeVisible()
  await expect(page.getByText('Kết quả chung cuộc')).toBeVisible()
  await studentContext.close()
})

test('a student earns points by finishing a quick test, and the teacher sees and exports the class report', async ({ page, browser, request }) => {
  const admin = await (await request.post(`${API}/api/auth/login`, { data: E2E_ADMIN })).json()
  const adminHeaders = { Authorization: `Bearer ${admin.access_token}` }
  const approve = async (username, data) => {
    const pending = await (await request.get(`${API}/api/accounts/pending`, { headers: adminHeaders })).json()
    const account = pending.find((item) => item.username === username)
    expect(account, `${username} is waiting for review`).toBeTruthy()
    expect((await request.post(`${API}/api/accounts/${account.id}/review`, { headers: adminHeaders, data })).ok()).toBe(true)
  }

  // A class of its own, so accounts of the other journeys do not appear in it
  const className = `12T${run.slice(-3)}`.toUpperCase()
  const studentName = `hsj${run}`
  await register(page, { role: 'student', username: studentName, fullName: 'Trần Minh Khôi', studentClass: className })
  await approve(studentName, { decision: 'approve' })
  const token = await login(page, studentName)

  // Before any work: level 1, nothing done today
  await page.goto('/progress')
  await expect(page.getByRole('heading', { name: 'Cấp độ và nhiệm vụ' })).toBeVisible()
  await expect(page.getByText(/Cấp 1 · 0 điểm kinh nghiệm/)).toBeVisible()

  // Study: open the model, take the quick test
  await page.goto('/lessons/110602/3d')
  await expect(page.locator('canvas').first()).toBeVisible()
  await page.goto('/lessons/110602/quiz')
  await takeQuickTest(page)
  await expect(page.getByText('Hoàn thành kiểm tra nhanh')).toBeVisible()

  // The server computed the journey from that work
  const me = await (await request.get(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })).json()
  await expect.poll(async () => {
    const journey = await (await request.get(`${API}/api/learning/users/${me.id}/journey`, { headers: { Authorization: `Bearer ${token}` } })).json()
    return journey.daily_tasks.filter((task) => task.done).map((task) => task.id).sort().join(',')
  }, { timeout: 15_000 }).toContain('quiz')
  const journey = await (await request.get(`${API}/api/learning/users/${me.id}/journey`, { headers: { Authorization: `Bearer ${token}` } })).json()
  expect(journey.xp).toBeGreaterThan(0)
  expect(journey.breakdown.active_days).toBe(5)

  await page.goto('/progress')
  await expect(page.getByText(new RegExp(`Cấp ${journey.level} · ${journey.xp} điểm kinh nghiệm`))).toBeVisible()
  await expect(page.getByText('Trần Minh Khôi (em)')).toBeVisible()
  await expect(page.getByText(new RegExp(`Lớp ${className} · 1 học sinh`))).toBeVisible()
  await page.goto('/')
  await expect(page.getByText(/Nhiệm vụ hôm nay · [1-3]\/3/)).toBeVisible()

  // The daily challenge: five questions, graded by the server, once a day
  await page.goto('/challenge')
  await expect(page.getByRole('heading', { name: 'Thử thách hôm nay' })).toBeVisible()
  const groups = page.getByRole('radiogroup')
  await expect(groups).toHaveCount(5)
  for (let index = 0; index < 5; index += 1) await groups.nth(index).getByRole('radio').first().click()
  await page.getByRole('button', { name: 'Nộp bài' }).click()
  await expect(page.getByText(/Đúng [0-5]\/5 câu · \+\d+ điểm kinh nghiệm/)).toBeVisible()
  await expect(page.getByText('Đáp án đúng').first()).toBeVisible()
  const afterChallenge = await (await request.get(`${API}/api/learning/users/${me.id}/journey`, { headers: { Authorization: `Bearer ${token}` } })).json()
  expect(afterChallenge.challenge_today).not.toBeNull()
  const again = await request.post(`${API}/api/learning/challenge/today`, { headers: { Authorization: `Bearer ${token}` }, data: { answers: {} } })
  expect(again.status()).toBe(409)
  await page.goto('/progress')
  await expect(page.getByRole('heading', { name: 'Em đã đi được bao xa' })).toBeVisible()
  await expect(page.getByText(/Thử thách hôm nay: đúng \d+%/)).toBeVisible()

  // The teacher of that class reads the report and downloads it
  const teacherContext = await browser.newContext()
  const teacherPage = await teacherContext.newPage()
  const teacherName = `gvj${run}`
  await register(teacherPage, { role: 'teacher', username: teacherName, fullName: 'Thầy Bảo', inviteCode: await teacherInvite(request, className) })
  const teacherToken = await login(teacherPage, teacherName, 'teacher')
  await teacherPage.goto('/classroom')
  const report = teacherPage.locator('section', { has: teacherPage.getByRole('heading', { name: 'Báo cáo kết quả của lớp' }) })
  await expect(report.getByRole('cell', { name: 'Trần Minh Khôi' })).toBeVisible()
  await expect(report.getByText(/Bài 18/).first()).toBeVisible()
  await expect(report.getByText('Chưa đủ dữ liệu: cần ít nhất 3 học sinh trả lời cùng một câu.')).toBeVisible()
  const [download] = await Promise.all([
    teacherPage.waitForEvent('download'),
    report.getByRole('button', { name: 'Tải báo cáo (CSV)' }).click(),
  ])
  expect(download.suggestedFilename()).toMatch(/^bao-cao-lop.*\.csv$/)
  const csv = await (await request.get(`${API}/api/learning/teacher/report.csv`, { headers: { Authorization: `Bearer ${teacherToken}` } })).text()
  expect(csv).toContain('Trần Minh Khôi')
  expect(csv).toContain(className)

  // A student cannot read the report or another student's journey
  expect((await request.get(`${API}/api/learning/teacher/report`, { headers: { Authorization: `Bearer ${token}` } })).status()).toBe(403)
  expect((await request.get(`${API}/api/learning/users/1/journey`, { headers: { Authorization: `Bearer ${token}` } })).status()).toBe(403)
  await teacherContext.close()
})

careers('a student tries a job from a careers lesson and it lands in the career profile', async ({ page }) => {
  const username = `hsn${run}`
  await register(page, { role: 'student', username, fullName: 'Lê Thu Trang', studentClass: '11A3' })
  await login(page, username)

  await page.goto('/lessons/110102')
  await page.getByRole('link', { name: /Trải nghiệm nghề/ }).click()
  await expect(page.getByRole('heading', { name: 'Một ngày làm nghề' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Thợ vận hành máy CNC' })).toBeVisible()

  await page.getByRole('article').filter({ hasText: 'Thợ vận hành máy CNC' }).getByRole('button', { name: 'Vào ca làm việc' }).click()
  for (let index = 0; index < 3; index += 1) {
    await page.getByRole('radiogroup').getByRole('radio').first().click()
    // every choice is explained, and the best one is shown
    await expect(page.getByText('Lựa chọn tốt nhất')).toBeVisible()
    await page.getByRole('button', { name: /Tình huống tiếp theo|Kết thúc ca làm việc/ }).click()
  }
  await expect(page.getByText(/\d\/6 điểm xử lí tình huống/)).toBeVisible()
  await expect(page.getByText('Trung cấp, cao đẳng: Cắt gọt kim loại, Công nghệ kĩ thuật cơ khí')).toBeVisible()
  await page.getByText('Em rất muốn thử nghề này').click()
  await page.getByRole('button', { name: 'Lưu vào hồ sơ nghề' }).click()

  const profile = page.getByRole('region', { name: 'Hồ sơ nghề của em' })
  await expect(profile.getByText('Thợ vận hành máy CNC')).toBeVisible()
  await expect(profile.getByText(/Xử lí tình huống \d\/6 · Em rất muốn thử nghề này/)).toBeVisible()
  await expect(page.getByText(/Đã thử · \d\/6 điểm/)).toBeVisible()
})

careers('a student does a 3D workplace procedure: a skipped safety step is caught, the right order finishes', async ({ page }) => {
  const username = `hsx${run}`
  await register(page, { role: 'student', username, fullName: 'Phạm Gia Huy', studentClass: '10A2' })
  await login(page, username)

  await page.goto('/lessons/100107/career')
  await page.getByRole('region', { name: 'Xưởng 3D' }).getByRole('link', { name: /Kĩ thuật viên bảo trì thiết bị/ }).click()
  await expect(page.getByRole('heading', { name: 'Thay ổ bi băng tải' })).toBeVisible()
  await expect(page.getByText('Bước 1/8')).toBeVisible()

  await page.getByText('Khó bấm trong cảnh 3D?').click()
  const objects = page.getByRole('group', { name: 'Đồ vật trong cảnh' })
  const use = (name) => objects.getByRole('button', { name, exact: true }).click()

  // Going for the bearing before the power is locked out is caught and explained
  await use('Gối đỡ ổ bi')
  await expect(page.getByRole('alert')).toContainText('Chưa đúng trình tự')
  await expect(page.getByText('Lỗi: 1')).toBeVisible()
  await use('Hộp mỡ bôi trơn')
  await expect(page.getByRole('alert')).toContainText('Nguy hiểm!')

  for (const name of ['Nút dừng', 'Aptomat cấp điện cho băng tải', 'Bộ khóa an toàn và thẻ', 'Nút chạy', 'Gối đỡ ổ bi', 'Sổ bảo trì', 'Bộ khóa an toàn và thẻ', 'Nút chạy']) {
    await use(name)
  }
  await expect(page.getByText('Hoàn thành ca làm việc')).toBeVisible()
  await expect(page.getByLabel('2 trên 3 sao')).toBeVisible()
  await expect(page.getByText('2 lần thao tác sai hoặc nguy hiểm.', { exact: false })).toBeVisible()
})

test('a teacher locks the AI during a test, and reviews an answer a student flagged', async ({ page, browser, request }) => {
  const admin = await (await request.post(`${API}/api/auth/login`, { data: E2E_ADMIN })).json()
  const adminHeaders = { Authorization: `Bearer ${admin.access_token}` }
  const className = `AI${run}`.slice(0, 12)
  const invite = await (await request.post(`${API}/api/accounts/teacher-invites`, {
    headers: adminHeaders, data: { school_name: 'THPT An toàn AI', classes: className, valid_days: 1, max_uses: 1 },
  })).json()
  const teacherName = `gva${run}`
  const studentName = `hsa${run}`
  const account = (username, role, extra) => request.post(`${API}/api/auth/register`, {
    data: { username, email: `${username}@example.com`, password: PASSWORD, full_name: username, role, ...extra },
  })
  expect((await account(teacherName, 'teacher', { invite_code: invite.code })).ok()).toBe(true)
  const schools = await (await request.get(`${API}/api/accounts/schools`, { headers: adminHeaders })).json()
  const school = schools.find((item) => item.name === 'THPT An toàn AI')
  const student = await (await account(studentName, 'student', { student_class: className, school_id: school.id })).json()
  expect((await request.post(`${API}/api/accounts/${student.id}/review`, { headers: adminHeaders, data: { decision: 'approve' } })).ok()).toBe(true)

  // The teacher starts a test for the class from the page
  await login(page, teacherName, 'teacher')
  await page.goto('/ai-safety')
  await page.getByRole('listitem').filter({ hasText: `Lớp ${className}` }).getByRole('button', { name: 'Bắt đầu kiểm tra' }).click()
  await expect(page.getByText(/AI khóa đến/)).toBeVisible()

  // The student's tutor says it is locked instead of answering
  const studentContext = await browser.newContext()
  const studentPage = await studentContext.newPage()
  await login(studentPage, studentName)
  await studentPage.goto('/lessons/110601/chat')
  await expect(studentPage.getByText(/đang làm bài kiểm tra/).first()).toBeVisible()
  await studentPage.getByLabel('Câu hỏi cho AI').fill('Kì nén diễn ra thế nào?')
  await studentPage.getByRole('button', { name: 'Gửi' }).click()
  await expect(studentPage.getByText(/trợ lý AI tạm khóa khoảng/)).toBeVisible()

  // After the test the student asks again and flags the answer
  await page.getByRole('button', { name: 'Mở lại AI' }).click()
  await expect(page.getByText('AI đang mở')).toBeVisible()
  await studentPage.reload()
  await studentPage.getByLabel('Câu hỏi cho AI').fill('Kì nén diễn ra thế nào?')
  await studentPage.getByRole('button', { name: 'Gửi' }).click()
  studentPage.once('dialog', (dialog) => dialog.accept('Thiếu vị trí xu páp'))
  await studentPage.getByRole('button', { name: 'Báo sai kiến thức' }).last().click()
  await expect(studentPage.getByText('Đã ghi nhận để giáo viên rà soát.')).toBeVisible()
  await studentContext.close()

  // The teacher sees it with the student's note and records the correct knowledge
  await page.reload()
  const flagged = page.getByRole('listitem').filter({ hasText: 'Thiếu vị trí xu páp' })
  await expect(flagged).toBeVisible()
  await flagged.getByRole('textbox').fill('Kì nén: hai xu páp đều đóng, pít tông đi lên.')
  await flagged.getByRole('button', { name: 'AI trả lời sai' }).click()
  await expect(page.getByText('Không có câu trả lời nào đang chờ rà soát.')).toBeVisible()
})


test('a student joining a class rings the bell of that class teacher and not of another', async ({ page, browser, request }) => {
  const className = `N${run}`.slice(0, 10).toUpperCase()
  const teacherName = `gvn${run}`
  const otherName = `gvo${run}`
  await register(page, { role: 'teacher', username: teacherName, fullName: 'Cô Chủ Nhiệm', inviteCode: await teacherInvite(request, className) })
  await register(page, { role: 'teacher', username: otherName, fullName: 'Thầy Lớp Khác', inviteCode: await teacherInvite(request, 'KHAC1') })

  // The class teacher hands out a class code; a student joins with it
  const teacherToken = (await (await request.post(`${API}/api/auth/login`, { data: { username: teacherName, password: PASSWORD } })).json()).access_token
  const code = (await (await request.post(`${API}/api/accounts/class-codes`, {
    headers: { Authorization: `Bearer ${teacherToken}` }, data: { class_name: className },
  })).json()).code
  const studentContext = await browser.newContext()
  const studentPage = await studentContext.newPage()
  await studentPage.goto('/register')
  await studentPage.locator('input[name="full_name"]').fill('Học sinh Chuông')
  await studentPage.locator('input[name="class_code"]').fill(code)
  await studentPage.locator('input[name="username"]').fill(`hsb${run}`)
  await studentPage.locator('input[name="email"]').fill(`hsb${run}@example.com`)
  await studentPage.locator('input[name="password"]').fill(PASSWORD)
  await studentPage.locator('.register-form input[type="checkbox"]').check()
  await studentPage.locator('button[type="submit"]').click()
  try {
    await expect(studentPage).toHaveURL(/\/login/, { timeout: 10_000 })
  } catch (error) {
    const messages = await studentPage.locator('[role="status"]').allInnerTexts()
    throw new Error(`Student registration did not finish (code ${code}): ${messages.join(' | ')}`, { cause: error })
  }
  await studentContext.close()

  // The class teacher sees one unread notice and opens it
  await login(page, teacherName)
  const bell = page.getByRole('button', { name: /Thông báo, 1 chưa đọc/ })
  await expect(bell).toBeVisible()
  await bell.click()
  await expect(page.getByText(`Học sinh mới vào lớp ${className}`)).toBeVisible()
  await expect(page.getByText(/Học sinh Chuông/)).toBeVisible()
  await page.getByRole('button', { name: 'Đánh dấu đã đọc' }).click()
  await expect(page.getByRole('button', { name: 'Thông báo', exact: true })).toBeVisible()

  // The teacher of another class hears nothing
  await page.evaluate(() => localStorage.clear())
  await login(page, otherName)
  await expect(page.getByRole('button', { name: 'Thông báo', exact: true })).toBeVisible()
})

test('the VR electrical lab: a safe procedure lights the stair lamp from both switches', async ({ page }) => {
  const username = `hsv${run}`
  await register(page, { role: 'student', username, fullName: 'Học sinh Lab', studentClass: '12A1' })
  await login(page, username)
  await page.goto('/lessons/120303')
  await page.getByRole('link', { name: /Phòng lab: Lắp mạch đèn cầu thang/ }).click()
  await expect(page.getByRole('heading', { name: 'Lắp mạch đèn cầu thang an toàn' })).toBeVisible()

  // Wiring before switching the power off is refused
  await page.getByRole('button', { name: 'Đã mặc xong' }).first().click()
  await expect(page.getByRole('status').filter({ hasText: 'Còn thiếu' })).toBeVisible()
  for (const item of ['Găng tay cách điện', 'Giày cách điện', 'Tháo nhẫn, đồng hồ kim loại']) await page.getByLabel(item).check()
  await page.getByRole('button', { name: 'Đã mặc xong' }).first().click()
  await page.getByRole('button', { name: 'Gạt aptomat xuống OFF' }).click()
  await page.getByRole('button', { name: 'Chạm bút thử điện vào cực ra của aptomat' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'An toàn để đấu dây' })).toBeVisible()

  for (const [from, to] of [['cb_out', 'S1_C'], ['S1_1', 'S2_1'], ['S1_2', 'S2_2'], ['S2_C', 'LAMP_1'], ['LAMP_2', 'N']]) {
    await page.getByLabel('Cực đầu').selectOption(from)
    await page.getByLabel('Cực cuối').selectOption(to)
    await page.getByRole('button', { name: 'Nối / tháo' }).click()
  }
  await page.getByRole('button', { name: 'Đã nối xong' }).click()
  await page.getByRole('button', { name: 'Gạt aptomat lên ON' }).click()
  for (const which of ['Đổi công tắc 1', 'Đổi công tắc 2', 'Đổi công tắc 1', 'Đổi công tắc 2']) await page.getByRole('button', { name: which }).click()
  await page.getByRole('button', { name: 'Hoàn thành', exact: true }).click()
  // The early “done” without full protective equipment costs 10 points but does not fail the lab
  await expect(page.getByText('✓ Đạt · 90/100 điểm')).toBeVisible()
  await expect(page.getByText(/Còn thiếu/).last()).toBeVisible()
})

test('a grade 10 student reads an in-depth lesson, practises and takes a numbered chapter test', async ({ page, request }) => {
  const username = `k10${run}`
  const created = await request.post(`${API}/api/auth/register`, {
    data: { username, email: `${username}@example.com`, full_name: 'Học sinh khối 10', password: PASSWORD, role: 'student' },
  })
  expect(created.ok()).toBe(true)
  await login(page, username)

  await page.goto('/lessons/100202')
  await expect(page.getByRole('heading', { name: 'Bài giảng chuyên sâu' })).toBeVisible()
  await page.getByText('Ví dụ có lời giải').click()
  await page.getByText('Xem lời giải').click()
  await expect(page.getByText('Hình chiếu cạnh thể hiện rõ hình dạng rãnh nhất.')).toBeVisible()
  await page.getByRole('tab', { name: 'Luyện' }).click()
  const practice = page.locator('section', { has: page.getByRole('heading', { name: /Luyện tập theo bài \(8 câu\)/ }) }).last()
  await practice.getByRole('radio').first().check()
  await expect(practice.getByRole('status')).toContainText('Đã làm 1/8')

  await practice.getByRole('link', { name: 'Làm đề Chương II' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Chương II. Vẽ kĩ thuật – lớp 10 – Đề số 1')
  await page.getByRole('button', { name: 'Đề 3' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Đề số 3')
  await page.getByRole('button', { name: 'Nộp bài' }).click()
  await expect(page.getByText(/Trắc nghiệm: 0 \/ 7 điểm/)).toBeVisible()
  await page.getByRole('button', { name: 'Lớp 11', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Bộ đề theo chương' })).toHaveCount(0)
})

test('a student draws, reads and measures in the drawing workshop', async ({ page, request }) => {
  const username = `ve${run}`
  const created = await request.post(`${API}/api/auth/register`, {
    data: { username, email: `${username}@example.com`, full_name: 'Học sinh vẽ', password: PASSWORD, role: 'student' },
  })
  expect(created.ok()).toBe(true)
  await login(page, username)

  await page.goto('/lessons/100202?tab=practice')
  await page.getByRole('link', { name: 'Luyện trên máy' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Xưởng thực hành bản vẽ kĩ thuật')

  // The L block: base 50 × 10, upright 20 × 40, width 30.
  const stroke = async (view, ...points) => {
    for (const [from, to] of points) {
      await page.getByRole('button', { name: `${view}: điểm ${from}`, exact: true }).click()
      await page.getByRole('button', { name: `${view}: điểm ${to}`, exact: true }).click()
    }
  }
  await stroke('Hình chiếu đứng', ['0, 0', '5, 0'], ['5, 0', '5, 1'], ['5, 1', '2, 1'], ['2, 1', '2, 4'], ['2, 4', '0, 4'], ['0, 4', '0, 0'])
  await stroke('Hình chiếu bằng', ['0, 0', '5, 0'], ['5, 0', '5, 3'], ['5, 3', '0, 3'], ['0, 3', '0, 0'], ['2, 0', '2, 3'])
  await stroke('Hình chiếu cạnh', ['0, 0', '3, 0'], ['3, 0', '3, 4'], ['3, 4', '0, 4'], ['0, 4', '0, 0'], ['0, 1', '3, 1'])
  const status = page.getByRole('status').filter({ hasText: /đúng|chính xác/i })
  await page.getByRole('button', { name: 'Kiểm tra' }).click()
  await expect(status).toContainText('Hình chiếu cạnh: sai loại nét 3 đoạn')
  await page.getByRole('button', { name: 'Nét đứt' }).click()
  await stroke('Hình chiếu cạnh', ['0, 1', '3, 1'])
  await page.getByRole('button', { name: 'Kiểm tra' }).click()
  await expect(status).toContainText('Chính xác!')
  await expect(page.getByRole('button', { name: /Khối chữ L/ })).toContainText('✓')

  await page.getByRole('button', { name: 'Vẽ hình cắt' }).click()
  await page.getByRole('button', { name: 'Gạch vật liệu' }).click()
  await page.getByRole('button', { name: 'Ô cột 1, hàng 1 từ dưới lên' }).click()
  await page.getByRole('button', { name: 'Kiểm tra' }).click()
  await expect(status).toContainText('Gạch vật liệu: thiếu 7 ô')

  await page.getByRole('button', { name: 'Đọc bản vẽ' }).click()
  await page.getByRole('button', { name: 'Vật thể B' }).click()
  await expect(status).toContainText('Đúng. Khối chữ L')

  await page.getByRole('button', { name: 'Tính toán bản vẽ' }).click()
  await page.getByLabel(/\?$/).fill('0,1')
  await page.getByRole('button', { name: 'Kiểm tra' }).click()
  await expect(status).toContainText('Chưa đúng.')

  await page.goto('/drawing-practice?tab=paper&lesson=13')
  await expect(page.getByRole('heading', { name: 'Vẽ trục có ren ngoài' })).toBeVisible()
  await page.getByRole('button', { name: 'Đánh dấu đã làm' }).first().click()
  await page.reload()
  await expect(page.getByText('đã làm ✓')).toHaveCount(1)
})
