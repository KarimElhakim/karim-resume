/**
 * Post-build: copy dist/index.html to dist/404.html so GitHub Pages
 * serves the SPA with correct asset paths for 404 routes.
 * Run after `vite build`. Do not commit a static public/404.html with hashed paths.
 */
const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'dist');
const indexPath = path.join(distDir, 'index.html');
const notFoundPath = path.join(distDir, '404.html');

if (!fs.existsSync(indexPath)) {
  console.error('copy-404.cjs: dist/index.html not found. Run "npm run build" first.');
  process.exit(1);
}

fs.copyFileSync(indexPath, notFoundPath);
console.log('copy-404.cjs: dist/404.html created from index.html');
