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
| **Lần cập nhật gần nhất** | `2026-12-15` (Đóng gói plugin `nguyentufashion` & chuẩn bị deploy Vercel) |

---

## 2. BẢNG TIẾN ĐỘ TỔNG QUAN THEO 5 GIAI ĐOẠN

| Giai đoạn | Trọng tâm | Hoàn thành | Trạng thái |
|---|---|---|---|
| **Giai đoạn 1 (Tuần 1)** | Go-live Kỹ thuật, PageSpeed CWV, GSC – GA4 – Bing IndexNow | **5 / 9** | 🟡 Đang deploy lên Vercel |
| **Giai đoạn 2 (Tuần 2–4)** | Topic Cluster 2 chiều, AI Vision Alt Text, Local SEO & Social Entity Stacking | **1 / 7** | 🟡 Đang triển khai |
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
- [ ] **[AI]** Chạy kiểm tra lại **Google PageSpeed Insights (Mobile & Desktop)** và **Rich Results Test** sau deploy trên 4 mẫu URL (`/`, `/danh-muc/ao-thun`, `/san-pham/...`, `/bai-viet/...`) — mục tiêu: **Mobile ≥ 93, LCP < 2.5s, CLS < 0.1, Accessibility ≥ 95, SEO 100**.

#### 1.2. Kết nối Hệ sinh thái Đo lường (GSC – GA4 – Bing IndexNow)
- [x] **[AI]** Xác minh GSC 2 lớp (`/google240b3b74e7d5f526.html` + `<meta name="google-site-verification">`) và cài sẵn 7 sự kiện GA4 E-commerce (`view_item`, `add_to_cart`, `remove_from_cart`, `begin_checkout`, `purchase`, `search`, `generate_lead`), tắt tracking trên `/admin`.
- [ ] **[Admin]** Tạo Property GA4 + Web Stream → dán mã `G-XXXXXXXXXX` vào `/admin` (hoặc Vercel Env `GA4_MEASUREMENT_ID`) → kiểm tra sự kiện lên dữ liệu trong **GA4 DebugView** và bật **Key Events** cho `purchase`, `generate_lead`.
- [ ] **[Admin]** Vào **Google Search Console** → gửi lại `sitemap.xml` (đã tích hợp `<image:image>`) → bấm *Request Indexing* cho `/`, 9 danh mục và `art-01` → `art-05`.
- [ ] **[Admin]** Kết nối **Bing Webmaster Tools** (Import từ GSC hoặc dán `msvalidate.01` trong `/admin`) và gửi `sitemap.xml`.
- [ ] **[AI]** Tích hợp giao thức **IndexNow API** vào `scripts/publish-daily-article.js` để mỗi 09:00 sáng khi tự động đăng bài mới sẽ ping tức thì tới Bing & Copilot.

### GIAI ĐOẠN 2 (TUẦN 2–4): CHUẨN HÓA ON-PAGE, TOPIC CLUSTER & LOCAL ENTITY
- [x] **[AI]** Nâng cấp `art-01` → `art-05` + enrich `art-06` → `art-23` với Auto TOC, `aeo-box`, `table`/`ordered-list` và `FAQPage` JSON-LD + Accordion (12 bài `art-01`–`art-12` đã xuất bản, 11 bài `art-13`–`art-23` đang chờ auto-publish lúc 09:00 sáng).
- [ ] **[AI]** Nâng cấp **Internal Link 2 chiều (Topic Cluster Hub):** tự động hiển thị khối *"Bài viết phối đồ & chọn size liên quan"* trên trang danh mục (`products.html`) & chi tiết sản phẩm (`product-detail.html`), và *"Bài viết cùng chuyên mục"* ở cuối `blog-detail.html`.
- [ ] **[AI]** Kiểm toán **Image SEO & AI Vision (SOP 04)** cho 50 sản phẩm trong `data/db.json` (chuẩn hóa `alt` giàu ngữ cảnh thay vì chỉ lặp lại tiêu đề).
- [ ] **[AI]** Bổ sung **External Links uy tín** (nguồn kỹ thuật vải GSM, da lộn, denim, Blokecore) vào các bài viết kiến thức chuyên sâu để tăng E-E-A-T.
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
| **TTFB Trang chủ (`/`)** | `2,300 ms` (`MISS`) | *Chờ đo sau deploy* | `< 250 ms` (`HIT` / `STALE`) | `< 200 ms` |
| **PSI Performance (Mobile / Desktop)** | `88` / `99` | *Chờ đo sau deploy* | `≥ 93` / `≥ 99` | `≥ 95` / `100` |
| **Mobile LCP / CLS / TBT** | `3.8s` / `0.004` / `0ms` | *Chờ đo sau deploy* | `< 2.5s` / `< 0.1` / `0ms` | `< 2.0s` / `< 0.05` / `0ms` |
| **PSI Accessibility / BP / SEO** | `85` / `100` / `100` | *Chờ đo sau deploy* | `≥ 95` / `100` / `100` | `100` / `100` / `100` |
| **URLs Indexed (GSC)** | Chưa gửi lại Sitemap mới | *Chờ submit GSC* | `> 85%` Sitemap | `> 98%` Sitemap |
| **Top 0 Featured Snippets** | `0` | `0` | `3 – 5 Snippets` | `15 – 30 Snippets` |
| **GA4 E-commerce Events** | Chưa gắn `G-...` | Chờ nhập ID trong `/admin` | Đủ 7 sự kiện hoạt động | Tối ưu Conversion Rate |
| **AI Citation (GEO)** | Chưa đo | Chưa đo | Xuất hiện `≥ 5` truy vấn | Trích dẫn nguồn `20–30+` truy vấn |

---

## 5. KHUYẾN NGHỊ CÁC BƯỚC TIẾP THEO (ƯU TIÊN CAO NHẤT)

1. **Bước 1 (Admin — 5 phút, làm ngay sau khi deploy xong):**
   - Tạo Web Stream trong **Google Analytics 4**, lấy mã `G-XXXXXXXXXX` và dán vào `/admin` → *Lưu Cấu Hình SEO & Tracking*.
   - Vào **Google Search Console** → gửi `sitemap.xml` và bấm *Request Indexing* cho `/`, `/products`, `/danh-muc/ao-thun`, `/danh-muc/ao-khoac`.
2. **Bước 2 (AI — Ngay sau khi deploy xong):**
   - Chạy kiểm tra lại **Google PageSpeed Insights** trên `https://www.nguyentufashion.online/` để đối chiếu điểm Mobile, LCP, TTFB, Accessibility thực tế so với baseline `88 / 3.8s / 2300ms / 85`.
3. **Bước 3 (AI — Sprint Kỹ thuật & Content tiếp theo):**
   - Dọn 81 file `.png/.jpg` gốc dư thừa trong `public/assets/images/` (~22.2 MB) + tích hợp **Bing IndexNow** vào `scripts/publish-daily-article.js` + gắn **Internal Link 2 chiều** từ trang sản phẩm/danh mục sang bài hướng dẫn + viết **Bài Pillar #1**.

---

## 6. NHẬT KÝ THAY ĐỔI (CHANGELOG)

- **15/12/2026:** Khởi tạo `docs/SEO-PROGRESS-TRACKER.md`, đóng gói plugin `nguyentufashion` (skills + rules + SOP playbook), đồng bộ dữ liệu `origin/main` và chuẩn bị push bản tối ưu lên Vercel.
- **14/12/2026:** Hoàn tất Audit toàn diện On-Page, Technical, AEO/GEO & PageSpeed (Baseline Mobile 88 / LCP 3.8s / Acc 85 / TTFB 2.3s); triển khai Edge Cache SWR, nén Hero WebP, giảm 57% `app.min.js`, sửa contrast WCAG AA, thêm `/llms.txt`, AI crawler rules, Image Sitemap, JSON-LD nâng cao, Auto TOC + `aeo-box` + `FAQPage`, GA4 Enhanced E-commerce tracking, nâng cấp `art-01`..`art-23`, và lập `docs/SEO-AUDIT-AND-CONTENT-PLAN.md`.
