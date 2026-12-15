import { readFile } from 'node:fs/promises'
import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const errors: string[] = []
test.beforeEach(async ({ page }) => {
  errors.length = 0
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url())
  })
})
test.afterEach(() => expect(errors).toEqual([]))

async function checkChapter(page: Page, name: string) {
  await expect(page).toHaveURL(new RegExp('#' + name + '$'))
  await expect
    .poll(() =>
      page.locator('#' + name).evaluate((element) => Math.abs(element.getBoundingClientRect().top)),
    )
    .toBeLessThan(3)
  await expect(page.locator('html')).not.toHaveClass(/lenis-smooth/)
}

test('intro, sound, chapters, gallery controls, keyboard focus and return', async ({ page }) => {
  await page.goto('/')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Launch paper airplane').click()
  await expect
    .poll(() => button('Launch paper airplane').evaluate((el) => el.getAnimations().length))
    .toBe(1)
  const sound = page.getByRole('button', { name: /^Sound (on|off)$/ })
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  await page.getByText('Scroll to explore').click()
  await checkChapter(page, 'about')
  await page.getByRole('link', { name: 'Skills' }).click()
  await checkChapter(page, 'skills')
  for (const category of await page.locator('.skill-list button').all()) {
    await category.click()
    await expect(page.locator('.planet h3')).toHaveText(await category.innerText())
  }
  await page.locator('.orbit button').nth(3).click()
  await expect(page.locator('.planet h3')).toHaveText('Databases')
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await checkChapter(page, 'projects')
  await button('Next project').focus()
  await page.keyboard.press('Enter')
  await expect(button('Next project')).toHaveAttribute('aria-disabled', 'true')
  await expect(button('Next project')).toBeFocused()
  const cover = button('This portfolio View project')
  await cover.click()
  await expect(page.getByRole('dialog')).toContainText('Web Audio')
  await page.keyboard.press('Escape')
  await expect(cover).toBeFocused()
  await button('Previous project').click()
  await button('ThinkTrace View project').click()
  await expect(page.getByRole('dialog').getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/Vickoji/Thinktrace',
  )
  await button('Close project').click()
  await page.getByText('Journey', { exact: true }).click()
  await checkChapter(page, 'journey')
  await page.getByText('Get in touch').click()
  await checkChapter(page, 'contact')
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await page.getByText('Back to top').click()
  await checkChapter(page, 'home')
  await page.getByText('View projects').click()
  await checkChapter(page, 'projects')
})

test('touch navigation, scroll-driven gallery and motion change', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page.locator('picture img')).toHaveJSProperty('naturalWidth', 863)
  await page.getByRole('button', { name: 'Open navigation' }).tap()
  await page.getByRole('navigation', { name: 'Mobile' }).getByText('Projects').tap()
  await checkChapter(page, 'projects')
  await page.evaluate(() => window.scrollBy(0, innerHeight))
  await expect(page.locator('.gallery-buttons span')).toHaveText('2 / 2')
  const cdp = await page.context().newCDPSession(page)
  for (const [x, type] of [
    [50, 'touchStart'],
    [125, 'touchMove'],
    [275, 'touchMove'],
    [0, 'touchEnd'],
  ] as const) {
    await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y: 410 }] : [] })
  }
  await expect(page.locator('.gallery-buttons span')).toHaveText('1 / 2')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.projects')).toHaveClass(/stacked/)
  await expect(page.locator('.gallery-buttons')).toHaveCount(0)
  await page.close()
})

test('reduced motion and accessibility', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.projects')).toHaveClass(/stacked/)
  await expect(page.locator('.cover')).toHaveCount(2)
  await page.keyboard.press('Tab')
  await expect(page.getByText('Skip introduction')).toBeFocused()
  await page.keyboard.press('Enter')
  await checkChapter(page, 'about')
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(
    results.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
  ).toEqual([])
})

test('all images load with no horizontal overflow', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() =>
    Promise.all(
      [...document.images].map((img) => {
        img.loading = 'eager'
        return img.decode()
      }),
    ),
  )
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    const intro = await page.locator('.intro').boundingBox()
    expect(intro!.y).toBeGreaterThan(72)
    expect(intro!.y + intro!.height).toBeLessThan(height * 0.82)
  }
})

test('night artwork, persistent choice and share link', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Night mode' })
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect(toggle).toHaveAttribute('aria-busy', 'false')
  const scene = () =>
    page.locator('.landscape img').evaluate((el) => (el as HTMLImageElement).currentSrc)
  await expect.poll(scene).toContain('/images/moonlight.webp')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.reload()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(scene).toContain('moonlight-portrait.webp')
  await page.evaluate(() =>
    Promise.all(
      [...document.images].map((img) => {
        img.loading = 'eager'
        return img.decode()
      }),
    ),
  )
  await expect(page.locator('.desk')).toHaveAttribute('src', './images/studio.webp')
  await expect(page.locator('.rail img')).toHaveAttribute('src', './images/train.webp')
  await page.getByText('Get in touch').click()
  await checkChapter(page, 'contact')
  await page.getByRole('button', { name: 'Copy site link' }).click()
  await expect(page.getByRole('button', { name: 'Link copied' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toEqual(
    new URL('.', page.url()).href,
  )
  await page.getByText('Back to top').click()
  await checkChapter(page, 'home')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await expect.poll(scene).toContain('images/portrait.webp')
})

test('project experiments and night mode accessibility on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Night mode').click()
  await expect(button('Night mode')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('.skill-list').getByText('Databases').click()
  await expect(page.locator('.skill-example > p')).toContainText('confidence')
  await expect(page.locator('.planet p')).toContainText('SQL')
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(
    results.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
  ).toEqual([])
  await button('ThinkTrace View project').click()
  const dialog = page.getByRole('dialog')
  const response = dialog.getByRole('status')
  await button('9:50').click()
  await expect(response).toContainText('9:40')
  await button('Try again').click()
  await expect(button('9:30')).toBeFocused()
  await button('9:40').click()
  await expect(response).toContainText('Correct!')
  await button('Close project').click()
  await button('This portfolio View project').click()
  await expect(button('Replay')).toBeDisabled()
  for (const note of ['C4', 'E4', 'G4', 'A4']) await button('Play ' + note).click()
  await expect(response).toHaveText('C4 E4 G4 A4')
  await button('Replay').click()
  await expect(button('Stop')).toBeVisible()
  await expect(button('Replay')).toBeVisible()
  await button('Clear').click()
  await expect(button('Replay')).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})

test('field notes, keyboard page turns and source links', async ({ page }) => {
  await page.goto('/#about')
  await checkChapter(page, 'about')
  const trigger = page.getByRole('button', { name: 'Read field notes' })
  await trigger.click()
  const notes = page.getByRole('dialog', { name: 'Field notes' })
  const source = notes.getByRole('link', { name: 'View source' })
  await expect(notes).toContainText('A breeze in 17 leaves')
  await expect(source).toHaveAttribute('href', /Design\.tsx$/)
  await page.keyboard.press('ArrowRight')
  await expect(notes).toContainText('Birdsong in three notes')
  await expect(source).toHaveAttribute('href', /useAmbience\.ts$/)
  await notes.getByRole('button', { name: 'Next note' }).click()
  await expect(notes).toContainText('A sideways scroll')
  await expect(source).toHaveAttribute('href', /Projects\.tsx$/)
  await page.keyboard.press('ArrowRight')
  await expect(notes).toContainText('1 / 3')
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})

test('custom night postcard downloads as a full resolution PNG on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#contact')
  await checkChapter(page, 'contact')
  await page.getByRole('button', { name: 'Night mode' }).click()
  await expect(page.locator('.coast')).toHaveAttribute('src', './images/beacon.webp')
  const trigger = page.getByRole('button', { name: 'Make a postcard' })
  await trigger.click()
  const card = page.getByRole('dialog', { name: 'Make a postcard' })
  for (const name of ['Meadow', 'Railway', 'Dusk', 'Coast']) {
    await card.getByRole('button', { name, exact: true }).click()
    await expect(
      card.getByRole('img', { name: name + ' postcard reading Wish you were here!' }),
    ).toBeVisible()
  }
  await card.getByLabel('Greeting').fill('Meet me by the lighthouse!')
  await expect(card.getByRole('img')).toHaveAccessibleName(
    'Coast postcard reading Meet me by the lighthouse!',
  )
  expect(await card.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  const download = page.waitForEvent('download')
  await card.getByRole('button', { name: 'Download PNG' }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('vickoji-coast.png')
  const png = await readFile(await file.path())
  expect(png.subarray(1, 4).toString()).toBe('PNG')
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1560, 1040])
  await card.getByRole('button', { name: 'Close postcard' }).click()
  await expect(trigger).toBeFocused()
})

test('Paper flight scores, pauses, lands and resets by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 512 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.goto('/#play')
  await checkChapter(page, 'play')
  const start = page.getByRole('button', { name: 'Start flight' })
  await start.click()
  const game = page.getByRole('dialog', { name: 'Paper flight' })
  const canvas = game.locator('canvas')
  await expect(canvas).toBeFocused()
  await page.clock.pauseAt(new Date('2026-01-01T01:00:00Z'))
  await page.keyboard.down('Space')
  await page.clock.runFor(700)
  await page.keyboard.up('Space')
  await page.clock.runFor(2600)
  await expect(game.locator('[data-score]')).toHaveText('1 / 12')
  await page.keyboard.press('p')
  await expect(game.getByRole('button', { name: 'Resume' })).toBeFocused()
  await page.clock.runFor(1500)
  await expect(game.locator('time')).toHaveText('27s')
  await page.keyboard.press('Enter')
  await expect(canvas).toBeFocused()
  await page.clock.runFor(27200)
  await expect(game.getByRole('status')).toHaveText('1 of 12 rings · Best 1')
  expect(await page.evaluate(() => localStorage.getItem('trace.flight.best'))).toBe('1')
  await page.keyboard.press('Enter')
  await expect(game.locator('[data-score]')).toHaveText('0 / 12')
  await expect(canvas).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(start).toBeFocused()
})

test.describe('mobile flight', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test('open Play, fly by touch and return to the coast', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Open navigation' }).tap()
    await page.getByRole('navigation', { name: 'Mobile' }).getByText('Play').tap()
    await checkChapter(page, 'play')
    await page.getByRole('button', { name: 'Fly over the coast' }).tap()
    const game = page.getByRole('dialog', { name: 'Paper flight' })
    await game.locator('canvas').tap()
    await game.getByRole('button', { name: 'Pause flight' }).tap()
    await expect(game.getByText('Flight paused')).toBeVisible()
    await game.getByRole('button', { name: 'Resume' }).tap()
    await game.getByRole('button', { name: 'Close flight' }).tap()
    await expect(game).toHaveCount(0)
    await checkChapter(page, 'play')
  })
})
