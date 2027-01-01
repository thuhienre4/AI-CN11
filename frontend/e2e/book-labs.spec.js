// The labs that follow the books of grades 6 to 9: each is played from start to score, in the order the book gives.
import { expect, test } from '@playwright/test'
import { BOOK_LABS, CLOTHES, COST_ITEMS, COST_TOTAL, FISH_PLAN, TERMINAL_NAMES, breakerNeed, BREAKERS, judgeStep, stepChoices } from '../src/simulations/thcsBookLabs.js'

/* global process */
// Hidden on the site for now: VITE_SHOW_THCS=true npx playwright test
test.skip(process.env.VITE_SHOW_THCS !== 'true', 'grades 6 to 9 are hidden')

const username = `b${Date.now().toString(36)}`
test.beforeAll(async ({ request }) => {
  const [school] = await (await request.get('http://127.0.0.1:8765/api/auth/schools')).json()
  const created = await request.post('http://127.0.0.1:8765/api/auth/register', {
    data: { username, email: `${username}@example.com`, full_name: 'Học sinh lớp 8', password: 'MatKhau#2026', role: 'student', student_class: '8A1', school_id: school?.id },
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
const PLANS = { viet: { fish: 'gold', tank: 'medium', filter: 'hang', food: 'yes', care: 'yes' }, small: { fish: 'guppy', tank: 'small', filter: 'mini', food: 'yes', care: 'yes' } }

const play = {
  async steps(page, mission) {
    for (const [index, [id, text]] of mission.steps.entries()) {
      if (!index) {
        // One wrong press first: it gives a hint and leaves the work as it was
        const wrong = stepChoices(mission).find(([other]) => other !== id)
        await press(page, wrong[1])
        await expect(page.getByText(judgeStep(mission, [], wrong[0]).text)).toBeVisible()
      }
      await press(page, text)
    }
  },
  pick: (page, mission) => press(page, mission.options.find(([id]) => id === mission.best)[1]),
  async set(page, mission) {
    for (const id of mission.need) await press(page, mission.items.find(([item]) => item === id)[1])
    await press(page, 'Kiểm tra')
  },
  async label(page, { want }) {
    for (const [key, group] of [['wash', 'Giặt'], ['drying', 'Làm khô'], ['iron', 'Là']]) await pick(page, group, CLOTHES[key].find(([id]) => id === want[key])[1])
    await press(page, 'Kiểm tra')
  },
  async plan(page, mission) {
    for (const [key, id] of Object.entries(PLANS[mission.id])) {
      const { label, options } = FISH_PLAN[key]
      await page.getByRole('group', { name: label, exact: true }).getByRole('button', { name: options.find(([option]) => option === id)[1] }).click()
    }
    await press(page, 'Kiểm tra')
  },
  async read(page, mission) {
    for (const [, label, options, answer] of mission.fields) await pick(page, label, options[answer])
    await press(page, 'Kiểm tra')
  },
  async caliper(page) {
    await page.getByLabel('Chiều rộng (mm)').fill('23,4')
    await press(page, 'Kiểm tra')
  },
  async file(page) {
    await press(page, 'Dũa thô 10 nhát (−1,6 mm)')
    await press(page, 'Dũa thô 10 nhát (−1,6 mm)')
    await press(page, 'Đo bằng thước cặp')
    await expect(page.getByRole('img', { name: 'Chi tiết dài 50,2 mm' })).toBeVisible()
    await press(page, 'Nộp chi tiết')
  },
  async wires(page, mission) {
    for (const [a, b] of mission.sample) for (const id of [a, b]) await press(page, TERMINAL_NAMES[id])
    await press(page, 'Đóng điện thử')
  },
  async breaker(page, { watts }) {
    await pick(page, 'Aptomat', `${BREAKERS.find((size) => size >= breakerNeed(watts))} A`)
    await press(page, 'Kiểm tra')
  },
  async cost(page, mission) {
    if (mission.part === 'total') await page.getByLabel('Tổng chi phí (đồng)').last().fill(COST_TOTAL.toLocaleString('vi-VN'))
    else for (const id of mission.items) { const { name, count } = COST_ITEMS.find((item) => item.id === id); await page.getByLabel(name, { exact: true }).fill(String(count)) }
    await press(page, 'Kiểm tra')
  },
}

for (const [id, { title, missions }] of Object.entries(BOOK_LABS)) {
  test(`book lab: ${id}`, async ({ page }) => {
    // React and the browser report a broken picture only on the console
    const faults = []
    page.on('pageerror', (error) => faults.push(error.message))
    page.on('console', (message) => { if (message.type() === 'error' && /<(path|svg|g|circle|rect)>|React/.test(message.text())) faults.push(message.text()) })
    await page.goto(`/vr-lab/${id}`)
    await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible()
    for (const mission of missions) {
      // Where the picture is a 3D scene it has to appear, not stay on the waiting text
      if (['steps', 'pick', 'set', 'plan', 'file', 'breaker'].includes(mission.kind)) { await expect(page.locator('main canvas')).toBeVisible(); await expect(page.getByText('Đang dựng hình…')).toHaveCount(0, { timeout: 20_000 }) }
      await play[mission.kind](page, mission)
      await pick(page, mission.ask.text, mission.ask.options[mission.ask.answer])
      await page.getByRole('button', { name: /^(Tiếp theo|Xem kết quả)$/ }).click()
    }
    await expect(page.getByRole('heading', { name: /^\d+\/100 điểm · Đạt$/ })).toBeVisible()
    expect(faults).toEqual([])
  })
}
