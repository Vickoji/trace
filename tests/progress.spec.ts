import { test, expect } from '@playwright/test'

test('other tabs retain the latest bookmarks and stamps when saving', async ({ page, context }) => {
  const other = await context.newPage()
  for (const tab of [page, other]) {
    await tab.emulateMedia({ reducedMotion: 'reduce' })
    await tab.goto('/#resources')
    await expect(tab.getByRole('button', { name: 'Saved 0' })).toBeVisible()
  }
  await page.getByRole('button', { name: 'Bookmark React' }).click()
  await page.keyboard.press('Escape')
  await page.locator('.notes-trigger').click()
  await page.keyboard.press('Escape')
  await other.bringToFront()
  await expect(other.getByRole('button', { name: 'Saved 1' })).toBeVisible()
  await expect(other.getByRole('button', { name: 'Bookmark React' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await other.getByRole('button', { name: 'Bookmark Python' }).click()
  await other.keyboard.press('Escape')
  for (const tab of [page, other]) {
    await expect(tab.locator('.intro .log-button')).toContainText('2 stamps')
  }
  await page.bringToFront()
  await page.goto('/#resources')
  await expect(page.getByRole('button', { name: 'Saved 2' })).toBeVisible()
  await page.getByRole('button', { name: 'Bookmark React' }).click()
  await other.goto('/#resources')
  await expect(other.getByRole('button', { name: 'Saved 1' })).toBeVisible()
  await expect(other.getByRole('button', { name: 'Bookmark Python' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(other.getByRole('button', { name: 'Bookmark React' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
})

test('finishing a round keeps a better Starfall record saved during play', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.goto('/sky/')
  await page.clock.pauseAt(new Date('2026-01-01T01:00:00Z'))
  await page.getByRole('button', { name: 'Catch stars' }).click()
  await expect(page.locator('canvas')).toBeFocused()
  await page.evaluate(() => localStorage.setItem('trace.starfall.best', '52'))
  await page.clock.runFor(30500)
  await expect(page.getByRole('status')).toContainText('Best 52')
  expect(await page.evaluate(() => localStorage.getItem('trace.starfall.best'))).toBe('52')
})

test('finishing a round keeps a better Memory pairs record saved during play', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#pairs')
  const cards = page.getByRole('dialog').locator('.pairs-card')
  await expect(cards).toHaveCount(12)
  const scenes = await cards
    .locator('img')
    .evaluateAll((list) => list.map((el) => el.getAttribute('src')))
  await cards.first().click()
  await cards.nth(scenes.findIndex((scene) => scene !== scenes[0])).click()
  await page.evaluate(() => localStorage.setItem('trace.pairs.best', '6'))
  for (const scene of new Set(scenes)) {
    await cards.nth(scenes.indexOf(scene)).click()
    await cards.nth(scenes.lastIndexOf(scene)).click()
  }
  await expect(page.getByRole('dialog').getByRole('status')).toHaveText('All six pairs in 7 moves!')
  await expect(page.getByRole('dialog')).toContainText('Best 6')
  expect(await page.evaluate(() => localStorage.getItem('trace.pairs.best'))).toBe('6')
})
