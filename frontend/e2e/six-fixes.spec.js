// What a visitor on a try-it account should find: pictures in the lesson, honest daily tasks, an AI that remembers,
// a button that says what it waits for, and a sample class with something to report.
import { expect, test } from '@playwright/test'

const demo = async (page, role) => {
  await page.goto('/')
  await page.getByRole('button', { name: `Dùng thử với vai trò ${role}, không cần đăng kí` }).first().click()
  await expect(page.getByText('Tài khoản dùng thử')).toBeVisible()
}

test('a lesson shows its figure, and only finishing it or opening a lab ticks the daily tasks', async ({ page }) => {
  await demo(page, 'học sinh')
  const task = (name) => page.locator('aside li').filter({ hasText: name })
  await page.goto('/lessons/100202')
  await expect(page.getByRole('heading', { name: 'Hộp chiếu 3D' })).toBeVisible()
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.getByRole('img', { name: 'Ba hình chiếu của giá đỡ' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Sơ đồ bài học' })).toBeVisible()
  await page.goto('/')
  await expect(page.getByText('Nhiệm vụ hôm nay · 0/3')).toBeVisible()

  await page.goto('/vr-lab/xep-khoi')
  await expect(page.getByRole('heading', { name: 'Xếp khối trục đo' })).toBeVisible()
  await page.waitForTimeout(1000)
  await page.goto('/')
  await expect(page.getByText('Nhiệm vụ hôm nay · 1/3')).toBeVisible()
  await expect(task('Học xong một bài')).toBeVisible()

  await page.goto('/lessons/100202')
  await page.getByRole('button', { name: 'Đánh dấu hoàn thành' }).click()
  await page.waitForTimeout(1000)
  await page.goto('/')
  await expect(page.getByText('Nhiệm vụ hôm nay · 2/3')).toBeVisible()
})

test('the AI workspace says what is missing and keeps the conversation', async ({ page }) => {
  await demo(page, 'học sinh')
  const sent = []
  await page.route('**/api/ai-workspace/generate', async (route) => {
    sent.push(route.request().postDataJSON())
    await route.fulfill({ json: { answer: `Gợi ý ${sent.length}`, is_draft: false, safety_referral: false, privacy_redacted: false, message_id: sent.length, help_level: 'hint', disclosure: {}, context: { lesson_id: 100101, title: 'Bài 1', has_content: true } } })
  })
  await page.goto('/ai-workspace')
  await page.getByLabel('Câu hỏi hoặc bài làm của em').fill('Công nghệ là gì?')
  await expect(page.getByText('Còn thiếu: chọn bài học ở trên.')).toBeVisible()
  await page.getByRole('button', { name: 'Nhờ AI hướng dẫn' }).click()
  expect(sent).toHaveLength(0)
  await page.getByRole('checkbox', { name: 'Bài 1. Công nghệ và đời sống' }).check()
  await page.getByRole('button', { name: 'Nhờ AI hướng dẫn' }).click()
  await expect(page.getByText('Gợi ý 1', { exact: true })).toBeVisible()
  await page.getByLabel('Hỏi tiếp hoặc trả lời AI').fill('Em nghĩ là máy móc ạ')
  await page.getByRole('button', { name: 'Gửi' }).click()
  await expect(page.getByText('Gợi ý 2', { exact: true })).toBeVisible()
  await expect(page.getByText('Gợi ý 1', { exact: true })).toBeVisible()
  expect(sent[1].session_id).toBe(sent[0].session_id)
  await page.getByRole('button', { name: 'Cuộc mới' }).click()
  await expect(page.getByText('Gợi ý 1', { exact: true })).toHaveCount(0)
})

test('the sample class of a try-it teacher has results to look at', async ({ page }) => {
  await demo(page, 'giáo viên')
  await page.goto('/classroom')
  const report = page.locator('section', { has: page.getByRole('heading', { name: 'Báo cáo kết quả của lớp' }) })
  await expect(report.getByText(/% sai/).first()).toBeVisible()
  await expect(report.getByText(/hay chọn nhầm/).first()).toBeVisible()
  await expect(report.getByText(/Em hay nhầm hình chiếu cạnh/)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Học sinh cần chú ý' })).toBeVisible()
})
