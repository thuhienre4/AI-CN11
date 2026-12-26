/* global process */
import { expect, test } from '@playwright/test'

const API = 'http://127.0.0.1:8765'
const PASSWORD = 'MatKhau#2026'
const shot = (page, name) => (process.env.E2E_SHOTS ? page.screenshot({ path: `${process.env.E2E_SHOTS}/${name}.png`, fullPage: true }) : null)

test('a student projects, unfolds and takes the projection box exam', async ({ page, request }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const username = `hc${Date.now().toString(36)}`
  const created = await request.post(`${API}/api/auth/register`, {
    data: { username, email: `${username}@example.com`, full_name: 'Học sinh hộp chiếu', password: PASSWORD, role: 'student' },
  })
  expect(created.ok()).toBe(true)
  await page.goto('/login')
  await page.locator('input[autocomplete=username]').fill(username)
  await page.locator('input[autocomplete=current-password]').fill(PASSWORD)
  await page.locator('form button[type=submit]').click()
  await page.waitForURL((url) => !url.pathname.includes('login'))

  await page.goto('/lessons/100202')
  await page.getByRole('link', { name: /hộp chiếu 3D/ }).click()
  await expect(page.getByRole('heading', { name: 'Hộp chiếu 3D' })).toBeVisible()
  await expect(page.locator('main canvas')).toBeVisible()
  await expect(page.getByLabel('Mở hộp thành bản vẽ')).toBeDisabled()
  for (const name of ['Chiếu từ trước', 'Chiếu từ trên', 'Chiếu từ trái']) {
    await page.getByRole('button', { name }).click()
    await page.waitForTimeout(1500)
  }
  await shot(page, '1-box')
  await page.getByLabel('Mở hộp thành bản vẽ').fill('50')
  await page.waitForTimeout(200)
  await shot(page, '2-half')
  await page.getByLabel('Mở hộp thành bản vẽ').fill('100')
  await page.waitForTimeout(200)
  await shot(page, '3-flat')
  await page.getByRole('button', { name: 'Tự xếp hình chiếu' }).click()
  await expect(page.getByRole('button', { name: 'Thẻ 5' })).toBeVisible()
  await shot(page, '4-place')

  await page.getByRole('button', { name: 'Kiểm tra', exact: true }).first().click()
  for (let index = 1; index <= 3; index += 1) {
    await expect(page.getByRole('heading', { name: new RegExp(`Vật thể ${index}/3`) })).toBeVisible()
    for (const [card, slot] of [['Thẻ 1', 'Ở giữa'], ['Thẻ 2', 'Phía dưới'], ['Thẻ 3', 'Bên phải']]) {
      await page.getByRole('button', { name: card }).click()
      await page.getByRole('button', { name: new RegExp(`^${slot}`) }).click()
    }
    await page.getByRole('button', { name: 'Nộp phần xếp hình' }).click()
    await page.getByRole('button', { name: 'Chọn nét khuất' }).click()
    await page.getByRole('button', { name: /nét ngang số/ }).first().press('Enter')
    await page.getByRole('button', { name: 'Nộp phần chọn nét' }).click()
    if (index === 1) await shot(page, '5-lines')
    await page.getByRole('button', { name: index < 3 ? 'Vật thể tiếp theo' : 'Xem kết quả' }).click()
  }
  await expect(page.getByRole('heading', { name: /\/100 điểm/ })).toBeVisible()
  await shot(page, '6-result')
  await page.getByRole('button', { name: 'In phiếu nộp cô' }).click()
  const slip = page.frameLocator('#drawing-paper')
  await expect(slip.locator('body')).toContainText('Học sinh hộp chiếu')
  await expect(slip.locator('tbody tr')).toHaveCount(3)
  // The result reaches the server, not only this device
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('engine_lab_learning_events') || '[]')
    .some((event) => event.payload?.lab === 'projection-box' && event.synced_at))).toBe(true)

  await page.setViewportSize({ width: 375, height: 760 })
  await page.goto('/vr-lab/hop-chieu')
  await page.getByRole('button', { name: 'Bỏ qua, tự xếp luôn' }).click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  await shot(page, '7-phone')
  expect(errors).toEqual([])
})
