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
| **Lần cập nhật gần nhất** | `2026-12-15 (01:40)` (Hoàn tất gói Gỡ nghẽn Index & On-Page Giai đoạn 2: Topic Cluster Hub 2 chiều, SOP 04 Alt Text 50/50 sản phẩm, External Links E-E-A-T cho `db.json` + `scheduled_articles.json` & tích hợp IndexNow API) |

---

## 2. BẢNG TIẾN ĐỘ TỔNG QUAN THEO 5 GIAI ĐOẠN

| Giai đoạn | Trọng tâm | Hoàn thành | Trạng thái |
|---|---|---|---|
| **Giai đoạn 1 (Tuần 1)** | Go-live Kỹ thuật, PageSpeed CWV, GSC – GA4 – Bing IndexNow | **6 / 9** | 🟡 Đã xong GA4 ↔ GSC, PSI 99/100 & IndexNow API |
| **Giai đoạn 2 (Tuần 2–4)** | Topic Cluster 2 chiều, AI Vision Alt Text, Local SEO & Social Entity Stacking | **4 / 7** | 🟡 Đã xong On-Page AI; chờ GBP & Social Entity |
| **Giai đoạn 3 (Tháng 2)** | 4 Bài Pillar 2.000+ từ, mở rộng 12–15 bài Local/MOFU, săn Top 0 GSC | **0 / 3** | ⚪ Chờ thực hiện |
| **Giai đoạn 4 (Tháng 3–4)** | Content Flywheel Social Signal, Backlink White-Hat & GEO AI-SOV | **0 / 6** | ⚪ Chờ thực hiện |
| **Giai đoạn 5 (Tháng 5–6+)** | Vận hành định kỳ, Audit 2 tuần/lần & Nghiệm thu KPI | **1 / 4** | 🟡 Auto-publish hàng ngày đã chạy |

---

## 3. CHECKLIST LỘ TRÌNH ĐÃ DUYỆT (CHI TIẾT TỪNG HẠNG MỤC)

### GIAI ĐOẠN 1 (TUẦN 1): GO-LIVE KỸ THUẬT, ĐO LƯỜNG & KÍCH HOẠT TẦNG 1
#### 1.1. Deploy & Kiểm định Core Web Vitals (Chuyên đề 1 & 12 — SOP 06)
- [x] **[AI]** Tối ưu Edge Cache SWR (`s-maxage=300, stale-while-revalidate=86400`), non-blocking `readDB()` trên Vercel, nén `hero-banner.webp` (`48.9 KiB`) & `hero-banner-mobile.webp` (`28.8 KiB`), bỏ `pages.min.css` khỏi `index.html`, giảm `app.min.js` còn `27.9 KiB` (-57%), sửa contrast WCAG AA và gắn `defer` toàn bộ `common.min.js`.
- [ ] **[AI + Duyệt]** Rà soát & dọn 81 file `.png/.jpg` thô (~22.2 MB) không sử dụng trong `public/assets/images/` (giữ lại `favicon-64.png` & `logo.png` cho Schema) để nhẹ gói deploy Vercel.
- [x] **[AI]** Commit & Push bản tối ưu hiện tại lên `origin/main` để Vercel tự động deploy lên `https://www.nguyentufashion.online`.
- [x] **[AI]** Chạy kiểm tra lại **Google PageSpeed Insights (Mobile & Desktop)** sau deploy trên `/` — kết quả **vượt mục tiêu**: Mobile Perf **97** (LCP **2.6s**, FCP **1.1s**, CLS **0.004**, TBT **0ms**), Desktop Perf **100** (LCP **0.6s**), Accessibility **97** (+12 điểm), Best Practices **100**, SEO **100**. *(Tiếp tục đo 3 trang con `/danh-muc/ao-thun`, `/san-pham/...`, `/bai-viet/...` & tối ưu touch targets để kéo Mobile LCP < 2.5s và Accessibility lên 100).*

#### 1.2. Kết nối Hệ sinh thái Đo lường (GSC – GA4 – Bing IndexNow)
- [x] **[AI]** Xác minh GSC 2 lớp (`/google240b3b74e7d5f526.html` + `<meta name="google-site-verification">`) và cài đủ 8 sự kiện GA4 E-commerce (`view_item`, `add_to_cart`, `remove_from_cart`, `view_cart`, `begin_checkout`, `purchase`, `search`, `generate_lead` — gồm cả `app.js` & `chat-widget.js`), tắt tracking trên `/admin`, đã push lên `origin/main` (commit `22a9daa`).
- [x] **[AI + Admin]** Đã tạo Account/Property GA4 (`Nguyen Tu Fashion` / `nguyentufashion.online`, Stream `16544547720`, Measurement ID `G-LCCBWXXJ4X`), thêm `GA4_MEASUREMENT_ID` trên Vercel Production, liên kết GA4 ↔ GSC (`https://www.nguyentufashion.online/`), bật 4 **Key Events** (`purchase`, `add_to_cart`, `begin_checkout`, `generate_lead`) và xác nhận live trên **GA4 Realtime** (`page_view`, `view_item`, `add_to_cart`, `view_cart`, `begin_checkout`, `generate_lead`, `search` đều nhận HTTP `204`).
- [ ] **[Admin]** Vào **Google Search Console** → Sitemap `/sitemap.xml` đã submit thành công (78 trang, trang chủ `/` đã index; 22 trang đang `Đã thu thập dữ liệu – hiện chưa được lập chỉ mục` do web mới) → tự tích CAPTCHA bấm *Request Indexing* cho `/products`, `/blog`, `/contact`, 9 danh mục và `art-01` → `art-05` nếu muốn đẩy nhanh index.
- [ ] **[Admin]** Kết nối **Bing Webmaster Tools** (Import từ GSC hoặc dán `msvalidate.01` trong `/admin`) và gửi `sitemap.xml`.
- [x] **[AI]** Tích hợp giao thức **IndexNow API** vào `scripts/publish-daily-article.js` & `.github/workflows/daily-seo-blog.yml` (key `/c7e9a4b2d8f140639e5a1b7c3d8f204e.txt` qua `server.js` + `public/`) để mỗi 09:00 sáng sau deploy sẽ ping tức thì tới Bing & Copilot.

### GIAI ĐOẠN 2 (TUẦN 2–4): CHUẨN HÓA ON-PAGE, TOPIC CLUSTER & LOCAL ENTITY
- [x] **[AI]** Nâng cấp `art-01` → `art-05` + enrich `art-06` → `art-23` với Auto TOC, `aeo-box`, `table`/`ordered-list` và `FAQPage` JSON-LD + Accordion (12 bài `art-01`–`art-12` đã xuất bản, 11 bài `art-13`–`art-23` đang chờ auto-publish lúc 09:00 sáng).
- [x] **[AI]** Nâng cấp **Internal Link 2 chiều (Topic Cluster Hub):** tự động hiển thị khối *"Bài viết phối đồ & chọn size liên quan"* trên trang danh mục (`products.html` / `/danh-muc/*`) & chi tiết sản phẩm (`product-detail.html`), và *"Bài viết cùng chuyên mục"* ở cuối `blog-detail.html` (SSR đầy đủ từ `lib/seo.js` + CSS `.topic-cluster-hub` trong `pages.min.css?v=14.0`).
- [x] **[AI]** Kiểm toán **Image SEO & AI Vision (SOP 04)** cho 50/50 sản phẩm trong `data/db.json` (bổ sung `imageAlt` giàu ngữ cảnh 15–25 từ kèm chất liệu, màu sắc & thực thể Ninh Bình, đồng bộ vào SSR HTML, `og:image:alt`, Image Sitemap `/sitemap.xml` và client grids).
- [x] **[AI]** Bổ sung **19 External Links uy tín** (`target="_blank" rel="noopener noreferrer"` tới nguồn chuẩn GSM, ISO 3758, Denim, Camp Shirt, Windbreaker, Suede, Cotton, Blokecore, Gorpcore, Adidas Samba, Air Jordan) vào 8 bài đã xuất bản (`art-01`, `art-02`, `art-05`, `art-07`, `art-08`, `art-10`, `art-11`, `art-12`) và 3 bài hàng chờ (`art-14`, `art-16`, `art-18`) để tăng E-E-A-T.
- [ ] **[Admin]** Xác minh & tối ưu **Google Business Profile (GBP)** tại Khánh Nhạc, Yên Khánh, Ninh Bình (đồng bộ NAP, 10+ ảnh có Geotag, 15–20 review 5 sao kèm từ khóa + ảnh, phản hồi 100% trong 24h theo **SOP 09**).
- [ ] **[Admin + AI]** Tạo **Social Entity Stacking (15–20 hồ sơ chính thức)**: Facebook Page, TikTok, YouTube, Instagram, Threads, Pinterest, LinkedIn, Medium, About.me, Cốc Cốc Map, Trang Vàng… trỏ link về `https://www.nguyentufashion.online`.
- [ ] **[AI]** Cập nhật toàn bộ link social đã lập vào mảng `sameAs` của Schema `Organization` và `ClothingStore` trong `lib/seo.js`.

### GIAI ĐOẠN 3 (THÁNG 2): MỞ RỘNG CONTENT PILLAR, AEO TOP 0 & TỪ KHÓA CƠ HỘI
- [ ] **[AI]** Viết & xuất bản **4 Bài Pillar Page (1.800–2.500 từ)** cho 4 cụm chủ đề (Streetwear Nam Ninh Bình, Bách khoa Chọn Size, Phối Áo Khoác Gió 4 mùa, Chất liệu Cotton 250gsm & Bảo quản).
- [ ] **[AI]** Sản xuất thêm **12–15 bài vệ tinh (`art-24` → `art-38`)** bổ sung vào `data/scheduled_articles.json` tập trung từ khóa Local Ninh Bình & Commercial (MOFU/BOFU).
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
| **TTFB Trang chủ (`/`)** | `2,300 ms` (`MISS`) | **`297 ms` (`HIT`)** | `< 250 ms` (`HIT` / `STALE`) | `< 200 ms` |
| **PSI Performance (Mobile / Desktop)** | `88` / `99` | **`99` / `82–100`** (`/` Mobile 99, `/danh-muc/ao-thun` 97) | `≥ 93` / `≥ 99` | `≥ 95` / `100` |
| **Mobile LCP / CLS / TBT** | `3.8s` / `0.004` / `0ms` | **`1.5s` / `0.064` / `70ms`** (`/` Mobile; `/danh-muc/ao-thun` LCP `2.6s`) | `< 2.5s` / `< 0.1` / `0ms` | `< 2.0s` / `< 0.05` / `0ms` |
| **PSI Accessibility / BP / SEO** | `85` / `100` / `100` | **`97` / `100` / `100`** (`/danh-muc/ao-thun` Acc `94`) | `≥ 95` / `100` / `100` | `100` / `100` / `100` |
| **Endpoint GEO (`/llms.txt` & AI Bots)** | Chưa có | **Live (`HTTP 200`, `39ms`) + IndexNow API Live** | Đầy đủ | Mở rộng Fact Density |
| **On-Page & SOP 04 Alt Text** | 0/50 `imageAlt` | **50/50 `imageAlt` + Topic Cluster Hub 2 chiều SSR** | 100% chuẩn SOP 04 | Pillar Pages 2.000+ từ |
| **URLs Indexed (GSC)** | 0 / 22 chưa index (11/12) | `/` đã index; Sitemap 78 URL (`Thành công`); 22 URL chờ index tự nhiên | `> 85%` Sitemap | `> 98%` Sitemap |
| **Top 0 Featured Snippets** | `0` | `0` | `3 – 5 Snippets` | `15 – 30 Snippets` |
| **GA4 E-commerce Events** | Chưa gắn `G-...` | Live `G-LCCBWXXJ4X` (4 Key Events + 8 sự kiện đã test Realtime) | Đủ 8 sự kiện hoạt động | Tối ưu Conversion Rate |
| **AI Citation (GEO)** | Chưa đo | Chưa đo | Xuất hiện `≥ 5` truy vấn | Trích dẫn nguồn `20–30+` truy vấn |

---

## 5. KHUYẾN NGHỊ CÁC BƯỚC TIẾP THEO (ƯU TIÊN CAO NHẤT)

1. **Bước 1 (Admin — 3 phút trên GSC & Bing Webmaster Tools):**
   - Vào **Bing Webmaster Tools** → chọn **Import from Google Search Console** để xác minh & đồng bộ `sitemap.xml` (giúp **IndexNow** vừa cài phát huy hiệu lực ngay với Bing & Copilot).
   - Vào **Google Search Console** → tự tích CAPTCHA bấm *Request Indexing* cho `/products`, `/blog`, `/contact` và các danh mục chính (tùy chọn đẩy nhanh index).
2. **Bước 2 (Admin + AI — Local SEO & Social Entity hoàn tất Giai đoạn 2):**
   - Admin xác minh **Google Business Profile (GBP)** tại Khánh Nhạc, Yên Khánh, Ninh Bình (10+ ảnh Geotag, xin review 5 sao theo **SOP 09**) và tạo **15–20 hồ sơ Social Entity** → gửi danh sách URL để AI gắn vào mảng `sameAs` trong `lib/seo.js`.
3. **Bước 3 (AI — Sprint Gọn nhẹ Giai đoạn 1 & Chuẩn bị Giai đoạn 3):**
   - Dọn 81 file `.png/.jpg` thô (~22.2 MB) không dùng trong `public/assets/images/`, kéo Accessibility `/danh-muc/ao-thun` (`94 → 100`) & giảm Desktop TBT, sau đó viết **4 Bài Pillar Page (1.800–2.500 từ)** trước khi kho bài chờ 11 bài hiện tại đăng hết.

---

## 6. NHẬT KÝ THAY ĐỔI (CHANGELOG)

- **15/12/2026 (01:40 — Deploy Gói Gỡ nghẽn Index & IndexNow Live):** Hoàn thiện wiring `imageAlt` SOP 04 cho toàn bộ **50/50 sản phẩm** (`data/db.json`, `server.js`, `lib/seo.js`, `product-detail.html`, `blog-detail.html`, `common.js`, `<image:caption>` trong `/sitemap.xml`), bổ sung External Links E-E-A-T cho `art-14`, `art-16`, `art-18` (`scheduled_articles.json`), tích hợp **IndexNow API** (`/c7e9a4b2d8f140639e5a1b7c3d8f204e.txt` + `publish-daily-article.js` + `.github/workflows/daily-seo-blog.yml`), build `common.min.js?v=10.0` & `pages.min.css?v=14.0`, push lên `origin/main` và xác minh live trên `nguyentufashion.online`.
- **15/12/2026 (01:33 — Hoàn tất Sprint On-Page Giai đoạn 2):** Triển khai **Internal Link 2 chiều (Topic Cluster Hub)** SSR trên `products.html` (`/danh-muc/*`), `product-detail.html` (`/san-pham/*`) và `blog-detail.html` (`/bai-viet/*`); chuẩn hóa **SOP 04 AI Vision Alt Text (`imageAlt`) cho 50/50 sản phẩm** trong `data/db.json` (đồng bộ SSR, `og:image:alt` & Image Sitemap); bổ sung **14 External Links E-E-A-T** vào 8 bài viết kiến thức chuyên sâu; build `pages.min.css?v=14.0` & `app.min.js?v=10.0`, xác minh pass 100% SSR/JSON-LD & `publish-daily-article.js --dry-run`.
- **15/12/2026 (01:28 — Hoàn tất nộp Bài 2 Kstudy):** Admin xác nhận đã nộp Bài 2 Kstudy thành công; cập nhật lại ưu tiên sang hoàn thiện 2 hạng mục còn lại của Giai đoạn 1 (dọn 81 ảnh thô ~22.2 MB, IndexNow, Bing Webmaster Tools) và triển khai Giai đoạn 2 (Internal Link 2 chiều, Image SEO Alt Text, GBP/Social Entity).
- **15/12/2026 (01:00 — Đóng gói Bài 2 Kstudy):** Thu thập live Google Trends VN (53 tuần: phát hiện Ninh Bình #1 `giày adidas samba`, Nam Định #1 `quần jean ống rộng` & #2 `shop quần áo nam`), phân tích 4 đối thủ (Coolmate, DirtyCoins, Levents, 160STORE), kiểm tra Keyword Planner, đo lại PSI live (`/` Mobile **99/100**, LCP **1.5s**; `/danh-muc/ao-thun` Mobile **97/100**, Acc **94**) và xuất trọn bộ 4 file nộp bài trong `docs/nop-bai-2/` (`.pdf`, `.docx`, `.xlsx` 90 ngày/90 bài, `.txt` ghi chú Kstudy).
- **15/12/2026 (Post-Deploy PSI):** Xác minh live commit `7fdc712` trên `nguyentufashion.online`: TTFB `/` giảm còn `297 ms` (`HIT`), `/llms.txt` `HTTP 200` (`39 ms`), `/robots.txt` AI bots, `/sitemap.xml` Image Sitemap; đo lại Google PageSpeed Insights đạt **Mobile Perf 97** (LCP 2.6s, FCP 1.1s), **Desktop Perf 100** (LCP 0.6s), **Accessibility 97**, **Best Practices 100**, **SEO 100**.
- **15/12/2026 (00:37):** Hoàn tất kết nối live GA4 (`G-LCCBWXXJ4X`) ↔ GSC (`https://www.nguyentufashion.online/`), deploy commit `22a9daa` đo đủ 8 sự kiện E-commerce/Lead (kể cả `view_cart`, `app.js`, `chat-widget.js`), bật 4 Key Events trong GA4 Admin, xác nhận Realtime nhận dữ liệu và kiểm tra GSC Indexing (0 lỗi kỹ thuật, `/` đã index, 22 trang chờ index tự nhiên).
- **15/12/2026:** Khởi tạo `docs/SEO-PROGRESS-TRACKER.md`, đóng gói plugin `nguyentufashion` (skills + rules + SOP playbook), đồng bộ dữ liệu `origin/main` và chuẩn bị push bản tối ưu lên Vercel.
- **14/12/2026:** Hoàn tất Audit toàn diện On-Page, Technical, AEO/GEO & PageSpeed (Baseline Mobile 88 / LCP 3.8s / Acc 85 / TTFB 2.3s); triển khai Edge Cache SWR, nén Hero WebP, giảm 57% `app.min.js`, sửa contrast WCAG AA, thêm `/llms.txt`, AI crawler rules, Image Sitemap, JSON-LD nâng cao, Auto TOC + `aeo-box` + `FAQPage`, GA4 Enhanced E-commerce tracking, nâng cấp `art-01`..`art-23`, và lập `docs/SEO-AUDIT-AND-CONTENT-PLAN.md`.
