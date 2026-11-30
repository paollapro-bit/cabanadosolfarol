import { defineConfig } from 'vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Build só de navegador usado por scripts/build-preview.mjs para gerar um HTML único.
export default defineConfig({
  root: 'preview',
  base: './',
  plugins: [tailwindcss(), viteReact()],
  build: {
    outDir: '../dist-preview',
    emptyOutDir: true,
    assetsInlineLimit: 50_000_000,
    cssCodeSplit: false,
    modulePreload: false,
  },
})
