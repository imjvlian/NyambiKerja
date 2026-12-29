import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compileFunction } from 'node:vm';
import ts from 'typescript';
import * as input from '../src/utils/walletInput.ts';

const source = readFileSync(new URL('../src/components/WalletForm.tsx', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  fileName: 'WalletForm.tsx',
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
});
const load = compileFunction(outputText, ['require', 'exports']);

function mount(mode) {
  const slots = [], calls = [];
  const controls = new Map();
  let index;
  const submit = async (...args) => { calls.push(args); return true; };
  const state = { user: { authId: 'worker' }, balance: 50000, walletSync: 'ready', withdrawBalance: submit };
  const useAppStore = Object.assign(fn => fn(state), { getState: () => state });
  function jsx(_, props) {
    controls.set(props.title ?? props.accessibilityLabel, props);
  }
  const imports = {
    'react/jsx-runtime': { jsx, jsxs: jsx },
    react: {
      useState(value) {
        const key = index++;
        if (!(key in slots)) slots[key] = value;
        return [slots[key], next => { slots[key] = next; }];
      },
      useRef(value) { return slots[index++] ??= { current: value }; },
    },
    'react-native': { Platform: { OS: 'android' }, Keyboard: { dismiss() {} } },
    'react-native-safe-area-context': { useSafeAreaInsets: () => ({ bottom: 0 }) },
    '@/utils/format': { formatRupiah: String }, '@/utils/walletInput': input,
    '@/store/useAppStore': { useAppStore }, '@/lib/midtrans': { startCheckout: submit },
    '@/components/ui/Button': {}, './SnapCheckout': {}, '@expo/vector-icons': {},
  };
  const api = {};
  load(name => imports[name], api);
  function render() {
    index = 0;
    controls.clear();
    api.WalletForm({ mode, onClose() {} });
  }
  render();
  controls.get('Nominal rupiah').onChangeText('10.000');
  if (mode === 'withdraw') controls.get('4 digit tujuan simulasi').onChangeText('0123');
  render();
  assert.equal(controls.get('Tinjau transaksi').disabled, false);
  controls.get('Tinjau transaksi').onPress();
  render();
  const confirm = () => controls.get(mode === 'withdraw' ? 'Konfirmasi penarikan' : 'Pilih metode pembayaran');
  return { state, confirm, render, calls };
}

for (const mode of ['withdraw', 'topup']) {
  test(mode + ' hanya mengirim satu transaksi meski diketuk dua kali', async () => {
    const { confirm, calls } = mount(mode);
    const button = confirm();
    assert.equal(button.disabled, false);
    await Promise.all([button.onPress(), button.onPress()]);
    assert.equal(calls.length, 1);
    assert.ok(calls[0].includes(10000));
    if (mode === 'withdraw') assert.equal(calls[0][1], 'Bank BCA •••• 0123');
  });
  test(mode + ' perlu ditinjau ulang jika saldo, akun atau sinkronisasi berubah', async () => {
    for (const patch of [{ balance: 40000 }, { user: { authId: 'other' } }, { walletSync: 'failed' }]) {
      const { state, confirm, calls, render } = mount(mode);
      Object.assign(state, patch);
      await confirm().onPress();
      assert.equal(calls.length, 0);
      render();
      assert.equal(confirm().disabled, true);
    }
  });
}
