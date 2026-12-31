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

test('technical systems: six from the textbook, a mistake is explained', async ({ page }) => {
  await page.goto('/vr-lab')
  await shot(page, 'labs')
  await page.getByRole('link', { name: /Ghép hệ thống kĩ thuật/ }).click()
  const answers = [['Đầu báo khói, báo nhiệt', 'Chuông, còi'], ['Nguồn điện, ánh sáng', 'Đèn bật'], ['Âm thanh nhỏ', 'Âm thanh to', 'Mạch hở'], ['Điện năng', 'Nhiệt năng', 'Mạch hở'], ['Trái cây', 'Sinh tố', 'Mạch hở'], ['Không khí phòng', 'Không khí mát', 'Mạch kín']]
  for (const [index, names] of answers.entries()) {
    await expect(page.getByRole('button', { name: 'Chạy thử' })).toBeDisabled()
    for (const name of names) await page.getByRole('button', { name: new RegExp(`^${name}`) }).click()
    await page.getByRole('button', { name: 'Chạy thử' }).click()
    if (index === 3) { await expect(page.getByRole('status').filter({ hasText: 'mạch kín' })).toBeVisible(); await shot(page, 'lab-home') }
    await page.getByRole('button', { name: /Hệ thống tiếp theo|Xem kết quả/ }).click()
  }
  await expect(page.getByRole('heading', { name: '94/100 điểm · Đạt' })).toBeVisible()
  await recorded(page, 'smart-home')
})

test('cutting workshop: cut, hatch, choose the section', async ({ page }) => {
  await page.goto('/lessons/100203')
  await page.getByRole('link', { name: 'Phòng lab: Xưởng cắt vật thể' }).click()
  const asked = ['Nét gạch dài chấm đậm', 'Hình cắt toàn bộ', 'Hình cắt một nửa']
  for (let index = 0; index < 3; index += 1) {
    const cut = page.getByRole('button', { name: 'Cắt tại đây' })
    await expect(cut).toBeDisabled()
    await page.getByLabel('Kéo dao cắt tới giữa vật').fill('3')
    await page.waitForTimeout(200)
    await shot(page, `lab-cut-1-${index}`)
    await cut.click()
    const cells = page.getByRole('button', { name: /^Ô cột/ })
    await cells.first().click()
    await page.getByRole('button', { name: 'Kiểm tra' }).click()
    await expect(page.getByText(/Thiếu \d+ ô, thừa \d+ ô/)).toBeVisible()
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
    await page.getByRole('button', { name: asked[index], exact: true }).click()
    await shot(page, `lab-cut-3-${index}`)
    await page.getByRole('button', { name: /Vật tiếp theo|Xem kết quả/ }).click()
  }
  await expect(page.getByRole('heading', { name: /\/100 điểm/ })).toBeVisible()
  await recorded(page, 'cut-workshop')
})

test('water filter: fine layers on top clog, coarse on top passes', async ({ page }) => {
  await page.goto('/vr-lab/gia-sach')
  await expect(page).toHaveURL(/\/vr-lab\/loc-nuoc$/)
  const add = async (names) => { for (const name of names) await page.getByRole('group', { name: 'Thêm lớp lọc' }).getByRole('button', { name: new RegExp(`^${name}`) }).click() }
  const test = page.getByRole('button', { name: /^Thử nghiệm/ })
  await add(['Than hoạt tính', 'Cát vàng'])
  await test.click()
  await expect(page.getByRole('status').filter({ hasText: /tắc|đục/ })).toBeVisible()
  await shot(page, 'lab-filter-1')
  await page.getByRole('button', { name: 'Bỏ lớp 1: Than hoạt tính' }).click()
  for (const [names, answer] of [[['Cát thạch anh'], 'Điều chỉnh thiết kế'], [['Sỏi', 'Cát vàng', 'Cát thạch anh', 'Than hoạt tính'], 'Bình có chi phí thấp hơn'], [['Cát vàng', 'Cát mangan', 'Cát thạch anh', 'Than hoạt tính'], 'Lập hồ sơ kĩ thuật']]) {
    await add(names)
    await test.click()
    await expect(page.getByText('Đạt mọi yêu cầu.')).toBeVisible()
    await page.getByRole('button', { name: new RegExp(`^${answer}`) }).click()
    await shot(page, 'lab-filter-2')
    await page.getByRole('button', { name: /Nguồn nước tiếp theo|Xem kết quả/ }).click()
  }
  await expect(page.getByRole('heading', { name: '95/100 điểm · Đạt' })).toBeVisible()
  await recorded(page, 'water-filter')
  await page.setViewportSize({ width: 390, height: 800 })
  for (const lab of ['loc-nuoc', 'nha-thong-minh', 'cat-vat-the']) {
    await page.goto(`/vr-lab/${lab}`)
    await page.waitForTimeout(800)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
    await shot(page, `lp-${lab}`)
  }
})

test('a lesson without a device model has no 3D page', async ({ page }) => {
  await page.goto('/lessons/100202/3d')
  await expect(page).toHaveURL(/\/lessons\/100202$/)
  await expect(page.getByRole('link', { name: 'Mô hình 3D', exact: true })).toHaveCount(0)
  await page.goto('/lessons/110602')
  await page.getByRole('link', { name: 'Mô hình 3D', exact: true }).click()
  await expect(page.locator('canvas').first()).toBeVisible()
})
