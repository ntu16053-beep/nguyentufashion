#!/usr/bin/env node
/**
 * NGUYEN TU FASHION - DAILY SEO BLOG AUTO-PUBLISHER
 * Runs on GitHub Actions every day at 09:00 Asia/Ho_Chi_Minh (02:00 UTC).
 * Publishes the next queued SEO article from data/scheduled_articles.json into data/db.json,
 * automatically updates /sitemap.xml on Vercel deploy, and optionally notifies Telegram.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DB_PATH = path.join(ROOT, 'data', 'db.json');
const QUEUE_PATH = path.join(ROOT, 'data', 'scheduled_articles.json');
const SITE_URL = (process.env.SITE_URL || 'https://www.nguyentufashion.online').replace(/\/+$/, '');
const DRY_RUN = process.argv.includes('--dry-run');

function getVietnamDateParts(date = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  const parts = Object.fromEntries(formatter.formatToParts(date).map(p => [p.type, p.value]));
  return {
    viDate: `${parts.day}/${parts.month}/${parts.year}`,
    isoVn: `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}+07:00`
  };
}

function writeGitHubOutput(kv) {
  const outPath = process.env.GITHUB_OUTPUT;
  if (!outPath) return;
  const lines = Object.entries(kv).map(([k, v]) => `${k}=${String(v).replace(/\r?\n/g, ' ')}`);
  fs.appendFileSync(outPath, lines.join('\n') + '\n', 'utf8');
}

async function sendTelegramNotification(db, article, remainingCount) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN || db.settings?.telegram?.botToken || '';
  const chatId = process.env.TELEGRAM_CHAT_ID || db.settings?.telegram?.chatId || '';
  const enabled = db.settings?.telegram?.enabled !== false;
  if (!botToken || !chatId || !enabled) return;

  const url = `${SITE_URL}/bai-viet/${article.slug}`;
  const text = [
    `📝 <b>ĐÃ TỰ ĐỘNG ĐĂNG BÀI SEO LÚC 9:00 SÁNG</b>`,
    ``,
    `📌 <b>Tiêu đề:</b> ${article.title}`,
    `🔗 <b>Link:</b> ${url}`,
    `📂 <b>Chuyên mục:</b> ${article.categoryName || 'Blog'}`,
    `📦 <b>Kho bài chờ còn lại:</b> ${remainingCount} bài`,
    remainingCount <= 3 ? `⚠️ <i>Kho bài sắp hết, hãy bổ sung thêm bài mới nhé!</i>` : ''
  ].filter(Boolean).join('\n');

  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: false
      }),
      signal: AbortSignal.timeout(8000)
    });
    if (res.ok) {
      console.log('[Telegram] Sent daily publish notification successfully.');
    } else {
      console.warn('[Telegram] Non-OK response:', res.status);
    }
  } catch (err) {
    console.warn('[Telegram] Notification skipped:', err.message);
  }
}

async function main() {
  if (!fs.existsSync(QUEUE_PATH)) {
    console.log('[Auto-Publish] No data/scheduled_articles.json found. Exiting cleanly.');
    writeGitHubOutput({ published: 'false', reason: 'no_queue_file' });
    return;
  }

  const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  const queue = JSON.parse(fs.readFileSync(QUEUE_PATH, 'utf8'));
  db.articles = Array.isArray(db.articles) ? db.articles : [];

  const existingIds = new Set(db.articles.map(a => a.id));
  const existingSlugs = new Set(db.articles.map(a => a.slug));

  const nextIdx = queue.findIndex(item =>
    item &&
    item.status !== 'published' &&
    !existingIds.has(item.id) &&
    !existingSlugs.has(item.slug)
  );

  if (nextIdx === -1) {
    console.log('[Auto-Publish] All queued articles have already been published! Add more articles to data/scheduled_articles.json.');
    writeGitHubOutput({ published: 'false', reason: 'queue_empty', remaining: '0' });
    return;
  }

  const rawItem = queue[nextIdx];
  const { viDate, isoVn } = getVietnamDateParts();

  const articleToPublish = { ...rawItem };
  delete articleToPublish.status;
  delete articleToPublish.publishedAt;
  articleToPublish.publishDate = viDate;
  articleToPublish.createdAt = isoVn;
  articleToPublish.updatedAt = isoVn;

  const remaining = queue.filter((it, i) =>
    i !== nextIdx &&
    it.status !== 'published' &&
    !existingIds.has(it.id) &&
    !existingSlugs.has(it.slug)
  ).length;

  if (DRY_RUN) {
    console.log('[DRY-RUN] Next article ready to publish:');
    console.log('  ID:', articleToPublish.id);
    console.log('  Title:', articleToPublish.title);
    console.log('  URL:', `${SITE_URL}/bai-viet/${articleToPublish.slug}`);
    console.log('  Publish Date (VN):', articleToPublish.publishDate);
    console.log('  Remaining in queue after this:', remaining);
    return;
  }

  db.articles.unshift(articleToPublish);
  queue[nextIdx].status = 'published';
  queue[nextIdx].publishedAt = isoVn;

  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
  fs.writeFileSync(QUEUE_PATH, JSON.stringify(queue, null, 2), 'utf8');

  console.log(`[Auto-Publish] Published ${articleToPublish.id}: "${articleToPublish.title}" (${viDate})`);
  console.log(`[Auto-Publish] Live URL: ${SITE_URL}/bai-viet/${articleToPublish.slug}`);
  console.log(`[Auto-Publish] Remaining queued articles: ${remaining}`);

  writeGitHubOutput({
    published: 'true',
    article_id: articleToPublish.id,
    article_slug: articleToPublish.slug,
    article_title: articleToPublish.title,
    remaining: String(remaining)
  });

  await sendTelegramNotification(db, articleToPublish, remaining);
}

main().catch(err => {
  console.error('[Auto-Publish Error]', err);
  process.exit(1);
});
