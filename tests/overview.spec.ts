import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { projects, skills } from '../src/profile'

test('the portfolio overview and PDF link to the same projects and toolkit entries', async ({
  page,
}) => {
  await page.goto('/#about')
  await page.getByRole('link', { name: 'Portfolio overview' }).click()
  await expect(page).toHaveURL(/\/overview\/$/)
  const articles = page.getByRole('article')
  await expect(articles).toHaveCount(projects.length)
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Save PDF' }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('vickoji-portfolio.pdf')
  const pdf = (await readFile(await file.path())).toString('latin1')
  expect(pdf.startsWith('%PDF-')).toBe(true)
  expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1)
  expect(pdf).not.toContain('127.0.0.1')
  const names = skills.flatMap(({ items }) => items.map((item) => item.name))
  for (const [index, project] of projects.entries()) {
    const item = articles.nth(index)
    await expect(item.getByRole('link', { name: /source code/ })).toHaveAttribute(
      'href',
      project.github!,
    )
    expect(pdf).toContain(project.github!)
    expect(pdf).toContain('https://vickoji.github.io/trace/#project/' + project.id)
    for (const tool of project.technologies!) {
      expect(names).toContain(tool)
      const target = '#resources/' + encodeURIComponent(tool)
      await expect(item.getByRole('link', { name: tool, exact: true })).toHaveAttribute(
        'href',
        '../' + target,
      )
      expect(pdf).toContain('https://vickoji.github.io/trace/' + target)
    }
  }
  await articles.first().getByRole('link', { name: 'Supabase' }).click()
  await expect(page.getByRole('dialog', { name: 'Resource library' }).locator('h4').first()).toHaveText(
    'Supabase',
  )
  await page.goBack()
  await page.getByRole('link', { name: 'Starfall', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Starfall' })).toBeVisible()
})

test('a phone can find the overview and the daily challenge with Quick find', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/#find')
  const finder = page.getByRole('combobox', { name: 'Quick find' })
  await finder.fill('PDF')
  await finder.press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vickoji.')
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
  await page.getByRole('link', { name: 'Full portfolio' }).click()
  await expect(page.getByRole('link', { name: 'Portfolio PDF' })).toHaveAttribute('download', '')
  await page.keyboard.press('/')
  await finder.fill('Daily')
  await finder.press('Enter')
  await expect(page.getByRole('button', { name: 'Daily', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
