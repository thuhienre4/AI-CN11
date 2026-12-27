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

test('block building: a wrong stack is named, the right one leads to the length question', async ({ page }) => {
  await page.goto('/vr-lab')
  await page.getByRole('link', { name: /Xếp khối trục đo/ }).click()
  const boards = [[[1, 1, 1], [2, 2, 2], [3, 3, 3]], [[1, 1, 1], [1, 1, 2], [1, 2, 3]], [[1, 0, 1], [1, 1, 2], [2, 2, 3]]]
  const lengths = ['30 mm', '15 mm', '30 mm']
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
    await page.getByRole('button', { name: lengths[index], exact: true }).click()
    if (index === 1) await shot(page, 'l-block-2')
    await page.getByRole('button', { name: /Vật tiếp theo|Xem kết quả/ }).click()
  }
  await expect(page.getByRole('heading', { name: '95/100 điểm · Đạt' })).toBeVisible()
  await recorded(page, 'block-building')
})

test('perspective camera: four views, a hint after a miss', async ({ page }) => {
  await page.goto('/lessons/100205')
  await page.getByRole('link', { name: 'Phòng lab: Máy ảnh phối cảnh' }).click()
  await page.getByRole('button', { name: 'Chụp' }).click()
  await expect(page.getByText(/Xoay về 0°/)).toBeVisible()
  const steps = [['1.6', '0', 'Trên đường chân trời'], ['1.6', '45', 'Các cạnh thẳng đứng'], ['7', '35', 'Phía trên mái nhà'], ['0.4', '0', 'Tầm mắt người nhìn']]
  for (const [index, [eye, turn, answer]] of steps.entries()) {
    await page.getByLabel('Độ cao tầm mắt').fill(eye)
    await page.getByLabel('Xoay ngôi nhà').fill(turn)
    await page.getByRole('button', { name: 'Chụp' }).click()
    await page.getByRole('button', { name: answer }).click()
    await shot(page, `l-view-${index + 1}`)
    await page.getByRole('button', { name: /Góc nhìn tiếp theo|Xem kết quả/ }).click()
  }
  await expect(page.getByRole('heading', { name: '95/100 điểm · Đạt' })).toBeVisible()
  await recorded(page, 'perspective-camera')
})

test('threads: line conventions and matching nuts', async ({ page }) => {
  await page.goto('/vr-lab/ve-ren')
  const lines = page.getByRole('group', { name: /^Chọn nét cho/ })
  for (const [index, names] of [['Liền mảnh', 'Liền mảnh', 'Liền đậm', 'Liền đậm', 'Vòng hở'], ['Liền đậm', 'Liền mảnh', 'Liền đậm', 'Liền đậm', 'Vòng hở'], ['Đứt mảnh', 'Đứt mảnh', 'Đứt mảnh']].entries()) {
    for (const name of names) await lines.getByRole('button', { name: new RegExp(name) }).click()
    await page.getByRole('button', { name: 'Kiểm tra' }).click()
    await expect(page.getByRole('status')).toContainText('Ren')
    await shot(page, `l-thread-${index + 1}`)
    await page.getByRole('button', { name: 'Tiếp theo' }).click()
  }
  for (const nut of ['M20 × 1,5 LH', 'M24 × 2', 'Tr40 × 7']) {
    await page.getByRole('button', { name: nut, exact: true }).click()
    if (nut === 'M24 × 2') await shot(page, 'l-nut')
    await page.getByRole('button', { name: /Tiếp theo|Xem kết quả/ }).click()
  }
  await expect(page.getByRole('heading', { name: '95/100 điểm · Đạt' })).toBeVisible()
  await recorded(page, 'thread-drawing')
})

test('floor plan: a broken rule is shown, three houses are finished', async ({ page }) => {
  await page.goto('/vr-lab/mat-bang')
  const put = async (tool, walls) => {
    await page.getByRole('button', { name: tool, exact: true }).click()
    for (const wall of walls) await page.getByRole('button', { name: `Tường ${wall}: chưa có cửa`, exact: true }).click()
  }
  const finish = async (area) => {
    await page.getByRole('button', { name: 'Kiểm tra' }).click()
    await page.getByRole('button', { name: area }).click()
    await page.getByRole('button', { name: /Ngôi nhà tiếp theo|Xem kết quả/ }).click()
  }
  await put('Cửa đi', ['phòng khách – ngoài trời (3)', 'phòng khách – phòng ngủ'])
  await page.getByRole('button', { name: 'Kiểm tra' }).click()
  await expect(page.locator('li', { hasText: 'Phòng nào cũng có cửa sổ' }).getByLabel('chưa đạt')).toBeVisible()
  await put('Cửa sổ', ['phòng khách – ngoài trời (1)', 'phòng ngủ – ngoài trời (1)'])
  await shot(page, 'l-plan-1')
  await finish('12,6 m²')
  await put('Cửa đi', ['phòng khách – ngoài trời (2)', 'phòng khách – phòng ngủ', 'phòng khách – bếp', 'vệ sinh – phòng ngủ'].map((name) => (name === 'phòng khách – bếp' ? 'bếp – phòng khách' : name)))
  await put('Cửa sổ', ['phòng khách – ngoài trời (1)', 'phòng ngủ – ngoài trời (1)', 'bếp – ngoài trời (1)', 'vệ sinh – ngoài trời (1)'])
  await finish('14,4 m²')
  await put('Cửa đi', ['phòng khách – ngoài trời (2)', 'phòng khách – phòng ngủ', 'bếp – phòng khách', 'bếp – làm việc', 'vệ sinh – phòng ngủ'])
  await put('Cửa sổ', ['phòng khách – ngoài trời (1)', 'phòng ngủ – ngoài trời (1)', 'bếp – ngoài trời (1)', 'làm việc – ngoài trời', 'vệ sinh – ngoài trời (1)'])
  await shot(page, 'l-plan-3')
  await finish('8,1 m²')
  await expect(page.getByRole('heading', { name: '97/100 điểm · Đạt' })).toBeVisible()
  await recorded(page, 'floor-plan')
  await page.setViewportSize({ width: 390, height: 800 })
  for (const lab of ['xep-khoi', 'phoi-canh', 've-ren', 'mat-bang']) {
    await page.goto(`/vr-lab/${lab}`)
    await page.waitForTimeout(800)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
    await shot(page, `lp-${lab}`)
  }
})
