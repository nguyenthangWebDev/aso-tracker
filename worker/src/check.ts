// Manual check, to compare with what you see in the store app:
//   npm run check -w @aso/worker -- ios "photo editor" us 310633997
//   npm run check -w @aso/worker -- android "photo editor" us com.example.app

import { searchAndroid } from './android';
import { searchIos } from './ios';

async function main() {
  const [platform, term, country = 'us', storeId] = process.argv.slice(2);
  if ((platform !== 'ios' && platform !== 'android') || !term) {
    console.log('usage: check <ios|android> "<term>" [country] [storeId]');
    process.exit(1);
  }
  const ids = platform === 'ios' ? await searchIos(term, country) : await searchAndroid(term, country);
  console.log(`${ids.length} results for "${term}" (${platform}, ${country})`);
  ids.slice(0, 20).forEach((id, i) => console.log(`${String(i + 1).padStart(3)}. ${id}`));
  if (storeId) {
    const pos = ids.indexOf(storeId);
    console.log(pos >= 0 ? `\n${storeId} is ranked #${pos + 1}` : `\n${storeId} is not in the results`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
