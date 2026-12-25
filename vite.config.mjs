import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  base: command === 'serve' && isPreview !== true ? '/' : (process.env.PAGES_BASE || '/Fady-Fawzy/'),
  build: { target: 'es2022', sourcemap: false },
}));
