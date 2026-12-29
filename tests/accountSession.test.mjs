import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { setImmediate } from 'node:timers/promises';
import test from 'node:test';
import { fixture } from './fixtures/session.mjs';

// Load the actual lifecycle with in-memory adapters, never native storage or Auth.
const mocks = new Set(['expo-secure-store', 'react-native', './supabase', '@/utils/auth', '@/store/useAppStore']);
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (mocks.has(specifier) && context.parentURL?.includes('/src/lib/accountSession.ts')) {
      return { shortCircuit: true, url: new URL('./fixtures/session.mjs', import.meta.url).href };
    }
    return next(specifier, context);
  },
});
async function setup(t) {
  Object.assign(fixture, {
    user: null, token: 'fixture', alerts: [], signouts: [], session: null,
    error: null, offline: false, locked: false,
  });
  return import('../src/lib/accountSession.ts?' + encodeURIComponent(t.name));
}
test.after(() => hooks.deregister());
const session = id => ({ user: { id }, refresh_token: 'fixture-' + id });

test('Gangguan sementara mempertahankan sesi, kedaluwarsa menghapusnya', async t => {
  const { restoreAccount } = await setup(t);
  for (const status of [0, 400, 408, 429, 503]) {
    fixture.error = { status };
    await assert.rejects(restoreAccount());
    assert.equal(fixture.token, 'fixture');
  }
  fixture.error = { code: 'refresh_token_not_found', status: 400 };
  await restoreAccount();
  assert.equal(fixture.token, undefined);
  assert.equal(fixture.user, null);
});

test('Profil gagal dimuat setelah rotasi, coba lagi memakai sesi baru', async t => {
  const { restoreAccount } = await setup(t);
  fixture.session = session('one');
  fixture.offline = true;
  await assert.rejects(restoreAccount(), /Offline/);
  assert.equal(fixture.token, 'fixture-one');
  assert.equal(fixture.user, null);
  fixture.offline = false;
  await restoreAccount();
  assert.equal(fixture.user.authId, 'one');
});

test('Masuk ulang dari layar gagal membersihkan sesi SDK dan penyimpanan', async t => {
  const { forgetSession } = await setup(t);
  fixture.session = session('one');
  await forgetSession();
  assert.equal(fixture.token, undefined);
  assert.equal(fixture.session, null);
  assert.deepEqual(fixture.signouts, ['local']);
});

test('Keluar saat offline, lalu abaikan perubahan sesi akun sebelumnya', async t => {
  const { enterAccount, closeAccount } = await setup(t);
  fixture.session = session('one');
  await enterAccount(fixture.session);
  const previous = fixture.notify;
  previous('TOKEN_REFRESHED', session('one'));
  fixture.offline = true;
  await Promise.all([closeAccount(), closeAccount()]);
  assert.deepEqual(fixture.signouts, ['local']);
  assert.equal(fixture.token, undefined);
  assert.equal(fixture.user, null);
  fixture.offline = false;
  fixture.session = session('two');
  await assert.rejects(enterAccount(session('one')), /Session changed/);
  await enterAccount(fixture.session);
  previous('SIGNED_OUT');
  previous('TOKEN_REFRESHED', session('one'));
  await setImmediate();
  assert.equal(fixture.user.authId, 'two');
  assert.equal(fixture.token, 'fixture-two');
});

test('Sesi berakhir menutup halaman privat meskipun penyimpanan terkunci', async t => {
  const { enterAccount } = await setup(t);
  fixture.session = session('one');
  await enterAccount(fixture.session);
  fixture.locked = true;
  fixture.notify('SIGNED_OUT');
  await setImmediate();
  assert.equal(fixture.user, null);
  assert.ok(fixture.alerts.includes('Sesi berakhir'));
  assert.deepEqual(fixture.signouts, []);
});
