import { readFile } from 'node:fs/promises'
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.use({ reducedMotion: 'reduce' })

test('each toolkit resource has an official guide, its own license and a project file', async ({
  page,
}) => {
  await page.goto('/#skills')
  const groups = page.locator('.skill-list button')
  await expect(groups).toHaveCount(8)
  const names: string[] = []
  for (const category of await groups.all()) {
    await category.click()
    const rows = await page.locator('#skill-sources > div').all()
    expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) {
      const name = await row.locator('strong').innerText()
      names.push(name)
      const links = row.getByRole('link')
      const urls = await links.evaluateAll((list) => list.map((el) => (el as HTMLAnchorElement).href))
      expect(urls).toHaveLength(3)
      expect(new Set(urls).size).toBe(3)
      expect(urls.every((link) => link.startsWith('https://'))).toBe(true)
      await expect(page.locator('.planet').getByRole('link', { name, exact: true })).toHaveAttribute(
        'href',
        urls[0],
      )
      await expect(row.getByRole('link', { name: name + ' license' })).toHaveAttribute('href', urls[1])
      expect(urls[2]).toMatch(/^https:\/\/github.com\/Vickoji\/(Thinktrace|trace)\/blob\/main\//)
    }
  }
  expect(new Set(names).size).toBe(22)
  await expect(page.getByRole('link', { name: 'Fraunces official Font' })).toHaveAttribute(
    'href',
    'https://fonts.google.com/specimen/Fraunces',
  )
  await expect(page.getByRole('link', { name: 'Lucide license' })).toHaveAttribute(
    'href',
    'https://github.com/lucide-icons/lucide/blob/main/LICENSE',
  )
  await page.setViewportSize({ width: 320, height: 568 })
  await expect(page.locator('.skill-list #skill-sources a')).toHaveCount(12)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('search the resource library, bookmark, export, and recover on a small phone', async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/#skills')
  const opener = page.getByRole('button', { name: /Resource library/ })
  await opener.click()
  const dialog = page.getByRole('dialog', { name: 'Resource library' })
  const search = dialog.getByRole('searchbox')
  await expect(dialog.getByRole('listitem')).toHaveCount(22)
  await search.fill('no matching resource')
  await expect(dialog.getByRole('button', { name: 'Export links' })).toBeDisabled()
  await dialog.getByText('Show all resources').click()
  await search.fill('open font')
  await expect(dialog.getByRole('listitem')).toHaveCount(3)
  const bookmark = dialog.getByRole('button', { name: 'Bookmark Caveat' })
  await bookmark.click()
  await expect(bookmark).toHaveAttribute('aria-pressed', 'true')
  await dialog.getByRole('button', { name: 'Close resource library' }).click()
  await expect(opener).toBeFocused()
  await page.reload()
  await opener.click()
  await dialog.getByRole('button', { name: 'Saved 1' }).click()
  await expect(dialog.getByRole('listitem')).toHaveCount(1)
  await expect(dialog.getByRole('heading', { name: 'Caveat' })).toBeVisible()
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
  const file = page.waitForEvent('download')
  await dialog.getByRole('button', { name: 'Export links' }).click()
  const markdown = await readFile(await (await file).path(), 'utf8')
  expect(markdown).toContain('https://fonts.google.com/specimen/Caveat')
  expect(markdown).toContain('/ofl/caveat/OFL.txt')
  expect(markdown).toContain('trace/blob/main/src/Postcard.tsx')
  expect(markdown).not.toContain('Fraunces')
  await bookmark.click()
  await expect(dialog.getByText(/No bookmarks/)).toBeVisible()
  const notices = dialog.getByRole('link', { name: 'Third-party notices' })
  await expect(notices).toHaveAttribute('href', './licenses.txt')
  const response = await request.get('/licenses.txt')
  expect(response.ok()).toBe(true)
  const text = await response.text()
  for (const term of [
    'Lucide Icons',
    'dm-sans',
    'caveat',
    'fraunces',
    'Tailwind Labs',
    'SIL Open Font License',
  ])
    expect(text).toContain(term)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})

test('print a custom ticket and unlock the last wallpaper with prior stamp progress', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => {
    localStorage.setItem(
      'trace.stamps',
      JSON.stringify([
        'notes',
        'project',
        'trail',
        'loop',
        'print',
        'flight',
        'pairs',
        'puzzle',
        'card',
        'resource',
      ]),
    )
    localStorage.setItem('trace.starfall.best', '0')
  })
  await page.goto('/#lab')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Previous experiment').click()
  await button('Run Ticket press').click()
  const ticket = page.getByRole('dialog', { name: 'Ticket press' })
  await ticket.getByLabel('Passenger name').fill('Vickoji')
  await button('Lake').click()
  await button('Indigo').click()
  await button('Caveat').click()
  await expect(ticket.getByRole('img')).toHaveAccessibleName(
    'Mirror Lake souvenir ticket for Vickoji in Indigo ink, set in Caveat',
  )
  const download = page.waitForEvent('download')
  await button('Save PNG').click()
  const file = await download
  expect(file.suggestedFilename()).toBe('ticket-lake.png')
  const image = await readFile(await file.path())
  expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([2000, 900])
  await button('Close ticket press').click()
  await page.keyboard.press('Control+k')
  await expect(button('Stamps 12 / 12')).toBeVisible()
  await button('View the Starfall wallpapers').click()
  await expect(page.getByRole('link', { name: 'Save wallpaper' })).toHaveAttribute(
    'href',
    './images/starfall.webp',
  )
  await expect(page.getByRole('link', { name: 'Phone size' })).toHaveAttribute(
    'href',
    './images/starfall-tall.webp',
  )
})

test('direct links open the library and ticket press with a way back to their chapters', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/#resources')
  await expect(page.getByRole('dialog', { name: 'Resource library' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/#skills$/)
  await expect(page.locator('.library-open')).toBeFocused()
  await page.locator('.skill-list').getByText('Fonts & Icons').click()
  await page.getByRole('button', { name: 'Try Ticket press' }).click()
  await expect(page.getByRole('dialog', { name: 'Ticket press' })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.goto('/#ticket')
  await expect(page.getByRole('dialog', { name: 'Ticket press' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/#lab$/)
  const trigger = page.getByRole('button', { name: /^Ticket press/ })
  await expect(trigger).toBeFocused()
  await expect(trigger).toBeInViewport({ ratio: 1 })
})
