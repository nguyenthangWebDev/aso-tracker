# AppRank — Tài liệu dự án

Tài liệu này mô tả toàn bộ dự án để người lập trình (hoặc AI coding agent) đọc là hiểu và làm tiếp.
Đọc hết file này trước khi viết code. Khi thay đổi quyết định kiến trúc, cập nhật lại file này.
Hướng dẫn cài đặt / deploy cho người vận hành: `README.md`.

---

## 1. Sản phẩm là gì

Web app SaaS giúp lập trình viên app (indie dev, studio nhỏ) **theo dõi thứ hạng từ khóa** của app mình
và đối thủ trên **App Store** và **Google Play**. Lấy cảm hứng từ Polaris (polarisaso.com) nhưng là
**web app** (không làm app Mac), không copy nội dung, thương hiệu hay thiết kế của họ.

**Khách hàng:** indie dev / studio nhỏ, chủ yếu thị trường quốc tế. Giao diện tiếng Anh.

**Mô hình thu tiền:** subscription theo tháng/năm, gói tính theo **số từ khóa theo dõi**.

| Gói | Từ khóa tối đa | App chính tối đa | Đối thủ / app | Giá (dự kiến) |
|---|---|---|---|---|
| free | 10 | 1 | 2 | $0 |
| pro | 200 | 10 | 5 | ~$9/tháng |

Gói `vip` (migration `0013`, cấp tay bằng `profiles.plan = 'vip'`, không bán, ẩn khỏi trang giá): 1000 từ khóa / 100 app / 5 đối thủ; tài khoản toolsdev4@gmail.com đang dùng gói này. Webhook Lemon Squeezy sẽ ghi đè về pro/free nếu tài khoản đó có subscription.

Giới hạn đặt tập trung trong 1 file config (`packages/shared/src/plans.ts`), không hard-code rải rác.

**Hiện đang mở BETA miễn phí** (`BETA = true` trong `plans.ts`): mọi người ở gói `free` với hạn mức beta
**50 từ khóa / 15 app / 5 đối thủ mỗi app** (nâng từ 3 lên 15 ngày 15/12/2026); ẩn link Billing, nút Upgrade (`canUpgrade(plan)`), bảng giá thay bằng thẻ
"Free during the public beta". Bật thu tiền lại: đặt `BETA = false` (gói free quay về 10/1/2).
Đăng nhập Google: nút hiện khi build có `NEXT_PUBLIC_AUTH_GOOGLE=1` (trong `deploy.yml`) — chỉ bật sau khi đã bật
provider Google trong Supabase. Email mặc định của Supabase chỉ ~2 email/giờ → cần Google login hoặc Resend + domain.

---

## 2. Phạm vi MVP (chỉ làm 4 thứ)

1. **Thêm app:** dán link App Store / Google Play (hoặc id), hệ thống tự lấy tên, icon, developer.
2. **Theo dõi từ khóa:** nhập từ khóa + quốc gia; mỗi ngày kiểm tra thứ hạng 1 lần; vẽ biểu đồ 30/90 ngày.
3. **Theo dõi đối thủ:** gắn 2–5 app đối thủ vào app chính; so thứ hạng trên cùng bộ từ khóa.
4. **Cảnh báo email:** gửi email khi thứ hạng app chính thay đổi mạnh (mặc định ≥ 5 bậc, hoặc vào/ra top 10).

**Chưa làm trong MVP:** gợi ý từ khóa bằng AI, độ phổ biến từ khóa (Apple Search Ads API), trả lời review,
quản lý quảng cáo, team/nhiều thành viên, app mobile.

---

## 3. Tech stack (đã chốt — ưu tiên gói miễn phí)

| Lớp | Công nghệ | Ghi chú |
|---|---|---|
| Ngôn ngữ | TypeScript 5.9 | Dùng chung cho web và worker (không dùng TS 7 — chưa chắc tương thích Next 15) |
| Web (frontend + backend) | Next.js 15.5 (App Router, Server Actions) | |
| Giao diện | Tailwind CSS v4 | Dark theme slate-navy; token màu trong `@theme` (`globals.css`), class dùng chung bằng `@utility` |
| Font / icon | Plus Jakarta Sans (`@fontsource-variable`, tự host) · Lucide (`components/icons.tsx`) | Theo skill ui-ux-pro-max; không dùng emoji/ký tự làm icon |
| Biểu đồ | Recharts 3 | Client component `rank-chart.tsx` |
| Hosting web | Cloudflare Workers qua `@opennextjs/cloudflare` | **Không dùng Vercel Hobby** (cấm dùng thương mại) |
| Database | Supabase Postgres (region **Singapore**) | |
| Đăng nhập | Supabase Auth (magic link email; Google OAuth sau) | Dùng `@supabase/ssr` |
| Truy cập DB | `@supabase/supabase-js` + RLS | Kiểu DB viết tay: `packages/shared/src/database.types.ts` |
| Job hằng ngày | GitHub Actions cron chạy worker Node.js (`tsx`) | **Không chạy trên Cloudflare Workers free** (giới hạn 10ms CPU, 50 subrequest) |
| Dữ liệu App Store | iTunes Search API (free, không cần key) | ~20 request/phút/IP |
| Dữ liệu Google Play | `google-play-scraper` (npm, ESM) | Scrape, không có API chính thức |
| Email | Resend (REST API) | Dùng luôn làm SMTP cho Supabase Auth |
| Thanh toán | Lemon Squeezy (merchant of record, lo thuế) | Polar là phương án thay thế |
| Test | Vitest | `npm test` ở root chạy mọi workspace |
| Theo dõi lỗi | Sentry (gói free) | Sau MVP |
| Thống kê truy cập | Cloudflare Web Analytics | |
| Tên miền | Cloudflare Registrar (.com ~ $10.46/năm) | |

---

## 4. Kiến trúc

```
Người dùng ──► Next.js (Cloudflare Workers) ──► Supabase (Postgres + Auth, RLS)
                                                    ▲
GitHub Actions (cron 1 lần/ngày, 01:00 UTC)         │ service role key
   └─ worker/ (Node.js)                             │
        ├─ iTunes Search API ───────────────────────┤ ghi bảng rankings
        ├─ google-play-scraper ─────────────────────┘
        └─ Resend: email cảnh báo

Lemon Squeezy ──webhook (HMAC)──► /api/webhooks/lemonsqueezy ──► cập nhật profiles.plan
```

**Nguyên tắc:**
- Web **không bao giờ** gọi store để tra thứ hạng. Chỉ worker làm việc đó. Web chỉ đọc bảng `rankings`.
- Ngoại lệ: khi user thêm app/đối thủ, web gọi store **1 lần** để lấy metadata và kiểm tra app có tồn tại:
  - iOS: iTunes **lookup** → tên, icon, developer.
  - Android: tải trang Play (`fetch`), đọc `og:title` / `og:image`; 404 → báo "không tìm thấy". Developer để worker điền
    (`google-play-scraper` không chạy trên Workers).
  - Nếu store lỗi/timeout → vẫn lưu app với `name = null`, worker điền ở lần chạy kế tiếp.
- Công cụ miễn phí `/keyword-rank-checker` (09/12/2026): **trình duyệt của khách** gọi thẳng iTunes search (CORS `*`),
  server không gọi store — xem mục 12j.
- Worker dùng **service role key** (bỏ qua RLS). Web dùng **anon key + session user** (bị RLS giới hạn).
  Ngoại lệ duy nhất ở web: route webhook dùng service role (`lib/supabase/admin.ts`).

---

## 5. Cấu trúc thư mục

```
aso-tracker/
├── CLAUDE.md                     # file này
├── README.md                     # hướng dẫn cài đặt & deploy (tiếng Việt)
├── package.json                  # npm workspaces
├── tsconfig.base.json
├── supabase/migrations/0001_init.sql   # schema + RLS + trigger + hàm rank_summary
├── packages/shared/              # @aso/shared — import trực tiếp file .ts (không build)
│   ├── src/
│   │   ├── plans.ts              # giới hạn gói
│   │   ├── store-url.ts          # parse link App Store / Google Play, tạo link store
│   │   ├── countries.ts          # 48 quốc gia hỗ trợ + cờ emoji
│   │   ├── keywords.ts           # chuẩn hóa từ khóa, parse textarea
│   │   ├── dates.ts              # ngày UTC
│   │   ├── pagination.ts         # fetchAllPages (PostgREST trả tối đa 1000 dòng/lần), chunk
│   │   └── database.types.ts     # kiểu bảng cho supabase-js
│   └── test/
├── worker/                       # @aso/worker
│   ├── src/
│   │   ├── index.ts              # entry: chạy toàn bộ job
│   │   ├── tracking.ts           # HÀM THUẦN: áp giới hạn gói, gom nhóm, tính rank
│   │   ├── alerts.ts             # HÀM THUẦN detectChange/buildAlertEmail + gửi Resend
│   │   ├── ios.ts                # search + lookup iTunes
│   │   ├── android.ts            # search + app() google-play-scraper
│   │   ├── rate-limit.ts         # RateLimiter, withRetry (10s→30s→60s)
│   │   ├── supabase.ts           # client service role
│   │   ├── env.ts                # đọc worker/.env khi chạy local
│   │   └── check.ts              # CLI so tay thứ hạng 1 từ khóa
│   └── test/ (+ fixtures JSON)
├── apps/web/                     # @aso/web — Next.js
│   ├── wrangler.jsonc, open-next.config.ts, next.config.ts
│   ├── test/lemonsqueezy.test.ts
│   └── src/
│       ├── middleware.ts         # refresh session, chặn route cần đăng nhập (phải nằm trong src/)
│       ├── lib/                  # supabase/{server,admin,middleware}.ts, auth.ts, lemonsqueezy.ts,
│       │                         # store-lookup.ts, format.ts, redirect.ts, action-state.ts, site.ts, env.ts
│       ├── components/           # forms (ActionForm/SubmitButton/ConfirmButton), rank-chart, app-header, ...
│       └── app/
│           ├── page.tsx          # landing + bảng giá
│           ├── login/            # form magic link + server actions (sendMagicLink, signOut)
│           ├── auth/callback/route.ts
│           ├── dashboard/        # danh sách app, thêm app, thanh dùng gói, bật/tắt email
│           ├── apps/[id]/        # từ khóa, đối thủ, bảng rank, biểu đồ
│           ├── billing/page.tsx
│           ├── privacy/, terms/  # bản mẫu — cần luật sư xem
│           └── api/webhooks/lemonsqueezy/route.ts
└── .github/workflows/
    ├── rank-check.yml            # cron 01:00 UTC + workflow_dispatch (input force)
    └── ci.yml                    # typecheck + test + build khi push/PR
```

---

## 6. Database (xem `supabase/migrations/0001_init.sql`)

| Bảng | Mục đích | Cột chính |
|---|---|---|
| `profiles` | Gói cước của user, tạo tự động bằng trigger khi đăng ký | `id`, `email`, `plan` (`free`/`pro`), `alerts_enabled`, `ls_customer_id`, `ls_subscription_id`, `ls_subscription_status`, `ls_customer_portal_url`, `plan_renews_at`, `plan_ends_at` |
| `apps` | App chính và app đối thủ | `platform` (`ios`/`android`), `store_id`, `country` (storefront để lookup metadata), `name`, `icon_url`, `developer`, `parent_app_id` (null = app chính) |
| `keywords` | Từ khóa gắn với **app chính** | `app_id`, `term`, `country` (2 chữ thường, vd `us`, `vn`) |
| `rankings` | 1 dòng / từ khóa / app / ngày | `keyword_id`, `app_id`, `rank` (null = ngoài top), `checked_on` |

**Hàm** `rank_summary(p_app_id)` (security invoker → RLS vẫn áp dụng): hạng mới nhất + hạng lần trước cho mọi
(từ khóa, app) của 1 app chính và đối thủ. Trang `/apps/[id]` dùng hàm này để vẽ bảng.

**Quy ước `store_id`:**
- iOS: chỉ phần số, vd link `https://apps.apple.com/us/app/whatsapp/id310633997` → `310633997`.
- Android: package name, vd `https://play.google.com/store/apps/details?id=com.whatsapp` → `com.whatsapp`.

**Giới hạn gói ở database** (migration `0004_plan_limits.sql`): trigger `enforce_plan_limits` trước INSERT vào
`apps`/`keywords` đếm theo `public.plan_limits(plan)` (khóa dòng profile để tuần tự hóa) và báo `plan_limit:<loại>`;
server action đổi lỗi này thành câu dễ hiểu (`planLimitMessage`). Service role (worker/webhook) được bỏ qua.
**Phải giữ khớp với `plans.ts`.**

**RLS:** user chỉ thấy dữ liệu có `user_id = auth.uid()`. `rankings` chỉ đọc từ phía user; ghi bằng service role.
`profiles`: user chỉ được sửa cột `alerts_enabled` (column-level grant); `plan` chỉ webhook (service role) sửa.
`apps`: user chỉ được update cột `country`. `keywords`: không update (xóa rồi thêm lại).

**Trigger toàn vẹn:** đối thủ phải gắn vào app chính cùng user, cùng platform; từ khóa chỉ gắn vào app chính cùng user;
tạo `profiles` khi có user mới; đồng bộ email khi user đổi email.

**Từ khóa:** chuẩn hóa trước khi lưu: `trim()`, gộp khoảng trắng, `toLowerCase()` (DB có CHECK đảm bảo).

Đã test migration trên Postgres 16 với bản giả lập schema `auth` (RLS, trigger, cascade đều đúng).
Khi sửa schema: thêm file migration mới (`0002_...sql`) và cập nhật `database.types.ts`.

---

## 7. Worker tra thứ hạng — thuật toán

Chạy 1 lần/ngày bằng GitHub Actions. Các bước (`worker/src/index.ts`):

1. **Tải dữ liệu**: profiles, apps, keywords (phân trang 1000 dòng).
2. **Áp giới hạn gói** (`applyPlanLimits`): mỗi user chỉ tra N app chính / đối thủ / từ khóa **cũ nhất** theo gói.
   Đây cũng là lớp chặn cuối nếu ai đó lách giới hạn ở web.
3. **Gom nhóm** theo `(platform, term, country)` → mỗi nhóm chỉ **gọi store 1 lần** dù nhiều user/app
   cùng theo dõi. Đây là chỗ tiết kiệm request quan trọng nhất.
4. **Bỏ qua nhóm đã xong hôm nay** (mọi cặp keyword/app đã có dòng `checked_on = hôm nay`) — chạy lại không tốn request.
   `FORCE=1` để tra lại hết.
5. Mỗi hàng đợi (iOS, Android) chạy **song song**: trước tiên điền metadata cho app có `name` hoặc `developer` null,
   rồi tra từng nhóm tuần tự. `rank = vị trí (1-based)` hoặc `null` nếu không có trong top 200 (iOS) / 250 (Android).
6. **Upsert** vào `rankings` theo lô 500 dòng, `onConflict: keyword_id,app_id,checked_on`.
   Nhóm bị lỗi store → **không ghi dòng nào** (tránh cảnh báo "rớt hạng" giả).
7. **Cảnh báo** (`alerts.ts`): với app chính, so với lần đo gần nhất trước hôm nay (trong 30 ngày). Gửi nếu
   `|thay đổi| >= 5`, vào/ra top 10, hoặc null ↔ có hạng. Lần đo đầu tiên không cảnh báo.
   Gom tất cả thay đổi của 1 user vào **1 email duy nhất**. Bỏ qua user tắt `alerts_enabled`,
   bỏ qua cặp đã đo trước đó trong ngày (không gửi trùng khi chạy lại). Thiếu `RESEND_API_KEY` → bỏ qua.
8. Ghi log tóm tắt (và bảng vào GitHub Step Summary): số nhóm, số request, số lỗi, số email, thời gian chạy.
9. Ngân sách thời gian `MAX_RUNTIME_MINUTES` (mặc định 330): hết giờ thì dừng nhận nhóm mới, ghi log số nhóm còn lại.

**Gọi store:**

```
iOS search : GET https://itunes.apple.com/search?term={term}&country={cc}&entity=software&limit=200
             → results[].trackId (so sánh String(trackId) với store_id)
iOS lookup : GET https://itunes.apple.com/lookup?id={id}&country={cc}
             → results[0].trackName, artworkUrl512/100, artistName  (không thấy → thử lại country=us)
Android    : gplay.search({ term, num: 250, country: cc, lang: 'en' }) → [].appId
             gplay.app({ appId, country: cc, lang: 'en' })           → title, icon, developer
```

**Giới hạn tốc độ (bắt buộc):**
- iOS: tối thiểu **3,5 giây** giữa 2 request (`IOS_INTERVAL_MS`).
- Android: tối thiểu **2 giây** giữa 2 request (`ANDROID_INTERVAL_MS`).
- Lỗi 403/408/429/5xx/timeout/mạng: thử lại tối đa 3 lần, backoff 10s → 30s → 60s. Hết lượt thì bỏ nhóm đó,
  ghi log, **không làm sập cả job**. Lỗi DB (message bắt đầu bằng `DB `) → job thất bại (GitHub báo đỏ).

**Lưu ý độ chính xác:** thứ tự của iTunes Search API có thể lệch so với kết quả người dùng thấy trong app
App Store. UI ghi rõ "Rank from iTunes Search data". Dùng `npm run check -w @aso/worker -- ios "<term>" us <id>`
để so tay.

**Năng lực ước tính:** ~17 req/phút iOS → ~5.600 nhóm iOS / lần chạy 5,5 giờ. Đủ cho vài trăm khách.
Vượt mức → chuyển worker lên VPS (code chạy được ngay bằng `npm run worker`).

---

## 7b. Top charts (trang chủ, công khai)

- Bảng `top_charts` (migration `0002_top_charts.sql`): 1 dòng / (platform, country, category, chart, ngày),
  cột `items` jsonb = top 100 `{id, name, developer, icon}` theo thứ tự. Ai cũng đọc được (RLS select `true`); chỉ service role ghi.
- Cấu hình chung `packages/shared/src/charts.ts`: 8 quốc gia (`CHART_COUNTRIES`), 12 danh mục (`CHART_CATEGORIES`,
  map genre iOS ↔ category Android), 3 loại (free/paid/grossing), giữ `CHART_RETENTION_DAYS = 3` ngày (đủ cho ▲▼).
- Job riêng `worker/src/charts-job.ts` (`npm run charts -w @aso/worker`), workflow `top-charts.yml` 02:30 UTC.
  iOS: RSS `https://itunes.apple.com/{cc}/rss/top{free|paid|grossing}applications/limit=100[/genre=ID]/json`;
  Android: `gplay.list({ collection, category, country, num: 100 })`. Cùng rate limit / retry như rank check.
  576 bảng/ngày (~11 KB mỗi bảng → ~20 MB với 3 ngày). Chạy ~20 phút/ngày → để ý quota phút GitHub Actions nếu repo private.
- Web: `components/top-charts.tsx` đọc bằng anon client (`lib/supabase/public.ts`), lọc qua URL
  `/?store=&country=&cat=&chart=&all=1#top-charts`; mặc định top 20, "Show all" ra 100; ▲▼/NEW so với ngày trước;
  nút **Track** → `/dashboard?add=<link store>` (điền sẵn form Add app, qua đăng nhập nếu cần).

## 7c. App ideas (trang `/ideas`, công khai)

- Mục đích: gợi ý ý tưởng app có tiềm năng cho người làm sản phẩm, dựa trên dữ liệu store thật (kéo indie dev vào site).
- Danh sách ngách + câu mô tả ý tưởng: `IDEA_SEEDS` trong `packages/shared/src/ideas.ts` (~50 ngách, 7 nhóm). Thêm ngách = thêm 1 dòng.
- Điểm cơ hội 0–100 (`scoreNiche`, hàm thuần có test) từ top 5 kết quả tìm kiếm của từ khóa ngách (US):
  nhu cầu 35 (trung vị số rating, log, 50K = tối đa) · app mới 25 (ra mắt ≤ 18 tháng) · khoảng trống chất lượng 20
  (sao TB dưới 4.7) · bị bỏ rơi 20 (≥ 12 tháng không cập nhật); trung vị < 300 rating → tối đa 30. Kèm câu lý do tự sinh.
- Bảng `app_ideas` (migration `0003_app_ideas.sql`, đọc công khai), 1 dòng / (platform, country, keyword), chỉ giữ bản mới nhất.
- Job `worker/src/ideas-job.ts` (`npm run ideas -w @aso/worker`), workflow `app-ideas.yml` thứ Hai hằng tuần.
  iOS: 1 request iTunes search/ngách (có sẵn rating, ngày ra mắt/cập nhật). Android: search + `app()` cho top 5 (6 request/ngách).

## 7d. Trang SEO lập trình (programmatic pages)

| URL | Nội dung |
|---|---|
| `/top-charts` | Hub: 8 quốc gia × 2 store, top 10 Free US mỗi store |
| `/top-charts/<app-store|google-play>/<country>` | 12 danh mục, top 3 mỗi danh mục, link Free/Paid/Grossing |
| `/top-charts/<store>/<country>/<category>/<top-free|top-paid|top-grossing>` | Đủ 100 hạng, ▲▼/NEW, "Biggest climbers today", link chéo, ItemList JSON-LD |
| `/ideas/<store>/<idea-slug>` | Điểm + 4 thành phần (`scoreParts`), lý do, bảng 5 đối thủ, store kia, ý tưởng liên quan, Article JSON-LD |

- Slug: `packages/shared/src/slugs.ts` (`chartPath`, `ideaPath`, `countrySlug`… có test). Quốc gia dùng tên (`japan`, `south-korea`).
- Mỗi trang có `generateMetadata` (title/description/canonical/OG riêng), `Breadcrumbs` (BreadcrumbList JSON-LD), slug sai → 404.
- `app/sitemap.ts` động: hub + 16 hub quốc gia + mọi bảng có dữ liệu ngày mới nhất + 102 ý tưởng (~670 URL).
- Trang chủ giữ bảng top chart rút gọn (20 dòng) với nút "See the full top 100" sang trang riêng; `/ideas` chỉ còn thẻ gọn + link phân tích.

## 8. Web app — màn hình & hành vi

| Route | Cần đăng nhập | Nội dung |
|---|---|---|
| `/` | Không | Landing: header dính, hero + bảng mẫu (ghi rõ "sample data"), **Top charts** (mục 7b), tính năng, bảng giá từ `PLANS`; đã đăng nhập thì nút thành "Open dashboard" |
| `/login` | Không | Email + checkbox đồng ý Terms/Privacy (bắt buộc) → `signInWithOtp` với `emailRedirectTo: <site>/auth/callback?next=...` |
| `/auth/callback` | Không | `?code=` → `exchangeCodeForSession`; `?token_hash=&type=` → `verifyOtp`; rồi redirect `next` (chỉ đường dẫn nội bộ) |
| `/dashboard` | Có | Danh sách app chính; form "Add app"; thanh dùng gói keywords/apps; bật/tắt email cảnh báo |
| `/apps/[id]` | Có | Từ khóa sắp theo hạng tốt nhất của app chính (chưa có hạng / chưa tra ở cuối); biểu đồ (từ khóa chọn qua `?k=`, khoảng `?r=30|90`), bảng từ khóa (rank, ▲▼, rank đối thủ, xóa), form thêm từ khóa (mỗi dòng 1 từ) + country, danh sách/ thêm/ xóa đối thủ, xóa app |
| `/billing` | Có | Gói hiện tại, ngày gia hạn/hết hạn, nút nâng cấp → checkout Lemon Squeezy kèm `checkout[custom][user_id]` và `checkout[email]`; Pro → link customer portal |
| `/privacy`, `/terms` | Không | Bản mẫu |
| `/api/webhooks/lemonsqueezy` | Không (xác thực HMAC) | Xem mục 10 |

**Kiểm tra giới hạn gói** làm ở **server action** (không tin client): trước khi thêm app/đối thủ/từ khóa,
đếm số hiện có và so với `PLANS[profile.plan]`. Vượt → trả lỗi kèm link "Upgrade to Pro".
Worker cũng áp giới hạn (mục 7) nên lách web cũng không được tra thêm.

**Từ khóa mới thêm** chưa có hạng cho tới lần chạy worker kế tiếp → hiển thị "Pending".

**Biểu đồ:** trục Y đảo ngược (hạng 1 ở trên), mỗi app 1 màu cố định theo thứ tự (app chính trước, đối thủ theo ngày thêm) —
bảng màu đã kiểm tra an toàn cho người mù màu trên nền tối (`lib/format.ts` `SERIES_COLORS`; tối đa 6 đường).
Ngày không có trong top → đứt đoạn. Có legend + tooltip. Ngày có hạng nhưng hai ngày bên cạnh không có → vẽ chấm (đường không vẽ được điểm lẻ).

---

## 9. Quyết định kỹ thuật đã chốt (và lý do)

- **Bỏ Drizzle cho MVP**, dùng supabase-js + RLS: ít thành phần hơn, RLS lo phân quyền, schema quản lý
  bằng file SQL migration. Có thể thêm Drizzle sau nếu query phức tạp.
- **Next.js 15** (không phải 16) để chắc chắn tương thích `@opennextjs/cloudflare` (yêu cầu `next >= 15.5.29`).
- **Middleware** đặt ở `apps/web/src/middleware.ts` (dự án dùng thư mục `src/`), dùng `@supabase/ssr` `createServerClient`
  để refresh session; chặn `/dashboard`, `/apps`, `/billing`; bỏ qua `/api/webhooks`.
- **Xác thực webhook bằng Web Crypto** (`crypto.subtle`) chứ không dùng `node:crypto`, để chạy chắc trên Workers.
- **Biến `NEXT_PUBLIC_*` được nhúng lúc build** → phải có trong môi trường build (Cloudflare build hoặc
  máy local khi `npm run deploy`). Secret (service role, webhook secret) đặt bằng `wrangler secret put`.
- **`@aso/shared` không build**: export thẳng file `.ts`; Next dùng `transpilePackages`, worker chạy bằng `tsx`.
- **Kiểu DB viết tay** thay vì `supabase gen types` (chưa có project thật lúc viết). Dùng `type` (không phải `interface`)
  cho Row vì supabase-js yêu cầu `Record<string, unknown>`.
- **Form**: server action + `useActionState` (`components/forms.tsx`), không cần API route riêng.
- **Chạy Node trong môi trường có proxy** (vd phiên Claude Code cloud): `fetch` của Node không đọc `HTTPS_PROXY`,
  cần `NODE_USE_ENV_PROXY=1` (Node ≥ 22.21) cho worker / `next dev`. Máy bình thường và GitHub Actions không cần.
- **Dùng API key mới của Supabase**: publishable `sb_publishable_…` (đặt vào `NEXT_PUBLIC_SUPABASE_ANON_KEY`) và
  secret `sb_secret_…` (đặt vào `SUPABASE_SERVICE_ROLE_KEY`); tên biến giữ nguyên. Key legacy JWT bị bỏ đầu 2027.
  Đã kiểm chứng worker + web (đăng nhập, đọc qua RLS) chạy với key mới.
- **Supabase Free tự tạm dừng project sau ~1 tuần không hoạt động**; job hằng ngày giữ project hoạt động.
- **Đã kiểm chứng:** `next build` và `opennextjs-cloudflare build` chạy được; chạy thử bằng `wrangler dev`
  (landing, login, redirect route bảo vệ, webhook 401/200).

---

## 10. Webhook Lemon Squeezy

Logic thuần nằm ở `apps/web/src/lib/lemonsqueezy.ts` (có test), route chỉ làm I/O.

- Header `X-Signature` = HMAC-SHA256 (hex) của **raw body** với `LEMONSQUEEZY_WEBHOOK_SECRET`.
  Đọc body bằng `await req.text()` trước khi parse JSON. So sánh chữ ký bằng hàm so sánh thời gian cố định.
- Lấy `user_id` từ `meta.custom_data.user_id`, sự kiện từ `meta.event_name`.
  Không có `user_id` → cập nhật theo `ls_subscription_id` đã lưu.
- Xử lý các sự kiện: `subscription_created`, `subscription_updated`, `subscription_resumed`,
  `subscription_cancelled`, `subscription_expired`. Sự kiện khác → 200 `ignored`.
- Quy tắc: `active` | `on_trial` | `past_due` → `pro`; `cancelled` → `pro` nếu `ends_at` còn ở tương lai, ngược lại `free`;
  `expired` | `unpaid` | `paused` | khác → `free`.
- Lưu `ls_customer_id`, `ls_subscription_id`, `ls_subscription_status`, `ls_customer_portal_url`,
  `plan_renews_at = attributes.renews_at`, `plan_ends_at = attributes.ends_at`.
- Cập nhật bằng Supabase service role client. Trả 200 khi đã xử lý (kể cả sự kiện bỏ qua); lỗi DB → 500 để LS gửi lại;
  sai chữ ký → 401.
- Khi hạ về free mà đang vượt giới hạn: **không xóa dữ liệu**; worker chỉ tra N mục cũ nhất theo giới hạn gói.

---

## 11. Biến môi trường

| Biến | Dùng ở | Bí mật? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | web, worker | Không |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | web | Không |
| `NEXT_PUBLIC_SITE_URL` | web (redirect magic link), worker (link trong email) | Không |
| `NEXT_PUBLIC_LS_CHECKOUT_URL` | web (link checkout gói pro) | Không |
| `SUPABASE_SERVICE_ROLE_KEY` | worker, webhook | **Có** |
| `LEMONSQUEEZY_WEBHOOK_SECRET` | webhook | **Có** |
| `RESEND_API_KEY` | worker | **Có** |
| `ALERT_FROM_EMAIL` | worker (vd `ASO Tracker <alerts@yourdomain.com>`) | Không |

Worker thêm (tùy chọn): `IOS_INTERVAL_MS`, `ANDROID_INTERVAL_MS`, `MAX_RUNTIME_MINUTES`, `FORCE`.

File mẫu: `apps/web/.env.example`, `apps/web/.dev.vars.example`, `worker/.env.example`. **Không commit `.env`** (đã gitignore).

---

## 12. Pháp lý Việt Nam (đã tìm hiểu — cần luật sư xác nhận trước khi bán)

- Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 + Nghị định 356/2025 (hiệu lực 01/01/2026): lưu dữ liệu cá nhân
  trên máy chủ nước ngoài = **chuyển dữ liệu ra nước ngoài** → có thể phải nộp hồ sơ đánh giá tác động
  (Mẫu số 09) cho Bộ Công an trong vòng 60 ngày. Doanh nghiệp siêu nhỏ / hộ kinh doanh có miễn trừ một phần.
- Luật An ninh mạng 116/2025/QH15 (hiệu lực 01/7/2026): nghĩa vụ lưu dữ liệu người dùng theo thời hạn luật định.
- Luật An ninh dữ liệu: đang là dự thảo (2026), cần theo dõi.

**Hệ quả cho code (đã áp dụng):**
- **Thu tối thiểu dữ liệu cá nhân:** chỉ email (bảng `profiles` + `auth.users`) + IP log mặc định của nhà cung cấp.
  Không thu tên, số điện thoại, địa chỉ.
- Thông tin thẻ do Lemon Squeezy giữ, **không bao giờ** lưu trong DB của mình.
- Có trang Privacy Policy + Terms (bản mẫu), checkbox đồng ý bắt buộc khi đăng nhập/đăng ký.
- Supabase đặt region Singapore.
- Dữ liệu cá nhân chỉ nằm ở `profiles` (các bảng khác chỉ có `user_id`) → dễ tách sang máy chủ ở Việt Nam sau này.

---

## 12b. Quy tắc giao diện (từ skill ui-ux-pro-max, 08/12/2026)

- Design system: Dark Mode (SaaS / micro-SaaS), nền `#0b1120`, card `#131c2e`, font Plus Jakarta Sans.
- **Tương phản:** mọi màu chữ (`text`, `muted`, `faint`, `accent-text`) ≥ 4.5:1 trên bg/surface/surface-2.
  Nút chính dùng `bg-primary` `#2563eb` (chữ trắng 5.2:1) — **không** đặt chữ trắng trên `#338ced` (3.4:1).
  `#338ced` chỉ dùng cho biểu đồ (series 1) và điểm nhấn; link dùng `text-accent-text`.
- Icon: chỉ Lucide qua `components/icons.tsx` (2 cỡ 14/16). Nút chỉ có icon phải có `aria-label` (`ConfirmButton icon`).
  Thay đổi hạng dùng `<Delta>` (mũi tên + số + chữ ẩn cho screen reader), không dựa vào màu.
- Focus `:focus-visible` toàn cục, `cursor: pointer` cho mọi thứ bấm được, transition 150ms, tôn trọng `prefers-reduced-motion`,
  tiêu đề `text-wrap: balance`, vùng bấm tối thiểu ~36–40px, không có tương tác chỉ hiện khi hover.
- Bảng màu biểu đồ đã kiểm tra CVD trên nền mới — giữ nguyên thứ tự.
- **Không dùng route group có dấu ngoặc** (vd `(marketing)`): URL chunk JS chứa `(` `)` bị Cloudflare chuyển hướng 307 khi client mã hóa thành `%28`/`%29` → có thể lặp vô hạn. Trang công khai tự render `<SiteFooter />`;
  trang trong app (dashboard, apps, billing) không có footer. Skip link "Skip to content" → `<main id="main">` mọi trang.
- **Vòng review đa agent (08/12/2026):** UI/UX, accessibility WCAG 2.2, code/bảo mật, SEO/tăng trưởng. Đã sửa: open redirect
  qua `next` (ký tự điều khiển), giới hạn gói ở DB, webhook bỏ qua sự kiện của subscription cũ, ideas-job không ghi đè khi
  store trả rỗng, worker không tra metadata vô hạn; SEO (sitemap, robots, canonical, OG image, JSON-LD); a11y (tương phản trục
  biểu đồ & nút Track, tên biểu đồ, nhãn menu, landmark, vùng bấm); trang app (bảng full-width, cột từ khóa dính, ẩn cột trên mobile),
  biểu đồ (mốc trục, nét đứt cho đối thủ, trạng thái ít dữ liệu), nhãn form kiểu câu, spinner khi gửi form, trang 404.
- **Bố cục hiện đại (08/12/2026):** trang đăng nhập dùng `components/app-shell.tsx` (sidebar desktop + menu `<details>`
  trên mobile, danh sách app). Dashboard = Overview: 4 ô KPI (`components/kpi.tsx`), thẻ app, "Biggest moves".
  Trang app: KPI + biểu đồ + `components/keyword-table.tsx` (client: lọc, sắp xếp, sparkline 14 ngày `components/sparkline.tsx`).
  Số liệu tính bằng hàm thuần `lib/rank-stats.ts` (có test). Skeleton `loading.tsx` cho dashboard/app.
  Landing: hero + mockup sản phẩm (ghi "sample data"), dải số liệu thật từ config, Bento grid tính năng, 3 bước, Top charts,
  thẻ beta, FAQ (`<details>`). Hiệu ứng `lift` khi hover (tắt khi reduced-motion). Kính mờ chỉ dùng cho thanh điều hướng.

## 12e. Domain (08/12/2026)

- **appranktracker.com** (Cloudflare Registrar, zone `c6490f895ccccbe692269955b7f6296e`). Gắn vào Worker `aso-tracker` bằng
  Workers Custom Domains (apex + `www`), tạo qua API — không khai báo trong `wrangler.jsonc`.
- Zone: Always Use HTTPS, SSL Full (strict), TLS ≥ 1.2.
- Middleware chuyển 301 `www.appranktracker.com` và `*.workers.dev` → `https://appranktracker.com` (giữ path + query).
- `NEXT_PUBLIC_SITE_URL=https://appranktracker.com` trong `deploy.yml` và mặc định trong `rank-check.yml` (link trong email).
- Supabase Auth: Site URL `https://appranktracker.com`; Redirect URLs gồm `https://appranktracker.com/**` (giữ workers.dev, localhost).
- Google OAuth không cần đổi (redirect URI là callback của Supabase).

## 12f. Đăng nhập bằng mật khẩu (08/12/2026)

- `/login` có 2 tab (`?mode=password` mặc định | `link`) + `?mode=reset` (quên mật khẩu); Google giữ nguyên. Server actions:
  `signInWithPassword`, `sendPasswordReset`, `sendMagicLink` (`app/login/actions.ts`). Lỗi luôn chung chung ("sai email hoặc mật khẩu",
  "nếu tài khoản tồn tại…") để không lộ email nào đã đăng ký.
- Người đã đăng ký bằng link/Google đặt mật khẩu ở `/account/password` (biểu tượng chìa khóa ở sidebar; route được bảo vệ,
  có trong `PROTECTED`, `SESSION_PATHS`, `ROOT_SEGMENTS`). Link "quên mật khẩu" của Supabase đổ về trang này qua `/auth/callback`.
- Quy tắc mật khẩu: 8–72 ký tự (`lib/password.ts`, có test). Supabase: `password_min_length = 8` (kiểm tra HIBP cần gói Pro — chưa bật).
- Chuỗi giao diện: `i18n/messages/<locale>/auth.ts`.
- Chống brute-force dựa vào rate limit của Supabase Auth; muốn chặt hơn → Cloudflare Turnstile.

## 12c. Chịu tải & bảo mật (vòng test đa agent 08/12/2026)

**Chịu tải — Workers Free giới hạn 10 ms CPU/request.** Render Next mỗi request làm 9–50% request bị lỗi 1102.
Cách xử lý (bắt buộc giữ):
- Trang công khai (`/`, `/top-charts/**`, `/ideas`, `/ideas/google-play`, `/ideas/<store>/<slug>`) là **ISR**, giống hệt nhau cho mọi người:
  **không** gọi `cookies()`/`headers()`/session trong các trang này hay trong `layout.tsx`. Trạng thái đăng nhập ở header do
  client component `components/auth-nav.tsx` đọc cookie `sb-*-auth-token`.
- HTML được lưu trong KV (`NEXT_INC_CACHE_KV`, namespace `aso-tracker-next-cache`, id trong `wrangler.jsonc`) qua
  `open-next.config.ts` (`kvIncrementalCache`, `memoryQueue`, `enableCacheInterception`) → header `x-opennext-cache: HIT`.
  KV Free: 1.000 lần ghi/ngày → để `revalidate` dài (6h hub, 12h bảng chart, 1 ngày trang ý tưởng/sitemap). Chart/idea chi tiết
  có `generateStaticParams() { return [] }` → render lần đầu khi có người vào rồi lưu.
- Hàm đọc dữ liệu trang công khai (`lib/top-charts.ts`, `lib/ideas.ts`, trang idea) **throw khi lỗi DB** để ISR giữ trang cũ,
  không lưu trang rỗng.
- Bộ lọc `/ideas` (danh mục, "Show all") chạy ở client (`components/ideas-browser.tsx`); không dùng `searchParams` ở trang công khai.
  URL cũ `/?store=…` và `/ideas?store=android` được middleware chuyển 308.
- Middleware chỉ chạy ở `/`, `/ideas` (redirect URL cũ) và route cần session (`/dashboard`, `/apps`, `/billing`, `/login`, `/auth`).
- `initOpenNextCloudflareForDev()` chỉ gọi khi `next dev` (khi build song song sẽ khóa SQLite local).
- Nếu vẫn chạm giới hạn CPU khi đông người: Workers Paid ($5/tháng, 30 s CPU).

**Bảo mật (đã kiểm tra: pentest ngoài, RLS qua REST với user thử, đọc code):** open redirect, XSS, CVE-2025-29927, IDOR, giả
chữ ký webhook, vượt giới hạn gói (kể cả 20 request song song), sửa cột `plan` đều bị chặn. Đã thêm: header bảo mật
(`next.config.ts`), migration `0006_hardening.sql` (anon không gọi `plan_limits`, CHECK cho `apps`), kiểm tra trùng trước khi gọi store,
giới hạn số từ khóa dán 1 lần, webhook bỏ qua `user_id` sai định dạng. Worker: kết quả store rỗng → không ghi (tránh cảnh báo giả),
timeout cho google-play-scraper, dừng hàng đợi sau 10 lỗi liên tiếp, xoay thứ tự nhóm theo ngày, gửi cảnh báo kể cả khi 1 hàng đợi lỗi.

**Còn mở (trước khi bật thu tiền / mở rộng):**
- Webhook Lemon Squeezy: thêm kiểm tra thứ tự sự kiện (`updated_at`) và không cho checkout của người khác ghi đè subscription đang active
  (custom_data.user_id do client gửi) — tốt nhất gọi lại API Lemon Squeezy để xác minh trước khi ghi.
- Chống spam đăng ký/magic link: Cloudflare Turnstile + `captchaToken`; giới hạn tổng nhóm từ khóa gói free.
- `top_charts` đọc công khai qua REST (~22 MB/lượt kéo hết) → cân nhắc view/RPC chỉ trả dữ liệu cần.

## 12d. Đa ngôn ngữ (i18n, 08/12/2026)

- 5 ngôn ngữ: `en` (gốc, không tiền tố), `vi`, `zh` (giản thể), `ja`, `hi`. Cấu hình + helper: `apps/web/src/i18n/config.ts`
  (`lp(locale, path)`, `languageAlternates`, `fmt`, `localCountryName`, `localDate`).
- Chuỗi giao diện: `i18n/messages/<locale>/{common,home,charts,ideas,app}.ts`; tiếng Anh là chuẩn, kiểu `Messages` bắt các
  ngôn ngữ khác phải đủ khóa (tsc). Thêm chuỗi mới = thêm vào `en` rồi dịch đủ 4 file kia. Mô tả ý tưởng: `ideas.pitches`
  (khóa = keyword tiếng Anh); câu lý do dịch bằng `localizeReason` (khớp mẫu câu tiếng Anh lưu trong DB).
- Trang công khai: thân trang ở `src/views/*.tsx` nhận `lang`; route tiếng Anh ở chỗ cũ, route dịch ở `app/[lang]/...`
  (layout kiểm tra locale). Mỗi route tự khai báo `revalidate`. Metadata có canonical + hreflang; sitemap có mọi bản dịch.
- `<html lang>`: layout gốc là `en`; trang dịch đặt lại bằng client `SetHtmlLang` (và lưu cookie `lang`).
- Khu vực đăng nhập (login, dashboard, apps, billing): URL không đổi, ngôn ngữ lấy từ cookie `lang` (`cookieLocale()`).
  Nút chọn ngôn ngữ: `components/language-switcher.tsx`. Email cảnh báo, Privacy/Terms, tên app/từ khóa: giữ tiếng Anh.
- Middleware kiểm tra mọi đường dẫn (`lib/route-guard.ts`, có test) và trả 404 ngay cho đường dẫn lạ → không render,
  không ghi KV. Thêm route mới ở gốc phải thêm vào `ROOT_SEGMENTS`.

## 13. Quy ước code

- TypeScript `strict` + `noUncheckedIndexedAccess`. Không dùng `any` trừ khi bọc dữ liệu thô từ store, rồi parse ngay
  (dùng `unknown` + hàm parse).
- Hàm thuần (parse URL, tính rank, quyết định gửi cảnh báo, xác thực chữ ký) để trong file riêng và **có test**
  (Vitest). Hiện có 87 test: `packages/shared/test`, `worker/test`, `apps/web/test`.
- Không gọi mạng trong test; dùng fixture JSON (`worker/test/fixtures`).
- Lỗi từ store không được làm sập job; lỗi DB thì làm job thất bại (để GitHub báo đỏ).
- Giao diện tiếng Anh; comment code tiếng Việt hoặc tiếng Anh đều được.
- Mọi ngày giờ lưu theo **UTC** (`utcToday()`, `addDays()` trong `@aso/shared`).
- Trước khi commit: `npm run typecheck && npm test`. CI chạy thêm `npm run build`.

---

## 14. Tiến độ

### ✅ Đã xong (code + test; chưa deploy thật)
- [x] Schema database + RLS + trigger (`supabase/migrations/0001_init.sql`) — test trên Postgres 16
- [x] 1. Root `package.json` (npm workspaces), `tsconfig.base.json`, `.gitignore`, `.env.example`
- [x] 2. `packages/shared`: `plans.ts`, `store-url.ts`, `countries.ts`, `keywords.ts`, `dates.ts`, `pagination.ts` + test
- [x] 3. `worker/`: `rate-limit.ts`, `ios.ts`, `android.ts`, `tracking.ts` (gom nhóm + tính rank) + test
- [x] 4. `worker/index.ts` ghi `rankings`, điền metadata app
- [x] 5. `worker/alerts.ts` + email Resend + test
- [x] 6. `.github/workflows/rank-check.yml` (cron `0 1 * * *` + `workflow_dispatch`) và `ci.yml`
- [x] 7. `apps/web`: Next.js 15 + Tailwind v4 + OpenNext Cloudflare + Supabase SSR + middleware
- [x] 8. Login magic link, `/auth/callback` (PKCE + token_hash)
- [x] 9. Dashboard + thêm app (parse link, lookup, kiểm tra giới hạn gói)
- [x] 10. Trang app — từ khóa, đối thủ, bảng rank, biểu đồ Recharts
- [x] 11. Billing + webhook Lemon Squeezy (+ test xác thực chữ ký)
- [x] 12. Landing page, Privacy Policy, Terms (bản mẫu)
- [x] 13. `README.md`: hướng dẫn deploy từng bước

- [x] Supabase project thật: **`aso-tracker`**, ref `tnlwgdnmcjpojxppqbcy`, region `ap-southeast-1` (Singapore),
      URL `https://tnlwgdnmcjpojxppqbcy.supabase.co`. Đã chạy `0001_init.sql`; Auth: Site URL `http://localhost:3000`,
      Redirect URLs `http://localhost:3000/**`, `http://127.0.0.1:8787/**`, `https://*.workers.dev/**`.
- [x] Test end-to-end với Supabase thật + store thật (07/12/2026): đăng nhập (token_hash) → thêm app iOS + Android qua UI
      → thêm từ khóa/đối thủ (chặn đối thủ khác store) → worker ghi 13 dòng rank, điền developer Android, chạy lại không tốn request
      → bảng ▲▼/new và biểu đồ hiển thị đúng. Đã xóa user test, DB sạch.

- [x] Dữ liệu thật (07/12/2026): tài khoản `toolsdev4@gmail.com` (gói pro, đặt tay), app demo **HabitKit**
      (iOS `6443918070`, Android `com.roehl.habitkit`) + 5 đối thủ mỗi store, 18 từ khóa/store (15 US + 3 VN).
      Lần chạy đầu: 36 nhóm, 48 request, 216 dòng, 0 lỗi, 1,4 phút.

- [x] Đăng nhập Google: Google Cloud project `aso-tracker` (OAuth client Web, redirect `https://tnlwgdnmcjpojxppqbcy.supabase.co/auth/v1/callback`),
      provider Google bật trong Supabase, `NEXT_PUBLIC_AUTH_GOOGLE: '1'` trong `deploy.yml` (07/12/2026)
- [x] Nâng cấp giao diện theo skill ui-ux-pro-max: màu/độ tương phản, font, icon Lucide, a11y (08/12/2026)
- [x] Lịch chạy dự phòng cho job tra hạng (05:17, 11:43 UTC) và top charts (07:47, 14:13 UTC) — ngày 08/12 GitHub bỏ lỡ lịch 01:00
- [x] Trang riêng cho từng top chart (~540) và từng ý tưởng (102), hub quốc gia, sitemap động (08/12/2026)
- [x] Trang App ideas `/ideas` + job hằng tuần chấm điểm ~50 ngách (08/12/2026)
- [x] Top charts trên trang chủ (theo store / quốc gia / danh mục / Free-Paid-Grossing) + job hằng ngày (07/12/2026)

### ⏭️ Việc tiếp theo
0. [x] GitHub secrets `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CLOUDFLARE_API_TOKEN` đã thêm; job hằng ngày chạy xanh
1. [ ] Resend: domain + API key → bật Custom SMTP trong Supabase Auth, sau đó mới đổi được mẫu email
       (gói Free chặn sửa template khi dùng email mặc định). Thêm Site URL / Redirect URL của domain thật.
2. [ ] GitHub secrets cho job hằng ngày (README bước 3)
- [x] Cloudflare: tài khoản `6873cba8dd63f1e698c169f9791f4251`, subdomain `toolsdev4.workers.dev`,
      web sẽ ở `https://aso-tracker.toolsdev4.workers.dev`. Deploy bằng GitHub Actions `deploy.yml` (secret `CLOUDFLARE_API_TOKEN`).
      Không deploy từ phiên Claude cloud được: proxy ghi đè header Authorization nên bước upload assets (dùng JWT riêng) bị 401.
      Supabase Site URL đã đổi sang địa chỉ này. **Đã deploy và chạy (07/12/2026)**; secret Worker `SUPABASE_SERVICE_ROLE_KEY` đã đặt.
3. [ ] Gắn domain riêng, cấu hình Lemon Squeezy test mode + secret `LEMONSQUEEZY_WEBHOOK_SECRET` (README bước 5–6)
4. [ ] Thử nâng cấp → webhook trên bản deploy
5. [ ] Đổi tên sản phẩm (`apps/web/src/lib/site.ts`), email liên hệ, nhờ luật sư xem Privacy/Terms
6. [ ] Mời 10–20 người dùng thử miễn phí

### 🔮 Sau MVP
- Gợi ý từ khóa (autocomplete của store + AI)
- Độ phổ biến từ khóa qua Apple Search Ads API (user tự kết nối tài khoản)
- Đọc & trả lời review (App Store Connect API, Google Play Developer API)
- Tool miễn phí "keyword rank checker" công khai để kéo người dùng từ Google (SEO)
- Google OAuth, xuất CSV, nhiều thành viên/team
- Xóa tài khoản tự phục vụ (hiện xử lý qua email)
- Sentry; nhãn trực tiếp cuối mỗi đường trên biểu đồ


### 12g. Chống bot: Cloudflare Turnstile
- `components/turnstile.tsx` render widget (explicit) trong 3 form ở `/login` (mật khẩu, link email, quên mật khẩu); không render gì khi thiếu `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.
- Token (`cf-turnstile-response`) được truyền vào `captchaToken` của Supabase; Supabase tự xác minh khi bật CAPTCHA (Auth → Attack Protection, provider Turnstile + secret key). Token dùng một lần: widget tự reset khi React reset form sau mỗi action.
- Thứ tự bật: đặt site key trong `deploy.yml` → deploy → mới bật CAPTCHA trong Supabase (bật trước sẽ khóa đăng nhập). Google OAuth không bị ảnh hưởng.
- Local: dùng site key thử `1x00000000000000000000AA`.

### 12h. Google sign-in qua domain riêng
- Màn hình Google hiển thị domain của `redirect_uri`. Luồng mặc định của Supabase dùng `tnlwgdnmcjpojxppqbcy.supabase.co` (đổi bằng Custom Domain cần gói Pro), nên app tự chạy OAuth code flow: `lib/google-oauth.ts` (PKCE S256 + state + nonce, cookie `g_oauth` httpOnly path `/auth/google` 10 phút) → `app/auth/google/callback/route.ts` đổi code lấy `id_token` → `supabase.auth.signInWithIdToken({ provider: 'google', token, nonce })`.
- Bật khi Worker có secret `GOOGLE_CLIENT_SECRET` (`GOOGLE_CLIENT_ID` nằm trong `wrangler.jsonc` vars, cùng client với Google provider của Supabase để audience khớp). Thiếu secret → quay về `signInWithOAuth` của Supabase.
- Google Cloud Console phải có redirect URI `https://appranktracker.com/auth/google/callback`.

### 12i. SEO
- Mọi trang public có canonical, hreflang (+x-default), OG/Twitter card (`socialMetadata()` trong `views/page-metadata.ts`; trang con đặt `openGraph` phải kèm `OG_IMAGE`, nếu không Next làm mất ảnh).
- `<html lang>` của /vi, /zh, /ja, /hi được sửa ở `worker.ts` bằng HTMLRewriter (root layout không biết locale khi ISR).
- JSON-LD: trang chủ (SoftwareApplication, Organization, WebSite, FAQPage), chart (BreadcrumbList + ItemList), idea (BreadcrumbList + Article).
- IndexNow: key file `public/fd2a052e634bdda95e9cd2488984fbd4.txt` (được phép trong route-guard), `scripts/indexnow.mjs`; chạy sau deploy (toàn sitemap), sau top-charts hằng ngày (/top-charts), sau app-ideas hằng tuần (/ideas); workflow `indexnow.yml` để chạy tay.
- Xác minh Search Console / Bing: DNS (khuyên dùng) hoặc thẻ meta qua `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` / `NEXT_PUBLIC_BING_SITE_VERIFICATION` trong deploy.yml.
- Trang chart có đoạn "Today at a glance" sinh từ dữ liệu (`lib/chart-insights.ts`, có test; chuỗi `charts.chart.glance`) để 3.000+ trang không trùng nội dung.
- Trang `/pricing` (+ 4 bản dịch; `views/pricing.tsx`, chuỗi `i18n/messages/<locale>/pricing.ts`): 2 gói từ `PLANS`, bảng so sánh, FAQ giá, JSON-LD (khi BETA chỉ có Offer Free). Khi BETA: thẻ Pro mờ, giá gạch ngang, nút disabled "Áp dụng sau beta", cột Pro trong bảng ghi "Pro (sau beta)". Menu và footer trỏ về đây.
- Icon app giữ `alt=""` (trang trí, tên app nằm ngay cạnh); HTML trang chart ~460 KB nhưng nén chỉ ~31 KB.

### 12j. Công cụ miễn phí: App Store keyword rank checker (09/12/2026)
- Trang `/keyword-rank-checker` (+ /vi /zh /ja /hi; ISR, `views/rank-checker.tsx`, chuỗi `i18n/messages/<locale>/tools.ts`), form client
  `components/rank-checker.tsx`: **trình duyệt gọi thẳng** `https://itunes.apple.com/search` (Apple trả `access-control-allow-origin: *`)
  → top 200 app + hạng app của khách nếu có. Dùng IP của khách nên không tốn tài nguyên server, không cần captcha/rate limit.
- Đã thử bản gọi từ Worker (Cache API + rate limit + Turnstile): Apple trả 429/403 cho ~50% request từ IP Cloudflare dùng chung,
  kể cả endpoint `ax.itunes.apple.com` / `wsSearch` → bỏ. Đừng chuyển lại sang server.
- Hàm thuần `lib/rank-check.ts` (có test): kiểm tra input (link Google Play → lỗi `android`), parse kết quả, `rankOf`.
- Link chia sẻ `?keyword=&country=&app=` điền sẵn form (không tự chạy). Nút Track → `/dashboard?add=<link>`; CTA đăng ký;
  JSON-LD WebApplication + FAQPage; có trong menu, footer, sitemap.

### 12k. Nội dung: hướng dẫn ASO & trang so sánh (09/12/2026) — chỉ tiếng Anh
- `/guides` + `/guides/<slug>` (5 bài, `content/guides.ts`), `/compare` + `/compare/<slug>` (Appfigures, AppTweak, Sensor Tower, Astro;
  `content/compare.ts`). Views: `views/guides.tsx`, `views/compare.tsx`; ISR 1 ngày, `dynamicParams = false`.
- Định dạng nội dung: khối `{h2|h3|p|ul|ol|tip|table}` + inline `**đậm**`, `` `code` ``, `[chữ](/đường-dẫn|https://…)` — hàm thuần
  `lib/prose.ts` (có test: link không an toàn bị bỏ), render bằng `components/prose.tsx` (h2 có id → mục lục).
- Slug nằm riêng ở `content/slugs.ts` (route guard import file nhỏ này); `test/content.test.ts` kiểm tra slug khớp nội dung,
  link nội bộ trong bài trỏ tới đường dẫn có thật, mô tả ≤ 170 ký tự.
- Metadata: `englishPageMetadata()` (canonical, không hreflang). Sitemap thêm các trang này (không bản dịch). Footer có Guides/Compare.
- **Quy tắc trang so sánh:** chỉ nêu thông tin công khai, nhiều nguồn khớp nhau; viết công bằng (có mục "Chọn họ nếu…");
  ghi ngày kiểm tra `COMPARE_CHECKED`, link trang giá của họ (nofollow), không bịa số. Cập nhật lại định kỳ.
- Bộ tài liệu backlink/ra mắt cho chủ dự án: `marketing/launch-kit.md`.
- `isLocalizedPath` (bộ chọn ngôn ngữ) giờ gồm `/pricing`, `/keyword-rank-checker`.

### 12l. Trang hướng dẫn `/help` (09/12/2026)
- `/help` (+ /vi /zh /ja /hi; ISR 1 ngày, `views/help.tsx`, chuỗi `i18n/messages/<locale>/help.ts`): 4 phần, mỗi phần 1 video + các bước + mẹo, FAQ, CTA.
  JSON-LD VideoObject cho từng video + FAQPage. Có trong footer, sidebar khu đăng nhập ("How to use"), sitemap, `isLocalizedPath`.
- Video tĩnh: `public/videos/help/{en,vi}/<n>-*.mp4` + ảnh poster `.jpg` (`preload="none"`). Workers Static Assets không hỗ trợ Range
  (Safari không phát được) → `run_worker_first: ["/videos/*"]` + `serveVideo` trong `worker.ts` trả 206 (`lib/byte-range.ts`, có test);
  OpenNext bắt buộc `html_handling: none` khi dùng `run_worker_first`. /vi dùng video giao diện tiếng Việt,
  các ngôn ngữ khác dùng video tiếng Anh. Thời lượng khai báo trong `VIDEOS` (views/help.tsx) — quay lại video thì sửa luôn.
- Quay bằng Playwright với tài khoản thử `delivered+…@resend.dev` (đăng nhập qua admin `generateLink`, không gửi email), xóa tài khoản sau khi quay.
  Khi quay, form thêm đối thủ / lưu cảnh báo đôi lúc kẹt "Adding…/Saving…" dù server trả 200 (không tái hiện khi chạy Playwright không quay) — script tải lại trang sau 9 giây.

### 12m. Google Play "Rising apps" (13/12/2026)
- Bảng `play_apps` (migration `0007_play_apps.sql`, đọc công khai): chi tiết app Android thấy trong top charts hôm nay — `released` (ngày, Play chỉ cho độ chính xác theo ngày, đôi khi thiếu),
  `min/max_installs` (ước tính của Play, KHÔNG chính xác), score, genre, `pain` (jsonb `{n, counts}` — tổng hợp chủ đề review 1–2 sao, không lưu nội dung review).
- Job `worker/src/rising-job.ts` (`npm run rising -w @aso/worker`, workflow `rising-apps.yml` 04:20 UTC + 2 lịch dự phòng): lấy id từ `top_charts` android hôm nay (~9.000),
  gọi `gplay.app()` cho app chưa có (tối đa `RISING_MAX_NEW`=2500/ngày, ưu tiên hạng cao, 600ms/request `PLAY_INTERVAL_MS`) + làm mới app ≤120 ngày tuổi (400),
  rồi lấy 100 review 1★ + 100 review 2★ của ~60 app tăng nhanh nhất (mỗi app ≥6 ngày/lần) và phân loại bằng luật từ khóa (`classifyReview` trong `packages/shared/src/play.ts`, KHÔNG dùng AI).
  Lần đầu backfill nhiều ngày; xóa app cũ không còn xuất hiện > 45 ngày.
- "Rising" = phát hành ≤ 365 ngày và ≥ 10K installs (`isRising`); tốc độ = max_installs / số ngày từ lúc phát hành (`installsPerDay`).
- Web: `/rising-apps` (chỉ tiếng Anh, ISR 6h, `views/rising.tsx`, `lib/play-apps.ts`): app phát hành hôm nay (nếu không có thì 7 ngày), top tăng nhanh, nỗi đau theo danh mục (chỉ tỷ lệ gộp, cần ≥150 review).
  Khối "New and rising" trên trang chủ (`components/rising-teaser.tsx`, chuỗi `home.rising` đủ 5 ngôn ngữ) tự ẩn khi chưa có dữ liệu.
- Lưu ý trung thực: app mới tinh thường chưa vào chart nên danh sách "published today" chỉ là mẫu; không nói là toàn bộ app mới của Play.

### 12n. App Store "Rising apps" (14/12/2026)
- Bảng `ios_apps` (migration `0008_ios_apps.sql`, đọc công khai). iTunes KHÔNG có số lượt cài → dùng `ratings` (số lượt đánh giá) làm tín hiệu tăng trưởng; "rising" = phát hành ≤ 365 ngày và ≥ 100 ratings (`IOS_RISING_MIN_RATINGS`), tốc độ = ratings/ngày.
- Job `worker/src/ios-rising-job.ts` (`npm run rising-ios -w @aso/worker`, workflow `rising-apps-ios.yml` 04:50 UTC + 2 lịch dự phòng): lấy id từ top_charts iOS (~13.500 app), `lookup?id=a,b,…` tối đa 150 id/request (theo storefront nơi app xếp hạng cao nhất) → vài chục request;
  rồi RSS `customerreviews` (5 trang × 50 review mới nhất, giữ 1–2★) cho ~50 app tăng nhanh, phân loại như Play. Ngưỡng hiển thị tỷ lệ phàn nàn theo danh mục: 80 review (Android 150).
- Cả 2 job dùng bảng top_charts của ngày mới nhất có sẵn (không bắt buộc là hôm nay) và đọc DB bằng `fetchAllPages` (PostgREST cắt 1000 dòng).
- Web: `/rising-apps/app-store` (`app/rising-apps/[store]/page.tsx`, dùng chung `views/rising.tsx` với `/rising-apps`), thẻ thứ 3 "Fastest growing on the App Store" ở trang chủ (`home.rising.fastestIos`).

### 12o. Trang chi tiết app + phân loại phàn nàn (14/12/2026)
- `/rising-apps/<google-play|app-store>/<id>` (`views/rising-detail.tsx`, `lib/play-apps.ts` `getAppDetail`, ISR 12h, render lần đầu khi có người vào): ảnh chụp màn hình, mô tả (≤700 ký tự), số liệu, phân bố sao (Play),
  "Monetization signals" (giá, IAP, có quảng cáo — chỉ Play có IAP/ads), tỷ lệ chủ đề trong review 1–2★ + gợi ý cải thiện theo luật (`lib/pain-copy.ts`, KHÔNG AI, KHÔNG hiển thị nội dung review).
  **Doanh thu không công khai** (Apple/Google không công bố) → trang nói rõ và không đoán số USD.
- Cột `details` jsonb (migration `0009_app_details.sql`, kiểu `AppDetails` trong `packages/shared/src/play.ts`: `playDetails`/`iosDetails`) do worker ghi khi lấy chi tiết; app cũ chưa có `details` được làm mới dần (job refresh cả app ≤365 ngày thiếu `details`).
- 11 chủ đề phàn nàn (`PAIN_TOPICS`: thêm performance, ux, features, content). Đổi luật/chủ đề → đặt `pain_checked_on = null` ở `play_apps`/`ios_apps` để job tính lại.
- Trang chủ: 4 thẻ (mới 7 ngày Play / App Store, tăng nhanh Play / App Store), mỗi dòng link tới trang chi tiết.
- `/rising-apps/opportunities` (`views/rising-opportunities.tsx`, `getOpportunities` trong `lib/play-apps.ts`, ISR 6h, route tĩnh nằm cạnh `[store]`): theo từng store, "Biggest gaps" (cặp danh mục × chủ đề phàn nàn có tỷ lệ cao nhất, kèm app ví dụ) + bảng nhiệt danh mục × 11 chủ đề; chỉ danh mục đủ review (`GENRE_MIN_REVIEWS`).

### 12p. Rising apps đa ngôn ngữ (14/12/2026)
- Mọi trang `/rising-apps*` (danh sách, `/app-store`, `/opportunities`, chi tiết app) có bản en/vi/zh/ja/hi: chuỗi ở `i18n/messages/<locale>/rising.ts` (common, topics{label,short,advice}, list, detail, opp),
  view nhận `lang` (`views/rising.tsx`, `rising-detail.tsx`, `rising-opportunities.tsx`), route dịch ở `app/[lang]/rising-apps/**`, metadata qua `pageMetadata` (hreflang), sitemap `localized()` (trừ trang chi tiết từng app), `rising-apps` nằm trong `LOCALIZED_SEGMENTS`/`isLocalizedPath`.
- Tên danh mục store (genre), tên app, nhà phát triển và mô tả app giữ nguyên bản gốc của store (mô tả gắn `lang="en"`).

### 12q. Header + trang chủ theo bản redesign (14/12/2026)
- Header (`components/site-header.tsx`): logo · 5 link (App đang lên, Ý tưởng, Top Charts, Kiểm tra hạng, Bảng giá) · nút ngôn ngữ (mã + mũi tên, `language-switcher.tsx`) · Đăng nhập (viền) · Bắt đầu miễn phí.
  Dưới 1280px (`xl`) các link và nút "Bắt đầu miễn phí" nằm trong nút Menu (`components/mobile-menu.tsx`, client: Escape đóng và trả focus). Link desktop vẫn có trong HTML cho crawler. Đã đăng nhập: chỉ một nút Dashboard (`auth-nav.tsx`).
- Trang chủ (`views/landing.tsx`): hero 2 cột (H1, nút chính → Rank Checker, nút phụ → Rising apps; bên phải bảng từ khóa mẫu ghi "sample data")
  → khối App đang lên (`components/rising-teaser.tsx`: 3 app tăng nhanh nhất mỗi store sau tab `components/store-tabs.tsx`; cả 2 tab đều render sẵn ở server; store thiếu dữ liệu tăng trưởng dùng app phát hành 7 ngày; trống cả hai → ẩn)
  → 3 thẻ Khám phá thị trường (Top Charts, Ý tưởng, Cơ hội cải thiện) → Cách hoạt động → Top charts → thẻ beta → FAQ. Đã bỏ dải số liệu và lưới Bento.
- Chuỗi mới: `home.hero.ctaCheck/ctaRising/noteCheck`, `home.mockup.appLine`, `home.rising.homeTitle/homeLead/storeLabel/noteBoth`, `home.explore`, `common.nav.menu/close`. Đã xóa các khóa không còn dùng (14/12/2026). Kiểm tra lại: script quét khóa trong `en` rồi tìm trong code — chú ý khóa dùng động (`chartCategories`, `ideaCategories`, `pitches`, `topics`, `ideaLabels`, `analysis.tips`, mã lỗi, `.one/.other`).
- Bản thiết kế gốc: handoff "AppRank UI/UX" (ChatGPT). Thứ tự làm tiếp: Rank Checker, Top Charts/Rising, Dashboard/app, Giá + trang phụ.

### 12t. Redesign các trang công khai (14/12/2026)
- Khung trang dùng chung (`globals.css`): `page` (max-w-6xl, lề 16/24px), `page-title` (H1 32→48px), `eyebrow`, `lead`, `section-title`. Mọi trang công khai căn trái, không căn giữa tiêu đề.
- Rank Checker (`components/rank-checker.tsx`): từ khóa + quốc gia + nút trên 1 hàng; link/ID app nằm trong `<details>` (tự mở khi URL có `app=`); nút "Thử một ví dụ" (HabitKit, "habit tracker", US). Có app → khung kết quả số hạng lớn + nút "Theo dõi từ khóa này" (`/dashboard?add=`, nofollow) TRƯỚC bảng; sau khi tra, cuộn tới khung kết quả.
- Top Charts chi tiết: ô lọc trong bảng (`components/chart-filter.tsx`) chỉ ẩn các dòng `li[data-q]` không khớp; 100 dòng vẫn có trong HTML, giữ hạng gốc.
- Rising (`views/rising.tsx`): H1 + lead → thanh store + ngày cập nhật + nút Cơ hội cải thiện → 2 cột "Tăng nhanh" (đánh số) | "Phát hành 7 ngày".
- Ý tưởng chi tiết: nút "Tra thứ hạng App Store cho “{keyword}”" → `/keyword-rank-checker?keyword=&country=us` (`ideas.detail.checkKeyword`).
- Breadcrumb dùng key `${i}-${href}` (trang ý tưởng có 2 mục cùng `/ideas`).
- Hero trang chủ: bảng minh họa dùng app chung chung "Your app" (`home.mockup.yourAppName`) và chữ "Example" ở dòng phụ, không dùng tên app thật với số giả.
- Dải chip danh mục (top charts, ideas): từ `md` xuống dòng (`md:flex-wrap`), mobile vuốt ngang, ẩn thanh cuộn (`@utility no-scrollbar`).
- Khu đăng nhập: `components/dialog.tsx` (`DialogButton`, `<dialog>` gốc: Escape/click nền đóng, trả focus, `defaultOpen`).
  Dashboard: chưa có app → khung "Thêm app đầu tiên" (3 bước + giờ kiểm tra 01:00 UTC, `app.dashboard.firstSteps`) và ẩn KPI; có app → nút "Thêm app" ở đầu trang mở hộp thoại (tự mở khi có `?add=`).
  Trang app: nút "Thêm từ khóa"/"Thêm đối thủ" mở hộp thoại; biểu đồ | khung đối thủ (chú giải màu, app chính đầu tiên); bảng từ khóa ngay dưới; chưa có từ khóa → CTA trong khung biểu đồ.
- Trang 404 và skip link đa ngôn ngữ: `app/not-found.tsx` dựng sẵn 5 bản, client `LocaleVariant` chọn theo tiền tố URL (khu đăng nhập: cookie `lang`, hook `components/use-ui-locale.ts`); skip link `components/skip-link.tsx`; 404 của middleware chọn ngôn ngữ theo tiền tố URL (không theo cookie để cache an toàn). Chuỗi `common.skipToContent`, `common.notFound`.
- Top Charts: hub chia 2 cột theo store (lưới quốc gia 2 cột + top 10 US); trang quốc gia và trang bảng dùng `components/store-switch.tsx` (App Store | Google Play) tách khỏi chip quốc gia / loại bảng; nút Theo dõi trong `chart-list.tsx` chỉ còn icon "+" trên mobile.
- Ý tưởng: thẻ danh sách hiện 4 thanh điểm thành phần (`scoreParts`, màu theo nhãn) thay cho 4 câu lý do (câu lý do chỉ còn ở trang chi tiết); `loadIdeaCards` đọc `metrics` để tính. Trang chi tiết: link "Cùng ý tưởng trên {store}" nằm dưới nút chính, CTA đăng ký 1 hàng ngang; bảng đối thủ trên mobile gộp sao + lượt đánh giá vào dòng phụ dưới tên app.
- Rising: nút store dùng `StoreSwitch`; "Tăng nhanh" hiện 15 app đầu, 15 app còn lại nằm trong `<details>` "Xem thêm" (vẫn có trong HTML); cột "Phát hành 7 ngày" dính khi cuộn (lg); khối phàn nàn ở trang danh sách chỉ 6 danh mục + nút sang Cơ hội. Trang Cơ hội: "Khoảng trống lớn nhất" gom theo vấn đề (mỗi gợi ý hiện 1 lần, các danh mục xếp 2 cột bên trong). Trang chi tiết app: bỏ dòng tóm tắt nếu trùng mô tả; khối kiếm tiền là thẻ.
- Trang chi tiết app (rising) có mục "Có thể cải thiện gì": hàm thuần `lib/improvements.ts` (`improvementPlan`, có test, KHÔNG AI) xếp tối đa 5 điểm — chủ đề phàn nàn ≥10% review 1–2★ (gấp đôi trọng số phần cao hơn trung bình danh mục), ≥20% đánh giá 1★, ≥60 ngày chưa cập nhật, <4 ảnh chụp màn hình, mô tả <300 ký tự. Trung bình danh mục: `genreAverage` trong `getAppDetail` (≤300 dòng cùng genre, chỉ cột `pain`). Chuỗi `rising.detail.improve`. Gợi ý theo chủ đề chuyển từ thẻ "không hài lòng" sang mục này.
- Link tới trang chi tiết app: tên app trong `ChartList` (trang chủ, hub, bảng chart) và bảng đối thủ ở trang ý tưởng trỏ tới `/rising-apps/<store>/<id>` khi app có dòng trong `play_apps`/`ios_apps` (`appsWithPage`, 1 query `in` ≤100 id; lỗi DB → giữ link store); icon ↗ cạnh tên vẫn mở store. Trang chi tiết thiếu cả `details` lẫn `pain` → `noindex, follow` và ẩn mục cải thiện. Worker: cả 2 job rising ưu tiên lấy chi tiết các app đối thủ trong `app_ideas.top_apps` (`worker/src/idea-apps.ts`, hạng -1; iOS qua storefront US) để link trong trang ý tưởng luôn dẫn tới trang app. Play lấy chi tiết thêm tối đa `RISING_MAX_OLD`=300 app >1 năm tuổi/ngày (hạng cao trước); iOS lookup mọi app chart thiếu `details` (150 id/request).
- Trang chi tiết app (góp ý từ Sensor Tower, 14/12/2026): title dùng `metaTitleOld` ("… – rankings, ratings and user feedback") khi app >365 ngày (không ghi "new app"); tuổi hiển thị năm/tháng (`ageText`, ≥730 ngày = năm, ≥90 = tháng); thẻ "Xếp hạng trên bảng" (`chartRanks` trong `lib/play-apps.ts`: vị trí trong bảng All apps Top Free/Top Grossing mọi quốc gia, so với hôm qua; query `items @> [{id}]` bằng `.filter('items','cs',JSON.stringify(...))` — `.contains` với mảng object sai định dạng); khối "người dùng không hài lòng" ẩn khi app cũ không có dữ liệu; nút Theo dõi trên header. Biểu đồ hạng 30 ngày: bảng `app_rank_history` (migration `0010`, đọc công khai; 1 dòng/app/quốc gia/bảng free|grossing/ngày, chỉ bảng "All apps", giữ 60 ngày) do `charts-job.ts` ghi hằng ngày; `worker/src/backfill-rank-history.ts` nạp từ top_charts có sẵn (chạy 1 lần, đã chạy 14/12); web đọc `rankHistory()`, vẽ bằng `RankChart` (tối đa 4 đường, tốt nhất trước). Bộ chọn quốc gia: client `components/app-rank-panel.tsx` (thẻ hạng + biểu đồ theo quốc gia; trang vẫn ISR, `?country=` đọc ở client bằng `window.location`, mặc định là quốc gia app xếp cao nhất, render sẵn ở server). Bảng IAP (chỉ App Store; Play chỉ có khoảng giá): cột `ios_apps.iap` (migration `0011`, `{checked_on, items:[{title,price,n}]}`), job `worker/src/ios-iap-job.ts` (`npm run ios-iap`, chạy cuối workflow `rising-apps-ios.yml`) tải trang `apps.apple.com/us/app/id…` (~900 KB) và `parseAppStoreIap` (shared, có test) đọc mục "In-App Purchases" + gộp dòng trùng; mỗi lần tối đa `IOS_IAP_MAX`=150 app (ratings cao trước), làm mới sau 45 ngày; trang Apple không có thời hạn gói nên bảng chỉ gồm Tên + Giá. App xếp ngay trên/dưới: `ChartRank.around` (3 app trên + 3 dưới trong bảng All apps, lấy từ chính query của `chartRanks`, `appsWithPage` đánh dấu app có trang) hiện trong `app-rank-panel.tsx` theo quốc gia đang chọn. Lịch sử phiên bản: bảng `app_versions` (migration `0012`, đọc công khai; 1 dòng/app/phiên bản, `updated_on` = ngày cập nhật store, `first_seen`) do TRIGGER `record_app_version` trên `ios_apps`/`play_apps` ghi mỗi khi cột `details` đổi (không cần sửa job; đã backfill phiên bản hiện tại) — lịch sử chỉ có từ lúc bắt đầu theo dõi; web: bảng 12 bản mới nhất + đường dọc nét đứt ở ngày cập nhật trên biểu đồ hạng (`markers` của `RankChart`). Chưa làm: đường dẫn `/app/...` trung lập.
- Test khu đăng nhập: Supabase bật CAPTCHA nên không đăng nhập mật khẩu tự động được → tạo user thử bằng admin API, `generate_link` (magiclink) rồi mở `/auth/callback?token_hash=…&type=magiclink`; xóa user sau khi test.

### 12r. Giới hạn index trang tự sinh (14/12/2026)
- Search Console: ~2.000 URL "Discovered – not indexed" và ~400 URL "Crawled – not indexed", chủ yếu là các tổ hợp top-charts và ideas dịch sang 5 ngôn ngữ (nội dung trùng). Quy tắc nằm ở `apps/web/src/lib/seo-index.ts`:
  - Chart pages: bản en index mọi quốc gia. Bản vi/ja/hi chỉ index quốc gia tương ứng (vn/jp/in); zh không index chart nào.
  - Index mọi bảng của "All apps" và Top Free / Top Grossing của từng danh mục. Không index Top Paid theo danh mục và bảng có dưới 10 app.
  - Trang idea chi tiết chỉ index bản en.
  - Trang không index dùng `noindex, follow`, bị loại khỏi sitemap, và hreflang chỉ liệt kê các bản được index (`indexedAlternates`).
- Link "Track/Add to dashboard" (`/dashboard?add=…`) có `rel="nofollow"` và `prefetch={false}`.

### 12s. Phân tích thị trường trên trang /ideas/ (14/12/2026)
- `packages/shared/src/idea-analysis.ts` có hàm thuần `analyzeIdea(top_apps, keyword, now)`. Hàm tính:
  - Tổng và trung vị số đánh giá, app dẫn đầu cùng % đánh giá nó chiếm, mức tập trung (dominated ≥50%, moderate ≥25%, fragmented).
  - Năm ra mắt trung vị và cũ nhất; số app mới (≤18 tháng), số app cập nhật trong 3 tháng, số app bỏ bê (≥12 tháng).
  - Số app dưới 4,5★, tổng lượt cài (Play), các từ có trong tên của ≥2 đối thủ (`sharedNameWords`), và danh sách gợi ý chiến lược (`tips`).
- `views/idea-detail.tsx` hiển thị phần "Market analysis" dưới bảng đối thủ. Chữ nằm ở `ideas.analysis` (5 ngôn ngữ). Tuổi app tính theo ngày `checked_on`, nên trang cache vẫn khớp dữ liệu.
- Job ý tưởng lưu 10 app đầu cho mỗi ngách (`IDEA_TOP_APPS`). Điểm cơ hội chỉ tính trên 5 app đầu (`IDEA_SCORE_APPS`), để điểm không đổi so với trước và vẫn so sánh được theo thời gian.
