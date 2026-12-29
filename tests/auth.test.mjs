import test from 'node:test';
import assert from 'node:assert/strict';
import { authMessage, registerAccount, validateAuth, verifiedProfile, verifyCode } from '../src/utils/auth.ts';
import { ownerKey } from '../src/utils/projects.ts';
import { notificationOwner } from '../src/utils/notificationPolicy.ts';

const email = 'uji@example.test';
const session = { user: { id: 'one' } };

test('Kode 6 digit wajib, termasuk nol di depan dan kata sandi baru', () => {
  for (const code of ['', '12345', '1234567', '12345x']) {
    assert.ok(validateAuth('forgot', email, 'abcdefgh', '', code));
  }
  assert.ok(validateAuth('forgot', email, 'short', '', '012345'));
  assert.equal(validateAuth('forgot', email, 'abcdefgh', '', '012345'), '');
  assert.ok(validateAuth('register', email, 'abcdefgh', '   '));
  assert.ok(validateAuth('login', '', 'pw', ''));
  assert.equal(validateAuth('login', email, 'pw', ''), '');
});

test('Pendaftaran memerlukan dua kata sandi yang sama persis sebelum tahap OTP', () => {
  const check = confirmation => validateAuth('register', email, 'abcdefgh', 'Tim', undefined, { confirmation, phone: '081234567890' });
  assert.match(check(''), /Ulangi/);
  assert.match(check('Abcdefgh'), /tidak sama/);
  assert.match(check('abcdefgh '), /tidak sama/);
  assert.equal(check('abcdefgh'), '');
  assert.equal(validateAuth('register', email, '', '', '012345'), '');
});

test('Nomor HP wajib hanya saat mendaftar, sebelum menghubungi Supabase', async () => {
  const check = phone => validateAuth('register', email, 'abcdefgh', 'Tim', undefined, { phone, confirmation: 'abcdefgh' });
  for (const phone of ['', '   ', '08123', 'abcdefgh', '1234567890123456']) {
    assert.match(check(phone), /nomor HP/);
    await assert.rejects(registerAccount({}, email, 'abcdefgh', 'Tim', 'job_seeker', phone), /Nomor HP/);
  }
  assert.equal(check('+62 812-3456-7890'), '');
});

test('Pendaftaran membawa nama dan peran ke trigger, menunggu konfirmasi', async () => {
  const client = { auth: { async signUp(input) {
    assert.equal(input.email, email);
    assert.deepEqual(input.options.data, { display_name: 'Tim', role: 'employer', phone: '081234567890' });
    return { data: { session: null } };
  } } };
  assert.equal(await registerAccount(client, email, 'abcdefgh', ' Tim ', 'employer', ' 081234567890 '), null);
});

test('Verifikasi membedakan konfirmasi dan pemulihan', async () => {
  const calls = [];
  const client = { auth: { async verifyOtp(input) {
    calls.push(input);
    return { data: { session } };
  } } };
  await assert.rejects(verifyCode(client, email, '1234', 'signup'));
  for (const type of ['signup', 'recovery']) {
    assert.equal(await verifyCode(client, email, '012345', type), session);
  }
  assert.deepEqual(calls.map(c => c.type), ['signup', 'recovery']);
  assert.equal(calls[0].token, '012345');
});

function mockProfile(row, confirmed = true) {
  return {
    auth: { getUser: async () => ({ data: { user: {
      id: 'one', email, email_confirmed_at: confirmed ? 'today' : null, user_metadata: { role: 'admin' },
    } } }) },
    from(table) {
      assert.equal(table, 'profiles');
      return { select: () => ({ eq: (key, id) => {
        assert.equal(key, 'id');
        assert.equal(id, 'one');
        return { single: async () => ({ data: row }) };
      } }) };
    },
  };
}

test('Peran berasal dari profil terverifikasi, identitas stabil setelah email berubah', async () => {
  const user = await verifiedProfile(mockProfile({ id: 'one', role: 'job_seeker', display_name: 'Uji' }), session);
  assert.equal(user.role, 'job_seeker');
  for (const key of [ownerKey, notificationOwner]) {
    assert.equal(key(user), key({ ...user, email: 'baru@example.test' }));
    assert.notEqual(key(user), key({ ...user, authId: 'two' }));
  }
});

test('Sesi tidak membuka profil kosong, tidak terkait, atau belum terkonfirmasi', async () => {
  for (const data of [null, { id: 'two', role: 'admin', display_name: 'Tim' }, { id: 'one', role: 'other' }]) {
    await assert.rejects(verifiedProfile(mockProfile(data), session));
  }
  await assert.rejects(verifiedProfile(mockProfile({}, false), session));
  assert.ok(!authMessage(new Error(email)).includes(email));
});
