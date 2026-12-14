// 落地页（/）。{n} 等占位符由 i18n/config 中的 fmt() 填充。
import { BETA, COUNTRIES, PLANS } from '@aso/shared';
import { fmt } from '../../config';
import type { Messages } from '../types';

const free = PLANS.free;
const pro = PLANS.pro;

export const home: Messages['home'] = {
  meta: {
    /** 完整页面标题（不带“· AppRank”后缀）。{site} = 站点名称。 */
    title: '{site}——App Store 与 Google Play 关键词排名每日追踪',
    description:
      '追踪你的 App 在 App Store 和 Google Play 上每个关键词的排名，与竞品对比，排名变动时邮件提醒。',
  },
  /** schema.org SoftwareApplication 描述。 */
  ldDescription: 'App Store 与 Google Play App 关键词排名每日追踪，含竞品对比、提醒、排行榜和 App 创意。',
  hero: {
    badgeBeta: '免费公测中',
    badgeNew: '新',
    badgeStores: 'App Store 与 Google Play',
    title: '掌握你的 App 排名。',
    titleAccent: '每个关键词，每一天。',
    lead: '专为独立开发者和小型工作室打造的关键词排名追踪工具。在 {n} 个国家/地区追踪你和竞品的排名，一有变动，第二天早上就收到邮件。',
    cta: '免费追踪你的 App 关键词',
    browseCharts: '浏览排行榜',
    note: '无需绑卡 · 无需 SDK · 无需商店账号',
    ctaCheck: "查询排名",
    ctaRising: "查看上升应用",
    noteCheck: "免费查询 App Store 排名，无需登录。",
  },
  stats: {
    label: '覆盖范围',
    countries: '支持关键词的国家/地区',
    stores: '应用商店',
    scanned: '每个关键词扫描的结果数',
    charts: '每日更新的排行榜',
  },
  features: {
    eyebrow: '功能',
    title: '提升自然安装量所需的一切',
    lead: '两分钟即可上手，数据详尽到每天早上都能据此行动。',
    history: { title: '每日排名历史', body: '每个关键词都有 30/90 天走势图，竞品显示在同一坐标轴上。' },
    sampleKeyword: '“habit tracker” · 美国',
    sampleData: '示例数据',
    yourAppRank: '你的 App #{n}',
    inDays: '{n} 天内',
    competitors: { title: '竞品并列对比', body: '每个 App 最多可关联 {n} 个竞品，在相同关键词上对比排名。' },
    yourApp: '你的 App',
    rivalA: '竞品 A',
    rivalB: '竞品 B',
    alerts: { title: '只推送重要提醒', body: '每天最多一封邮件，仅在排名变动时发送：变动 5 位以上，或进入/跌出前 10。' },
    alertSample: '排名变动 · 2 升 1 降',
    countries: { title: '{n} 个国家/地区', body: '在你关注的每个市场追踪同一关键词。' },
    ideasCharts: { title: 'App 创意与排行榜', body: '为你的下一个 App 提供评分后的细分市场机会，另有免费榜、付费榜和畅销榜。' },
    browseIdeas: '浏览 App 创意 →',
    exploreCharts: '查看排行榜 →',
  },
  how: {
    eyebrow: '使用方式',
    title: '两分钟开始追踪',
    steps: [
      { title: '粘贴商店链接', body: 'App Store 或 Google Play 均可。我们会自动获取名称、图标和开发者。' },
      { title: '添加关键词和竞品', body: '每行一个关键词，支持 {countries} 个国家/地区。最多关联 {competitors} 个竞品。' },
      { title: '查看趋势', body: '每天检查排名。图表逐日完善，重大变动直接发到你的邮箱。' },
    ],
  },
  explore: {
    title: "探索市场",
    charts: { title: "热门榜单", body: "按商店、国家和类别查看领先应用。", link: "打开榜单" },
    ideas: { title: "应用创意", body: "查看每个细分市场的需求、竞争程度和竞品列表。", link: "浏览创意" },
    opportunities: { title: "改进机会", body: "查看各类别用户最常抱怨的问题。", link: "查看主题" },
  },
  mockup: {
    yourAppName: "你的应用",
    example: "示例",
    appLine: "关键词追踪 · App Store",
    address: '你的 App · 关键词',
    avgRank: '平均排名',
    inTop10: '前 10 名',
    movedUp: '今日上升',
    keyword: '关键词',
    rank: '排名',
    change: '变化',
    last14: '近 14 天',
  },
  pricing: {
    seeAll: '查看价格方案',
    eyebrow: '价格',
    betaTitle: '公测期间免费',
    betaLead: '无需绑卡，没有试用期限。付费方案推出后，早期用户可保留折扣。',
    betaCta: '免费开始追踪',
    perMonth: ' / 月',
    startPro: '开通 Pro',
    startFree: '免费开始',
    planNames: { free: BETA ? '免费公测版' : '免费版', pro: 'Pro 版' },
  },
  /** 方案要点（PLANS[x].features 的本地化版本，由方案数值生成）。 */
  planFeatures: {
    free: BETA
      ? [
          fmt('追踪 {n} 个关键词', { n: free.maxKeywords }),
          fmt('{n} 个 App（App Store 或 Google Play）', { n: free.maxApps }),
          fmt('每个 App {n} 个竞品', { n: free.maxCompetitorsPerApp }),
          fmt('在 {n} 个国家/地区每日检查排名', { n: COUNTRIES.length }),
          '邮件提醒',
          '90 天历史图表',
        ]
      : [
          fmt('追踪 {n} 个关键词', { n: free.maxKeywords }),
          free.maxApps === 1 ? '1 个 App' : fmt('{n} 个 App', { n: free.maxApps }),
          fmt('{n} 个竞品', { n: free.maxCompetitorsPerApp }),
          '每日检查排名',
          '邮件提醒',
        ],
    pro: [
      fmt('追踪 {n} 个关键词', { n: pro.maxKeywords }),
      fmt('{n} 个 App', { n: pro.maxApps }),
      fmt('每个 App {n} 个竞品', { n: pro.maxCompetitorsPerApp }),
      '每日检查排名',
      '邮件提醒',
      '90 天历史图表',
    ],
  },
  faq: {
    title: '常见问题',
    sources: {
      q: '排名数据从哪里来？',
      a: '来自各商店的公开搜索结果：App Store 使用 iTunes Search API，Google Play 使用其搜索结果。我们每天记录一次你的 App 所在位置（iOS 前 200 名，Android 前 250 名）。结果可能与个人在自己手机上看到的略有不同。',
    },
    connect: {
      q: '需要连接 App Store Connect 或 Google Play Console 吗？',
      a: '不需要。你只需粘贴公开的商店链接，因此也可以追踪任何竞品 App。',
    },
    frequency: {
      q: '排名多久更新一次？',
      a: '每天一次，约在 UTC 时间 01:00。新添加的关键词在下次检查前显示“待检查”。',
    },
    free: {
      q: '真的免费吗？',
      aBeta: '是的——公测期间所有功能免费，额度充足。任何付费方案都会提前公布，公测用户可保留折扣。',
      a: '提供含 {n} 个关键词的免费方案。Pro 方案可追踪更多关键词、App 和竞品。',
    },
    data: {
      q: '你们会存储我的哪些数据？',
      a: '只存储你的邮箱地址（用于登录和发送提醒），以及你追踪的 App 和关键词。不收集姓名、电话号码或银行卡信息——详见隐私政策。',
    },
  },
  rising: {
    homeTitle: "上升应用",
    homeLead: "今日商店榜单中增长最快的应用。",
    storeLabel: "商店",
    noteBoth: "Google Play 安装量为商店估算值。App Store 不公布安装量，因此以每日评分数作为增长信号。",
    eyebrow: "Google Play 雷达",
    title: "Google Play 新晋与飙升应用",
    lead: "来自今日 Android 榜单的应用，按发布日期和估算增速排列。",
    today: "今日发布",
    recent: "最近 {n} 天发布",
    none: "榜单中暂无新发布的应用。",
    fastest: "增长最快",
    perDay: "每天约 {n} 次安装",
    installs: "{n} 次安装",
    age: "上线 {n} 天",
    fastestIos: "App Store 增长最快",
    ratingsPerDay: "每天约 {n} 条评分",
    ratings: "{n} 条评分",
    opportunities: "改进机会",
    seeAll: "全部飙升应用",
    note: "数据来自 Google Play。安装量为 Play 提供的估算值，并非精确数字。",
  },
};
