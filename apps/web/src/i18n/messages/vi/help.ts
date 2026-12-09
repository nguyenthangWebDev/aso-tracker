import type { Messages } from '../types';

export const help: Messages['help'] = {
  meta: {
    title: 'Hướng dẫn sử dụng AppRank — có video',
    description:
      'Hướng dẫn từng bước kèm video ngắn: thêm app, theo dõi từ khóa và đối thủ, đọc biểu đồ thứ hạng, bật cảnh báo email và dùng công cụ miễn phí.',
  },
  eyebrow: 'Hướng dẫn',
  title: 'Cách dùng AppRank',
  lead: 'Bốn video ngắn kèm hướng dẫn từng bước. Phần lớn mọi người theo dõi được từ khóa đầu tiên trong chưa đầy hai phút.',
  onThisPage: 'Nội dung',
  videoLength: 'Video {min} phút',
  videoNote: 'Video có phụ đề sẵn, không có tiếng. Icon app hiện ô xám trong video do môi trường quay.',
  sections: [
    {
      id: 'get-started',
      title: 'Bắt đầu: thêm app, từ khóa và đối thủ',
      intro: 'Mọi thứ cần làm để bắt đầu theo dõi hằng ngày.',
      steps: [
        '**Đăng nhập** bằng Google, email + mật khẩu, hoặc link đăng nhập gửi qua email. Lần đăng nhập đầu tiên sẽ tự tạo tài khoản.',
        'Ở **Tổng quan**, dán link App Store hoặc Google Play vào ô **Thêm một app** rồi bấm **Thêm app**. AppRank tự lấy tên, icon, nhà phát triển và mở trang của app.',
        'Ở mục **Thêm từ khóa**, gõ mỗi dòng một từ khóa, chọn **quốc gia** rồi bấm **Thêm từ khóa**. Từ khóa mới hiện **Đang chờ** cho tới lần kiểm tra hằng ngày kế tiếp.',
        'Ở mục **Đối thủ**, dán link hoặc id app đối thủ rồi bấm **Thêm đối thủ**. Đối thủ phải cùng store với app của bạn (tối đa {competitors} đối thủ mỗi app).',
      ],
      tip: 'Nút **Theo dõi** trong công cụ kiểm tra thứ hạng và bảng xếp hạng sẽ điền sẵn link vào ô Thêm app.',
    },
    {
      id: 'read-ranks',
      title: 'Đọc thứ hạng',
      intro: 'Trang của app cho biết hôm nay bạn đứng hạng mấy và thay đổi ra sao theo thời gian.',
      steps: [
        '4 ô số liệu trên cùng: số từ khóa theo dõi, thứ hạng trung bình, số từ khóa trong top 10, số từ khóa tăng/giảm so với lần kiểm tra trước.',
        '**Biểu đồ thứ hạng**: hạng 1 ở trên cùng. App của bạn là đường liền, đối thủ là nét đứt. Đoạn bị đứt nghĩa là hôm đó app không nằm trong top. Rê chuột để xem từng ngày; chuyển giữa **30 ngày** và **90 ngày**.',
        '**Bảng từ khóa**: hạng hôm nay, mức thay đổi, biểu đồ nhỏ 14 ngày và hạng của từng đối thủ. Dùng ô **Lọc** để tìm từ khóa và **Sắp xếp** theo hạng, mức thay đổi hoặc tên.',
        'Bấm vào một từ khóa để xem lịch sử của từ khóa đó trên biểu đồ.',
      ],
      tip: '"Ngoài top" nghĩa là không nằm trong 200 kết quả đầu (App Store) hoặc 250 kết quả đầu (Google Play). Thứ hạng App Store lấy từ dữ liệu iTunes Search, có thể lệch chút ít so với khi tìm trên điện thoại.',
    },
    {
      id: 'overview-alerts',
      title: 'Tổng quan, cảnh báo email và tài khoản',
      intro: 'Theo dõi mọi app cùng lúc và nhận email khi có thay đổi lớn.',
      steps: [
        '**Tổng quan** cộng gộp số liệu của mọi app, liệt kê từng app kèm số liệu chính và hiện **Biến động lớn nhất** kể từ lần kiểm tra trước.',
        'Thẻ hạn mức cho biết bạn đã dùng bao nhiêu. Trong thời gian beta miễn phí, bạn theo dõi được {keywords} từ khóa, {apps} app và {competitors} đối thủ mỗi app.',
        '**Cảnh báo email**: tích hoặc bỏ tích rồi bấm **Lưu**. Tối đa 1 email/ngày, khi thứ hạng đổi từ 5 bậc trở lên hoặc vào/ra top 10.',
        'Cuối thanh bên: biểu tượng **chìa khóa** để đặt hoặc đổi mật khẩu, **mũi tên** cạnh email để đăng xuất. Biểu tượng **quả địa cầu** ở trên cùng để đổi ngôn ngữ.',
      ],
      tip: 'Lần kiểm tra đầu tiên của từ khóa mới không gửi cảnh báo vì chưa có gì để so sánh.',
    },
    {
      id: 'free-tools',
      title: 'Công cụ miễn phí (không cần tài khoản)',
      intro: 'Hữu ích ngay cả khi chưa đăng ký, và là cách nhanh để tìm app đáng theo dõi.',
      steps: [
        '**Kiểm tra thứ hạng từ khóa**: nhập từ khóa, chọn quốc gia và (không bắt buộc) dán link App Store của app. Có ngay hạng của app và danh sách 200 app đầu. Chỉ hỗ trợ App Store.',
        '**Bảng xếp hạng**: Top Free, Paid, Grossing của App Store và Google Play ở 8 quốc gia, 12 danh mục; cập nhật mỗi ngày, có mũi tên tăng/giảm và app mới vào.',
        '**Ý tưởng app**: khoảng 50 ngách được chấm điểm cơ hội 0–100 từ dữ liệu store thật, cập nhật mỗi tuần.',
        '**Hướng dẫn** và **So sánh** (tiếng Anh): bài hướng dẫn ASO thực tế và so sánh AppRank với các công cụ khác.',
      ],
      tip: '',
    },
  ],
  faq: {
    title: 'Câu hỏi thường gặp',
    items: [
      {
        q: 'Khi nào thứ hạng được cập nhật?',
        a: 'Mỗi ngày một lần, khoảng 01:00 UTC (08:00 giờ Việt Nam). Từ khóa thêm hôm nay sẽ có hạng ở lần kiểm tra kế tiếp.',
      },
      {
        q: 'Vì sao hạng khác với khi tôi tự tìm trên điện thoại?',
        a: 'Kết quả App Store thay đổi theo thiết bị, lịch sử tìm kiếm và thời điểm. AppRank dùng dữ liệu iTunes Search không cá nhân hóa nên lệch chút ít là bình thường; quan trọng là xu hướng.',
      },
      {
        q: 'Có theo dõi được app Google Play không?',
        a: 'Có. Dán link Google Play ở Tổng quan và thêm từ khóa như bình thường. Công cụ kiểm tra thứ hạng miễn phí chỉ hỗ trợ App Store.',
      },
      {
        q: 'Vượt hạn mức thì sao?',
        a: 'Bạn sẽ thấy thông báo và không thêm được mục mới. Những gì đang theo dõi không bị xóa.',
      },
      {
        q: 'Xóa từ khóa hoặc app thế nào?',
        a: 'Bấm dấu × ở cuối dòng từ khóa để ngừng theo dõi, hoặc **Xóa app** ở đầu trang của app. Cả hai đều xóa luôn lịch sử thứ hạng.',
      },
    ],
  },
  cta: {
    title: 'Sẵn sàng thử?',
    body: 'Miễn phí trong thời gian beta. Không cần thẻ, không cần SDK, không cần tài khoản store.',
    start: 'Bắt đầu theo dõi miễn phí',
    checker: 'Thử công cụ kiểm tra thứ hạng',
  },
};
