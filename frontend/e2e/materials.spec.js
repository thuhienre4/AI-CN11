import { expect, test } from '@playwright/test'

const API = 'http://127.0.0.1:8765'
const PASSWORD = 'MatKhau#2026'

test('slides and shared materials stay hidden from a student', async ({ page, request }) => {
  const username = `tl${Date.now().toString(36)}`
  const created = await request.post(`${API}/api/auth/register`, {
    data: { username, email: `${username}@example.com`, full_name: 'Học sinh xem tài liệu', password: PASSWORD, role: 'student' },
  })
  expect(created.ok()).toBe(true)
  await page.goto('/login')
  await page.locator('input[autocomplete=username]').fill(username)
  await page.locator('input[autocomplete=current-password]').fill(PASSWORD)
  await page.locator('form button[type=submit]').click()
  await page.waitForURL((url) => !url.pathname.includes('login'))

  await page.goto('/materials')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('link', { name: 'Tài liệu', exact: true })).toHaveCount(0)
  for (const path of ['/lessons/100202', '/courses/1002', '/classroom']) {
    await page.goto(path)
    await expect(page.getByRole('heading').first()).toBeVisible()
    await page.waitForLoadState('networkidle')
    await expect(page.getByText(/Tài liệu của bài|Tài liệu theo chương|Tài liệu giáo viên đã chia sẻ/)).toHaveCount(0)
    await expect(page.locator('a[href*="drive.google.com"]')).toHaveCount(0)
  }
})
