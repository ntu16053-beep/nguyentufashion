/**
 * NGUYEN TU FASHION - IMAGE & ASSET OPTIMIZER
 * Generates responsive WebP thumbnails, mobile hero banner, and lightweight logo/favicon
 * Mirrors all generated files to both /assets/images and /public/assets/images (for Express + Vercel)
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const SRC_IMG_DIR = path.join(ROOT, 'assets', 'images');
const PUB_IMG_DIR = path.join(ROOT, 'public', 'assets', 'images');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

async function writeBoth(relPath, buffer) {
  const dest1 = path.join(SRC_IMG_DIR, relPath);
  const dest2 = path.join(PUB_IMG_DIR, relPath);
  ensureDir(path.dirname(dest1));
  ensureDir(path.dirname(dest2));
  fs.writeFileSync(dest1, buffer);
  fs.writeFileSync(dest2, buffer);
}

async function run() {
  let savedBytes = 0;

  // 1. Logo (1254x1254 PNG 389 KiB -> 160x160 WebP + 64x64 PNG favicon)
  const logoSrc = path.join(SRC_IMG_DIR, 'logo.png');
  if (fs.existsSync(logoSrc)) {
    const logoWebp = await sharp(logoSrc)
      .resize(160, 160, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .webp({ quality: 86, effort: 6 })
      .toBuffer();
    await writeBoth('logo-sm.webp', logoWebp);

    const faviconPng = await sharp(logoSrc)
      .resize(64, 64, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ compressionLevel: 9, palette: true })
      .toBuffer();
    await writeBoth('favicon-64.png', faviconPng);

    console.log(`[Logo] logo.png (${(fs.statSync(logoSrc).size / 1024).toFixed(1)} KiB) -> logo-sm.webp (${(logoWebp.length / 1024).toFixed(1)} KiB), favicon-64.png (${(faviconPng.length / 1024).toFixed(1)} KiB)`);
  }

  // 2. Hero Banner (re-compressed desktop 1024w WebP + responsive 720w mobile WebP)
  const heroWebpSrc = path.join(SRC_IMG_DIR, 'hero-banner.webp');
  const heroPngSrc = path.join(SRC_IMG_DIR, 'hero-banner.png');
  const heroInput = fs.existsSync(heroPngSrc) ? heroPngSrc : heroWebpSrc;
  if (fs.existsSync(heroInput)) {
    const heroDesktop = await sharp(heroInput)
      .resize({ width: 1024, withoutEnlargement: true })
      .webp({ quality: 74, effort: 6 })
      .toBuffer();
    if (!fs.existsSync(heroWebpSrc) || heroDesktop.length < fs.statSync(heroWebpSrc).size) {
      await writeBoth('hero-banner.webp', heroDesktop);
    }
    const meta = await sharp(heroWebpSrc).metadata();
    console.log(`[Hero] hero-banner.webp dimensions: ${meta.width}x${meta.height}, size: ${(fs.statSync(heroWebpSrc).size / 1024).toFixed(1)} KiB`);

    const heroMobile = await sharp(heroInput)
      .resize({ width: 720, withoutEnlargement: true })
      .webp({ quality: 72, effort: 6 })
      .toBuffer();
    await writeBoth('hero-banner-mobile.webp', heroMobile);
    console.log(`[Hero] hero-banner-mobile.webp -> ${(heroMobile.length / 1024).toFixed(1)} KiB`);
  }

  // 3. Editorial / Showroom images (responsive 640w WebP)
  const editorialImages = [
    { src: 'lookbook-spotlight.webp', out: 'lookbook-spotlight-sm.webp', width: 640 },
    { src: 'showroom-flagship-ninhbinh.webp', out: 'showroom-flagship-ninhbinh-sm.webp', width: 640 }
  ];
  for (const item of editorialImages) {
    const full = path.join(SRC_IMG_DIR, item.src);
    if (fs.existsSync(full)) {
      const origSize = fs.statSync(full).size;
      const buf = await sharp(full)
        .resize({ width: item.width, withoutEnlargement: true })
        .webp({ quality: 78, effort: 6 })
        .toBuffer();
      await writeBoth(item.out, buf);
      savedBytes += Math.max(0, origSize - buf.length);
      console.log(`[Editorial] ${item.src} (${(origSize / 1024).toFixed(1)} KiB) -> ${item.out} (${(buf.length / 1024).toFixed(1)} KiB)`);
    }
  }

  // 4. Product WebP Thumbnails (400x400 WebP for product cards & grids)
  const prodDir = path.join(SRC_IMG_DIR, 'products');
  if (fs.existsSync(prodDir)) {
    const files = fs.readdirSync(prodDir).filter(f => f.endsWith('.webp'));
    let origTotal = 0;
    let thumbTotal = 0;

    for (const file of files) {
      const fullPath = path.join(prodDir, file);
      const stat = fs.statSync(fullPath);
      origTotal += stat.size;

      const thumbBuf = await sharp(fullPath)
        .resize(400, 400, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 78, effort: 6 })
        .toBuffer();

      // Use the smaller of original vs resized so tiny images never grow
      const finalBuf = thumbBuf.length < stat.size ? thumbBuf : fs.readFileSync(fullPath);
      thumbTotal += finalBuf.length;
      await writeBoth(path.join('products', 'thumbs', file), finalBuf);
    }

    savedBytes += Math.max(0, origTotal - thumbTotal);
    console.log(`[Products] Generated ${files.length} thumbnails: ${(origTotal / 1024).toFixed(1)} KiB -> ${(thumbTotal / 1024).toFixed(1)} KiB (saved ${((origTotal - thumbTotal) / 1024).toFixed(1)} KiB)`);
  }

  console.log(`\nDone! Total catalog thumbnail & editorial savings: ${(savedBytes / 1024).toFixed(1)} KiB`);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
