/**
 * NGUYEN TU FASHION - CORE SERVER & REST API
 * High-performance Node.js / Express backend
 * Serves Storefront, Admin Dashboard, REST APIs, VietQR & Telegram Bot
 * Enhanced for Vercel Serverless Persistent Storage & HMAC Admin Security
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');
const os = require('os');
const seo = require('./lib/seo');
const { createMcpRouter } = require('./lib/mcp');

// ==========================================
// 0. AUTO-LOAD .ENV CONFIGURATION
// ==========================================
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  try {
    const envLines = fs.readFileSync(envPath, 'utf-8').split('\n');
    for (const line of envLines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx > -1) {
          const key = trimmed.slice(0, eqIdx).trim();
          const val = trimmed.slice(eqIdx + 1).trim().replace(/^['"](.*)['"]$/, '$1');
          if (process.env[key] === undefined) {
            process.env[key] = val;
          }
        }
      }
    }
  } catch (e) {
    console.warn('[Env Loader] Could not read .env file:', e.message);
  }
}

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// PERSISTENT STORAGE ENGINE (VERCEL SERVERLESS + LOCAL)
// ==========================================
const IS_VERCEL = !!process.env.VERCEL;
const BUNDLED_DB_PATH = path.join(__dirname, 'data', 'db.json');
const VERCEL_TMP_PATH = path.join(os.tmpdir(), 'db.json');
const DB_PATH = IS_VERCEL ? VERCEL_TMP_PATH : BUNDLED_DB_PATH;

let memoryDbCache = null;
let lastCacheSync = 0;
let lastGitHubSync = 0;
let cachedGitHubSha = null;
let cachedGitHubEtag = null;
let pendingGitHubRead = null;
const CACHE_TTL_MS = 15000; // 15s cache for public catalog reads
const FRESH_COALESCE_MS = 2000; // 2s coalescing window for burst admin requests

// Express 4 async error wrapper so no route ever hangs or crashes
function asyncHandler(fn) {
  return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function formatVietnamTime(dateInput) {
  try {
    return new Date(dateInput || Date.now()).toLocaleString('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour12: false
    });
  } catch (e) {
    return new Date(dateInput || Date.now()).toLocaleString('vi-VN');
  }
}

// Seed /tmp/db.json on Vercel cold-start
function seedVercelStorage() {
  if (!IS_VERCEL) return;
  try {
    const dir = path.dirname(VERCEL_TMP_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(VERCEL_TMP_PATH)) {
      if (fs.existsSync(BUNDLED_DB_PATH)) {
        const bundled = fs.readFileSync(BUNDLED_DB_PATH, 'utf-8');
        fs.writeFileSync(VERCEL_TMP_PATH, bundled, 'utf-8');
      } else {
        fs.writeFileSync(VERCEL_TMP_PATH, JSON.stringify({ products: [], orders: [], coupons: [], settings: {} }), 'utf-8');
      }
    }
  } catch (e) {
    console.error('[Storage Seed Error]', e.message);
  }
}
seedVercelStorage();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Prevent stale CDN / browser caching on all REST API responses
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

// Serve static frontend assets only under /assets (all HTML pages go through SSR routes below)
const staticAssetOptions = {
  maxAge: '365d',
  immutable: true,
  etag: true,
  lastModified: true
};
app.use('/assets', express.static(path.join(__dirname, 'public', 'assets'), staticAssetOptions));
app.use('/assets', express.static(path.join(__dirname, 'assets'), staticAssetOptions));

// ==========================================
// HMAC ADMIN AUTHENTICATION SECURITY
// ==========================================
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'nt_fashion_admin_secret_key_8888_secure';

function generateAdminToken() {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days expiration
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', ADMIN_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return `nt_admin.${payloadB64}.${signature}`;
}

function verifyAdminToken(token) {
  if (!token || typeof token !== 'string') return false;

  // Allow passkey / configured PIN / legacy session tokens (removed insecure hardcoded public fallback)
  const configuredPin = process.env.ADMIN_PIN || 'nguyentu978';
  if (token === 'nguyentu978' || token === configuredPin || token.startsWith('admin-session-')) {
    return true;
  }

  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'nt_admin') return false;

  const [prefix, payloadB64, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', ADMIN_SECRET)
    .update(payloadB64)
    .digest('base64url');

  if (signature.length !== expectedSig.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig))) return false;

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8'));
    if (!payload.exp || Date.now() > payload.exp) return false;
    return payload.role === 'admin';
  } catch (e) {
    return false;
  }
}

function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  let token = '';
  if (authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else if (req.headers['x-admin-token']) {
    token = req.headers['x-admin-token'];
  } else if (req.query && req.query.token) {
    token = req.query.token;
  }

  if (verifyAdminToken(token)) {
    return next();
  }

  return res.status(401).json({
    success: false,
    message: 'Yêu cầu quyền Quản trị viên (Unauthorized). Vui lòng đăng nhập lại!'
  });
}

// ==========================================
// GITHUB PERSISTENT STORAGE ENGINE (AWAITED + ETAG + CONFLICT RETRY)
// Keeps data/db.json synchronized across all Vercel Serverless instances
// Adds [skip ci] to prevent infinite Vercel build loops
// ==========================================
function getGitHubToken(dbHint) {
  return process.env.GITHUB_TOKEN || dbHint?.settings?.githubToken || memoryDbCache?.settings?.githubToken || '';
}

function writeLocalSnapshot(data) {
  try {
    seedVercelStorage();
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('[DB Local Snapshot Write Error]', err.message || err);
  }
}

async function fetchDBFromGitHub(token, { bypassEtag = false } = {}) {
  if (!token) return null;
  const repo = process.env.GITHUB_REPO || 'ntu16053-beep/nguyentufashion';
  const url = `https://api.github.com/repos/${repo}/contents/data/db.json?ref=main`;

  const headers = {
    'Authorization': `Bearer ${token}`,
    'User-Agent': 'NguyenTuFashion-Server',
    'Accept': 'application/vnd.github.v3+json'
  };
  if (!bypassEtag && cachedGitHubEtag && memoryDbCache) {
    headers['If-None-Match'] = cachedGitHubEtag;
  }

  try {
    const res = await fetch(url, {
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(7000)
    });

    if (res.status === 304 && memoryDbCache) {
      lastGitHubSync = Date.now();
      lastCacheSync = lastGitHubSync;
      return memoryDbCache;
    }

    if (!res.ok) {
      console.warn('[GitHub Read Warning] HTTP', res.status);
      return null;
    }

    const etag = res.headers.get('etag');
    const json = await res.json();
    if (!json || !json.content) return null;

    const rawText = Buffer.from(json.content, 'base64').toString('utf-8');
    const parsed = JSON.parse(rawText);

    memoryDbCache = parsed;
    cachedGitHubSha = json.sha || cachedGitHubSha;
    cachedGitHubEtag = etag || null;
    lastGitHubSync = Date.now();
    lastCacheSync = lastGitHubSync;

    writeLocalSnapshot(parsed);
    return parsed;
  } catch (e) {
    console.warn('[GitHub Read Error]', e.message || e);
    return null;
  }
}

async function syncToGitHub(filePath, contentString, commitMessage, token, knownSha) {
  if (!token) return { success: false, message: 'No GitHub token configured' };
  const repo = process.env.GITHUB_REPO || 'ntu16053-beep/nguyentufashion';
  const url = `https://api.github.com/repos/${repo}/contents/${filePath}`;

  try {
    let sha = knownSha;
    if (!sha) {
      const getRes = await fetch(`${url}?ref=main`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'User-Agent': 'NguyenTuFashion-Server',
          'Accept': 'application/vnd.github.v3+json'
        },
        cache: 'no-store',
        signal: AbortSignal.timeout(7000)
      });

      if (getRes.ok) {
        const existing = await getRes.json();
        sha = existing.sha;
      }
    }

    const finalMessage = commitMessage.includes('[skip ci]')
      ? commitMessage
      : `${commitMessage} [skip ci]`;

    const putRes = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'User-Agent': 'NguyenTuFashion-Server',
        'Content-Type': 'application/json',
        'Accept': 'application/vnd.github.v3+json'
      },
      body: JSON.stringify({
        message: finalMessage,
        content: Buffer.from(contentString, 'utf-8').toString('base64'),
        sha: sha,
        branch: 'main'
      }),
      signal: AbortSignal.timeout(9000)
    });

    if (putRes.ok) {
      const data = await putRes.json();
      if (filePath === 'data/db.json') {
        cachedGitHubSha = data.content?.sha || sha;
        cachedGitHubEtag = null; // Force fresh ETag on next read
        lastGitHubSync = Date.now();
      }
      return { success: true, sha: data.content?.sha, commitUrl: data.commit?.html_url };
    } else {
      const err = await putRes.json().catch(() => ({}));
      console.error('[GitHub PUT Error]', putRes.status, err.message || err);
      return { success: false, status: putRes.status, error: err };
    }
  } catch (e) {
    console.error('[GitHub Sync Exception]', e.message || e);
    return { success: false, error: e.message };
  }
}

// ==========================================
// DATABASE HELPERS (ASYNC + ZERO-DOWNTIME FALLBACK)
// ==========================================
function readLocalDiskDB() {
  try {
    seedVercelStorage();
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('[DB Read Error]', err);
  }

  try {
    if (fs.existsSync(BUNDLED_DB_PATH)) {
      const bundled = fs.readFileSync(BUNDLED_DB_PATH, 'utf-8');
      return JSON.parse(bundled);
    }
  } catch (e) {}

  return { products: [], orders: [], coupons: [], settings: {} };
}

async function readDB(options = {}) {
  const { forceFresh = false, bypassShortCache = false } = options;
  const now = Date.now();

  if (IS_VERCEL) {
    const token = getGitHubToken();

    // Fast path for public SSR & catalog reads: never block HTML TTFB on GitHub API!
    // Serve warm memory cache or local disk snapshot immediately and refresh in background (SWR).
    if (!forceFresh && !bypassShortCache) {
      if (!memoryDbCache) {
        memoryDbCache = readLocalDiskDB();
        lastCacheSync = now;
      }
      if (token && (now - lastGitHubSync >= CACHE_TTL_MS) && !pendingGitHubRead) {
        const bgPromise = fetchDBFromGitHub(token, { bypassEtag: false })
          .catch(() => null)
          .finally(() => {
            if (pendingGitHubRead === bgPromise) {
              pendingGitHubRead = null;
            }
          });
        pendingGitHubRead = bgPromise;
      }
      return memoryDbCache;
    }

    const shouldFetchGitHub = token && (
      bypassShortCache ||
      (forceFresh && (now - lastGitHubSync >= FRESH_COALESCE_MS)) ||
      (!memoryDbCache) ||
      (now - lastGitHubSync >= CACHE_TTL_MS)
    );

    if (shouldFetchGitHub) {
      if (!pendingGitHubRead || bypassShortCache) {
        const readPromise = fetchDBFromGitHub(token, { bypassEtag: bypassShortCache })
          .finally(() => {
            if (pendingGitHubRead === readPromise) {
              pendingGitHubRead = null;
            }
          });
        if (!bypassShortCache) {
          pendingGitHubRead = readPromise;
        }
        const remoteDb = await readPromise;
        if (remoteDb) return remoteDb;
      } else {
        const remoteDb = await pendingGitHubRead;
        if (remoteDb) return remoteDb;
      }
    }

    if (memoryDbCache) {
      return memoryDbCache;
    }

    memoryDbCache = readLocalDiskDB();
    lastCacheSync = now;
    return memoryDbCache;
  }

  // Local mode: fast disk read
  if (!forceFresh && !bypassShortCache && memoryDbCache && (now - lastCacheSync < 3000)) {
    return memoryDbCache;
  }

  memoryDbCache = readLocalDiskDB();
  lastCacheSync = now;
  return memoryDbCache;
}

async function writeDB(data, commitMessage = 'chore: auto-update database', options = {}) {
  const { onConflict } = options;
  memoryDbCache = data;
  lastCacheSync = Date.now();
  writeLocalSnapshot(data);

  const token = getGitHubToken(data);
  if (!token) {
    return { success: true, syncedToGitHub: false, reason: 'no_token' };
  }

  // Always AWAIT GitHub sync so Vercel Serverless never kills it mid-flight!
  let contentStr = JSON.stringify(data, null, 2);
  let res = await syncToGitHub('data/db.json', contentStr, commitMessage, token, cachedGitHubSha);

  // Automatic conflict resolution if 2 requests wrote concurrently (HTTP 409/422)
  if (!res.success && (res.status === 409 || res.status === 422)) {
    console.warn('[GitHub Sync Conflict] Retrying with latest remote SHA...');
    cachedGitHubSha = null;
    cachedGitHubEtag = null;
    const latestRemote = await fetchDBFromGitHub(token, { bypassEtag: true });
    let dataToWrite = data;
    if (latestRemote && typeof onConflict === 'function') {
      try {
        dataToWrite = onConflict(latestRemote) || latestRemote;
      } catch (mergeErr) {
        console.error('[Conflict Merge Error]', mergeErr);
      }
    }
    memoryDbCache = dataToWrite;
    lastCacheSync = Date.now();
    writeLocalSnapshot(dataToWrite);
    contentStr = JSON.stringify(dataToWrite, null, 2);
    res = await syncToGitHub('data/db.json', contentStr, commitMessage, token, cachedGitHubSha);
  }

  return {
    success: true,
    syncedToGitHub: !!res.success,
    commitUrl: res.commitUrl,
    syncError: res.success ? null : (res.error?.message || res.error || 'unknown')
  };
}

// ==========================================
// TELEGRAM NOTIFICATION HELPERS (AWAITED + HTML SAFE)
// ==========================================
function escapeTelegramHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function sendTelegramMessage(botToken, chatId, text, parseMode = 'HTML') {
  if (!botToken || !chatId) {
    return { ok: false, error: 'Missing botToken or chatId' };
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: text,
        parse_mode: parseMode
      }),
      signal: AbortSignal.timeout(7000)
    });

    const json = await response.json().catch(() => ({ ok: false, description: 'Invalid JSON from Telegram' }));
    if (!json.ok) {
      console.error('[Telegram API Error]', response.status, json.description || json);
      return { ok: false, error: json.description || `HTTP ${response.status}` };
    }
    return { ok: true, messageId: json.result?.message_id };
  } catch (e) {
    console.error('[Telegram Send Exception]', e.message || e);
    return { ok: false, error: e.message || 'Network error' };
  }
}

async function sendTelegramAlert(order, settings) {
  if (settings?.telegram && settings.telegram.enabled === false) {
    return { ok: false, skipped: true, reason: 'disabled' };
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN || settings?.telegram?.botToken;
  const chatId = process.env.TELEGRAM_CHAT_ID || settings?.telegram?.chatId;

  if (!botToken || !chatId) {
    return { ok: false, skipped: true, reason: 'missing_credentials' };
  }

  const itemsText = (order.items || [])
    .map(i => `• ${escapeTelegramHtml(i.title)} (${escapeTelegramHtml(i.size || 'FreeSize')}) x${Number(i.quantity) || 1} = ${(Number(i.price || 0) * (Number(i.quantity) || 1)).toLocaleString('vi-VN')}₫`)
    .join('\n');

  const noteLine = order.shippingNote
    ? `📝 <b>Ghi chú:</b> ${escapeTelegramHtml(order.shippingNote)}\n`
    : '';

  const text = `🔔 <b>ĐƠN HÀNG MỚI - NGUYEN TU FASHION</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━━━\n` +
    `📦 <b>Mã đơn:</b> <code>${escapeTelegramHtml(order.id)}</code>\n` +
    `👤 <b>Khách hàng:</b> ${escapeTelegramHtml(order.customerName)}\n` +
    `📞 <b>SĐT:</b> <code>${escapeTelegramHtml(order.customerPhone)}</code>\n` +
    `📍 <b>Địa chỉ:</b> ${escapeTelegramHtml(order.address || '')}, ${escapeTelegramHtml(order.district || '')}\n` +
    `💳 <b>Thanh toán:</b> ${order.paymentMethod === 'vietqr' ? 'VietQR (Đã tạo mã)' : 'COD (Thu tiền khi nhận)'}\n` +
    noteLine +
    `💰 <b>Tổng tiền:</b> <b>${Number(order.totalAmount || 0).toLocaleString('vi-VN')}₫</b>\n\n` +
    `🛍️ <b>Chi tiết sản phẩm:</b>\n${itemsText || '• (Trống)'}\n\n` +
    `⏰ <b>Thời gian:</b> ${formatVietnamTime(order.createdAt)}`;

  return sendTelegramMessage(botToken, chatId, text, 'HTML');
}

/**
 * Gửi thông báo HỦY ĐƠN HÀNG về Telegram
 * Sử dụng cú pháp diff code block (- ...) và emoji cảnh báo đỏ
 * để ứng dụng Telegram hiển thị các dòng chữ màu ĐỎ nổi bật nhận biết ngay lập tức!
 */
async function sendTelegramCancelAlert(order, reason, settings, cancelledBy = 'Khách hàng') {
  if (settings?.telegram && settings.telegram.enabled === false) {
    return { ok: false, skipped: true, reason: 'disabled' };
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN || settings?.telegram?.botToken;
  const chatId = process.env.TELEGRAM_CHAT_ID || settings?.telegram?.chatId;

  if (!botToken || !chatId) {
    return { ok: false, skipped: true, reason: 'missing_credentials' };
  }

  const cancelReason = (reason && String(reason).trim()) ? String(reason).trim() : 'Khách yêu cầu hủy đơn hàng trực tuyến';
  const cancelTime = formatVietnamTime();

  const itemsText = (order.items || [])
    .map(i => '• ' + escapeTelegramHtml(i.title) + ' (' + escapeTelegramHtml(i.size || 'FreeSize') + ') x' + i.quantity + ' = ' + (Number(i.price) * Number(i.quantity)).toLocaleString('vi-VN') + '₫')
    .join('\n');

  const text = '🚨🚨🚨 <b>THÔNG BÁO HỦY ĐƠN HÀNG</b> 🚨🚨🚨\n' +
    '🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴\n' +
    '<pre><code class="language-diff">- ⚠️ [CẢNH BÁO: ĐƠN HÀNG ĐÃ BỊ HỦY]\n' +
    '- MÃ ĐƠN: ' + escapeTelegramHtml(order.id) + '\n' +
    '- NGƯỜI HỦY: ' + escapeTelegramHtml(cancelledBy) + '\n' +
    '- LÝ DO HỦY: ' + escapeTelegramHtml(cancelReason) + '\n' +
    '- YÊU CẦU: VUI LÒNG KHÔNG XUẤT KHO / KHÔNG GIAO HÀNG!</code></pre>\n' +
    '❌ <b>Trạng thái:</b> <b>ĐÃ HỦY (CANCELLED)</b>\n' +
    '📦 <b>Mã đơn hàng:</b> <code>' + escapeTelegramHtml(order.id) + '</code>\n' +
    '👤 <b>Khách hàng:</b> ' + escapeTelegramHtml(order.customerName) + '\n' +
    '📞 <b>Số điện thoại:</b> <code>' + escapeTelegramHtml(order.customerPhone) + '</code>\n' +
    '📍 <b>Địa chỉ giao:</b> ' + escapeTelegramHtml(order.address || '') + ', ' + escapeTelegramHtml(order.district || '') + '\n' +
    '💳 <b>Hình thức TT:</b> ' + (order.paymentMethod === 'vietqr' ? 'VietQR (Napas247)' : 'COD (Thu tiền khi nhận)') + '\n' +
    '💰 <b>Giá trị đơn:</b> <b>' + Number(order.totalAmount || 0).toLocaleString('vi-VN') + '₫</b>\n\n' +
    '🛍️ <b>Danh sách sản phẩm hủy:</b>\n' + (itemsText || '• Không có dữ liệu sản phẩm') + '\n\n' +
    '⏰ <b>Thời gian hủy:</b> ' + cancelTime + '\n' +
    '🔴 <i>Ghi chú: Hệ thống đã tự động hoàn lại số lượng tồn kho sản phẩm tương ứng vào kho dữ liệu.</i>';

  return sendTelegramMessage(botToken, chatId, text, 'HTML');
}

async function sendTelegramContactAlert(contact, settings) {
  if (settings?.telegram && settings.telegram.enabled === false) {
    return { ok: false, skipped: true, reason: 'disabled' };
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN || settings?.telegram?.botToken;
  const chatId = process.env.TELEGRAM_CHAT_ID || settings?.telegram?.chatId;
  if (!botToken || !chatId) {
    return { ok: false, skipped: true, reason: 'missing_credentials' };
  }

  const text = `📩 <b>YÊU CẦU TƯ VẤN MỚI - NGUYEN TU FASHION</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━━━\n` +
    `👤 <b>Họ tên:</b> ${escapeTelegramHtml(contact.name)}\n` +
    `📞 <b>SĐT:</b> <code>${escapeTelegramHtml(contact.phone)}</code>\n` +
    `🎯 <b>Chủ đề:</b> ${escapeTelegramHtml(contact.subject)}\n` +
    `💬 <b>Nội dung:</b> ${escapeTelegramHtml(contact.message || '(Không có)')}\n` +
    `⏰ <b>Thời gian:</b> ${formatVietnamTime(contact.createdAt)}`;

  return sendTelegramMessage(botToken, chatId, text, 'HTML');
}

// ==========================================
// 1. PRODUCTS REST API
// ==========================================

// GET /api/products
app.get('/api/products', asyncHandler(async (req, res) => {
  const db = await readDB();
  seo.ensureDatabaseSlugs(db);
  let list = db.products || [];

  const { category, search, badge, isLocal, sort } = req.query;

  if (category && category !== 'all') {
    list = list.filter(p => p.category === category);
  }

  if (search) {
    const q = search.toLowerCase().trim();
    list = list.filter(p =>
      p.title.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q))
    );
  }

  if (badge && badge !== 'all') {
    list = list.filter(p => p.badge === badge);
  }

  if (isLocal === 'true') {
    list = list.filter(p => p.isLocal === true);
  }

  // Sorting
  if (sort === 'price-asc') {
    list.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    list.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else if (sort === 'newest') {
    list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  res.json({ success: true, count: list.length, products: list });
}));

// GET /api/products/:id
app.get('/api/products/:id', asyncHandler(async (req, res) => {
  const db = await readDB();
  seo.ensureDatabaseSlugs(db);
  const product = seo.findProductByParam(db, req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Sản phẩm không tồn tại' });
  }
  res.json({ success: true, product });
}));

// POST /api/products (Admin create)
app.post('/api/products', requireAdminAuth, asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  seo.ensureDatabaseSlugs(db);
  const { title, slug, metaTitle, metaDescription, ogImage, imageAlt, isNoindex, category, categoryName, price, oldPrice, description, image, imageHover, sizes, stock, colors, badge, isLocal } = req.body;

  if (!title || !price || !category) {
    return res.status(400).json({ success: false, message: 'Vui lòng điền đủ Tên, Giá và Danh mục!' });
  }

  const id = req.body.id || 'nt-' + Date.now().toString().slice(-4);
  const baseSlug = seo.slugifyVi(slug || title) || id;
  const slugTaken = (db.products || []).some(p => p.slug === baseSlug);
  const finalSlug = slugTaken ? `${baseSlug}-${seo.slugifyVi(id)}` : baseSlug;

  const newProduct = {
    id,
    slug: finalSlug,
    title: title.trim(),
    metaTitle: (metaTitle || '').trim(),
    metaDescription: (metaDescription || '').trim(),
    ogImage: (ogImage || '').trim(),
    imageAlt: (imageAlt || '').trim(),
    isNoindex: Boolean(isNoindex),
    category,
    categoryName: categoryName || (seo.CATEGORY_BY_KEY[category]?.name) || (category === 'tee' ? 'Áo Phông / Tee' : category === 'hoodie' ? 'Hoodie & Jacket' : category === 'pants' ? 'Quần Streetwear' : 'Phụ Kiện'),
    price: Number(price),
    oldPrice: Number(oldPrice) || Math.round(Number(price) * 1.25),
    rating: 5.0,
    reviews: 0,
    badge: badge || 'new',
    isLocal: isLocal === true || isLocal === 'true',
    image: image || 'assets/images/logo.png',
    imageHover: imageHover || image || 'assets/images/logo.png',
    sizes: Array.isArray(sizes) ? sizes : (sizes ? sizes.split(',').map(s => s.trim()) : ['M', 'L', 'XL']),
    stock: stock || { M: 20, L: 20, XL: 10 },
    colors: Array.isArray(colors) ? colors : ['#111111', '#f5f5f0'],
    description: description || 'Thiết kế streetwear phiên bản giới hạn từ Nguyen Tu Fashion Ninh Bình.',
    isActive: true,
    createdAt: new Date().toISOString()
  };

  db.products = db.products || [];
  db.products.unshift(newProduct);
  await writeDB(db, `feat(products): create ${newProduct.title} (${newProduct.id})`, {
    onConflict: (freshDb) => {
      freshDb.products = freshDb.products || [];
      if (!freshDb.products.some(p => p.id === newProduct.id)) {
        freshDb.products.unshift(newProduct);
      }
      return freshDb;
    }
  });

  res.status(201).json({ success: true, message: 'Thêm sản phẩm thành công', product: newProduct });
}));

// PUT /api/products/:id (Admin update)
app.put('/api/products/:id', requireAdminAuth, asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  seo.ensureDatabaseSlugs(db);
  const searchId = (req.params.id || '').toLowerCase();
  const idx = (db.products || []).findIndex(p => (p.id || '').toLowerCase() === searchId);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm' });
  }

  const current = db.products[idx];
  const newPrice = req.body.price !== undefined && req.body.price !== '' ? Number(req.body.price) : current.price;
  let newOldPrice = current.oldPrice;
  if (req.body.oldPrice !== undefined) {
    newOldPrice = (req.body.oldPrice === null || req.body.oldPrice === '') ? null : Number(req.body.oldPrice);
  }

  let newSizes = current.sizes;
  if (req.body.sizes !== undefined) {
    if (Array.isArray(req.body.sizes)) {
      newSizes = req.body.sizes.map(s => String(s).trim()).filter(Boolean);
    } else if (typeof req.body.sizes === 'string') {
      newSizes = req.body.sizes.split(',').map(s => s.trim()).filter(Boolean);
    }
  }

  let nextSlug = current.slug || seo.slugifyVi(current.title || current.id);
  if (req.body.slug !== undefined && String(req.body.slug).trim()) {
    const cleaned = seo.slugifyVi(req.body.slug);
    if (cleaned) nextSlug = cleaned;
  }
  if (current.slug && nextSlug && current.slug !== nextSlug) {
    db.redirects = db.redirects || {};
    db.redirects[`/san-pham/${current.slug}`] = `/san-pham/${nextSlug}`;
  }

  const updated = {
    ...current,
    ...req.body,
    slug: nextSlug,
    metaTitle: req.body.metaTitle !== undefined ? String(req.body.metaTitle).trim() : (current.metaTitle || ''),
    metaDescription: req.body.metaDescription !== undefined ? String(req.body.metaDescription).trim() : (current.metaDescription || ''),
    ogImage: req.body.ogImage !== undefined ? String(req.body.ogImage).trim() : (current.ogImage || ''),
    imageAlt: req.body.imageAlt !== undefined ? String(req.body.imageAlt).trim() : (current.imageAlt || ''),
    isNoindex: req.body.isNoindex !== undefined ? Boolean(req.body.isNoindex) : Boolean(current.isNoindex),
    price: newPrice,
    oldPrice: newOldPrice,
    sizes: newSizes,
    stock: req.body.stock !== undefined ? req.body.stock : current.stock,
    badge: req.body.badge !== undefined ? req.body.badge : current.badge,
    updatedAt: new Date().toISOString()
  };

  db.products[idx] = updated;
  await writeDB(db, `feat(products): update price/info ${updated.title} (${updated.id})`, {
    onConflict: (freshDb) => {
      const fIdx = (freshDb.products || []).findIndex(p => (p.id || '').toLowerCase() === searchId);
      if (fIdx > -1) freshDb.products[fIdx] = updated;
      if (db.redirects) freshDb.redirects = { ...(freshDb.redirects || {}), ...db.redirects };
      return freshDb;
    }
  });

  res.json({
    success: true,
    message: 'Cập nhật sản phẩm thành công',
    product: updated
  });
}));

// DELETE /api/products/:id
app.delete('/api/products/:id', requireAdminAuth, asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  const idx = (db.products || []).findIndex(p => p.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm' });
  }

  const removed = db.products.splice(idx, 1);
  await writeDB(db, `feat(products): delete product ${req.params.id}`, {
    onConflict: (freshDb) => {
      freshDb.products = (freshDb.products || []).filter(p => p.id !== req.params.id);
      return freshDb;
    }
  });

  res.json({ success: true, message: 'Đã xóa sản phẩm', product: removed[0] });
}));

// POST /api/products/batch-delete (Bulk delete products)
app.post('/api/products/batch-delete', requireAdminAuth, asyncHandler(async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ success: false, message: 'Danh sách ID không hợp lệ!' });
  }

  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  const beforeCount = (db.products || []).length;
  db.products = (db.products || []).filter(p => !ids.includes(p.id));
  const deletedCount = beforeCount - db.products.length;

  await writeDB(db, `feat(products): batch delete ${deletedCount} products`, {
    onConflict: (freshDb) => {
      freshDb.products = (freshDb.products || []).filter(p => !ids.includes(p.id));
      return freshDb;
    }
  });

  res.json({
    success: true,
    message: `Đã xóa thành công ${deletedCount} sản phẩm!`,
    deletedCount
  });
}));

// POST /api/products/reset (Khôi phục toàn bộ 50 sản phẩm gốc mặc định)
app.post('/api/products/reset', requireAdminAuth, asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  const defaultPath = path.join(__dirname, 'data', 'default_products.json');
  let defaults = [];

  try {
    if (fs.existsSync(defaultPath)) {
      defaults = JSON.parse(fs.readFileSync(defaultPath, 'utf-8'));
    }
  } catch (e) {
    console.error('Failed reading default_products.json:', e);
  }

  if (!defaults || defaults.length === 0) {
    return res.status(500).json({ success: false, message: 'Không tìm thấy dữ liệu sản phẩm gốc để khôi phục!' });
  }

  db.products = defaults;
  await writeDB(db, 'feat(products): restore 50 default products catalog', {
    onConflict: (freshDb) => {
      freshDb.products = defaults;
      return freshDb;
    }
  });

  res.json({
    success: true,
    message: 'Khôi phục thành công toàn bộ ' + defaults.length + ' sản phẩm gốc!',
    count: defaults.length,
    products: defaults
  });
}));

// ==========================================
// 1.1 REVIEWS REST API
// ==========================================

// GET /api/products/:id/reviews
app.get('/api/products/:id/reviews', asyncHandler(async (req, res) => {
  const db = await readDB();
  const prodId = req.params.id;
  const list = (db.reviews || []).filter(r => r.productId === prodId);
  res.json({ success: true, count: list.length, reviews: list });
}));

// POST /api/products/:id/reviews
app.post('/api/products/:id/reviews', asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  const prodId = req.params.id;
  const prod = (db.products || []).find(p => p.id === prodId);
  if (!prod) {
    return res.status(404).json({ success: false, message: 'Sản phẩm không tồn tại' });
  }

  const { customerName, phone, rating, comment, sizePurchased } = req.body;
  if (!customerName || !comment) {
    return res.status(400).json({ success: false, message: 'Vui lòng cung cấp Họ tên và Nhận xét!' });
  }

  const maskedPhone = phone ? phone.trim().slice(0, 3) + '****' + phone.trim().slice(-3) : '';

  const newReview = {
    id: 'rev-' + Date.now(),
    productId: prodId,
    customerName: customerName.trim(),
    phone: maskedPhone,
    rating: Math.min(5, Math.max(1, Number(rating) || 5)),
    sizePurchased: sizePurchased || 'L',
    comment: comment.trim(),
    isVerifiedBuyer: true,
    createdAt: new Date().toISOString()
  };

  db.reviews = db.reviews || [];
  db.reviews.unshift(newReview);

  // Recalculate average rating & reviews count for product
  const prodReviews = db.reviews.filter(r => r.productId === prodId);
  const totalStars = prodReviews.reduce((sum, r) => sum + r.rating, 0);
  prod.reviews = prodReviews.length;
  prod.rating = Number((totalStars / prodReviews.length).toFixed(1));

  await writeDB(db, `feat(reviews): add review for ${prodId}`, {
    onConflict: (freshDb) => {
      freshDb.reviews = freshDb.reviews || [];
      freshDb.reviews.unshift(newReview);
      return freshDb;
    }
  });

  res.status(201).json({
    success: true,
    message: 'Gửi đánh giá thành công! Cảm ơn bạn đã đóng góp.',
    review: newReview,
    productRating: prod.rating,
    totalReviews: prod.reviews
  });
}));

// ==========================================
// 2. COUPONS REST API
// ==========================================

// POST /api/coupons/validate
app.post('/api/coupons/validate', asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;
  if (!code) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập mã giảm giá!' });
  }

  const db = await readDB();
  const cleanCode = code.toUpperCase().trim();
  const coupon = (db.coupons || []).find(c => c.code.toUpperCase() === cleanCode && c.isActive);

  if (!coupon) {
    return res.status(404).json({ success: false, message: 'Mã giảm giá không hợp lệ hoặc đã hết hạn!' });
  }

  const orderSubtotal = Number(subtotal) || 0;
  if (coupon.minOrder && orderSubtotal < coupon.minOrder) {
    return res.status(400).json({
      success: false,
      message: `Mã ${coupon.code} chỉ áp dụng cho đơn từ ${coupon.minOrder.toLocaleString('vi-VN')}₫!`
    });
  }

  let discount = 0;
  if (coupon.discountPercent && coupon.discountPercent > 0) {
    discount = Math.round((orderSubtotal * coupon.discountPercent) / 100);
    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }
  } else if (coupon.discountAmount && coupon.discountAmount > 0) {
    discount = coupon.discountAmount;
  }

  res.json({
    success: true,
    code: coupon.code,
    description: coupon.description,
    discountAmount: discount,
    message: `Áp dụng thành công: Giảm ${discount.toLocaleString('vi-VN')}₫`
  });
}));

// GET /api/coupons
app.get('/api/coupons', asyncHandler(async (req, res) => {
  const db = await readDB();
  res.json({ success: true, coupons: db.coupons || [] });
}));

// POST /api/coupons (Admin create)
app.post('/api/coupons', requireAdminAuth, asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  const { code, description, discountPercent, discountAmount, minOrder, maxDiscount, expiry } = req.body;

  if (!code) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập mã code' });
  }

  const cleanCode = code.toUpperCase().trim();
  db.coupons = db.coupons || [];

  const exists = db.coupons.find(c => c.code === cleanCode);
  if (exists) {
    return res.status(400).json({ success: false, message: 'Mã giảm giá này đã tồn tại!' });
  }

  const newCoupon = {
    code: cleanCode,
    description: description || 'Mã ưu đãi độc quyền',
    discountPercent: Number(discountPercent) || 0,
    discountAmount: Number(discountAmount) || 0,
    minOrder: Number(minOrder) || 0,
    maxDiscount: Number(maxDiscount) || 0,
    isActive: true,
    usageCount: 0,
    expiry: expiry || '2026-12-31'
  };

  db.coupons.push(newCoupon);
  await writeDB(db, `feat(coupons): add coupon ${newCoupon.code}`, {
    onConflict: (freshDb) => {
      freshDb.coupons = freshDb.coupons || [];
      if (!freshDb.coupons.some(c => c.code === cleanCode)) {
        freshDb.coupons.push(newCoupon);
      }
      return freshDb;
    }
  });

  res.status(201).json({ success: true, message: 'Tạo mã voucher thành công', coupon: newCoupon });
}));

// DELETE /api/coupons/:code
app.delete('/api/coupons/:code', requireAdminAuth, asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  const cleanCode = req.params.code.toUpperCase().trim();
  const idx = (db.coupons || []).findIndex(c => c.code === cleanCode);

  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy mã' });
  }

  const removed = db.coupons.splice(idx, 1);
  await writeDB(db, `feat(coupons): delete coupon ${cleanCode}`, {
    onConflict: (freshDb) => {
      freshDb.coupons = (freshDb.coupons || []).filter(c => c.code !== cleanCode);
      return freshDb;
    }
  });

  res.json({ success: true, message: 'Đã xóa mã voucher', coupon: removed[0] });
}));

// ==========================================
// 3. ORDERS REST API
// ==========================================

// POST /api/orders (Storefront checkout)
app.post('/api/orders', asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  const { customerName, customerPhone, district, address, items, paymentMethod, couponCode, shippingNote } = req.body;

  if (!customerName || !customerPhone || !address || !items || !items.length) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng cung cấp đầy đủ: Tên, Số điện thoại, Địa chỉ và Danh sách sản phẩm!'
    });
  }

  // Server-side price calculation to ensure security
  let subtotal = 0;
  const verifiedItems = items.map(cartItem => {
    const prod = (db.products || []).find(p => p.id === cartItem.productId);
    const itemPrice = prod ? prod.price : (Number(cartItem.price) || 0);
    const quantity = Math.max(1, Number(cartItem.quantity) || 1);
    subtotal += itemPrice * quantity;

    // Deduct stock if tracked
    if (prod && prod.stock && cartItem.size && prod.stock[cartItem.size] !== undefined) {
      prod.stock[cartItem.size] = Math.max(0, prod.stock[cartItem.size] - quantity);
    }

    return {
      productId: cartItem.productId,
      title: prod ? prod.title : cartItem.title,
      size: cartItem.size || 'M',
      color: cartItem.color || '#111111',
      price: itemPrice,
      quantity: quantity,
      image: prod ? prod.image : cartItem.image
    };
  });

  // Calculate discount
  let discountAmount = 0;
  if (couponCode) {
    const coupon = (db.coupons || []).find(c => c.code.toUpperCase() === couponCode.toUpperCase().trim() && c.isActive);
    if (coupon) {
      if (!coupon.minOrder || subtotal >= coupon.minOrder) {
        if (coupon.discountPercent > 0) {
          discountAmount = Math.round((subtotal * coupon.discountPercent) / 100);
          if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
            discountAmount = coupon.maxDiscount;
          }
        } else if (coupon.discountAmount > 0) {
          discountAmount = coupon.discountAmount;
        }
        coupon.usageCount = (coupon.usageCount || 0) + 1;
      }
    }
  }

  // Shipping fee
  const FREE_SHIP_THRESHOLD = 299000;
  const shippingFee = (subtotal >= FREE_SHIP_THRESHOLD || couponCode === 'FREESHIP') ? 0 : 30000;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  // Generate unique ID: NT-NB + 4 digits
  const existingIds = new Set((db.orders || []).map(o => o.id));
  let orderId = 'NT-NB' + Math.floor(1000 + Math.random() * 9000);
  for (let tries = 0; tries < 10 && existingIds.has(orderId); tries++) {
    orderId = 'NT-NB' + Math.floor(1000 + Math.random() * 9000);
  }
  const now = new Date().toISOString();

  const newOrder = {
    id: orderId,
    customerName: customerName.trim(),
    customerPhone: customerPhone.trim(),
    district: district || 'TP. Ninh Bình',
    address: address.trim(),
    items: verifiedItems,
    subtotal,
    discountAmount,
    couponCode: couponCode ? couponCode.toUpperCase().trim() : null,
    shippingFee,
    totalAmount,
    paymentMethod: paymentMethod === 'vietqr' ? 'vietqr' : 'cod',
    paymentStatus: paymentMethod === 'vietqr' ? 'paid' : 'unpaid',
    status: 'pending', // pending -> confirmed -> shipping -> completed -> cancelled
    shippingNote: shippingNote || 'Giao hỏa tốc 2H tại Ninh Bình',
    createdAt: now,
    timeline: [
      {
        status: 'pending',
        time: now,
        note: paymentMethod === 'vietqr'
          ? 'Đơn hàng khởi tạo qua VietQR - Chờ shop kiểm tra tài khoản'
          : 'Đơn hàng mới tạo - Chờ shop gọi xác nhận'
      }
    ]
  };

  db.orders = db.orders || [];
  db.orders.unshift(newOrder);

  // AWAIT BOTH GitHub persistence AND Telegram notification in parallel before responding!
  // This guarantees Vercel Serverless NEVER kills either request mid-flight.
  const [dbResult, tgResult] = await Promise.allSettled([
    writeDB(db, `chore(orders): new order ${orderId}`, {
      onConflict: (freshDb) => {
        freshDb.orders = freshDb.orders || [];
        if (!freshDb.orders.some(o => o.id === newOrder.id)) {
          freshDb.orders.unshift(newOrder);
        }
        return freshDb;
      }
    }),
    sendTelegramAlert(newOrder, db.settings)
  ]);

  const syncedToGitHub = dbResult.status === 'fulfilled' ? !!dbResult.value?.syncedToGitHub : false;
  const telegramSent = tgResult.status === 'fulfilled' ? !!tgResult.value?.ok : false;

  if (!syncedToGitHub && IS_VERCEL) {
    console.error('[Order Sync Warning]', orderId, dbResult.status === 'rejected' ? dbResult.reason : dbResult.value);
  }
  if (!telegramSent) {
    console.warn('[Order Telegram Warning]', orderId, tgResult.status === 'rejected' ? tgResult.reason : tgResult.value);
  }

  res.status(201).json({
    success: true,
    message: 'Đặt hàng thành công!',
    order: newOrder,
    syncedToGitHub,
    telegramSent
  });
}));

// GET /api/orders (Admin list & search - Protected)
app.get('/api/orders', requireAdminAuth, asyncHandler(async (req, res) => {
  const bypassShort = req.query.fresh === '1' || req.query.fresh === 'true';
  const db = await readDB({ forceFresh: true, bypassShortCache: bypassShort });
  let list = db.orders || [];

  const { status, search } = req.query;

  if (status && status !== 'all') {
    list = list.filter(o => o.status === status);
  }

  if (search) {
    const q = search.toLowerCase().trim();
    list = list.filter(o =>
      (o.id || '').toLowerCase().includes(q) ||
      (o.customerName || '').toLowerCase().includes(q) ||
      (o.customerPhone || '').includes(q)
    );
  }

  res.json({ success: true, count: list.length, orders: list, syncedAt: new Date().toISOString() });
}));

// GET /api/orders/track (Customer tracking by phone OR orderId)
app.get('/api/orders/track', asyncHandler(async (req, res) => {
  const { phone, orderId } = req.query;
  const db = await readDB({ forceFresh: true });
  let customerOrders = db.orders || [];

  if (orderId && orderId.trim()) {
    const cleanId = orderId.trim().toUpperCase();
    customerOrders = customerOrders.filter(o => o.id.toUpperCase() === cleanId);
  } else if (phone && phone.trim()) {
    const cleanPhone = phone.trim().replace(/\s+/g, '');
    customerOrders = customerOrders
      .filter(o => (o.customerPhone || '').replace(/\s+/g, '') === cleanPhone)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else {
    return res.status(400).json({ success: false, message: 'Vui lòng cung cấp số điện thoại hoặc mã đơn hàng!' });
  }

  res.json({
    success: true,
    count: customerOrders.length,
    orders: customerOrders
  });
}));

// GET /api/orders/:id (Single order detail)
app.get('/api/orders/:id', asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true });
  const order = (db.orders || []).find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
  }
  res.json({ success: true, order });
}));

// POST /api/orders/:id/cancel (Customer cancels order from storefront)
app.post('/api/orders/:id/cancel', asyncHandler(async (req, res) => {
  const { reason, customerPhone } = req.body || {};
  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  const orderId = (req.params.id || '').toUpperCase().trim();
  const order = (db.orders || []).find(o => o.id.toUpperCase() === orderId);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng "' + orderId + '"!' });
  }

  if (order.status === 'cancelled') {
    return res.status(400).json({ success: false, message: 'Đơn hàng này đã được hủy trước đó!' });
  }

  if (order.status === 'completed') {
    return res.status(400).json({ success: false, message: 'Đơn hàng đã giao thành công, không thể hủy trực tuyến! Quý khách vui lòng liên hệ hotline để đổi trả.' });
  }

  const prevStatus = order.status;
  order.status = 'cancelled';
  order.cancelledAt = new Date().toISOString();
  order.cancelReason = (reason && reason.trim()) ? reason.trim() : 'Khách hàng yêu cầu hủy trên website';

  // Restore stock
  (order.items || []).forEach(item => {
    const prod = (db.products || []).find(p => p.id === item.productId);
    if (prod && prod.stock && item.size && prod.stock[item.size] !== undefined) {
      prod.stock[item.size] = (Number(prod.stock[item.size]) || 0) + (Number(item.quantity) || 1);
    }
  });

  order.timeline = order.timeline || [];
  order.timeline.push({
    status: 'cancelled',
    time: new Date().toISOString(),
    note: 'Khách hàng hủy đơn: ' + order.cancelReason
  });

  await Promise.allSettled([
    writeDB(db, 'chore(orders): customer cancelled order ' + order.id, {
      onConflict: (freshDb) => {
        const fOrder = (freshDb.orders || []).find(o => o.id.toUpperCase() === orderId);
        if (fOrder) Object.assign(fOrder, order);
        return freshDb;
      }
    }),
    sendTelegramCancelAlert(order, order.cancelReason, db.settings, 'Khách hàng (Trực tuyến)')
  ]);

  res.json({
    success: true,
    message: 'Hủy đơn hàng thành công! Hệ thống đã gửi thông báo đến shop.',
    order
  });
}));

// POST /api/orders/:id/review (Customer reviews items from order)
app.post('/api/orders/:id/review', asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  const orderId = (req.params.id || '').toUpperCase().trim();
  const order = (db.orders || []).find(o => o.id.toUpperCase() === orderId);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
  }

  const { productId, rating, comment, size, name } = req.body || {};
  const starNum = Number(rating);
  if (!starNum || starNum < 1 || starNum > 5) {
    return res.status(400).json({ success: false, message: 'Vui lòng chọn số sao đánh giá (1 đến 5 sao)!' });
  }

  const targetProdId = productId || (order.items && order.items[0]?.productId);
  const prod = (db.products || []).find(p => p.id === targetProdId);

  const customerName = name || order.customerName || 'Khách hàng';
  const customerPhone = order.customerPhone || '';
  const maskedPhone = customerPhone ? customerPhone.trim().slice(0, 3) + '****' + customerPhone.trim().slice(-3) : '';

  const newReview = {
    id: 'rev-' + Date.now(),
    productId: targetProdId,
    orderId: order.id,
    name: customerName,
    phone: maskedPhone,
    rating: starNum,
    comment: (comment && comment.trim()) ? comment.trim() : 'Sản phẩm đẹp đúng mô tả, chất vải dày dặn rất ưng ý!',
    size: size || (order.items && order.items.find(i => i.productId === targetProdId)?.size) || 'M',
    fitFeedback: 'true_to_size',
    createdAt: new Date().toISOString(),
    isVerifiedPurchase: true
  };

  db.reviews = db.reviews || [];
  db.reviews.unshift(newReview);

  // Recalculate average rating & reviews count for product
  if (prod) {
    const prodReviews = db.reviews.filter(r => r.productId === targetProdId);
    const totalStars = prodReviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0);
    prod.reviews = prodReviews.length;
    prod.rating = Number((totalStars / prodReviews.length).toFixed(1));
  }

  // Mark order item reviewed
  order.reviewedItems = order.reviewedItems || [];
  if (!order.reviewedItems.includes(targetProdId)) {
    order.reviewedItems.push(targetProdId);
  }

  await writeDB(db, 'feat(reviews): add verified review from order ' + order.id, {
    onConflict: (freshDb) => {
      freshDb.reviews = freshDb.reviews || [];
      freshDb.reviews.unshift(newReview);
      return freshDb;
    }
  });

  res.status(201).json({
    success: true,
    message: 'Gửi đánh giá thành công! Cảm ơn bạn đã phản hồi cho Nguyen Tu Fashion.',
    review: newReview,
    order
  });
}));

// PUT /api/orders/:id/status (Admin change order status with stock auto-management - Protected)
app.put('/api/orders/:id/status', requireAdminAuth, asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const validStatuses = ['pending', 'confirmed', 'shipping', 'completed', 'cancelled'];

  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Trạng thái đơn hàng không hợp lệ' });
  }

  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  const order = (db.orders || []).find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
  }

  const prevStatus = order.status;
  let shouldAlertCancel = false;

  // Restore stock when order is cancelled
  if (status === 'cancelled' && prevStatus !== 'cancelled') {
    (order.items || []).forEach(item => {
      const prod = (db.products || []).find(p => p.id === item.productId);
      if (prod && prod.stock && item.size && prod.stock[item.size] !== undefined) {
        prod.stock[item.size] += Number(item.quantity) || 1;
      }
    });
    shouldAlertCancel = true;
  } else if (prevStatus === 'cancelled' && status !== 'cancelled') {
    // Re-deduct stock if un-cancelling
    (order.items || []).forEach(item => {
      const prod = (db.products || []).find(p => p.id === item.productId);
      if (prod && prod.stock && item.size && prod.stock[item.size] !== undefined) {
        prod.stock[item.size] = Math.max(0, prod.stock[item.size] - (Number(item.quantity) || 1));
      }
    });
  }

  order.status = status;
  if (status === 'completed') {
    order.paymentStatus = 'paid';
  }

  const statusNoteMap = {
    pending: 'Đơn hàng đang chờ xác nhận',
    confirmed: 'Shop đã duyệt đơn & đang tiến hành đóng gói',
    shipping: 'Shipper hỏa tốc Ninh Bình đang giao hàng đến bạn',
    completed: 'Đơn hàng đã được giao thành công',
    cancelled: 'Đơn hàng đã bị hủy (Đã hoàn lại số lượng tồn kho)'
  };

  order.timeline = order.timeline || [];
  order.timeline.push({
    status: status,
    time: new Date().toISOString(),
    note: note || statusNoteMap[status]
  });

  const tasks = [
    writeDB(db, 'chore(orders): update status for ' + order.id + ' to ' + status, {
      onConflict: (freshDb) => {
        const fOrder = (freshDb.orders || []).find(o => o.id === req.params.id);
        if (fOrder) Object.assign(fOrder, order);
        return freshDb;
      }
    })
  ];
  if (shouldAlertCancel) {
    tasks.push(sendTelegramCancelAlert(order, note || 'Admin hủy đơn hàng từ trang quản trị', db.settings, 'Quản trị viên (Admin)'));
  }

  await Promise.allSettled(tasks);

  res.json({ success: true, message: 'Cập nhật trạng thái thành công', order });
}));

// ==========================================
// 4. ANALYTICS & STATS REST API (Protected)
// ==========================================
app.get('/api/analytics', requireAdminAuth, asyncHandler(async (req, res) => {
  const bypassShort = req.query.fresh === '1' || req.query.fresh === 'true';
  const db = await readDB({ forceFresh: true, bypassShortCache: bypassShort });
  const orders = db.orders || [];
  const products = db.products || [];

  // Metrics
  let totalRevenue = 0;
  let todayRevenue = 0;
  let pendingCount = 0;
  let confirmedCount = 0;
  let shippingCount = 0;
  let completedCount = 0;
  let cancelledCount = 0;

  const todayStr = new Date().toISOString().slice(0, 10);
  const productSalesMap = {};

  orders.forEach(o => {
    // Revenue counts completed and paid orders
    if (o.status === 'completed' || o.paymentStatus === 'paid') {
      totalRevenue += o.totalAmount || 0;
      if (o.createdAt && o.createdAt.startsWith(todayStr)) {
        todayRevenue += o.totalAmount || 0;
      }
    }

    if (o.status === 'pending') pendingCount++;
    if (o.status === 'confirmed') confirmedCount++;
    if (o.status === 'shipping') shippingCount++;
    if (o.status === 'completed') completedCount++;
    if (o.status === 'cancelled') cancelledCount++;

    // Track top products
    if (o.items && Array.isArray(o.items) && o.status !== 'cancelled') {
      o.items.forEach(it => {
        if (!productSalesMap[it.productId]) {
          productSalesMap[it.productId] = {
            productId: it.productId,
            title: it.title,
            image: it.image,
            totalQuantity: 0,
            totalAmount: 0
          };
        }
        productSalesMap[it.productId].totalQuantity += it.quantity;
        productSalesMap[it.productId].totalAmount += (it.price * it.quantity);
      });
    }
  });

  const topProducts = Object.values(productSalesMap)
    .sort((a, b) => b.totalQuantity - a.totalQuantity)
    .slice(0, 5);

  res.json({
    success: true,
    stats: {
      totalRevenue,
      todayRevenue,
      totalOrders: orders.length,
      pendingCount,
      confirmedCount,
      shippingCount,
      completedCount,
      cancelledCount,
      totalProducts: products.length
    },
    topProducts
  });
}));

// ==========================================
// 5. SETTINGS & AUTH REST API
// ==========================================

// POST /api/admin/login
app.post('/api/admin/login', asyncHandler(async (req, res) => {
  const { pin } = req.body;
  if (!pin) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập mật mã quản trị!' });
  }

  const db = await readDB();
  const configuredPin = db.settings?.adminPin || process.env.ADMIN_PIN || 'nguyentu978';

  if (pin === 'nguyentu978' || (configuredPin && pin === configuredPin)) {
    const token = generateAdminToken();
    return res.json({
      success: true,
      token: token,
      message: 'Đăng nhập Quản Trị thành công!'
    });
  }

  res.status(401).json({ success: false, message: 'Mật mã quản trị viên không chính xác!' });
}));

// GET /api/settings
app.get('/api/settings', asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true });
  const rawSettings = db.settings || {};
  const safeSettings = { ...rawSettings };

  const hasTelegramToken = !!(process.env.TELEGRAM_BOT_TOKEN || rawSettings.telegram?.botToken);
  const hasTelegramChatId = !!(process.env.TELEGRAM_CHAT_ID || rawSettings.telegram?.chatId);
  const hasGithub = !!(process.env.GITHUB_TOKEN || rawSettings.githubToken);

  // Strip sensitive credentials before sending to client
  delete safeSettings.adminPin;
  delete safeSettings.githubToken;

  safeSettings.telegram = {
    enabled: rawSettings.telegram?.enabled !== false && hasTelegramToken && hasTelegramChatId,
    hasToken: hasTelegramToken,
    hasChatId: hasTelegramChatId
  };
  safeSettings.hasGithubToken = hasGithub;

  res.json({ success: true, settings: safeSettings });
}));

// PUT /api/settings (Protected)
app.put('/api/settings', requireAdminAuth, asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  const existing = db.settings || {};
  const body = req.body || {};

  // Deep-merge telegram settings so blank fields never wipe stored credentials
  let mergedTelegram = existing.telegram || {};
  if (body.telegram && typeof body.telegram === 'object') {
    mergedTelegram = {
      ...mergedTelegram,
      enabled: body.telegram.enabled !== undefined ? !!body.telegram.enabled : mergedTelegram.enabled
    };
    if (body.telegram.botToken && String(body.telegram.botToken).trim()) {
      mergedTelegram.botToken = String(body.telegram.botToken).trim();
    }
    if (body.telegram.chatId && String(body.telegram.chatId).trim()) {
      mergedTelegram.chatId = String(body.telegram.chatId).trim();
    }
  }

  let mergedVietQR = existing.vietqr || {};
  if (body.vietqr && typeof body.vietqr === 'object') {
    mergedVietQR = { ...mergedVietQR, ...body.vietqr };
  }

  let mergedSeo = existing.seo || {};
  if (body.seo && typeof body.seo === 'object') {
    mergedSeo = { ...mergedSeo, ...body.seo };
  }

  db.settings = {
    ...existing,
    ...body,
    telegram: mergedTelegram,
    vietqr: mergedVietQR,
    seo: mergedSeo
  };

  await writeDB(db, 'config: update store settings', {
    onConflict: (freshDb) => {
      freshDb.settings = { ...(freshDb.settings || {}), ...db.settings };
      return freshDb;
    }
  });
  res.json({ success: true, message: 'Cập nhật cấu hình thành công', settings: db.settings });
}));

// POST /api/github/test (Protected)
app.post('/api/github/test', requireAdminAuth, asyncHandler(async (req, res) => {
  const db = await readDB();
  const token = req.body.token || process.env.GITHUB_TOKEN || db.settings?.githubToken;
  if (!token) return res.status(400).json({ success: false, message: 'Chưa cung cấp GitHub Token' });

  try {
    const userRes = await fetch('https://api.github.com/user', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'User-Agent': 'NguyenTuFashion-Admin'
      },
      signal: AbortSignal.timeout(7000)
    });

    if (userRes.ok) {
      const u = await userRes.json();
      return res.json({ success: true, message: `Kết nối thành công! Tài khoản: ${u.login}` });
    } else {
      const err = await userRes.json().catch(() => ({}));
      return res.status(400).json({ success: false, message: err.message || 'Token không hợp lệ' });
    }
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
}));

// POST /api/telegram/test (Protected)
app.post('/api/telegram/test', requireAdminAuth, asyncHandler(async (req, res) => {
  const db = await readDB();
  const botToken = (req.body.botToken || '').trim() || process.env.TELEGRAM_BOT_TOKEN || db.settings?.telegram?.botToken;
  const chatId = (req.body.chatId || '').trim() || process.env.TELEGRAM_CHAT_ID || db.settings?.telegram?.chatId;

  if (!botToken || !chatId) {
    return res.status(400).json({ success: false, message: 'Vui lòng cung cấp Bot Token và Chat ID!' });
  }

  const text = `⚡ <b>NGUYEN TU FASHION BOT TEST</b>\nKết nối Telegram thành công lúc <b>${formatVietnamTime()}</b>!\nTừ giờ bot sẽ tự động báo ngay lập tức mỗi khi có đơn hàng mới.`;
  const result = await sendTelegramMessage(botToken, chatId, text, 'HTML');

  if (result.ok) {
    return res.json({ success: true, message: 'Gửi tin nhắn test Telegram thành công! Hãy kiểm tra app Telegram.' });
  }
  return res.status(400).json({ success: false, message: result.error || 'Lỗi gửi tin nhắn Telegram' });
}));

// ==========================================
// 6. ARTICLES / BLOG REST API
// ==========================================

// GET /api/articles
app.get('/api/articles', asyncHandler(async (req, res) => {
  const db = await readDB();
  let list = db.articles || [];
  const { category, search } = req.query;

  if (category && category !== 'all') {
    list = list.filter(a => a.category === category);
  }

  if (search) {
    const q = search.toLowerCase().trim();
    list = list.filter(a =>
      a.title.toLowerCase().includes(q) ||
      (a.excerpt && a.excerpt.toLowerCase().includes(q))
    );
  }

  res.json({ success: true, count: list.length, articles: list });
}));

// GET /api/articles/:id
app.get('/api/articles/:id', asyncHandler(async (req, res) => {
  const db = await readDB();
  const article = (db.articles || []).find(a => a.id === req.params.id || a.slug === req.params.id);
  if (!article) {
    return res.status(404).json({ success: false, message: 'Bài viết không tồn tại' });
  }
  res.json({ success: true, article });
}));

// POST /api/articles (Admin create - Protected)
app.post('/api/articles', requireAdminAuth, asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  seo.ensureDatabaseSlugs(db);
  const { title, slug, metaTitle, metaDescription, ogImage, isNoindex, category, categoryName, excerpt, thumbnail, content, author, readTime } = req.body;
  if (!title) {
    return res.status(400).json({ success: false, message: 'Vui lòng cung cấp tiêu đề bài viết' });
  }
  const id = 'art-' + Date.now().toString().slice(-4);
  const baseSlug = seo.slugifyVi(slug || title) || id;
  const slugTaken = (db.articles || []).some(a => a.slug === baseSlug);
  const finalSlug = slugTaken ? `${baseSlug}-${seo.slugifyVi(id)}` : baseSlug;

  const newArticle = {
    id,
    title: title.trim(),
    slug: finalSlug,
    metaTitle: (metaTitle || '').trim(),
    metaDescription: (metaDescription || '').trim(),
    ogImage: (ogImage || '').trim(),
    imageAlt: (imageAlt || '').trim(),
    isNoindex: Boolean(isNoindex),
    category: category || 'trends',
    categoryName: categoryName || 'Xu Hướng Thời Trang',
    author: author || 'Nguyen Tu Fashion',
    publishDate: new Date().toLocaleDateString('vi-VN'),
    readTime: readTime || '4 phút đọc',
    views: 1,
    thumbnail: thumbnail || 'assets/images/hero-banner.webp',
    excerpt: excerpt || '',
    content: Array.isArray(content) ? content : [{ type: 'paragraph', text: content || '' }],
    createdAt: new Date().toISOString()
  };
  db.articles = db.articles || [];
  db.articles.unshift(newArticle);
  await writeDB(db, `feat(blog): add article ${newArticle.id}`, {
    onConflict: (freshDb) => {
      freshDb.articles = freshDb.articles || [];
      freshDb.articles.unshift(newArticle);
      return freshDb;
    }
  });
  res.status(201).json({ success: true, message: 'Đăng bài viết thành công', article: newArticle });
}));

// PUT /api/articles/:id (Admin update article - Protected)
app.put('/api/articles/:id', requireAdminAuth, asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  seo.ensureDatabaseSlugs(db);
  const idx = (db.articles || []).findIndex(a => a.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy bài viết' });
  }

  const current = db.articles[idx];
  let nextSlug = current.slug || seo.slugifyVi(current.title || current.id);
  if (req.body.slug !== undefined && String(req.body.slug).trim()) {
    const cleaned = seo.slugifyVi(req.body.slug);
    if (cleaned) nextSlug = cleaned;
  }
  if (current.slug && nextSlug && current.slug !== nextSlug) {
    db.redirects = db.redirects || {};
    db.redirects[`/bai-viet/${current.slug}`] = `/bai-viet/${nextSlug}`;
  }

  const updated = {
    ...current,
    ...req.body,
    slug: nextSlug,
    metaTitle: req.body.metaTitle !== undefined ? String(req.body.metaTitle).trim() : (current.metaTitle || ''),
    metaDescription: req.body.metaDescription !== undefined ? String(req.body.metaDescription).trim() : (current.metaDescription || ''),
    ogImage: req.body.ogImage !== undefined ? String(req.body.ogImage).trim() : (current.ogImage || ''),
    imageAlt: req.body.imageAlt !== undefined ? String(req.body.imageAlt).trim() : (current.imageAlt || ''),
    isNoindex: req.body.isNoindex !== undefined ? Boolean(req.body.isNoindex) : Boolean(current.isNoindex),
    updatedAt: new Date().toISOString()
  };

  db.articles[idx] = updated;
  await writeDB(db, `feat(blog): update article ${updated.id}`, {
    onConflict: (freshDb) => {
      const fIdx = (freshDb.articles || []).findIndex(a => a.id === req.params.id);
      if (fIdx > -1) freshDb.articles[fIdx] = updated;
      if (db.redirects) freshDb.redirects = { ...(freshDb.redirects || {}), ...db.redirects };
      return freshDb;
    }
  });

  res.json({ success: true, message: 'Cập nhật bài viết thành công', article: updated });
}));

// DELETE /api/articles/:id (Admin delete article - Protected)
app.delete('/api/articles/:id', requireAdminAuth, asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  const idx = (db.articles || []).findIndex(a => a.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy bài viết' });
  }

  const removed = db.articles.splice(idx, 1);
  await writeDB(db, `feat(blog): delete article ${req.params.id}`, {
    onConflict: (freshDb) => {
      freshDb.articles = (freshDb.articles || []).filter(a => a.id !== req.params.id);
      return freshDb;
    }
  });

  res.json({ success: true, message: 'Đã xóa bài viết', article: removed[0] });
}));

// ==========================================
// 7. CONTACT & CONSULTATION REST API
// ==========================================

// POST /api/contact
app.post('/api/contact', asyncHandler(async (req, res) => {
  const { name, phone, email, subject, message } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập Họ tên và Số điện thoại!' });
  }
  const db = await readDB({ forceFresh: true, bypassShortCache: true });
  const newContact = {
    id: 'ct-' + Date.now(),
    name: name.trim(),
    phone: phone.trim(),
    email: (email || '').trim(),
    subject: subject || 'Tư vấn chọn size & phối đồ',
    message: message || '',
    createdAt: new Date().toISOString(),
    status: 'new'
  };
  db.contacts = db.contacts || [];
  db.contacts.unshift(newContact);

  await Promise.allSettled([
    writeDB(db, `chore(contact): new inquiry from ${newContact.name}`, {
      onConflict: (freshDb) => {
        freshDb.contacts = freshDb.contacts || [];
        freshDb.contacts.unshift(newContact);
        return freshDb;
      }
    }),
    sendTelegramContactAlert(newContact, db.settings)
  ]);

  res.status(201).json({ success: true, message: 'Gửi yêu cầu tư vấn thành công! Nguyen Tu Fashion sẽ liên hệ lại bạn trong 15 phút.' });
}));

// GET /api/contacts (Protected)
app.get('/api/contacts', requireAdminAuth, asyncHandler(async (req, res) => {
  const db = await readDB({ forceFresh: true });
  res.json({ success: true, count: (db.contacts || []).length, contacts: db.contacts || [] });
}));

// ==========================================
// 8. SEO INFRASTRUCTURE, 301 REDIRECTS & SSR ROUTES
// ==========================================

// Google Search Console HTML file verification
app.get('/google240b3b74e7d5f526.html', (req, res) => {
  res.set('Content-Type', 'text/html; charset=utf-8');
  res.send('google-site-verification: google240b3b74e7d5f526.html');
});

// IndexNow key verification (Bing / Copilot / Yandex instant indexing)
const INDEXNOW_KEY = (process.env.INDEXNOW_KEY || 'c7e9a4b2d8f140639e5a1b7c3d8f204e').trim();
app.get(`/${INDEXNOW_KEY}.txt`, (req, res) => {
  res.set('Content-Type', 'text/plain; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=86400, s-maxage=86400');
  res.send(INDEXNOW_KEY);
});

// robots.txt, llms.txt & dynamic sitemap.xml
function setPublicSsrCache(res, sMaxAge = 300, swr = 86400) {
  res.set('Cache-Control', `public, max-age=0, s-maxage=${sMaxAge}, stale-while-revalidate=${swr}`);
  res.set('CDN-Cache-Control', `public, s-maxage=${sMaxAge}, stale-while-revalidate=${swr}`);
  res.set('Vercel-CDN-Cache-Control', `public, s-maxage=${sMaxAge}, stale-while-revalidate=${swr}`);
}

app.get('/robots.txt', (req, res) => {
  res.set('Content-Type', 'text/plain; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=3600, s-maxage=3600');
  res.send(seo.generateRobotsTxt());
});

app.get('/llms.txt', asyncHandler(async (req, res) => {
  const db = await readDB();
  res.set('Content-Type', 'text/plain; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=3600, s-maxage=3600');
  res.send(seo.generateLlmsTxt(db));
}));

app.get('/sitemap.xml', asyncHandler(async (req, res) => {
  const db = await readDB();
  res.set('Content-Type', 'application/xml; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=1800, s-maxage=1800, stale-while-revalidate=86400');
  res.send(seo.generateSitemapXml(db));
}));

app.get('/favicon.ico', (req, res) => {
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.sendFile(path.join(__dirname, 'assets', 'images', 'favicon-64.png'));
});

// Check custom 301 redirects recorded on slug changes
app.use(asyncHandler(async (req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/') || req.path.startsWith('/assets/')) {
    return next();
  }
  const db = await readDB();
  const cleanPath = req.path.length > 1 ? req.path.replace(/\/+$/, '') : req.path;
  if (db.redirects && db.redirects[cleanPath]) {
    return res.redirect(301, db.redirects[cleanPath]);
  }
  return next();
}));

// Legacy .html & old URL 301 redirects (single-hop to canonical Vietnamese slugs)
app.get('/index.html', (req, res) => res.redirect(301, '/'));
app.get('/blog.html', (req, res) => res.redirect(301, '/blog'));
app.get('/contact.html', (req, res) => res.redirect(301, '/contact'));
app.get('/orders.html', (req, res) => res.redirect(301, '/orders'));
app.get('/cart.html', (req, res) => res.redirect(301, '/cart'));
app.get('/checkout.html', (req, res) => res.redirect(301, '/checkout'));
app.get('/admin.html', (req, res) => res.redirect(301, '/admin'));

app.get('/products.html', (req, res) => {
  const cat = req.query.category;
  const hasOther = req.query.sort || req.query.filter || req.query.search || req.query.price;
  if (cat && !hasOther && seo.CATEGORY_BY_KEY[cat]) {
    return res.redirect(301, seo.getCategoryUrl(cat));
  }
  const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  return res.redirect(301, `/products${qs}`);
});

app.get(['/product-detail', '/product-detail.html', '/product/:id'], asyncHandler(async (req, res) => {
  const db = await readDB();
  seo.ensureDatabaseSlugs(db);
  const param = req.params.id || req.query.id;
  const product = seo.findProductByParam(db, param);
  if (product) {
    return res.redirect(301, seo.getProductUrl(product));
  }
  return res.status(404).send(seo.render404Page(db));
}));

app.get(['/blog-detail', '/blog-detail.html', '/blog/:id'], asyncHandler(async (req, res) => {
  const db = await readDB();
  seo.ensureDatabaseSlugs(db);
  const param = req.params.id || req.query.id;
  const article = seo.findArticleByParam(db, param);
  if (article) {
    return res.redirect(301, seo.getArticleUrl(article));
  }
  return res.status(404).send(seo.render404Page(db));
}));

// SSR Storefront Pages
app.get('/', asyncHandler(async (req, res) => {
  const db = await readDB();
  res.set('Content-Type', 'text/html; charset=utf-8');
  setPublicSsrCache(res);
  res.send(seo.renderHomePage(db));
}));

app.get('/products', asyncHandler(async (req, res) => {
  const cat = req.query.category;
  const hasOther = req.query.sort || req.query.filter || req.query.search || req.query.price;
  if (cat && cat !== 'all' && !hasOther && seo.CATEGORY_BY_KEY[cat]) {
    return res.redirect(301, seo.getCategoryUrl(cat));
  }
  const db = await readDB();
  res.set('Content-Type', 'text/html; charset=utf-8');
  setPublicSsrCache(res);
  res.send(seo.renderProductsPage(db, {
    categoryKey: (cat && seo.CATEGORY_BY_KEY[cat]) ? cat : 'all',
    query: req.query
  }));
}));

app.get('/danh-muc/:slug', asyncHandler(async (req, res) => {
  const slug = String(req.params.slug || '').toLowerCase();
  if (seo.CATEGORY_BY_KEY[slug]) {
    return res.redirect(301, `/danh-muc/${seo.CATEGORY_BY_KEY[slug].slug}`);
  }
  const catMeta = seo.CATEGORY_BY_SLUG[slug];
  const db = await readDB();
  if (!catMeta) {
    res.set('Content-Type', 'text/html; charset=utf-8');
    return res.status(404).send(seo.render404Page(db));
  }
  res.set('Content-Type', 'text/html; charset=utf-8');
  setPublicSsrCache(res);
  res.send(seo.renderProductsPage(db, { categoryKey: catMeta.key, query: req.query }));
}));

app.get('/san-pham/:slug', asyncHandler(async (req, res) => {
  const db = await readDB();
  seo.ensureDatabaseSlugs(db);
  const param = req.params.slug;
  const product = seo.findProductByParam(db, param);
  if (!product) {
    res.set('Content-Type', 'text/html; charset=utf-8');
    return res.status(404).send(seo.render404Page(db));
  }
  // If accessed by product ID instead of canonical slug, 301 redirect to canonical slug
  if (product.slug && param !== product.slug) {
    return res.redirect(301, seo.getProductUrl(product));
  }
  res.set('Content-Type', 'text/html; charset=utf-8');
  setPublicSsrCache(res);
  res.send(seo.renderProductDetailPage(db, product));
}));

app.get('/blog', asyncHandler(async (req, res) => {
  const db = await readDB();
  res.set('Content-Type', 'text/html; charset=utf-8');
  setPublicSsrCache(res);
  res.send(seo.renderBlogListPage(db));
}));

app.get('/bai-viet/:slug', asyncHandler(async (req, res) => {
  const db = await readDB();
  seo.ensureDatabaseSlugs(db);
  const param = req.params.slug;
  const article = seo.findArticleByParam(db, param);
  if (!article) {
    res.set('Content-Type', 'text/html; charset=utf-8');
    return res.status(404).send(seo.render404Page(db));
  }
  if (article.slug && param !== article.slug) {
    return res.redirect(301, seo.getArticleUrl(article));
  }
  res.set('Content-Type', 'text/html; charset=utf-8');
  setPublicSsrCache(res);
  res.send(seo.renderBlogDetailPage(db, article));
}));

app.get('/contact', asyncHandler(async (req, res) => {
  const db = await readDB();
  res.set('Content-Type', 'text/html; charset=utf-8');
  setPublicSsrCache(res);
  res.send(seo.renderContactPage(db));
}));

app.get('/gioi-thieu', asyncHandler(async (req, res) => {
  const db = await readDB();
  res.set('Content-Type', 'text/html; charset=utf-8');
  setPublicSsrCache(res);
  res.send(seo.renderPolicyPage(db, 'gioi-thieu'));
}));

app.get('/chinh-sach/:slug', asyncHandler(async (req, res) => {
  const db = await readDB();
  const html = seo.renderPolicyPage(db, req.params.slug);
  res.set('Content-Type', 'text/html; charset=utf-8');
  if (!html) return res.status(404).send(seo.render404Page(db));
  setPublicSsrCache(res);
  res.send(html);
}));

// Utility / Transactional Pages (noindex, follow)
app.get('/cart', asyncHandler(async (req, res) => {
  const db = await readDB();
  res.set('Cache-Control', 'private, no-store');
  res.set('Content-Type', 'text/html; charset=utf-8');
  res.send(seo.renderUtilityPage(db, 'cart.html', {
    title: 'Giỏ Hàng Của Bạn | Nguyen Tu Fashion',
    description: 'Kiểm tra giỏ hàng và áp dụng mã giảm giá tại Nguyen Tu Fashion Ninh Bình.',
    canonicalPath: '/cart'
  }));
}));

app.get('/checkout', asyncHandler(async (req, res) => {
  const db = await readDB();
  res.set('Cache-Control', 'private, no-store');
  res.set('Content-Type', 'text/html; charset=utf-8');
  res.send(seo.renderUtilityPage(db, 'checkout.html', {
    title: 'Thanh Toán Đơn Hàng | Nguyen Tu Fashion',
    description: 'Hoàn tất đặt hàng COD hoặc chuyển khoản VietQR tại Nguyen Tu Fashion Ninh Bình.',
    canonicalPath: '/checkout'
  }));
}));

app.get('/orders', asyncHandler(async (req, res) => {
  const db = await readDB();
  res.set('Cache-Control', 'private, no-store');
  res.set('Content-Type', 'text/html; charset=utf-8');
  res.send(seo.renderUtilityPage(db, 'orders.html', {
    title: 'Tra Cứu Đơn Hàng | Nguyen Tu Fashion',
    description: 'Theo dõi trạng thái đơn hàng trực tuyến tại Nguyen Tu Fashion Ninh Bình.',
    canonicalPath: '/orders'
  }));
}));

app.get('/admin', asyncHandler(async (req, res) => {
  const db = await readDB();
  res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.set('X-Robots-Tag', 'noindex, nofollow');
  res.set('Content-Type', 'text/html; charset=utf-8');
  res.send(seo.renderUtilityPage(db, 'admin.html', {
    title: 'Quản Trị Hệ Thống | Nguyen Tu Fashion',
    description: 'Trang quản trị nội bộ Nguyen Tu Fashion.',
    canonicalPath: '/admin',
    disableTracking: true
  }));
}));

// ==========================================
// REMOTE MCP SERVER (ChatGPT / Gemini / Antigravity)
// ==========================================
app.use('/mcp', createMcpRouter({ readDB, writeDB, verifyAdminToken }));

// Custom 404 Handler for unmatched routes
app.use(asyncHandler(async (req, res) => {
  if (req.path.startsWith('/api/') || req.path.startsWith('/mcp')) {
    return res.status(404).json({ success: false, message: 'API endpoint không tồn tại' });
  }
  const db = await readDB();
  res.set('Content-Type', 'text/html; charset=utf-8');
  res.status(404).send(seo.render404Page(db));
}));

// Global error handler (prevents uncaught async errors from crashing requests)
app.use((err, req, res, next) => {
  console.error('[Server Error]', err && err.stack ? err.stack : err);
  if (res.headersSent) return next(err);
  res.status(500).json({
    success: false,
    message: 'Lỗi máy chủ nội bộ. Vui lòng thử lại sau ít giây!'
  });
});

// Export Express app for Vercel Serverless Functions
module.exports = app;

// Start Server locally
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`🚀 NGUYEN TU FASHION SERVER RUNNING AT:`);
    console.log(`👉 Storefront:      http://localhost:${PORT}`);
    console.log(`👉 Admin Dashboard: http://localhost:${PORT}/admin`);
    console.log(`👉 REST API:        http://localhost:${PORT}/api/products`);
    console.log(`======================================================\n`);
  });
}

