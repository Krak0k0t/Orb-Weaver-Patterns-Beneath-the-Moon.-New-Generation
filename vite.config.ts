import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function scanPublicMusicDir(): string[] {
  const musicDir = path.resolve(__dirname, 'public/music');
  if (!fs.existsSync(musicDir)) return [];
  const results: string[] = [];
  const walk = (dir: string, relBase: string) => {
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
      const fullPath = path.join(dir, entry.name);
      const relPath = relBase ? `${relBase}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(fullPath, relPath);
      } else if (/\.(ogg|mp3|wav|flac|m4a)$/i.test(entry.name)) {
        results.push(relPath);
      }
    }
  };
  walk(musicDir, '');
  return results;
}

export default defineConfig(() => {
  const availableMusicFiles = scanPublicMusicDir();

  return {
    base: './',
    define: {
      __AVAILABLE_MUSIC_FILES__: JSON.stringify(availableMusicFiles),
    },
    plugins: [
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
