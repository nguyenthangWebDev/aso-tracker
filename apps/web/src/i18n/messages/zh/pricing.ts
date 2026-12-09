// Simplified Chinese — pricing page (/pricing).
import type { Messages } from '../types';

export const pricing: Messages['pricing'] = {
  meta: {
    title: '价格 — App Store 与 Google Play 关键词排名追踪',
    description:
      '公开测试期间 AppRank 免费：{keywords} 个关键词、{apps} 个 App、每个 App {competitors} 个竞品，在 {countries} 个国家每日检查排名。Pro 版将为每月 ${price}。',
  },
  eyebrow: '价格',
  title: '为独立开发者设计的简单定价',
  lead: '两分钟即可免费开始。无需信用卡、无需 SDK、无需商店账号。',
  perMonth: '/ 月',
  free: {
    name: '免费测试版',
    note: '公开测试期间开放全部功能。',
    cta: '免费开始',
  },
  pro: {
    name: 'Pro',
    badge: '测试结束后适用',
    note: '付费套餐将在测试结束后推出。目前全部免费，测试用户将保留折扣。',
    cta: '测试结束后开放',
    ctaPaid: '开始使用 Pro',
  },
  compare: {
    title: '套餐对比',
    proLater: 'Pro（稍后）',
    feature: '功能',
    keywords: '追踪关键词',
    apps: 'App 数量',
    competitors: '每个 App 的竞品',
    countries: '国家',
    checks: '排名检查',
    daily: '每日',
    alerts: '邮件提醒',
    history: '历史图表',
    days: '{n} 天',
    charts: '排行榜与 App 创意',
  },
  faq: {
    title: '价格常见问题',
    card: {
      q: '需要信用卡吗？',
      a: '不需要。测试期间免费，使用邮箱或 Google 账号登录即可。',
    },
    betaEnd: {
      q: '测试结束后会怎样？',
      a: '我们会提前通过邮件通知你。你的 App、关键词和历史数据都会保留，测试用户升级 Pro 时可保留折扣。如果继续使用免费版，我们会在免费额度内继续追踪你最早添加的关键词，不会删除任何数据。',
    },
    cancel: {
      q: '可以随时取消 Pro 吗？',
      a: '可以。在账单页面取消后，Pro 会一直保留到已付费周期结束。',
    },
    payment: {
      q: '如何付款？',
      a: '付款由 Lemon Squeezy（我们的记录商户）处理，并由其代为处理销售税和增值税。我们不会看到或保存你的银行卡信息。',
    },
  },
};
