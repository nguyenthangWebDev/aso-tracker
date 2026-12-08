import { PageSkeleton } from '@/components/skeleton';
import { getMessages } from '@/i18n/messages';
import { cookieLocale } from '@/i18n/server';

export default async function Loading() {
  return <PageSkeleton table label={getMessages(await cookieLocale()).app.loading} />;
}
