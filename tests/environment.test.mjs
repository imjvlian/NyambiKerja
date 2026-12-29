import assert from 'node:assert/strict';
import test from 'node:test';
import configure from '../app.config.js';
import environment from '../src/utils/environment.js';
import app from '../app.json' with { type: 'json' };

const { developmentRef, localKey } = environment;
const prod = 'abcdefghijklmnopqrst';
const url = ref => 'https://' + ref + '.supabase.co';

function build(env, ref, profile, approved = prod) {
  const original = process.env;
  try {
    process.env = {
      EXPO_PUBLIC_APP_ENV: env,
      EXPO_PUBLIC_SUPABASE_URL: url(ref),
      EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture',
      SUPABASE_PRODUCTION_REF: approved,
      EAS_BUILD_PROFILE: profile,
    };
    return configure({ config: app.expo });
  } finally {
    process.env = original;
  }
}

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
