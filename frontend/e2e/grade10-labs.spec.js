/* global process */
import { expect, test } from '@playwright/test'

const API = 'http://127.0.0.1:8765'
const PASSWORD = 'MatKhau#2026'
const shot = (page, name) => (process.env.E2E_SHOTS ? page.screenshot({ path: `${process.env.E2E_SHOTS}/${name}.png`, fullPage: true }) : null)

test.beforeEach(async ({ page, request }) => {
  const username = `lb${Date.now().toString(36)}`
  const created = await request.post(`${API}/api/auth/register`, {
    data: { username, email: `${username}@example.com`, full_name: 'Học sinh phòng lab', password: PASSWORD, role: 'student' },
  })
  expect(created.ok()).toBe(true)
  await page.goto('/login')
  await page.fill('#username', username)
  await page.fill('#password', PASSWORD)
  await page.click('button[type="submit"]')
  await expect(page).not.toHaveURL(/\/login/)
})

const recorded = (page, lab) => expect.poll(() => page.evaluate((name) => JSON.parse(localStorage.getItem('engine_lab_learning_events') || '[]')
  .some((event) => event.payload?.lab === name && event.synced_at), lab)).toBe(true)

test('smart house: five systems, a mistake is explained', async ({ page }) => {
  await page.goto('/vr-lab')
  await page.getByRole('link', { name: /Nhà thông minh/ }).click()
  const answers = [['Cảm biến khói', 'Chuông'], ['Cảm biến nhiệt độ', 'Điều hòa', 'Mạch hở'], ['Cảm biến mức nước', 'Máy bơm', 'Mạch kín'], ['Cảm biến chuyển động', 'Đèn', 'Mạch hở'], ['Nút hẹn giờ', 'Quạt', 'Mạch hở']]
  for (const [index, names] of answers.entries()) {
    await expect(page.getByRole('button', { name: 'Chạy thử' })).toBeDisabled()
    for (const name of names) await page.getByRole('button', { name: new RegExp(`^${name}`) }).click()
    await page.getByRole('button', { name: 'Chạy thử' }).click()
    if (index === 1) { await expect(page.getByRole('status').filter({ hasText: 'mạch kín' })).toBeVisible(); await shot(page, 'lab-home') }
    await page.getByRole('button', { name: /Hệ thống tiếp theo|Xem kết quả/ }).click()
  }
  await expect(page.getByRole('heading', { name: '93/100 điểm · Đạt' })).toBeVisible()
  await recorded(page, 'smart-home')
})

test('cutting workshop: cut, hatch, choose the section', async ({ page }) => {
  await page.goto('/lessons/100203')
  await page.getByRole('link', { name: 'Phòng lab: Xưởng cắt vật thể' }).click()
  for (let index = 0; index < 3; index += 1) {
    const cut = page.getByRole('button', { name: 'Cắt tại đây' })
    await expect(cut).toBeDisabled()
    await page.getByLabel('Kéo dao cắt tới giữa vật').fill('2')
    await page.waitForTimeout(200)
    if (index === 0) await shot(page, 'lab-cut-1')
    await cut.click()
    const cells = page.getByRole('button', { name: /^Ô cột/ })
    await cells.first().click()
    await page.getByRole('button', { name: 'Kiểm tra' }).click()
    await expect(page.getByText(/Thiếu \d+ ô, thừa 0 ô/)).toBeVisible()
    // Find the material by trying: every wrong cell is reported
    for (let cell = 1; cell < await cells.count(); cell += 1) await cells.nth(cell).click()
    await page.getByRole('button', { name: 'Kiểm tra' }).click()
    for (let cell = (await cells.count()) - 1; cell >= 0; cell -= 1) {
      const wrong = page.getByRole('button', { name: /chưa đúng/ })
      if (!(await wrong.count())) break
      const names = await wrong.evaluateAll((list) => list.map((item) => item.getAttribute('aria-label').replace(', chưa đúng', '')))
      for (const name of names) await page.getByRole('button', { name: new RegExp(`^${name}`) }).click()
      await page.getByRole('button', { name: 'Kiểm tra' }).click()
    }
    await expect(page.getByText('Đúng hết!')).toBeVisible()
    if (index === 0) await shot(page, 'lab-cut-2')
    await page.getByRole('button', { name: 'Tiếp tục' }).click()
    await page.getByRole('button', { name: 'Hình A' }).click()
    if (index === 0) await shot(page, 'lab-cut-3')
    await page.getByRole('button', { name: /Vật tiếp theo|Xem kết quả/ }).click()
  }
  await expect(page.getByRole('heading', { name: /\/100 điểm/ })).toBeVisible()
  await recorded(page, 'cut-workshop')
})

test('bookshelf test: a weak shelf fails, a better one passes', async ({ page }) => {
  await page.goto('/vr-lab/gia-sach')
  await page.getByRole('button', { name: /^Thử tải/ }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Kệ' })).toBeVisible()
  await shot(page, 'lab-shelf-1')
  for (const [wood, thickness, supports] of [['Gỗ dán', '9', '3'], ['Gỗ MDF', '12', '4'], ['Gỗ dán', '9', '4']]) {
    await page.getByRole('button', { name: wood }).click()
    await page.getByRole('group', { name: 'Độ dày (mm)' }).getByRole('button', { name: thickness, exact: true }).click()
    await page.getByRole('group', { name: 'Thanh đỡ' }).getByRole('button', { name: supports, exact: true }).click()
    await page.getByRole('button', { name: /^Thử tải/ }).click()
    await expect(page.getByText('Đạt cả ba tiêu chí.')).toBeVisible()
    await shot(page, 'lab-shelf-2')
    await page.getByRole('button', { name: /Kệ tiếp theo|Xem kết quả/ }).click()
  }
  await expect(page.getByRole('heading', { name: '93/100 điểm · Đạt' })).toBeVisible()
  await recorded(page, 'shelf-test')
})

test('a lesson without a device model has no 3D page', async ({ page }) => {
  await page.goto('/lessons/100202/3d')
  await expect(page).toHaveURL(/\/lessons\/100202$/)
  await expect(page.getByRole('link', { name: 'Mô hình 3D' })).toHaveCount(0)
  await page.goto('/lessons/110602')
  await page.getByRole('link', { name: 'Mô hình 3D' }).click()
  await expect(page.locator('canvas').first()).toBeVisible()
})
