# KẾ HOẠCH TRIỂN KHAI TỔNG THỂ 30 NGÀY (WEB – SEO CONTENT – CÔNG CỤ)

> **Chu kỳ:** `18/12/2026 – 17/01/2027` | **Dự án:** **Nguyen Tu Fashion** (`https://www.nguyentufashion.online`)  
> **Điều phối bởi Skill:** [oc-spa-Seo](file:///f:/bai%201/.agents/skills/oc-spa-Seo/SKILL.md) • **Đồng bộ cùng:** [SEO-PROGRESS-TRACKER.md](file:///f:/bai%201/docs/SEO-PROGRESS-TRACKER.md)  
> **Nguồn dữ liệu nền:** [SEO-AUDIT-AND-CONTENT-PLAN.md](file:///f:/bai%201/docs/SEO-AUDIT-AND-CONTENT-PLAN.md), [SEO-HEALTH-REPORT-2026-12-18.md](file:///f:/bai%201/docs/SEO-HEALTH-REPORT-2026-12-18.md), [Bao-Cao-Tong-Hop-Web-SEO-NguyenTuFashion-2026-12-18.pdf](file:///f:/bai%201/docs/Bao-Cao-Tong-Hop-Web-SEO-NguyenTuFashion-2026-12-18.pdf)

---

## 1. BẢNG TIẾN ĐỘ TỔNG QUAN 30 NGÀY

| Nhóm công việc | Số đầu việc | Đã hoàn thành | Tỷ lệ | Trạng thái |
|---|---:|---:|---:|---|
| **Nhóm 1: Kỹ thuật Web (`W1–W8`)** | 8 | 3 | 37.5% | 🟢 Đã xong P0 `W1–W3` (HTML `/blog`, `/san-pham` TBT/Cache, A11y); còn `W5` test Mobile |
| **Nhóm 2: SEO Content (`C1–C6`)** | 6 | 2 | 33.3% | 🟢 Đã xong P0 `C1` (22 bài chờ tới `09/01/2027`) & `C2` Meta CTR |
| **Nhóm 3: Kết nối Công cụ (`T1–T8`)** | 8 | 0 | 0% | 🟡 Sẵn sàng triển khai Tuần 1 (`T1`, `T2`, `T3`) |
| **TỔNG CỘNG 30 NGÀY** | **22** | **5** | **22.7%** | **Tuần hiện tại: Tuần 1 (`18/12–24/12`)** |

### Tiến Độ Theo 4 Tuần
| Tuần triển khai | Mốc thời gian | Trọng tâm chính | Mã việc thuộc tuần | Hoàn thành |
|---|---|---|---|---|
| **Tuần 1** | `18/12 – 24/12/2026` | Fix PSI/HTML/A11y, Test Checkout, Nạp `art-24..38`, GSC + GA4 + mở GBP | `W1`, `W2`, `W3`, `W5`, `C1`, `C2`, `T1`, `T2` | **5 / 8** |
| **Tuần 2** | `25/12 – 31/12/2026` | 7–10 SKU Bộ thể thao, Hoãn 3D/Preload LCP, CRO Giỏ hàng, GBP + 15 Social `sameAs`, Re-PSI | `W4`, `W6`, `W7`, `T3`, `T4`, `T5`, `T8` | **0 / 7** |
| **Tuần 3** | `01/01 – 08/01/2027` | Nạp `art-39..50` (Tết 2027), Fact Density, Video Flywheel, Disavow/Alerts, GEO Probing #1 | `W8`, `C3`, `C4`, `C5`, `T6`, `T7` | **0 / 6** |
| **Tuần 4** | `09/01 – 17/01/2027` | Săn Top 0 GSC (`17/01`), Outreach 20 đối tác, Re-PSI & GEO Probing #2, Nghiệm thu 30 ngày | `C6` (+ tổng kết `T3`, `T6`, `T8`) | **0 / 1** |

---

## 2. CHECKLIST CHI TIẾT THEO 3 NHÓM CÔNG VIỆC

### NHÓM 1: KỸ THUẬT WEB (Hiệu năng CWV, Edge Cache, A11y, UX/CRO & Catalog)
- [x] **`W1` [P0 | AI | Tuần 1]:** Thu gọn HTML `/blog` từ `229,18 KiB` xuống **`77,97 KiB` (`< 90 KiB`)** bằng cách lọc `window.__SSR_ARTICLES__` tại [lib/seo.js](file:///f:/bai%201/lib/seo.js#L1345) (bỏ `content` & `faqs`, chỉ giữ metadata hiển thị lưới bài viết) → sẵn sàng kéo Mobile LCP `/blog` xuống `< 2,5s`.
- [x] **`W2` [P0 | AI | Tuần 1]:** Bổ sung `CDN-Cache-Control` & `Vercel-CDN-Cache-Control` SWR trong [server.js](file:///f:/bai%201/server.js) cho toàn bộ route SSR (gồm `/san-pham/*`); thêm `<link rel="preload" as="image">` cho ảnh chính + SSR `#related-product-grid` trong [lib/seo.js](file:///f:/bai%201/lib/seo.js), loại bỏ double-render/fetch trong [product-detail.html](file:///f:/bai%201/product-detail.html), hoãn `loadProductReviews` sang `requestIdleCallback` và gắn `content-visibility: auto` cho `.product-related-section` & `.topic-cluster-hub` trong [pages.css](file:///f:/bai%201/assets/css/pages.css).
- [x] **`W3` [P0 | AI | Tuần 1]:** Sửa dứt điểm 3 lỗi Accessibility để hướng tới **`100/100`** trên 5/5 mẫu trang: (a) `/bai-viet/*` đổi `<h4> → <h3>` & màu giá `--accent-red-text` trong [blog-detail.html](file:///f:/bai%201/blog-detail.html); (b) `/danh-muc/*` dùng `--accent-red-btn` cho `.mobile-filter-trigger`; (c) bổ sung CSS chat widget (`visibility: hidden`, touch target `44x44px`) trong [style.css](file:///f:/bai%201/assets/css/style.css), [pages.css](file:///f:/bai%201/assets/css/pages.css) & `aria-label`/`aria-hidden` trong [chat-widget.js](file:///f:/bai%201/assets/js/chat-widget.js).
- [ ] **`W4` [P1 | AI | Tuần 2]:** Hoãn thực thi `clothing-rack.js` & `hero-cinematic.js` tới tương tác đầu tiên (scroll/pointer) để giữ Desktop TBT `< 150 ms`; xử lý `Forced reflow 72 ms` ở `common.min.js`; preload ảnh sản phẩm #1 trên `/danh-muc/*` kéo Mobile LCP từ `2,9s → < 2,2s`.
- [ ] **`W5` [P0 | Admin + AI | Tuần 1]:** Kiểm thử đặt hàng thật trên **Safari iOS & Chrome Android** toàn bộ luồng `/cart → /checkout` (chọn Tỉnh/Huyện Ninh Bình, COD, VietQR) để khắc phục tình trạng phiên Mobile `1–3s` và `begin_checkout (1) → purchase (0)`.
- [ ] **`W6` [P1 | AI | Tuần 2]:** Chuẩn hóa event `view_item` khi user xem nhanh/thêm giỏ từ lưới sản phẩm (giải quyết nghịch lý `view_item < add_to_cart`); hiển thị thanh **Freeship 299K**, **Đổi size 7 ngày / Ship 2H Ninh Bình** & gợi ý phụ kiện trong ngăn kéo giỏ hàng + dẫn mượt sang `#size-calc`.
- [ ] **`W7` [P0 | Admin + AI | Tuần 2]:** Bổ sung gấp **7–10 SKU Bộ Thể Thao Nam mùa đông** vào catalog (hiện chỉ có **1 SKU** trong khi Ninh Bình/Nam Định dẫn đầu Google Trends!), chuẩn hóa ảnh `.webp` + `imageAlt` SOP 04; đưa cụm Bộ thể thao mùa đông, Áo khoác gió Blokecore, Adidas Samba / Jordan 1 Low lên đầu Trang chủ kèm badge *"Ship 2H Ninh Bình"*; gắn link chéo `áo thun trắng` & `áo khoác jean`.
- [ ] **`W8` [P2 | AI | Tuần 3]:** Bổ sung `srcset`/resize cho `lookbook-spotlight.webp`, `showroom-flagship-ninhbinh.webp`, ảnh rack; inline CSS critical above-the-fold giảm `80–150 ms` render-blocking. *(Mọi thay đổi frontend chạy đủ `optimize-assets.js` & `build-assets.js`.)*

### NHÓM 2: SEO CONTENT (Blog Auto-Publish, AEO/GEO, Meta CTR & Content Flywheel)
- [x] **`C1` [P0 | AI | Tuần 1 — Trước 25/12]:** Đã đồng bộ `origin/main`, viết & nạp **15 bài vệ tinh Đợt 1 (`art-24` → `art-38`)** vào [scheduled_articles.json](file:///f:/bai%201/data/scheduled_articles.json) (Bộ thể thao mùa đông `art-24..25`, Samba OG vs Jordan 1 Low & Jordan Đỏ Mận chơi Tết `art-26..27`, Áo khoác gió 2 lớp & Layer áo thun trắng + jean `art-28..29`, Local Ninh Bình – Tam Điệp – Yên Khánh – Gia Viễn – Hoa Lư – Nho Quan – Kim Sơn – Yên Mô – Nam Định – Hà Nam – Thanh Hóa `art-30..38`), pass nghiêm ngặt 15/15 tiêu chí Pre-Publish (`metaTitle` 53–58, `metaDescription` 147–155, `aeo-box` 46–52 từ, 3 JSON-LD hợp lệ) & `--dry-run`, nâng hàng chờ lên **22 bài** (đủ tới `09/01/2027`).
- [x] **`C2` [P0 | AI | Tuần 1]:** Viết lại `metaTitle` (54–60 ký tự) / `metaDescription` (146–154 ký tự) tối ưu CTR kèm giá bán, *"Ship 2H Ninh Bình"*, *"Đổi size 7 ngày"* cho `/gioi-thieu` (`lib/seo.js`), `nt-32` (`jordan-1-low-do-man`), `art-04` (`kham-pha-showroom-nguyen-tu-khanh-nhac`), `nt-03` (`ao-khoac-gio-fc-barcelona`), `nt-06` (`quan-short-dsquared2`) và bổ sung 3 internal link tới `quan-short-dsquared2` (`danh-muc/quan-short`, `pillar-01`, `art-06`).
- [ ] **`C3` [P1 | AI | Tuần 3 — Trước 09/01]:** Nạp tiếp **12 bài Đợt 2 (`art-39` → `art-50`)** đón cao điểm Tết Nguyên Đán 2027 (Áo khoác khuy tàu chơi Tết, Quần jean ống rộng `#1 Nam Định`, Outfit du xuân Bái Đính–Tràng An, Combo Tết `< 1 triệu`, Quà Valentine sớm).
- [ ] **`C4` [P1 | AI + Admin | Tuần 3]:** Bơm **Fact Density** (số liệu chọn size thực tế từ đơn hàng khách Ninh Bình) vào `pillar-01` → `pillar-04` và `/llms.txt`; chuẩn hóa 100% khối `aeo-box` đứng độc lập RAG-Ready.
- [ ] **`C5` [P1 | Admin + AI | Tuần 2–4]:** Triển khai **Content Flywheel**: quay & đăng **1–2 video ngắn/tuần** (TikTok / Reels / YouTube Shorts) cho 4 Pillar & sản phẩm chủ lực, nhúng ngược vào bài blog/sản phẩm; thu thập review thật trên web để nổi bật **Review Snippets**.
- [ ] **`C6` [P1 | Admin → AI | Tuần 4 — 17/01]:** Xuất CSV GSC Performance 30 ngày, lọc từ khóa **vị trí 8–20** có Impressions cao → chèn H2/H3 câu hỏi + khối `aeo-box` 42–55 từ & bổ sung internal link để đẩy lên Top 3–5 / Featured Snippet Top 0.

### NHÓM 3: KẾT NỐI TỚI CÁC CÔNG CỤ (Indexing, Analytics, Local Entity, Backlink & GEO)
- [ ] **`T1` [P0 | Admin | Tuần 1]:** **Google Search Console (GSC):** Bấm *Request Indexing* 8 URL chiến lược (`/danh-muc/bo-the-thao`, `/danh-muc/ao-khoac`, `/danh-muc/giay-sneaker`, `/products`, `/blog`, `pillar-01`, `jordan-1-low-do-man`, `ao-khoac-gio-fc-barcelona`) và đẩy dần nhóm 56 URL chờ; xóa property lỗi `https://wwwnguyentufashion.online/`; xác minh Domain Property `nguyentufashion.online` qua DNS TXT.
- [ ] **`T2` [P0 | Admin + AI | Tuần 1]:** **Google Analytics 4 (`G-LCCBWXXJ4X`):** Cấu hình **Internal Traffic Filter** loại IP Showroom Khánh Nhạc & thiết bị Admin; tạo Exploration Report lọc `Country = Vietnam` (tách khỏi ~84% bot AWS US–EU); kiểm chứng lại Realtime sau khi vá `view_item` & test đơn Mobile.
- [ ] **`T3` [P0 | Admin | Tuần 1–4]:** **Google Business Profile (GBP — SOP 09):** Xác minh GBP tại Khánh Nhạc, Yên Khánh, Ninh Bình (đồng bộ 100% NAP & giờ `08:30–22:00`); đăng **10+ ảnh Geotag**; thu thập **15–20 review 5 sao** kèm ảnh & từ khóa địa phương, phản hồi 100% trong 24h; đăng **1–2 GBP Post/tuần** + lập Cốc Cốc Map / Trang Vàng.
- [ ] **`T4` [P0 | Admin + AI | Tuần 2]:** **Social Entity Stacking & `sameAs`:** Admin tạo **15–20 hồ sơ MXH chính thức** (Facebook Page, TikTok, YouTube, Instagram, Threads, Pinterest, LinkedIn, Medium, About.me, Zalo OA...) trỏ link về `https://www.nguyentufashion.online` → gửi URL để AI cập nhật vào mảng `sameAs` trong [lib/seo.js](file:///f:/bai%201/lib/seo.js).
- [ ] **`T5` [P1 | AI + Admin | Tuần 2–4]:** **Bing Webmaster Tools & IndexNow:** Giám sát log GitHub Actions `09:00 AM` đảm bảo ping IndexNow `HTTP 202 OK` cho toàn bộ bài `art-17`→`art-50`; kiểm tra Crawl/Index trên Bing Webmaster 2 tuần/lần.
- [ ] **`T6` [P1 | Admin + AI | Tuần 3–4]:** **Backlink, Disavow & Outreach (SOP 07–08):** Theo dõi domain spam **`linkzivo.shop` (`DR=0`, 2 link)** & tạo file `disavow.txt` chuẩn UTF-8 nộp nếu phát sinh thêm link bẩn; cài **Google Alerts** (`"Nguyen Tu Fashion"`, `"nguyentufashion"`, `"showroom Khánh Nhạc"`); lập danh sách **20 đối tác Blog/Review Ninh Bình** & soạn sẵn email Outreach Guest Post.
- [ ] **`T7` [P2 | Admin | Tuần 3 — Tùy chọn]:** Mở khóa **Google Ads Keyword Planner** bằng tài khoản Google Ads phụ ở *Expert Mode (Create an account without a campaign)* để lấy Search Volume chính xác theo tỉnh.
- [ ] **`T8` [P1 | AI | Tuần 2 & Tuần 4]:** Chạy re-audit **PageSpeed Insights live** cả 5 mẫu trang (Mobile & Desktop) + kiểm tra CrUX sau các bản vá; thực hiện **GEO Live Probing** 2 tuần/lần trên Perplexity, ChatGPT Search và Google AI Overviews để đo chỉ số AI-SOV.

---

## 3. BẢNG KPI NGHIỆM THU SAU 30 NGÀY (`18/12/2026 → 17/01/2027`)

| Chỉ số KPI | Baseline (`18/12/2026`) | Mục tiêu Sau 30 Ngày (`17/01/2027`) | Trạng thái |
|---|---|---|---|
| **Health Score Tổng thể** | `63 / 100` (Tech `93`, Off-Page `25`) | **≥ 85 / 100** | ⚪ Đang chạy |
| **PSI Performance (Mobile / Desktop)** | Mobile `91–100`, Desktop `71–100` | **Mobile ≥ 95**, **Desktop ≥ 99 (`TBT < 150 ms`)** | ⚪ Đang chạy |
| **PSI Accessibility / BP / SEO** | Acc `94–100`, BP `100`, SEO `100` | **100 / 100 / 100** trên 5/5 trang | ⚪ Đang chạy |
| **HTML `/blog` & Edge Cache `/san-pham`** | `/blog` `229,18 KiB`; `/san-pham` `MISS` | `/blog` **`< 90 KiB`**; 5/5 trang `HIT`/`STALE` `< 200 ms` | ⚪ Đang chạy |
| **URLs Indexed (GSC)** | `22 / 78` (`56` chờ, Sitemap `88`) | **`> 85%` Sitemap (`~75–90+` URL)** | ⚪ Đang chạy |
| **Nội dung Blog & Hàng chờ** | `20` bài đăng, `7` bài chờ (hết `25/12`) | **`50+` bài đã đăng**, hàng chờ luôn `≥ 15` bài | ⚪ Đang chạy |
| **Catalog & GA4 E-commerce** | `1` SKU Bộ thể thao; `0` `purchase` | **`8–10` SKU Bộ thể thao**; lọc sạch bot/IP & có `purchase` thật | ⚪ Đang chạy |
| **Local GBP, Social & GEO Citation** | Chưa có GBP/`sameAs`; `2` spam `linkzivo.shop` | **GBP `15–20` review**, **`15–20` `sameAs`**, **`≥ 3–5` AI Citations** | ⚪ Đang chạy |

---

## 4. NHẬT KÝ CẬP NHẬT TIẾN ĐỘ 30 NGÀY

- **`18/12/2026 (01:28 — Hoàn tất C1: Nạp 15 bài vệ tinh art-24..art-38):** Viết và nạp 15 bài SEO–AEO–GEO Đợt 1 (`art-24` → `art-38`) vào `data/scheduled_articles.json` đón sóng Google Trends mùa đông & phủ Local SEO Ninh Bình + 3 tỉnh lân cận (Nam Định, Hà Nam, Thanh Hóa); 15/15 bài pass strict Quality Gates (`metaTitle` 53–58, `metaDescription` 147–155, `aeo-box` 46–52 từ, 3 JSON-LD hợp lệ, ảnh `.webp` tồn tại trên đĩa) & `--dry-run`, nâng hàng chờ từ `7` lên **`22` bài** (đủ tới `09/01/2027`). Tiến độ 30 ngày đạt **`5 / 22` (`22.7%`)**, Tuần 1 **`5 / 8`**.
- **`18/12/2026 (01:20 — Sprint 1A P0 Technical & CTR):** Đồng bộ `origin/main` (`08a6a80`, hàng chờ còn `7` bài `art-17`→`art-23`), hoàn thành `W1` (`/blog` HTML giảm từ `229,18 KiB → 77,97 KiB`), `W2` (`CDN-Cache-Control`/`Vercel-CDN-Cache-Control` SWR, SSR `#related-product-grid`, preload ảnh chính, bỏ double-render `product-detail.html`, defer reviews, `content-visibility: auto`), `W3` (sửa `<h3>` & contrast `#shop-the-look-section`, `.mobile-filter-trigger` `#c81e36`, chat widget `44x44px` + `visibility: hidden` + `aria-*`), và `C2` (tối ưu Meta CTR `/gioi-thieu`, `nt-32`, `nt-03`, `nt-06`, `art-04` + 3 internal link `quan-short-dsquared2`); build `style.min.css?v=14.0`, `pages.min.css?v=16.0`, `chat-widget.min.js?v=4.0`, pass toàn bộ kiểm thử SSR/JSON-LD & `--dry-run`.
- **`18/12/2026 (01:05)`:** Khởi tạo Kế hoạch Tổng thể 30 ngày (`22` đầu việc thuộc 3 nhóm `W1–W8`, `C1–C6`, `T1–T8`) và kết nối xuyên suốt với Skill [oc-spa-Seo](file:///f:/bai%201/.agents/skills/oc-spa-Seo/SKILL.md).
