import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

const notices = 'licenses.txt'

// Vite records the JavaScript packages in the output chunks. Append the
// notices for the font files and stylesheets, which are emitted as assets.
const assetLicenses: Plugin = {
  name: 'asset-licenses',
  apply: 'build',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const licenses = bundle[notices]
      if (licenses.type !== 'asset') throw new Error('Missing dependency notices')
      const packages = [
        'tailwindcss',
        '@fontsource-variable/dm-sans',
        '@fontsource-variable/caveat',
        '@fontsource-variable/fraunces',
      ]
      for (const name of packages) {
        const license = readFileSync('node_modules/' + name + '/LICENSE', 'utf8')
        licenses.source += '\n## ' + name + '\n\n' + license + '\n'
      }
    },
  },
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwind(), assetLicenses],
  build: {
    license: { fileName: notices },
    rolldownOptions: {
      input: { portfolio: 'index.html', sky: 'sky/index.html', overview: 'overview/index.html' },
      output: {
        codeSplitting: {
          groups: [{ name: 'gsap', test: /node_modules[\\/]gsap[\\/]/ }],
        },
      },
    },
  },
})
