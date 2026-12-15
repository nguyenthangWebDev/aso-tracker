# Reddit: bài đăng và hướng dẫn đăng chi tiết cho AppRank

Gồm 3 phần: (1) nguyên tắc, (2) các bài viết sẵn để dán, (3) quy trình đăng và xử lý bình luận.
Bài viết bằng tiếng Anh vì các subreddit này nói tiếng Anh. Phần hướng dẫn bằng tiếng Việt.

> **Lưu ý quan trọng:** luật từng subreddit thay đổi thường xuyên và mình không thể xem Reddit từ môi trường làm việc,
> nên các mục "luật" dưới đây là điều thường gặp, **chưa được kiểm chứng**. Trước khi đăng ở bất kỳ nơi nào,
> hãy mở subreddit → **About / Rules** và đọc từng dòng. Nếu luật cấm tự quảng cáo, đừng đăng.
> Bài đăng bị xóa không có hại gì, nhưng bị cấm khỏi subreddit thì mất hẳn kênh đó.

---

## 1. Nguyên tắc (đọc trước)

1. **Giúp trước, giới thiệu sau.** Tỷ lệ tham khảo: 9 bình luận hữu ích mới có 1 bài giới thiệu sản phẩm của mình.
2. **Luôn nói rõ bạn là người làm ra công cụ** ("I built…"). Giấu điều này là cách nhanh nhất bị chê và bị cấm.
3. **Đăng thứ có giá trị riêng**, không chỉ là link: dữ liệu, công cụ dùng ngay không cần đăng ký, hoặc bài học thật.
4. **Một subreddit mỗi ngày**, nội dung viết lại cho từng nơi. Không dán cùng một bài ở nhiều nơi (Reddit coi là spam).
5. **Không nhờ ai upvote**, không dùng nhiều tài khoản, không mua upvote. Reddit phát hiện được và khóa cả tài khoản lẫn domain.
6. **Chỉ nói điều đúng.** Dữ liệu của site là ước tính (xem mục 2.2 về các điều phải ghi rõ).

---

## 2. Các bài viết

### 2.1. Bài A: công cụ miễn phí (r/SideProject, r/AppBusiness, r/indiehackers)

**Title (chọn một):**
- `I built a free App Store keyword rank checker (top 200 results, 48 countries, no sign-up)`
- `Show r/SideProject: free tool that shows where your app ranks for any App Store keyword`

**Body:**
```
Hi all, I'm an indie developer. I used to check my app's keyword rankings by searching on my phone,
which is slow and personalised to my account, so I built a small tool for it.

Type a keyword, pick a country, optionally paste your App Store link, and it shows the top 200 apps
for that search with yours highlighted. It runs in your browser against Apple's public iTunes Search API,
so there's nothing to sign up for:

https://appranktracker.com/keyword-rank-checker

Known limits: the API order can differ slightly from what you see in the App Store app, so treat it as a
trend signal rather than gospel. Google Play isn't covered by the free checker.

If you want history, I'm also building daily tracking with competitor charts and email alerts
(free during the beta). Feedback welcome: what's missing, what's wrong, what would make this useful for you?
I'll reply to every comment.
```

**Nên kèm:** 1 ảnh chụp kết quả (xem `backlink-guide.md` mục 0.2), tối đa 1–2 link.

---

### 2.2. Bài B: bài dữ liệu (r/androiddev, r/AppBusiness, r/gamedev; thường được đón nhận tốt hơn bài giới thiệu công cụ)

Số liệu lấy từ trang https://appranktracker.com/rising-apps/opportunities **ngày 15/12/2026**.
Trước khi đăng, mở lại trang để cập nhật số, và đừng đổi câu về mẫu nhỏ.

**Title:**
`I analysed the 1–2★ reviews of fast-growing new apps: ads were the #1 complaint in puzzle and casual games`

**Body:**
```
I run a small ASO tool and wanted to see what actually disappoints users of apps that are growing fast
(released in the last year, 10K+ installs on Google Play / 100+ ratings on the App Store).
I classified recent 1–2★ reviews with simple keyword rules, then compared categories.

Some results (Google Play, share of 1–2★ reviews that mention the topic):

- Puzzle games: ads 57% (1,060 low-star reviews, 6 apps)
- Casual games: ads 47% (715 reviews, 5 apps)
- Education: ads 30% (459 reviews, 3 apps)
- Finance: login problems 20%, bugs 16% (230 reviews, 2 apps)
- Entertainment: price complaints 15% (1,446 reviews, 10 apps)

On the App Store the same pattern shows up in games (ads 52%, 957 reviews, 17 apps).

How to read this, honestly:
- It's a small, recent sample of fast-growing apps, not the whole store.
- Classification is fixed keyword rules (no AI), so a review can match several topics and some will be missed.
- It's a signal for research, not a survey.

The takeaway I find useful: in a few categories an "ad-light" or fairly priced alternative is an obvious
selling point, while in others (finance, shopping) the pain is login and bugs, which is more of an
engineering problem than a monetisation one.

Full table by category and store (free, no sign-up):
https://appranktracker.com/rising-apps/opportunities

Happy to share the method. What would you want to see added? (Categories, other pain topics, longer time window?)
```

**Vì sao bài này tốt hơn:** người đọc nhận được thông tin trước, link chỉ là nguồn. Phải có câu "How to read this" để không bị
bắt bẻ. Nếu số trên trang đổi, sửa lại cho khớp.

---

### 2.3. Bài C: hỏi cộng đồng (r/iOSProgramming, r/androiddev — dùng khi luật cấm tự quảng cáo)

Nếu subreddit không cho đăng sản phẩm của mình, đừng đăng bài A. Có hai cách an toàn:

**Cách 1: nhắn mod trước** (qua "Message the mods"):
```
Hi mods, I built a free tool for checking App Store keyword rankings (browser-only, no sign-up, no ads).
Would it be OK to post it, and if so, in which thread or on which day? If not allowed, no problem.
```
Nhiều subreddit có thread tự giới thiệu hằng tuần. Chỉ đăng ở đó nếu mod đồng ý hoặc luật nêu rõ.

**Cách 2: bài hỏi thật, không link**
```
Title: How do you track your app's keyword rankings day to day?

I'm curious how other indie devs handle this. I've been using a mix of manual checks and a script,
and I'm not sure how much to trust the iTunes Search API order vs what users actually see.
What do you use, and how often do you check? Anything you stopped bothering with?
```
Sau đó trả lời bình luận. Chỉ nhắc đến công cụ của bạn nếu có người hỏi hoặc khi thật sự liên quan, và nói rõ bạn là tác giả.

---

## 3. Chuẩn bị tài khoản (làm từ trước 1–2 tuần)

1. Dùng tài khoản Reddit có tuổi. Tài khoản mới tinh với 0 karma đăng link thường bị tự động xóa.
2. Mỗi ngày 10 phút: tìm bài hỏi về ASO, ra mắt app, chọn từ khóa ở r/iOSProgramming, r/androiddev, r/AppBusiness, r/SideProject
   và **trả lời hữu ích, không chèn link**. Mục tiêu 5–10 bình luận có upvote trước khi đăng bài đầu.
3. Bật tên người dùng thật hoặc rõ ràng; ghi vào bio "indie dev, building AppRank" để minh bạch.
4. Kiểm tra tài khoản có bị shadow-ban không: mở một cửa sổ ẩn danh, vào hồ sơ của bạn, xem bài/bình luận còn hiện không.

---

## 4. Quy trình đăng từng bước

1. **Đọc luật**: subreddit → About → Rules (cả sidebar và các thread ghim). Ghi lại: có cho tự giới thiệu không, ngày nào, cần flair nào.
2. **Chọn flair** bắt buộc nếu có (ví dụ "Show & Tell", "Self-promotion", "Showcase").
3. **Thời điểm**: khoảng **20:00–22:00 giờ Việt Nam** (sáng sớm ở Mỹ), từ thứ Ba đến thứ Năm.
4. **Đăng bài**: dán tiêu đề, nội dung, đính ảnh nếu luật cho. Dùng link thuần `https://appranktracker.com/...`;
   thêm `?ref=reddit-sideproject` nếu muốn đo nguồn (đổi phần sau dấu `-` theo subreddit).
5. **Ở lại 2 giờ đầu** và trả lời mọi bình luận trong vòng vài phút. Đây là thời gian quyết định bài có lên hay chìm.
6. **Ghi vào bảng theo dõi**: ngày, subreddit, link bài, kết quả (upvote, bình luận, có bị xóa không).
7. **Chờ 24 giờ** rồi mới cân nhắc subreddit tiếp theo.

### Lịch gợi ý

| Ngày | Subreddit | Bài | Ghi chú |
|---|---|---|---|
| Thứ Ba | r/SideProject | A | Thường cho giới thiệu dự án |
| Thứ Tư | r/AppBusiness | B | Nhấn vào dữ liệu, không nhấn vào công cụ |
| Thứ Năm | r/androiddev | B (viết lại một chút) hoặc C | Chỉ khi luật cho phép |
| Tuần sau | r/iOSProgramming | C | Nhắn mod trước |
| Tuần sau | r/indiehackers | A kể câu chuyện làm sản phẩm | Chia sẻ bài học, không chỉ link |

---

## 5. Trả lời bình luận thường gặp

| Bình luận | Cách trả lời gợi ý |
|---|---|
| "Is this accurate?" | `Good question. It uses Apple's public iTunes Search API, whose order can differ slightly from the in-app search (which is also personalised). I'd treat it as a trend signal, and it's most reliable for comparing the same keyword over time.` |
| "Why not just use Sensor Tower / AppTweak?" | `Those are great and much deeper (keyword volumes, estimates, etc.). This is a lighter and cheaper option for indie devs who mostly want daily ranks plus competitors. There's an honest comparison here if useful: https://appranktracker.com/compare` |
| "Is the data real?" (bài B) | `It's real public data: the store charts and recent public reviews, classified by keyword rules. The page explains the method and the limits.` |
| "Self-promo!" | `Fair point, I should say I built it. I'm happy to remove the post if it breaks the rules, just tell me.` Không cãi. Nếu mod yêu cầu xóa thì xóa. |
| "Does it do Google Play?" | `The free checker is App Store only. The tracker supports both stores.` |
| Góp ý đúng (bug, thiếu tính năng) | Cảm ơn, nói sẽ xem. Khi sửa xong, quay lại bình luận: `Fixed this, thanks.` |
| Lời lẽ gay gắt | Trả lời một lần, lịch sự, rồi bỏ qua. Không đáp trả. |

---

## 6. Nếu bài bị xóa hoặc không ai phản hồi

- **Bị xóa bởi bộ lọc tự động:** thường do tài khoản mới hoặc link bị chặn. Nhắn mod hỏi lý do, đừng đăng lại ngay.
- **Bị xóa bởi mod:** đọc lý do, không tranh luận, đừng đăng lại ở đó.
- **0 upvote sau vài giờ:** không sao. Đừng "bump" hay đăng lại cùng ngày. Thử viết lại tiêu đề và đăng ở subreddit khác vào ngày sau.
- **Bị gắn "spam":** dừng đăng link ở Reddit 1–2 tuần, chỉ bình luận hữu ích.

---

## 7. Đo kết quả

- Cloudflare Web Analytics → Referrers: lượt truy cập từ `reddit.com`.
- Nếu dùng `?ref=`: xem trong thống kê trang đích.
- Search Console → Links: backlink từ Reddit là `nofollow`, ít giá trị SEO trực tiếp. Giá trị chính là **người dùng thật**,
  phản hồi, và việc các blog/newsletter nhìn thấy bài rồi link về. Đừng đánh giá Reddit chỉ bằng số backlink.

## 8. Không nên làm

- Không đăng cùng nội dung lên nhiều subreddit trong một giờ.
- Không dùng tài khoản phụ để tự upvote hoặc tự bình luận khen.
- Không nói quá ("the best", "10x better"). Chỉ nói điều kiểm chứng được.
- Không chèn link vào mọi bình luận.
- Không đăng bài B nếu số liệu trên trang đã khác nhiều so với bài.
