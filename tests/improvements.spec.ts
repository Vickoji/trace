import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

test('soundtrack selection works by keyboard and reload never starts playback', async ({ page }) => {
  await page.goto('/')
  const picker = page.getByRole('button', { name: 'Choose soundtrack' })
  const sound = page.getByRole('button', { name: /^Sound (on|off)$/ })
  const skyward = page.getByRole('button', { name: /^Play Skyward/ })
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await picker.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: /^Play Meadow/ })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(skyward).toBeFocused()
  await page.keyboard.press('Space')
  await expect(picker).toBeFocused()
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await sound.click()
  await picker.click()
  await expect(skyward).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await expect(sound).toHaveAttribute('title', 'Play Skyward')
})

test('toolkit categories link to the relevant source files', async ({ page }) => {
  await page.goto('/#skills')
  const categories = page.getByRole('group', { name: 'Skill categories' })
  for (const [category, tool, path] of [
    ['Programming Languages', 'Python', 'Thinktrace/blob/main/analysis/reasoning.ipynb'],
    ['Frontend Development', 'React', 'trace/blob/main/src/Projects.tsx'],
    ['Backend Development', 'Supabase Auth', 'Thinktrace/blob/main/app/auth/actions.ts'],
    ['Databases', 'Supabase', 'Thinktrace/blob/main/app/workspace/lab/actions.ts'],
    ['Tools and Technologies', 'Web Audio', 'trace/blob/main/src/useAmbience.ts'],
    ['Problem Solving', 'Testing', 'trace/blob/main/tests/portfolio.spec.ts'],
  ]) {
    await categories.getByRole('button', { name: category }).click()
    const link = page.getByRole('link', { name: tool + ' source code' })
    await expect(link).toHaveAttribute('href', 'https://github.com/Vickoji/' + path)
    await expect(link).toHaveAttribute('target', '_blank')
  }
})

test('the game guide is scrollable on a small phone and restores focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/#play')
  const help = page.getByRole('button', { name: 'How to play' })
  await help.press('Enter')
  const guide = page.getByRole('dialog', { name: 'How to play' })
  await expect(guide.getByText(/Hold Space/)).toBeInViewport()
  await expect(guide.getByRole('heading', { level: 4 })).toHaveText([
    'Paper Flight',
    'Starfall',
    'Memory pairs',
    'Scene puzzle',
  ])
  const last = guide.getByText(/Select two tiles/)
  await last.scrollIntoViewIfNeeded()
  await expect(last).toBeInViewport({ ratio: 0.95 })
  await page.keyboard.press('Escape')
  await expect(guide).toHaveCount(0)
  await expect(help).toBeFocused()
})

test('scrolling down hides navigation, reversing or tabbing reveals it', async ({ page }) => {
  await page.goto('/')
  const home = page.getByRole('link', { name: 'Vickoji home' })
  await expect(home).toBeInViewport()
  await page.mouse.move(600, 420)
  await page.mouse.wheel(0, 480)
  await expect(home).not.toBeInViewport()
  await page.mouse.wheel(0, -100)
  await expect(home).toBeInViewport({ ratio: 1 })
  await page.mouse.wheel(0, 240)
  await expect(home).not.toBeInViewport()
  await page.getByRole('link', { name: 'Skip introduction' }).press('Tab')
  await expect(home).toBeFocused()
  await expect(home).toBeInViewport({ ratio: 1 })
})
