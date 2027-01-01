import { defineConfig } from 'vite';

// https://vitejs.dev/config
// Preload script configuration for Electron Forge Vite build
//
// The preload script (src/preload.js) must be built as CommonJS format
// so that contextBridge's require() works in the Electron main process.
// However, main.js expects the file as 'preload.js' via
// path.join(__dirname, 'preload.js'), not 'preload.cjs'.
//
// We configure the build format and output naming to produce a .js
// extension file with CJS content, matching main.js's expectations.
//
// In Vite, the format setting controls the module wrapper code.
// Setting format to 'cjs' ensures CJS module wrapping compatible with
// contextBridge and main process require().
//
// The output filename is configured to have .js extension so that
// main.js's path.join(__dirname, 'preload.js') works correctly.
//
// Based on electron-forge v8 Vite plugin patterns and Vite 8,
export default defineConfig({
  build: {
    // Format: 'cjs' ensures CommonJS module wrapping
    // for contextBridge compatibility in the main process.
    format: 'cjs',

    // Filename: configure the entry point output filename
    // to be 'preload.js' so that main.js's
    // path.join(__dirname, 'preload.js') works correctly.
    // This is used in Vite 8 (deprecated in Vite 5+
    // but still functional) to control the entry point
    // output name.
    filename: 'preload.js',
  },
});
