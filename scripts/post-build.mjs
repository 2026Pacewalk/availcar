import fs from 'fs';
import path from 'path';

// Try dist/v2 first, then dist/frontend
const indexPath = path.join(process.cwd(), 'dist/v2/index.html');
const altPath = path.join(process.cwd(), 'dist/frontend/index.html');

let actualPath = indexPath;
if (!fs.existsSync(indexPath)) {
  if (fs.existsSync(altPath)) {
    actualPath = altPath;
  } else {
    console.log('[post-build] index.html not found, skipping');
    process.exit(0);
  }
}

let html = fs.readFileSync(actualPath, 'utf-8');
const timestamp = Date.now();

// Add cache-busting query parameter to asset URLs
html = html.replace(/(src|href)="\/assets\/([^"]+)"/g, `$1="/assets/$2?v=${timestamp}"`);

// Add cache-control meta tags
html = html.replace('<head>', `<head>\n    <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">\n    <meta http-equiv="Pragma" content="no-cache">\n    <meta http-equiv="Expires" content="0">`);

fs.writeFileSync(actualPath, html);
console.log(`[post-build] Cache busting added: ${actualPath}`);
