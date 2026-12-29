import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compileFunction } from 'node:vm';
import ts from 'typescript';

const source = readFileSync(new URL('../src/utils/notifications.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
});

function device() {
  const state = { owner: 'worker', allowed: true, permission: { granted: true }, scheduled: [] };
  const sdk = { __esModule: true,
    IosAuthorizationStatus: { PROVISIONAL: 3 },
    SchedulableTriggerInputTypes: { DATE: 'date' },
    getPermissionsAsync: async () => state.permission,
    requestPermissionsAsync: async () => { state.requested = true; return state.permission; },
    setNotificationHandler(handler) { state.handler = handler; },
    async scheduleNotificationAsync(request) { state.scheduled.push(request); return 'fixture'; },
  };
  const modules = {
    'expo-notifications': sdk, 'expo-constants': {
      __esModule: true, default: { executionEnvironment: 'standalone', easConfig: { projectId: 'fixture' } },
      ExecutionEnvironment: { StoreClient: 'storeClient' },
    }, 'react-native': { Platform: { OS: 'ios' } },
    '@/store/notificationSettings': {
      activeRecipient: () => state.owner, allowsInstantNotification: () => state.allowed,
    },
  };
  const api = {};
  compileFunction(outputText, ['require', 'exports'])(key => modules[key], api);
  return { api, state, sdk };
}

test('Token dari listener diteruskan ke Expo tanpa membaca token native lagi', async () => {
  const { api, sdk } = device();
  const devicePushToken = { type: 'android', data: 'fixture' };
  let reads = 0, exchanges = 0;
  sdk.getDevicePushTokenAsync = async () => { reads++; return devicePushToken; };
  sdk.getExpoPushTokenAsync = async options => {
    exchanges++;
    assert.equal(options.devicePushToken, devicePushToken);
    return { data: 'registered' };
  };
  const rotate = () => api.registerForPushNotificationsAsync(devicePushToken);
  assert.deepEqual(await Promise.all([rotate(), rotate()]), ['registered', 'registered']);
  assert.equal(reads, 0);
  assert.equal(exchanges, 1);
  assert.equal(await api.registerForPushNotificationsAsync(), 'registered');
  assert.equal(reads, 1);
});

test('Registrasi macet dapat dicoba lagi setelah batas waktu', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const { api, sdk } = device();
  const native = { type: 'android', data: 'fixture' };
  sdk.getExpoPushTokenAsync = () => new Promise(() => {});
  const pending = api.registerForPushNotificationsAsync(native);
  await new Promise(resolve => setImmediate(resolve));
  t.mock.timers.tick(15001);
  assert.equal(await pending, null);
  sdk.getExpoPushTokenAsync = async () => ({ data: 'ready' });
  assert.equal(await api.registerForPushNotificationsAsync(native), 'ready');
});

test('Pemeriksaan awal tidak meminta izin hingga pengguna memilih Aktifkan', async () => {
  const { api, state } = device();
  for (const [permission, expected] of [
    [{ granted: true }, 'allowed'],
    [{ ios: { status: 3 } }, 'quiet'],
    [{ granted: false, canAskAgain: false }, 'blocked'],
    [{ granted: false, canAskAgain: true }, 'ask'],
  ]) {
    state.permission = permission;
    assert.equal(await api.checkPermission(), expected);
    assert.equal(state.requested, undefined);
  }
  state.permission = { granted: true };
  assert.equal(await api.checkPermission(true), 'allowed');
  assert.equal(state.requested, true);
});

test('Pengiriman dibatalkan jika akun atau preferensi berubah selama pemeriksaan izin', async () => {
  for (const patch of [{ owner: 'other' }, { allowed: false }]) {
    const { api, state } = device();
    const pending = api.sendLocalNotification('Pesan', 'Uji', { type: 'chat_message' });
    Object.assign(state, patch);
    await pending;
    assert.equal(state.scheduled.length, 0);
  }
});

test('Izin ditolak tidak mengirim pemberitahuan dan izin sementara tidak bersuara', async () => {
  const { api, state } = device();
  state.permission = { granted: false };
  await api.sendLocalNotification('Pesan', 'Uji');
  assert.equal(state.scheduled.length, 0);
  state.permission.ios = { status: 3 };
  await api.sendLocalNotification('Pesan', 'Uji');
  assert.equal(state.scheduled[0].content.sound, false);
});

test('Notifikasi server tidak menggandakan banner lokal saat aplikasi aktif', async () => {
  const { api, state } = device();
  await api.configureNotifications();
  const data = { type: 'chat_message', recipient: 'worker', remote: true };
  const request = { content: { data } };
  assert.equal((await state.handler.handleNotification({ request })).shouldShowBanner, false);
  delete data.remote;
  assert.equal((await state.handler.handleNotification({ request })).shouldShowBanner, true);
});

test('Pengingat terpisah dari preferensi instan dan hanya tampil untuk akun penerima', async () => {
  const { api, state } = device();
  await api.configureNotifications();
  state.allowed = false;
  await api.scheduleInterview(Date.now() + 60000);
  const request = state.scheduled[0];
  assert.equal(request.content.data.recipient, 'worker');
  const display = () => state.handler.handleNotification({ request });
  assert.equal((await display()).shouldShowBanner, true);
  state.owner = 'other';
  assert.equal((await display()).shouldShowBanner, false);
});
