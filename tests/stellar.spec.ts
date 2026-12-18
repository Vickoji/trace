import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readSky } from '../src/sky/constellation'

test('play the third project and bring the stars into Starfall in the chosen order', async ({
  page,
  context,
}) => {
  await page.goto('/#projects')
  const count = page.locator('.gallery-buttons span')
  const next = page.getByRole('button', { name: 'Next project' })
  await next.click()
  await expect(count).toHaveText('2 / 3')
  await next.press('ArrowRight')
  await expect(count).toHaveText('3 / 3')
  await expect(next).toHaveAttribute('aria-disabled', 'true')
  const cover = page.getByRole('button', { name: 'Starfall View project' })
  await cover.click()
  const dialog = page.getByRole('dialog', { name: 'Starfall' })
  await expect(dialog.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/Vickoji/trace/tree/main/src/sky',
  )
  await expect(dialog.getByRole('link', { name: 'Live demo' })).toHaveAttribute('href', './sky/')
  for (const id of [3, 8, 1, 8, 5]) {
    await dialog.getByRole('button', { name: 'Star ' + id }).press('Space')
  }
  await expect(dialog.getByRole('status')).toHaveText('3 / 9 stars')
  const loaded = context.waitForEvent('page')
  await dialog.getByRole('link', { name: 'Open my sky' }).click()
  const editor = await loaded
  await expect(editor.getByRole('status')).toHaveText('3 / 36 stars')
  expect(readSky(new URL(editor.url()).hash)?.points).toEqual([
    { x: 0.79, y: 0.14 },
    { x: 0.21, y: 0.16 },
    { x: 0.57, y: 0.53 },
  ])
  await expect(editor.getByRole('button', { name: 'Play melody' })).toBeEnabled()
  await editor.close()
  await page.keyboard.press('Escape')
  await expect(cover).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(count).toHaveText('2 / 3')
})

test.describe('mini constellation on a phone', () => {
  test.use({ hasTouch: true, reducedMotion: 'reduce', viewport: { width: 320, height: 568 } })
  test('all nine stars are reachable and the preview is accessible', async ({ page }) => {
    await page.goto('/#projects')
    await page.getByRole('button', { name: 'Starfall View project' }).tap()
    const panel = page.getByRole('dialog', { name: 'Starfall' })
    const clear = panel.getByRole('button', { name: 'Clear' })
    await expect(clear).toBeDisabled()
    for (let i = 1; i <= 9; i++) await panel.getByRole('button', { name: 'Star ' + i }).tap()
    await expect(panel.getByRole('status')).toHaveText('9 / 9 stars')
    expect(await panel.evaluate((el) => el.scrollWidth)).toBe(
      await panel.evaluate((el) => el.clientWidth),
    )
    const results = await new AxeBuilder({ page })
      .include('dialog')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(
      results.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
    ).toEqual([])
    await clear.tap()
    await expect(panel.getByRole('status')).toHaveText('0 / 9 stars')
    await expect(panel.getByText('Open my sky')).not.toHaveAttribute('href')
  })
})
