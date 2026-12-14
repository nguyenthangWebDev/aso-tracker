// ランキングページ（/top-charts/**）とホームのティザー。プレースホルダーは fmt() で埋めます。
// ストア名・ランキング名・カテゴリ名は common.stores / common.charts / common.chartCategories から取得します。
import type { Messages } from '../types';

export const charts: Messages['charts'] = {
  /** 無効な URL 用の予備 <title>（ページ自体は 404）。 */
  fallbackTitle: 'ランキング',
  hub: {
    metaTitle: 'App Store・Google Play ランキング（国別・カテゴリ別）',
    metaDescription:
      '{countries}か国・{categories}カテゴリの App Store と Google Play の無料・有料・売上ランキングを毎日更新。前日からの順位変動もわかります。',
    eyebrow: 'ランキング',
    title: 'App Store・Google Play ランキング',
    intro: '{countries}か国・{categories}カテゴリの無料・有料・売上ランキング。毎日更新され、大きく順位を上げたアプリをハイライトします。',
    /** {chart} = 「無料ランキング」, {store} = 「App Store」, {country} = 「US」 */
    rightNow: '現在の{chart} · {store} {country}',
    fullTop: 'トップ100をすべて見る →',
  },
  country: {
    metaTitle: '{country}の{store}ランキング — 全カテゴリ',
    metaDescription: '{country}における今日の{store}無料・有料・売上ランキング（{categories}カテゴリ）。毎日の順位変動もチェックできます。',
    /** 後に「· 🇯🇵 日本」が続きます */
    title: '{store}ランキング',
    otherStore: '{country}の{store} →',
    noData: 'まだデータがありません',
  },
  chart: {
    filter: { placeholder: "このチャートでアプリを探す", label: "チャート内を検索", none: "一致するアプリはありません。", count: "{n} 件一致（元の順位を表示）" },
    /** {chart} = 「無料ランキング」, {what} = カテゴリ名または allApps, {store} = 「App Store」 */
    headline: '{country}の{store} {what}{chart}',
    /** 「すべてのアプリ」カテゴリの {what} として使用。 */
    allApps: 'アプリ',
    metaTitle: '今日の{headline}',
    metaDescription:
      '{country}の{store}における今日の{category}{chart}：100位までの全順位、毎日の順位変動、新規ランクインを掲載。毎日更新。',
    /** <h1>。2行目にストアと国が続きます。 */
    title: '{what}{chart}',
    updated: '{date}更新 · 矢印は前日との比較です',
    collectedDaily: '1日1回取得',
    chartTypeNav: 'ランキングの種類',
    sameChartOn: '{store}の同じランキング →',
    ranking: 'ランキング',
    noPaid: 'このカテゴリと国では、Google Play は有料ランキングを公開していません。',
    noData: 'このランキングのデータはまだありません。ランキングは1日1回取得されます。',
    climbers: '今日の急上昇',
    otherCategories: 'ほかのカテゴリ',
    otherCountries: 'ほかの国',
    ctaTitle: 'あなたのアプリはランクインしていますか？',
    ctaBody: 'キーワード順位と競合アプリを毎日追跡できます。ベータ期間中は無料です。',
    ctaButton: 'アプリを追跡する — 無料',
    glance: {
      title: '今日のまとめ',
      leaders: 'このランキングの 1 位は {first}。{second}、{third} が続きます。',
      leader: 'このランキングの 1 位は {first} です。',
      newMany: '今日は {count} 本のアプリが新たにトップ 100 入りし、{dropped} 本が圏外になりました。',
      newOne: '今日は 1 本のアプリが新たにトップ 100 入りし、{dropped} 本が圏外になりました。',
      newNone: '今日はトップ 100 に新しく入ったアプリはありません。',
      climber: '最も順位を上げたのは {name} で、{by} 位アップの {position} 位です。',
      faller: '最も順位を下げたのは {name} で、{by} 位ダウンの {position} 位です。',
      developer: 'このランキングで最も多くのアプリを持つのは {developer}（{count} 本）です。',
    },
  },
  teaser: {
    title: 'ランキング',
    updated: '{date}更新',
    storeLabel: 'ストア',
    chartLabel: 'ランキング',
    categoryLabel: 'カテゴリ',
    countryLabel: '国',
    noPaid: 'このカテゴリと国では、Google Play は有料ランキングを公開していません。',
    noData: 'この条件のランキングデータはまだありません。ランキングは1日1回取得されます。',
    seeFull: 'トップ{n}をすべて見る →',
    source: '出典：{store}の公開ランキング。矢印は前日との比較です。Apple および Google とは提携していません。',
  },
  list: {
    new: 'NEW',
    track: '追跡',
    trackTitle: '{name}のキーワード順位を追跡',
  },
};
