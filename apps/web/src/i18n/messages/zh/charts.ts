// 排行榜页面（/top-charts/**）及首页预览。占位符由 fmt() 填充。
// 商店、榜单和分类名称来自 common.stores / common.charts / common.chartCategories。
import type { Messages } from '../types';

export const charts: Messages['charts'] = {
  /** 无效 URL 的备用 <title>（页面本身返回 404）。 */
  fallbackTitle: '排行榜',
  hub: {
    metaTitle: 'App Store 与 Google Play 排行榜（按国家和分类）',
    metaDescription:
      'App Store 和 Google Play 每日免费榜、付费榜和畅销榜，覆盖 {countries} 个国家/地区、{categories} 个分类，并标出每日排名变化。',
    eyebrow: '排行榜',
    title: 'App Store 与 Google Play 排行榜',
    intro: '{countries} 个国家/地区、{categories} 个分类的免费榜、付费榜和畅销榜——每日更新，并突出显示变动最大的 App。',
    /** {chart} = “免费榜”，{store} = “App Store”，{country} = “US” */
    rightNow: '当前{chart} · {store} {country}',
    fullTop: '完整前 100 名 →',
  },
  country: {
    metaTitle: '{country} {store} 排行榜——全部分类',
    metaDescription: '{country} {store} 今日免费榜、付费榜和畅销榜，覆盖 {categories} 个分类，并显示每日排名变化。',
    /** 后接“· 🇯🇵 日本” */
    title: '{store} 排行榜',
    otherStore: '{country} {store} →',
    noData: '暂无数据',
  },
  chart: {
    filter: { placeholder: "在此榜单中查找应用", label: "搜索此榜单", none: "此榜单中没有匹配的应用。", count: "{n} 个匹配应用（显示原始排名）" },
    /** {chart} = “免费榜”，{what} = 分类名称或 allApps，{store} = “App Store” */
    headline: '{country} {store} {what}{chart}',
    /** “全部 App”分类时作为 {what} 使用。 */
    allApps: '应用',
    metaTitle: '今日{headline}',
    metaDescription:
      '{country} {store} 今日{chart}（{category}）：完整 100 个排名、每日涨跌和新上榜 App。每日更新。',
    /** <h1>，第二行显示商店和国家。 */
    title: '{what}{chart}',
    updated: '更新于 {date} · 箭头表示与前一天相比的变化',
    collectedDaily: '每天采集一次',
    chartTypeNav: '榜单类型',
    sameChartOn: '{store} 同类榜单 →',
    ranking: '排名',
    noPaid: 'Google Play 未在该分类和国家/地区发布付费榜。',
    noData: '该榜单暂无数据。榜单每天采集一次。',
    climbers: '今日上升最快',
    otherCategories: '其他分类',
    otherCountries: '其他国家/地区',
    ctaTitle: '你的 App 在榜上吗？',
    ctaBody: '每天追踪它的关键词排名和竞品——公测期间免费。',
    ctaButton: '免费追踪你的 App',
    glance: {
      title: '今日概览',
      leaders: '{first} 位列本榜第 1，其后是 {second} 和 {third}。',
      leader: '{first} 位列本榜第 1。',
      newMany: '今天有 {count} 款 App 新进入前 100 名，{dropped} 款跌出榜单。',
      newOne: '今天有 1 款 App 新进入前 100 名，{dropped} 款跌出榜单。',
      newNone: '今天没有新的 App 进入前 100 名。',
      climber: '上升最快的是 {name}，上升 {by} 位至第 {position} 名。',
      faller: '下降最多的是 {name}，下降 {by} 位至第 {position} 名。',
      developer: '{developer} 在本榜中的 App 最多（{count} 款）。',
    },
  },
  teaser: {
    title: '排行榜',
    updated: '更新于 {date}',
    storeLabel: '商店',
    chartLabel: '榜单',
    categoryLabel: '分类',
    countryLabel: '国家/地区',
    noPaid: 'Google Play 未在该分类和国家/地区发布付费榜。',
    noData: '当前筛选暂无榜单数据。榜单每天采集一次。',
    seeFull: '查看完整前 {n} 名 →',
    source: '来源：{store} 公开榜单。箭头表示与前一天相比的变化。与 Apple 或 Google 无关联。',
  },
  list: {
    new: '新',
    track: '追踪',
    trackTitle: '追踪 {name} 的关键词排名',
  },
};
