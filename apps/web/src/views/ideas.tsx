import type { Metadata } from 'next';
import type { PlatformValue } from '@aso/shared';
import type { Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { IDEAS_HREF } from '@/components/ideas-index';
import { pageMetadata } from './page-metadata';

export { IdeasIndex } from '@/components/ideas-index';

/** Metadata for /ideas (App Store) and /ideas/google-play in the given language. */
export function ideasIndexMetadata(lang: Locale, platform: PlatformValue): Metadata {
  const t = getMessages(lang).ideas.meta;
  const title = platform === 'ios' ? t.iosTitle : t.androidTitle;
  const description = platform === 'ios' ? t.iosDescription : t.androidDescription;
  return pageMetadata(lang, IDEAS_HREF[platform], title, description);
}
