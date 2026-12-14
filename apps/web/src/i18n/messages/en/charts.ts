// Top charts pages (/top-charts/**) and the home teaser. Placeholders are filled with fmt().
// Store, chart and category names come from common.stores / common.charts / common.chartCategories.
export const charts = {
  /** Fallback <title> for invalid URLs (the page itself 404s). */
  fallbackTitle: 'Top charts',
  hub: {
    metaTitle: 'App Store & Google Play top charts by country and category',
    metaDescription:
      'Daily Top Free, Top Paid and Top Grossing charts for the App Store and Google Play in {countries} countries and {categories} categories, with day-over-day movers.',
    eyebrow: 'Top charts',
    title: 'App Store & Google Play top charts',
    intro: 'Top Free, Paid and Grossing in {countries} countries and {categories} categories — refreshed daily, with the biggest movers highlighted.',
    /** {chart} = "Top Free", {store} = "App Store", {country} = "US" */
    rightNow: '{chart} right now · {store} {country}',
    fullTop: 'Full top 100 →',
  },
  country: {
    metaTitle: '{store} top charts in {country} — every category',
    metaDescription: "Today's Top Free, Top Paid and Top Grossing {store} charts in {country} for {categories} categories, with daily movers.",
    /** Followed by "· 🇯🇵 Japan" */
    title: '{store} top charts',
    otherStore: '{store} in {country} →',
    noData: 'No data yet',
  },
  chart: {
    filter: { placeholder: "Find an app in this chart", label: "Search this chart", none: "No app in this chart matches.", count: "{n} matching apps (original ranks shown)" },
    /** {chart} = "Top Free", {what} = category name or allApps, {store} = "App Store" */
    headline: '{chart} {what} on {store} in {country}',
    /** Used as {what} for the "All apps" category. */
    allApps: 'Apps',
    metaTitle: '{headline} today',
    metaDescription:
      "Today's {chart} {category} ranking on the {store} in {country}: all 100 positions, daily movers and new entries. Updated every day.",
    /** <h1>, followed by the store and country on a second line. */
    title: '{chart} {what}',
    updated: 'Updated {date} · arrows compare with the previous day',
    collectedDaily: 'Collected once a day',
    chartTypeNav: 'Chart type',
    sameChartOn: 'Same chart on {store} →',
    ranking: 'Ranking',
    noPaid: 'Google Play does not publish a Top Paid chart for this category and country.',
    noData: 'No data for this chart yet. Charts are collected once a day.',
    climbers: 'Biggest climbers today',
    otherCategories: 'Other categories',
    otherCountries: 'Other countries',
    ctaTitle: 'Is your app on this list?',
    ctaBody: 'Track its keyword rankings and competitors every day — free during the beta.',
    ctaButton: 'Track your app — free',
    /** "Today at a glance" paragraph, built from today's vs yesterday's data. */
    glance: {
      title: 'Today at a glance',
      leaders: '{first} is #1 in this chart, ahead of {second} and {third}.',
      leader: '{first} is #1 in this chart.',
      newMany: '{count} apps are new to the top 100 today and {dropped} dropped out.',
      newOne: 'One app is new to the top 100 today and {dropped} dropped out.',
      newNone: 'No new apps entered the top 100 today.',
      climber: 'The biggest climber is {name}, up {by} places to #{position}.',
      faller: 'The biggest drop is {name}, down {by} places to #{position}.',
      developer: '{developer} has the most apps in this chart ({count}).',
    },
  },
  teaser: {
    title: 'Top charts',
    updated: 'updated {date}',
    storeLabel: 'Store',
    chartLabel: 'Chart',
    categoryLabel: 'Category',
    countryLabel: 'Country',
    noPaid: 'Google Play does not publish a Top Paid chart for this category and country.',
    noData: 'No chart data for this selection yet. Charts are collected once a day.',
    seeFull: 'See the full top {n} →',
    source: 'Source: public {store} charts. Arrows compare with the previous day. Not affiliated with Apple or Google.',
  },
  list: {
    new: 'NEW',
    track: 'Track',
    trackTitle: 'Track keyword ranks for {name}',
  },
};
