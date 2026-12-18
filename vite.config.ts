import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

function preloadDisplayFont(): Plugin {
  let base = '/'
  return {
    name: 'preload-display-font',
    enforce: 'post',
    configResolved(config) {
      base = config.base.endsWith('/') ? config.base : `${config.base}/`
    },
    transformIndexHtml(html, ctx) {
      if (!ctx.bundle) return html
      const entry = Object.keys(ctx.bundle).find(
        (fileName) =>
          fileName.includes('anybody-latin-wdth-normal') &&
          fileName.endsWith('.woff2'),
      )
      if (!entry) return html
      const href = `${base}${entry}`
      return html.replace(
        '</head>',
        `    <link rel="preload" as="font" type="font/woff2" crossorigin href="${href}" />\n  </head>`,
      )
    },
  }
}

export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), tailwindcss(), preloadDisplayFont()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1000,
  },
})
