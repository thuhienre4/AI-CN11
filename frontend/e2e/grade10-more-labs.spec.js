/* global process */
import { expect, test } from '@playwright/test'

const API = 'http://127.0.0.1:8765'
const PASSWORD = 'MatKhau#2026'
const shot = (page, name) => (process.env.E2E_SHOTS ? page.screenshot({ path: `${process.env.E2E_SHOTS}/${name}.png`, fullPage: true }) : null)

test.beforeEach(async ({ page, request }) => {
  const username = `lm${Date.now().toString(36)}`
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

test('block building: a wrong stack is named, the right one leads to a question', async ({ page }) => {
  await page.goto('/vr-lab')
  await page.getByRole('link', { name: /Xếp khối trục đo/ }).click()
  const boards = [[[1, 1, 1], [1, 3, 1], [1, 1, 1]], [[3, 0, 2], [3, 0, 2], [3, 3, 2]], [[1, 2, 3], [1, 0, 3], [1, 2, 3]]]
  const answers = ['120°', '15 mm', 'Vẽ hình hộp chữ nhật bao ngoài']
  for (const [index, board] of boards.entries()) {
    const cell = (x, y) => page.getByRole('button', { name: new RegExp(`^Cột ${x + 1}, hàng ${y + 1} `) })
    if (index === 0) {
      await cell(0, 0).click()
      await page.getByRole('button', { name: 'Kiểm tra' }).click()
      await expect(page.getByText(/Chưa khớp: hình chiếu đứng, hình chiếu bằng, hình chiếu cạnh/)).toBeVisible()
    }
    for (const [y, row] of board.entries()) for (const [x, height] of row.entries()) {
      for (let count = index === 0 && !x && !y ? 1 : 0; count < height; count += 1) await cell(x, y).click()
    }
    if (index === 2) await shot(page, 'l-block')
    await page.getByRole('button', { name: 'Kiểm tra' }).click()
    await expect(page.getByText('Khớp cả ba hình chiếu.')).toBeVisible()
    await page.getByRole('button', { name: answers[index], exact: true }).click()
    if (index === 1) await shot(page, 'l-block-2')
    await page.getByRole('button', { name: /Vật tiếp theo|Xem kết quả/ }).click()
  }
  await expect(page.getByRole('heading', { name: '95/100 điểm · Đạt' })).toBeVisible()
  await recorded(page, 'block-building')
})

test('perspective camera: three views, then the six drawing steps', async ({ page }) => {
  await page.goto('/lessons/100205')
  await page.getByRole('link', { name: 'Phòng lab: Máy ảnh phối cảnh' }).click()
  await page.getByRole('button', { name: 'Chụp' }).click()
  await expect(page.getByText(/Xoay về 0°/)).toBeVisible()
  const steps = [['1.6', '0', 'Cùng đi về điểm tụ F′'], ['1.6', '45', 'Các cạnh thẳng đứng'], ['7', '35', 'Mặt phẳng tầm mắt']]
  for (const [index, [eye, turn, answer]] of steps.entries()) {
    await page.getByLabel('Độ cao tầm mắt').fill(eye)
    await page.getByLabel('Xoay ngôi nhà').fill(turn)
    await page.getByRole('button', { name: 'Chụp' }).click()
    await page.getByRole('button', { name: answer }).click()
    await shot(page, `l-view-${index + 1}`)
    await page.getByRole('button', { name: 'Tiếp theo' }).click()
  }
  for (const [index, step] of ['Vẽ đường chân trời', 'Chọn điểm tụ', 'Vẽ hình chiếu đứng', 'Nối các điểm', 'Lấy I′', 'Tẩy nét phụ'].entries()) {
    await page.getByRole('button', { name: new RegExp(`^${step}`) }).click()
    if (index > 3) await shot(page, `l-sketch-${index + 1}`)
  }
  await page.getByRole('button', { name: 'Xem kết quả' }).click()
  await expect(page.getByRole('heading', { name: '95/100 điểm · Đạt' })).toBeVisible()
  await recorded(page, 'perspective-camera')
})

test('threads: line conventions and matching nuts', async ({ page }) => {
  await page.goto('/vr-lab/ve-ren')
  const lines = page.getByRole('group', { name: /^Chọn nét cho/ })
  for (const [index, names] of [['Liền mảnh', 'Liền mảnh', 'Liền đậm', 'Liền đậm', 'Vòng hở'], ['Liền đậm', 'Liền mảnh', 'Liền đậm', 'Liền đậm', 'Vòng hở'], ['Đứt mảnh', 'Đứt mảnh', 'Đứt mảnh']].entries()) {
    for (const name of names) await lines.getByRole('button', { name: new RegExp(name) }).click()
    await page.getByRole('button', { name: 'Kiểm tra' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Ren' }).first()).toBeVisible()
    await shot(page, `l-thread-${index + 1}`)
    await page.getByRole('button', { name: 'Tiếp theo' }).click()
  }
  for (const nut of ['Tr20 × 2 LH', 'M20 × 2,5', 'M10 × 1', 'Chỉ ren trục']) {
    await page.getByRole('button', { name: nut, exact: true }).click()
    if (nut === 'Chỉ ren trục') await shot(page, 'l-nut')
    await page.getByRole('button', { name: /Tiếp theo|Xem kết quả/ }).click()
  }
  await expect(page.getByRole('heading', { name: '95/100 điểm · Đạt' })).toBeVisible()
  await recorded(page, 'thread-drawing')
})

test('floor plan: a broken rule is shown, two houses are finished', async ({ page }) => {
  await page.goto('/vr-lab/mat-bang')
  const put = async (tool, walls) => {
    await page.getByRole('button', { name: tool, exact: true }).click()
    for (const wall of walls) await page.getByRole('button', { name: new RegExp(`^Tường ${wall}.*: chưa có cửa$`) }).first().click()
  }
  const outside = (rooms) => rooms.map((room) => `${room} – ngoài trời`)
  const finish = async (area, answer) => {
    await page.getByRole('button', { name: 'Kiểm tra' }).click()
    await page.getByRole('button', { name: area }).click()
    await page.getByRole('button', { name: answer }).click()
    await shot(page, `l-plan-${area.slice(0, 1)}`)
    await page.getByRole('button', { name: /Ngôi nhà tiếp theo|Xem kết quả/ }).click()
  }
  await put('Cửa đi hai cánh', ['hành lang – ngoài trời \\(2\\)'])
  await put('Cửa đi một cánh', ['vệ sinh – hành lang', 'bếp ăn – cầu thang', 'hành lang – phòng khách'])
  await page.getByRole('button', { name: 'Kiểm tra' }).click()
  await expect(page.locator('li', { hasText: 'Có cửa sổ ra ngoài' }).getByLabel('chưa đạt')).toBeVisible()
  await put('Cửa sổ', outside(['phòng khách', 'bếp ăn', 'vệ sinh']))
  await finish('14,4 m²', /^Cửa sổ, cách sàn/)
  await put('Cửa đi hai cánh', ['sinh hoạt chung – ngoài trời \\(2\\)'])
  await put('Cửa đi một cánh', ['phòng ngủ 1 – sinh hoạt chung', 'vệ sinh 1 – sinh hoạt chung', 'phòng ngủ 2 – sinh hoạt chung', 'sinh hoạt chung – bếp ăn', 'sinh hoạt chung – vệ sinh 2'])
  await put('Cửa sổ', outside(['phòng ngủ 1', 'vệ sinh 1', 'phòng ngủ 2', 'sinh hoạt chung', 'bếp ăn', 'vệ sinh 2']))
  await finish('7,8 m²', /^Hệ thống trục/)
  await expect(page.getByRole('heading', { name: '95/100 điểm · Đạt' })).toBeVisible()
  await recorded(page, 'floor-plan')
  await page.setViewportSize({ width: 390, height: 800 })
  for (const lab of ['xep-khoi', 'phoi-canh', 've-ren', 'mat-bang']) {
    await page.goto(`/vr-lab/${lab}`)
    await page.waitForTimeout(800)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
    await shot(page, `lp-${lab}`)
  }
})
