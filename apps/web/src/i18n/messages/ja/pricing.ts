// Japanese — pricing page (/pricing).
import type { Messages } from '../types';

export const pricing: Messages['pricing'] = {
  meta: {
    title: '料金 — App Store・Google Play のキーワード順位トラッキング',
    description:
      'パブリックベータ期間中、AppRank は無料です：キーワード {keywords} 件、アプリ {apps} 本、アプリごとに競合 {competitors} 本、{countries} か国で毎日順位をチェック。Pro は月額 ${price} の予定です。',
  },
  eyebrow: '料金',
  title: 'インディー開発者のためのシンプルな料金',
  lead: '2 分で無料で始められます。クレジットカード、SDK、ストアの認証情報は不要です。',
  perMonth: '/ 月',
  free: {
    name: '無料ベータ',
    note: 'パブリックベータ期間中はすべての機能を利用できます。',
    cta: '無料で始める',
  },
  pro: {
    name: 'Pro',
    badge: 'ベータ終了後に適用',
    note: '有料プランはベータ終了後に開始します。現在はすべて無料で、ベータユーザーは割引を継続できます。',
    cta: 'ベータ終了後に提供',
    ctaPaid: 'Pro で始める',
  },
  compare: {
    title: 'プラン比較',
    proLater: 'Pro（今後）',
    feature: '機能',
    keywords: 'トラッキングするキーワード',
    apps: 'アプリ数',
    competitors: 'アプリごとの競合',
    countries: '国',
    checks: '順位チェック',
    daily: '毎日',
    alerts: 'メール通知',
    history: '履歴グラフ',
    days: '{n} 日',
    charts: 'ランキングとアプリのアイデア',
  },
  faq: {
    title: '料金に関する質問',
    card: {
      q: 'クレジットカードは必要ですか？',
      a: '不要です。ベータ期間中は無料で、メールアドレスまたは Google アカウントでログインできます。',
    },
    betaEnd: {
      q: 'ベータが終わるとどうなりますか？',
      a: '事前にメールでお知らせします。アプリ、キーワード、履歴はそのまま残り、ベータユーザーは Pro の割引を継続できます。無料プランのままの場合は、無料プランの上限まで古い順にキーワードのトラッキングを続けます。データは削除されません。',
    },
    cancel: {
      q: 'Pro はいつでも解約できますか？',
      a: 'はい。請求ページから解約でき、支払い済みの期間が終わるまで Pro を利用できます。',
    },
    payment: {
      q: '支払いはどうなりますか？',
      a: '決済は販売代理店（Merchant of Record）の Lemon Squeezy が行い、売上税や VAT も処理します。カード情報を当社が見たり保存したりすることはありません。',
    },
  },
};
