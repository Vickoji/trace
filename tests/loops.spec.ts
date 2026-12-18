import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

test('Loop studio keeps edits and undo history separate for each melody', async ({ page }) => {
  await page.goto('/#loop')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const song = page.getByRole('combobox', { name: 'Melody' })
  const voice = page.getByRole('combobox', { name: 'Instrument' })
  const tempo = page.getByRole('slider', { name: 'Tempo' })
  const note = button('C, step 1')
  const undo = button('Undo')

  await note.click()
  await voice.selectOption('Marimba')
  await tempo.press('End')
  await expect(tempo).toHaveValue('160')
  await undo.click()
  await expect(tempo).toHaveValue('96')
  await expect(voice).toHaveValue('Marimba')
  await undo.click()
  await expect(voice).toHaveValue('Harp')
  await expect(note).toHaveAttribute('aria-pressed', 'false')
  await undo.click()
  await expect(note).toHaveAttribute('aria-pressed', 'true')
  await expect(undo).toBeDisabled()

  await button('Play loop').click()
  await button('Clear').click()
  await expect(button('Play loop')).toBeDisabled()
  await expect(button('Save WAV')).toBeDisabled()
  await button('Remix').click()
  await expect(voice).toHaveValue('Chimes')
  await expect(tempo).toHaveValue('78')
  await expect(undo).toBeDisabled()
  await voice.selectOption('Marimba')
  await tempo.press('ArrowRight')
  await note.click()
  await button('Reset').click()
  await expect(voice).toHaveValue('Chimes')
  await expect(tempo).toHaveValue('78')
  await expect(note).toHaveAttribute('aria-pressed', 'true')
  await song.selectOption({ label: 'Fireflies' })
  await expect(button('Play loop')).toBeDisabled()
  await song.selectOption({ label: 'Moonrise' })
  await undo.click()
  await expect(page.getByText('Saved on this device')).toBeVisible()

  await page.goto('about:blank')
  await page.goto('/#loop')
  await expect(song.locator('option:checked')).toHaveText('Moonrise')
  await expect(voice).toHaveValue('Marimba')
  await expect(tempo).toHaveValue('79')
  await expect(note).toHaveAttribute('aria-pressed', 'false')
  await song.selectOption({ label: 'Fireflies' })
  await expect(button('Play loop')).toBeDisabled()
  await button('Reset').click()
  await expect(button('Play loop')).toBeEnabled()
})

test('a tempo drag is a single undo step', async ({ page }) => {
  await page.goto('/#loop')
  const tempo = page.getByRole('slider', { name: 'Tempo' })
  const undo = page.getByRole('button', { name: 'Undo', exact: true })
  await tempo.scrollIntoViewIfNeeded()
  const { x, y, width, height } = (await tempo.boundingBox())!
  await page.mouse.move(x + width * 0.36, y + height / 2)
  await page.mouse.down()
  await page.mouse.move(x + width * 0.9, y + height / 2, { steps: 10 })
  await page.mouse.up()
  expect(Number(await tempo.inputValue())).toBeGreaterThan(140)
  await undo.click()
  await expect(tempo).toHaveValue('96')
  await expect(undo).toBeDisabled()
})

test('landscape keyboard navigation keeps each focused note clear of the sticky heading', async ({
  page,
}) => {
  await page.setViewportSize({ width: 640, height: 320 })
  await page.goto('/#loop')
  const cell = (note: string) => page.getByRole('button', { name: note + ', step 1' })
  await cell('A').focus()
  for (const note of ['C', 'D', 'E', 'G', 'A']) {
    await page.keyboard.press('ArrowUp')
    await expect(cell(note)).toBeFocused()
    const inView = await cell(note).evaluate((el) => {
      const rect = el.getBoundingClientRect()
      const panel = el.closest('.panel')!
      return (
        rect.top >= panel.querySelector('.panel-head')!.getBoundingClientRect().bottom &&
        rect.bottom <= panel.getBoundingClientRect().bottom
      )
    })
    expect(inView).toBe(true)
  }
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Space')
  await expect(page.getByRole('button', { name: 'A, step 8' })).toHaveAttribute('aria-pressed', 'true')
})
