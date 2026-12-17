/**
 * NGUYEN TU FASHION — REMOTE MCP SERVER (Model Context Protocol)
 * Streamable HTTP JSON-RPC 2.0 endpoint (/mcp) compatible with:
 * - ChatGPT (MCP Connectors)
 * - Gemini (MCP Clients)
 * - Antigravity (Remote MCP Server)
 *
 * Exposes read & publish tools backed by server.js persistent readDB/writeDB.
 */

const SITE_URL = 'https://www.nguyentufashion.online';
const SUPPORTED_PROTOCOL_VERSIONS = ['2025-03-26', '2024-11-05'];

function slugify(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `bai-viet-${Date.now()}`;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function inlineMarkdownToHtml(text) {
  let html = escapeHtml(text);
  // Links [label](url)
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/g, (_, label, url) => {
    const ext = /^https?:\/\//i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${url}"${ext}>${label}</a>`;
  });
  // Bold & italic
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return html;
}

/**
 * Convert simple Markdown article text into Nguyen Tu Fashion's structured content[] blocks.
 */
function markdownToBlocks(markdown) {
  const lines = String(markdown || '').split(/\r?\n/);
  const blocks = [];
  let listItems = [];
  let listType = null;

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({
        type: listType === 'ol' ? 'ordered-list' : 'list',
        items: listItems,
      });
      listItems = [];
      listType = null;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line === '---') {
      flushList();
      continue;
    }
    if (line.startsWith('# ')) {
      flushList();
      continue; // H1 is already rendered from article.title
    }
    if (line.startsWith('## ')) {
      flushList();
      blocks.push({ type: 'heading', text: line.slice(3).trim() });
      continue;
    }
    if (line.startsWith('### ')) {
      flushList();
      blocks.push({ type: 'subheading', text: line.slice(4).trim() });
      continue;
    }
    if (line.startsWith('> ')) {
      flushList();
      const quote = line.slice(2).replace(/^\*\*([^*]+)\*\*:?\s*/, '');
      blocks.push({
        type: 'aeo-box',
        label: '⚡ TÓM TẮT NHANH (AEO)',
        text: quote.trim(),
      });
      continue;
    }
    const ulMatch = line.match(/^[-*]\s+(.+)$/);
    if (ulMatch) {
      if (listType && listType !== 'ul') flushList();
      listType = 'ul';
      listItems.push(inlineMarkdownToHtml(ulMatch[1]));
      continue;
    }
    const olMatch = line.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (listType && listType !== 'ol') flushList();
      listType = 'ol';
      listItems.push(inlineMarkdownToHtml(olMatch[1]));
      continue;
    }
    flushList();
    blocks.push({ type: 'paragraph', html: inlineMarkdownToHtml(line) });
  }
  flushList();
  return blocks;
}

const TOOLS = [
  {
    name: 'list_articles',
    description: 'Liệt kê các bài viết blog đang có trên website Nguyen Tu Fashion để kiểm tra trùng chủ đề hoặc lấy link nội bộ.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Số bài tối đa muốn lấy (mặc định 20)' },
        search: { type: 'string', description: 'Từ khóa lọc theo tiêu đề hoặc slug (tùy chọn)' },
      },
    },
  },
  {
    name: 'get_article',
    description: 'Đọc chi tiết nội dung một bài viết theo slug hoặc id.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: { type: 'string', description: 'Slug của bài viết (ví dụ: cach-phoi-bo-tracksuit-nam-streetwear)' },
        id: { type: 'string', description: 'ID bài viết (ví dụ: art-16)' },
      },
    },
  },
  {
    name: 'list_products',
    description: 'Tìm kiếm hoặc liệt kê sản phẩm trên website Nguyen Tu Fashion để AI lấy đúng URL sản phẩm gắn vào bài viết SEO.',
    inputSchema: {
      type: 'object',
      properties: {
        search: { type: 'string', description: 'Từ khóa sản phẩm (ví dụ: tracksuit, polo, samba, denim)' },
        category: { type: 'string', description: 'Danh mục (jacket, tracksuit, pants, shirt, short, shoes...)' },
        limit: { type: 'number', description: 'Số sản phẩm tối đa (mặc định 15)' },
      },
    },
  },
  {
    name: 'publish_article',
    description: 'Đăng bài viết SEO & AEO mới trực tiếp lên website nguyentufashion.online (lưu vào data/db.json và đồng bộ GitHub/Vercel). Hỗ trợ truyền nội dung dạng Markdown hoặc mảng content blocks kèm FAQs.',
    inputSchema: {
      type: 'object',
      required: ['title'],
      properties: {
        title: { type: 'string', description: 'Tiêu đề H1 bài viết' },
        slug: { type: 'string', description: 'Slug URL tiếng Việt không dấu (tự tạo từ title nếu bỏ trống)' },
        metaTitle: { type: 'string', description: 'Meta Title SEO (tối đa 60 ký tự)' },
        metaDescription: { type: 'string', description: 'Meta Description SEO (140-155 ký tự)' },
        excerpt: { type: 'string', description: 'Đoạn mô tả ngắn hiển thị ngoài danh sách blog' },
        category: { type: 'string', description: 'Mã chuyên mục: guide, style, trend, news (mặc định: style)' },
        categoryName: { type: 'string', description: 'Tên hiển thị chuyên mục (mặc định: Phối Đồ Streetwear)' },
        thumbnail: { type: 'string', description: 'Đường dẫn ảnh bìa WebP (ví dụ: assets/images/blog/ten-anh.webp)' },
        author: { type: 'string', description: 'Tên tác giả (mặc định: Nguyen Tu Stylist)' },
        readTime: { type: 'string', description: 'Thời gian đọc (mặc định: 5 phút đọc)' },
        relatedProducts: {
          type: 'array',
          items: { type: 'string' },
          description: 'Danh sách ID sản phẩm liên quan (ví dụ: ["nt-01", "nt-02"])',
        },
        markdown: { type: 'string', description: 'Nội dung bài viết dạng Markdown (tự chuyển thành blocks chuẩn web)' },
        content: {
          type: 'array',
          description: 'Mảng block nội dung chuẩn website (nếu truyền sẽ ưu tiên hơn markdown)',
          items: { type: 'object' },
        },
        faqs: {
          type: 'array',
          description: 'Danh sách câu hỏi thường gặp để xuất Schema FAQPage',
          items: {
            type: 'object',
            properties: {
              q: { type: 'string' },
              a: { type: 'string' },
            },
            required: ['q', 'a'],
          },
        },
      },
    },
  },
  {
    name: 'update_article',
    description: 'Cập nhật tiêu đề, meta SEO, nội dung hoặc FAQ của bài viết đã đăng trên nguyentufashion.online.',
    inputSchema: {
      type: 'object',
      required: ['slug'],
      properties: {
        slug: { type: 'string', description: 'Slug của bài viết cần cập nhật' },
        title: { type: 'string' },
        metaTitle: { type: 'string' },
        metaDescription: { type: 'string' },
        excerpt: { type: 'string' },
        thumbnail: { type: 'string' },
        markdown: { type: 'string' },
        content: { type: 'array', items: { type: 'object' } },
        faqs: { type: 'array', items: { type: 'object' } },
      },
    },
  },
];

function extractToken(req) {
  const auth = req.headers.authorization || '';
  if (auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim();
  }
  if (req.headers['x-api-key']) {
    return String(req.headers['x-api-key']).trim();
  }
  if (req.query && req.query.api_key) {
    return String(req.query.api_key).trim();
  }
  return '';
}

function isAuthorized(req, verifyAdminToken) {
  const token = extractToken(req);
  if (!token) return false;
  const mcpKey = process.env.MCP_API_KEY;
  if (mcpKey && token === mcpKey) return true;
  if (typeof verifyAdminToken === 'function' && verifyAdminToken(token)) return true;
  return false;
}

function jsonRpcResult(id, result) {
  return { jsonrpc: '2.0', id, result };
}

function jsonRpcError(id, code, message, data) {
  const err = { code, message };
  if (data !== undefined) err.data = data;
  return { jsonrpc: '2.0', id: id ?? null, error: err };
}

function createMcpRouter({ readDB, writeDB, verifyAdminToken }) {
  const express = require('express');
  const router = express.Router();

  // CORS + no-store for remote AI clients (ChatGPT, Gemini, Antigravity)
  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key, Mcp-Session-Id, MCP-Protocol-Version');
    if (req.method === 'OPTIONS') return res.status(204).end();
    next();
  });

  // Public discovery endpoint (GET /mcp)
  router.get('/', (req, res) => {
    res.json({
      name: 'nguyen-tu-fashion-mcp',
      version: '1.0.0',
      protocol: 'Model Context Protocol (Streamable HTTP JSON-RPC 2.0)',
      supportedProtocolVersions: SUPPORTED_PROTOCOL_VERSIONS,
      endpoint: `${SITE_URL}/mcp`,
      auth: 'Authorization: Bearer <MCP_API_KEY>',
      clients: ['ChatGPT', 'Gemini', 'Antigravity'],
      tools: TOOLS.map((t) => ({ name: t.name, description: t.description })),
    });
  });

  // Streamable HTTP MCP JSON-RPC handler (POST /mcp)
  router.post('/', async (req, res) => {
    const body = req.body;
    if (!body || typeof body !== 'object') {
      return res.status(400).json(jsonRpcError(null, -32700, 'Invalid JSON-RPC payload'));
    }

    const { id, method, params } = body;

    // Notifications require no response body
    if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
      return res.status(202).end();
    }

    if (method === 'ping') {
      return res.json(jsonRpcResult(id, {}));
    }

    // Require auth for initialize / tools/list / tools/call
    if (!isAuthorized(req, verifyAdminToken)) {
      return res.status(401).json(
        jsonRpcError(id, -32001, 'Unauthorized: provide Authorization: Bearer <MCP_API_KEY> or ?api_key=<KEY>')
      );
    }

    try {
      if (method === 'initialize') {
        const requestedVersion = params && params.protocolVersion;
        const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(requestedVersion)
          ? requestedVersion
          : SUPPORTED_PROTOCOL_VERSIONS[0];
        return res.json(
          jsonRpcResult(id, {
            protocolVersion,
            capabilities: { tools: { listChanged: false } },
            serverInfo: {
              name: 'nguyen-tu-fashion-mcp',
              version: '1.0.0',
            },
            instructions: 'MCP Server chính thức của Nguyen Tu Fashion (nguyentufashion.online) cho phép ChatGPT, Gemini và Antigravity tra cứu sản phẩm/bài viết và đăng bài chuẩn SEO & AEO trực tiếp lên website.',
          })
        );
      }

      if (method === 'tools/list') {
        return res.json(jsonRpcResult(id, { tools: TOOLS }));
      }

      if (method === 'tools/call') {
        const toolName = params && params.name;
        const args = (params && params.arguments) || {};

        if (toolName === 'list_articles') {
          const db = await readDB();
          const limit = Math.min(Number(args.limit) || 20, 100);
          const q = String(args.search || '').toLowerCase();
          let items = Array.isArray(db.articles) ? db.articles : [];
          if (q) {
            items = items.filter(
              (a) =>
                String(a.title || '').toLowerCase().includes(q) ||
                String(a.slug || '').toLowerCase().includes(q)
            );
          }
          const summary = items.slice(0, limit).map((a) => ({
            id: a.id,
            title: a.title,
            slug: a.slug,
            category: a.category,
            publishedAt: a.publishedAt || a.date || '',
            url: `${SITE_URL}/bai-viet/${a.slug}`,
          }));
          return res.json(
            jsonRpcResult(id, {
              content: [{ type: 'text', text: JSON.stringify({ total: items.length, articles: summary }, null, 2) }],
            })
          );
        }

        if (toolName === 'get_article') {
          const db = await readDB();
          const articles = Array.isArray(db.articles) ? db.articles : [];
          const found = articles.find(
            (a) => (args.slug && a.slug === args.slug) || (args.id && a.id === args.id)
          );
          if (!found) {
            return res.json(
              jsonRpcResult(id, {
                isError: true,
                content: [{ type: 'text', text: 'Không tìm thấy bài viết với slug/id đã cung cấp.' }],
              })
            );
          }
          return res.json(
            jsonRpcResult(id, {
              content: [{ type: 'text', text: JSON.stringify(found, null, 2) }],
            })
          );
        }

        if (toolName === 'list_products') {
          const db = await readDB();
          const limit = Math.min(Number(args.limit) || 15, 50);
          const q = String(args.search || '').toLowerCase();
          const cat = String(args.category || '').toLowerCase();
          let items = Array.isArray(db.products) ? db.products : [];
          if (cat) {
            items = items.filter((p) => String(p.category || '').toLowerCase() === cat);
          }
          if (q) {
            items = items.filter(
              (p) =>
                String(p.title || p.name || '').toLowerCase().includes(q) ||
                String(p.slug || '').toLowerCase().includes(q)
            );
          }
          const summary = items.slice(0, limit).map((p) => ({
            id: p.id,
            title: p.title || p.name,
            slug: p.slug,
            category: p.category,
            price: p.price,
            url: `${SITE_URL}/san-pham/${p.slug}`,
          }));
          return res.json(
            jsonRpcResult(id, {
              content: [{ type: 'text', text: JSON.stringify({ total: items.length, products: summary }, null, 2) }],
            })
          );
        }

        if (toolName === 'publish_article') {
          if (!args.title || !String(args.title).trim()) {
            return res.json(
              jsonRpcResult(id, {
                isError: true,
                content: [{ type: 'text', text: 'Thiếu trường bắt buộc: title' }],
              })
            );
          }
          const db = await readDB({ forceFresh: true, bypassShortCache: true });
          if (!Array.isArray(db.articles)) db.articles = [];

          const cleanSlug = slugify(args.slug || args.title);
          if (db.articles.some((a) => a.slug === cleanSlug)) {
            return res.json(
              jsonRpcResult(id, {
                isError: true,
                content: [{ type: 'text', text: `Slug "${cleanSlug}" đã tồn tại trên website. Hãy dùng update_article hoặc chọn slug khác.` }],
              })
            );
          }

          const contentBlocks = Array.isArray(args.content) && args.content.length > 0
            ? args.content
            : markdownToBlocks(args.markdown || '');

          if (contentBlocks.length === 0) {
            return res.json(
              jsonRpcResult(id, {
                isError: true,
                content: [{ type: 'text', text: 'Cần truyền nội dung bài viết qua trường markdown hoặc content.' }],
              })
            );
          }

          const nextId = `art-mcp-${Date.now()}`;
          const todayIso = new Date().toISOString().slice(0, 10);
          const newArticle = {
            id: nextId,
            title: String(args.title).trim(),
            slug: cleanSlug,
            metaTitle: String(args.metaTitle || args.title).trim().slice(0, 65),
            metaDescription: String(args.metaDescription || args.excerpt || args.title).trim().slice(0, 160),
            category: String(args.category || 'style').trim(),
            categoryName: String(args.categoryName || 'Phối Đồ Streetwear').trim(),
            author: String(args.author || 'Nguyen Tu Stylist').trim(),
            readTime: String(args.readTime || '5 phút đọc').trim(),
            publishedAt: todayIso,
            date: todayIso,
            views: 1,
            thumbnail: String(args.thumbnail || 'assets/images/hero-banner.webp').trim(),
            excerpt: String(args.excerpt || args.metaDescription || args.title).trim(),
            relatedProducts: Array.isArray(args.relatedProducts) ? args.relatedProducts : [],
            content: contentBlocks,
            faqs: Array.isArray(args.faqs) ? args.faqs : [],
          };

          db.articles.unshift(newArticle);
          await writeDB(db, `feat(mcp-blog): publish ${cleanSlug}`);

          const liveUrl = `${SITE_URL}/bai-viet/${cleanSlug}`;
          return res.json(
            jsonRpcResult(id, {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(
                    {
                      ok: true,
                      message: 'Đã đăng bài viết mới lên Nguyen Tu Fashion thành công!',
                      id: nextId,
                      slug: cleanSlug,
                      url: liveUrl,
                      blocksCount: contentBlocks.length,
                      faqsCount: newArticle.faqs.length,
                    },
                    null,
                    2
                  ),
                },
              ],
            })
          );
        }

        if (toolName === 'update_article') {
          const db = await readDB({ forceFresh: true, bypassShortCache: true });
          if (!Array.isArray(db.articles)) db.articles = [];
          const idx = db.articles.findIndex((a) => a.slug === args.slug);
          if (idx === -1) {
            return res.json(
              jsonRpcResult(id, {
                isError: true,
                content: [{ type: 'text', text: `Không tìm thấy bài viết có slug "${args.slug}".` }],
              })
            );
          }
          const current = db.articles[idx];
          if (args.title) current.title = String(args.title).trim();
          if (args.metaTitle) current.metaTitle = String(args.metaTitle).trim().slice(0, 65);
          if (args.metaDescription) current.metaDescription = String(args.metaDescription).trim().slice(0, 160);
          if (args.excerpt) current.excerpt = String(args.excerpt).trim();
          if (args.thumbnail) current.thumbnail = String(args.thumbnail).trim();
          if (Array.isArray(args.content) && args.content.length > 0) {
            current.content = args.content;
          } else if (args.markdown) {
            current.content = markdownToBlocks(args.markdown);
          }
          if (Array.isArray(args.faqs)) current.faqs = args.faqs;
          current.updatedAt = new Date().toISOString().slice(0, 10);

          await writeDB(db, `feat(mcp-blog): update ${current.slug}`);
          return res.json(
            jsonRpcResult(id, {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(
                    {
                      ok: true,
                      message: 'Đã cập nhật bài viết thành công!',
                      slug: current.slug,
                      url: `${SITE_URL}/bai-viet/${current.slug}`,
                    },
                    null,
                    2
                  ),
                },
              ],
            })
          );
        }

        return res.json(jsonRpcError(id, -32601, `Unknown tool: ${toolName}`));
      }

      return res.json(jsonRpcError(id, -32601, `Method not found: ${method}`));
    } catch (err) {
      return res.status(500).json(jsonRpcError(id, -32603, err.message || 'Internal MCP server error'));
    }
  });

  return router;
}

module.exports = { createMcpRouter };
