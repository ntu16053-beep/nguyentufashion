# NGUYEN TU FASHION — BẢNG THEO DÕI TIẾN ĐỘ & HIỆN TRẠNG SEO – AEO – GEO

> **Single Source of Truth:** Tài liệu này lưu trạng thái thực tế, tiến độ hoàn thành theo từng giai đoạn, các chỉ số đo lường và bước khuyến nghị tiếp theo cho toàn bộ dự án SEO của **Nguyen Tu Fashion**. Plugin `nguyentufashion` luôn đọc và cập nhật tệp này sau mỗi phiên làm việc.

---

## 1. HỒ SƠ DỰ ÁN & CẤU HÌNH CỐT LÕI

| Thông tin | Chi tiết |
|---|---|
| **Thương hiệu / Entity** | **NGUYEN TU FASHION** (`EST. 2026`) |
| **Domain chính thức** | `https://www.nguyentufashion.online` |
| **Showroom (NAP chuẩn)** | Khánh Nhạc, Yên Khánh, Ninh Bình • Hotline/Zalo: `0342.767.002` • Giờ mở cửa: `08:30 – 22:00` |
| **Kiến trúc kỹ thuật** | Node.js / Express SSR ([server.js](file:///f:/bai 1/server.js), [lib/seo.js](file:///f:/bai 1/lib/seo.js)) + Vercel Serverless + GitHub `data/db.json` |
| **Tự động hóa Blog** | GitHub Actions chạy `09:00 AM` (GMT+7) hàng ngày qua [publish-daily-article.js](file:///f:/bai 1/scripts/publish-daily-article.js) & [scheduled_articles.json](file:///f:/bai 1/data/scheduled_articles.json) |
| **Kế hoạch 30 ngày & Skill điều phối** | [SEO-30-DAY-PLAN.md](file:///f:/bai%201/docs/SEO-30-DAY-PLAN.md) (`18/12/2026–17/01/2027`, `22` đầu việc) • Skill [oc-spa-Seo](file:///f:/bai%201/.agents/skills/oc-spa-Seo/SKILL.md) |
| **Lần cập nhật gần nhất** | `2026-12-18 (01:28)` (Hoàn tất **`C1`** Kế hoạch 30 Ngày `5/22`: nạp 15 bài vệ tinh `art-24`→`art-38` pass 15/15 Quality Gates, nâng hàng chờ auto-publish lên **22 bài** tới `09/01/2027`) |

---

## 2. BẢNG TIẾN ĐỘ TỔNG QUAN THEO 5 GIAI ĐOẠN

| Giai đoạn | Trọng tâm | Hoàn thành | Trạng thái |
|---|---|---|---|
| **Giai đoạn 1 (Tuần 1)** | Go-live Kỹ thuật, PageSpeed CWV, GSC – GA4 – Bing IndexNow | **8 / 9** | 🟢 Đã xong 100% AI + Bing Import GSC; chỉ còn GSC Request Indexing (tùy chọn) |
| **Giai đoạn 2 (Tuần 2–4)** | Topic Cluster 2 chiều, AI Vision Alt Text, Local SEO & Social Entity Stacking | **4 / 7** | 🟡 Đã xong On-Page AI; chờ GBP & Social Entity |
| **Giai đoạn 3 (Tháng 2)** | 4 Bài Pillar 2.000+ từ, mở rộng 12–15 bài Local/MOFU, săn Top 0 GSC | **2 / 3** | 🟢 Đã xong 4 Pillar Page + 15 bài vệ tinh `art-24`→`art-38` (hàng chờ 22 bài); chờ báo cáo GSC 30 ngày |
| **Giai đoạn 4 (Tháng 3–4)** | Content Flywheel Social Signal, Backlink White-Hat & GEO AI-SOV | **0 / 6** | ⚪ Chờ thực hiện |
| **Giai đoạn 5 (Tháng 5–6+)** | Vận hành định kỳ, Audit 2 tuần/lần & Nghiệm thu KPI | **1 / 4** | 🟡 Auto-publish hàng ngày đã chạy |

---

## 3. CHECKLIST LỘ TRÌNH ĐÃ DUYỆT (CHI TIẾT TỪNG HẠNG MỤC)

### GIAI ĐOẠN 1 (TUẦN 1): GO-LIVE KỸ THUẬT, ĐO LƯỜNG & KÍCH HOẠT TẦNG 1
#### 1.1. Deploy & Kiểm định Core Web Vitals (Chuyên đề 1 & 12 — SOP 06)
- [x] **[AI]** Tối ưu Edge Cache SWR (`s-maxage=300, stale-while-revalidate=86400`), non-blocking `readDB()` trên Vercel, nén `hero-banner.webp` (`48.9 KiB`) & `hero-banner-mobile.webp` (`28.8 KiB`), bỏ `pages.min.css` khỏi `index.html`, giảm `app.min.js` còn `27.9 KiB` (-57%), sửa contrast WCAG AA và gắn `defer` toàn bộ `common.min.js`.
- [x] **[AI]** Rà soát & dọn **70 file `.png/.jpg` thô không sử dụng (`-18.28 MB`)** trong `public/assets/images/` (giữ lại `favicon-64.png`, `logo.png` cho Schema và 9 ảnh có tham chiếu đơn hàng lịch sử `db.orders`/admin để tránh 100% lỗi ảnh gãy) — đã deploy commit `858e244`.
- [x] **[AI]** Commit & Push bản tối ưu hiện tại lên `origin/main` để Vercel tự động deploy lên `https://www.nguyentufashion.online`.
- [x] **[AI]** Chạy kiểm tra lại **Google PageSpeed Insights (Mobile & Desktop)** sau deploy trên cả 5 nhóm trang (`18/12/2026`, Lighthouse `13.8.0`):
  - `/`: Mobile **100** (LCP `1,7s`, Acc `97`), Desktop **99** (LCP `0,8s`, Acc `97`), BP **100**, SEO **100**.
  - `/danh-muc/ao-thun`: Mobile **96** (`+13` từ `83`, LCP `2,9s`, Acc **`96`** — đã xác nhận PASS 100% `heading-order` & `aria-label` sau `v=15.0`), Desktop **100 / 100 / 100 / 100** (LCP `0,6s`).
  - `/san-pham/ao-khoac-gio-adidas-...`: Mobile **97** (LCP `2,6s`, Acc **100**), Desktop **71** (LCP `0,5s`, **TBT `930 ms`**, Acc **100**; `x-vercel-cache: MISS`).
  - `/blog`: Mobile **91** (LCP `3,4s`, Acc **100** — phát hiện HTML `229,18 KiB` do `window.__SSR_ARTICLES__`), Desktop **99** (LCP `0,7s`, Acc **100**).
  - `/bai-viet/cam-nang-streetwear-...` (Pillar 1.911 từ): Mobile **99** (LCP `2,0s`, Acc `94`), Desktop **100** (LCP `0,7s`, TBT `0ms`, Acc `94`), BP **100**, SEO **100**.

#### 1.2. Kết nối Hệ sinh thái Đo lường (GSC – GA4 – Bing IndexNow)
- [x] **[AI]** Xác minh GSC 2 lớp (`/google240b3b74e7d5f526.html` + `<meta name="google-site-verification">`) và cài đủ 8 sự kiện GA4 E-commerce (`view_item`, `add_to_cart`, `remove_from_cart`, `view_cart`, `begin_checkout`, `purchase`, `search`, `generate_lead` — gồm cả `app.js` & `chat-widget.js`), tắt tracking trên `/admin`, đã push lên `origin/main` (commit `22a9daa`).
- [x] **[AI + Admin]** Đã tạo Account/Property GA4 (`Nguyen Tu Fashion` / `nguyentufashion.online`, Stream `16544547720`, Measurement ID `G-LCCBWXXJ4X`), thêm `GA4_MEASUREMENT_ID` trên Vercel Production, liên kết GA4 ↔ GSC (`https://www.nguyentufashion.online/`), bật 4 **Key Events** (`purchase`, `add_to_cart`, `begin_checkout`, `generate_lead`) và xác nhận live trên **GA4 Realtime** (`page_view`, `view_item`, `add_to_cart`, `view_cart`, `begin_checkout`, `generate_lead`, `search` đều nhận HTTP `204`).
- [ ] **[Admin]** Theo dõi & đẩy index trên **Google Search Console**: Sitemap `/sitemap.xml` đã đọc thành công (`17/12`, **88 URL**); hiện có **22 trang đã index**, **56 trang** đang `Đã phát hiện thấy – hiện chưa được lập chỉ mục` (`0` lỗi chất lượng), **20** Product/Merchant/Review snippets & **24** Breadcrumbs hợp lệ, Performance `1` click / `25` imp / pos `5,7` (`10–15/12`) → bấm *Request Indexing* cho `/danh-muc/bo-the-thao`, `/danh-muc/ao-khoac`, `/danh-muc/giay-sneaker`, `/products`, `/blog` & `pillar-01`, đồng thời xóa property gõ sai `wwwnguyentufashion.online`.
- [x] **[Admin]** Kết nối **Bing Webmaster Tools** (đã Import từ GSC thành công; đã xác minh live `/sitemap.xml` 81 URL & `POST https://www.bing.com/indexnow` → `HTTP 202`).
- [x] **[AI]** Tích hợp giao thức **IndexNow API** vào `scripts/publish-daily-article.js` & `.github/workflows/daily-seo-blog.yml` (key `/c7e9a4b2d8f140639e5a1b7c3d8f204e.txt` qua `server.js` + `public/`) để mỗi 09:00 sáng sau deploy sẽ ping tức thì tới Bing & Copilot.

### GIAI ĐOẠN 2 (TUẦN 2–4): CHUẨN HÓA ON-PAGE, TOPIC CLUSTER & LOCAL ENTITY
- [x] **[AI]** Nâng cấp `art-01` → `art-05` + enrich `art-06` → `art-23` với Auto TOC, `aeo-box`, `table`/`ordered-list` và `FAQPage` JSON-LD + Accordion (16 bài `art-01`–`art-16` + 4 Pillar đã xuất bản trên `origin/main` tính đến `18/12`, 7 bài `art-17`–`art-23` đang chờ auto-publish lúc 09:00 sáng).
- [x] **[AI]** Nâng cấp **Internal Link 2 chiều (Topic Cluster Hub):** tự động hiển thị khối *"Bài viết phối đồ & chọn size liên quan"* trên trang danh mục (`products.html` / `/danh-muc/*`) & chi tiết sản phẩm (`product-detail.html`), và *"Bài viết cùng chuyên mục"* ở cuối `blog-detail.html` (SSR đầy đủ từ `lib/seo.js` + CSS `.topic-cluster-hub` trong `pages.min.css?v=14.0`).
- [x] **[AI]** Kiểm toán **Image SEO & AI Vision (SOP 04)** cho 50/50 sản phẩm trong `data/db.json` (bổ sung `imageAlt` giàu ngữ cảnh 15–25 từ kèm chất liệu, màu sắc & thực thể Ninh Bình, đồng bộ vào SSR HTML, `og:image:alt`, Image Sitemap `/sitemap.xml` và client grids).
- [x] **[AI]** Bổ sung **19 External Links uy tín** (`target="_blank" rel="noopener noreferrer"` tới nguồn chuẩn GSM, ISO 3758, Denim, Camp Shirt, Windbreaker, Suede, Cotton, Blokecore, Gorpcore, Adidas Samba, Air Jordan) vào 8 bài đã xuất bản (`art-01`, `art-02`, `art-05`, `art-07`, `art-08`, `art-10`, `art-11`, `art-12`) và 3 bài hàng chờ (`art-14`, `art-16`, `art-18`) để tăng E-E-A-T.
- [ ] **[Admin]** Xác minh & tối ưu **Google Business Profile (GBP)** tại Khánh Nhạc, Yên Khánh, Ninh Bình (đồng bộ NAP, 10+ ảnh có Geotag, 15–20 review 5 sao kèm từ khóa + ảnh, phản hồi 100% trong 24h theo **SOP 09**).
- [ ] **[Admin + AI]** Tạo **Social Entity Stacking (15–20 hồ sơ chính thức)**: Facebook Page, TikTok, YouTube, Instagram, Threads, Pinterest, LinkedIn, Medium, About.me, Cốc Cốc Map, Trang Vàng… trỏ link về `https://www.nguyentufashion.online`.
- [ ] **[AI]** Cập nhật toàn bộ link social đã lập vào mảng `sameAs` của Schema `Organization` và `ClothingStore` trong `lib/seo.js`.

### GIAI ĐOẠN 3 (THÁNG 2): MỞ RỘNG CONTENT PILLAR, AEO TOP 0 & TỪ KHÓA CƠ HỘI
- [x] **[AI]** Viết & xuất bản **4 Bài Pillar Page (1.840–1.911 từ/bài — chưa tính FAQ)** cho 4 cụm chủ đề (`pillar-01` Streetwear Nam Ninh Bình, `pillar-02` Bách khoa Chọn Size, `pillar-03` Phối Áo Khoác Gió 4 mùa Blokecore, `pillar-04` Chất liệu Cotton 250gsm & Bảo quản ISO 3758) kèm `aeo-box` 53–55 từ, bảng so sánh, ảnh `.webp`, 14–17 internal links, 2–4 external links và 5 FAQs mỗi bài.
- [x] **[AI]** Sản xuất thêm **15 bài vệ tinh (`art-24` → `art-38`)** bổ sung vào `data/scheduled_articles.json` tập trung sóng Google Trends mùa đông (Tracksuit, Samba OG, Jordan 1 Low, Áo khoác gió, Layer Denim) & Local Ninh Bình – Nam Định – Hà Nam – Thanh Hóa (pass 15/15 tiêu chí Pre-Publish & `--dry-run`, hàng chờ đạt 22 bài).
- [ ] **[Admin → AI]** Xuất CSV báo cáo **GSC Performance sau 30 ngày** để AI lọc từ khóa vị trí 11–20 có Impressions cao, bổ sung H2/H3 dạng câu hỏi & khối `aeo-box` 42–55 từ để đẩy lên Top 10 / Top 0.

### GIAI ĐOẠN 4 (THÁNG 3–4): SOCIAL SIGNALS, BACKLINK AN TOÀN & GEO (AI SEARCH)
- [ ] **[Admin + AI]** Triển khai **Content Flywheel**: mỗi bài blog/sản phẩm chủ lực → 1–2 video ngắn TikTok/Reels/Shorts + Pinterest + Facebook Group để kéo Seed Traffic & nhúng video tăng Engagement Time.
- [ ] **[AI + Admin]** Lập danh sách 20 đối tác Blog thời trang / Review Ninh Bình & dùng **SOP 07** soạn email Outreach xin Guest Post / Linkable Assets.
- [ ] **[Admin]** Cài **Google Alerts** theo dõi `"Nguyen Tu Fashion"`, `"nguyentufashion"`, `"showroom Khánh Nhạc"` để săn Unlinked Brand Mentions.
- [ ] **[Admin + AI]** Xây dựng hệ thống Backlink phân tầng an toàn (Tier 1 → Tier 2 → Tier 3).
- [ ] **[AI]** Kiểm toán Backlink định kỳ hàng tháng — phát hiện link bẩn chạy **SOP 08** tạo `disavow.txt`.
- [ ] **[AI + Admin]** Bổ sung **Fact Density** (thống kê size thực tế khách Ninh Bình) & đo **AI Share of Voice (GEO Live Probing)** 2 tuần/lần trên Perplexity, ChatGPT Search, Google AI Overviews.

### GIAI ĐOẠN 5 (THÁNG 5–6+): VẬN HÀNH ĐỊNH KỲ & NGHIỆM THU KPI
- [x] **[Auto]** GitHub Actions tự động đăng 1 bài SEO/ngày lúc `09:00 AM` (VN) kèm thông báo Telegram.
- [ ] **[Admin + AI]** Review thứ Hai hàng tuần (GSC + GA4 + GBP Reviews).
- [ ] **[AI]** Audit kỹ thuật toàn site 2 tuần/lần (404, 301 chains, Canonical, PSI, GEO Probing).
- [ ] **[AI]** Mở rộng bài viết mới theo Google Trends & cập nhật `lastmod` hàng tháng.

---

## 4. BẢNG THEO DÕI CHỈ SỐ (METRICS DASHBOARD)

| Chỉ số | Baseline (14/12/2026) | Hiện trạng Live | Mục tiêu Tháng 1–3 | Mục tiêu Tháng 4–6 |
|---|---|---|---|---|
| **TTFB & Edge Cache (`/`, `/danh-muc`, `/blog`, `/bai-viet`)** | `2,300 ms` (`MISS`) | **Warm `86–186 ms` (`HIT`/`STALE`)** (`/` `116 ms`, `/danh-muc` `86 ms`, `/bai-viet` `99 ms`, `/blog` `186 ms`); riêng `/san-pham/...` **`MISS` `513–569 ms`** | `< 250 ms` (`HIT` / `STALE`) | `< 200 ms` |
| **PSI Performance (Mobile / Desktop)** | `63–99` / `84–100` | **`100/99` (`/`), `96/100` (`/danh-muc`), `97/71` (`/san-pham`), `91/99` (`/blog`), `99/100` (`/bai-viet` Pillar)** (`18/12`) | `≥ 95` / `≥ 99` | `≥ 98` / `100` |
| **Mobile LCP / CLS / TBT** | `/blog` `5.5s` / `0.330`; `/` `3.8s` | **`/` `1,7s`/`0.004`/`30ms`; `/danh-muc` `2,9s`/`0.012`; `/san-pham` `2,6s`/`0.022`; `/blog` `3,4s`/`0.003`; `/bai-viet` `2,0s`/`0.001`** | `< 2.5s` / `< 0.1` / `< 50ms` | `< 2.0s` / `< 0.05` / `0ms` |
| **PSI Accessibility / BP / SEO** | `85–96` / `100` / `100` | **BP `100` & SEO `100` trên 5/5 trang**; Acc: **`100`** (`/san-pham`, `/blog`), **`97`** (`/`), **`96`** (`/danh-muc` Mobile / `100` Desktop), **`94`** (`/bai-viet` Pillar) | `100` / `100` / `100` | `100` / `100` / `100` |
| **Endpoint GEO (`/llms.txt` & AI Bots)** | Chưa có | **Live (`HTTP 200`, `39ms`) + IndexNow API Live** | Đầy đủ | Mở rộng Fact Density |
| **On-Page & SOP 04 Alt Text** | 0/50 `imageAlt` | **50/50 `imageAlt` + Topic Cluster Hub + 4 Pillar Pages (`1.840–1.911` từ)** | 100% chuẩn SOP 04 | Hoàn thiện cụm vệ tinh |
| **URLs Indexed (GSC)** | 0 / 22 chưa index (11/12) | **22** đã index / **56** chưa index (`14/12`); Sitemap **88 URL** (`72` ảnh, đọc `17/12`); **1** click / **25** imp / pos **5,7**; **20** Product & Merchant snippets hợp lệ | `> 85%` Sitemap | `> 98%` Sitemap |
| **Top 0 Featured Snippets** | `0` | `0` | `3 – 5 Snippets` | `15 – 30 Snippets` |
| **GA4 E-commerce Events** | Chưa gắn `G-...` | Live `G-LCCBWXXJ4X`: **37** users tổng (**6** user VN / `55,56%` engaged, `1p28s`), **243** events, **16** key events (`13` `generate_lead`, `2` `add_to_cart`, `1` `begin_checkout`, `0` `purchase`) | Đủ 8 sự kiện hoạt động | Tối ưu Conversion Rate |
| **AI Citation (GEO)** | Chưa đo | Chưa đo | Xuất hiện `≥ 5` truy vấn | Trích dẫn nguồn `20–30+` truy vấn |

---

## 5. KHUYẾN NGHỊ CÁC BƯỚC TIẾP THEO (ƯU TIÊN CAO NHẤT)

1. **Bước 1 (Admin — Đẩy index GSC & dọn GA4/Ads trong tuần `18/12–25/12`):**
   - Vào **GSC** → bấm *Request Indexing* cho `/danh-muc/bo-the-thao`, `/danh-muc/ao-khoac`, `/danh-muc/giay-sneaker`, `/products`, `/blog`, `/cam-nang-streetwear-nam-ninh-binh-tu-a-den-z`; xóa property gõ sai `wwwnguyentufashion.online` và xác minh Domain Property `nguyentufashion.online` qua DNS TXT.
   - Trong **GA4**, tạo bộ lọc **Internal Traffic** cho IP cửa hàng/admin và kiểm tra trải nghiệm thật luồng `/cart → /checkout` trên Safari/Chrome Mobile (`purchase` hiện = `0`).
   - *(Tùy chọn)* Tạo tài khoản Google Ads phụ ở Chế độ chuyên gia (không tạo chiến dịch) nếu muốn mở khóa **Keyword Planner** mà không chạy quảng cáo.
2. **Bước 2 (Admin — Local SEO & Social Entity để chốt 7/7 Giai đoạn 2):**
   - Xác minh **Google Business Profile (GBP)** tại Khánh Nhạc, Yên Khánh, Ninh Bình (10+ ảnh có Geotag, xin 15–20 review 5 sao theo **SOP 09**) để gỡ nút thắt độ tin cậy cho `56` URL chưa index.
   - Tạo **15–20 hồ sơ Social Entity** (Facebook Page, TikTok, YouTube, Instagram, Threads, Pinterest...) trỏ về `https://www.nguyentufashion.online` → gửi danh sách URL để AI cập nhật vào `sameAs` trong `lib/seo.js`.
3. **Bước 3 (AI — Re-audit PSI Live `T8` & Triển khai `W4` / `W6` Tuần 2):**
   - Chạy re-audit **PageSpeed Insights live** (`T8`) trên bản vừa deploy (`c0029f9`) để xác nhận `/blog` LCP `< 2,5s`, `/san-pham/*` Desktop TBT `< 150 ms` & `HIT` Edge Cache, và **Acc `100/100`** trên 5/5 mẫu trang.
   - Tiếp tục triển khai **`W4`** (hoãn `clothing-rack.js`/`hero-cinematic.js` tới tương tác đầu tiên, xử lý `Forced reflow` `common.min.js`, preload ảnh sản phẩm #1 trên `/danh-muc/*`) và **`W6`** (chuẩn hóa `view_item` & CRO ngăn kéo giỏ hàng).
   - Chạy **GEO Live Probing #1** (`T8`) đo chỉ số AI Citation trên Perplexity/ChatGPT Search/Google AI Overviews.

---

## 6. NHẬT KÝ THAY ĐỔI (CHANGELOG)

- **18/12/2026 (01:28 — Hoàn tất `C1` Nạp 15 Bài Vệ Tinh `art-24`→`art-38`):** Bổ sung 15 bài SEO–AEO–GEO Đợt 1 vào `data/scheduled_articles.json` phủ sóng Google Trends mùa đông (Tracksuit, Samba OG vs Jordan 1 Low, Jordan Đỏ Mận chơi Tết, Áo khoác gió 2 lớp, Layer Denim) và Local SEO toàn tỉnh Ninh Bình + Nam Định, Hà Nam, Thanh Hóa. 15/15 bài pass strict Quality Gates (`metaTitle` 53–58, `metaDescription` 147–155, `aeo-box` 46–52 từ, 3 JSON-LD hợp lệ, ảnh `.webp` trên đĩa) & `--dry-run`, nâng hàng chờ từ `7` lên **`22` bài** (đủ auto-publish tới `09/01/2027`). Tiến độ 30 ngày đạt **`5 / 22` (`22.7%`)**, Tuần 1 **`5 / 8`**, Giai đoạn 3 đạt **`2 / 3`**.

- **18/12/2026 (01:20 — Sprint 1A P0 Technical & CTR `W1`, `W2`, `W3`, `C2`):** Đồng bộ `origin/main` (`08a6a80`, hàng chờ `7` bài `art-17`→`art-23`); thực thi `W1` thu gọn `window.__SSR_ARTICLES__` đưa HTML `/blog` từ `229,18 KiB → 77,97 KiB`; thực thi `W2` thêm `CDN-Cache-Control`/`Vercel-CDN-Cache-Control` SWR trong `server.js`, preload ảnh chính + SSR `#related-product-grid` trong `lib/seo.js`, bỏ double-render/fetch & defer reviews trong `product-detail.html`, gắn `content-visibility: auto` trong `pages.css`; thực thi `W3` sửa `<h3>` + contrast giá `#shop-the-look-section` (`blog-detail.html`), `.mobile-filter-trigger` `#c81e36`, chat widget `44x44px` + `visibility: hidden` + `aria-*` (`style.css`, `pages.css`, `chat-widget.js`); thực thi `C2` tối ưu Meta CTR cho `/gioi-thieu`, `nt-32`, `nt-03`, `nt-06`, `art-04` và bổ sung 3 internal link `quan-short-dsquared2`. Build `style.min.css?v=14.0`, `pages.min.css?v=16.0`, `chat-widget.min.js?v=4.0`, pass toàn bộ kiểm thử SSR/JSON-LD & `--dry-run`. Tiến độ Kế hoạch 30 Ngày đạt **`4 / 22` (`18%`)**, Tuần 1 **`4 / 8`**.

- **18/12/2026 (01:05 — Đóng gói Skill `oc-spa-Seo` & Bảng Theo Dõi Kế Hoạch 30 Ngày):** Chuyển hóa toàn bộ các báo cáo audit/đề xuất + Cẩm nang SEO–GEO–AEO (12 chuyên đề Kstudy K0826, 9 SOP Master Prompts, 15 Pre-Publish Quality Gates, Toolstack 7 nhóm) thành Skill xuyên suốt dự án tại [oc-spa-Seo/SKILL.md](file:///f:/bai%201/.agents/skills/oc-spa-Seo/SKILL.md) kèm 3 tài liệu `references/`, đồng thời khởi tạo bảng theo dõi thực thi 30 ngày (`22` đầu việc `W1–W8`, `C1–C6`, `T1–T8`) tại [SEO-30-DAY-PLAN.md](file:///f:/bai%201/docs/SEO-30-DAY-PLAN.md).

- **18/12/2026 (00:50 — Audit PageSpeed Insights Live 5 Nhóm Trang & Hợp nhất Bản Audit Tổng):** Đo trực tiếp `pagespeed.web.dev` (Lighthouse `13.8.0`) cả Mobile & Desktop cho 5 nhóm trang (`/` Mobile `100` / Desktop `99`, `/danh-muc/ao-thun` Mobile `96` & PASS `heading-order` / Desktop `100`, `/san-pham/...` Mobile `97` / Desktop `71` TBT `930 ms`, `/blog` Mobile `91` LCP `3,4s` / Desktop `99`, Pillar `pillar-01` Mobile `99` / Desktop `100`); đo TTFB & xác định nguyên nhân `/blog` HTML phình `229,18 KiB` (`lib/seo.js:1345`) + `/san-pham/...` `MISS` Edge Cache; hợp nhất toàn bộ Audit On-Page + PSI + GSC + GA4 + Ads + Trends + Kế hoạch 90 ngày vào [SEO-AUDIT-AND-CONTENT-PLAN.md](file:///f:/bai%201/docs/SEO-AUDIT-AND-CONTENT-PLAN.md).

- **18/12/2026 (00:46 — Xuất bản Báo cáo PDF Tổng hợp Trực quan Web & SEO 11 Trang):** Tổng hợp toàn bộ dữ liệu từ các bản audit (`SEO-AUDIT-AND-CONTENT-PLAN.md`, `SEO-PROGRESS-TRACKER.md`, `SEO-HEALTH-REPORT-2026-12-18.md`, `docs/nop-bai-2/`, `minh-chung-ahrefs-chu-thich.png` và `data/db.json`) thành bản báo cáo PDF trực quan 11 trang (`1.44 MB`) với 15 biểu đồ/minh họa vector SVG & ảnh minh chứng tại [Bao-Cao-Tong-Hop-Web-SEO-NguyenTuFashion-2026-12-18.pdf](file:///f:/bai%201/docs/Bao-Cao-Tong-Hop-Web-SEO-NguyenTuFashion-2026-12-18.pdf), kèm đề xuất khuyến nghị chi tiết cho Website (UX/CRO Checkout Mobile, Desktop TBT `<150ms`, bổ sung SKU Bộ thể thao, lọc Bot/IP GA4) và SEO–AEO–GEO (Request Indexing, Meta CTR, nạp `art-24`→`art-38`, GBP/Social `sameAs`, Disavow `linkzivo.shop` & GEO Probing).
- **18/12/2026 (00:15 — Báo cáo Hiện trạng GSC, GA4, Google Trends & Ads qua Browser Audit):** Thu thập dữ liệu thực tế qua `/browser`: GSC đạt **22 trang đã index** / 56 trang chờ crawl (0 lỗi chất lượng), Sitemap **88 URL**, `1` click / `25` imp / pos `5,7`, **20** Product & Merchant snippets hợp lệ; GA4 ghi nhận `37` users (phát hiện ~84% nhiễu bot US-EU, nhóm VN `6` users đạt `55,56%` engaged & `16` key events, `0` `purchase`); Keyword Planner bị chặn bởi wizard chiến dịch nháp (trích xuất được `25` từ khóa quét tự động); Google Trends xác nhận sóng mùa đông mạnh ở `bộ thể thao nam` (Ninh Bình/Nam Định dẫn đầu), `giày adidas samba` (`+250%` samba jane, `+50%` samba og), `jordan 1 low`, `áo khoác gió nam` & `streetwear nam` (`+100%`). Xuất báo cáo [SEO-HEALTH-REPORT-2026-12-18.md](file:///f:/bai%201/docs/SEO-HEALTH-REPORT-2026-12-18.md) và cập nhật hàng chờ `origin/main` còn `7` bài (`art-17`–`art-23`).

- **15/12/2026 (01:55 — 4 Pillar Pages & Mobile Accessibility Fix):** Xuất bản 4 bài Pillar Page chuyên sâu (`pillar-01` 1.911 từ, `pillar-02` 1.895 từ, `pillar-03` 1.840 từ, `pillar-04` 1.886 từ) vào `data/db.json` nâng tổng Sitemap lên **85 URL** & `/llms.txt`; thêm `.sr-only` `<h2 class="sr-only">` + `aria-label` đóng modal trên `products.html` (`pages.min.css?v=15.0`); kiểm thử pass SSR/JSON-LD, `--dry-run`, push lên `origin/main`, xác minh live và ping IndexNow cho 4 Pillar Pages.
- **15/12/2026 (01:46 — Kết nối Bing Webmaster Tools):** Admin hoàn tất Import site từ Google Search Console vào **Bing Webmaster Tools**; AI xác minh live `/c7e9a4b2d8f140639e5a1b7c3d8f204e.txt` (`HTTP 200`), `/sitemap.xml` (81 URL, `HTTP 200`) và gửi ping trực tiếp tới `https://www.bing.com/indexnow` (`HTTP 202 OK`).
- **15/12/2026 (01:42 — Đo Live PSI 3 Trang Con & Dọn 18.28 MB Ảnh Thô):** Commit `858e244` deploy thành công lên Vercel (`public/assets/images/` dọn 70 file `.png/.jpg` không sử dụng `-18.28 MB`, IndexNow ping **HTTP 202 OK**). Xác minh live khối **Topic Cluster Hub** & **External Links** hiển thị sạch trên production; đo **Google PageSpeed Insights** live đạt **Desktop 100/100/100/100** trên cả 3 trang (`/danh-muc/ao-thun`, `/san-pham/...`, `/blog`), `/blog` Mobile tăng vọt **`63 → 98`** (LCP `5.5s → 2.4s`, CLS **`0.330 → 0.007`**, Acc **`100`**), `/san-pham/...` Mobile **`95`** (Acc **`100`**). Hoàn tất 100% đầu việc AI của Giai đoạn 1 & Giai đoạn 2.
- **15/12/2026 (01:40 — Deploy Gói Gỡ nghẽn Index & IndexNow Live):** Hoàn thiện wiring `imageAlt` SOP 04 cho toàn bộ **50/50 sản phẩm** (`data/db.json`, `server.js`, `lib/seo.js`, `product-detail.html`, `blog-detail.html`, `common.js`, `<image:caption>` trong `/sitemap.xml`), bổ sung External Links E-E-A-T cho `art-14`, `art-16`, `art-18` (`scheduled_articles.json`), tích hợp **IndexNow API** (`/c7e9a4b2d8f140639e5a1b7c3d8f204e.txt` + `publish-daily-article.js` + `.github/workflows/daily-seo-blog.yml`), build `common.min.js?v=10.0` & `pages.min.css?v=14.0`, push lên `origin/main` và xác minh live trên `nguyentufashion.online`.
- **15/12/2026 (01:33 — Hoàn tất Sprint On-Page Giai đoạn 2):** Triển khai **Internal Link 2 chiều (Topic Cluster Hub)** SSR trên `products.html` (`/danh-muc/*`), `product-detail.html` (`/san-pham/*`) và `blog-detail.html` (`/bai-viet/*`); chuẩn hóa **SOP 04 AI Vision Alt Text (`imageAlt`) cho 50/50 sản phẩm** trong `data/db.json` (đồng bộ SSR, `og:image:alt` & Image Sitemap); bổ sung **14 External Links E-E-A-T** vào 8 bài viết kiến thức chuyên sâu; build `pages.min.css?v=14.0` & `app.min.js?v=10.0`, xác minh pass 100% SSR/JSON-LD & `publish-daily-article.js --dry-run`.
- **15/12/2026 (01:28 — Hoàn tất nộp Bài 2 Kstudy):** Admin xác nhận đã nộp Bài 2 Kstudy thành công; cập nhật lại ưu tiên sang hoàn thiện 2 hạng mục còn lại của Giai đoạn 1 (dọn 81 ảnh thô ~22.2 MB, IndexNow, Bing Webmaster Tools) và triển khai Giai đoạn 2 (Internal Link 2 chiều, Image SEO Alt Text, GBP/Social Entity).
- **15/12/2026 (01:00 — Đóng gói Bài 2 Kstudy):** Thu thập live Google Trends VN (53 tuần: phát hiện Ninh Bình #1 `giày adidas samba`, Nam Định #1 `quần jean ống rộng` & #2 `shop quần áo nam`), phân tích 4 đối thủ (Coolmate, DirtyCoins, Levents, 160STORE), kiểm tra Keyword Planner, đo lại PSI live (`/` Mobile **99/100**, LCP **1.5s**; `/danh-muc/ao-thun` Mobile **97/100**, Acc **94**) và xuất trọn bộ 4 file nộp bài trong `docs/nop-bai-2/` (`.pdf`, `.docx`, `.xlsx` 90 ngày/90 bài, `.txt` ghi chú Kstudy).
- **15/12/2026 (Post-Deploy PSI):** Xác minh live commit `7fdc712` trên `nguyentufashion.online`: TTFB `/` giảm còn `297 ms` (`HIT`), `/llms.txt` `HTTP 200` (`39 ms`), `/robots.txt` AI bots, `/sitemap.xml` Image Sitemap; đo lại Google PageSpeed Insights đạt **Mobile Perf 97** (LCP 2.6s, FCP 1.1s), **Desktop Perf 100** (LCP 0.6s), **Accessibility 97**, **Best Practices 100**, **SEO 100**.
- **15/12/2026 (00:37):** Hoàn tất kết nối live GA4 (`G-LCCBWXXJ4X`) ↔ GSC (`https://www.nguyentufashion.online/`), deploy commit `22a9daa` đo đủ 8 sự kiện E-commerce/Lead (kể cả `view_cart`, `app.js`, `chat-widget.js`), bật 4 Key Events trong GA4 Admin, xác nhận Realtime nhận dữ liệu và kiểm tra GSC Indexing (0 lỗi kỹ thuật, `/` đã index, 22 trang chờ index tự nhiên).
- **15/12/2026:** Khởi tạo `docs/SEO-PROGRESS-TRACKER.md`, đóng gói plugin `nguyentufashion` (skills + rules + SOP playbook), đồng bộ dữ liệu `origin/main` và chuẩn bị push bản tối ưu lên Vercel.
- **14/12/2026:** Hoàn tất Audit toàn diện On-Page, Technical, AEO/GEO & PageSpeed (Baseline Mobile 88 / LCP 3.8s / Acc 85 / TTFB 2.3s); triển khai Edge Cache SWR, nén Hero WebP, giảm 57% `app.min.js`, sửa contrast WCAG AA, thêm `/llms.txt`, AI crawler rules, Image Sitemap, JSON-LD nâng cao, Auto TOC + `aeo-box` + `FAQPage`, GA4 Enhanced E-commerce tracking, nâng cấp `art-01`..`art-23`, và lập `docs/SEO-AUDIT-AND-CONTENT-PLAN.md`.
