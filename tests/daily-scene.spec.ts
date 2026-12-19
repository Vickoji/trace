import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.use({
  reducedMotion: 'reduce',
  timezoneId: 'America/Los_Angeles',
  viewport: { width: 320, height: 568 },
})

test('the daily scene resumes a swap, rewards the minimum and restarts on the same tiles', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.clock.setFixedTime(new Date('2026-05-11T05:00:00Z'))
  await page.goto('/#daily')
  const panel = page.getByRole('dialog', { name: 'Scene puzzle' })
  const button = (name: string) => panel.getByRole('button', { name, exact: true })
  const daily = panel.locator('.daily-strip')
  const tiles = panel.locator('.puzzle-picture button')
  const order = () => tiles.evaluateAll((list) => list.map((el) => el.getAttribute('aria-label')))
  await expect(button('Daily')).toHaveAttribute('aria-pressed', 'true')
  await expect(daily).toContainText('May 10')
  await expect(tiles).toHaveCount(9)
  const initial = await order()
  await tiles.first().press('Enter')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Space')
  await expect(panel.locator('.puzzle-footer')).toContainText('1 swap')
  const progress = await order()
  expect(progress).not.toEqual(initial)
  await page.keyboard.press('Escape')
  await page.goto('/#puzzle')
  await expect(button('Railway')).toHaveAttribute('aria-pressed', 'true')
  await button('Copy link').click()
  await expect(button('Link copied')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/#puzzle$/)
  await button('Daily').click()
  expect(await order()).toEqual(progress)
  await button('Copy link').click()
  await expect(button('Link copied')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/#daily$/)
  await button('Restart').click()
  expect(await order()).toEqual(initial)
  let moves = 0
  for (let i = 1; i <= 8 && (await tiles.count()); i++) {
    const target = panel.getByRole('button', { name: new RegExp('tile ' + i + '$') })
    if ((await target.getAttribute('aria-label'))?.startsWith('Position ' + i + ',')) continue
    await target.click()
    await tiles.nth(i - 1).click()
    moves++
  }
  await expect(panel.getByRole('status')).toContainText('Perfect solve!')
  await expect(daily).toContainText('Par ' + moves)
  await expect(daily).toContainText('Best ' + moves)
  await expect(button('Restart')).toBeFocused()
  expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  await button('Restart').click()
  await page.keyboard.press('Escape')
  await page.goto('/#daily')
  await expect(daily).toContainText('Best ' + moves)
  expect(await order()).toEqual(initial)
  await page.clock.setFixedTime(new Date('2026-05-11T08:00:00Z'))
  await button('Meadow').click()
  await button('Daily').click()
  await expect(daily).toContainText('May 11')
  await expect(daily).not.toContainText('Best')
  expect(await order()).not.toEqual(initial)
})

test('the daily challenge is playable with storage blocked', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Storage blocked')
      },
    }),
  )
  await page.goto('/#daily')
  const tiles = page.locator('.puzzle-picture button')
  await tiles.first().click()
  await tiles.nth(1).click()
  await expect(page.locator('.puzzle-footer')).toContainText('1 swap')
  await expect(page.locator('.daily-unsaved')).toBeVisible()
  await page.getByRole('button', { name: 'Restart' }).click()
  await expect(page.locator('.puzzle-footer')).toContainText('0 swaps')
  const report = await new AxeBuilder({ page })
    .include('dialog')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(report.violations.map(({ id }) => id)).toEqual([])
})
