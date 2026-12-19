// Generate the downloadable sheet separately so a normal build needs no browser.
import { existsSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'

const systemChromium = '/usr/bin/chromium'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || (existsSync(systemChromium) ? systemChromium : undefined),
})
const server = await createServer({ server: { host: '127.0.0.1', hmr: false } })
try {
  await server.listen()
  const page = await browser.newPage()
  await page.emulateMedia({ media: 'print' })
  await page.goto(new URL('overview/', server.resolvedUrls.local[0]).href)
  await page.locator('main').waitFor()
  await page.evaluate(async () => {
    await document.fonts.ready
    // Chromium embeds WebP at full resolution with lossless compression. Encode
    // only the PDF illustrations as JPEG at print resolution, leaving type live.
    for (const image of document.images) {
      await image.decode()
      const canvas = document.createElement('canvas')
      const scale = Math.min(1, (image.closest('header') ? 1680 : 640) / image.naturalWidth)
      canvas.width = Math.round(image.naturalWidth * scale)
      canvas.height = Math.round(image.naturalHeight * scale)
      const context = canvas.getContext('2d')
      context.imageSmoothingQuality = 'high'
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      image.src = canvas.toDataURL('image/jpeg', 0.9)
      await image.decode()
    }
    // Link back to the published project pages even when the PDF is opened offline.
    const base = document.querySelector('link[rel=canonical]').href
    for (const link of document.links) link.href = new URL(link.getAttribute('href'), base).href
  })
  const pdf = await page.pdf({ printBackground: true, preferCSSPageSize: true, tagged: true })
  const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length
  if (pages !== 1) throw new Error('Expected one page, got ' + pages + '. Check the print layout.')
  await writeFile('public/vickoji-portfolio.pdf', pdf)
  console.log('Saved public/vickoji-portfolio.pdf')
} finally {
  await server.close()
  await browser.close()
}
