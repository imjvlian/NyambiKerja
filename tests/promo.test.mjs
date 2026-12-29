import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { compileFunction } from 'node:vm';
import ts from 'typescript';
import { applyPromo, promoState } from '../src/utils/promo.ts';

test('Poin demo menjadi kredit CV tanpa mengubah dompet atau membuat kredit negatif', () => {
  const initial = promoState(null);
  assert.equal(applyPromo(initial, 'redeem'), initial);
  const earned = applyPromo(initial, 'earn');
  assert.equal(earned.points, 10);
  const redeemed = applyPromo(earned, 'redeem');
  assert.deepEqual(redeemed, { day: initial.day, views: 1, points: 0, credits: 1 });
  const spent = applyPromo(redeemed, 'export');
  assert.equal(spent.credits, 0);
  assert.equal(applyPromo(spent, 'export'), spent);
  assert.throws(() => promoState(JSON.stringify({ ...spent, credits: -1 })));
});

test('Batas lima iklan direset tengah malam WIB. Poin dan kredit tetap tersimpan.', () => {
  const before = Date.parse('2026-12-29T16:59:59Z');
  let state = promoState(null, before);
  for (let i = 0; i < 8; i++) state = applyPromo(state, 'earn');
  assert.equal(state.views, 5);
  assert.equal(state.points, 50);
  const saved = JSON.stringify(applyPromo(state, 'redeem'));
  assert.deepEqual(promoState(saved, before + 1000), { day: '2026-12-30', points: 40, credits: 1, views: 0 });
});

test('Boost 24 jam membutuhkan 50 poin dan tidak memakai kredit CV', () => {
  const start = { ...promoState(null), credits: 1, points: 49 };
  assert.equal(applyPromo(start, 'boost'), start);
  const redeemed = applyPromo({ ...start, points: 50 }, 'boost');
  assert.deepEqual(redeemed, { ...start, points: 0 });
  assert.equal(applyPromo(redeemed, 'boost'), redeemed);
});

const js = ts.transpileModule(readFileSync('src/lib/demoAds.ts', 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText;

function simulate(events, { native = true, env = 'development', consent = true } = {}) {
  const handlers = new Map();
  const tools = [];
  let stored;
  const ad = {
    addAdEventListener(event, callback) {
      handlers.set(event, callback);
      return () => handlers.delete(event);
    },
    load() { handlers.get('loaded')(); },
    async show() { for (const event of events) handlers.get(event)?.(); },
  };
  const exports = {};
  function require(name) {
    if (name === '@react-native-async-storage/async-storage') return {
      getItem: async () => stored,
      setItem: async (_, value) => { stored = value; },
    };
    if (name === 'react-native') return { Platform: { OS: 'android' }, TurboModuleRegistry: { get: () => native } };
    assert.ok(native && env === 'development');
    assert.equal(name, 'react-native-google-mobile-ads');
    return {
      __esModule: true, default: () => ({
        initialize: async () => {},
        setRequestConfiguration: async config => tools.push(config.testDeviceIdentifiers),
        openDebugMenu: unit => tools.push(unit),
        openAdInspector: async () => tools.push('inspector'),
      }),
      AdsConsent: { gatherConsent: async () => ({ canRequestAds: consent }) },
      TestIds: { REWARDED: 'demo-only' },
      AdEventType: { CLOSED: 'closed', ERROR: 'error' },
      RewardedAdEventType: { LOADED: 'loaded', EARNED_REWARD: 'earned' },
      RewardedAd: { createForAdRequest(id, options) {
        assert.equal(id, 'demo-only');
        assert.equal(options.requestNonPersonalizedAdsOnly, true);
        return ad;
      } },
    };
  }
  compileFunction(js, ['require', 'exports', 'process'])(require, exports, { env: { EXPO_PUBLIC_APP_ENV: env } });
  return { ...exports, handlers, tools };
}

test('Registrasi perangkat uji terbatas pada admin dan berlaku lagi saat SDK dimuat', async () => {
  const sdk = simulate([]);
  const id = 'AB'.repeat(16);
  assert.equal(await sdk.setTestDevice(id, () => false), false);
  assert.equal(await sdk.setTestDevice('invalid', () => true), false);
  assert.equal(await sdk.setTestDevice(id, () => true), true);
  assert.equal(await sdk.inspectAds('load', undefined, () => true), true);
  assert.deepEqual(sdk.tools, [[id], [id]]);
  assert.equal(sdk.handlers.size, 0);
});

test('Diagnostik AdMob memeriksa sesi admin dan tidak memberikan poin atau meminta tayangan', async () => {
  const sdk = simulate([]);
  assert.equal(await sdk.inspectAds('unit', undefined, () => true), false);
  assert.equal(await sdk.inspectAds('inspector', undefined, () => false), false);
  let checks = 0;
  assert.equal(await sdk.inspectAds('unit', 'fixture', () => ++checks < 3), false);
  assert.deepEqual(sdk.tools, []);
  assert.equal(await sdk.inspectAds('unit', 'fixture', () => true), true);
  assert.equal(await sdk.inspectAds('inspector', undefined, () => true), true);
  assert.deepEqual(sdk.tools, ['fixture', 'inspector']);
  assert.equal(sdk.handlers.size, 0);
});

test('Hanya event reward memberi hasil, penutupan dini dan kegagalan tidak', async () => {
  const complete = simulate(['earned', 'earned', 'closed']);
  const first = complete.showDemoAd(() => true);
  assert.equal(await complete.showDemoAd(() => true), false);
  assert.equal(await first, true);
  assert.equal(complete.handlers.size, 0);
  assert.equal(await simulate(['closed']).showDemoAd(() => true), false);
  await assert.rejects(simulate(['error']).showDemoAd(() => true));
  await assert.rejects(simulate([], { consent: false }).showDemoAd(() => true));
});

test('Expo Go, produksi dan sesi yang berubah tidak menayangkan iklan', async () => {
  for (const options of [{ native: false }, { env: 'production' }]) {
    assert.equal(await simulate([], options).showDemoAd(() => true), false);
  }
  assert.equal(await simulate([]).showDemoAd(() => false), false);
});
