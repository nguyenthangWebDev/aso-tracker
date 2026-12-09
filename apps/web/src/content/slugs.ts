// Slugs only (imported by middleware's route guard — keep it tiny, no content here).
// test/content.test.ts checks these match content/guides.ts and content/compare.ts.
export const GUIDE_SLUGS = [
  'track-app-keyword-rankings',
  'app-store-keyword-field',
  'app-store-vs-google-play-aso',
  'why-app-ranking-dropped',
  'choose-keywords-for-your-app',
] as const;

export const COMPARE_SLUGS = ['appfigures', 'apptweak', 'sensor-tower', 'astro'] as const;
