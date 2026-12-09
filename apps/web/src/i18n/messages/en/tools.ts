// Free tools (/keyword-rank-checker). Placeholders are filled with fmt().
export const tools = {
  rankChecker: {
    meta: {
      title: 'Free App Store Keyword Rank Checker',
      /** {countries} */
      description:
        'Check where any iPhone app ranks for a keyword in App Store search, in {countries} countries. Free, no sign-up: see the top 200 apps for any keyword instantly.',
    },
    eyebrow: 'Free tool',
    title: 'App Store keyword rank checker',
    /** {countries} */
    lead: 'See where any iPhone app ranks for a keyword in {countries} countries. Free, no sign-up.',
    form: {
      keyword: 'Keyword',
      keywordPlaceholder: 'e.g. habit tracker',
      country: 'Country',
      app: 'Your app (optional)',
      appPlaceholder: 'App Store link or app ID',
      appHint: 'Paste a link like apps.apple.com/us/app/…/id123456789 to highlight its rank.',
      submit: 'Check rank',
      checking: 'Checking…',
    },
    result: {
      /** {rank} {term} {country} */
      ranked: 'Your app ranks #{rank} for “{term}” in {country}.',
      /** {limit} {term} {country} */
      notRanked: 'Your app is not in the top {limit} for “{term}” in {country}.',
      /** {term} {country} */
      title: 'App Store results for “{term}” in {country}',
      /** {n} */
      showAll: 'Show all {n}',
      empty: 'No apps found for this keyword.',
      /** {date} */
      checked: 'Snapshot from {date}. Rank from iTunes Search data; the App Store app can differ slightly.',
      rank: 'Rank',
      app: 'App',
      rating: 'Rating',
      yours: 'Your app',
      track: 'Track',
      /** {name} */
      trackLabel: 'Track {name} every day',
      /** {n} */
      ratings: '{n} ratings',
    },
    cta: {
      title: 'Track this keyword every day',
      text: 'Daily ranks, 90-day charts, competitor comparison and email alerts when your rank moves. Free during the beta.',
      button: 'Start tracking free',
    },
    errors: {
      keyword: 'Enter a keyword (up to 100 characters).',
      country: 'Choose a country.',
      app: 'That does not look like an App Store link or app ID.',
      android: 'This free tool checks the App Store only. Google Play ranks are tracked in your dashboard.',
      captcha: 'Please complete the bot check and try again.',
      rate_limited: 'Too many checks. Wait a minute and try again.',
      busy: 'Lots of people are checking right now. Try again in a minute.',
      store: 'The App Store did not answer. Try again in a moment.',
      network: 'Network error. Check your connection and try again.',
    },
    how: {
      title: 'How it works',
      steps: [
        'Type a keyword and pick a country. Add your App Store link to highlight your app.',
        'We run the keyword through App Store search and list the first 200 apps in order.',
        'Like what you see? Track the keyword daily and get an email when your rank moves.',
      ],
    },
    faq: {
      title: 'Questions',
      items: [
        {
          q: 'How is the rank calculated?',
          a: 'We search the keyword through Apple’s iTunes Search API for the chosen country and report your app’s position among the first 200 results.',
        },
        {
          q: 'Why can it differ from what I see on my iPhone?',
          a: 'The App Store personalizes and tests its results, and the API can order a few apps differently. Treat the rank as a trend signal; daily tracking shows the real movement.',
        },
        {
          q: 'How fresh is the data?',
          a: 'Each keyword and country is searched at most once a day, so everyone checking the same keyword that day sees the same snapshot.',
        },
        {
          q: 'Does it support Google Play?',
          a: 'This free tool covers the App Store. Your AppRank dashboard tracks both App Store and Google Play every day.',
        },
      ],
    },
  },
};
