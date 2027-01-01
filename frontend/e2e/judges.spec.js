// The jury's way in: the English page, the lasting accounts, and a lab that leads back to the lesson it was opened from.
/* global process */
import { expect, test } from '@playwright/test'
import { E2E_JUDGE_PASSWORD } from '../playwright.config.js'

const shot = (page, name, fullPage = false) => (process.env.E2E_SHOTS ? page.screenshot({ path: `${process.env.E2E_SHOTS}/${name}.png`, fullPage }) : null)

test('a judge signs in on the English page and walks the four stops', async ({ page }) => {
  await page.goto('/judges')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await shot(page, 'judges', true)
  await page.getByLabel('Password', { exact: true }).fill('sai-mat-khau-roi')
  await page.getByRole('button', { name: 'Start the tour' }).click()
  await expect(page.getByRole('alert')).toContainText('not accepted')
  await page.getByLabel('Password', { exact: true }).fill(E2E_JUDGE_PASSWORD)
  await page.getByRole('button', { name: 'Start the tour' }).click()

  await expect(page).toHaveURL(/den-cau-thang/)
  await expect(page.getByText('Judge account')).toBeVisible()
  for (const name of ['Găng tay cách điện', 'Giày cách điện', 'Tháo nhẫn, đồng hồ kim loại']) await page.getByLabel(name).check()
  await page.getByRole('button', { name: 'Đã mặc xong' }).click()
  await page.getByRole('button', { name: 'Gạt aptomat xuống OFF' }).click()
  await page.getByRole('button', { name: 'Chạm bút thử điện vào cực ra của aptomat' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'An toàn để đấu dây' })).toBeVisible()
  await shot(page, 'judge-lamp')

  await page.getByRole('link', { name: '5-minute tour' }).click()
  await page.getByRole('button', { name: 'Open step 2' }).click()
  await expect(page.getByLabel('Câu hỏi cho AI')).toHaveValue(/Which stroke/)
  await expect(page.getByText('/100 lượt hôm nay')).toBeVisible()
  await shot(page, 'judge-ai')

  await page.getByRole('link', { name: '5-minute tour' }).click()
  await page.getByRole('button', { name: 'Open step 3' }).click()
  await page.getByRole('button', { name: '↓ Đi xuống' }).click()
  await page.getByRole('group', { name: 'Xu páp nạp' }).getByRole('button', { name: 'Mở' }).click()
  await page.getByRole('group', { name: 'Xu páp thải' }).getByRole('button', { name: 'Đóng' }).click()
  await page.getByRole('button', { name: 'Cho chạy' }).click()
  await expect(page.getByText(/hòa khí bị hút vào/)).toBeVisible()
  await shot(page, 'judge-engine')

  // The password box is empty again after a page change: a student judge types it once more to become the teacher
  await page.getByRole('link', { name: '5-minute tour' }).click()
  await page.getByLabel('Password', { exact: true }).fill(E2E_JUDGE_PASSWORD)
  await page.getByRole('button', { name: 'Open step 4' }).click()
  await expect(page).toHaveURL(/classroom/)
  await expect(page.getByText('Lê Gia Huy').first()).toBeVisible()
  await page.waitForTimeout(1500)
  await shot(page, 'judge-teacher', true)
})

test('without a password the tour opens a visitor account', async ({ page }) => {
  await page.goto('/judges')
  await page.getByRole('button', { name: 'Open step 3' }).click()
  await expect(page.getByRole('heading', { name: 'Chạy động cơ 4 kì' })).toBeVisible()
  await expect(page.getByText('Tài khoản dùng thử')).toBeVisible()
})

test('"Về bài học" leads back to the lesson the lab was opened from', async ({ page }) => {
  await page.goto('/judges')
  // a judge, not a visitor: one address may open only six visitor accounts an hour
  await page.getByLabel('Password', { exact: true }).fill(E2E_JUDGE_PASSWORD)
  await page.getByRole('button', { name: 'Open step 1' }).click()
  await expect(page).toHaveURL(/den-cau-thang/)
  for (const lesson of [120303, 120401]) {
    await page.goto(`/lessons/${lesson}`)
    await page.locator('main a[href*="/vr-lab/den-cau-thang"], a[href*="/vr-lab/den-cau-thang"]').first().click()
    await page.getByRole('link', { name: 'Về bài học' }).click()
    await expect(page).toHaveURL(new RegExp(`/lessons/${lesson}$`))
  }
})

test('grades 6 to 9 stay out of sight, old links included', async ({ page }) => {
  test.skip(process.env.VITE_SHOW_THCS === 'true', 'shown in this build')
  await page.goto('/judges')
  // a judge, not a visitor: one address may open only six visitor accounts an hour
  await page.getByLabel('Password', { exact: true }).fill(E2E_JUDGE_PASSWORD)
  await page.getByRole('button', { name: 'Open step 3' }).click()
  await expect(page.getByRole('heading', { name: 'Chạy động cơ 4 kì' })).toBeVisible()
  for (const path of ['/thcs', '/de-thcs', '/lessons/70101', '/courses/801', '/vr-lab/bua-an', '/vr-lab/hop-chieu?bai=80102']) {
    await page.goto(path)
    await expect(page).toHaveURL(/:\d+\/$/)
    await expect(page.getByRole('button', { name: 'Khối 10' })).toBeVisible()
  }
  await expect(page.getByRole('button', { name: 'Khối 7' })).toHaveCount(0)
  await expect(page.locator('body')).not.toContainText(/THCS|Cấp 2/)
  for (const path of ['/vr-lab', '/practice-bank', '/progress', '/guide']) {
    await page.goto(path)
    await page.waitForTimeout(700)
    await expect(page.locator('body')).not.toContainText(/THCS|Khối [6-9]|Trung học cơ sở/)
  }
})
