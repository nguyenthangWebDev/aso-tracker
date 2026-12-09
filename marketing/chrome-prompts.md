# Đăng backlink bằng Claude in Chrome — danh sách trang + câu lệnh dán sẵn

Cách dùng:
1. Mở Chrome, **tự đăng nhập** trang cần đăng (Claude không nên tạo tài khoản, nhập mật khẩu hay giải captcha thay bạn).
2. Mở link ở cột "Mở trang", bật Claude in Chrome, dán **Khối thông tin chung** (mục A) một lần, rồi dán câu lệnh của trang đó.
3. Claude điền form và **dừng trước nút gửi cuối cùng** → bạn xem lại rồi tự bấm gửi.
4. Ghi kết quả vào bảng theo dõi (xem `backlink-guide.md` bước 0.3).

Link "Mở trang" là trang nộp bài theo hiểu biết đến cuối 2026; nếu link báo lỗi, mở trang chủ và bảo Claude tìm nút Submit.

---

## A. Khối thông tin chung (dán đầu mỗi phiên)

```
Đây là thông tin sản phẩm của tôi, dùng nguyên văn khi điền form:
- Name: AppRank
- Website: https://appranktracker.com
- Tagline (≤60 ký tự): Daily keyword rank tracking for App Store & Google Play
- Short description: Track where your app and your competitors rank for every keyword on the App Store and Google Play, in 48 countries. Daily checks, charts and email alerts.
- Long description: AppRank is a simple keyword rank tracker for indie app developers. Add your app with a store link, choose the keywords and countries you care about, and add up to five competitors. Every day AppRank checks the App Store and Google Play search results and records where each app ranks. You get 30- and 90-day charts, a side-by-side comparison with competitors, and an email when a rank moves by five places or enters or leaves the top 10. It's free during the public beta. There's also a free App Store keyword rank checker (no sign-up) and practical ASO guides on the site.
- Free tool: https://appranktracker.com/keyword-rank-checker
- Help + demo videos: https://appranktracker.com/help
- Pricing: Free (public beta); paid plan later. Pricing page: https://appranktracker.com/pricing
- Platform: Web app
- Categories/tags: App Store Optimization, ASO, Mobile app marketing, Developer tools, Analytics
- Alternatives/competitors: Appfigures, AppTweak, Sensor Tower, Astro, MobileAction
Quy tắc: không tạo tài khoản, không nhập mật khẩu, không trả tiền, không chọn gói trả phí.
Nếu trang đòi trả phí để đăng thì dừng và báo tôi. Điền xong thì DỪNG trước nút gửi cuối cùng để tôi kiểm tra.
Ô nào cần ảnh/logo thì báo tôi tự tải lên.
```

---

## B. Danh sách trang theo thứ tự

| # | Ngày | Trang | Mở trang |
|---|---|---|---|
| 1 | 1 | Google Search Console | https://search.google.com/search-console |
| 2 | 1 | Bing Webmaster Tools | https://www.bing.com/webmasters |
| 3 | 2 | AlternativeTo | https://alternativeto.net |
| 4 | 2 | SaaSHub | https://www.saashub.com/submit |
| 5 | 3 | Indie Hackers (product) | https://www.indiehackers.com/products |
| 6 | 3 | Uneed | https://www.uneed.best/submit-a-tool |
| 7 | 4 | Microlaunch | https://microlaunch.net |
| 8 | 4 | DevHunt | https://devhunt.org |
| 9 | 5 | BetaList | https://betalist.com/submit |
| 10 | 8 | Reddit r/SideProject | https://www.reddit.com/r/SideProject/submit |
| 11 | 9–11 | Show HN | https://news.ycombinator.com/submit |
| 12 | 15+ | Product Hunt | https://www.producthunt.com/posts/new |

---

## C. Câu lệnh cho từng trang

### 1. Google Search Console
```
Thêm property loại "Domain" cho appranktracker.com. Khi Google đưa chuỗi TXT xác minh, hiển thị cho tôi và dừng lại.
```
Sau đó bạn mở tab Cloudflare → appranktracker.com → DNS → Records, rồi dán tiếp:
```
Thêm bản ghi DNS: Type TXT, Name @, Content = chuỗi google-site-verification vừa có, TTL Auto. Dừng trước nút Save.
```
Quay lại Search Console:
```
Bấm Verify. Nếu thành công: vào Sitemaps, nộp "sitemap.xml". Rồi vào URL Inspection, lần lượt kiểm tra và bấm Request indexing cho:
https://appranktracker.com/ , https://appranktracker.com/keyword-rank-checker , https://appranktracker.com/help , https://appranktracker.com/guides
```

### 2. Bing Webmaster Tools
```
Thêm site bằng tùy chọn "Import from Google Search Console" cho appranktracker.com. Nếu cần tôi cấp quyền Google thì dừng để tôi tự bấm.
```

### 3. AlternativeTo
```
Tìm cách thêm một ứng dụng mới (thường là "Suggest new application" trong menu tài khoản hoặc trang "Add app").
Điền bằng thông tin trên: platform Web, license Freemium (hoặc Free), tags app-store-optimization, keyword-tracking, aso.
Dừng trước nút gửi.
```
Khi AppRank đã được duyệt (vài ngày sau):
```
Mở trang Appfigures trên AlternativeTo, tìm "Suggest alternative", chọn AppRank. Làm tương tự cho AppTweak và Sensor Tower.
Dừng trước mỗi lần gửi.
```

### 4. SaaSHub
```
Nộp sản phẩm mới bằng thông tin trên. Ở phần alternatives/competitors thêm Appfigures, AppTweak, Sensor Tower, MobileAction.
Chọn hàng chờ miễn phí, không chọn gói trả phí. Dừng trước nút gửi.
```

### 5. Indie Hackers
```
Thêm product mới: name, website, tagline, description như trên; revenue $0; không bật Stripe verification.
Dừng trước nút lưu.
```
Bài giới thiệu (đăng sau khi có product):
```
Tạo bài viết mới, tiêu đề: "I built a free App Store keyword rank checker — feedback welcome"
Nội dung:
I'm an indie developer and I kept checking my app's keyword rankings by hand on my phone, which is slow and personalised.
So I built a small free tool: type a keyword, pick a country, optionally paste your App Store link, and it shows the top 200 apps for that search with your app highlighted: https://appranktracker.com/keyword-rank-checker
It runs in your browser against Apple's public iTunes Search API, so there's no sign-up.
I'm also building daily tracking for App Store and Google Play with competitor charts and email alerts (free during the beta): https://appranktracker.com
What would you want from a tool like this? I'll answer every comment.
Dừng trước nút đăng.
```

### 6. Uneed
```
Nộp công cụ mới bằng thông tin trên. Chọn ngày ra mắt miễn phí sớm nhất (không trả phí để nhảy hàng). Dừng trước nút gửi.
```

### 7. Microlaunch
```
Tạo launch mới bằng thông tin trên, chọn gói miễn phí. Dừng trước nút gửi.
```

### 8. DevHunt
```
Nộp công cụ mới bằng thông tin trên (category: developer tools / analytics), chọn tuần ra mắt miễn phí sớm nhất. Dừng trước nút gửi.
```

### 9. BetaList
```
Nộp startup mới bằng thông tin trên, chọn hàng chờ miễn phí. Dừng trước nút gửi.
```

### 10. Reddit — r/SideProject
Trước khi đăng: đọc luật subreddit (Claude có thể tóm tắt giúp).
```
Đọc luật của subreddit này (sidebar / About) và tóm tắt cho tôi xem có cho tự giới thiệu dự án không.
Nếu được: tạo bài dạng Text, tiêu đề "I built a free App Store keyword rank checker (top 200 results, 48 countries, no sign-up)",
nội dung:
Hi all, I'm an indie developer and I kept checking my app's keyword rankings by hand on my phone, which is slow and personalised. So I built a small free tool: type a keyword, pick a country, optionally paste your App Store link, and it shows the top 200 apps for that search with your app highlighted.
It runs entirely in your browser against Apple's public iTunes Search API, so there's nothing to sign up for: https://appranktracker.com/keyword-rank-checker
Caveat: the API order can differ slightly from what you see in the App Store app, so treat it as a trend signal.
I'm also building daily tracking with competitor charts and email alerts (free during the beta) if you need history. Happy to hear what's missing or wrong. I'll answer every comment.
Chọn flair phù hợp nếu bắt buộc. Dừng trước nút Post.
```
Các ngày sau: đổi link thành `https://www.reddit.com/r/<tên>/submit` cho r/indiehackers, r/AppBusiness, r/iOSProgramming, r/androiddev
(dùng cùng câu lệnh; nhiều nơi chỉ cho tự giới thiệu trong thread riêng — khi đó bảo Claude tìm thread đó và bình luận vào đó).

### 11. Show HN
```
Điền form submit: title "Show HN: AppRank – daily keyword rank tracking for App Store and Google Play",
url https://appranktracker.com/keyword-rank-checker, để trống ô text. Dừng trước nút submit.
```
Ngay sau khi bạn bấm submit, mở bài vừa đăng và dán:
```
Viết bình luận đầu tiên dưới bài này với nội dung:
Hi HN, I'm the developer of AppRank. It tracks where mobile apps rank for search keywords on the App Store and Google Play, once a day, in 48 countries, and emails you when a rank moves.
How it works: a scheduled job groups every (store, keyword, country) that users track, runs one search per group (iTunes Search API for iOS, a Google Play scraper for Android) at a polite rate, and writes the positions to Postgres. The web app is Next.js on Cloudflare Workers; public pages are static/ISR.
The link above is a free in-browser App Store rank checker that needs no account. Daily tracking is free during the beta: https://appranktracker.com
I'd love feedback on accuracy and on what indie developers actually need from ASO tools.
Dừng trước nút gửi bình luận.
```

### 12. Product Hunt (tuần 3, sau khi tài khoản đã có hoạt động)
```
Tạo product mới: name AppRank, tagline như trên, link https://appranktracker.com, description = Short description,
topics: Developer Tools, Analytics, Marketing. Pricing: Free. Ở phần media, báo tôi tự tải 4 ảnh và link video YouTube.
Lên lịch ra mắt ngày [THỨ BA/TƯ/NĂM CỤ THỂ] lúc 12:01 AM Pacific. Dừng trước nút schedule.
```
Maker comment: dùng `launch-kit.md` mục 6, đăng ngay khi bài lên.

---

## D. Lưu ý khi dùng Claude in Chrome

- Captcha, đăng nhập, xác minh email: **bạn tự làm**.
- Đọc lại mọi thứ Claude điền trước khi bấm gửi — đặc biệt category, giá (phải là Free) và link.
- Không bảo Claude upvote, tạo nhiều tài khoản hay bình luận hàng loạt: các trang này khóa tài khoản vì việc đó.
- Mỗi ngày làm 2–3 trang là đủ; làm dồn một lúc dễ bị đánh dấu spam.
