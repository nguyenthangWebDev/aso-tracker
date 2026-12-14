// Vietnamese — top charts pages (/top-charts/**) and the home teaser. Placeholders are filled with fmt().
import type { Messages } from '../types';

export const charts: Messages['charts'] = {
  /** Fallback <title> for invalid URLs (the page itself 404s). */
  fallbackTitle: 'Bảng xếp hạng',
  hub: {
    metaTitle: 'Bảng xếp hạng App Store & Google Play theo quốc gia và danh mục',
    metaDescription:
      'Bảng xếp hạng Top miễn phí, Top trả phí và Top doanh thu trên App Store và Google Play hằng ngày tại {countries} quốc gia (có Việt Nam) và {categories} danh mục, kèm các app tăng hạng mạnh.',
    eyebrow: 'Bảng xếp hạng',
    title: 'Bảng xếp hạng App Store & Google Play',
    intro: 'Top miễn phí, trả phí và doanh thu tại {countries} quốc gia và {categories} danh mục — cập nhật mỗi ngày, làm nổi bật các app biến động mạnh nhất.',
    /** {chart} = "Top Free", {store} = "App Store", {country} = "US" */
    rightNow: '{chart} hiện tại · {store} {country}',
    fullTop: 'Xem đủ top 100 →',
  },
  country: {
    metaTitle: 'Bảng xếp hạng {store} tại {country} — mọi danh mục',
    metaDescription: 'Bảng xếp hạng Top miễn phí, Top trả phí và Top doanh thu {store} hôm nay tại {country} cho {categories} danh mục, kèm biến động hằng ngày.',
    /** Followed by "· 🇯🇵 Japan" */
    title: 'Bảng xếp hạng {store}',
    otherStore: '{store} tại {country} →',
    noData: 'Chưa có dữ liệu',
  },
  chart: {
    filter: { placeholder: "Tìm app trong bảng này", label: "Tìm trong bảng xếp hạng", none: "Không có app nào khớp trong bảng này.", count: "{n} app khớp (giữ nguyên hạng gốc)" },
    /** {chart} = "Top Free", {what} = category name or allApps, {store} = "App Store" */
    headline: '{chart} {what} trên {store} tại {country}',
    /** Used as {what} for the "All apps" category. */
    allApps: 'ứng dụng',
    metaTitle: '{headline} hôm nay',
    metaDescription:
      'Bảng xếp hạng {chart} {category} trên {store} tại {country} hôm nay: đủ 100 vị trí, app tăng hạng và app mới vào bảng. Cập nhật mỗi ngày.',
    /** <h1>, followed by the store and country on a second line. */
    title: '{chart} {what}',
    updated: 'Cập nhật {date} · mũi tên so sánh với hôm trước',
    collectedDaily: 'Thu thập mỗi ngày một lần',
    chartTypeNav: 'Loại bảng xếp hạng',
    sameChartOn: 'Cùng bảng trên {store} →',
    ranking: 'Xếp hạng',
    noPaid: 'Google Play không công bố bảng Top trả phí cho danh mục và quốc gia này.',
    noData: 'Chưa có dữ liệu cho bảng này. Bảng xếp hạng được thu thập mỗi ngày một lần.',
    climbers: 'Tăng hạng mạnh nhất hôm nay',
    otherCategories: 'Danh mục khác',
    otherCountries: 'Quốc gia khác',
    ctaTitle: 'App của bạn có trong danh sách này?',
    ctaBody: 'Theo dõi thứ hạng từ khóa và đối thủ của app mỗi ngày — miễn phí trong giai đoạn beta.',
    ctaButton: 'Theo dõi app — miễn phí',
    glance: {
      title: 'Tóm tắt hôm nay',
      leaders: '{first} đứng #1 bảng này, tiếp theo là {second} và {third}.',
      leader: '{first} đứng #1 bảng này.',
      newMany: 'Hôm nay có {count} app mới vào top 100 và {dropped} app rời bảng.',
      newOne: 'Hôm nay có 1 app mới vào top 100 và {dropped} app rời bảng.',
      newNone: 'Hôm nay không có app mới nào vào top 100.',
      climber: 'Tăng hạng mạnh nhất là {name}, lên {by} bậc, đứng #{position}.',
      faller: 'Giảm hạng mạnh nhất là {name}, xuống {by} bậc, còn #{position}.',
      developer: '{developer} có nhiều app nhất trong bảng này ({count} app).',
    },
  },
  teaser: {
    title: 'Bảng xếp hạng',
    updated: 'cập nhật {date}',
    storeLabel: 'Store',
    chartLabel: 'Bảng',
    categoryLabel: 'Danh mục',
    countryLabel: 'Quốc gia',
    noPaid: 'Google Play không công bố bảng Top trả phí cho danh mục và quốc gia này.',
    noData: 'Chưa có dữ liệu cho lựa chọn này. Bảng xếp hạng được thu thập mỗi ngày một lần.',
    seeFull: 'Xem đủ top {n} →',
    source: 'Nguồn: bảng xếp hạng công khai của {store}. Mũi tên so sánh với hôm trước. Không liên kết với Apple hay Google.',
  },
  list: {
    new: 'MỚI',
    track: 'Theo dõi',
    trackTitle: 'Theo dõi thứ hạng từ khóa của {name}',
  },
};
