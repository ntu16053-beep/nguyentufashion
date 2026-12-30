/**
 * NGUYEN TU FASHION - ON-PAGE & TECHNICAL SEO ENGINE
 * Handles Vietnamese SEO slugs, 301 redirect resolution, robots.txt, dynamic sitemap.xml,
 * SSR HTML meta/Open Graph/Twitter/JSON-LD injection, body pre-hydration, and policy pages.
 */

const fs = require('fs');
const path = require('path');

const SITE_URL = (process.env.SITE_URL || 'https://www.nguyentufashion.online').replace(/\/+$/, '');
const SITE_NAME = 'NGUYEN TU FASHION';
const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/images/hero-banner.webp`;
const ROOT_DIR = path.join(__dirname, '..');

// Explicit template map so @vercel/nft automatically traces every HTML template on Vercel
const TEMPLATE_PATHS = {
  'index.html': path.join(ROOT_DIR, 'index.html'),
  'products.html': path.join(ROOT_DIR, 'products.html'),
  'product-detail.html': path.join(ROOT_DIR, 'product-detail.html'),
  'blog.html': path.join(ROOT_DIR, 'blog.html'),
  'blog-detail.html': path.join(ROOT_DIR, 'blog-detail.html'),
  'contact.html': path.join(ROOT_DIR, 'contact.html'),
  'cart.html': path.join(ROOT_DIR, 'cart.html'),
  'checkout.html': path.join(ROOT_DIR, 'checkout.html'),
  'orders.html': path.join(ROOT_DIR, 'orders.html'),
  'admin.html': path.join(ROOT_DIR, 'admin.html'),
  'policy.html': path.join(ROOT_DIR, 'policy.html'),
  '404.html': path.join(ROOT_DIR, '404.html')
};

const templateCache = new Map();

function readTemplate(filename) {
  const isProd = !!process.env.VERCEL || process.env.NODE_ENV === 'production';
  if (isProd && templateCache.has(filename)) {
    return templateCache.get(filename);
  }
  const filePath = TEMPLATE_PATHS[filename] || path.join(ROOT_DIR, filename);
  const html = fs.readFileSync(filePath, 'utf-8');
  if (isProd) templateCache.set(filename, html);
  return html;
}

// ==========================================
// 1. VIETNAMESE SLUG & ESCAPE UTILITIES
// ==========================================
function slugifyVi(input) {
  if (!input) return '';
  return String(input)
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/\r?\n/g, ' ').trim();
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function formatVND(amount) {
  const n = Number(amount) || 0;
  return n.toLocaleString('vi-VN') + '₫';
}

function toAbsoluteUrl(relOrAbs) {
  if (!relOrAbs) return DEFAULT_OG_IMAGE;
  const s = String(relOrAbs).trim();
  if (/^https?:\/\//i.test(s)) return s;
  return `${SITE_URL}/${s.replace(/^\/+/, '')}`;
}

function toRootRelative(relOrAbs) {
  if (!relOrAbs) return '/assets/images/logo-sm.webp';
  const s = String(relOrAbs).trim();
  if (/^https?:\/\//i.test(s)) return s;
  return '/' + s.replace(/^\/+/, '');
}

function toThumbUrl(relOrAbs) {
  const url = toRootRelative(relOrAbs);
  if (/^\/assets\/images\/products\/([^/?#]+\.webp)$/i.test(url)) {
    return url.replace(/^\/assets\/images\/products\//i, '/assets/images/products/thumbs/');
  }
  if (/^\/assets\/images\/(lookbook-spotlight|showroom-flagship-ninhbinh)\.webp$/i.test(url)) {
    return url.replace(/\.webp$/i, '-sm.webp');
  }
  return url;
}

function truncateMeta(str, maxLen = 155) {
  const clean = String(str || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:!?-]+$/, '') + '…';
}

// ==========================================
// 2. CATEGORY SEO METADATA (VIETNAMESE SLUGS)
// ==========================================
const CATEGORY_LIST = [
  {
    key: 'tee',
    slug: 'ao-thun',
    name: 'Áo Thun Nam Oversize',
    h1: 'Áo Thun Streetwear Oversize Ninh Bình',
    metaTitle: 'Áo Thun Nam Oversize Streetwear Ninh Bình | Nguyen Tu Fashion',
    metaDescription: 'Mua áo thun nam oversize, áo phông streetwear cotton 250gsm cao cấp tại Nguyen Tu Fashion Ninh Bình. Chuẩn form Gen Z, giao hỏa tốc 2H, đổi size 7 ngày.',
    heroDesc: 'Chất cotton 100% 2 chiều 250gsm dày dặn, thoáng mát, hình in thêu sắc nét chuẩn form streetwear giới trẻ.',
    seoHtml: `
      <h2>Áo Thun Nam Streetwear &amp; Oversize Tại Nguyen Tu Fashion Ninh Bình</h2>
      <p>Bộ sưu tập <strong>áo thun nam oversize</strong> tại Nguyen Tu Fashion được tuyển chọn kỹ lưỡng từ chất vải cotton 2 chiều định lượng 250gsm dày dặn, đứng phom nhưng vẫn thoáng khí quanh năm. Thiết kế vai trễ rộng rãi giúp che khuyết điểm vóc dáng và dễ dàng phối cùng quần jean ống rộng, quần parachute hoặc quần short thể thao.</p>
      <p>Khách hàng tại Khánh Nhạc, Yên Khánh và TP. Ninh Bình được hỗ trợ <strong>giao hàng hỏa tốc trong 2 giờ</strong>, kiểm tra hàng trước khi thanh toán và <strong>đổi size miễn phí trong 7 ngày</strong>. Bạn cũng có thể sử dụng <a href="/#size-calc">Bảng Tính Size Streetwear</a> để chọn cỡ áo M, L, XL, XXL phù hợp nhất.</p>
    `
  },
  {
    key: 'jacket',
    slug: 'ao-khoac',
    name: 'Áo Khoác Nam & Gió Thể Thao',
    h1: 'Áo Khoác Gió, Denim & Retro Streetwear',
    metaTitle: 'Áo Khoác Gió Thể Thao & Denim Streetwear | Nguyen Tu Fashion',
    metaDescription: 'Áo khoác gió 2 lớp Blokecore, áo khoác khuy tàu Tang Suit, áo khoác denim cao cấp tại Ninh Bình. Cản gió tốt, thêu logo nổi bật, ship hỏa tốc 2H.',
    heroDesc: 'Cản gió chống nước nhẹ, phối màu Blokecore Retro, áo khoác denim và khuy tàu cá tính dẫn đầu xu hướng.',
    seoHtml: `
      <h2>Bộ Sưu Tập Áo Khoác Gió Thể Thao &amp; Streetwear 2026</h2>
      <p>Đón đầu xu hướng <strong>Blokecore</strong> và <strong>Retro Streetwear</strong>, các mẫu áo khoác gió 2 lớp (Adidas Argentina 3 Sao, FC Barcelona Retro, Beckenbauer, Khuy Tàu Tang Suit) và áo khoác denim tại Nguyen Tu Fashion nổi bật với đường may sắc sảo, lớp lót lưới thoáng khí và phom dáng trẻ trung.</p>
      <p>Phù hợp mặc đi học, đi cafe phố cổ Hoa Lư hay dạo phố buổi tối se lạnh. Đặt hàng ngay để nhận ưu đãi freeship Ninh Bình cho đơn từ 299K và đồng kiểm khi nhận hàng.</p>
    `
  },
  {
    key: 'shirt',
    slug: 'ao-so-mi',
    name: 'Áo Sơ Mi Nam & Denim',
    h1: 'Áo Sơ Mi Denim, Cuban & Họa Tiết Streetwear',
    metaTitle: 'Áo Sơ Mi Denim & Cuban Streetwear Nam | Nguyen Tu Fashion',
    metaDescription: 'Áo sơ mi denim, sơ mi Cuban họa tiết, sơ mi trắng form suông hiện đại cho giới trẻ Ninh Bình. Chất vải cao cấp, giao hỏa tốc 2H, đổi size 7 ngày.',
    heroDesc: 'Phom suông hiện đại, chất denim và lụa mềm mịn, linh hoạt mặc đơn hoặc khoác layer ngoài áo thun basic.',
    seoHtml: `
      <h2>Áo Sơ Mi Nam Form Suông, Denim &amp; Cuban Collar</h2>
      <p>Từ sơ mi denim monogram bụi bặm đến sơ mi trắng tối giản và sơ mi Cuban họa tiết phóng khoáng, mỗi mẫu áo tại Nguyen Tu Fashion đều tối ưu cho phong cách mặc layer năng động của giới trẻ Ninh Bình. Kết hợp hoàn hảo cùng <a href="/danh-muc/quan-dai">quần jean / quần âu ống đứng</a> hoặc <a href="/danh-muc/quan-short">quần short thể thao</a>.</p>
    `
  },
  {
    key: 'pants',
    slug: 'quan-dai',
    name: 'Quần Jean, Quần Âu & Quần Dài',
    h1: 'Quần Jean Ống Rộng, Quần Âu & Parachute Pants',
    metaTitle: 'Quần Jean Ống Rộng & Quần Dài Streetwear | Nguyen Tu Fashion',
    metaDescription: 'Quần jean wash, quần jean monogram, quần âu slimfit và quần dù parachute nam tại Ninh Bình. Đủ size, tôn dáng, đồng kiểm khi nhận, đổi size 7 ngày.',
    heroDesc: 'Đa dạng từ quần jean wash bụi bặm, quần jean ống rộng monogram đến quần âu nam thanh lịch dễ phối mọi outfit.',
    seoHtml: `
      <h2>Quần Dài Streetwear, Quần Jean Nam &amp; Quần Âu Hiện Đại</h2>
      <p>Một chiếc quần chuẩn phom là nền tảng của cả set đồ. Danh mục <strong>quần dài nam</strong> tại Nguyen Tu Fashion mang tới các thiết kế jean denim bền màu, quần jean monogram cá tính và quần âu đen slimfit lịch lãm — đáp ứng từ đi chơi, dạo phố đến đi làm, dự tiệc.</p>
    `
  },
  {
    key: 'short',
    slug: 'quan-short',
    name: 'Quần Short Nam Streetwear',
    h1: 'Quần Short Thể Thao & Streetwear Nam',
    metaTitle: 'Quần Short Nam Thể Thao & Streetwear | Nguyen Tu Fashion',
    metaDescription: 'Quần short nam kaki, short nỉ, short gió thể thao năng động tại Nguyen Tu Fashion Ninh Bình. Thoáng mát, phom chuẩn trên gối, giao hỏa tốc 2H.',
    heroDesc: 'Năng động, thoáng mát, phom trên gối gọn gàng — dễ dàng phối cùng áo thun oversize hoặc áo khoác gió.',
    seoHtml: `
      <h2>Quần Short Nam Năng Động Cho Mùa Hè &amp; Dạo Phố</h2>
      <p>Chất liệu thoáng nhẹ, co giãn tốt và đường cắt gọn gàng giúp quần short Nguyen Tu Fashion trở thành item không thể thiếu trong tủ đồ hàng ngày, nổi bật như <a href="/san-pham/quan-short-dsquared2-d2-lettering-phoi-la-phong-do">Quần Short Dsquared2 "D2 Lettering" Phối Lá Phong Đỏ</a>. Phối cực ăn ý cùng <a href="/danh-muc/ao-thun">áo thun oversize</a> và <a href="/danh-muc/giay-sneaker">giày sneakers</a>.</p>
    `
  },
  {
    key: 'tracksuit',
    slug: 'bo-the-thao',
    name: 'Bộ Thể Thao & Tracksuit',
    h1: 'Bộ Nỉ & Tracksuit Thể Thao Streetwear',
    metaTitle: 'Bộ Thể Thao & Tracksuit Nam Ninh Bình | Nguyen Tu Fashion',
    metaDescription: 'Mua bộ quần áo thể thao, tracksuit Adidas Argentina, set nỉ thể thao nam cao cấp tại Ninh Bình. Phom chuẩn, mặc cả set cực ngầu, ship nhanh 2H.',
    heroDesc: 'Set đồ thể thao đồng bộ tiện lợi, chất vải co giãn thoải mái, mặc đi chơi, tập luyện hay dạo phố đều nổi bật.',
    seoHtml: `
      <h2>Bộ Tracksuit &amp; Đồ Thể Thao Nam Cao Cấp</h2>
      <p>Tiết kiệm thời gian phối đồ mà vẫn giữ trọn khí chất thể thao hiện đại với các bộ <strong>tracksuit đồng bộ</strong> tại Nguyen Tu Fashion. Bạn có thể mặc nguyên set hoặc tách lẻ áo khoác/quần phối cùng áo thun basic và sneakers.</p>
    `
  },
  {
    key: 'shoes',
    slug: 'giay-sneaker',
    name: 'Giày Sneakers Streetwear',
    h1: 'Giày Sneakers Nam Streetwear & Retro',
    metaTitle: 'Giày Sneakers Nam Streetwear Ninh Bình | Nguyen Tu Fashion',
    metaDescription: 'Giày sneakers nam Samba, Air Force 1, Jordan 1 Low phối màu cực chất tại Nguyen Tu Fashion Ninh Bình. Đế êm, đủ size 39-44, đổi size miễn phí 7 ngày.',
    heroDesc: 'Tuyển chọn các phối màu Samba OG, Air Force 1, Jordan 1 Low dễ phối đồ, đế êm nhẹ cho mọi bước chân.',
    seoHtml: `
      <h2>Giày Sneakers Streetwear Chuẩn Form Tại Ninh Bình</h2>
      <p>Hoàn thiện outfit đường phố với những đôi <strong>sneakers kinh điển</strong> như Adidas Samba OG, Air Force 1 Denim hay Jordan 1 Low. Hỗ trợ thử giày trực tiếp tại Showroom Khánh Nhạc - Ninh Bình hoặc đổi size tận nhà trong 7 ngày.</p>
    `
  },
  {
    key: 'hat',
    slug: 'mu-non',
    name: 'Mũ & Nón Streetwear',
    h1: 'Mũ Lưỡi Trai & Nón Bucket Streetwear',
    metaTitle: 'Mũ Lưỡi Trai & Nón Bucket Nam Ninh Bình | Nguyen Tu Fashion',
    metaDescription: 'Mũ lưỡi trai thể thao, nón bucket denim monogram cá tính tại Nguyen Tu Fashion Ninh Bình. Điểm nhấn hoàn hảo cho outfit streetwear, giao nhanh 2H.',
    heroDesc: 'Mũ lưỡi trai form cứng và nón bucket denim giúp nâng tầm điểm nhấn cho mọi set đồ đi chơi, check-in.',
    seoHtml: `
      <h2>Phụ Kiện Mũ Lưỡi Trai &amp; Nón Bucket Thời Trang</h2>
      <p>Một chiếc mũ lưỡi trai hoặc nón bucket đúng tông màu sẽ hoàn thiện tổng thể outfit chỉ trong vài giây. Chất liệu vải kaki/denim đứng phom, thêu sắc nét và dễ vệ sinh.</p>
    `
  },
  {
    key: 'bag',
    slug: 'tui-balo',
    name: 'Túi Xách & Balo Nam',
    h1: 'Balo, Túi Đeo Chéo & Túi Du Lịch Streetwear',
    metaTitle: 'Túi Đeo Chéo & Balo Nam Streetwear | Nguyen Tu Fashion',
    metaDescription: 'Balo denim monogram, túi đeo chéo, túi du lịch nam thời trang tại Nguyen Tu Fashion Ninh Bình. Bền đẹp, tiện dụng, đồng kiểm khi nhận hàng.',
    heroDesc: 'Balo và túi xách thiết kế tinh tế, ngăn chứa rộng rãi, bền bỉ đồng hành đi học, đi làm và du lịch.',
    seoHtml: `
      <h2>Balo &amp; Túi Đeo Chéo Streetwear Đẳng Cấp</h2>
      <p>Các mẫu balo Christopher, Discovery Denim và túi xách du lịch tại Nguyen Tu Fashion kết hợp hoàn hảo giữa công năng chứa đồ và thẩm mỹ thời trang đường phố hiện đại.</p>
    `
  }
];

const CATEGORY_BY_KEY = Object.fromEntries(CATEGORY_LIST.map(c => [c.key, c]));
const CATEGORY_BY_SLUG = Object.fromEntries(CATEGORY_LIST.map(c => [c.slug, c]));

// ==========================================
// 3. POLICY, FAQ & ABOUT PAGES (E-E-A-T)
// ==========================================
const POLICY_PAGES = {
  'doi-tra': {
    path: '/chinh-sach/doi-tra',
    breadcrumb: 'Chính Sách Đổi Trả 7 Ngày',
    badge: 'CHÍNH SÁCH KHÁCH HÀNG',
    h1: 'Chính Sách Đổi Size & Đổi Trả Miễn Phí 7 Ngày',
    metaTitle: 'Chính Sách Đổi Trả & Đổi Size 7 Ngày | Nguyen Tu Fashion',
    metaDescription: 'Cam kết đổi size miễn phí trong 7 ngày tại Nguyen Tu Fashion Ninh Bình. Kiểm tra hàng trước khi thanh toán, hỗ trợ đổi tận nhà hoặc tại Showroom Khánh Nhạc.',
    updatedAt: '2026-10-18',
    bodyHtml: `
      <p>Tại <strong>Nguyen Tu Fashion Ninh Bình</strong>, trải nghiệm vừa vặn và sự hài lòng của bạn luôn được đặt lên hàng đầu. Chúng tôi áp dụng chính sách <strong>đổi size &amp; đổi sản phẩm trong vòng 7 ngày</strong> kể từ ngày nhận hàng với quy trình nhanh gọn.</p>
      <h2>1. Điều kiện áp dụng đổi trả</h2>
      <ul>
        <li>Sản phẩm còn nguyên tem mác, chưa qua giặt tẩy, chưa sử dụng và không có mùi lạ.</li>
        <li>Thời gian yêu cầu đổi trả trong vòng <strong>07 ngày</strong> tính từ thời điểm giao hàng thành công.</li>
        <li>Áp dụng cho cả đơn mua trực tiếp tại Showroom Khánh Nhạc và đơn đặt online giao hàng toàn quốc.</li>
      </ul>
      <h2>2. Các trường hợp được hỗ trợ đổi miễn phí</h2>
      <ul>
        <li><strong>Đổi size miễn phí:</strong> Khách hàng mặc chật hoặc rộng cần đổi sang size khác cùng mẫu (hoặc sang mẫu khác giá trị tương đương/cao hơn).</li>
        <li><strong>Lỗi từ nhà sản xuất / giao nhầm:</strong> Rách, bung chỉ, phai màu bất thường, giao sai mẫu hoặc sai size — Nguyen Tu Fashion chịu <strong>100% chi phí vận chuyển 2 chiều</strong>.</li>
      </ul>
      <h2>3. Quy trình đổi hàng trong 3 bước</h2>
      <ol>
        <li>Liên hệ Hotline/Zalo <a href="tel:0342767002"><strong>0342.767.002</strong></a> kèm mã đơn hàng (VD: <code>NT-NB...</code>) hoặc số điện thoại đặt hàng.</li>
        <li>Nhân viên xác nhận size còn kho ngay lập tức.</li>
        <li>Tại Ninh Bình, shipper giao hàng đổi tận nơi trong 2–4 giờ; khách ngoại tỉnh gửi chuyển phát nhanh hoặc đổi đồng kiểm 2 chiều với bưu tá.</li>
      </ol>
      <p>Xem thêm <a href="/#size-calc">Bảng Tính Size Streetwear</a> hoặc ghé trực tiếp <a href="/contact">Showroom Khánh Nhạc - Ninh Bình</a> để thử đồ miễn phí.</p>
    `
  },
  'van-chuyen': {
    path: '/chinh-sach/van-chuyen',
    breadcrumb: 'Vận Chuyển Hỏa Tốc Ninh Bình',
    badge: 'GIAO HÀNG TOÀN QUỐC',
    h1: 'Chính Sách Vận Chuyển & Giao Hỏa Tốc 2H Ninh Bình',
    metaTitle: 'Chính Sách Vận Chuyển Hỏa Tốc 2H Ninh Bình | Nguyen Tu Fashion',
    metaDescription: 'Giao hàng hỏa tốc 2H tại Khánh Nhạc, Yên Khánh, TP. Ninh Bình & Freeship đơn từ 299K. Ship COD toàn quốc 2-4 ngày, đồng kiểm trước khi thanh toán.',
    updatedAt: '2026-10-18',
    bodyHtml: `
      <p><strong>Nguyen Tu Fashion</strong> vận hành đội ngũ giao hàng nhanh nội tỉnh kết hợp cùng các đối tác vận chuyển toàn quốc giúp bạn nhận đồ nhanh nhất, an toàn nhất.</p>
      <h2>1. Giao hàng Hỏa Tốc 1–2 giờ tại Ninh Bình</h2>
      <ul>
        <li><strong>Khánh Nhạc &amp; Huyện Yên Khánh:</strong> Giao nhanh chỉ từ <strong>30 – 60 phút</strong>.</li>
        <li><strong>TP. Ninh Bình, Hoa Lư, TP. Tam Điệp:</strong> Giao hỏa tốc trong vòng <strong>2 giờ</strong> (khung giờ 08:30 – 21:00 hàng ngày).</li>
        <li><strong>Kim Sơn, Yên Mô, Gia Viễn, Nho Quan:</strong> Giao nhanh trong ngày.</li>
        <li><strong>Ưu đãi Freeship:</strong> Miễn phí vận chuyển toàn tỉnh Ninh Bình cho đơn hàng từ <strong>299.000₫</strong>.</li>
      </ul>
      <h2>2. Giao hàng COD Toàn Quốc</h2>
      <ul>
        <li><strong>Miền Bắc (Hà Nội, Hải Phòng, Nam Định, Thanh Hóa...):</strong> 1 – 2 ngày làm việc.</li>
        <li><strong>Miền Trung &amp; Miền Nam (Đà Nẵng, TP.HCM...):</strong> 2 – 4 ngày làm việc.</li>
        <li>Phí vận chuyển tiêu chuẩn chỉ 25.000₫ – 30.000₫, miễn phí cho đơn hàng đạt ngưỡng Freeship.</li>
      </ul>
      <h2>3. Quyền lợi Đồng Kiểm Khi Nhận Hàng</h2>
      <p>100% đơn hàng từ Nguyen Tu Fashion đều được <strong>mở hộp kiểm tra mẫu mã, chất vải và đúng size</strong> trước khi thanh toán cho bưu tá. Bạn có thể theo dõi trạng thái vận đơn trực tuyến tại trang <a href="/orders">Tra Cứu Đơn Hàng</a>.</p>
    `
  },
  'thanh-toan': {
    path: '/chinh-sach/thanh-toan',
    breadcrumb: 'Hình Thức Thanh Toán',
    badge: 'AN TOÀN & TIỆN LỢI',
    h1: 'Hình Thức Thanh Toán Tại Nguyen Tu Fashion (VietQR & COD)',
    metaTitle: 'Hình Thức Thanh Toán VietQR & COD | Nguyen Tu Fashion Ninh Bình',
    metaDescription: 'Hỗ trợ thanh toán COD (kiểm tra hàng trước khi trả tiền) và chuyển khoản VietQR tức thì 0đ phí giao dịch tại Nguyen Tu Fashion Ninh Bình.',
    updatedAt: '2026-10-18',
    bodyHtml: `
      <p>Để giúp khách hàng mua sắm thuận tiện và an tâm tuyệt đối, <strong>Nguyen Tu Fashion</strong> hỗ trợ 3 phương thức thanh toán linh hoạt:</p>
      <h2>1. Thanh toán khi nhận hàng (Ship COD)</h2>
      <p>Bạn không cần chuyển khoản trước. Khi shipper giao hàng tới, bạn được quyền <strong>mở gói hàng kiểm tra đúng mẫu, đúng size và chất lượng vải</strong> trước khi thanh toán tiền mặt cho nhân viên giao hàng.</p>
      <h2>2. Chuyển khoản nhanh VietQR (Miễn phí giao dịch)</h2>
      <p>Tại bước <a href="/checkout">Thanh Toán</a>, hệ thống tự động tạo mã <strong>VietQR</strong> đã điền sẵn số tiền chính xác và mã đơn hàng. Bạn chỉ cần mở ứng dụng Ngân hàng bất kỳ (Vietcombank, MB Bank, Techcombank, BIDV, TPBank...) hoặc ví MoMo để quét mã trong 3 giây.</p>
      <h2>3. Thanh toán trực tiếp tại Showroom Khánh Nhạc</h2>
      <p>Khi mua sắm trực tiếp tại <a href="/contact">Showroom Nguyen Tu Fashion — Khánh Nhạc, Yên Khánh, Ninh Bình</a>, bạn có thể thanh toán bằng tiền mặt hoặc quét mã QR chuyển khoản tức thì.</p>
      <p>Cần hỗ trợ xác nhận giao dịch? Gọi ngay Hotline <a href="tel:0342767002"><strong>0342.767.002</strong></a> hoặc nhắn <a href="https://zalo.me/0342767002" target="_blank" rel="noopener noreferrer">Zalo CSKH</a>.</p>
    `
  },
  'cau-hoi-thuong-gap': {
    path: '/chinh-sach/cau-hoi-thuong-gap',
    breadcrumb: 'Câu Hỏi Thường Gặp (FAQs)',
    badge: 'HỖ TRỢ KHÁCH HÀNG 24/7',
    h1: 'Câu Hỏi Thường Gặp (FAQs) — Nguyen Tu Fashion Ninh Bình',
    metaTitle: 'Câu Hỏi Thường Gặp (FAQs) | Nguyen Tu Fashion Ninh Bình',
    metaDescription: 'Giải đáp mọi thắc mắc về chọn size streetwear, giao hàng hỏa tốc 2H Ninh Bình, chính sách đổi size 7 ngày và thanh toán VietQR/COD tại Nguyen Tu Fashion.',
    updatedAt: '2026-10-18',
    faqs: [
      {
        q: 'Nguyen Tu Fashion có cho kiểm tra hàng trước khi thanh toán không?',
        a: 'Có. 100% đơn hàng đặt tại Nguyen Tu Fashion đều được đồng kiểm (mở gói kiểm tra mẫu mã, chất liệu, đúng size) trước khi thanh toán cho shipper.'
      },
      {
        q: 'Mặc không vừa size có được đổi không và thời gian bao lâu?',
        a: 'Bạn được đổi size miễn phí trong vòng 7 ngày kể từ ngày nhận hàng, chỉ cần sản phẩm còn nguyên tem mác và chưa qua sử dụng/giặt tẩy.'
      },
      {
        q: 'Giao hàng tại Ninh Bình mất bao lâu? Có Freeship không?',
        a: 'Khu vực Khánh Nhạc, Yên Khánh giao nhanh 30-60 phút; TP. Ninh Bình, Hoa Lư, Tam Điệp giao hỏa tốc trong 2 giờ. Miễn phí vận chuyển toàn Ninh Bình cho đơn từ 299.000₫.'
      },
      {
        q: 'Làm sao để chọn đúng size áo oversize hoặc áo khoác khi mua online?',
        a: 'Bạn có thể dùng Bảng Tính Size Streetwear tự động ngay trên trang chủ (nhập chiều cao, cân nặng và gu mặc ôm/vừa/oversize) hoặc nhắn Zalo 0342.767.002 để stylist tư vấn trực tiếp.'
      },
      {
        q: 'Showroom Nguyen Tu Fashion ở đâu và mở cửa mấy giờ?',
        a: 'Showroom tọa lạc tại Khánh Nhạc, Yên Khánh, Ninh Bình, mở cửa tất cả các ngày trong tuần từ 08:30 đến 22:00.'
      },
      {
        q: 'Tôi có mã giảm giá thì nhập ở đâu?',
        a: 'Bạn có thể nhập mã ưu đãi (ví dụ mã NINHBINH giảm 15%) trực tiếp trong Giỏ hàng hoặc tại trang Thanh toán trước khi bấm Hoàn tất đặt hàng.'
      }
    ],
    bodyHtml: `
      <p>Tổng hợp các câu hỏi phổ biến nhất từ khách hàng khi mua sắm thời trang Streetwear tại <strong>Nguyen Tu Fashion Ninh Bình</strong>:</p>
      <div class="faq-list">
        <h2>1. Nguyen Tu Fashion có cho kiểm tra hàng trước khi thanh toán không?</h2>
        <p><strong>Có.</strong> 100% đơn hàng đều hỗ trợ đồng kiểm — bạn được mở gói kiểm tra đúng mẫu, chất vải và đúng size trước khi thanh toán cho bưu tá.</p>
        <h2>2. Mặc không vừa size có được đổi không?</h2>
        <p>Bạn được <strong>đổi size miễn phí trong vòng 7 ngày</strong> kể từ ngày nhận hàng (sản phẩm còn nguyên tem mác, chưa giặt). Xem chi tiết tại <a href="/chinh-sach/doi-tra">Chính Sách Đổi Trả 7 Ngày</a>.</p>
        <h2>3. Giao hàng tại Ninh Bình mất bao lâu và phí ship bao nhiêu?</h2>
        <p>Khánh Nhạc &amp; Yên Khánh giao từ 30–60 phút; TP. Ninh Bình, Hoa Lư, Tam Điệp giao <strong>hỏa tốc 2H</strong>. Miễn phí vận chuyển toàn Ninh Bình cho đơn từ <strong>299.000₫</strong>. Xem thêm <a href="/chinh-sach/van-chuyen">Chính Sách Vận Chuyển</a>.</p>
        <h2>4. Làm sao để chọn đúng size áo thun oversize và áo khoác?</h2>
        <p>Hãy kéo thanh trượt chiều cao &amp; cân nặng tại <a href="/#size-calc">Bảng Tính Size Streetwear</a> hoặc nhắn trực tiếp Zalo <a href="https://zalo.me/0342767002" target="_blank" rel="noopener noreferrer">0342.767.002</a> để được tư vấn phom chuẩn nhất.</p>
        <h2>5. Showroom Nguyen Tu Fashion ở đâu và mở cửa khung giờ nào?</h2>
        <p>Showroom nằm tại <strong>Khánh Nhạc, Yên Khánh, Ninh Bình</strong>, mở cửa hàng ngày từ <strong>08:30 – 22:00</strong>. Xem bản đồ và thông tin liên hệ tại <a href="/contact">Trang Liên Hệ</a>.</p>
        <h2>6. Cách áp dụng mã giảm giá khi đặt hàng?</h2>
        <p>Nhập mã voucher (ví dụ: <code>NINHBINH</code> giảm 15%) tại ô Voucher trong Giỏ hàng hoặc trang Thanh toán, hệ thống sẽ tự động trừ tiền ngay lập tức.</p>
      </div>
    `
  },
  'gioi-thieu': {
    path: '/gioi-thieu',
    breadcrumb: 'Giới Thiệu Thương Hiệu',
    badge: 'EST. 2026 • NINH BÌNH',
    h1: 'Giới Thiệu Nguyen Tu Fashion — Local Brand Streetwear Giới Trẻ Ninh Bình',
    metaTitle: 'Giới Thiệu Nguyen Tu Fashion Ninh Bình | Ship 2H, Đổi 7 Ngày',
    metaDescription: 'Showroom Nguyen Tu Fashion Khánh Nhạc, Yên Khánh, Ninh Bình (08:30–22:00). Streetwear từ 190K, Ship 2H Ninh Bình, đồng kiểm & đổi size 7 ngày miễn phí.',
    updatedAt: '2026-12-18',
    bodyHtml: `
      <p><strong>NGUYEN TU FASHION (EST. 2026)</strong> ra đời với khát vọng mang thời trang đường phố (Streetwear) chất lượng cao, thiết kế bắt nhịp xu hướng quốc tế đến gần hơn với cộng đồng giới trẻ tại <strong>Ninh Bình</strong> và toàn quốc.</p>
      <h2>Tầm nhìn &amp; Giá trị cốt lõi</h2>
      <ul>
        <li><strong>Style (Phong cách):</strong> Cập nhật liên tục các xu hướng mới nhất như Blokecore, Gorpcore, Oversize Minimalist, Denim Vintage.</li>
        <li><strong>Comfort (Thoải mái):</strong> Ưu tiên chất liệu vải tuyển chọn (cotton 250gsm, dù gió 2 lớp thoáng khí, denim đứng phom) phù hợp khí hậu Việt Nam.</li>
        <li><strong>Confidence (Tự tin):</strong> Mỗi sản phẩm đều được tư vấn phom dáng chuẩn theo chiều cao, cân nặng để bạn luôn nổi bật dù đi học, đi cafe hay du lịch.</li>
      </ul>
      <h2>Showroom trải nghiệm tại Khánh Nhạc, Yên Khánh, Ninh Bình</h2>
      <p>Không chỉ là cửa hàng online, Nguyen Tu Fashion đầu tư không gian Showroom hiện đại tại <strong>Khánh Nhạc, Yên Khánh, Ninh Bình</strong> với hệ thống đèn studio, phòng thử đồ rộng rãi và đội ngũ stylist tư vấn tận tâm từ 08:30 – 22:00 mỗi ngày.</p>
      <p>Khám phá ngay <a href="/products">50+ sản phẩm mới nhất</a> hoặc đọc thêm mẹo phối đồ tại <a href="/blog">Tạp Chí Streetwear</a>.</p>
    `
  }
};

// ==========================================
// 4. PRODUCT & ARTICLE SLUG HELPERS
// ==========================================
function ensureDatabaseSlugs(db) {
  if (!db) return db;
  const usedProdSlugs = new Set();
  if (Array.isArray(db.products)) {
    db.products.forEach(p => {
      let base = p.slug ? slugifyVi(p.slug) : slugifyVi(p.title || p.id);
      if (!base) base = slugifyVi(p.id || 'san-pham');
      let candidate = base;
      if (usedProdSlugs.has(candidate)) {
        candidate = `${base}-${slugifyVi(p.id || 'v')}`;
      }
      usedProdSlugs.add(candidate);
      p.slug = candidate;
    });
  }

  const usedArtSlugs = new Set();
  if (Array.isArray(db.articles)) {
    db.articles.forEach(a => {
      let base = a.slug ? slugifyVi(a.slug) : slugifyVi(a.title || a.id);
      if (!base) base = slugifyVi(a.id || 'bai-viet');
      let candidate = base;
      if (usedArtSlugs.has(candidate)) {
        candidate = `${base}-${slugifyVi(a.id || 'v')}`;
      }
      usedArtSlugs.add(candidate);
      a.slug = candidate;
    });
  }

  return db;
}

function getProductUrl(product) {
  if (!product) return '/products';
  const slug = product.slug || slugifyVi(product.title || product.id);
  return `/san-pham/${slug}`;
}

function getCategoryUrl(categoryKey) {
  if (!categoryKey || categoryKey === 'all') return '/products';
  const meta = CATEGORY_BY_KEY[categoryKey];
  return meta ? `/danh-muc/${meta.slug}` : `/products?category=${encodeURIComponent(categoryKey)}`;
}

function getArticleUrl(article) {
  if (!article) return '/blog';
  const slug = article.slug || slugifyVi(article.title || article.id);
  return `/bai-viet/${slug}`;
}

function findProductByParam(db, param) {
  if (!param || !db || !Array.isArray(db.products)) return null;
  const q = decodeURIComponent(String(param)).trim().toLowerCase();
  return db.products.find(p =>
    (p.slug && p.slug.toLowerCase() === q) ||
    (p.id && p.id.toLowerCase() === q)
  ) || null;
}

function findArticleByParam(db, param) {
  if (!param || !db || !Array.isArray(db.articles)) return null;
  const q = decodeURIComponent(String(param)).trim().toLowerCase();
  return db.articles.find(a =>
    (a.slug && a.slug.toLowerCase() === q) ||
    (a.id && a.id.toLowerCase() === q)
  ) || null;
}

// ==========================================
// 5. STRUCTURED DATA (JSON-LD) BUILDERS
// ==========================================
function buildOrganizationSchema(settings = {}) {
  const sameAs = [];
  if (settings.facebook) sameAs.push(settings.facebook);
  else sameAs.push('https://www.facebook.com/share/1EuzNVRiqY/?mibextid=wwXIfr');
  if (settings.zalo) sameAs.push(settings.zalo);
  else sameAs.push('https://zalo.me/0342767002');

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: settings.storeName || 'NGUYEN TU FASHION',
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/assets/images/logo.png`
    },
    contactPoint: [{
      '@type': 'ContactPoint',
      telephone: '+84-342-767-002',
      contactType: 'customer service',
      areaServed: 'VN',
      availableLanguage: ['Vietnamese']
    }],
    sameAs
  };
}

function buildWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    inLanguage: 'vi-VN',
    publisher: { '@id': `${SITE_URL}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/products?search={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  };
}

function buildLocalBusinessSchema(settings = {}) {
  const phone = settings.hotline || '0342.767.002';
  const email = settings.email || 'ntu16053@gmail.com';
  return {
    '@context': 'https://schema.org',
    '@type': 'ClothingStore',
    '@id': `${SITE_URL}/#store`,
    name: 'NGUYEN TU FASHION — Showroom Khánh Nhạc Ninh Bình',
    image: `${SITE_URL}/assets/images/showroom-flagship-ninhbinh.webp`,
    url: `${SITE_URL}/`,
    telephone: phone,
    email,
    priceRange: '150.000₫ - 3.500.000₫',
    currenciesAccepted: 'VND',
    paymentAccepted: 'Cash, VietQR, Bank Transfer',
    parentOrganization: { '@id': `${SITE_URL}/#organization` },
    hasMap: 'https://maps.google.com/?q=Khanh+Nhac+Yen+Khanh+Ninh+Binh',
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 20.1975,
      longitude: 106.0381
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Khánh Nhạc, Yên Khánh',
      addressLocality: 'Yên Khánh',
      addressRegion: 'Ninh Bình',
      postalCode: '430000',
      addressCountry: 'VN'
    },
    areaServed: {
      '@type': 'AdministrativeArea',
      name: 'Ninh Bình'
    },
    openingHoursSpecification: [{
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '08:30',
      closes: '22:00'
    }],
    sameAs: [
      settings.facebook || 'https://www.facebook.com/share/1EuzNVRiqY/?mibextid=wwXIfr',
      settings.zalo || 'https://zalo.me/0342767002'
    ]
  };
}

function buildBreadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      item: it.url.startsWith('http') ? it.url : `${SITE_URL}${it.url}`
    }))
  };
}

function buildProductSchema(product, productReviews = []) {
  const url = `${SITE_URL}${getProductUrl(product)}`;
  const images = [toAbsoluteUrl(product.image)];
  if (product.imageHover && product.imageHover !== product.image) {
    images.push(toAbsoluteUrl(product.imageHover));
  }
  const stockValues = product.stock && typeof product.stock === 'object'
    ? Object.values(product.stock).map(Number)
    : [10];
  const inStock = stockValues.some(v => v > 0);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    image: images,
    description: product.metaDescription || product.description || `${product.title} chính hãng tại Nguyen Tu Fashion Ninh Bình.`,
    sku: (product.id || '').toUpperCase(),
    mpn: (product.id || '').toUpperCase(),
    brand: {
      '@type': 'Brand',
      name: 'NGUYEN TU FASHION'
    },
    category: product.categoryName || 'Streetwear',
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'VND',
      price: String(Number(product.price) || 0),
      validFrom: '2026-01-01',
      priceValidUntil: '2027-12-31',
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: 'NGUYEN TU FASHION'
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: 'VN'
        },
        shippingRate: {
          '@type': 'MonetaryAmount',
          value: Number(product.price) >= 299000 ? '0' : '25000',
          currency: 'VND'
        },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: {
            '@type': 'QuantitativeValue',
            minValue: 0,
            maxValue: 1,
            unitCode: 'DAY'
          },
          transitTime: {
            '@type': 'QuantitativeValue',
            minValue: 0,
            maxValue: 3,
            unitCode: 'DAY'
          }
        }
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'VN',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 7,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/FreeReturn'
      }
    }
  };

  const reviewCount = Math.max(Number(product.reviews) || 0, productReviews.length);
  const ratingValue = Number(product.rating) || 5.0;
  if (reviewCount > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: ratingValue.toFixed(1),
      reviewCount: String(reviewCount),
      bestRating: '5',
      worstRating: '1'
    };
  }
  if (productReviews.length > 0) {
    schema.review = productReviews.slice(0, 5).map(r => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: r.name || 'Khách hàng Ninh Bình' },
      datePublished: (r.createdAt || '2026-10-18').slice(0, 10),
      reviewBody: r.comment || 'Sản phẩm đẹp, đúng form.',
      reviewRating: {
        '@type': 'Rating',
        ratingValue: String(Number(r.rating) || 5),
        bestRating: '5',
        worstRating: '1'
      }
    }));
  }

  return schema;
}

function buildItemListSchema(products, name) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 24).map((p, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${SITE_URL}${getProductUrl(p)}`,
      name: p.title
    }))
  };
}

function parseViDateToIso(dateStr, fallbackIso) {
  if (fallbackIso) return fallbackIso;
  if (!dateStr) return '2026-10-18T00:00:00+07:00';
  const m = String(dateStr).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}T08:00:00+07:00`;
  }
  return '2026-10-18T00:00:00+07:00';
}

function countArticleWords(article) {
  const blocks = Array.isArray(article && article.content) ? article.content : [];
  const raw = blocks.map(b => {
    if (!b) return '';
    if (b.type === 'table') {
      const h = Array.isArray(b.headers) ? b.headers.join(' ') : '';
      const r = Array.isArray(b.rows) ? b.rows.map(row => Array.isArray(row) ? row.join(' ') : '').join(' ') : '';
      return `${h} ${r}`;
    }
    if (Array.isArray(b.items)) return b.items.join(' ');
    return b.text || b.html || '';
  }).join(' ');
  const cleaned = raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return cleaned ? cleaned.split(' ').length : 0;
}

function buildArticleSchema(article) {
  const url = `${SITE_URL}${getArticleUrl(article)}`;
  const datePublished = parseViDateToIso(article.publishDate, article.createdAt);
  const dateModified = article.updatedAt || datePublished;
  const wordCount = countArticleWords(article);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url
    },
    headline: article.title,
    description: article.metaDescription || article.excerpt || article.title,
    image: [toAbsoluteUrl(article.ogImage || article.thumbnail)],
    articleSection: article.categoryName || 'Streetwear',
    author: {
      '@type': 'Person',
      name: article.author || 'Nguyen Tu Stylist'
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/assets/images/logo.png`
      }
    },
    datePublished,
    dateModified,
    inLanguage: 'vi-VN'
  };
  if (wordCount > 0) {
    schema.wordCount = wordCount;
  }
  if (Array.isArray(article.keywords) && article.keywords.length > 0) {
    schema.keywords = article.keywords.join(', ');
  } else if (article.categoryName) {
    schema.keywords = `${article.categoryName}, Nguyen Tu Fashion, Streetwear Ninh Bình`;
  }
  return schema;
}

function buildFaqSchema(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(item => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a
      }
    }))
  };
}

// ==========================================
// 6. HEAD SEO & TRACKING INJECTION
// ==========================================
function buildTrackingTags(settings = {}) {
  const seo = settings.seo || {};
  let gsc = (process.env.GSC_VERIFICATION || seo.gscVerification || '').trim();
  const gscMetaMatch = gsc.match(/content=["']([^"']+)["']/i);
  if (gscMetaMatch) gsc = gscMetaMatch[1].trim();
  let bing = (process.env.BING_VERIFICATION || seo.bingVerification || '').trim();
  const bingMetaMatch = bing.match(/content=["']([^"']+)["']/i);
  if (bingMetaMatch) bing = bingMetaMatch[1].trim();
  const ga4 = (process.env.GA4_MEASUREMENT_ID || seo.ga4Id || '').trim();
  const gtm = (process.env.GTM_ID || seo.gtmId || '').trim();
  const fbPixel = (process.env.FB_PIXEL_ID || seo.fbPixelId || '').trim();

  const tags = [];
  if (gsc) {
    tags.push(`<meta name="google-site-verification" content="${escapeAttr(gsc)}">`);
  }
  if (bing) {
    tags.push(`<meta name="msvalidate.01" content="${escapeAttr(bing)}">`);
  }
  if (ga4 && /^G-[A-Z0-9]+$/i.test(ga4)) {
    tags.push(
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${escapeAttr(ga4)}"></script>` +
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${escapeAttr(ga4)}',{send_page_view:true});</script>`
    );
  }
  if (gtm && /^GTM-[A-Z0-9]+$/i.test(gtm)) {
    tags.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${escapeAttr(gtm)}');</script>`
    );
  }
  if (fbPixel && /^\d+$/.test(fbPixel)) {
    tags.push(
      `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${escapeAttr(fbPixel)}');fbq('track','PageView');</script>`
    );
  }
  return tags.join('\n  ');
}

function injectHeadSeo(html, opts) {
  const {
    title,
    description,
    canonicalPath = '/',
    robots = 'index, follow, max-image-preview:large',
    ogType = 'website',
    ogImage = DEFAULT_OG_IMAGE,
    ogImageAlt = title,
    schemas = [],
    settings = {},
    addBaseHref = false,
    disableTracking = false,
    ssrScript = '',
    preloadImage = ''
  } = opts;

  const canonicalUrl = canonicalPath.startsWith('http')
    ? canonicalPath
    : `${SITE_URL}${canonicalPath.startsWith('/') ? canonicalPath : '/' + canonicalPath}`;
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeAttr(truncateMeta(description, 160));
  const safeOgImg = escapeAttr(toAbsoluteUrl(ogImage));
  const safeOgAlt = escapeAttr(ogImageAlt || title);

  let out = html;

  // Replace existing <title> and <meta name="description">
  if (/<title>[\s\S]*?<\/title>/i.test(out)) {
    out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  }
  if (/<meta\s+name=["']description["'][^>]*>/i.test(out)) {
    out = out.replace(/<meta\s+name=["']description["'][^>]*>/i, `<meta name="description" content="${safeDesc}">`);
  }

  // Strip any pre-existing injected SEO blocks if re-rendered
  out = out.replace(/<!-- SEO-START -->[\s\S]*?<!-- SEO-END -->\s*/g, '');

  const htmlWithoutScripts = out.replace(/<script[\s\S]*?<\/script>/gi, '');
  const baseTag = addBaseHref && !/<base\s/i.test(htmlWithoutScripts) ? `<base href="/">\n  ` : '';
  const preloadTag = preloadImage
    ? `<link rel="preload" as="image" href="${escapeAttr(toRootRelative(preloadImage))}" fetchpriority="high">\n  `
    : '';
  const schemaScripts = schemas
    .filter(Boolean)
    .map(s => `<script type="application/ld+json">${safeJsonLd(s)}</script>`)
    .join('\n  ');
  const trackingHtml = disableTracking ? '' : buildTrackingTags(settings);

  const seoBlock = `<!-- SEO-START -->
  <meta name="robots" content="${escapeAttr(robots)}">
  <link rel="canonical" href="${escapeAttr(canonicalUrl)}">
  <meta property="og:locale" content="vi_VN">
  <meta property="og:type" content="${escapeAttr(ogType)}">
  <meta property="og:site_name" content="${escapeAttr(SITE_NAME)}">
  <meta property="og:title" content="${escapeAttr(title)}">
  <meta property="og:description" content="${safeDesc}">
  <meta property="og:url" content="${escapeAttr(canonicalUrl)}">
  <meta property="og:image" content="${safeOgImg}">
  <meta property="og:image:alt" content="${safeOgAlt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeAttr(title)}">
  <meta name="twitter:description" content="${safeDesc}">
  <meta name="twitter:image" content="${safeOgImg}">
  ${trackingHtml}
  ${schemaScripts}
  ${ssrScript ? `<script>${ssrScript}</script>` : ''}
  <!-- SEO-END -->`;

  if (baseTag || preloadTag) {
    out = out.replace(/<head>/i, `<head>\n  ${baseTag}${preloadTag}`);
  }
  out = out.replace(/<\/head>/i, `  ${seoBlock}\n</head>`);
  return out;
}

// ==========================================
// 7. SSR BODY HYDRATION HELPERS
// ==========================================
function replaceElementContentById(html, id, newInnerHtml) {
  const re = new RegExp(`(<([a-z0-9]+)[^>]*\\bid=["']${id}["'][^>]*>)[\\s\\S]*?(<\\/\\2>)`, 'i');
  return html.replace(re, `$1${newInnerHtml}$3`);
}

function getProductAlt(product) {
  if (!product) return 'Sản phẩm thời trang Streetwear Nguyen Tu Fashion Ninh Bình';
  return product.imageAlt || product.title || 'Sản phẩm thời trang Streetwear Nguyen Tu Fashion Ninh Bình';
}

function buildSsrProductCards(products, { eagerCount = 0 } = {}) {
  return products.slice(0, 16).map((p, idx) => {
    const url = getProductUrl(p);
    const img = toRootRelative(p.image);
    const thumb = toThumbUrl(p.image);
    const imgAlt = getProductAlt(p);
    const loadingAttr = idx < eagerCount ? 'fetchpriority="high"' : 'loading="lazy"';
    const oldHtml = p.oldPrice && p.oldPrice > p.price
      ? `<span class="price-old">${formatVND(p.oldPrice)}</span>`
      : '';
    return `
      <article class="product-card" data-ssr="1">
        <div class="product-img-wrap">
          <a href="${escapeAttr(url)}" class="product-thumb-link">
            <img src="${escapeAttr(thumb)}" alt="${escapeAttr(imgAlt)}" class="product-img" width="400" height="400" ${loadingAttr} decoding="async"${thumb !== img ? ` onerror="this.onerror=null;this.src='${escapeAttr(img)}'"` : ''}>
          </a>
        </div>
        <div class="product-info">
          <span class="product-cat">${escapeHtml(p.categoryName || 'Streetwear')}</span>
          <h3 class="product-title" title="${escapeAttr(p.title)}">
            <a href="${escapeAttr(url)}" style="color:inherit; text-decoration:none;">${escapeHtml(p.title)}</a>
          </h3>
          <div class="product-price-row">
            <span class="price-current">${formatVND(p.price)}</span>
            ${oldHtml}
          </div>
        </div>
      </article>`;
  }).join('');
}

function buildSsrBlogSpotlight(top) {
  if (!top) return '';
  const topUrl = getArticleUrl(top);
  const fullThumb = toRootRelative(top.thumbnail || 'assets/images/hero-banner.webp');
  const thumb = toThumbUrl(fullThumb);
  return `
          <article class="blog-spotlight-card" data-ssr="1">
            <div class="blog-spotlight-thumb">
              <a href="${escapeAttr(topUrl)}" aria-label="${escapeAttr(top.title)}">
                <img src="${escapeAttr(thumb)}" alt="${escapeAttr(top.title)}" width="640" height="400" fetchpriority="high" decoding="async"${thumb !== fullThumb ? ` onerror="this.onerror=null;this.src='${escapeAttr(fullThumb)}'"` : ''}>
              </a>
            </div>
            <div class="blog-spotlight-content">
              <div class="blog-spotlight-meta">
                <span class="badge badge-hot">NỔI BẬT</span>
                <span class="blog-spotlight-cat">${escapeHtml(top.categoryName || 'Xu Hướng')}</span>
                <span class="blog-spotlight-sep">•</span>
                <span class="blog-spotlight-time">${escapeHtml(top.readTime || '4 phút đọc')}</span>
              </div>
              <h2 class="blog-spotlight-title">
                <a href="${escapeAttr(topUrl)}">${escapeHtml(top.title)}</a>
              </h2>
              <p class="blog-spotlight-excerpt">
                ${escapeHtml(top.excerpt || '')}
              </p>
              <div class="blog-spotlight-footer">
                <span class="blog-spotlight-author">Tác giả: <strong>${escapeHtml(top.author || 'Nguyen Tu Stylist')}</strong> • ${escapeHtml(top.publishDate || '')}</span>
                <a href="${escapeAttr(topUrl)}" class="btn btn-primary blog-spotlight-btn" aria-label="Đọc bài viết: ${escapeAttr(top.title)}">Đọc Bài Viết →</a>
              </div>
            </div>
          </article>`;
}

function buildSsrArticleCards(articles) {
  return articles.map(art => {
    const url = getArticleUrl(art);
    const fullThumb = toRootRelative(art.thumbnail || 'assets/images/hero-banner.webp');
    const thumb = toThumbUrl(fullThumb);
    return `
      <article class="blog-card" data-ssr="1">
        <div class="blog-card-thumb-wrap">
          <a href="${escapeAttr(url)}" aria-label="${escapeAttr(art.title)}">
            <img src="${escapeAttr(thumb)}" alt="${escapeAttr(art.title)}" width="480" height="300" loading="lazy" decoding="async"${thumb !== fullThumb ? ` onerror="this.onerror=null;this.src='${escapeAttr(fullThumb)}'"` : ''}>
          </a>
        </div>
        <div class="blog-card-body">
          <div class="blog-card-meta">
            <span class="blog-card-badge">${escapeHtml(art.categoryName || 'Xu Hướng')}</span>
            <span>•</span>
            <span>${escapeHtml(art.readTime || '4 phút đọc')}</span>
          </div>
          <h3 class="blog-card-title">
            <a href="${escapeAttr(url)}">${escapeHtml(art.title)}</a>
          </h3>
          <p class="blog-card-excerpt">${escapeHtml(art.excerpt || '')}</p>
          <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid rgba(255,255,255,0.06); padding-top:12px; margin-top:auto;">
            <span style="font-size:0.75rem; color:var(--text-muted);">${escapeHtml(art.publishDate || '')}</span>
            <a href="${escapeAttr(url)}" class="blog-card-readmore" aria-label="Đọc tiếp: ${escapeAttr(art.title)}">Đọc Tiếp →</a>
          </div>
        </div>
      </article>`;
  }).join('');
}

const CATEGORY_ARTICLE_KEYWORDS = {
  jacket: ['ao-khoac', 'blokecore', 'retro', 'khuy-tau', 'denim', 'streetwear', 'bao-quan', 'size'],
  tracksuit: ['ao-khoac', 'blokecore', 'tracksuit', 'the-thao', 'streetwear', 'size', 'hoa-lu'],
  tee: ['ao-thun', 'oversize', 'size', 'giat', 'bao-quan', 'cotton', 'streetwear', 'hoa-lu'],
  shirt: ['so-mi', 'denim', 'phoi', 'streetwear', 'hoa-lu', 'size', 'bao-quan'],
  pants: ['quan-jean', 'quan-au', 'ong-rong', 'quan-suong', 'phoi', 'size', 'streetwear'],
  short: ['quan', 'phoi', 'hoa-lu', 'size', 'bao-quan', 'streetwear', 'yen-khanh'],
  shoes: ['giay', 'jordan', 'samba', 'sneaker', 'blokecore', 'size', 'streetwear'],
  hat: ['phoi', 'hoa-lu', 'streetwear', 'xu-huong', 'yen-khanh', 'showroom'],
  bag: ['phoi', 'hoa-lu', 'streetwear', 'xu-huong', 'yen-khanh', 'showroom'],
  all: ['xu-huong', 'size', 'phoi', 'blokecore', 'hoa-lu', 'yen-khanh']
};

function scoreArticleAgainstKeywords(article, keywords) {
  const haystack = slugifyVi(`${article.slug || ''} ${article.title || ''} ${article.excerpt || ''} ${(article.keywords || []).join(' ')}`);
  let score = 0;
  keywords.forEach((kw, idx) => {
    if (kw && haystack.includes(kw)) {
      score += Math.max(1, keywords.length - idx);
    }
  });
  return score;
}

function findRelatedArticlesForCategory(articles, categoryKey = 'all', limit = 3) {
  const list = (articles || []).filter(a => !a.isNoindex);
  if (list.length === 0) return [];
  const kws = CATEGORY_ARTICLE_KEYWORDS[categoryKey] || CATEGORY_ARTICLE_KEYWORDS.all;
  return [...list]
    .map((art, idx) => ({ art, score: scoreArticleAgainstKeywords(art, kws), idx }))
    .sort((a, b) => (b.score - a.score) || (a.idx - b.idx))
    .slice(0, limit)
    .map(x => x.art);
}

function findRelatedArticlesForProduct(articles, product, limit = 3) {
  const list = (articles || []).filter(a => !a.isNoindex);
  if (list.length === 0) return [];
  const baseKws = CATEGORY_ARTICLE_KEYWORDS[(product && product.category) || 'all'] || CATEGORY_ARTICLE_KEYWORDS.all;
  const titleTokens = slugifyVi((product && product.title) || '')
    .split('-')
    .filter(t => t.length >= 4 && !['nguyen', 'fashion', 'nam', 'nu', 'mau', 'cao', 'cap'].includes(t));
  const combinedKws = [...new Set([...titleTokens.slice(0, 6), ...baseKws])];
  return [...list]
    .map((art, idx) => ({ art, score: scoreArticleAgainstKeywords(art, combinedKws), idx }))
    .sort((a, b) => (b.score - a.score) || (a.idx - b.idx))
    .slice(0, limit)
    .map(x => x.art);
}

function findRelatedArticlesForArticle(articles, currentArticle, limit = 3) {
  const list = (articles || []).filter(a => !a.isNoindex && a.id !== currentArticle.id && a.slug !== currentArticle.slug);
  if (list.length === 0) return [];
  const curTokens = slugifyVi(`${currentArticle.slug || ''} ${currentArticle.title || ''} ${(currentArticle.keywords || []).join(' ')}`)
    .split('-')
    .filter(t => t.length >= 4);
  const uniqueTokens = [...new Set(curTokens)].slice(0, 10);
  return [...list]
    .map((art, idx) => {
      const sameCatBonus = art.category && currentArticle.category && art.category === currentArticle.category ? 20 : 0;
      const kwScore = scoreArticleAgainstKeywords(art, uniqueTokens);
      return { art, score: sameCatBonus + kwScore, idx };
    })
    .sort((a, b) => (b.score - a.score) || (a.idx - b.idx))
    .slice(0, limit)
    .map(x => x.art);
}

function buildRelatedArticlesHubHtml(articles, { eyebrow = 'CẨM NANG STYLIST & CHỌN SIZE', heading = 'Bài Viết Phối Đồ & Chọn Size Liên Quan', ctaHref = '/blog', ctaText = 'Xem Tất Cả Bài Viết →' } = {}) {
  if (!articles || articles.length === 0) return '';
  const cards = articles.map(art => {
    const url = getArticleUrl(art);
    const fullThumb = toRootRelative(art.thumbnail || 'assets/images/hero-banner.webp');
    const thumb = toThumbUrl(fullThumb);
    return `
      <article class="topic-hub-card" data-ssr="1">
        <a href="${escapeAttr(url)}" class="topic-hub-thumb" aria-label="${escapeAttr(art.title)}">
          <img src="${escapeAttr(thumb)}" alt="${escapeAttr(art.title)}" width="480" height="300" loading="lazy" decoding="async"${thumb !== fullThumb ? ` onerror="this.onerror=null;this.src='${escapeAttr(fullThumb)}'"` : ''}>
        </a>
        <div class="topic-hub-body">
          <div class="topic-hub-meta">
            <span class="topic-hub-badge">${escapeHtml(art.categoryName || 'Cẩm Nang')}</span>
            <span>•</span>
            <span>${escapeHtml(art.readTime || '5 phút đọc')}</span>
          </div>
          <h3 class="topic-hub-title">
            <a href="${escapeAttr(url)}">${escapeHtml(art.title)}</a>
          </h3>
          <p class="topic-hub-excerpt">${escapeHtml(truncateMeta(art.excerpt || '', 115))}</p>
          <a href="${escapeAttr(url)}" class="topic-hub-link" aria-label="Đọc tiếp: ${escapeAttr(art.title)}">Đọc Bài Viết →</a>
        </div>
      </article>`;
  }).join('');

  return `
    <div class="topic-hub-header">
      <div>
        <span class="topic-hub-eyebrow">${escapeHtml(eyebrow)}</span>
        <h2 class="topic-hub-heading">${escapeHtml(heading)}</h2>
      </div>
      <a href="${escapeAttr(ctaHref)}" class="topic-hub-all-link">${escapeHtml(ctaText)}</a>
    </div>
    <div class="topic-hub-grid">
      ${cards}
    </div>`;
}

// ==========================================
// 8. PAGE RENDERERS
// ==========================================
function renderHomePage(db) {
  ensureDatabaseSlugs(db);
  const settings = db.settings || {};
  const seo = settings.seo || {};
  const title = seo.homeTitle || 'Nguyen Tu Fashion | Thời Trang Streetwear Giới Trẻ Ninh Bình';
  const description = seo.homeDescription || 'Local Brand streetwear dẫn đầu giới trẻ Ninh Bình. Áo thun oversize, áo khoác gió, quần jean, sneakers chuẩn form. Giao hỏa tốc 2H, đổi size 7 ngày.';

  let html = readTemplate('index.html');
  const activeProducts = (db.products || []).filter(p => p.isActive !== false);

  // Pre-hydrate initial product grid so Googlebot sees product links/images immediately
  html = replaceElementContentById(html, 'product-grid', buildSsrProductCards(activeProducts.slice(0, 16)));

  const ssrScript = `window.__SSR_CATEGORY_SLUGS__=${safeJsonLd(Object.fromEntries(CATEGORY_LIST.map(c => [c.key, c.slug])))};`;

  return injectHeadSeo(html, {
    title,
    description,
    canonicalPath: '/',
    ogType: 'website',
    ogImage: seo.defaultOgImage || DEFAULT_OG_IMAGE,
    schemas: [
      buildOrganizationSchema(settings),
      buildWebSiteSchema(),
      buildLocalBusinessSchema(settings)
    ],
    settings,
    ssrScript
  });
}

function renderProductsPage(db, { categoryKey = 'all', query = {} } = {}) {
  ensureDatabaseSlugs(db);
  const settings = db.settings || {};
  const catMeta = categoryKey !== 'all' ? CATEGORY_BY_KEY[categoryKey] : null;
  const activeProducts = (db.products || []).filter(p => p.isActive !== false);
  const filtered = catMeta
    ? activeProducts.filter(p => p.category === catMeta.key)
    : activeProducts;

  const isFilteredVariant = Boolean(query.sort || query.filter || query.search || query.price);
  const canonicalPath = catMeta ? `/danh-muc/${catMeta.slug}` : '/products';
  const title = catMeta
    ? catMeta.metaTitle
    : 'Danh Mục Sản Phẩm Streetwear Ninh Bình | Nguyen Tu Fashion';
  const description = catMeta
    ? catMeta.metaDescription
    : 'Khám phá 50+ mẫu thời trang Streetwear tại Nguyen Tu Fashion Ninh Bình: áo thun oversize, áo khoác gió, quần jean, tracksuit, sneakers. Giao hỏa tốc 2H.';

  let html = readTemplate('products.html');

  const h1Text = catMeta ? catMeta.h1 : 'Bộ Sưu Tập Streetwear Ninh Bình';
  const heroDesc = catMeta
    ? catMeta.heroDesc
    : 'Tuyển tập 50+ thiết kế dẫn đầu xu hướng đường phố, chất lượng cao cấp và kiểu dáng tự do phóng khoáng.';
  const crumbText = catMeta ? catMeta.name : 'Danh Mục Sản Phẩm';

  html = replaceElementContentById(html, 'page-hero-title', escapeHtml(h1Text));
  html = replaceElementContentById(html, 'page-hero-desc', escapeHtml(heroDesc));
  html = replaceElementContentById(html, 'category-breadcrumb-title', escapeHtml(crumbText));
  html = replaceElementContentById(html, 'catalog-count-num', String(filtered.length));
  html = replaceElementContentById(html, 'catalog-product-grid', buildSsrProductCards(filtered, { eagerCount: 2 }));

  // Inject bottom SEO category content block if placeholder exists
  const seoContent = catMeta
    ? catMeta.seoHtml
    : `
      <h2>Mua Sắm Thời Trang Streetwear Chính Hãng Tại Ninh Bình</h2>
      <p><strong>Nguyen Tu Fashion</strong> cung cấp hơn 50+ mẫu trang phục và phụ kiện streetwear chuẩn form giới trẻ: từ <a href="/danh-muc/ao-thun">Áo Thun Oversize</a>, <a href="/danh-muc/ao-khoac">Áo Khoác Gió Blokecore</a>, <a href="/danh-muc/quan-dai">Quần Jean &amp; Quần Dài</a> đến <a href="/danh-muc/bo-the-thao">Bộ Tracksuit</a> và <a href="/danh-muc/giay-sneaker">Giày Sneakers</a>.</p>
      <p>Cam kết 100% đồng kiểm trước khi thanh toán, <strong>đổi size miễn phí trong 7 ngày</strong> và <strong>giao hàng hỏa tốc 2H tại Ninh Bình</strong>.</p>
    `;
  html = replaceElementContentById(html, 'category-seo-content', seoContent);

  // Two-way Topic Cluster Hub: inject related styling & sizing guides for this category
  const relatedCatArticles = findRelatedArticlesForCategory(db.articles || [], categoryKey, 3);
  const catHubHeading = catMeta
    ? `Cẩm Nang Phối Đồ & Chọn Size ${catMeta.name}`
    : 'Bài Viết Phối Đồ & Chọn Size Streetwear Liên Quan';
  html = replaceElementContentById(
    html,
    'category-related-articles',
    buildRelatedArticlesHubHtml(relatedCatArticles, {
      eyebrow: 'TOPIC CLUSTER • CẨM NANG STYLIST',
      heading: catHubHeading
    })
  );

  const breadcrumbs = [{ name: 'Trang Chủ', url: '/' }];
  if (catMeta) {
    breadcrumbs.push({ name: 'Sản Phẩm', url: '/products' });
    breadcrumbs.push({ name: catMeta.name, url: canonicalPath });
  } else {
    breadcrumbs.push({ name: 'Sản Phẩm', url: '/products' });
  }

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: h1Text,
    description,
    url: `${SITE_URL}${canonicalPath}`,
    inLanguage: 'vi-VN'
  };

  const ssrScript = `window.__SSR_CATEGORY__=${safeJsonLd(categoryKey)};window.__SSR_CATEGORY_SLUGS__=${safeJsonLd(Object.fromEntries(CATEGORY_LIST.map(c => [c.key, c.slug])))};`;

  return injectHeadSeo(html, {
    title,
    description,
    canonicalPath,
    robots: isFilteredVariant ? 'noindex, follow' : 'index, follow, max-image-preview:large',
    ogType: 'website',
    ogImage: (filtered[0] && filtered[0].image) || DEFAULT_OG_IMAGE,
    schemas: [
      collectionSchema,
      buildBreadcrumbSchema(breadcrumbs),
      buildItemListSchema(filtered, h1Text)
    ],
    settings,
    addBaseHref: !!catMeta,
    ssrScript
  });
}

function renderProductDetailPage(db, product) {
  ensureDatabaseSlugs(db);
  const settings = db.settings || {};
  const catMeta = CATEGORY_BY_KEY[product.category];
  const catUrl = getCategoryUrl(product.category);
  const catName = (catMeta && catMeta.name) || product.categoryName || 'Sản Phẩm';
  const canonicalPath = getProductUrl(product);
  const productReviews = (db.reviews && db.reviews[product.id]) || [];

  const title = product.metaTitle || `${product.title} | Nguyen Tu Fashion`;
  const description = product.metaDescription || truncateMeta(
    `${product.title} — Giá ${formatVND(product.price)}. ${product.description || ''} Giao hỏa tốc 2H tại Ninh Bình, đồng kiểm khi nhận, đổi size miễn phí 7 ngày.`,
    158
  );

  let html = readTemplate('product-detail.html');
  html = replaceElementContentById(html, 'detail-title', escapeHtml(product.title));
  html = replaceElementContentById(html, 'breadcrumb-product-name', escapeHtml(product.title));
  html = replaceElementContentById(html, 'breadcrumb-category', escapeHtml(catName));
  html = html.replace(
    /(<a\s+[^>]*id=["']breadcrumb-category["'][^>]*href=["'])[^"']*(['"][^>]*>)/i,
    `$1${escapeAttr(catUrl)}$2`
  );
  html = html.replace(
    /(<a\s+href=["'])[^"']*(['"][^>]*id=["']breadcrumb-category["'][^>]*>)/i,
    `$1${escapeAttr(catUrl)}$2`
  );
  html = replaceElementContentById(html, 'detail-sku', escapeHtml((product.id || '').toUpperCase()));
  html = replaceElementContentById(html, 'detail-price', escapeHtml(formatVND(product.price)));
  html = replaceElementContentById(
    html,
    'detail-old-price',
    product.oldPrice && product.oldPrice > product.price ? escapeHtml(formatVND(product.oldPrice)) : ''
  );
  html = replaceElementContentById(
    html,
    'detail-brief-desc',
    escapeHtml(product.description || 'Chất liệu cao cấp thoáng khí, chuẩn form thời trang đường phố Gen Z.')
  );

  // Update main image src & alt in SSR HTML (SOP 04 AI Vision Alt Text)
  const mainImg = toRootRelative(product.image);
  const mainImgAlt = getProductAlt(product);
  html = html.replace(
    /<img\s+[^>]*id=["']detail-main-img["'][^>]*>/i,
    `<img src="${escapeAttr(mainImg)}" alt="${escapeAttr(mainImgAlt)}" id="detail-main-img" width="600" height="600" fetchpriority="high">`
  );

  // SSR Related Products Grid (avoid client re-layout & eliminate double fetch on hydrated pages)
  const activeCatalog = (db.products || []).filter(p => p && p.isActive !== false && !p.isNoindex && p.id !== product.id);
  const sameCatRelated = activeCatalog.filter(p => p.category === product.category).slice(0, 4);
  const relatedProds = sameCatRelated.length > 0 ? sameCatRelated : activeCatalog.slice(0, 4);
  if (relatedProds.length > 0) {
    html = replaceElementContentById(html, 'related-product-grid', buildSsrProductCards(relatedProds));
  }

  // Two-way Topic Cluster Hub: inject related styling & sizing articles for this product
  const relatedProdArticles = findRelatedArticlesForProduct(db.articles || [], product, 3);
  html = replaceElementContentById(
    html,
    'product-related-articles',
    buildRelatedArticlesHubHtml(relatedProdArticles, {
      eyebrow: 'PHỐI ĐỒ & CHỌN SIZE CHUẨN FORM',
      heading: 'Bài Viết Phối Đồ & Chọn Size Liên Quan'
    })
  );

  const breadcrumbs = [
    { name: 'Trang Chủ', url: '/' },
    { name: 'Sản Phẩm', url: '/products' },
    { name: catName, url: catUrl },
    { name: product.title, url: canonicalPath }
  ];

  const ssrScript = `window.__SSR_PRODUCT__=${safeJsonLd(product)};window.__SSR_REVIEWS__=${safeJsonLd(productReviews)};window.__SSR_CATEGORY_SLUGS__=${safeJsonLd(Object.fromEntries(CATEGORY_LIST.map(c => [c.key, c.slug])))};`;

  return injectHeadSeo(html, {
    title,
    description,
    canonicalPath,
    robots: product.isNoindex ? 'noindex, follow' : 'index, follow, max-image-preview:large',
    ogType: 'product',
    ogImage: product.ogImage || product.image,
    ogImageAlt: mainImgAlt,
    schemas: [
      buildProductSchema(product, productReviews),
      buildBreadcrumbSchema(breadcrumbs)
    ],
    settings,
    addBaseHref: true,
    ssrScript,
    preloadImage: mainImg
  });
}

function renderBlogListPage(db) {
  ensureDatabaseSlugs(db);
  const settings = db.settings || {};
  const articles = db.articles || [];
  let html = readTemplate('blog.html');

  if (articles.length > 0) {
    html = replaceElementContentById(html, 'blog-spotlight-wrap', buildSsrBlogSpotlight(articles[0]));
    html = replaceElementContentById(html, 'blog-grid-list', buildSsrArticleCards(articles.slice(1)));
  }

  const title = 'Tạp Chí Streetwear & Phối Đồ Giới Trẻ | Nguyen Tu Fashion';
  const description = 'Cập nhật xu hướng streetwear 2026, bí quyết phối đồ áo khoác gió retro, hướng dẫn chọn size và review Showroom Nguyen Tu Fashion Khánh Nhạc Ninh Bình.';

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: title,
    description,
    url: `${SITE_URL}/blog`,
    inLanguage: 'vi-VN'
  };

  const lightArticles = articles.map(a => ({
    id: a.id,
    slug: a.slug,
    title: a.title,
    category: a.category,
    categoryName: a.categoryName,
    thumbnail: a.thumbnail,
    excerpt: a.excerpt,
    readTime: a.readTime,
    author: a.author,
    publishDate: a.publishDate
  }));
  const ssrScript = `window.__SSR_ARTICLES__=${safeJsonLd(lightArticles)};`;

  return injectHeadSeo(html, {
    title,
    description,
    canonicalPath: '/blog',
    ogType: 'website',
    ogImage: (articles[0] && articles[0].thumbnail) || DEFAULT_OG_IMAGE,
    schemas: [
      blogSchema,
      buildBreadcrumbSchema([
        { name: 'Trang Chủ', url: '/' },
        { name: 'Bài Viết', url: '/blog' }
      ])
    ],
    settings,
    ssrScript
  });
}

function renderArticleBlocksHtml(article, articleUrl = '') {
  const content = article && article.content;
  const resolvedPath = articleUrl || (article ? getArticleUrl(article) : '');
  const usedIds = new Set();
  const tocItems = [];

  const nextHeadingId = (text) => {
    let base = slugifyVi(text) || 'muc';
    let candidate = base;
    let i = 2;
    while (usedIds.has(candidate)) {
      candidate = `${base}-${i++}`;
    }
    usedIds.add(candidate);
    return candidate;
  };

  let blocksHtml = '';
  if (Array.isArray(content)) {
    blocksHtml = content.map(item => {
      if (!item) return '';
      if (item.type === 'heading') {
        const id = nextHeadingId(item.text);
        tocItems.push({ level: 2, id, text: item.text });
        return `<h2 id="${escapeAttr(id)}">${escapeHtml(item.text)}</h2>`;
      }
      if (item.type === 'subheading') {
        const id = nextHeadingId(item.text);
        tocItems.push({ level: 3, id, text: item.text });
        return `<h3 id="${escapeAttr(id)}">${escapeHtml(item.text)}</h3>`;
      }
      if (item.type === 'paragraph') {
        return `<p>${item.html || escapeHtml(item.text)}</p>`;
      }
      if (item.type === 'aeo-box') {
        const label = item.label || item.title || '⚡ TRẢ LỜI NHANH (TÓM TẮT)';
        return `<aside class="article-aeo-box" aria-label="Tóm tắt trả lời nhanh"><div class="aeo-box-label">${escapeHtml(label)}</div><p>${item.html || escapeHtml(item.text)}</p></aside>`;
      }
      if (item.type === 'list' && Array.isArray(item.items)) {
        return `<ul class="article-list">${item.items.map(li => `<li>${li}</li>`).join('')}</ul>`;
      }
      if (item.type === 'ordered-list' && Array.isArray(item.items)) {
        return `<ol class="article-ordered-list">${item.items.map(li => `<li>${li}</li>`).join('')}</ol>`;
      }
      if (item.type === 'table' && Array.isArray(item.headers) && Array.isArray(item.rows)) {
        const thead = `<thead><tr>${item.headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>`;
        const tbody = `<tbody>${item.rows.map(row => `<tr>${(Array.isArray(row) ? row : []).map(cell => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody>`;
        return `<div class="article-table-wrap">${item.caption ? `<div class="article-table-caption">${escapeHtml(item.caption)}</div>` : ''}<table class="article-table">${thead}${tbody}</table></div>`;
      }
      if (item.type === 'image') {
        return `<figure style="margin:28px 0; text-align:center;"><img src="${escapeAttr(toRootRelative(item.src))}" alt="${escapeAttr(item.alt || item.caption || article.title)}" width="720" height="420" loading="lazy" decoding="async" style="max-height:420px; width:auto; margin:0 auto; border-radius:8px; border:1px solid var(--border-light);">${item.caption ? `<figcaption style="display:block; font-size:0.8125rem; color:var(--text-muted); margin-top:8px; font-style:italic;">${escapeHtml(item.caption)}</figcaption>` : ''}</figure>`;
      }
      return '';
    }).join('');
  } else {
    blocksHtml = `<p>${escapeHtml(content || '')}</p>`;
  }

  let faqHtml = '';
  if (Array.isArray(article.faqs) && article.faqs.length > 0) {
    if (!tocItems.some(t => /faq|cau-hoi-thuong-gap/i.test(t.id))) {
      tocItems.push({ level: 2, id: 'cau-hoi-thuong-gap', text: 'Câu Hỏi Thường Gặp (FAQ)' });
    }
    const faqItems = article.faqs.map((f, idx) =>
      `<details class="article-faq-item"${idx === 0 ? ' open' : ''}><summary>${escapeHtml(f.q)}</summary><div class="article-faq-answer"><p>${escapeHtml(f.a)}</p></div></details>`
    ).join('');
    faqHtml = `<section class="article-faq-section" id="cau-hoi-thuong-gap"><h2>Câu Hỏi Thường Gặp (FAQ)</h2><div class="article-faq-list">${faqItems}</div></section>`;
  }

  if (resolvedPath) {
    blocksHtml = blocksHtml.replace(/href=(["'])#([^"']+)\1/gi, (_, q, frag) =>
      `href=${q}${escapeAttr(resolvedPath)}#${frag}${q}`
    );
  }

  let tocHtml = '';
  if (tocItems.length >= 2) {
    const tocList = tocItems.map(it =>
      `<li class="toc-item toc-level-${it.level}"><a href="${escapeAttr(resolvedPath)}#${escapeAttr(it.id)}">${escapeHtml(it.text)}</a></li>`
    ).join('');
    tocHtml = `<nav class="article-toc" aria-label="Mục lục bài viết"><div class="article-toc-title">📑 Mục Lục Bài Viết</div><ol class="article-toc-list">${tocList}</ol></nav>`;
  }

  return `${tocHtml}${blocksHtml}${faqHtml}`;
}

function renderBlogDetailPage(db, article) {
  ensureDatabaseSlugs(db);
  const settings = db.settings || {};
  const canonicalPath = getArticleUrl(article);
  const title = article.metaTitle || `${article.title} | Nguyen Tu Fashion`;
  const description = article.metaDescription || truncateMeta(article.excerpt || article.title, 158);

  let html = readTemplate('blog-detail.html');
  html = replaceElementContentById(html, 'article-breadcrumb-title', escapeHtml(article.title));
  html = replaceElementContentById(html, 'article-title', escapeHtml(article.title));
  html = replaceElementContentById(html, 'article-cat-name', escapeHtml(article.categoryName || 'Xu Hướng'));
  html = replaceElementContentById(html, 'article-date', escapeHtml(article.publishDate || '18/10/2026'));
  html = replaceElementContentById(html, 'article-readtime', escapeHtml(article.readTime || '4 phút đọc'));
  html = replaceElementContentById(html, 'article-author', escapeHtml(article.author || 'Nguyen Tu Stylist'));
  html = replaceElementContentById(html, 'author-box-name', escapeHtml(article.author || 'Nguyen Tu Stylist'));
  html = replaceElementContentById(html, 'article-views', `${escapeHtml(article.views || 950)} lượt xem`);

  const featSrc = toRootRelative(article.thumbnail || 'assets/images/hero-banner.webp');
  html = html.replace(
    /<img\s+[^>]*id=["']article-featured-image["'][^>]*>/i,
    `<img src="${escapeAttr(featSrc)}" alt="${escapeAttr(article.title)}" id="article-featured-image" class="article-featured-img" width="800" height="450" fetchpriority="high">`
  );

  // Render full article body + auto TOC + AEO box + FAQ accordion into HTML for immediate SEO/AEO crawling
  const bodyHtml = renderArticleBlocksHtml(article, canonicalPath);
  html = replaceElementContentById(html, 'article-body-container', bodyHtml);

  // Two-way Topic Cluster Hub: inject related articles from the same category/cluster
  const relatedSameCat = findRelatedArticlesForArticle(db.articles || [], article, 3);
  html = replaceElementContentById(
    html,
    'related-articles-section',
    buildRelatedArticlesHubHtml(relatedSameCat, {
      eyebrow: `CÙNG CHUYÊN MỤC • ${(article.categoryName || 'TẠP CHÍ STREETWEAR').toUpperCase()}`,
      heading: 'Bài Viết Cùng Chuyên Mục & Chủ Đề Liên Quan',
      ctaHref: '/blog',
      ctaText: 'Xem Toàn Bộ Tạp Chí →'
    })
  );

  const schemas = [
    buildArticleSchema(article),
    buildBreadcrumbSchema([
      { name: 'Trang Chủ', url: '/' },
      { name: 'Bài Viết', url: '/blog' },
      { name: article.title, url: canonicalPath }
    ])
  ];
  if (Array.isArray(article.faqs) && article.faqs.length > 0) {
    schemas.push(buildFaqSchema(article.faqs));
  }

  const ssrScript = `window.__SSR_ARTICLE__=${safeJsonLd(article)};window.__SSR_CATEGORY_SLUGS__=${safeJsonLd(Object.fromEntries(CATEGORY_LIST.map(c => [c.key, c.slug])))};`;

  return injectHeadSeo(html, {
    title,
    description,
    canonicalPath,
    robots: article.isNoindex ? 'noindex, follow' : 'index, follow, max-image-preview:large',
    ogType: 'article',
    ogImage: article.ogImage || article.thumbnail || DEFAULT_OG_IMAGE,
    ogImageAlt: article.title,
    schemas,
    settings,
    addBaseHref: true,
    ssrScript,
    preloadImage: featSrc
  });
}

function renderContactPage(db) {
  const settings = db.settings || {};
  const html = readTemplate('contact.html');
  return injectHeadSeo(html, {
    title: 'Liên Hệ & Showroom Khánh Nhạc Ninh Bình | Nguyen Tu Fashion',
    description: 'Địa chỉ Showroom Nguyen Tu Fashion tại Khánh Nhạc, Yên Khánh, Ninh Bình. Mở cửa 08:30-22:00 hàng ngày. Hotline tư vấn size & đặt hàng hỏa tốc: 0342.767.002.',
    canonicalPath: '/contact',
    ogType: 'website',
    ogImage: `${SITE_URL}/assets/images/showroom-flagship-ninhbinh.webp`,
    schemas: [
      buildLocalBusinessSchema(settings),
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: 'Liên Hệ Nguyen Tu Fashion Ninh Bình',
        url: `${SITE_URL}/contact`
      },
      buildBreadcrumbSchema([
        { name: 'Trang Chủ', url: '/' },
        { name: 'Liên Hệ', url: '/contact' }
      ])
    ],
    settings
  });
}

function renderPolicyPage(db, key) {
  const page = POLICY_PAGES[key];
  if (!page) return null;
  const settings = db.settings || {};
  let html = readTemplate('policy.html');

  html = replaceElementContentById(html, 'policy-breadcrumb', escapeHtml(page.breadcrumb));
  html = replaceElementContentById(html, 'policy-badge', escapeHtml(page.badge));
  html = replaceElementContentById(html, 'policy-title', escapeHtml(page.h1));
  html = replaceElementContentById(html, 'policy-body', page.bodyHtml);

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: page.h1,
      description: page.metaDescription,
      url: `${SITE_URL}${page.path}`,
      inLanguage: 'vi-VN'
    },
    buildBreadcrumbSchema([
      { name: 'Trang Chủ', url: '/' },
      { name: page.breadcrumb, url: page.path }
    ])
  ];
  if (page.faqs && page.faqs.length) {
    schemas.push(buildFaqSchema(page.faqs));
  }

  return injectHeadSeo(html, {
    title: page.metaTitle,
    description: page.metaDescription,
    canonicalPath: page.path,
    ogType: 'article',
    schemas,
    settings,
    addBaseHref: page.path.split('/').filter(Boolean).length > 1
  });
}

function renderUtilityPage(db, templateFile, { title, description, canonicalPath, disableTracking = false }) {
  const settings = db.settings || {};
  const html = readTemplate(templateFile);
  return injectHeadSeo(html, {
    title,
    description,
    canonicalPath,
    robots: 'noindex, follow',
    settings,
    disableTracking
  });
}

function render404Page(db) {
  const settings = db.settings || {};
  const html = readTemplate('404.html');
  return injectHeadSeo(html, {
    title: '404 - Không Tìm Thấy Trang | Nguyen Tu Fashion',
    description: 'Trang bạn tìm kiếm không tồn tại hoặc đã được di chuyển. Khám phá bộ sưu tập streetwear mới nhất tại Nguyen Tu Fashion Ninh Bình.',
    canonicalPath: '/',
    robots: 'noindex, follow',
    settings,
    addBaseHref: true
  });
}

// ==========================================
// 9. ROBOTS.TXT, LLMS.TXT & DYNAMIC SITEMAP.XML
// ==========================================
function generateRobotsTxt() {
  return [
    'User-agent: *',
    'Allow: /',
    'Allow: /assets/',
    'Disallow: /admin',
    'Disallow: /cart',
    'Disallow: /checkout',
    'Disallow: /orders',
    'Disallow: /api/',
    '',
    '# AI Search & Generative Engine Crawlers (GEO)',
    'User-agent: GPTBot',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    ''
  ].join('\n');
}

function generateLlmsTxt(db) {
  ensureDatabaseSlugs(db);
  const settings = db.settings || {};
  const products = (db.products || []).filter(p => p.isActive !== false && !p.isNoindex);
  const articles = (db.articles || []).filter(a => !a.isNoindex);

  const lines = [
    `# ${settings.storeName || SITE_NAME}`,
    '',
    `> Local Brand Streetwear dẫn đầu phong cách giới trẻ tại Ninh Bình. Chuyên Áo Thun Oversize Cotton 250gsm, Áo Khoác Gió Blokecore, Áo Sơ Mi Denim, Quần Jean/Parachute, Tracksuit & Sneakers. Giao hỏa tốc 2H tại Ninh Bình, Freeship đơn từ 299.000₫, đồng kiểm khi nhận và đổi size miễn phí 7 ngày.`,
    '',
    '## Thông Tin Thương Hiệu & Showroom (NAP)',
    `- Website chính thức: ${SITE_URL}/`,
    '- Showroom: Khánh Nhạc, Yên Khánh, Ninh Bình',
    `- Hotline / Zalo: ${settings.hotline || '0342.767.002'} (https://zalo.me/0342767002)`,
    `- Email: ${settings.email || 'ntu16053@gmail.com'}`,
    '- Giờ mở cửa: 08:30 – 22:00 hàng ngày',
    '- Chính sách nổi bật: Giao hỏa tốc 1–2H tại Khánh Nhạc, Yên Khánh, TP. Ninh Bình; Freeship Ninh Bình đơn từ 299K; Đồng kiểm 100% trước khi thanh toán; Đổi size miễn phí trong 7 ngày.',
    '',
    '## Danh Mục Sản Phẩm Chính',
    ...CATEGORY_LIST.map(c => `- [${c.name}](${SITE_URL}/danh-muc/${c.slug}): ${c.heroDesc}`),
    '',
    '## Sản Phẩm Nổi Bật',
    ...products.slice(0, 10).map(p => `- [${p.title}](${SITE_URL}${getProductUrl(p)}) — ${formatVND(p.price)} (${p.categoryName || 'Streetwear'})`),
    '',
    '## Tạp Chí Streetwear & Cẩm Nang Phối Đồ / Chọn Size',
    ...articles.map(a => `- [${a.title}](${SITE_URL}${getArticleUrl(a)}): ${a.excerpt || ''}`),
    '',
    '## Trang Thông Tin & Chính Sách',
    `- [Giới thiệu thương hiệu](${SITE_URL}/gioi-thieu)`,
    `- [Chính sách đổi trả 7 ngày](${SITE_URL}/chinh-sach/doi-tra)`,
    `- [Chính sách vận chuyển hỏa tốc 2H](${SITE_URL}/chinh-sach/van-chuyen)`,
    `- [Hình thức thanh toán VietQR & COD](${SITE_URL}/chinh-sach/thanh-toan)`,
    `- [Câu hỏi thường gặp (FAQs)](${SITE_URL}/chinh-sach/cau-hoi-thuong-gap)`,
    `- [Liên hệ Showroom Ninh Bình](${SITE_URL}/contact)`,
    ''
  ];

  return lines.join('\n');
}

function generateSitemapXml(db) {
  ensureDatabaseSlugs(db);
  const today = new Date().toISOString().slice(0, 10);
  const urls = [];

  const pushUrl = (loc, lastmod, changefreq, priority, imageObj = null) => {
    const imgXml = imageObj && imageObj.loc
      ? `\n    <image:image>\n      <image:loc>${escapeHtml(toAbsoluteUrl(imageObj.loc))}</image:loc>${imageObj.title ? `\n      <image:title>${escapeHtml(imageObj.title)}</image:title>` : ''}${imageObj.caption ? `\n      <image:caption>${escapeHtml(imageObj.caption)}</image:caption>` : ''}\n    </image:image>`
      : '';
    urls.push(
      `  <url>\n` +
      `    <loc>${escapeHtml(`${SITE_URL}${loc}`)}</loc>\n` +
      `    <lastmod>${escapeHtml((lastmod || today).slice(0, 10))}</lastmod>\n` +
      `    <changefreq>${changefreq}</changefreq>\n` +
      `    <priority>${priority}</priority>${imgXml}\n` +
      `  </url>`
    );
  };

  pushUrl('/', today, 'daily', '1.0', { loc: '/assets/images/hero-banner.webp', title: 'Nguyen Tu Fashion Ninh Bình' });
  pushUrl('/products', today, 'daily', '0.9');

  CATEGORY_LIST.forEach(c => {
    pushUrl(`/danh-muc/${c.slug}`, today, 'weekly', '0.85');
  });

  (db.products || [])
    .filter(p => p.isActive !== false && !p.isNoindex)
    .forEach(p => {
      pushUrl(getProductUrl(p), p.updatedAt || p.createdAt || today, 'weekly', '0.8', p.image ? { loc: p.image, title: p.title, caption: getProductAlt(p) } : null);
    });

  pushUrl('/blog', today, 'weekly', '0.8');

  (db.articles || [])
    .filter(a => !a.isNoindex)
    .forEach(a => {
      pushUrl(getArticleUrl(a), a.updatedAt || a.createdAt || today, 'monthly', '0.75', a.thumbnail ? { loc: a.thumbnail, title: a.title } : null);
    });

  pushUrl('/contact', today, 'monthly', '0.7', { loc: '/assets/images/showroom-flagship-ninhbinh.webp', title: 'Showroom Nguyen Tu Fashion Khánh Nhạc Ninh Bình' });
  Object.values(POLICY_PAGES).forEach(pg => {
    pushUrl(pg.path, pg.updatedAt || today, 'monthly', '0.6');
  });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`;
}

module.exports = {
  SITE_URL,
  SITE_NAME,
  CATEGORY_LIST,
  CATEGORY_BY_KEY,
  CATEGORY_BY_SLUG,
  POLICY_PAGES,
  slugifyVi,
  ensureDatabaseSlugs,
  getProductUrl,
  getCategoryUrl,
  getArticleUrl,
  findProductByParam,
  findArticleByParam,
  renderHomePage,
  renderProductsPage,
  renderProductDetailPage,
  renderBlogListPage,
  renderBlogDetailPage,
  renderContactPage,
  renderPolicyPage,
  renderUtilityPage,
  render404Page,
  generateRobotsTxt,
  generateLlmsTxt,
  generateSitemapXml
};
