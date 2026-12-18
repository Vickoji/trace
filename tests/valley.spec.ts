import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.use({ reducedMotion: 'reduce', hasTouch: true })

test('open the valley on a small phone, navigate and discover two activities', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/#map')
  const map = page.getByRole('navigation', { name: 'Valley route' })
  const links = map.getByRole('link')
  await expect(links).toHaveText(['About', 'Skills', 'Projects', 'Lab', 'Journey', 'Play', 'Contact'])
  for (const stop of await links.all()) {
    const title = await stop.innerText()
    await expect(stop).toHaveAttribute('href', '#' + title.toLowerCase())
    await expect(stop).toBeInViewport({ ratio: 1 })
  }
  const explore = page.getByRole('button', { name: 'Surprise me' })
  await expect(explore).toBeInViewport({ ratio: 1 })
  const audit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
  await map.getByText('Skills').click()
  await expect(page).toHaveURL(/#skills$/)
  await expect(page.getByRole('heading', { name: 'Project toolkit.' })).toBeInViewport()
  const titles = new Set<string>()
  for (let i = 0; i < 2; i++) {
    await page.keyboard.press('Control+k')
    await page.getByRole('button', { name: 'Map', exact: true }).click()
    await explore.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toHaveAccessibleName(
      /Trail finder|Loop studio|Ticket press|Mountain press|Memory pairs|Scene puzzle|Palette studio|postcard/i,
    )
    titles.add(await dialog.getByRole('heading').first().innerText())
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  }
  expect(titles.size).toBe(2)
})

test('sample actual colors by keyboard and touch, compare swatches and save CSS', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => localStorage.setItem('trace.scene', 'night'))
  await page.goto('/#palette')
  const panel = page.getByRole('dialog', { name: 'Palette studio' })
  const swatch = panel.getByRole('button', { name: /Swatch 1,/ })
  const code = swatch.locator('code')
  await expect(code).toHaveText(/^#[0-9A-F]{6}$/)
  const initial = await code.textContent()
  await swatch.press('ArrowRight')
  await expect(code).not.toHaveText(initial!)
  await panel.getByRole('button', { name: 'Reset palette' }).click()
  await expect(code).toHaveText(initial!)
  const canvas = panel.locator('canvas')
  await canvas.tap({ position: { x: 44, y: 38 } })
  const chosen = await code.textContent()
  expect(chosen).not.toBe(initial)
  await panel.getByRole('button', { name: 'Copy ' + chosen }).click()
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(chosen)
  await panel.getByLabel('Second swatch').selectOption('0')
  await expect(panel.locator('output')).toContainText('1.00:1 · Fail')
  await panel.getByRole('button', { name: 'Coast' }).click()
  await expect(code).not.toHaveText(chosen!)
  await panel.getByRole('button', { name: 'Meadow' }).click()
  await expect(code).toHaveText(chosen!)
  const download = page.waitForEvent('download')
  await panel.getByRole('button', { name: 'Save CSS' }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('meadow-palette.css')
  const css = await readFile(await file.path(), 'utf8')
  expect(css).toContain('--meadow-1: ' + chosen + ';')
  expect(css.match(/--meadow-/g)).toHaveLength(5)
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
  await panel.getByRole('button', { name: 'Copy link' }).click()
  await expect(panel.getByRole('button', { name: 'Link copied' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/#palette$/)
  await page.keyboard.press('Escape')
  await expect(page.locator('.palette-open')).toBeFocused()
})

test('shared activities return to the correct controls and chapters', async ({ page }) => {
  for (const [id, title, section] of [
    ['print', 'Mountain press', 'lab'],
    ['trail', 'Trail finder', 'lab'],
    ['loop', 'Loop studio', 'lab'],
    ['pairs', 'Memory pairs', 'play'],
    ['puzzle', 'Scene puzzle', 'play'],
    ['notes', 'Field notes', 'about'],
    ['postcard', 'postcard', 'contact'],
  ]) {
    await page.goto('/#' + id)
    const panel = page.getByRole('dialog')
    await expect(panel).toHaveAccessibleName(new RegExp(title, 'i'))
    await expect(page).toHaveURL(new RegExp('#' + section + '$'))
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-activity="' + id + '"]')).toBeFocused()
  }
})
