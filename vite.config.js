import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import vercel from './vercel.json' with { type: 'json' };

// Vite configuration – https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
  // `npm run preview` sends Vercel's headers (CSP included), so they can be tested on localhost before going live.
  preview: {
    headers: Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value])),
  },
});
