import { describe, expect, it } from 'vitest';
import { parseStoreInput, storeUrl, isValidAndroidPackage } from '../src/store-url';

describe('parseStoreInput — iOS', () => {
  it.each([
    ['https://apps.apple.com/us/app/whatsapp-messenger/id310633997', '310633997', 'us'],
    ['https://apps.apple.com/vn/app/zalo/id579523206?l=vi', '579523206', 'vn'],
    ['https://apps.apple.com/app/id310633997', '310633997', null],
    ['apps.apple.com/gb/app/whatsapp/id310633997', '310633997', 'gb'],
    ['https://itunes.apple.com/us/app/whatsapp/id310633997?mt=8', '310633997', 'us'],
    ['https://www.apps.apple.com/us/app/x/id123456#reviews', '123456', 'us'],
    ['310633997', '310633997', null],
    ['id310633997', '310633997', null],
    ['  ID310633997  ', '310633997', null],
  ])('%s', (input, storeId, country) => {
    expect(parseStoreInput(input)).toEqual({ platform: 'ios', storeId, country });
  });
});

describe('parseStoreInput — Android', () => {
  it.each([
    ['https://play.google.com/store/apps/details?id=com.whatsapp', 'com.whatsapp', null],
    ['https://play.google.com/store/apps/details?id=com.whatsapp&hl=en&gl=US', 'com.whatsapp', 'us'],
    ['play.google.com/store/apps/details?hl=vi&id=com.zing.zalo', 'com.zing.zalo', null],
    ['market://details?id=com.spotify.music', 'com.spotify.music', null],
    ['com.whatsapp', 'com.whatsapp', null],
    ['org.telegram.messenger_web', 'org.telegram.messenger_web', null],
  ])('%s', (input, storeId, country) => {
    expect(parseStoreInput(input)).toEqual({ platform: 'android', storeId, country });
  });
});

describe('parseStoreInput — invalid', () => {
  it.each([
    '',
    '   ',
    'hello world',
    'https://example.com/app/id123456',
    'https://apps.apple.com/us/app/whatsapp',
    'https://play.google.com/store/apps/details',
    'https://play.google.com/store/apps/details?id=bad id',
    'apps.apple.com',
    'whatsapp',
    'https://play.google.com/store/apps/details?id=1com.x',
  ])('%j → null', (input) => {
    expect(parseStoreInput(input)).toBeNull();
  });
});

describe('storeUrl', () => {
  it('builds iOS and Android links', () => {
    expect(storeUrl('ios', '310633997', 'vn')).toBe('https://apps.apple.com/vn/app/id310633997');
    expect(storeUrl('android', 'com.whatsapp', 'us')).toBe(
      'https://play.google.com/store/apps/details?id=com.whatsapp&gl=US',
    );
  });
});

describe('isValidAndroidPackage', () => {
  it('needs at least two segments', () => {
    expect(isValidAndroidPackage('com.x')).toBe(true);
    expect(isValidAndroidPackage('whatsapp')).toBe(false);
    expect(isValidAndroidPackage('com..x')).toBe(false);
  });
});
