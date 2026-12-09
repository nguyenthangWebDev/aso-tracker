import type { Messages } from '../types';

export const tools: Messages['tools'] = {
  rankChecker: {
    meta: {
      title: 'Công cụ kiểm tra thứ hạng từ khóa App Store miễn phí',
      description:
        'Xem app iPhone bất kỳ đứng hạng mấy cho một từ khóa trên App Store tại {countries} quốc gia. Miễn phí, không cần đăng ký: xem ngay top 200 app cho mọi từ khóa.',
    },
    eyebrow: 'Công cụ miễn phí',
    title: 'Kiểm tra thứ hạng từ khóa App Store',
    lead: 'Xem app iPhone bất kỳ đứng hạng mấy cho một từ khóa tại {countries} quốc gia. Miễn phí, không cần đăng ký.',
    form: {
      keyword: 'Từ khóa',
      keywordPlaceholder: 'vd: habit tracker',
      country: 'Quốc gia',
      app: 'App của bạn (không bắt buộc)',
      appPlaceholder: 'Link App Store hoặc ID app',
      appHint: 'Dán link dạng apps.apple.com/us/app/…/id123456789 để làm nổi bật thứ hạng của app.',
      submit: 'Kiểm tra',
      checking: 'Đang kiểm tra…',
    },
    result: {
      ranked: 'App của bạn đứng hạng #{rank} cho “{term}” tại {country}.',
      notRanked: 'App của bạn không nằm trong top {limit} cho “{term}” tại {country}.',
      title: 'Kết quả App Store cho “{term}” tại {country}',
      showAll: 'Xem cả {n}',
      empty: 'Không tìm thấy app nào cho từ khóa này.',
      checked: 'Dữ liệu ngày {date}. Thứ hạng lấy từ iTunes Search; trong ứng dụng App Store có thể lệch đôi chút.',
      rank: 'Hạng',
      app: 'App',
      rating: 'Đánh giá',
      yours: 'App của bạn',
      track: 'Theo dõi',
      trackLabel: 'Theo dõi {name} hằng ngày',
      ratings: '{n} lượt đánh giá',
    },
    cta: {
      title: 'Theo dõi từ khóa này mỗi ngày',
      text: 'Thứ hạng hằng ngày, biểu đồ 90 ngày, so sánh đối thủ và email báo khi thứ hạng thay đổi. Miễn phí trong giai đoạn beta.',
      button: 'Bắt đầu theo dõi miễn phí',
    },
    errors: {
      keyword: 'Hãy nhập từ khóa (tối đa 100 ký tự).',
      country: 'Hãy chọn quốc gia.',
      app: 'Đây không giống link App Store hoặc ID app.',
      android: 'Công cụ miễn phí này chỉ kiểm tra App Store. Thứ hạng Google Play được theo dõi trong bảng điều khiển.',
      captcha: 'Hãy hoàn tất bước xác minh chống bot rồi thử lại.',
      rate_limited: 'Bạn kiểm tra quá nhiều lần. Đợi một phút rồi thử lại.',
      busy: 'Đang có nhiều người kiểm tra. Thử lại sau một phút.',
      store: 'App Store không phản hồi. Thử lại sau giây lát.',
      network: 'Lỗi mạng. Kiểm tra kết nối rồi thử lại.',
    },
    how: {
      title: 'Cách hoạt động',
      steps: [
        'Nhập từ khóa và chọn quốc gia. Thêm link App Store để làm nổi bật app của bạn.',
        'Chúng tôi tìm từ khóa trên App Store và liệt kê 200 app đầu tiên theo đúng thứ tự.',
        'Thấy hữu ích? Theo dõi từ khóa hằng ngày và nhận email khi thứ hạng thay đổi.',
      ],
    },
    faq: {
      title: 'Câu hỏi',
      items: [
        {
          q: 'Thứ hạng được tính thế nào?',
          a: 'Chúng tôi tìm từ khóa qua iTunes Search API của Apple cho quốc gia đã chọn và báo vị trí của app trong 200 kết quả đầu.',
        },
        {
          q: 'Vì sao có thể khác với những gì tôi thấy trên iPhone?',
          a: 'App Store cá nhân hóa và thử nghiệm kết quả, còn API có thể xếp vài app theo thứ tự khác. Hãy xem thứ hạng như tín hiệu xu hướng; theo dõi hằng ngày mới thấy biến động thật.',
        },
        {
          q: 'Dữ liệu mới đến mức nào?',
          a: 'Mỗi cặp từ khóa và quốc gia được tìm tối đa một lần mỗi ngày, nên ai kiểm tra cùng từ khóa trong ngày đều thấy cùng một bản chụp.',
        },
        {
          q: 'Có hỗ trợ Google Play không?',
          a: 'Công cụ miễn phí này dành cho App Store. Bảng điều khiển AppRank theo dõi cả App Store và Google Play mỗi ngày.',
        },
      ],
    },
  },
};
