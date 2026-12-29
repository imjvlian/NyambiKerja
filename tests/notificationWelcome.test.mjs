import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setImmediate } from 'node:timers/promises';
import test from 'node:test';
import { compileFunction } from 'node:vm';
import ts from 'typescript';

const source = readFileSync('src/components/NotificationWelcome.tsx', 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
});

async function simulate(permission, seen = new Map(), instant = true) {
  let prompt, cleanup;
  const events = [];
  const user = { authId: 'fixture', role: 'job_seeker' };
  const jsx = (_, props) => props;
  const modules = {
    react: {
      useState: () => [prompt, value => { prompt = value; }],
      useEffect: fn => { cleanup ??= fn(); },
      useRef: current => ({ current }),
    },
    'react/jsx-runtime': { jsx, jsxs: jsx },
    'react-native': { Platform: { OS: 'android' }, AppState: { addEventListener: () => ({ remove() {} }) } },
    'expo-linking': { openSettings: async () => { events.push('settings'); } },
    '@react-native-async-storage/async-storage': { __esModule: true, default: {
      getItem: async key => seen.get(key),
      setItem: async (key, value) => seen.set(key, value),
    } },
    '@/store/notificationSettings': { useNotificationSettings: () => ({ ready: true, preferences: { instant } }) },
    '@/store/useAppStore': { useAppStore: { getState: () => ({ user, setPushToken: token => events.push(token) }) } },
    '@/utils/environment': { localKey: key => key },
    '@/utils/notifications': {
      checkPermission: async request => {
        if (!request) return permission;
        events.push('request');
        return 'allowed';
      },
      registerForPushNotificationsAsync: async () => 'token',
    },
  };
  const api = {};
  compileFunction(outputText, ['require', 'exports'])(name => modules[name] ?? {}, api);
  const render = () => api.NotificationWelcome({ user });
  render();
  await setImmediate();
  const modal = render();
  const buttons = modal?.children.children.children.filter(item => item.title);
  return { modal, events, press: async title => {
    buttons.find(item => item.title === title).onPress();
    await setImmediate();
  } };
}

test('Nanti saja tersimpan untuk login berikutnya tanpa meminta izin', async () => {
  const storage = new Map();
  const first = await simulate('ask', storage);
  await first.press('Nanti saja');
  assert.deepEqual(first.events, []);
  assert.equal((await simulate('ask', storage)).modal, null);
});

test('Aktifkan meminta izin lalu mendaftarkan token, izin diblokir menuju pengaturan', async () => {
  const ask = await simulate('ask');
  await ask.press('Aktifkan');
  assert.deepEqual(ask.events, ['request', 'token']);
  const blocked = await simulate('blocked');
  await blocked.press('Buka pengaturan');
  assert.deepEqual(blocked.events, ['settings']);
});

test('Lewati ajakan untuk izin aktif, senyap, tidak tersedia, atau preferensi nonaktif', async () => {
  for (const permission of ['allowed', 'quiet', 'unavailable']) {
    assert.equal((await simulate(permission)).modal, null);
  }
  assert.equal((await simulate('ask', new Map(), false)).modal, null);
});
