# AppRank

Web app SaaS theo dõi thứ hạng từ khóa của app (và đối thủ) trên **App Store** và **Google Play**.
Kiến trúc, quyết định kỹ thuật và tiến độ: xem [`CLAUDE.md`](./CLAUDE.md).

```
apps/web/         Next.js 15 → Cloudflare Workers (OpenNext)
worker/           Job tra thứ hạng hằng ngày (GitHub Actions)
packages/shared/  Code dùng chung: gói cước, parse link store, quốc gia, kiểu DB
supabase/         Migration SQL (schema + RLS)
```

---

## 1. Chạy ở máy local

Yêu cầu: Node.js 22+, npm 10+.

```bash
npm install
```

```bash
npm run setup
```

`npm run setup` kiểm tra Node, tạo `apps/web/.env.local` và `worker/.env` từ file mẫu (không ghi đè file có sẵn) và in ra những giá trị còn thiếu.
Lấy `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable) và `SUPABASE_SERVICE_ROLE_KEY` (secret) ở Supabase → Project Settings → API Keys. Có thể dùng chung project Supabase thật hoặc tạo project riêng cho dev (chạy các file `supabase/migrations/*.sql` theo thứ tự 0001 → 0009 trong SQL Editor).

Sau khi điền đủ giá trị, chạy:

```bash
npm run dev
```

Mở http://localhost:3000.

Chạy test và kiểm tra kiểu:

```bash
npm test
```

```bash
npm run typecheck
```

Chạy worker tra thứ hạng bằng tay (cần `worker/.env`):

```bash
npm run worker
```

Chạy tay các job dữ liệu (cần `worker/.env`; trong mạng có proxy thêm `NODE_USE_ENV_PROXY=1`):

```bash
npm run charts
```

```bash
npm run rising
```

```bash
npm run rising-ios
```

Trang `/top-charts` cần `charts` chạy trước; `/rising-apps` cần `charts` rồi tới `rising` / `rising-ios`; `/ideas` cần `ideas`. Không có dữ liệu thì các khối đó tự ẩn hoặc báo trống.

So tay thứ hạng với App Store / Google Play (nên làm với vài từ khóa thật trước khi bán):

```bash
npm run check -w @aso/worker -- ios "photo editor" us 310633997
```

```bash
npm run check -w @aso/worker -- android "photo editor" us com.example.app
```

---

## 2. Deploy từng bước

### Bước 1 — Supabase (database + đăng nhập)

1. Tạo project mới tại https://supabase.com, **region: Southeast Asia (Singapore)**.
2. **SQL Editor** → dán toàn bộ `supabase/migrations/0001_init.sql` → **Run**.
   (Hoặc dùng Supabase CLI: `supabase link` rồi `supabase db push`.)
3. **Authentication → URL Configuration**
   - Site URL: `https://yourdomain.com`
   - Redirect URLs: thêm `https://yourdomain.com/auth/callback` và `http://localhost:3000/auth/callback`
4. **Authentication → Emails → SMTP Settings**: bật Custom SMTP dùng Resend
   (host `smtp.resend.com`, port `465`, user `resend`, password = Resend API key).
   Email mặc định của Supabase chỉ gửi được vài email/giờ — **không đủ cho người dùng thật**.
5. (Nên làm) **Authentication → Emails → Templates → Magic Link**: đổi link thành
   ```
   {{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email
   ```
   để link đăng nhập mở được trên thiết bị khác (vd đăng ký trên máy tính, bấm link trên điện thoại).
6. **Project Settings → API Keys**: lấy **Publishable key** (`sb_publishable_…`) và **Secret key** (`sb_secret_…`).
   Dùng key mới, không dùng legacy `anon` / `service_role` (Supabase bỏ key legacy vào đầu 2027).
   Biến môi trường vẫn giữ tên cũ: `NEXT_PUBLIC_SUPABASE_ANON_KEY` = publishable key, `SUPABASE_SERVICE_ROLE_KEY` = secret key.

### Bước 2 — Resend (email)

1. Tạo tài khoản https://resend.com → **Domains** → thêm tên miền → thêm các bản ghi DNS (trong Cloudflare).
2. Tạo **API key**.
3. Địa chỉ gửi, vd `AppRank <alerts@yourdomain.com>`.

### Bước 3 — GitHub (job hằng ngày)

Repo → **Settings → Secrets and variables → Actions**:

| Loại | Tên | Giá trị |
|---|---|---|
| Secret | `NEXT_PUBLIC_SUPABASE_URL` | Project URL của Supabase |
| Secret | `SUPABASE_SERVICE_ROLE_KEY` | Secret key `sb_secret_…` |
| Secret | `RESEND_API_KEY` | Resend API key |
| Secret | `ALERT_FROM_EMAIL` | `AppRank <alerts@yourdomain.com>` |
| Variable | `NEXT_PUBLIC_SITE_URL` | `https://yourdomain.com` |

Job `Daily rank check` chạy lúc 01:00 UTC mỗi ngày. Chạy tay: tab **Actions → Daily rank check → Run workflow**.

> GitHub tự tắt lịch chạy của repo **public** sau 60 ngày không có commit. Repo private không bị.
> Job chạy lại trong cùng ngày sẽ bỏ qua những từ khóa đã có dữ liệu hôm nay (trừ khi chọn `force`)
> và không gửi email cảnh báo lần 2.

### Bước 4 — Cloudflare Workers (web)

```bash
npx wrangler login
```

Tạo `apps/web/.env.production.local` (không commit) với các biến **`NEXT_PUBLIC_*`** — chúng được nhúng lúc build:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
NEXT_PUBLIC_LS_CHECKOUT_URL=https://yourstore.lemonsqueezy.com/buy/...
```

Đặt secret (chỉ cần 1 lần):

```bash
cd apps/web && npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
```

```bash
cd apps/web && npx wrangler secret put LEMONSQUEEZY_WEBHOOK_SECRET
```

Deploy:

```bash
npm run deploy
```

Thử trên runtime Workers ở local trước khi deploy (cần `apps/web/.dev.vars`, xem `.dev.vars.example`):

```bash
npm run preview -w @aso/web
```

**Đang dùng — GitHub Actions** (`.github/workflows/deploy.yml`): thêm secret `CLOUDFLARE_API_TOKEN` (template *Edit Cloudflare Workers*);
mỗi lần push `main` có thay đổi web sẽ tự deploy. Sửa `CLOUDFLARE_ACCOUNT_ID` / URL trong file nếu đổi tài khoản.

**Cách khác — Cloudflare tự build từ GitHub (không cần token):** Cloudflare dashboard → **Workers & Pages → Create → Import a repository**
→ chọn `aso-tracker`. Project name `aso-tracker`; Root directory `/`; Build command `npm run cf:build`;
Deploy command `npm run cf:deploy`; thêm các biến `NEXT_PUBLIC_*` ở **Build variables**. Sau đó Settings → Variables and Secrets
thêm secret `SUPABASE_SERVICE_ROLE_KEY`, `LEMONSQUEEZY_WEBHOOK_SECRET`. Mỗi lần push `main` sẽ tự deploy.

### Bước 5 — Tên miền

1. Mua tên miền ở Cloudflare Registrar.
2. Workers → `aso-tracker` → **Settings → Domains & Routes → Add → Custom domain** → `yourdomain.com`.
3. Bật **Web Analytics** cho tên miền (miễn phí, không cookie).

### Bước 6 — Lemon Squeezy (thanh toán)

Làm ở **Test mode** trước.

1. Tạo store → **Products → New product** "Pro", kiểu **Subscription**, $9/tháng (có thể thêm variant năm).
2. Product → **Share** → copy checkout link → đặt vào `NEXT_PUBLIC_LS_CHECKOUT_URL` → deploy lại.
3. **Settings → Webhooks → +**
   - URL: `https://yourdomain.com/api/webhooks/lemonsqueezy`
   - Signing secret: chuỗi ngẫu nhiên dài → cũng đặt vào `LEMONSQUEEZY_WEBHOOK_SECRET` (bước 4)
   - Events: `subscription_created`, `subscription_updated`, `subscription_cancelled`, `subscription_resumed`, `subscription_expired`
4. Thử: đăng nhập → Billing → Upgrade → thanh toán bằng thẻ test → trang Billing phải hiện gói Pro sau vài giây.
5. Khi chạy thật: bật Live mode, tạo lại product/webhook ở Live và cập nhật 2 biến.

### Bước 7 — Trước khi mời người dùng

- [ ] Đổi tên sản phẩm trong `apps/web/src/lib/site.ts` (đang là "AppRank").
- [ ] Sửa email liên hệ trong `/privacy` và `/terms`, **nhờ luật sư xem lại** (xem CLAUDE.md §12).
- [ ] Chạy job tay 1 lần, so tay 3–5 từ khóa với App Store / Google Play trên điện thoại.
- [ ] Thử email cảnh báo (cần 2 ngày dữ liệu; hoặc sửa tay 1 dòng `rankings` hôm qua trong Supabase rồi chạy lại job với `force`).

---

## 3. Biến môi trường

| Biến | Dùng ở | Bí mật? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | web (build), worker | Không |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | web (build) | Không |
| `NEXT_PUBLIC_SITE_URL` | web (build), worker (link trong email) | Không |
| `NEXT_PUBLIC_LS_CHECKOUT_URL` | web (build) | Không |
| `SUPABASE_SERVICE_ROLE_KEY` | worker, webhook | **Có** |
| `LEMONSQUEEZY_WEBHOOK_SECRET` | webhook | **Có** |
| `RESEND_API_KEY` | worker | **Có** |
| `ALERT_FROM_EMAIL` | worker | Không |

Tùy chọn cho worker: `IOS_INTERVAL_MS` (mặc định 3500), `ANDROID_INTERVAL_MS` (2000), `MAX_RUNTIME_MINUTES` (330), `FORCE=1`.
