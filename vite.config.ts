import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import base44 from '@base44/vite-plugin'

// The preview proxy reaches the dev server through a per-sandbox hostname, so
// only while running in the Base44 preview do we widen Vite's host allowlist.
const previewHosts =
  process.env.BASE44_PREVIEW_MODE === '1'
    ? [
        `3000-${process.env.BASE44_PUBLIC_HOST_SUFFIX}`,
        `.${process.env.BASE44_SANDBOX_HOST_DOMAIN}`,
      ].filter((host) => !host.includes('undefined'))
    : []

// Inside a sandbox the Base44 plugin pins the dev port to 5173; the preview
// proxy reaches this app on 3000, so the port is restored after it. Outside a
// sandbox nothing is pinned and the normal server config above applies.
const restorePreviewPort = () => ({
  name: 'ai-webforge:preview-port',
  apply: 'serve' as const,
  config: () =>
    process.env.BASE44_SANDBOX_HOST_DOMAIN ? { server: { port: 3000, strictPort: true } } : {},
})

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    base44({
      hmrNotifier: true,
      navigationNotifier: true,
    }),
    restorePreviewPort(),
  ],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: previewHosts,
  },
})
