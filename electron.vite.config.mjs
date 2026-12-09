import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'

const copyCommonJsFiles = () => {
  return {
    name: 'copy-commonjs-files',
    writeBundle() {
      const dirsToCopy = ['database', 'ipc', 'models', 'services'];
      dirsToCopy.forEach(dir => {
        const src = resolve(__dirname, `src/main/${dir}`);
        const dest = resolve(__dirname, `out/main/${dir}`);
        if (fs.existsSync(src)) {
          fs.cpSync(src, dest, { recursive: true, force: true });
        }
      });
    }
  }
}

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin(), copyCommonJsFiles()],
    build: {
      outDir: 'out/main',
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'src/main/index.js')
        }
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      outDir: 'out/preload',
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'src/preload/index.js')
        }
      }
    }
  },
  renderer: {
    root: resolve(__dirname, 'src/renderer'),
    build: {
      outDir: resolve(__dirname, 'out/renderer'),
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'src/renderer/index.html')
        }
      }
    },
    plugins: [react()],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src/renderer/src')
      }
    }
  }
})
