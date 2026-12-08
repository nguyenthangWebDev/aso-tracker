// App 创意页面（/ideas、/ideas/google-play、/ideas/<store>/<slug>）。
// {n} 等占位符由 i18n/config 中的 fmt() 填充。
import type { Messages } from '../types';

export const ideas: Messages['ideas'] = {
  meta: {
    iosTitle: '有真实需求的 App 创意',
    iosDescription:
      '为独立开发者打分的 App 创意：App Store 和 Google Play 上需求已验证、竞品薄弱、新 App 仍有机会的细分市场。每周更新。',
    androidTitle: '有真实需求的 Google Play App 创意',
    androidDescription:
      '为独立开发者打分的 Android App 创意：Google Play 上需求已验证、竞品薄弱、新 App 仍有机会的细分市场。每周更新。',
    /** 详情页。{name} = 关键词标题，{keyword} = 商店搜索词，{store} = 商店名称。 */
    ideaTitle: '{name} App 创意——需求、竞品与机会评分（{store}）',
    ideaDescription:
      '{keyword} App 值得做吗？基于 {store} 实时数据，分析需求、前 5 名竞品、评分和新入局者，按 0–100 打分，每周更新。',
    ideaFallbackTitle: 'App 创意',
  },
  index: {
    eyebrow: '写给开发者',
    title: '有真实需求的 App 创意',
    intro:
      '{n} 个适合独立开发者的细分市场，每周基于 {store} 实时数据打分：需求有多大、新 App 是否仍能挤进前 5 名，以及用户对现有产品是否满意。',
    introNoCount:
      '数十个适合独立开发者的细分市场，每周基于 {store} 实时数据打分：需求有多大、新 App 是否仍能挤进前 5 名，以及用户对现有产品是否满意。',
    storeLabel: '商店',
    updated: '美国区商店 · 更新于 {date}',
  },
  method: {
    title: '评分方式',
    intro: '对每个细分市场，我们查看其关键词在 {store}（美国区）的前 5 个搜索结果，并按 0–100 打分：',
    /** 每条为“<strong>{part}（{max}）</strong>——{text}”；分项名称来自 common.scoreParts。 */
    demand: '头部 App 评分数的中位数；5 万条以上评分即为满分。',
    newcomers: '近 18 个月内上线的头部 App 数量。',
    quality: '平均评分低于 4.7★ 的幅度。',
    neglect: '超过 12 个月未更新的头部 App。',
    caps: '小众细分市场设有分数上限（评分少于 300 条 → 30 分，少于 1,000 条 → 41 分），因此不会被标为“火热”。评分只是调研的起点，并非保证——动手开发前，请先用自己的关键词追踪数据验证。',
  },
  browser: {
    categoryLabel: '分类',
    all: '全部',
    listLabel: '创意',
    empty: '正在收集创意——请稍后再来查看。',
    scoreAria: '机会评分 {score}（满分 100）',
    competitors: '前 {n} 名竞品',
    seeAnalysis: '查看完整分析',
    /** 读屏器后缀，接在“查看完整分析”之后。 */
    seeAnalysisSr: '：{keyword}',
    showAll: '显示全部 {n} 个创意',
  },
  detail: {
    /** “{category} · {store} · {country}” */
    country: '美国',
    heading: '{name} App',
    score: '机会评分',
    pending: '该细分市场正在分析中——请在每周更新后再来查看。',
    breakdownLabel: '评分明细',
    why: '评分依据',
    breakdown: '评分明细',
    basedOn: '基于“{keyword}”的前 {n} 个搜索结果，更新于 {date}。',
    howItWorks: '评分方式',
    competitors: '“{keyword}”的前 {n} 名竞品',
    colApp: 'App',
    colRating: '评分',
    colRatings: '评分数',
    colInstalls: '安装量',
    colLaunched: '上线时间',
    colUpdated: '最近更新',
    sameIdea: '{store} 上的同一创意',
    buildingTitle: '正在开发 {keyword} App？',
    buildingBody: '每天追踪“{keyword}”以及竞品的排名——公测期间免费。',
    cta: '免费开始追踪',
    related: '更多{category}类创意',
    /** schema.org Article */
    ldHeadline: '{name} App 创意：市场分析',
    ldAbout: '{store} 上的 {keyword} App',
  },
  /** 每个 IDEA_SEEDS 关键词对应一句创意简介（键保持英文关键词）。 */
  pitches: {
    // 效率
    'habit tracker': '以连续打卡和主屏幕小组件为核心的习惯追踪 App，无需注册账号。',
    'pomodoro timer': '将番茄钟与简洁的任务清单和每周统计结合的专注计时器。',
    'time tracker': '面向自由职业者的一键计时工具，自动生成可直接开票的周报。',
    'daily planner': '融合时间块、待办事项和每日笔记的极简日程规划 App。',
    'to do list widget': '以小组件为核心的待办清单，常驻主屏幕和锁屏。',
    'journal app': '私密日记 App，提供写作提示和照片记录，并支持端到端加密备份。',
    'gratitude journal': '每天记录三件感恩小事的日记 App，附温和提醒和心情趋势。',
    'countdown widget': '精美的倒数日小组件，用于旅行、生日和截止日期。',
    flashcards: '基于间隔重复的抽认卡，用 AI 把照片和 PDF 转成卡片。',
    // 健康
    'water reminder': '根据运动量和天气智能提醒的喝水追踪 App。',
    'intermittent fasting': '阶段清晰的轻断食计时器，支持连续打卡并与“健康”App 同步。',
    'sleep sounds': '可离线使用的助眠白噪音混音器，附温和唤醒闹钟。',
    'meditation timer': '无需订阅的冥想计时器，支持间隔铃声和练习记录。',
    'mood tracker': '10 秒完成心情打卡，并分析心情与睡眠、运动和天气的关联。',
    'medication reminder': '服药提醒 App，附补药提醒和可分享给看护人的服药记录。',
    'workout log': '快速记录健身训练，提供模板、组间休息计时和进度图表。',
    'step counter': '计步器 App，支持每日目标、连续打卡和好友挑战。',
    'baby tracker': '新手父母的喂奶、睡眠和换尿布记录工具，可与伴侣共享。',
    posture: '为久坐人群提供坐姿提醒和办公桌前的快速拉伸。',
    'calorie counter': '拍照记录卡路里，配合简单的每日热量预算。',
    // 财务
    'subscription tracker': '追踪所有订阅，查看每月总支出，并在续费前收到提醒。',
    'budget planner': '信封式预算管理，无需绑定银行卡——快速手动记账。',
    'split bills': '旅行和合租的多人分账工具，一键结清。',
    'receipt scanner': '扫描收据，自动提取金额并导出报销报告。',
    'invoice maker': '在手机上一分钟内创建并发送专业发票。',
    'savings goal': '可视化储蓄目标，配合零钱存储挑战和里程碑。',
    'debt payoff': '雪球法/雪崩法还债规划工具，算出无债日期。',
    // 教育
    'vocabulary builder': '借助小组件和间隔重复，每天学 5 个新单词。',
    'kids math': '面向 5–9 岁儿童的趣味数学练习，附家长进度报告。',
    'typing practice': '面向学生的打字课程和测速，支持每日目标。',
    'learn to code': '为初学者设计的碎片化编程课程，内置代码编辑器。',
    // 生活
    'meal planner': '每周餐单规划，自动生成可共享的购物清单。',
    'grocery list': '可共享的购物清单，按超市货架区域自动排序。',
    'recipe organizer': '从任意网站保存菜谱，按人数调整用量，并分步跟做。',
    'plant care': '植物浇水提醒，支持拍照识别植物并提供养护建议。',
    'chore chart': '家庭家务表，配有孩子真心喜欢的奖励机制。',
    'packing list': '根据目的地、天气和行程天数生成的智能行李清单。',
    'car maintenance': '汽车保养记录，按里程提醒保养并记录油费。',
    'pet care': '宠物健康记录，涵盖就诊、疫苗、用药和遛宠。',
    'couples app': '情侣专属私密空间：共享倒数日、清单和回忆。',
    'wedding planner': '婚礼清单、预算和宾客名单，尽在一个从容好用的 App。',
    // 工具
    'qr code generator': '为 Wi-Fi、菜单和链接生成品牌化二维码，并记录扫码历史。',
    'pdf signer': '在手机上签署和填写 PDF，即时分享。',
    'voice recorder': '自动转写成文字、可搜索笔记的录音 App。',
    'unit converter': '快速、少广告的单位和汇率换算工具，支持收藏常用项。',
    'home inventory': '记录家中物品清单，方便保险理赔、搬家和保修提醒。',
    'parking reminder': '记住停车位置以及停车计时何时到期。',
    // 摄影与录像
    'photo collage': '为快拍和帖子准备的拼图布局和模板。',
    'background remover': '在设备端一键抠图，为网店导出商品图。',
    'ai headshot': '用几张自拍生成专业 AI 职业照，适用于 LinkedIn 和简历。',
    'video to gif': '把视频和实况照片转成 GIF 和贴纸。',
  },
};
