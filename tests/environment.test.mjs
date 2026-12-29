import assert from 'node:assert/strict';
import test from 'node:test';
import configure from '../app.config.js';
import environment from '../src/utils/environment.js';
import app from '../app.json' with { type: 'json' };

const { developmentRef, localKey } = environment;
const prod = 'abcdefghijklmnopqrst';
const url = ref => 'https://' + ref + '.supabase.co';

function build(env, ref, profile, approved = prod, ads = {}) {
  const original = process.env;
  try {
    process.env = {
      EXPO_PUBLIC_APP_ENV: env,
      EXPO_PUBLIC_SUPABASE_URL: url(ref),
      EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture',
      SUPABASE_PRODUCTION_REF: approved,
      EAS_BUILD_PROFILE: profile,
      ...ads,
    };
    return configure({ config: app.expo });
  } finally {
    process.env = original;
  }
}

const ids = {
  ADMOB_ANDROID_APP_ID: 'ca-app-pub-1234567890123456~1234567890',
  ADMOB_ANDROID_REWARDED_ID: 'ca-app-pub-1234567890123456/0987654321',
};
const sdk = config => config.plugins.find(p => p[0] === 'react-native-google-mobile-ads')[1];

test('Preview menjaga implementasi WorkDatabase saat startup Android', () => {
  const android = config => config.plugins.find(p => p[0] === 'expo-build-properties')[1].android;
  for (const input of [{}, ids]) {
    const options = android(build('development', developmentRef, 'preview', prod, input));
    assert.equal(options.enableMinifyInReleaseBuilds, false);
    assert.equal(options.enableShrinkResourcesInReleaseBuilds, false);
  }
  const release = android(build('production', prod, 'production'));
  assert.match(release.extraProguardRules, /-keep class androidx\.work\.impl\.\*\*/);
  assert.equal(release.enableMinifyInReleaseBuilds, undefined);
});

test('Preview AdMob mengganti App ID Android saja, tanpa mengubah unit demo lintas build', () => {
  const preview = build('development', developmentRef, 'preview', prod, ids);
  assert.deepEqual(sdk(preview), { ...sdk(app.expo), androidAppId: ids.ADMOB_ANDROID_APP_ID });
  assert.equal(preview.extra.admobPreview.rewarded, ids.ADMOB_ANDROID_REWARDED_ID);
  assert.deepEqual(preview.extra.eas, app.expo.extra.eas);
  assert.equal(sdk(build('development', developmentRef, 'preview')).androidAppId, 'ca-app-pub-3940256099942544~3347511713');
  assert.deepEqual(build('production', prod, 'production', prod, ids), app.expo);
});

test('Tolak pasangan ID AdMob parsial, tertukar, contoh atau berbeda penerbit', () => {
  for (const ads of [
    { ...ids, ADMOB_ANDROID_APP_ID: '' },
    { ...ids, ADMOB_ANDROID_REWARDED_ID: '' },
    { ...ids, ADMOB_ANDROID_APP_ID: ids.ADMOB_ANDROID_REWARDED_ID },
    { ...ids, ADMOB_ANDROID_REWARDED_ID: 'ca-app-pub-9999999999999999/0987654321' },
    { ADMOB_ANDROID_APP_ID: sdk(app.expo).androidAppId, ADMOB_ANDROID_REWARDED_ID: 'ca-app-pub-3940256099942544/5224354917' },
  ]) assert.throws(() => build('development', developmentRef, 'preview', prod, ads), /AdMob/);
});

test('Dev dan produksi memakai identitas aplikasi berbeda', () => {
  const dev = build('development', developmentRef, 'preview');
  const release = build('production', prod, 'production');
  assert.deepEqual(release, app.expo);
  assert.notEqual(dev.android.package, release.android.package);
  assert.notEqual(dev.ios.bundleIdentifier, release.ios.bundleIdentifier);
  assert.notEqual(dev.scheme, release.scheme);
});

test('Tolak profil, lingkungan dan proyek yang tidak sesuai', () => {
  assert.throws(() => build('production', developmentRef, 'production', developmentRef));
  assert.throws(() => build('production', developmentRef, 'production'));
  assert.throws(() => build('production', prod, 'production', ''));
  assert.throws(() => build('development', prod, 'preview'));
  assert.throws(() => build('production', prod, 'preview'));
  assert.throws(() => build('development', developmentRef, 'production'));
  assert.throws(() => build('typo', developmentRef, ''));
});

test('Pertahankan data dev dan pisahkan berkas lokal per proyek', () => {
  const file = 'cv-1.pdf';
  assert.equal(localKey(file, 'development', url(developmentRef)), file);
  const release = localKey(file, 'production', url(prod));
  assert.notEqual(release, file);
  assert.notEqual(release, localKey(file, 'development', url(prod)));
  assert.notEqual(release, localKey(file, 'production', url('x'.repeat(20))));
});
