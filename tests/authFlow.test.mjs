import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compileFunction } from 'node:vm';
import { setImmediate } from 'node:timers/promises';
import ts from 'typescript';
import * as auth from '../src/utils/auth.ts';

// Run the actual form handlers in memory. Only the imports below are available.
const source = readFileSync(new URL('../src/components/AuthForm.tsx', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  fileName: 'AuthForm.tsx',
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
});
const loadForm = compileFunction(outputText, ['require', 'exports']);
const email = 'fixture@example.invalid';
const session = { user: { id: 'synthetic-worker' } };

function mount(page, main, recovery) {
  const entered = [];
  const slots = [];
  const cleanups = [];
  let index;
  let controls;
  function jsx(type, props) {
    if (props.label) controls.set(props.label, props);
    if (props.title) controls.set(props.title, props);
    if (props.accessibilityRole === 'alert') controls.set('error', props.children);
  }
  const imports = {
    'react/jsx-runtime': { jsx, jsxs: jsx },
    react: {
      useState(initial) {
        const key = index++;
        if (!(key in slots)) slots[key] = initial;
        return [slots[key], value => { slots[key] = value; }];
      },
      useRef(initial) { return slots[index++] ??= { current: initial }; },
      useEffect(effect, deps) {
        // Mount and unmount only. The resend countdown is outside these tests.
        if (!deps.length && !cleanups.length) cleanups.push(effect());
      },
    },
    'react-native': { Keyboard: { dismiss() {} } },
    'expo-router': {},
    './AppBrand': {},
    './LegalLinks': {},
    '@/components/ui/Input': {},
    '@/components/ui/Button': {},
    '@/components/ui/Card': {},
    '@/utils/auth': auth,
    '@/lib/supabase': { getSupabase: () => ({ auth: main }), createAuthClient: () => ({ auth: recovery }) },
    '@/lib/accountSession': { enterAccount: async value => entered.push(value) },
  };
  const exports = {};
  loadForm(name => {
    assert.ok(Object.hasOwn(imports, name), name);
    return imports[name];
  }, exports);
  function render() {
    index = 0;
    controls = new Map();
    exports.AuthForm({ page });
  }
  render();
  return {
    entered,
    get: key => controls.get(key),
    fill(fields) {
      for (const [label, value] of Object.entries(fields)) controls.get(label).onChangeText(value);
      render();
    },
    async submit(title) {
      const button = controls.get(title);
      assert.ok(button && !button.disabled, title);
      button.onPress();
      await setImmediate();
      render();
    },
    unmount() { for (const cleanup of cleanups) cleanup?.(); },
  };
}

test('Daftar, verifikasi enam digit dengan nol di awal, lalu ganti sandi akun yang sama', async () => {
  const calls = [];
  const client = { auth: {
    async signUp(input) { calls.push(input.email); return { data: { session: null } }; },
    async verifyOtp(input) { calls.push(input); return { data: { session } }; },
    async getSession() { return { data: { session } }; },
    async updateUser(input) { calls.push(input); return { data: { user: session.user } }; },
  } };
  const form = mount('register', client.auth);
  form.fill({ 'Nama lengkap': 'Contoh', 'Nomor HP': '08000000000', Email: email,
    'Kata sandi': 'uji-daftar', 'Konfirmasi kata sandi': 'uji-daftar' });
  await form.submit('Daftar');
  assert.equal(form.get('Kode verifikasi').maxLength, 6);
  form.fill({ 'Kode verifikasi': '00123' });
  await form.submit('Verifikasi dan masuk');
  assert.match(form.get('error'), /6 digit/);
  assert.deepEqual(calls, [email]);
  assert.deepEqual(form.entered, []);
  form.fill({ 'Kode verifikasi': '001234' });
  await form.submit('Verifikasi dan masuk');
  assert.deepEqual(form.entered, [session]);
  assert.deepEqual(calls[1], { type: 'signup', token: '001234', email });
  assert.equal(await auth.changePassword(client, session.user.id, 'uji-daftar', 'uji-baru', 'uji-baru'), '');
  assert.deepEqual(calls[2], { current_password: 'uji-daftar', password: 'uji-baru' });
  form.unmount();
});

async function recover(update) {
  const calls = [];
  const form = mount('forgot', {
    async resetPasswordForEmail(address) { calls.push(address); return {}; },
  }, {
    async verifyOtp(input) { calls.push(input); return { data: { session } }; },
    async updateUser(input) { calls.push(input); return update(input); },
    async signOut(input) { calls.push(input); return {}; },
  });
  form.fill({ Email: email });
  await form.submit('Kirim kode');
  form.fill({ 'Kode verifikasi': '041256', 'Kata sandi baru': 'uji-reset', 'Konfirmasi kata sandi': 'uji-reset' });
  await form.submit('Simpan kata sandi');
  assert.deepEqual(calls.slice(0, 3), [email, { email, type: 'recovery', token: '041256' }, { password: 'uji-reset' }]);
  assert.deepEqual(form.entered, []);
  return { calls, form };
}

test('Sandi lemah dapat diperbaiki tanpa mengulangi OTP, sesi pemulihan keluar sekali', async () => {
  const { calls, form } = await recover(({ password }) =>
    password === 'uji-reset' ? { error: { code: 'weak_password' } } : {});
  assert.equal(form.get('Kode verifikasi'), undefined);
  assert.match(form.get('error'), /lebih kuat/);
  form.fill({ 'Kata sandi baru': 'uji-pengganti', 'Konfirmasi kata sandi': 'uji-pengganti' });
  await form.submit('Simpan kata sandi');
  assert.ok(form.get('Masuk'));
  form.unmount();
  assert.deepEqual(calls.slice(3), [{ password: 'uji-pengganti' }, { scope: 'local' }]);
  assert.deepEqual(form.entered, []);
});

test('Meninggalkan pemulihan setelah OTP terverifikasi menutup klien terpisah', async () => {
  const { calls, form } = await recover(() => ({ error: { code: 'weak_password' } }));
  form.unmount();
  assert.deepEqual(calls.slice(3), [{ scope: 'local' }]);
});

test('Sesi pemulihan kedaluwarsa kembali ke permintaan kode dan menutup klien sekali', async () => {
  const { calls, form } = await recover(() => ({ error: { status: 401 } }));
  assert.match(form.get('error'), /Minta kode baru/);
  assert.equal(form.get('Kode verifikasi'), undefined);
  assert.equal(form.get('Kata sandi baru'), undefined);
  assert.ok(form.get('Kirim kode'));
  form.unmount();
  assert.deepEqual(calls.slice(3), [{ scope: 'local' }]);
});
