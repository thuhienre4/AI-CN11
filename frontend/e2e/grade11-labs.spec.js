// The four grade 11 labs, each finished from start to score.
import { expect, test } from '@playwright/test'
import { MATERIALS, PARTS } from '../src/simulations/materialLab.js'

// Accounts of their own: the server lets one address start only a few try-it accounts an hour
test.beforeEach(async ({ page, request }) => {
  const username = `l11${Date.now().toString(36)}`
  const created = await request.post('http://127.0.0.1:8765/api/auth/register', {
    data: { username, email: `${username}@example.com`, full_name: 'Học sinh phòng lab 11', password: 'MatKhau#2026', role: 'student' },
  })
  expect(created.ok()).toBe(true)
  await page.goto('/login')
  await page.fill('#username', username)
  await page.fill('#password', 'MatKhau#2026')
  await page.click('button[type="submit"]')
  await expect(page).not.toHaveURL(/\/login/)
})
const press = (page, name) => page.getByRole('button', { name, exact: true }).click()

test('engine: a wrong valve stops it, four right strokes finish the cycle', async ({ page }) => {
  await page.goto('/vr-lab')
  await page.getByRole('button', { name: 'Khối 11' }).click()
  await page.getByRole('link', { name: /Chạy động cơ 4 kì/ }).click()
  const set = async (piston, intake, exhaust) => {
    await press(page, piston)
    await page.getByRole('group', { name: 'Xu páp nạp' }).getByRole('button', { name: intake }).click()
    await page.getByRole('group', { name: 'Xu páp thải' }).getByRole('button', { name: exhaust }).click()
  }
  await set('↓ Đi xuống', 'Mở', 'Mở')
  await press(page, 'Cho chạy')
  await expect(page.getByText('Xem lại: xu páp thải.')).toBeVisible()
  const plan = [['↓ Đi xuống', 'Mở', 'Đóng', 'Chỉ không khí'], ['↑ Đi lên', 'Đóng', 'Đóng', 'Bu gi bật tia lửa điện'], ['↓ Đi xuống', 'Đóng', 'Đóng', '2 vòng'], ['↑ Đi lên', 'Đóng', 'Mở', '452 cm³']]
  for (const [piston, intake, exhaust, answer] of plan) {
    await set(piston, intake, exhaust)
    await press(page, 'Cho chạy')
    await press(page, answer)
    await page.getByRole('button', { name: /Kì tiếp theo|Xem kết quả/ }).click()
  }
  await expect(page.getByRole('heading', { name: '95/100 điểm · Đạt' })).toBeVisible()
})

test('turning: safety, order, then 34 mm down to 30 mm', async ({ page }) => {
  await page.goto('/vr-lab/tien-truc')
  for (const name of ['Đeo kính bảo hộ', 'Cài gọn tay áo, buộc tóc', 'Rút chìa vặn khỏi mâm cặp', 'Kiểm tra phôi đã kẹp chặt']) await page.getByRole('checkbox', { name }).check()
  await press(page, 'Kiểm tra')
  await press(page, 'Tiếp theo')
  await press(page, 'Cắt đứt')
  await expect(page.getByText(/không còn chỗ kẹp/)).toBeVisible()
  for (const name of ['Tiện mặt đầu', 'Tiện thô Ø30', 'Tiện tinh Ø30', 'Tiện bậc Ø20', 'Vát mép', 'Cắt đứt']) await press(page, name)
  await press(page, 'Tiếp theo')
  await press(page, 'Tiện một lát')
  await expect(page.getByText(/Quá chậm/)).toBeVisible()
  await press(page, '1000')
  await press(page, 'Tiện một lát')
  await expect(page.getByText('Đường kính: 32 mm', { exact: false })).toBeVisible()
  await press(page, 'Tiện một lát')
  await expect(page.getByText(/Đạt Ø30/)).toBeVisible()
  await press(page, 'Tiếp theo')
  await press(page, 'giảm dần')
  await press(page, 'Xem kết quả')
  await expect(page.getByRole('heading', { name: '90/100 điểm · Đạt' })).toBeVisible()
})

test('gearbox: the best gear for each road', async ({ page }) => {
  await page.goto('/vr-lab/hop-so')
  const gear = (number) => page.getByRole('group', { name: 'Cần số' }).getByRole('button').nth(number - 1).click()
  await gear(5)
  await expect(page.getByText(/rung và dễ chết máy/)).toBeVisible()
  for (const [number, answer] of [[1, 'Tăng 14 lần'], [4, 'Động cơ quay quá nhanh, tốn nhiên liệu'], [5, 'nhanh hơn'], [3, 'Đạp bàn đạp li hợp']]) {
    await gear(number)
    await press(page, answer)
    await page.getByRole('button', { name: /Tình huống tiếp theo|Xem kết quả/ }).click()
  }
  await expect(page.getByRole('heading', { name: '95/100 điểm · Đạt' })).toBeVisible()
})

test('materials: tests tell the samples apart, then parts get their material', async ({ page }) => {
  await page.goto('/vr-lab/vat-lieu')
  for (let sample = 0; sample < MATERIALS.length; sample += 1) {
    for (const test of ['Cân khối lượng riêng']) await page.getByRole('button', { name: new RegExp(`^${test}`) }).click()
    const weight = await page.getByRole('button', { name: /^Cân khối lượng riêng/ }).innerText()
    await press(page, MATERIALS.find((item) => weight.includes(item.results.weight)).name)
    await press(page, 'Tiếp theo')
  }
  for (const part of PARTS) {
    await expect(page.getByRole('heading', { name: part.name })).toBeVisible()
    await press(page, MATERIALS.find((item) => item.id === part.answer).name)
    await page.getByRole('button', { name: /Tiếp theo|Xem kết quả/ }).click()
  }
  await expect(page.getByRole('heading', { name: '100/100 điểm · Đạt' })).toBeVisible()
})
