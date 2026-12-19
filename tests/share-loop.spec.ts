import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

test('a melody link opens an editable copy with the same notes, tempo and instrument', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/#loop')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const instrument = page.getByRole('combobox', { name: 'Instrument' })
  const tempo = page.getByRole('slider', { name: 'Tempo' })
  const song = page.getByRole('combobox', { name: 'Melody' })
  const notes = () =>
    page
      .locator('.loop-row button[aria-pressed=true]')
      .evaluateAll((list) => list.map((el) => el.getAttribute('aria-label')))
  const saved = () =>
    page.evaluate(() =>
      Object.fromEntries(Object.entries(localStorage).filter(([key]) => key.startsWith('trace.loop'))),
    )
  const copy = async () => {
    await button('Copy melody link').click()
    await expect(button('Link copied')).toBeVisible()
    return page.evaluate(() => navigator.clipboard.readText())
  }
  await instrument.selectOption('Marimba')
  await tempo.press('End')
  await button('A, step 8').click()
  await button('D, step 1').click()
  const original = await notes()
  const link = await copy()
  expect(link).toMatch(/\/#loop\/marimba-160-[0-9a-v]{8}$/)
  await button('Clear').click()
  await expect(button('Copy melody link')).toBeVisible()
  await song.selectOption({ label: 'Tide' })
  const before = await saved()
  await page.keyboard.press('Escape')
  await page.goto(link)
  await expect(song.locator('option:checked')).toHaveText('Shared loop')
  await expect(button('Play loop')).toBeEnabled()
  await expect(tempo).toHaveValue('160')
  await expect(instrument).toHaveValue('Marimba')
  expect(await notes()).toEqual(original)
  await expect(page.getByText('In this session only')).toBeVisible()
  expect(await page.getByRole('dialog').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  await button('A, step 8').click()
  await tempo.press('Home')
  expect(await copy()).not.toBe(link)
  await button('Reset').click()
  expect(await copy()).toBe(link)
  await button('Undo').click()
  await expect(tempo).toHaveValue('60')
  expect(await saved()).toEqual(before)
  await song.selectOption({ label: 'Fireflies' })
  await expect(button('Play loop')).toBeDisabled()
  await song.selectOption({ label: 'Shared loop' })
  await expect(tempo).toHaveValue('60')
  await expect(button('A, step 8')).toHaveAttribute('aria-pressed', 'false')
})

test('invalid melody links open the local studio without changing the draft', async ({ page }) => {
  await page.goto('/#loop')
  const tempo = page.getByRole('slider', { name: 'Tempo' })
  await tempo.press('ArrowRight')
  for (const payload of ['harp-161-k212k820', 'harp-60-k212k82w', 'unknown-90-k212k820']) {
    await page.keyboard.press('Escape')
    await page.goto('/#loop/' + payload)
    await expect(page.getByText(/melody link is invalid/)).toBeVisible()
    await expect(tempo).toHaveValue('97')
    await expect(page.getByRole('combobox', { name: 'Melody' }).locator('option')).toHaveCount(4)
  }
})

test('a shared loop can be copied manually without browser storage or clipboard access', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Storage unavailable')
      },
    })
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
  })
  await page.goto('/#loop/harp-60-v0000000')
  const panel = page.getByRole('dialog')
  await expect(panel.locator('.loop-row button[aria-pressed=true]')).toHaveCount(5)
  await panel.getByRole('button', { name: 'Copy melody link' }).click()
  await expect(panel.locator('.activity-url')).toHaveText(
    new URL('/#loop/harp-60-v0000000', page.url()).href,
  )
  expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  await panel.getByRole('button', { name: 'A, step 1' }).click()
  await expect(panel.locator('.activity-url')).toHaveCount(0)
})
