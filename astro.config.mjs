import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://cristianoliveira30.github.io',
  vite: { plugins: [tailwindcss()] },
})
