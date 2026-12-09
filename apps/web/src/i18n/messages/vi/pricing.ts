// Vietnamese — pricing page (/pricing).
import type { Messages } from '../types';

export const pricing: Messages['pricing'] = {
  meta: {
    title: 'Bảng giá — theo dõi thứ hạng từ khóa App Store & Google Play',
    description:
      'AppRank miễn phí trong giai đoạn beta: {keywords} từ khóa, {apps} app và {competitors} đối thủ mỗi app, kiểm tra thứ hạng hằng ngày ở {countries} quốc gia. Gói Pro sẽ có giá ${price}/tháng.',
  },
  eyebrow: 'Bảng giá',
  title: 'Bảng giá đơn giản cho indie developer',
  lead: 'Bắt đầu miễn phí trong hai phút. Không cần thẻ, không cần SDK, không cần tài khoản store.',
  perMonth: '/ tháng',
  free: {
    name: 'Beta miễn phí',
    note: 'Mở toàn bộ tính năng trong giai đoạn beta công khai.',
    cta: 'Bắt đầu miễn phí',
  },
  pro: {
    name: 'Pro',
    badge: 'Áp dụng sau beta',
    note: 'Gói trả phí chỉ áp dụng sau giai đoạn beta. Hiện tại mọi thứ đều miễn phí, người dùng beta sẽ được giữ ưu đãi.',
    cta: 'Áp dụng sau beta',
    ctaPaid: 'Bắt đầu với Pro',
  },
  compare: {
    title: 'So sánh các gói',
    proLater: 'Pro (sau beta)',
    feature: 'Tính năng',
    keywords: 'Từ khóa theo dõi',
    apps: 'Số app',
    competitors: 'Đối thủ mỗi app',
    countries: 'Quốc gia',
    checks: 'Kiểm tra thứ hạng',
    daily: 'Hằng ngày',
    alerts: 'Email cảnh báo',
    history: 'Biểu đồ lịch sử',
    days: '{n} ngày',
    charts: 'Bảng xếp hạng & ý tưởng app',
  },
  faq: {
    title: 'Câu hỏi về giá',
    card: {
      q: 'Có cần thẻ tín dụng không?',
      a: 'Không. Giai đoạn beta miễn phí, bạn đăng nhập bằng email hoặc tài khoản Google.',
    },
    betaEnd: {
      q: 'Hết giai đoạn beta thì sao?',
      a: 'Chúng tôi sẽ báo qua email từ sớm. App, từ khóa và lịch sử của bạn được giữ nguyên, người dùng beta được giữ ưu đãi khi lên Pro. Nếu ở lại gói Free, hệ thống tiếp tục theo dõi các từ khóa cũ nhất trong giới hạn gói Free; không có gì bị xóa.',
    },
    cancel: {
      q: 'Có hủy gói Pro bất cứ lúc nào được không?',
      a: 'Có. Hủy ở trang thanh toán và bạn vẫn dùng Pro đến hết kỳ đã trả tiền.',
    },
    payment: {
      q: 'Thanh toán như thế nào?',
      a: 'Thanh toán qua Lemon Squeezy, đơn vị bán hàng chính thức (merchant of record), họ lo luôn thuế bán hàng và VAT. Chúng tôi không bao giờ thấy hay lưu thông tin thẻ của bạn.',
    },
  },
};
