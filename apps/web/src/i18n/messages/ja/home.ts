// ランディングページ（/）。{n} などのプレースホルダーは i18n/config の fmt() で埋めます。
import { BETA, COUNTRIES, PLANS } from '@aso/shared';
import { fmt } from '../../config';
import type { Messages } from '../types';

const free = PLANS.free;
const pro = PLANS.pro;

export const home: Messages['home'] = {
  meta: {
    /** ページタイトル全体（「· AppRank」の接尾辞なし）。{site} = サイト名。 */
    title: '{site} — App Store・Google Play のキーワード順位を毎日トラッキング',
    description:
      'App Store と Google Play で、あなたのアプリがキーワードごとに何位かを毎日追跡。競合アプリと比較し、順位が動いたらメールでお知らせします。',
  },
  /** schema.org SoftwareApplication の説明。 */
  ldDescription: 'App Store・Google Play アプリのキーワード順位を毎日トラッキング。競合アプリ、アラート、ランキング、アプリのアイデアにも対応。',
  hero: {
    badgeBeta: '無料パブリックベータ',
    badgeNew: '新機能',
    badgeStores: 'App Store・Google Play',
    title: 'アプリの順位を、確実に把握。',
    titleAccent: 'すべてのキーワードを、毎日。',
    lead: '個人開発者と小規模スタジオのためのキーワード順位トラッキング。{n}か国で自分と競合アプリの順位を追跡し、変動があればその朝にメールでお知らせします。',
    cta: 'アプリのキーワードを追跡 — 無料',
    browseCharts: 'ランキングを見る',
    note: 'カード不要 · SDK 不要 · ストアの認証情報不要',
    ctaCheck: "順位をチェック",
    ctaRising: "急上昇アプリを見る",
    noteCheck: "App Store の順位を無料で検索。ログイン不要です。",
  },
  stats: {
    label: '対応範囲',
    countries: 'キーワード対応国',
    stores: 'ストア',
    scanned: 'キーワードあたりの取得件数',
    charts: '毎日更新のランキング',
  },
  features: {
    eyebrow: '機能',
    title: 'オーガニックインストールを伸ばすために必要なすべて',
    lead: '2分で設定できるシンプルさと、毎朝の判断に使える詳しさを両立。',
    history: { title: '毎日の順位履歴', body: 'キーワードごとに30日／90日のグラフを表示。競合アプリも同じ軸で比較できます。' },
    sampleKeyword: '“habit tracker” · US',
    sampleData: 'サンプルデータ',
    yourAppRank: 'あなたのアプリ #{n}',
    inDays: '{n}日間',
    competitors: { title: '競合アプリを並べて比較', body: '1アプリにつき最大{n}件の競合アプリを登録し、同じキーワードで順位を比較できます。' },
    yourApp: 'あなたのアプリ',
    rivalA: '競合 A',
    rivalB: '競合 B',
    alerts: { title: '本当に必要なアラートだけ', body: 'メールは1日1通、変動があったときだけ：5位以上の変動、トップ10への出入り。' },
    alertSample: '順位の変動 · 上昇2件、下降1件',
    countries: { title: '{n}か国', body: '同じキーワードを、気になるすべての市場で追跡できます。' },
    ideasCharts: { title: 'アプリのアイデアとランキング', body: '次のアプリに向けたスコア付きのニッチ市場と、無料・有料・売上ランキング。' },
    browseIdeas: 'アプリのアイデアを見る →',
    exploreCharts: 'ランキングを見る →',
  },
  how: {
    eyebrow: '使い方',
    title: '2分でトラッキング開始',
    steps: [
      { title: 'ストアのリンクを貼り付け', body: 'App Store でも Google Play でも OK。アプリ名、アイコン、開発者は自動で取得します。' },
      { title: 'キーワードと競合アプリを追加', body: 'キーワードは1行に1つ、{countries}か国から選べます。競合アプリは最大{competitors}件まで登録できます。' },
      { title: '推移をチェック', body: '順位は毎日チェックされます。グラフが埋まっていき、大きな変動はメールで届きます。' },
    ],
  },
  explore: {
    title: "市場を探す",
    charts: { title: "トップチャート", body: "ストア・国・カテゴリ別に上位アプリを確認。", link: "チャートを開く" },
    ideas: { title: "アプリのアイデア", body: "ニッチごとの需要、競争度、競合リストを確認。", link: "アイデアを見る" },
    opportunities: { title: "改善のチャンス", body: "カテゴリごとにユーザーの不満を確認。", link: "トピックを見る" },
  },
  mockup: {
    yourAppName: "あなたのアプリ",
    example: "例",
    appLine: "キーワード追跡 · App Store",
    address: 'あなたのアプリ · キーワード',
    avgRank: '平均順位',
    inTop10: 'トップ10入り',
    movedUp: '今日上昇',
    keyword: 'キーワード',
    rank: '順位',
    change: '変動',
    last14: '直近14日',
  },
  pricing: {
    seeAll: '料金プランを見る',
    eyebrow: '料金',
    betaTitle: 'パブリックベータ期間中は無料',
    betaLead: 'カード登録も試用期限もありません。有料プラン開始後も、早期ユーザーには割引が適用されます。',
    betaCta: 'トラッキングを始める — 無料',
    perMonth: ' / 月',
    startPro: 'Pro で始める',
    startFree: '無料で始める',
    planNames: { free: BETA ? '無料ベータ' : '無料', pro: 'Pro' } as Record<string, string>,
  },
  /** プランの特徴（PLANS[x].features のローカライズ版。プランの数値から生成）。 */
  planFeatures: {
    free: BETA
      ? [
          fmt('キーワード{n}件を追跡', { n: free.maxKeywords }),
          fmt('アプリ{n}件（App Store または Google Play）', { n: free.maxApps }),
          fmt('1アプリあたり競合{n}件', { n: free.maxCompetitorsPerApp }),
          fmt('{n}か国で毎日順位をチェック', { n: COUNTRIES.length }),
          'メールアラート',
          '90日間の履歴グラフ',
        ]
      : [
          fmt('キーワード{n}件を追跡', { n: free.maxKeywords }),
          free.maxApps === 1 ? 'アプリ1件' : fmt('アプリ{n}件', { n: free.maxApps }),
          fmt('競合{n}件', { n: free.maxCompetitorsPerApp }),
          '毎日の順位チェック',
          'メールアラート',
        ],
    pro: [
      fmt('キーワード{n}件を追跡', { n: pro.maxKeywords }),
      fmt('アプリ{n}件', { n: pro.maxApps }),
      fmt('1アプリあたり競合{n}件', { n: pro.maxCompetitorsPerApp }),
      '毎日の順位チェック',
      'メールアラート',
      '90日間の履歴グラフ',
    ],
  } as Record<string, string[]>,
  faq: {
    title: 'よくある質問',
    sources: {
      q: '順位データはどこから取得していますか？',
      a: '各ストアの公開検索結果から取得しています。App Store は iTunes Search API、Google Play は Google Play の検索結果です。1日1回、あなたのアプリの順位（iOS は上位200位、Android は上位250位まで）を記録します。個人の端末で表示される結果とは多少異なる場合があります。',
    },
    connect: {
      q: 'App Store Connect や Google Play Console との連携は必要ですか？',
      a: 'いいえ。公開されているストアのリンクを貼り付けるだけなので、競合アプリも追跡できます。',
    },
    frequency: {
      q: '順位はどのくらいの頻度で更新されますか？',
      a: '1日1回、01:00 UTC 頃に更新されます。新しく追加したキーワードは、次回のチェックまで「保留中」と表示されます。',
    },
    free: {
      q: '本当に無料ですか？',
      aBeta: 'はい。パブリックベータ期間中は、十分な上限付きですべて無料でご利用いただけます。有料プランを導入する際は事前にお知らせし、ベータユーザーには割引を適用します。',
      a: 'キーワード{n}件まで使える無料プランがあります。Pro ではキーワード、アプリ、競合アプリの上限が増えます。',
    },
    data: {
      q: 'どのようなデータが保存されますか？',
      a: '保存するのは、メールアドレス（ログインとアラート送信用）と、追跡しているアプリとキーワードのみです。氏名、電話番号、カード情報は保存しません。詳しくはプライバシーポリシーをご覧ください。',
    },
  },
  rising: {
    homeTitle: "急上昇アプリ",
    homeLead: "今日のストアランキングで最も伸びているアプリ。",
    storeLabel: "ストア",
    noteBoth: "Google Play のインストール数はストアの推定値です。App Store はインストール数を公開していないため、1日あたりの評価数を成長の指標にしています。",
    eyebrow: "Google Play レーダー",
    title: "Google Play の新着・急上昇アプリ",
    lead: "本日の Android ランキングに入ったアプリを、公開日と推定成長率で表示します。",
    today: "本日公開",
    recent: "過去 {n} 日に公開",
    none: "ランキングに新規公開のアプリはまだありません。",
    fastest: "成長が最も速い",
    perDay: "1 日あたり {n} インストール",
    installs: "{n} インストール",
    age: "公開から {n} 日",
    fastestIos: "App Store で成長が最も速い",
    ratingsPerDay: "1 日あたり {n} 件の評価",
    ratings: "{n} 件の評価",
    opportunities: "改善の機会",
    seeAll: "急上昇アプリをすべて見る",
    note: "データは Google Play によるものです。インストール数は Play の推定値で、正確な数字ではありません。",
  },
};
