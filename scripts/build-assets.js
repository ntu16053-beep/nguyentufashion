/**
 * NGUYEN TU FASHION - CSS & JS MINIFIER + PUBLIC SYNC
 * Minifies all /assets/css/*.css and /assets/js/*.js into .min.css / .min.js
 * Mirrors both source and minified files to /public/assets for Vercel static hosting.
 */
const fs = require('fs');
const path = require('path');

let esbuild = null;
try {
  esbuild = require('esbuild');
} catch (e) {}

const ROOT = path.resolve(__dirname, '..');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function fallbackMinifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>+~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

async function processFolder(type, ext) {
  const srcDir = path.join(ROOT, 'assets', type);
  const pubDir = path.join(ROOT, 'public', 'assets', type);
  ensureDir(pubDir);

  const files = fs.readdirSync(srcDir).filter(f => f.endsWith(ext) && !f.endsWith(`.min${ext}`));

  for (const file of files) {
    const srcPath = path.join(srcDir, file);
    const code = fs.readFileSync(srcPath, 'utf-8');
    const minFile = file.replace(new RegExp(`\\${ext}$`), `.min${ext}`);

    let minified = code;
    if (esbuild) {
      const res = await esbuild.transform(code, {
        loader: type === 'css' ? 'css' : 'js',
        minify: true,
        target: type === 'css' ? ['chrome90', 'safari14', 'firefox90'] : ['es2019']
      });
      minified = res.code;
    } else if (type === 'css') {
      minified = fallbackMinifyCss(code);
    }

    // Write source to public/assets and minified to both assets/ and public/assets/
    fs.writeFileSync(path.join(pubDir, file), code, 'utf-8');
    fs.writeFileSync(path.join(srcDir, minFile), minified, 'utf-8');
    fs.writeFileSync(path.join(pubDir, minFile), minified, 'utf-8');

    const origKiB = (Buffer.byteLength(code) / 1024).toFixed(1);
    const minKiB = (Buffer.byteLength(minified) / 1024).toFixed(1);
    const pct = (((Buffer.byteLength(code) - Buffer.byteLength(minified)) / Buffer.byteLength(code)) * 100).toFixed(1);
    console.log(`[${type.toUpperCase()}] ${file} (${origKiB} KiB) -> ${minFile} (${minKiB} KiB, -${pct}%)`);
  }
}

async function run() {
  await processFolder('css', '.css');
  await processFolder('js', '.js');
  console.log('\nBuild & sync to public/assets complete!');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
