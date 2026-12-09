// /help — how to use AppRank, one short video per section.
// Placeholders: {keywords} {apps} {competitors} (free-plan limits), {min} (video length).
export const help = {
  meta: {
    title: 'How to use AppRank — video guide',
    description:
      'Step-by-step help with short videos: add your app, track keywords and competitors, read rank charts, set up email alerts and use the free tools.',
  },
  eyebrow: 'Help',
  title: 'How to use AppRank',
  lead: 'Four short videos and step-by-step notes. Most people are tracking their first keywords within two minutes.',
  onThisPage: 'On this page',
  videoLength: '{min} min video',
  videoNote: 'The videos have captions built in and no sound. Store icons show as grey tiles in the recordings.',
  sections: [
    {
      id: 'get-started',
      title: 'Get started: add your app, keywords and competitors',
      intro: 'Everything you need to start daily tracking.',
      steps: [
        '**Sign in** with Google, with email + password, or with a one-time link sent to your email. The first sign-in creates your account.',
        'On **Overview**, paste an App Store or Google Play link into **Add an app** and click **Add app**. AppRank fills in the name, icon and developer and opens the app page.',
        'Under **Add keywords**, type one keyword per line, pick the **country** and click **Add keywords**. New keywords show **Pending** until the next daily check.',
        'Under **Competitors**, paste a competitor’s store link or ID and click **Add competitor**. Competitors must be on the same store as your app (up to {competitors} per app).',
      ],
      tip: 'The **Track** button in the free rank checker and in top charts pre-fills the Add app form for you.',
    },
    {
      id: 'read-ranks',
      title: 'Read your rankings',
      intro: 'The app page shows where you rank today and how that changed over time.',
      steps: [
        'The four stats at the top: keywords tracked, average rank, keywords in the top 10, and how many keywords moved up or down since the last check.',
        'The **rank chart** puts #1 at the top. Your app is the solid line, competitors are dashed. A gap means the app was not in the top results that day. Hover to see each day; switch between **30 days** and **90 days**.',
        'The **keyword table** shows today’s rank, the change, a 14-day sparkline and each competitor’s rank. Use **Filter** to find a keyword and **Sort** by rank, change or name.',
        'Click a keyword to show its history in the chart.',
      ],
      tip: '“Not ranked” means outside the top 200 (App Store) or top 250 (Google Play). App Store ranks come from iTunes Search data and can differ slightly from what you see on a device.',
    },
    {
      id: 'overview-alerts',
      title: 'Overview, email alerts and your account',
      intro: 'Keep an eye on all your apps at once and get an email when something big happens.',
      steps: [
        '**Overview** adds up all your apps, lists each app with its key numbers and shows the **Biggest moves** since the last check.',
        'The usage card shows what you have used. During the free beta you can track {keywords} keywords, {apps} apps and {competitors} competitors per app.',
        '**Email alerts**: tick or untick the box and click **Save**. You get at most one email a day, when a rank moves 5+ places or enters or leaves the top 10.',
        'At the bottom of the sidebar: the **key** icon sets or changes your password, the **arrow** next to your email signs you out. The **globe** at the top changes the language.',
      ],
      tip: 'The first check of a new keyword never sends an alert — there is nothing to compare it with yet.',
    },
    {
      id: 'free-tools',
      title: 'Free tools (no account needed)',
      intro: 'Useful on their own, and a quick way to find apps worth tracking.',
      steps: [
        '**Keyword rank checker**: enter a keyword, pick a country and (optionally) paste your App Store link. You get your app’s rank and the top 200 apps instantly. App Store only.',
        '**Top charts**: Top Free, Paid and Grossing for the App Store and Google Play in 8 countries and 12 categories, updated daily with up/down arrows and new entries.',
        '**App ideas**: about 50 niches scored 0–100 for opportunity from live store data, updated every week.',
        '**Guides** and **comparisons** (in English): practical ASO guides and how AppRank compares with other tools.',
      ],
      tip: '',
    },
  ],
  faq: {
    title: 'Frequently asked questions',
    items: [
      {
        q: 'When do ranks update?',
        a: 'Once a day, around 01:00 UTC. A keyword you add today gets its first rank at the next daily check.',
      },
      {
        q: 'Why is my rank different from what I see on my phone?',
        a: 'App Store results depend on the device, search history and time of day. AppRank uses non-personalized iTunes Search data, so small differences are normal; the trend is what matters.',
      },
      {
        q: 'Can I track Google Play apps?',
        a: 'Yes. Add a Google Play link on Overview and track keywords the same way. The free rank checker is App Store only.',
      },
      {
        q: 'What happens when I reach the limit?',
        a: 'You will see a message and nothing new is added. Nothing you already track is deleted.',
      },
      {
        q: 'How do I remove a keyword or an app?',
        a: 'Use the × at the end of a keyword row to stop tracking it, or **Delete app** at the top of the app page. Both delete the ranking history too.',
      },
    ],
  },
  cta: {
    title: 'Ready to try it?',
    body: 'Free during the beta. No card, no SDK, no store credentials.',
    start: 'Start tracking free',
    checker: 'Try the free rank checker',
  },
};
