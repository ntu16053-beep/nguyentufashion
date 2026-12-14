# BÁO CÁO AUDIT TOÀN DIỆN SEO – AEO – GEO – PAGESPEED & KẾ HOẠCH NỘI DUNG 90 NGÀY
**Dự án:** Nguyen Tu Fashion (`https://www.nguyentufashion.online`)  
**Địa bàn trọng tâm:** Khánh Nhạc, Yên Khánh, TP. Ninh Bình & Ship COD toàn quốc  
**Ngày hoàn thiện rà soát & nâng cấp:** 14/12/2026

---

## PHẦN 1: TỔNG QUAN KẾT QUẢ AUDIT (ON-PAGE, TECHNICAL, AEO/GEO & PAGESPEED INSIGHTS)

### 1.1. Baseline đo lường thực tế trước tối ưu (14/12/2026)

| Hạng mục kiểm tra | Kết quả đo thực tế (Baseline) | Vấn đề gốc rễ phát hiện | Trạng thái khắc phục trong mã nguồn |
|---|---|---|---|
| **TTFB Trang chủ (`/`) trên Vercel** | **2,300 ms** (`x-vercel-cache: MISS`, `max-age=0`) | `readDB()` chặn SSR chờ GitHub API + thiếu CDN `s-maxage` / `stale-while-revalidate` | **Đã xử lý:** `server.js` trả ngay RAM/disk snapshot & refresh nền (SWR) + `s-maxage=300, stale-while-revalidate=86400` |
| **Google PageSpeed Mobile** | Perf **88**, LCP **3.8 s**, FCP **1.7 s**, TBT **0 ms**, CLS **0.004**, Acc **85**, BP **100**, SEO **100** | `index.html` nạp dư `pages.min.css` (54 KB); `app.js` trùng 851 dòng `DEFAULT_PRODUCTS`; `clothing-rack.js` chạy 60fps vô hạn & tải sẵn ảnh mặt sau; `hero-cinematic.js` tranh CPU lúc LCP; ảnh `hero-banner.webp` còn nặng | **Đã xử lý:** Inline CSS blog trang chủ vào `style.css`, bỏ `pages.min.css` khỏi `index.html`, rút gọn `app.js`, tối ưu rAF theo viewport + lazy-load ảnh lưng áo trong `clothing-rack.js`, hoãn khởi chạy `hero-cinematic.js`, nén lại `hero-banner.webp` & `hero-banner-mobile.webp` |
| **Google PageSpeed Desktop** | Perf **99**, LCP **0.8 s**, FCP **0.4 s**, TBT **0 ms**, CLS **0.002**, Acc **85**, BP **100**, SEO **100** | Tồn tại 4 lỗi Accessibility (tương phản màu WCAG AA, thiếu `alt`/`width`/`height` ảnh review, thứ tự heading, `select-name`) | **Đã xử lý:** Chuẩn hóa màu chữ/nền `var(--accent-red-btn)` (`#c81e36`), sửa màu `.price-old` mobile, nút `Ninh Bình Edition` `#34d399`, thêm `alt` & kích thước cho `#review-prod-img` tại `orders.html` |
| **Render-blocking & Template Hygiene** | 5 trang con tải `common.min.js` không `defer`; `blog-detail.html` & `product-detail.html` dùng `document.write('<base href="/">')`; footer 8 trang con trỏ về `/contact` | Trễ parser HTML ở trang con & rò rỉ liên kết nội bộ tới 4 trang chính sách `/chinh-sach/*`, `/gioi-thieu` | **Đã xử lý:** Gắn `defer` toàn bộ `common.min.js`, bỏ `document.write`, đồng bộ 5 link Chính Sách & Giới Thiệu trên toàn bộ footer |
| **Technical SEO, AEO & GEO** | Thiếu `/llms.txt`, thiếu AI bot rules trong `/robots.txt`, sitemap chưa có `<image:image>`, Schema thiếu `geo`/`shippingDetails`/`FAQPage`, bài blog chưa có Mục lục TOC & khối AEO | Hạn chế trích dẫn trên ChatGPT Search, Perplexity, Google AI Overviews & Rich Snippets | **Đã xử lý:** Bổ sung route `/llms.txt`, cập nhật `robots.txt` cho `GPTBot`, `OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`; thêm Image Sitemap, `GeoCoordinates`, `OfferShippingDetails`, `wordCount`, Auto TOC `#anchor`, khối `aeo-box`, `table`, `ordered-list` và `FAQPage` JSON-LD + Accordion |
| **Nội dung Blog (Content Audit)** | 5 bài `art-01`..`art-05` mỏng (110–267 từ), `art-06`..`art-23` thiếu `aeo-box` & `faqs` | Nguy cơ Thin Content & hụt cơ hội Top 0 Featured Snippet / PAA | **Đã xử lý:** Mở rộng toàn diện `art-01`..`art-05` (~500–640+ từ chưa tính FAQ) có bảng biểu, ảnh WebP, internal links; bổ sung `aeo-box` + 3 FAQs cho toàn bộ `art-01`..`art-23` |

---

## PHẦN 2: CHECKLIST KẾT NỐI GSC, GA4 & BING WEBMASTER TOOLS

### 2.1. Google Search Console (GSC)
- **Hiện trạng xác minh:** Đã cấu hình sẵn **2 lớp xác minh song song**:
  1. File HTML tĩnh tại `/google240b3b74e7d5f526.html` (xác minh HTTP `200 OK`).
  2. Thẻ `<meta name="google-site-verification" content="hsNYI1KDHMZC0GgVpqL59yXN96VmuQsCtAL7mLXT3qM">` được `lib/seo.js` tự động chèn vào mọi trang SSR.
- **Việc cần bấm trên giao diện Google Search Console sau khi deploy:**
  1. Truy cập `https://search.google.com/search-console` → chọn Property `https://www.nguyentufashion.online`.
  2. Vào mục **Sơ đồ trang web (Sitemaps)** → nhập `sitemap.xml` → bấm **Gửi (Submit)** (Sitemap đã có đầy đủ 9 danh mục, 50 sản phẩm + `<image:image>`, toàn bộ bài blog & trang chính sách).
  3. Vào **Kiểm tra URL (URL Inspection)** → yêu cầu lập chỉ mục (Request Indexing) cho `/`, `/products`, `/danh-muc/ao-thun`, `/danh-muc/ao-khoac`, `/blog` và các bài viết mới nâng cấp.
  4. Kiểm tra tab **Trang (Pages)**, **Danh sách người bán (Merchant Listings / Product snippets)** và **Chỉ số thiết yếu về trang web (Core Web Vitals)** mỗi tuần 1 lần.

### 2.2. Google Analytics 4 (GA4) & Enhanced E-commerce Tracking
Hệ thống đã được lập trình sẵn bộ thu thập sự kiện `window.ntTrackEvent` trong `assets/js/common.js` và gắn vào toàn bộ luồng mua hàng (`product-detail.html`, `checkout.html`, `contact.html`), đồng thời tự động **tắt tracking trên `/admin`** để tránh nhiễu số liệu nội bộ:

| Tên sự kiện GA4 | Nơi kích hoạt trong code | Tham số gửi về GA4 |
|---|---|---|
| `page_view` | Toàn bộ trang public qua `lib/seo.js` | URL, Page Title (`send_page_view: true`) |
| `view_item` | `product-detail.html` khi mở trang sản phẩm | `currency: VND`, `value`, `items[{item_id, item_name, item_category, price, quantity}]` |
| `add_to_cart` | `assets/js/common.js` (`window.addToCart`) | `currency: VND`, `value`, `items[{..., item_variant: size}]` |
| `remove_from_cart` | `assets/js/common.js` (`window.removeFromCart`) | `currency: VND`, `value`, `items` |
| `begin_checkout` | `checkout.html` (`initCheckoutPage`) | `currency: VND`, `value`, `coupon`, `items` |
| `purchase` | `checkout.html` khi API `/api/orders` thành công | `transaction_id`, `value`, `shipping`, `coupon`, `currency: VND`, `items` |
| `search` | `assets/js/common.js` (`handleSearchInput`, debounce 600ms) | `search_term` |
| `generate_lead` | `contact.html` (gửi form) & click link `tel:` / `zalo.me` | `method` (`contact_form` / `hotline` / `zalo`), `subject` / `page_path` |

**Các bước thao tác kích hoạt GA4 (chỉ mất 2 phút):**
1. Vào `https://analytics.google.com` → Tạo **Account** → Tạo **Property** (`Nguyen Tu Fashion`, múi giờ `Vietnam (GMT+7)`, tiền tệ `VND`).
2. Tạo **Web Data Stream** cho URL `https://www.nguyentufashion.online` → Sao chép **Measurement ID** dạng `G-XXXXXXXXXX`.
3. Đăng nhập `/admin` trên web (hoặc cài biến môi trường `GA4_MEASUREMENT_ID` trên Vercel) → Dán mã `G-XXXXXXXXXX` vào ô **Google Analytics 4 ID** → Bấm **Lưu Cấu Hình SEO & Tracking**.
4. Mở **Admin → DebugView** trong GA4 để xác nhận các sự kiện `view_item`, `add_to_cart`, `begin_checkout`, `purchase` lên dữ liệu thời gian thực.
5. Trong **Admin → Events**, bật công tắc **Mark as key event** cho `purchase` và `generate_lead`.

### 2.3. Bing Webmaster Tools & Kiểm thử GEO
1. Truy cập `https://www.bing.com/webmasters` → Import trực tiếp từ Google Search Console (nhanh nhất) hoặc dán mã `msvalidate.01` vào ô **Bing Webmaster Code** trong `/admin`.
2. Gửi `https://www.nguyentufashion.online/sitemap.xml` trên Bing Webmaster Tools.
3. Kiểm tra live các endpoint GEO sau khi deploy:
   - `https://www.nguyentufashion.online/robots.txt`
   - `https://www.nguyentufashion.online/llms.txt`
   - Thử truy vấn trên **Perplexity AI** và **ChatGPT Search**: *"Shop streetwear nam uy tín tại Yên Khánh Ninh Bình giao hỏa tốc 2H"*, *"Bảng size áo thun oversize Nguyen Tu Fashion"*.

---

## PHẦN 3: KẾ HOẠCH NỘI DUNG SEO – AEO – GEO 90 NGÀY (TOPIC CLUSTER)

### 3.1. Kiến trúc 4 Cụm Chủ Đề (Topic Clusters)

| Cụm Pillar | Trang Trụ Cột (Pillar URL) | Nhóm Sản Phẩm Đẩy Chuyển Đổi | Mục tiêu Search Intent |
|---|---|---|---|
| **Cụm 1: Áo Khoác Gió & Blokecore** | `/danh-muc/ao-khoac` | `nt-01`, `nt-03`, `nt-04`, `nt-05`, `nt-11` | Informational → Commercial → BOFU |
| **Cụm 2: Áo Thun Oversize 250gsm & Sơ Mi** | `/danh-muc/ao-thun`, `/danh-muc/ao-so-mi` | `nt-21`..`nt-30`, `nt-41`..`nt-45` | Informational → Commercial |
| **Cụm 3: Quần Jean, Tracksuit & Sneakers** | `/danh-muc/quan-dai`, `/danh-muc/bo-the-thao`, `/danh-muc/giay-sneaker` | `nt-02`, `nt-12`..`nt-15`, `nt-31`..`nt-35` | Informational → Commercial → BOFU |
| **Cụm 4: Local SEO Ninh Bình & Hướng Dẫn Size** | `/`, `/contact`, `/gioi-thieu` | Toàn bộ catalog + công cụ `#size-calc` | Navigational + Transactional (Local Pack) |

### 3.2. Bộ Từ Khóa Chiến Lược theo Phễu Search Intent (32 Từ Khóa)

| STT | Từ khóa mục tiêu | Search Intent | Tầng phễu | Định dạng AEO | URL Đích |
|---|---|---|---|---|---|
| 1 | `shop quần áo nam ninh bình` | Transactional | BOFU | Local Business + FAQ | `/` |
| 2 | `shop quần áo nam yên khánh ninh bình` | Transactional | BOFU | Paragraph + Bảng giao hàng | `/bai-viet/shop-quan-ao-nam-dep-yen-khanh-ninh-binh` |
| 3 | `nguyen tu fashion` / `showroom khánh nhạc` | Navigational | Brand | Entity Organization + Map | `/contact` & `/gioi-thieu` |
| 4 | `áo thun nam oversize ninh bình` | Commercial | MOFU/BOFU | Category + Size Table | `/danh-muc/ao-thun` |
| 5 | `áo khoác gió thể thao nam ninh bình` | Commercial | MOFU/BOFU | Category + Product Schema | `/danh-muc/ao-khoac` |
| 6 | `blokecore là gì` | Informational | TOFU | Paragraph Snippet (45–55 từ) | `/bai-viet/blokecore-la-gi-cach-phoi-do-ao-khoac-gio` |
| 7 | `xu hướng streetwear 2026` | Informational | TOFU | Table + List Snippet | `/bai-viet/top-5-xu-huong-streetwear-2026` |
| 8 | `cách phối đồ áo khoác gió retro` | Informational | TOFU | Table + Ordered List | `/bai-viet/bi-quyet-phoi-do-ao-khoac-gio-retro` |
| 9 | `bảng size áo thun oversize nam` | Informational | MOFU | Table Snippet | `/bai-viet/huong-dan-chon-size-chuan-xac` |
| 10 | `cách chọn size giày jordan 1 low` | Informational | MOFU | Paragraph + Size Table | `/bai-viet/cach-chon-size-giay-jordan-1-low-adidas-samba` |
| 11 | `cách chọn size adidas samba og` | Informational | MOFU | Paragraph + Size Table | `/bai-viet/cach-chon-size-giay-jordan-1-low-adidas-samba` |
| 12 | `nam 1m70 mặc áo oversize size gì` | Informational | MOFU | Paragraph + Size Table | `/bai-viet/nam-1m65-1m75-mac-ao-thun-oversize-size-gi` |
| 13 | `cách giặt áo khoác gió 2 lớp` | Informational | TOFU | Ordered List + Table | `/bai-viet/cach-giat-va-bao-quan-ao-streetwear` |
| 14 | `outfit đi cafe phố cổ hoa lư` | Informational | MOFU | List + Product Lookbook | `/bai-viet/outfit-di-cafe-pho-co-hoa-lu-ninh-binh` |
| 15 | `top áo khoác gió streetwear 2026` | Commercial | MOFU | Table so sánh 5 mẫu | `/bai-viet/review-top-5-ao-khoac-gio-streetwear-2026` |
| 16 | `phối quần jean ống rộng nam` | Informational | TOFU | List 6 công thức | `/bai-viet/cach-phoi-quan-jean-ong-rong-va-quan-au-nam` |
| 17 | `phối đồ quần short áo thun nam mùa hè` | Informational | TOFU | Paragraph + List 5 set | `/bai-viet/phoi-do-quan-short-ao-thun-nam-mua-he` |
| 18 | `cách mặc sơ mi denim layer nam` | Informational | TOFU | Ordered List | `/bai-viet/cach-mac-so-mi-denim-va-cuban-layer-nam` |
| 19 | `chọn balo túi đeo chéo nam đi học` | Commercial | MOFU | Paragraph + List | `/bai-viet/cach-chon-balo-tui-deo-cheo-nam-di-hoc-du-lich` |
| 20 | `cách vệ sinh giày sneaker trắng không ố vàng` | Informational | TOFU | Ordered List 4 bước | `/bai-viet/cach-ve-sinh-giay-sneaker-trang-khong-o-vang` |
| 21 | `quà tặng thời trang cho bạn trai` | Commercial | MOFU | List 10 gợi ý | `/bai-viet/qua-tang-thoi-trang-cho-ban-trai-de-chon-size` |
| 22 | `cotton 250gsm 2 chiều và 4 chiều khác gì` | Informational | TOFU | Comparison Table | `/bai-viet/phan-biet-ao-thun-cotton-250gsm-2-chieu-va-4-chieu` |
| 23 | `phối đồ đi đám cưới cho nam trẻ trung` | Informational | TOFU | List 5 công thức | `/bai-viet/phoi-do-di-tiec-dam-cuoi-cho-nam-tre-trung` |
| 24 | `cách mặc tracksuit nam đẹp` | Informational | TOFU | Ordered List 4 nguyên tắc | `/bai-viet/cach-mac-tracksuit-nam-chuan-streetwear-chau-au` |
| 25 | `chọn mũ lưỡi trai hợp khuôn mặt` | Informational | TOFU | Paragraph + List | `/bai-viet/cach-chon-mu-luoi-trai-va-non-bucket-hop-khuon-mat` |
| 26 | `checklist đồ đi du lịch 3 ngày 2 đêm nam` | Informational | TOFU | List 5 món trụ cột | `/bai-viet/checklist-5-mon-do-streetwear-di-du-lich-3-ngay-2-dem` |
| 27 | `phối đồ đen trắng monochrome nam` | Informational | TOFU | List 5 set tối giản | `/bai-viet/phoi-do-tong-den-trang-monochrome-cho-nam` |
| 28 | `mua áo khoác adidas argentina ninh bình` | Transactional | BOFU | Product Schema + Offer | `/san-pham/ao-khoac-gio-adidas-argentina-2024-25-afa-3-sao-trang` |
| 29 | `mua giày adidas samba og ninh bình` | Transactional | BOFU | Product Schema + Offer | `/san-pham/giay-adidas-samba-og-trang-soc-den` |
| 30 | `đổi size quần áo nguyen tu fashion` | Navigational | Support | Policy WebPage | `/chinh-sach/doi-tra` |
| 31 | `ship hỏa tốc 2h ninh bình nguyen tu` | Navigational | Support | Policy WebPage | `/chinh-sach/van-chuyen` |
| 32 | `mua bộ tracksuit nam ninh bình` | Transactional | BOFU | Category Collection | `/danh-muc/bo-the-thao` |

### 3.3. Lộ Trình Triển Khai 90 Ngày

#### Tháng 1 (Ngày 1–30): Nền tảng Kỹ thuật, Index & Phủ Hết Hàng Chờ 13 Bài AEO/GEO
- **Tuần 1:** Deploy bản tối ưu lên Vercel; kết nối GA4 trong `/admin`; gửi `sitemap.xml` lên GSC & Bing Webmaster Tools; kiểm tra điểm PageSpeed Insights sau deploy (mục tiêu Mobile ≥ 95, Accessibility ≥ 95, SEO 100).
- **Tuần 2–3:** Hệ thống GitHub Actions (`.github/workflows/daily-seo-blog.yml`) tự động đăng lần lượt **13 bài đã chuẩn bị sẵn (`art-11` → `art-23`)** vào 09:00 sáng hàng ngày.
- **Tuần 4:** Tối ưu Google Business Profile (GBP) cho Showroom Khánh Nhạc, đồng bộ NAP 100% (`NGUYEN TU FASHION` — `Khánh Nhạc, Yên Khánh, Ninh Bình` — `0342.767.002`), kêu gọi 15+ đánh giá 5 sao kèm ảnh thực tế.

#### Tháng 2 (Ngày 31–60): Mở Rộng Từ Khóa Local Ninh Bình & Bơm Link Nội Bộ
- Xuất bản thêm **12 bài mới** (3 bài/tuần) vào `data/scheduled_articles.json` tập trung vào các ngách chuyển đổi cao:
  - *Địa phương:* "Top outfit đi chơi Tràng An – Tam Cốc mùa xuân hè", "Mua đồ streetwear cho học sinh Lương Văn Tụy – Yên Khánh", "Giao hỏa tốc quần áo nam TP. Ninh Bình trong 2 giờ".
  - *So sánh sản phẩm (MOFU):* "So sánh Nike Jordan 1 Low vs Air Force 1: Đôi nào dễ phối đồ hơn?", "Nên chọn Áo khoác Gió 2 lớp hay Áo khoác Denim cho mùa thu miền Bắc?".
- **Tối ưu từ khóa cơ hội GSC:** Xuất báo cáo Performance trong GSC sau 30 ngày, lọc các từ khóa đang ở **vị trí 11–20 có Impressions cao**, bổ sung Heading H2/H3 dạng câu hỏi và đoạn `aeo-box` 45–55 từ vào đúng URL đang nhận từ khóa đó.

#### Tháng 3 (Ngày 61–90): Digital PR, Social Signals & Mở Rộng AI Citations (GEO)
- Sản xuất **Content Flywheel**: mỗi bài viết Pillar chuyển thể thành 1 video ngắn TikTok/Reels/Shorts ("1m70 mặc size L áo oversize trông như thế nào?") nhúng link về `/bai-viet/...` và `/san-pham/...`.
- Xây dựng **10–15 Brand Mentions / Social Entity Profiles** (Facebook Page, TikTok, YouTube Shorts, Pinterest Lookbook, Medium, Threads) đồng bộ URL về trang chủ để củng cố `sameAs` trong Schema Organization.
- Thử nghiệm định kỳ 2 tuần/lần trên Perplexity & ChatGPT Search với các truy vấn mua sắm tại Ninh Bình để đo lường tỷ lệ trích dẫn thương hiệu.

### 3.4. Quy Trình Kiểm Duyệt Trước Xuất Bản (15 Tiêu Chí Pre-Publish) & KPI

Mọi bài viết mới đưa vào `data/scheduled_articles.json` hoặc đăng qua `/admin` cần đảm bảo:
1. Slug tiếng Việt không dấu ngắn gọn, chứa từ khóa chính.
2. Meta Title ≤ 60 ký tự, Meta Description 140–155 ký tự có CTA (hỏa tốc 2H, đổi size 7 ngày).
3. Từ khóa chính xuất hiện trong 100 từ đầu tiên.
4. Có `aeo-box` dài 42–55 từ tóm tắt trực tiếp câu trả lời.
5. Có tối thiểu 3 thẻ Heading H2 (`heading`) + H3 (`subheading`) để hệ thống tự sinh **Mục lục TOC**.
6. Có tối thiểu 1 `table` hoặc `ordered-list`.
7. Toàn bộ ảnh định dạng `.webp` < 150KB, có `alt` mô tả ngữ cảnh.
8. Có tối thiểu 3 liên kết nội bộ trỏ về `/danh-muc/*`, `/san-pham/*`, `/bai-viet/*` hoặc `/#size-calc`.
9. Có mảng `faqs` (3–4 câu hỏi) để tự động sinh Schema `FAQPage` + khối Accordion cuối bài.
10. Đã kiểm tra JSON hợp lệ và chạy thử `node scripts/publish-daily-article.js --dry-run`.

| Chỉ số KPI | Công cụ theo dõi | Mục tiêu Tháng 1 | Mục tiêu Tháng 3 |
|---|---|---|---|
| **Tỷ lệ Index URL** | Google Search Console | > 85% URL trong Sitemap | > 98% URL trong Sitemap |
| **Core Web Vitals (Lab & CrUX)** | PageSpeed Insights | Mobile ≥ 93, Accessibility ≥ 95 | 100% URL vùng Xanh (LCP < 2.5s, CLS < 0.1) |
| **Top 0 Featured Snippets / PAA** | GSC / Kiểm tra SERP | 2 – 4 từ khóa | 10 – 15 từ khóa |
| **Organic Clicks & Leads** | GSC + GA4 (`purchase`, `generate_lead`) | Tăng 25% so với baseline | Tăng 80–120% + đo đủ phễu `view_item → purchase` |
| **GEO AI Citation** | Perplexity / ChatGPT Search | Xuất hiện tên thương hiệu 3+ truy vấn | Trích dẫn kèm link nguồn 10+ truy vấn Ninh Bình |
