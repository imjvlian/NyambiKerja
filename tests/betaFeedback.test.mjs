import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { compileFunction } from 'node:vm';
import ts from 'typescript';
import { supportEmail } from '../src/utils/privacy.ts';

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
  const expoConfig = { version: '1.0.0', extra: {} };
  const user = {};
  const { AboutCard } = load('LegalLinks', {
    ...modules,
    'expo-constants': { __esModule: true, default: { expoConfig } },
    '@/store/useAppStore': { useAppStore: select => select({ user }) },
    './BetaFeedback': { BetaFeedback: 'feedback', alphaLabel: 'Alpha 02' },
  });
  for (user.role of ['job_seeker', 'employer', 'admin']) {
    for (expoConfig.extra.internalBeta of [true, false, undefined, 'false']) {
      const card = AboutCard();
      const entry = card.children.find(child => child?.type === 'feedback');
      assert.equal(card.children[0].children[2]?.children, expoConfig.extra.internalBeta === true ? 'Alpha 02' : undefined);
      assert.equal(entry?.version, expoConfig.extra.internalBeta === true ? '1.0.0' : undefined);
    }
  }
});

test('Alpha membuat satu draf email untuk CS tanpa mengirim otomatis', async () => {
  const requests = [];
  const state = [];
  let cursor = 0;
  const { BetaFeedback } = load('BetaFeedback', {
    ...modules,
    '@/utils/privacy': { supportEmail },
    'expo-linking': { openURL: async url => requests.push(url) },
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
    const [open, form] = BetaFeedback({ version: '1.0.0' }).children;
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
  details.onChangeText('Dompet & saldo? #1\nTanda + tidak muncul.');
  assert.deepEqual(requests, []);
  const send = render()[5];
  assert.equal(send.disabled, false);
  await Promise.all([send.onPress(), send.onPress()]);
  assert.equal(requests.length, 1);
  const draft = new URL(requests[0]);
  assert.equal(draft.protocol, 'mailto:');
  assert.equal(draft.pathname, 'help@nyambikerja.my.id');
  assert.equal(draft.searchParams.get('subject'), '[Nyambi Kerja 1.0.0 Alpha 02] Masukan');
  assert.equal(draft.searchParams.get('body'), 'Nyambi Kerja 1.0.0 Alpha 02\nMasukan · Dompet\n\nDompet & saldo? #1\nTanda + tidak muncul.');
  assert.equal(render()[3].value, 'Dompet & saldo? #1\nTanda + tidak muncul.');
});
