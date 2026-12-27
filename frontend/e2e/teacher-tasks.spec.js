// A teacher's professional tasks: nine kinds of AI draft, and the lesson observation form that needs no AI.
import fs from 'node:fs'
import { expect, test } from '@playwright/test'
import { API, E2E_ADMIN } from '../playwright.config.js'

const PASSWORD = 'MatKhau#2026'

test('a teacher drafts a year plan and marks an observed lesson', async ({ page, request }) => {
  const admin = await (await request.post(`${API}/api/auth/login`, { data: E2E_ADMIN })).json()
  const invite = await (await request.post(`${API}/api/accounts/teacher-invites`, {
    headers: { Authorization: `Bearer ${admin.access_token}` },
    data: { school_name: 'THPT Chuyên môn', classes: '10D6', valid_days: 1, max_uses: 1 },
  })).json()
  const username = `gvcm${Date.now().toString(36)}`
  const created = await request.post(`${API}/api/auth/register`, {
    data: { username, email: `${username}@example.com`, password: PASSWORD, full_name: 'Giáo viên Chuyên môn', role: 'teacher', invite_code: invite.code },
  })
  expect(created.ok()).toBe(true)
  await page.goto('/login')
  await page.fill('#username', username)
  await page.fill('#password', PASSWORD)
  await page.click('button[type="submit"]')
  await expect(page).not.toHaveURL(/\/login/)

  // The provider is not called in this test: the page is checked against a fixed answer
  let sent
  await page.route('**/api/ai-workspace/generate', async (route) => {
    sent = route.request().postDataJSON()
    await route.fulfill({ json: {
      answer: '# KẾ HOẠCH GIÁO DỤC CỦA GIÁO VIÊN\n\n| STT | Bài học |\n|---|---|\n| 1 | Bài 1 |', is_draft: true, safety_referral: false,
      privacy_redacted: false, disclosure: {}, context: { lesson_id: null, title: 'Công nghệ 10', has_content: true },
    } })
  })
  await page.goto('/ai-workspace')
  await expect(page.locator('form button[aria-pressed]').filter({ hasText: /Soạn bài|Phiếu học tập|STEM|Tạo đề|Tiêu chí|Kế hoạch năm|Họp tổ|Nhận xét|Phụ đạo/ })).toHaveCount(9)
  await expect(page.locator('#ai-lesson option').first()).toHaveText(/Bài 1\. /)
  await page.getByRole('button', { name: 'Kế hoạch năm' }).click()
  await expect(page.locator('#ai-lesson')).toHaveCount(0)
  await page.getByRole('button', { name: 'Phụ lục III', exact: true }).click()
  await page.getByRole('button', { name: 'Tạo bản nháp' }).click()
  await expect(page.getByRole('heading', { name: 'KẾ HOẠCH GIÁO DỤC CỦA GIÁO VIÊN' })).toBeVisible()
  expect(sent.task).toBe('year_plan')
  expect(Math.floor(sent.lesson_id / 10000)).toBe(10)
  // A test covers every ticked lesson; a chapter box ticks all of its lessons
  await page.getByRole('button', { name: 'Tạo đề' }).click()
  await page.getByRole('button', { name: '15 phút', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Tạo bản nháp' })).toBeDisabled()
  await page.getByRole('checkbox', { name: /^Chương III\./ }).check()
  await page.getByRole('checkbox', { name: /^Bài 9\./ }).check()
  await page.getByRole('checkbox', { name: /^Bài 17\./ }).uncheck()
  await expect(page.getByText('Đã chọn 6 bài')).toBeVisible()
  if (globalThis.process?.env.E2E_SHOTS) await page.screenshot({ path: `${globalThis.process.env.E2E_SHOTS}/pick.png`, fullPage: true })
  await page.getByRole('button', { name: 'Tạo bản nháp' }).click()
  await expect.poll(() => sent.task).toBe('assessment')
  expect(sent.lesson_ids).toEqual([100202, 100302, 100303, 100304, 100305, 100306])
  await expect(page.getByRole('button', { name: 'Tạo bản nháp' })).toBeEnabled()
  // A ready-made request leaves with its task
  await page.getByRole('button', { name: 'Họp tổ' }).click()
  await expect(page.locator('#ai-request')).toHaveValue('')

  await page.getByRole('link', { name: 'Phiếu dự giờ' }).click()
  await page.getByLabel('Tên bài dạy').fill('Bài 9. Hình chiếu vuông góc')
  const marks = page.locator('select')
  await expect(marks).toHaveCount(12)
  for (let index = 0; index < 11; index += 1) await marks.nth(index).selectOption({ index: 1 })
  await expect(page.getByText('19,00 / 20 · đã chấm 11/12')).toBeVisible()
  await marks.nth(11).selectOption('0.5')
  await expect(page.getByText('19,50 / 20 · Giỏi')).toBeVisible()
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Tải Word' }).click()])
  const file = fs.readFileSync(await download.path(), 'utf8')
  expect(file).toContain('Bài 9. Hình chiếu vuông góc')
  expect(file).toContain('19,50')
})
