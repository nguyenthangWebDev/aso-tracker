# Việc SEO làm tay cho appranktracker.com

Phần tự động (sitemap, canonical, hreflang, JSON-LD, IndexNow sau mỗi lần deploy) đã có sẵn trong code.
File này chỉ gồm việc cần người làm, vì cần đăng nhập Google/Bing hoặc cần quyết định.
Sitemap hiện có 735 URL tại https://appranktracker.com/sitemap.xml.

## A. Làm một lần (30 phút)

1. **Search Console**: thêm property loại "Domain" `appranktracker.com`, xác minh bằng bản ghi DNS TXT trong Cloudflare.
2. **Gửi sitemap**: Search Console > Sitemaps > nhập `sitemap.xml`. Kiểm tra trạng thái "Thành công".
3. **Bing Webmaster Tools**: đăng nhập bằng Google, nhập site (xác minh bằng DNS hoặc import từ Search Console), gửi cùng sitemap.
4. **Cloudflare Web Analytics**: bật nếu chưa có, để xem trang nào có người vào.
5. **Bật thông báo email** của Search Console (lỗi index, thủ công, bảo mật).

## B. Mỗi tuần (15 phút)

1. Search Console > **Pages (Indexing)**: ghi lại số URL "Indexed" và "Not indexed". Mục tiêu là số Indexed tăng dần.
2. Xem nhóm lý do chưa index:
   - "Crawled – currently not indexed": nội dung bị coi là mỏng hoặc trùng. Ghi lại mẫu URL (chart, idea, trang app).
   - "Discovered – currently not indexed": Google chưa kịp thu thập, thường tự hết khi site có thêm liên kết.
   - "Duplicate" / "Alternate page with proper canonical": bình thường với bản dịch, chỉ báo động khi trang chính bị loại.
3. **Performance**: xem 10 truy vấn và 10 trang có nhiều hiển thị nhất. Trang nào có hiển thị cao mà CTR dưới 2% thì sửa title và description.
4. **Core Web Vitals** và **Mobile usability**: nếu có mục màu đỏ, báo lại để sửa.
5. Mở https://github.com/nguyenthangWebDev/aso-tracker/actions và kiểm tra các job hằng ngày xanh (top charts, rising, rank check). Job đỏ nghĩa là trang thiếu dữ liệu mới.

## C. Mỗi tháng (1 giờ)

1. **Xin backlink**: làm theo `marketing/backlink-guide.md` và `marketing/launch-kit.md` (Product Hunt, Indie Hackers, Reddit r/SideProject, danh bạ công cụ ASO, bài đăng khách).
2. **Cập nhật trang so sánh** (`/compare/*`): kiểm tra lại giá và tính năng của Appfigures, AppTweak, Sensor Tower, Astro, sửa `COMPARE_CHECKED`.
3. **Viết 1–2 bài hướng dẫn** trong `/guides` (từ khóa dài, ví dụ "how to find app keywords", "ASO checklist"). Bài có nội dung riêng và có liên kết nội bộ về Rank Checker.
4. **Đo từ khóa mục tiêu**: dùng chính Rank Checker của site cho từ khóa như "app store rank checker", "aso keyword tracker", rồi tra Google bằng cửa sổ ẩn danh để so vị trí.
5. **Kiểm tra mẫu trang tự sinh**: mở thử 3 URL ngẫu nhiên (chart, idea, trang app) và tìm lỗi trong nguồn trang: title lặp, description rỗng, `noindex` ngoài ý muốn.

## D. Khi có việc đặc biệt

- **Sau khi deploy thay đổi lớn về URL/title**: Search Console > URL Inspection > "Request indexing" cho 3–5 trang quan trọng nhất (trang chủ, `/keyword-rank-checker`, `/rising-apps`, `/top-charts`, `/ideas`). Giới hạn khoảng 10 yêu cầu/ngày, đừng gửi hàng loạt.
- **Nếu quyết định đổi URL trang app sang `/app/...`**: bắt buộc có 301 từ URL cũ, gửi lại sitemap, theo dõi Indexing 4–6 tuần. Không làm cùng lúc với thay đổi lớn khác.
- **Muốn tăng số trang được index**: quy tắc nằm ở `apps/web/src/lib/seo-index.ts`. Hiện cố ý chỉ index bản en cho phần lớn trang tự sinh để tránh trùng lặp. Chỉ mở rộng khi số Indexed đã ổn định.

## E. Chỉ số theo dõi (ghi vào bảng tính mỗi tuần)

| Tuần | URL Indexed | URL Not indexed | Hiển thị | Lượt nhấp | CTR | Vị trí TB | Referring domains |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

Số "Referring domains" lấy từ Search Console > Links, hoặc từ công cụ backlink miễn phí.

## F. Điều không nên làm

- Không mua backlink hay dùng mạng liên kết.
- Không gửi lại sitemap hoặc "Request indexing" mỗi ngày, vô ích và có thể bị giới hạn.
- Không bỏ `noindex` ở các trang app thiếu dữ liệu (đang chủ ý `noindex, follow` để tránh trang mỏng).
- Không sửa `robots.txt` khi chưa hiểu: hiện chỉ chặn khu đăng nhập, `/api/` và `/auth/`, đúng ý đồ.
