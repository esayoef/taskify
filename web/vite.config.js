import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Saat dev, /api diteruskan ke server Express lokal (npm run dev:api).
  server: { proxy: { '/api': 'http://localhost:3001' } },
});
