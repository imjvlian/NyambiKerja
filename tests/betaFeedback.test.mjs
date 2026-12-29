import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { compileFunction } from 'node:vm';
import ts from 'typescript';

function load(component, modules) {
  const { outputText } = ts.transpileModule(readFileSync('src/components/' + component + '.tsx', 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  });
  const api = {};
  compileFunction(outputText, ['require', 'exports'])(name => modules[name] ?? {}, api);
  return api;
}

const jsx = (type, props) => ({ type, ...props });
const modules = { 'react/jsx-runtime': { jsx, jsxs: jsx }, '@/hooks/useAccentColor': { useAccentColor: () => 'lime' } };

test('Pengaturan semua peran hanya menawarkan masukan pada preview yang ditandai', () => {
  const expoConfig = { version: '0.9.9', extra: {} };
  const user = {};
  const { AboutCard } = load('LegalLinks', {
    ...modules,
    'expo-constants': { __esModule: true, default: { expoConfig } },
    '@/store/useAppStore': { useAppStore: select => select({ user }) },
    './BetaFeedback': { BetaFeedback: 'feedback' },
  });
  for (user.role of ['job_seeker', 'employer', 'admin']) {
    for (expoConfig.extra.internalBeta of [true, false, undefined, 'false']) {
      const entry = AboutCard().children.find(child => child?.type === 'feedback');
      assert.equal(entry?.version, expoConfig.extra.internalBeta === true ? '0.9.9' : undefined);
    }
  }
});

test('Laporan hanya berbagi versi, kategori, halaman dan tulisan penguji setelah konfirmasi', async () => {
  const requests = [];
  const state = [];
  let cursor = 0;
  const { BetaFeedback } = load('BetaFeedback', {
    ...modules,
    react: {
      useState(initial) {
        const index = cursor++;
        return [state[index] ?? initial, value => { state[index] = value; }];
      },
      useRef: current => ({ current }),
    },
    'react-native-safe-area-context': { useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) },
    'react-native': { Platform: { OS: 'android' }, Share: { share: async value => requests.push(value) } },
  });
  function render() {
    cursor = 0;
    const [open, form] = BetaFeedback({ version: '0.9.9' }).children;
    return form ? form.type(form).children.children.children : open;
  }
  render().onPress();
  const [, categories, screen, details, , button] = render();
  assert.equal(button.disabled, true);
  await button.onPress();
  categories.children[1].onPress();
  screen.onChangeText('  Dompet ');
  details.onChangeText('  ');
  assert.equal(render()[5].disabled, true);
  details.onChangeText('Tambahkan filter tanggal.');
  assert.deepEqual(requests, []);
  const send = render()[5];
  assert.equal(send.disabled, false);
  await Promise.all([send.onPress(), send.onPress()]);
  assert.deepEqual(requests, [{
    title: 'Nyambi Kerja Beta 0.9.9',
    message: 'Nyambi Kerja Beta 0.9.9\nMasukan · Dompet\n\nTambahkan filter tanggal.',
  }]);
  assert.equal(render()[3].value, 'Tambahkan filter tanggal.');
});
