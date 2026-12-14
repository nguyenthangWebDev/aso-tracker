import type { Messages } from '../types';

export const tools: Messages['tools'] = {
  rankChecker: {
    meta: {
      title: '免费 App Store 关键词排名查询工具',
      description: '查询任意 iPhone 应用在 {countries} 个国家/地区的 App Store 关键词搜索排名。免费、无需注册，立即查看任意关键词的前 200 个应用。',
    },
    eyebrow: '免费工具',
    title: 'App Store 关键词排名查询',
    lead: '查看任意 iPhone 应用在 {countries} 个国家/地区的关键词排名。免费，无需注册。',
    form: {
      keyword: '关键词',
      keywordPlaceholder: '例如：habit tracker',
      country: '国家/地区',
      app: '你的应用（可选）',
      appPlaceholder: 'App Store 链接或应用 ID',
      appHint: '粘贴类似 apps.apple.com/us/app/…/id123456789 的链接以突出显示其排名。',
      submit: '查询排名',
      checking: '查询中…',
      more: "添加 App Store 链接或应用 ID（可选）",
      example: "试一个示例",
    },
    result: {
      ranked: '你的应用在{country}的“{term}”中排名第 {rank} 位。',
      notRanked: '你的应用未进入{country}“{term}”的前 {limit} 名。',
      title: '{country}“{term}”的 App Store 搜索结果',
      showAll: '显示全部 {n} 个',
      empty: '未找到与该关键词相关的应用。',
      checked: '查询时间：{date}。排名来自 iTunes Search 数据，与 App Store 应用内可能略有差异。',
      rank: '排名',
      app: '应用',
      rating: '评分',
      yours: '你的应用',
      track: '追踪',
      trackKeyword: "追踪此关键词",
      trackLabel: '每天追踪 {name}',
      ratings: '{n} 个评分',
    },
    cta: {
      title: '每天追踪这个关键词',
      text: '每日排名、90 天图表、竞品对比，排名变动时发送邮件提醒。测试期间免费。',
      button: '免费开始追踪',
    },
    errors: {
      keyword: '请输入关键词（最多 100 个字符）。',
      country: '请选择国家/地区。',
      app: '这看起来不是有效的 App Store 链接或应用 ID。',
      android: '此免费工具仅支持 App Store。Google Play 排名可在控制台中追踪。',
      rate_limited: '查询次数过多，请一分钟后再试。',
      store: 'App Store 未响应，请稍后重试。',
      network: '网络错误，请检查连接后重试。',
    },
    how: {
      title: '使用方法',
      steps: [
        '输入关键词并选择国家/地区。添加 App Store 链接即可突出显示你的应用。',
        '我们在 App Store 中搜索该关键词，并按顺序列出前 200 个应用。',
        '觉得有用？每天追踪该关键词，排名变动时收到邮件。',
      ],
    },
    faq: {
      title: '常见问题',
      items: [
        { q: '排名是如何计算的？', a: '我们通过 Apple 的 iTunes Search API 在所选国家/地区搜索该关键词，并报告你的应用在前 200 个结果中的位置。' },
        {
          q: '为什么与我在 iPhone 上看到的不同？',
          a: 'App Store 会个性化并测试搜索结果，API 也可能对少数应用排序不同。请把排名当作趋势信号；每日追踪才能看到真实变化。',
        },
        { q: '数据有多新？', a: '实时：每次查询都会即时请求 App Store，因此你看到的始终是当前排序。' },
        { q: '支持 Google Play 吗？', a: '此免费工具仅覆盖 App Store。AppRank 控制台每天同时追踪 App Store 和 Google Play。' },
      ],
    },
  },
};
