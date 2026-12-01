import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The React plugin runs Babel/esbuild to turn JSX into plain JavaScript (Unit I: JSX compilation)
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
