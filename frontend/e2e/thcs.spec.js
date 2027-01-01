// Grades 6 to 9: the level switch, a lesson with its test, and every lab finished from start to score.
import { expect, test } from '@playwright/test'
import {
  CARE_LABS, CLAMP_MISSION, DISHES, DRIVE_MISSIONS, ENERGY_MISSIONS, HOME_DEVICES, MEAL_MISSIONS, METER_MISSIONS, METER_RANGES,
  SOCKET_DEVICES, SOCKET_MISSION, WATER_MISSIONS,
} from '../src/simulations/thcsLabs.js'

/* global process */
// Hidden on the site for now: VITE_SHOW_THCS=true npx playwright test
test.skip(process.env.VITE_SHOW_THCS !== 'true', 'grades 6 to 9 are hidden')

// One account for the file: the server lets one address register only so many
const username = `t${Date.now().toString(36)}`
test.beforeAll(async ({ request }) => {
  // A student who names a class also names the school, once the server has any
  const [school] = await (await request.get('http://127.0.0.1:8765/api/auth/schools')).json()
  const created = await request.post('http://127.0.0.1:8765/api/auth/register', {
    data: { username, email: `${username}@example.com`, full_name: 'Học sinh lớp 7', password: 'MatKhau#2026', role: 'student', student_class: '7A1', school_id: school?.id },
  })
  expect(created.ok(), await created.text()).toBe(true)
})
test.beforeEach(async ({ page }) => {
  await page.goto('/login')
  await page.fill('#username', username)
  await page.fill('#password', 'MatKhau#2026')
  await page.click('button[type="submit"]')
  await expect(page).not.toHaveURL(/\/login/)
})

const press = (page, name) => page.getByRole('button', { name, exact: true }).click()
const pick = (page, group, name) => page.getByRole('group', { name: group, exact: true }).getByRole('button', { name, exact: true }).click()
/** Answers the question of the mission and goes on. */
const answer = async (page, { ask }) => {
  if (ask) await pick(page, ask.text, ask.options[ask.answer])
  await page.getByRole('button', { name: /^(Tiếp theo|Xem kết quả)$/ }).click()
}
const score = (page, points) => expect(page.getByRole('heading', { name: `${points}/100 điểm · Đạt` })).toBeVisible()

test('a grade 7 student starts in grade 7, moves between levels and passes a quick test', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/thcs/)
  await expect(page.getByText('Chương I. Trồng trọt')).toBeVisible()
  const level = page.getByRole('banner')
  await level.getByRole('link', { name: 'THPT, lớp 10 đến 12' }).click()
  await expect(page.getByRole('button', { name: 'Khối 10' })).toBeVisible()
  await level.getByRole('link', { name: 'THCS, lớp 6 đến 9' }).click()
  await expect(page).toHaveURL(/\/thcs/)
  await page.getByText('Bài 1. Giới thiệu về trồng trọt').first().click()
  await expect(page.getByRole('heading', { name: 'Bài giảng chuyên sâu' })).toBeVisible()
  await page.goto('/lessons/70101/quiz')
  await expect(page.locator('.nova-quiz-card button').first()).toBeVisible()
  await page.goto('/progress')
  await expect(page.getByText('0/16', { exact: true })).toBeVisible()
})

test('the THCS home opens a book, a module of grade 9 and a term test', async ({ page }) => {
  await page.goto('/thcs')
  const books = page.getByRole('group', { name: 'Chọn sách' })
  await books.getByRole('button').nth(3).click()
  await page.getByRole('button', { name: 'Chế biến thực phẩm' }).click()
  await expect(page.getByRole('link', { name: /^Bài 7\./ }).first()).toBeVisible()
  await expect(page.getByText('Trồng cây ăn quả có múi')).toHaveCount(0)
  await books.getByRole('button').nth(2).click()
  await page.getByRole('link', { name: /Đề giữa kì, cuối kì/ }).click()
  await page.getByRole('button', { name: 'Lớp 8' }).click()
  await page.getByRole('button', { name: 'Làm bài' }).click()
  await expect(page.locator('main')).toContainText(/Tự luận/i)
})

test('chapter test and practice of grade 8 have no graduation exam', async ({ page }) => {
  await page.goto('/courses/801/chapter-tests')
  await expect(page.locator('main')).toContainText('Bản vẽ')
  await page.goto('/practice-bank')
  await page.getByRole('button', { name: 'Khối 8' }).click()
  await expect(page.locator('main')).not.toContainText('tốt nghiệp')
})

test('meal lab', async ({ page }) => {
  await page.goto('/vr-lab/bua-an')
  const dish = (id) => page.getByRole('group', { name: 'Món ăn' }).getByRole('button', { name: new RegExp(`^${DISHES.find((item) => item.id === id).name}`) }).click()
  await dish('soda')
  await press(page, 'Dọn bữa')
  await expect(page.getByText(/Nước ngọt/).last()).toBeVisible()
  await dish('soda')
  for (const [mission, tray] of [[0, ['rice', 'fish', 'spinach']], [1, ['porridge', 'tofu', 'pumpkin']], [2, ['rice', 'tofu', 'spinach']]]) {
    for (const id of tray) await dish(id)
    await press(page, 'Dọn bữa')
    await answer(page, MEAL_MISSIONS[mission])
  }
  await score(page, 95)
})

test('home energy lab', async ({ page }) => {
  await page.goto('/vr-lab/tien-dien')
  const set = (id, value) => page.getByLabel(HOME_DEVICES.find((item) => item.id === id).name, { exact: true }).selectOption(String(value))
  for (const [mission, picks] of [[ENERGY_MISSIONS[0], { air: 1, heater: 1 }], [ENERGY_MISSIONS[1], { lamp: 1, air: 2, heater: 1, tv: 1 }]]) {
    for (const [id, value] of Object.entries(picks)) await set(id, value)
    await press(page, 'Kiểm tra')
    await answer(page, mission)
  }
  for (const id of ['cooker', 'microwave', 'fan', 'tv']) { const [, name, watts] = SOCKET_DEVICES.find((item) => item[0] === id); await press(page, `${name} · ${watts} W`) }
  await press(page, 'Bật tất cả')
  await answer(page, SOCKET_MISSION)
  await score(page, 100)
})

for (const [kind, path] of [['garden', 'vuon-rau'], ['chicks', 'um-ga'], ['pond', 'ao-ca']]) {
  test(`care lab: ${kind}`, async ({ page }) => {
    await page.goto(`/vr-lab/${path}`)
    const lab = CARE_LABS[kind]
    for (const [index, day] of lab.days.entries()) {
      await press(page, lab.actions.find(([id]) => id === day.act)[1])
      await answer(page, index + 1 === lab.days.length ? lab : {})
    }
    await score(page, 100)
  })
}

test('drives lab', async ({ page }) => {
  await page.goto('/vr-lab/truyen-dong')
  await pick(page, 'Líp (bánh ra)', '16 răng')
  await press(page, 'Cho chạy')
  await answer(page, DRIVE_MISSIONS[0])
  await pick(page, 'Bánh vào (dẫn)', '80 mm')
  await pick(page, 'Bánh ra (bị dẫn)', '240 mm')
  await press(page, 'Cho chạy')
  await answer(page, DRIVE_MISSIONS[1])
  await pick(page, 'Bánh vào (dẫn)', '40 răng')
  await pick(page, 'Bánh ra (bị dẫn)', '20 răng')
  await pick(page, 'Bánh trung gian', 'Lắp thêm một bánh')
  await press(page, 'Cho chạy')
  await answer(page, DRIVE_MISSIONS[2])
  await score(page, 100)
})

test('watering lab', async ({ page }) => {
  await page.goto('/vr-lab/tuoi-cay')
  for (const [mission, threshold] of [[WATER_MISSIONS[0], 60], [WATER_MISSIONS[1], 25]]) {
    await pick(page, 'Nối máy bơm vào chân', 'NO (thường mở)')
    await page.getByRole('slider').fill(String(threshold))
    await press(page, 'Chạy thử 48 giờ')
    await answer(page, mission)
  }
  await score(page, 100)
})

test('meter lab', async ({ page }) => {
  await page.goto('/vr-lab/do-dien')
  for (const mission of METER_MISSIONS) {
    if (mission.power) await press(page, 'Ngắt điện')
    await pick(page, 'Xoay núm về', METER_RANGES.find((range) => range.id === mission.best).label)
    await press(page, 'Chạm hai que đo')
    await answer(page, mission)
  }
  await pick(page, 'Kẹp vào', 'Một dây pha')
  await answer(page, CLAMP_MISSION)
  await score(page, 100)
})

test('a lab shared with grade 10 counts for the grade 8 lesson and names no figure of the other book', async ({ page }) => {
  for (const [path, lesson] of [['hop-chieu?bai=80102', 'Bài 2. Hình chiếu vuông góc'], ['mat-bang?bai=80105', 'Bài 5. Bản vẽ nhà'], ['vat-lieu?bai=80201', 'Bài 6. Vật liệu cơ khí']]) {
    await page.goto(`/vr-lab/${path}`)
    await expect(page.locator('main')).toContainText(new RegExp(lesson, 'i'))
    await expect(page.locator('main')).not.toContainText(/Hình \d+\.\d+/)
  }
})
