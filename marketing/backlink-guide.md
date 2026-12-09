# Hướng dẫn làm backlink cho AppRank — từng bước

Đi kèm `launch-kit.md` (chứa sẵn nội dung tiếng Anh để dán). File này nói **làm gì, ở đâu, theo thứ tự nào**.
Tổng thời gian: khoảng 30–45 phút mỗi ngày trong 3 tuần, sau đó 15 phút/ngày để duy trì.

> Giao diện các trang web thay đổi thường xuyên. Nếu tên nút khác với mô tả ở đây, tìm nút có nghĩa tương tự
> ("Submit", "Add product", "Suggest", "Launch"). Nơi nào đòi trả phí để được đăng thì **bỏ qua**, không cần thiết.

---

## Bước 0 — Chuẩn bị (làm 1 lần, ~45 phút)

### 0.1. Một email riêng cho việc đăng ký
Dùng email của bạn hoặc tạo `hello@appranktracker.com` (Cloudflare → domain → **Email** → **Email Routing** → tạo địa chỉ
chuyển tiếp về Gmail của bạn, miễn phí). Nhiều directory tin email tên miền riêng hơn Gmail.

### 0.2. Ảnh
Tạo thư mục trên máy, ví dụ `AppRank-press/`, gồm:

| File | Lấy ở đâu | Kích thước |
|---|---|---|
| `logo-square.png` | `brand/apprank-avatar-gradient.png` trong repo | vuông, ≥ 240×240 |
| `logo.svg` | `brand/apprank-logo.svg` | |
| `1-chart.png` | Mở trang app HabitKit trong dashboard của bạn → chụp phần biểu đồ 90 ngày + bảng từ khóa | 1270×760 |
| `2-competitors.png` | Cùng trang, cuộn tới bảng từ khóa có cột đối thủ | 1270×760 |
| `3-rank-checker.png` | https://appranktracker.com/keyword-rank-checker → gõ "habit tracker", dán link HabitKit → Check → chụp | 1270×760 |
| `4-top-charts.png` | https://appranktracker.com/top-charts/app-store/united-states/all/top-free | 1270×760 |
| `demo.mp4` | `apps/web/public/videos/help/en/1-get-started.mp4` trong repo | |

Cách chụp đúng cỡ trên Chrome: F12 → bấm biểu tượng điện thoại/máy tính bảng (Toggle device toolbar) → chọn **Responsive**,
nhập 1270 × 760 → nút ⋮ → **Capture screenshot**. (Chụp từ trình duyệt của bạn thì icon app hiện đầy đủ.)

### 0.3. Bảng theo dõi
Tạo Google Sheet với các cột: `Ngày | Nơi | Link bài/hồ sơ | Trạng thái (chờ duyệt / đã lên / bị từ chối) | Có link về site? | Ghi chú`.
Mỗi lần đăng xong ghi 1 dòng. Sau 2–3 tuần bạn sẽ biết nơi nào mang lại người dùng.

### 0.4. Đánh dấu link theo nguồn (tùy chọn)
Khi dán link ở các nơi, thêm `?ref=<tên-nơi>`, ví dụ `https://appranktracker.com/?ref=saashub`. Không ảnh hưởng SEO,
nhưng giúp bạn thấy trong thống kê ai đến từ đâu.

---

## Bước 1 — Google Search Console & Bing (ngày 1, ~20 phút) — **làm đầu tiên**

Không có bước này thì không biết backlink nào đã được Google ghi nhận.

### Google Search Console
1. Vào https://search.google.com/search-console → **Add property** → chọn ô **Domain** → nhập `appranktracker.com` → Continue.
2. Google hiện một chuỗi `google-site-verification=...` → bấm **Copy**.
3. Mở tab mới: Cloudflare dashboard → chọn domain `appranktracker.com` → **DNS** → **Records** → **Add record**:
   - Type: `TXT` · Name: `@` · Content: dán chuỗi vừa copy · TTL: Auto → **Save**.
4. Quay lại Search Console → **Verify** (nếu báo chưa thấy, đợi 5–10 phút rồi bấm lại).
5. Menu trái → **Sitemaps** → ô "Add a new sitemap" nhập `sitemap.xml` → **Submit**.
6. Menu trái → **URL Inspection** → dán lần lượt các URL dưới, mỗi URL bấm **Request indexing**:
   - `https://appranktracker.com/`
   - `https://appranktracker.com/keyword-rank-checker`
   - `https://appranktracker.com/help`
   - `https://appranktracker.com/guides`

### Bing Webmaster Tools (cũng phục vụ DuckDuckGo, ChatGPT search)
1. https://www.bing.com/webmasters → đăng nhập → **Import from Google Search Console** (nhanh nhất, tự lấy luôn sitemap).
2. Nếu không dùng import: Add site → chọn xác minh bằng DNS → thêm bản ghi `CNAME` hoặc `TXT` như Bing hướng dẫn, giống bước Google.

Sau 3–7 ngày: Search Console → **Links** cho biết trang nào đang link về.

---

## Bước 2 — Hồ sơ mạng xã hội (ngày 1, ~30 phút)

Hồ sơ này là chỗ để các directory, Product Hunt… link tới, và là chỗ người ta kiểm tra bạn có thật không.

### X / Twitter
1. Tạo tài khoản `@appranktracker` (hoặc gần giống nếu đã có người dùng).
2. Ảnh đại diện: `logo-square.png`. Ảnh bìa: `1-chart.png`.
3. Bio: `Daily keyword rank tracking for App Store & Google Play. Free during beta. Built by an indie dev.`
4. Website: `https://appranktracker.com`
5. Đăng bài đầu tiên (ghim lên đầu):
   > I built AppRank: daily keyword rankings for your app and your competitors on the App Store and Google Play, in 48 countries, with email alerts. Free during the beta.
   > Free App Store rank checker, no sign-up: https://appranktracker.com/keyword-rank-checker
   (đính kèm `demo.mp4`)

### LinkedIn
1. Trên hồ sơ cá nhân: **For Business** → **Create a Company Page** → **Company**.
2. Name: `AppRank` · URL: `apprank` · Website: `https://appranktracker.com` · Industry: `Software Development` · Tagline: tagline trong `launch-kit.md`.
3. Logo: `logo-square.png`. Phần **About**: dán Long description.
4. Trên hồ sơ cá nhân của bạn: thêm kinh nghiệm làm việc "Founder, AppRank" → liên kết tới trang công ty.

---

## Bước 3 — Directory (ngày 2–5, mỗi ngày 2–3 nơi)

Với **mọi** directory, dùng cùng một bộ thông tin trong `launch-kit.md` mục 2 (Name, Tagline, Short description,
Long description, Categories). Chép sẵn ra một file ghi chú để dán cho nhanh.

| Ngày | Nơi | Các bước | Ghi chú |
|---|---|---|---|
| 2 | **AlternativeTo** (alternativeto.net) | Đăng ký → menu tài khoản → **Suggest new application** (hoặc mở trang Appfigures trên AlternativeTo → **Suggest alternative**) → điền tên, website, mô tả, chọn platform **Web**, license **Freemium**, thêm tag `app-store-optimization`, `keyword-tracking` → gửi. Sau khi được duyệt, vào trang Appfigures, AppTweak, Sensor Tower → **Suggest alternative** → chọn AppRank. | Duyệt mất vài ngày. Link từ trang "Alternatives to Appfigures" rất giá trị. |
| 2 | **SaaSHub** (saashub.com) | Đăng ký → **Submit product** → điền thông tin → ở mục alternatives/competitors thêm Appfigures, AppTweak, Sensor Tower, MobileAction. | Có hàng chờ miễn phí; bỏ qua gói trả phí để duyệt nhanh. |
| 3 | **Indie Hackers** (indiehackers.com) | Đăng ký → **Products** → **Add product** → điền thông tin, revenue để `$0`. Sau đó viết 1 bài trong mục chung: "I built a free App Store keyword rank checker — feedback welcome" (dùng nội dung Reddit trong `launch-kit.md` mục 4, viết lại một chút). | Cộng đồng thích câu chuyện thật: tại sao làm, mất bao lâu, khó gì. |
| 3 | **Uneed** (uneed.best) | Đăng ký → **Submit a tool** → chọn ngày ra mắt miễn phí (thường phải xếp hàng vài tuần). | Ngày được lên trang chủ, nhắn bạn bè vào xem. |
| 4 | **Microlaunch** (microlaunch.net) | Đăng ký → **Launch** / **Submit** → điền thông tin + ảnh. | Ra mắt kéo dài cả tháng. |
| 4 | **DevHunt** (devhunt.org) | Đăng nhập bằng GitHub → **Submit your tool** → chọn tuần ra mắt. | Dành cho công cụ dành cho developer, rất hợp. |
| 5 | **BetaList** (betalist.com) | **Submit startup** → điền thông tin. | Hàng chờ miễn phí có thể vài tháng; vẫn nên nộp. |
| 5 | **Product Hunt** (producthunt.com) | Chỉ **tạo tài khoản** và điền hồ sơ cá nhân (ảnh, bio, link X). **Chưa ra mắt.** Bình luận/upvote vài sản phẩm khác mỗi tuần để tài khoản có hoạt động thật. | Tài khoản mới tinh ra mắt sẽ bị hạn chế hiển thị. |

---

## Bước 4 — Reddit (tuần 2)

### 4.1. Chuẩn bị tài khoản (bắt đầu từ tuần 1)
- Dùng tài khoản Reddit cá nhân có tuổi; nếu tài khoản mới, **trong tuần 1 hãy bình luận giúp đỡ thật** 5–10 lần ở
  r/iOSProgramming, r/androiddev, r/AppBusiness (trả lời câu hỏi, không chèn link). Tài khoản 0 karma đăng link sẽ bị xóa tự động.

### 4.2. Lịch đăng (mỗi ngày tối đa 1 subreddit)
| Ngày | Subreddit | Lưu ý |
|---|---|---|
| T2 | r/SideProject | Cho phép giới thiệu dự án. Dùng tiêu đề + nội dung `launch-kit.md` mục 4. |
| T3 | r/iOSProgramming | **Đọc luật** (sidebar/About). Thường chỉ cho tự giới thiệu ở thread riêng hoặc ngày cố định — đăng đúng chỗ đó. |
| T4 | r/indiehackers | Kể câu chuyện + link công cụ miễn phí. |
| T5 | r/AppBusiness | Nhấn vào giá trị cho người làm app (theo dõi thứ hạng, đối thủ). |
| T6 | r/androiddev | Chỉ khi luật cho phép; nhấn mạnh có Google Play. |

### 4.3. Khi đăng
- Đăng khoảng **20:00–22:00 giờ Việt Nam** (sáng sớm ở Mỹ) để người Mỹ thức dậy là thấy.
- Ở lại 2 giờ đầu trả lời mọi bình luận. Ai chê → cảm ơn, hỏi thêm, sửa nếu đúng, rồi báo lại "đã sửa".
- Không nhờ người khác upvote (Reddit phát hiện và khóa).

---

## Bước 5 — Show HN (tuần 2, một ngày từ thứ Ba đến thứ Năm)

1. Đăng ký tài khoản news.ycombinator.com trước vài ngày, bình luận vài bài cho có lịch sử.
2. Đăng vào khoảng **20:00–21:00 giờ Việt Nam** (8–9 giờ sáng giờ miền Đông Mỹ).
3. **Submit** → Title: tiêu đề trong `launch-kit.md` mục 5 (bắt đầu bằng `Show HN:`) → URL: `https://appranktracker.com/keyword-rank-checker`
   (HN thích thứ dùng thử được ngay không cần đăng ký) → Text: để trống, rồi **ngay sau khi đăng**, viết bình luận đầu tiên
   bằng nội dung "text" trong `launch-kit.md`.
4. Trả lời mọi câu hỏi kỹ thuật thẳng thắn (độ chính xác của iTunes API, cách gom nhóm request…). HN đánh giá cao sự trung thực.
5. Không nhờ upvote — HN phạt rất nặng.

---

## Bước 6 — Product Hunt (tuần 3)

### Một tuần trước
1. Product Hunt → **Submit** → **New product** → điền tên, tagline (≤ 60 ký tự), link, topics: `Developer Tools`, `Analytics`, `Marketing`.
2. Gallery: 4 ảnh 1270×760 ở bước 0.2. Video: tải `demo.mp4` lên YouTube (Unlisted cũng được) và dán link.
3. Chọn ngày ra mắt: **thứ Ba, thứ Tư hoặc thứ Năm**, giờ **00:01 Pacific** (≈ 15:01 giờ Việt Nam mùa đông).
4. Nhắn 10–20 người quen là dev: "Thứ X mình ra mắt trên Product Hunt, nếu thấy hữu ích thì vào **thử và bình luận thật** nhé."
   Không xin "upvote giúp" hàng loạt.

### Ngày ra mắt
1. 15:01: bài lên → đăng ngay **maker comment** trong `launch-kit.md` mục 6.
2. Chia sẻ link trên X, LinkedIn, Indie Hackers.
3. Ngồi trực trả lời bình luận suốt buổi chiều và tối (người Mỹ hoạt động đến ~14:00 hôm sau giờ VN).

---

## Bước 7 — Newsletter & bài viết khách (tuần 3 trở đi)

### Gửi công cụ miễn phí cho newsletter
Tìm trang "Submit a link" / "Contact" của các newsletter cho dev mobile, ví dụ **iOS Dev Weekly**, **Android Weekly**,
**Indie Dev Monday**, **SwiftLee Weekly**. Mẫu thư (ngắn, không năn nỉ):

> Subject: Free tool for your readers: App Store keyword rank checker
>
> Hi <tên>,
> I'm an indie developer and I built a free, no-sign-up App Store keyword rank checker:
> https://appranktracker.com/keyword-rank-checker
> You type a keyword and a country and it shows the top 200 apps with your app highlighted. It runs in the browser
> against Apple's public search API.
> If it fits a future issue, I'd be grateful for a mention. Either way, thanks for the newsletter.
> <Tên bạn>

### Đề nghị viết bài khách (guest post)
Tìm blog về indie dev / marketing app nhận bài khách (tìm Google: `"write for us" app marketing`, `"guest post" ASO`).
Đề xuất 1 chủ đề cụ thể, viết **bài mới** dựa trên `/guides` (không copy nguyên văn):

> Subject: Guest post idea: why app keyword rankings drop (and what to check first)
>
> Hi <tên>, I run AppRank, a keyword rank tracker for indie app developers. I'd like to write a practical piece for
> <tên blog>: a checklist for diagnosing a sudden drop in App Store / Google Play keyword rankings, with real examples.
> ~1,200 words, original, no promotion beyond a short author bio link. Would that be useful for your readers?

---

## Bước 8 — Duy trì hằng ngày (15 phút)

1. Tìm trên Reddit và Indie Hackers các câu hỏi: `app ranking dropped`, `track app keywords`, `ASO tool`, `app store keyword`.
   (Reddit: dùng ô tìm kiếm, sắp xếp **New**.)
2. Trả lời **đầy đủ ngay trong bình luận**. Chỉ thêm link khi nó thật sự bổ sung, ví dụ:
   - Hỏi về trường từ khóa 100 ký tự → link `https://appranktracker.com/guides/app-store-keyword-field`
   - Hỏi vì sao tụt hạng → `https://appranktracker.com/guides/why-app-ranking-dropped`
   - Hỏi cách xem hạng hiện tại → `https://appranktracker.com/keyword-rank-checker`
3. Tối đa khoảng 1 link trên 5 câu trả lời. Phần còn lại chỉ giúp đỡ — đó là thứ làm tài khoản của bạn được tin.

---

## Không nên làm

- **Mua backlink** (Fiverr "1000 backlinks", PBN, "DA 50+ guest post $20"): Google phạt, có thể mất luôn thứ hạng hiện có.
- Spam link vào bình luận blog, forum không liên quan.
- Đăng cùng một nội dung ở nhiều nơi trong một ngày.
- Tạo nhiều tài khoản để tự upvote/bình luận.

---

## Kiểm tra kết quả (mỗi thứ Hai, 10 phút)

1. Search Console → **Links** → **Top linking sites**: số domain link về tăng chưa.
2. Search Console → **Performance** → tab **Pages**: trang nào bắt đầu có lượt hiển thị (`/keyword-rank-checker`, `/guides/...`, `/compare/...`).
3. Bảng theo dõi ở bước 0.3: điền trạng thái các nơi đang chờ duyệt.
4. Supabase → bảng `profiles`: số người đăng ký mới trong tuần.

Mục tiêu hợp lý sau 1 tháng: 15–25 domain link về, trang công cụ miễn phí bắt đầu có lượt hiển thị trên Google, 20–50 người đăng ký thử.
