// Vietnamese — landing page (/). Placeholders like {n} are filled with fmt() from i18n/config.
import { BETA, COUNTRIES, PLANS } from '@aso/shared';
import { fmt } from '../../config';
import type { Messages } from '../types';

const free = PLANS.free;
const pro = PLANS.pro;

export const home: Messages['home'] = {
  meta: {
    /** Full page title (no "· AppRank" suffix). {site} = site name. */
    title: '{site} — Theo dõi thứ hạng từ khóa App Store & Google Play hằng ngày',
    description:
      'Theo dõi thứ hạng ứng dụng của bạn cho từng từ khóa trên App Store và Google Play, so sánh với đối thủ và nhận email khi thứ hạng thay đổi.',
  },
  /** schema.org SoftwareApplication description. */
  ldDescription:
    'Công cụ theo dõi thứ hạng từ khóa hằng ngày cho ứng dụng App Store và Google Play, kèm đối thủ, cảnh báo, bảng xếp hạng và ý tưởng app.',
  hero: {
    badgeBeta: 'Beta công khai miễn phí',
    badgeNew: 'Mới',
    badgeStores: 'App Store & Google Play',
    title: 'Biết app của bạn đứng thứ mấy.',
    titleAccent: 'Mọi từ khóa, mỗi ngày.',
    lead: 'Theo dõi thứ hạng từ khóa cho nhà phát triển độc lập và studio nhỏ. Theo dõi thứ hạng của bạn và của đối thủ tại {n} quốc gia, nhận email ngay sáng hôm có biến động.',
    cta: 'Theo dõi từ khóa app — miễn phí',
    browseCharts: 'Xem bảng xếp hạng',
    note: 'Không cần thẻ · Không cần SDK · Không cần tài khoản store',
    ctaCheck: "Kiểm tra thứ hạng",
    ctaRising: "Xem app đang lên",
    noteCheck: "Tra cứu App Store miễn phí, không cần đăng nhập.",
  },
  stats: {
    label: 'Phạm vi',
    countries: 'Quốc gia theo dõi từ khóa',
    stores: 'Kho ứng dụng',
    scanned: 'Kết quả quét mỗi từ khóa',
    charts: 'Bảng xếp hạng cập nhật mỗi ngày',
  },
  features: {
    eyebrow: 'Tính năng',
    title: 'Mọi thứ bạn cần để tăng lượt cài đặt tự nhiên',
    lead: 'Thiết lập trong hai phút, đủ chi tiết để hành động mỗi sáng.',
    history: { title: 'Lịch sử thứ hạng hằng ngày', body: 'Mỗi từ khóa có biểu đồ 30/90 ngày, hiển thị cùng trục với các đối thủ.' },
    sampleKeyword: '“habit tracker” · US',
    sampleData: 'dữ liệu mẫu',
    yourAppRank: 'App của bạn #{n}',
    inDays: 'trong {n} ngày',
    competitors: { title: 'So sánh đối thủ song song', body: 'Gắn tối đa {n} app đối thủ cho mỗi app và so sánh thứ hạng trên cùng từ khóa.' },
    yourApp: 'App của bạn',
    rivalA: 'Đối thủ A',
    rivalB: 'Đối thủ B',
    alerts: { title: 'Cảnh báo đáng chú ý', body: 'Mỗi ngày một email, chỉ khi có biến động: từ 5 bậc trở lên, vào hoặc rời top 10.' },
    alertSample: 'Thay đổi thứ hạng · 2 tăng, 1 giảm',
    countries: { title: '{n} quốc gia', body: 'Theo dõi cùng một từ khóa ở mọi thị trường bạn quan tâm.' },
    ideasCharts: { title: 'Ý tưởng app & bảng xếp hạng', body: 'Các ngách tiềm năng được chấm điểm cho app tiếp theo, cùng bảng Top miễn phí, trả phí và doanh thu.' },
    browseIdeas: 'Xem ý tưởng app →',
    exploreCharts: 'Khám phá bảng xếp hạng →',
  },
  how: {
    eyebrow: 'Cách hoạt động',
    title: 'Bắt đầu theo dõi trong hai phút',
    steps: [
      { title: 'Dán link app trên store', body: 'App Store hoặc Google Play. Chúng tôi tự lấy tên, biểu tượng và nhà phát triển.' },
      { title: 'Thêm từ khóa & đối thủ', body: 'Mỗi dòng một từ khóa, ở bất kỳ quốc gia nào trong {countries} quốc gia. Gắn tối đa {competitors} đối thủ.' },
      { title: 'Theo dõi xu hướng', body: 'Thứ hạng được kiểm tra mỗi ngày. Biểu đồ dần đầy lên, biến động lớn sẽ được gửi vào hộp thư của bạn.' },
    ],
  },
  explore: {
    title: "Khám phá thị trường",
    charts: { title: "Top Charts", body: "Xem app dẫn đầu theo cửa hàng, quốc gia và danh mục.", link: "Mở bảng xếp hạng" },
    ideas: { title: "Ý tưởng app", body: "Đọc tín hiệu nhu cầu, mức cạnh tranh và danh sách đối thủ của từng ngách.", link: "Xem ý tưởng" },
    opportunities: { title: "Cơ hội cải thiện", body: "Xem người dùng đang phàn nàn điều gì trong từng danh mục.", link: "Xem chủ đề" },
  },
  mockup: {
    yourAppName: "App của bạn",
    example: "Ví dụ",
    appLine: "Theo dõi từ khóa · App Store",
    address: 'app của bạn · từ khóa',
    avgRank: 'Thứ hạng TB',
    inTop10: 'Trong top 10',
    movedUp: 'Tăng hạng hôm nay',
    keyword: 'Từ khóa',
    rank: 'Hạng',
    change: 'Thay đổi',
    last14: '14 ngày qua',
  },
  pricing: {
    seeAll: 'Xem bảng giá',
    eyebrow: 'Bảng giá',
    betaTitle: 'Miễn phí trong giai đoạn beta công khai',
    betaLead: 'Không cần thẻ, không giới hạn thời gian dùng thử. Người dùng sớm được giữ ưu đãi khi có gói trả phí.',
    betaCta: 'Bắt đầu theo dõi — miễn phí',
    perMonth: ' / tháng',
    startPro: 'Dùng gói Pro',
    startFree: 'Dùng miễn phí',
    planNames: { free: BETA ? 'Bản beta miễn phí' : 'Miễn phí', pro: 'Pro' } as Record<string, string>,
  },
  /** Plan bullets (localized copies of PLANS[x].features, built from the plan numbers). */
  planFeatures: {
    free: BETA
      ? [
          fmt('{n} từ khóa theo dõi', { n: free.maxKeywords }),
          fmt('{n} app (App Store hoặc Google Play)', { n: free.maxApps }),
          fmt('{n} đối thủ mỗi app', { n: free.maxCompetitorsPerApp }),
          fmt('Kiểm tra thứ hạng hằng ngày tại {n} quốc gia', { n: COUNTRIES.length }),
          'Cảnh báo qua email',
          'Biểu đồ lịch sử 90 ngày',
        ]
      : [
          fmt('{n} từ khóa theo dõi', { n: free.maxKeywords }),
          free.maxApps === 1 ? '1 app' : fmt('{n} app', { n: free.maxApps }),
          fmt('{n} đối thủ', { n: free.maxCompetitorsPerApp }),
          'Kiểm tra thứ hạng hằng ngày',
          'Cảnh báo qua email',
        ],
    pro: [
      fmt('{n} từ khóa theo dõi', { n: pro.maxKeywords }),
      fmt('{n} app', { n: pro.maxApps }),
      fmt('{n} đối thủ mỗi app', { n: pro.maxCompetitorsPerApp }),
      'Kiểm tra thứ hạng hằng ngày',
      'Cảnh báo qua email',
      'Biểu đồ lịch sử 90 ngày',
    ],
  } as Record<string, string[]>,
  faq: {
    title: 'Câu hỏi thường gặp',
    sources: {
      q: 'Dữ liệu thứ hạng lấy từ đâu?',
      a: 'Từ kết quả tìm kiếm công khai của từng store: iTunes Search API cho App Store và tìm kiếm Google Play. Chúng tôi ghi lại vị trí app của bạn (top 200 trên iOS, top 250 trên Android) mỗi ngày một lần. Kết quả có thể hơi khác so với những gì một người thấy trên điện thoại của họ.',
    },
    connect: {
      q: 'Tôi có cần kết nối App Store Connect hoặc Google Play Console không?',
      a: 'Không. Bạn chỉ cần dán link công khai trên store, nên bạn cũng có thể theo dõi bất kỳ app đối thủ nào.',
    },
    frequency: {
      q: 'Thứ hạng được cập nhật bao lâu một lần?',
      a: 'Mỗi ngày một lần, khoảng 01:00 UTC. Từ khóa mới sẽ hiển thị “Đang chờ” cho đến lần kiểm tra tiếp theo.',
    },
    free: {
      q: 'Có thật sự miễn phí không?',
      aBeta: 'Có — mọi tính năng đều miễn phí trong giai đoạn beta công khai, với hạn mức rộng rãi. Chúng tôi sẽ thông báo trước rất sớm nếu có gói trả phí, và người dùng beta được giữ ưu đãi.',
      a: 'Có gói miễn phí với {n} từ khóa. Gói Pro có thêm từ khóa, app và đối thủ.',
    },
    data: {
      q: 'Bạn lưu trữ những dữ liệu gì về tôi?',
      a: 'Chỉ địa chỉ email của bạn (để đăng nhập và gửi cảnh báo) cùng các app và từ khóa bạn theo dõi. Không lưu tên, số điện thoại hay thông tin thẻ — xem Chính sách quyền riêng tư.',
    },
  },
  rising: {
    homeTitle: "App đang lên",
    homeLead: "Các app tăng trưởng mạnh nhất trong bảng xếp hạng hôm nay.",
    storeLabel: "Cửa hàng",
    noteBoth: "Lượt cài Google Play là số ước tính của cửa hàng. App Store không công bố lượt cài nên dùng số lượt đánh giá mỗi ngày làm tín hiệu tăng trưởng.",
    eyebrow: "Radar Google Play",
    title: "App mới và đang lên trên Google Play",
    lead: "App trong bảng xếp hạng Android hôm nay, theo ngày phát hành và tốc độ tăng trưởng ước tính.",
    today: "Phát hành hôm nay",
    recent: "Phát hành trong {n} ngày qua",
    none: "Chưa có app mới phát hành trong bảng xếp hạng.",
    fastest: "Tăng nhanh nhất",
    perDay: "{n} lượt cài/ngày",
    installs: "{n} lượt cài",
    age: "{n} ngày tuổi",
    fastestIos: "Tăng nhanh nhất trên App Store",
    ratingsPerDay: "{n} đánh giá/ngày",
    ratings: "{n} đánh giá",
    opportunities: "Cơ hội cải thiện",
    seeAll: "Tất cả app đang lên",
    note: "Dữ liệu từ Google Play. Số lượt cài là ước tính của Play, không phải số chính xác.",
  },
};
