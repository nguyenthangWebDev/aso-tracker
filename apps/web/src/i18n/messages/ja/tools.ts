import type { Messages } from '../types';

export const tools: Messages['tools'] = {
  rankChecker: {
    meta: {
      title: '無料 App Store キーワード順位チェッカー',
      description:
        'iPhone アプリがキーワードで App Store 検索の何位にいるかを {countries} か国で確認できます。無料・登録不要で、どのキーワードでも上位 200 アプリをすぐに表示します。',
    },
    eyebrow: '無料ツール',
    title: 'App Store キーワード順位チェッカー',
    lead: 'iPhone アプリのキーワード順位を {countries} か国で確認。無料・登録不要。',
    form: {
      keyword: 'キーワード',
      keywordPlaceholder: '例：habit tracker',
      country: '国',
      app: 'あなたのアプリ（任意）',
      appPlaceholder: 'App Store のリンクまたはアプリ ID',
      appHint: 'apps.apple.com/us/app/…/id123456789 のようなリンクを貼ると、その順位を強調表示します。',
      submit: '順位をチェック',
      checking: 'チェック中…',
      more: "App Store のリンクまたはアプリ ID を追加（任意）",
      example: "例を試す",
    },
    result: {
      ranked: 'あなたのアプリは{country}の「{term}」で {rank} 位です。',
      notRanked: 'あなたのアプリは{country}の「{term}」で上位 {limit} に入っていません。',
      title: '{country}の「{term}」の App Store 検索結果',
      showAll: '全 {n} 件を表示',
      empty: 'このキーワードに該当するアプリはありません。',
      checked: '{date} にチェック。順位は iTunes Search のデータに基づき、App Store アプリとは多少異なる場合があります。',
      rank: '順位',
      app: 'アプリ',
      rating: '評価',
      yours: 'あなたのアプリ',
      track: '追跡',
      trackKeyword: "このキーワードを追跡",
      trackLabel: '{name} を毎日追跡',
      ratings: '{n} 件の評価',
    },
    cta: {
      title: 'このキーワードを毎日追跡',
      text: '毎日の順位、90 日間のグラフ、競合比較、順位変動時のメール通知。ベータ期間中は無料です。',
      button: '無料で追跡を始める',
    },
    errors: {
      keyword: 'キーワードを入力してください（100 文字以内）。',
      country: '国を選択してください。',
      app: 'App Store のリンクまたはアプリ ID ではないようです。',
      android: 'この無料ツールは App Store のみ対応です。Google Play の順位はダッシュボードで追跡できます。',
      rate_limited: 'チェック回数が多すぎます。1 分ほど待ってからお試しください。',
      store: 'App Store から応答がありません。しばらくしてからお試しください。',
      network: 'ネットワークエラーです。接続を確認してもう一度お試しください。',
    },
    how: {
      title: '使い方',
      steps: [
        'キーワードを入力して国を選びます。App Store のリンクを加えると自分のアプリを強調表示します。',
        'App Store 検索でキーワードを調べ、上位 200 アプリを順番に表示します。',
        '気に入ったら、キーワードを毎日追跡して順位が動いたときにメールを受け取りましょう。',
      ],
    },
    faq: {
      title: 'よくある質問',
      items: [
        { q: '順位はどのように計算されますか？', a: '選んだ国で Apple の iTunes Search API を使ってキーワードを検索し、上位 200 件の中でのアプリの位置を表示します。' },
        {
          q: 'iPhone で見る結果と違うのはなぜですか？',
          a: 'App Store は検索結果をパーソナライズ・テストしており、API では一部のアプリの並びが異なることがあります。順位は傾向の目安とし、毎日の追跡で実際の動きを確認してください。',
        },
        { q: 'データはどのくらい新しいですか？', a: 'リアルタイムです。チェックのたびにその時点の App Store に問い合わせるため、常に現在の並びが表示されます。' },
        { q: 'Google Play には対応していますか？', a: 'この無料ツールは App Store のみです。AppRank のダッシュボードでは App Store と Google Play の両方を毎日追跡できます。' },
      ],
    },
  },
};
