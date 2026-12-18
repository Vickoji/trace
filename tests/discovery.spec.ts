import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('Quick find supports keyboard selection, project sharing and returning to the right cover', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Quick find' })).toBeVisible()
  const finder = page.getByRole('combobox', { name: 'Quick find' })
  await page.keyboard.press('/')
  await expect(finder).toBeFocused()
  await finder.fill('something missing')
  await expect(page.getByText('No matches found.')).toBeVisible()
  await finder.press('Escape')
  await expect(finder).toHaveValue('')
  await page.getByRole('button', { name: 'Projects', exact: true }).click()
  await expect(page.getByRole('option')).toHaveCount(3)
  await finder.press('ArrowUp')
  await expect(page.getByRole('option', { selected: true })).toContainText('Starfall')
  await finder.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Starfall' })).toBeVisible()
  await page.getByRole('button', { name: 'Copy link' }).click()
  await expect(page.getByRole('button', { name: 'Link copied' })).toBeVisible()
  const shared = await page.evaluate(() => navigator.clipboard.readText())
  expect(shared).toBe(new URL('/#project/starfall', page.url()).href)
  await page.keyboard.press('Escape')
  await expect(page.locator('.gallery-buttons span')).toHaveText('3 / 3')
  await expect(page.getByRole('button', { name: 'Starfall View project' })).toBeFocused()
  await page.goto('/#project/portfolio')
  await expect(page.getByRole('dialog', { name: 'This portfolio' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.gallery-buttons span')).toHaveText('2 / 3')
  await expect(page.getByRole('button', { name: 'This portfolio View project' })).toBeFocused()
  await page.goto(shared)
  await expect(page.getByRole('dialog', { name: 'Starfall' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('a phone can open an activity and a filtered library from Quick find', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/#find')
  const finder = page.getByRole('combobox', { name: 'Quick find' })
  await expect(finder).toBeFocused()
  const report = await new AxeBuilder({ page })
    .include('dialog')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(report.violations.map(({ id }) => id)).toEqual([])
  const activities = page.getByRole('button', { name: 'Activities' })
  await expect(activities).toBeInViewport({ ratio: 1 })
  await activities.click()
  await page.getByRole('option', { name: /Loop studio/ }).click()
  await expect(page.getByRole('dialog', { name: 'Loop studio' })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.keyboard.press('/')
  await finder.fill('Caveat')
  await finder.press('Enter')
  const search = page.getByRole('searchbox')
  await expect(search).toHaveValue('Caveat')
  await expect(page.getByRole('dialog').getByRole('link', { name: /Caveat official/ })).toHaveAttribute(
    'href',
    'https://fonts.google.com/specimen/Caveat',
  )
  await search.press('End')
  await search.press('/')
  await expect(search).toHaveValue('Caveat/')
  await expect(finder).toHaveCount(0)
})

test('the Travel log returns focus to the mobile menu button', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Open navigation' })
  await toggle.click()
  await page
    .getByRole('navigation', { name: 'Mobile' })
    .getByRole('button', { name: /Travel log/ })
    .click()
  await expect(page.getByRole('dialog', { name: /Travel log/ })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(toggle).toBeFocused()
})

for (const [width, height] of [
  [320, 568],
  [667, 375],
]) {
  test('the sound player keeps View project clear at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.getByRole('button', { name: 'Sound off' }).click()
    const player = page.locator('.audio.playing')
    await expect(player).toBeVisible()
    await page.getByText('View projects').click()
    await expect
      .poll(() => page.locator('#projects').evaluate((el) => Math.abs(el.getBoundingClientRect().top)))
      .toBeLessThan(3)
    const action = page.locator('.frame:not([inert]) .caption span:last-child')
    await expect(action).toBeInViewport({ ratio: 1 })
    const label = (await action.boundingBox())!
    expect(label.y + label.height).toBeLessThanOrEqual((await player.boundingBox())!.y)
  })
}

test('chapter search moves focus and going Back cancels a scroll in progress', async ({ page }) => {
  await page.goto('/#home')
  await page.getByRole('button', { name: 'Quick find' }).click()
  const finder = page.getByRole('combobox', { name: 'Quick find' })
  await finder.fill('Get in touch')
  await finder.press('Enter')
  await expect(page.locator('#contact')).toBeFocused()
  await page.waitForFunction(() => window.scrollY > 0)
  await page.goBack()
  await expect(page).toHaveURL(/#home$/)
  await expect(page.locator('html')).not.toHaveClass(/lenis-smooth/)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(3)
})
