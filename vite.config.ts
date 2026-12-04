import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base relativa: o mesmo build funciona na Web e dentro do APK (Capacitor)
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
