import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwind()],
  build: {
    rolldownOptions: {
      input: { portfolio: 'index.html', sky: 'sky/index.html' },
      output: {
        codeSplitting: {
          groups: [{ name: 'gsap', test: /node_modules[\\/]gsap[\\/]/ }],
        },
      },
    },
  },
})
