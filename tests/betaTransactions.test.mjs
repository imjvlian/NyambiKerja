import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { compileFunction } from 'node:vm';
import ts from 'typescript';
import * as checkout from '../src/utils/checkout.ts';
import * as boost from '../src/utils/freelancerBoost.ts';
import * as promo from '../src/utils/promo.ts';
import { taskSnapshot } from '../src/utils/taskSync.ts';

function load(file, modules) {
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  });
  const exports = {};
  compileFunction(outputText, ['require', 'exports'])(name => {
    assert.ok(name in modules, 'Unexpected dependency ' + name);
    return modules[name];
  }, exports);
  return exports;
}

test('Dua pekerja berbagi tugas, hanya pemilik melihat antrean dan membayar setiap bukti sekali', () => {
  const data = {
    tasks: [{ id: 'task', employer: 'firm', active: true, remaining: 0, payload: { reward: 1500, title: 'Uji', quota: 2 } }],
    claims: ['one', 'two'].map(worker => ({
      task_id: 'task', worker, status: 'submitted', proof: 'proof-' + worker, started: '2026-01-01', deadline: '2026-01-03',
    })),
    payments: [],
  };
  const snapshot = actor => taskSnapshot(data, actor, actor, 5000, []);
  assert.deepEqual(snapshot('firm').proofs.map(p => p.worker), ['one', 'two']);
  assert.deepEqual(snapshot('other').proofs, []);
  assert.deepEqual(snapshot('other').gigClaims, {});
  for (const row of data.claims) {
    row.status = 'verified';
    const payment = { task_id: 'task', worker: row.worker, amount: 1500, paid_at: '2026-01-02' };
    data.payments.push(payment, { ...payment });
  }
  for (const actor of ['one', 'two']) {
    const worker = snapshot(actor);
    assert.equal(worker.gigClaims.task.proofId, 'proof-' + actor);
    assert.equal(worker.balance, 6500);
    assert.equal(worker.transactions.length, 1);
  }
  assert.equal(snapshot('firm').balance, 2000);
  assert.equal(snapshot('firm').transactions.length, 2);
  assert.deepEqual(snapshot('firm').proofs, []);
  assert.equal(snapshot('other').balance, 5000);
  assert.deepEqual(snapshot('other').transactions, []);
});

test('Sinkronisasi tugas terhubung tidak menghitung ulang pembayaran dari Dompet', async () => {
  const { fetchTasks } = load('src/lib/tasks.ts', {
    './media': { clientFor: async () => ({
      rpc: async () => ({ data: [{ id: 'job', employer: 'firm', active: true, remaining: 0,
        payload: { title: 'Tugas uji', reward: 1500, quota: 1 } }] }),
      from: () => ({ select: () => ({ order: async () => ({ data: [
        { task_id: 'job', worker: 'one', status: 'verified', started: '2026-01-01', deadline: '2026-01-03' },
      ] }) }) }),
    }) },
  });
  const data = await fetchTasks('one');
  const transactions = [{ id: 'wallet-entry', amount: 1500, kind: 'credit' }];
  const worker = taskSnapshot(data, 'one', 'one', 6500, transactions);
  assert.equal(worker.gigClaims.job.status, 'verified');
  assert.equal(worker.balance, 6500);
  assert.deepEqual(worker.transactions, transactions);
});

test('Hasil Midtrans tertunda tidak mengikuti pergantian akun pada buat, muat ulang, dan cek status', async () => {
  const order = {
    id: '00000000-0000-4000-8000-000000000001', amount: 10000,
    url: 'https://app.sandbox.midtrans.com/snap/v4/redirection/fixture',
  };
  const user = { authId: 'first' };
  const actions = [];
  const api = load('src/lib/midtrans.ts', {
    '@/utils/checkout': checkout,
    '@/store/useAppStore': { useAppStore: { getState: () => ({ user }) } },
    './media': { clientFor: async () => ({ functions: { invoke: async (_, { body }) => {
      actions.push(body.action);
      user.authId = 'second';
      return { data: { ...order, payments: [order], state: 'paid' } };
    } } }) },
  });
  await assert.rejects(api.startCheckout('first', order.amount, 'fixture'), /Checkout gagal/);
  user.authId = 'first';
  await assert.rejects(api.checkCheckout('first'), /Sesi berubah/);
  user.authId = 'first';
  await assert.rejects(api.paymentStatus(order.id), /Sesi berubah/);
  assert.deepEqual(actions, ['create', 'refresh', 'status']);
});

async function workerPromo(rpc, showDemoAd) {
  const user = { authId: 'worker', role: 'job_seeker' };
  const store = () => ({ user });
  const storage = new Map();
  const api = load('src/hooks/usePromo.ts', {
    react: { useCallback: fn => fn, useRef: current => ({ current }), useState: initial => [initial, () => {}] },
    'react-native': { AppState: { addEventListener: () => ({ remove() {} }) }, Alert: { alert() {} } },
    'expo-router': { useFocusEffect: effect => { user.cleanup = effect(); } },
    '@react-native-async-storage/async-storage': {
      getItem: async key => storage.get(key), removeItem: async key => storage.delete(key),
    },
    '@/store/useAppStore': { useAppStore: Object.assign(selector => selector(store()), { getState: store }) },
    '@/lib/demoAds': { demoAdsAvailable: true, showDemoAd: () => showDemoAd(user) },
    '@/lib/media': { clientFor: async () => ({ rpc }) },
    '@/utils/environment': { localKey: key => key },
    '@/utils/freelancerBoost': boost,
    '@/utils/promo': promo,
  });
  const hook = api.usePromo();
  await setImmediate();
  return { run: hook.run, close: user.cleanup, storage };
}

test('Boost yang diulang setelah respons 503 memakai referensi yang sama dan mengabaikan ketukan ganda', async t => {
  const requests = [];
  const session = await workerPromo(async (name, params) => {
    requests.push([name, params]);
    if (requests.length === 2) return { error: { message: 'Retry' }, status: 503 };
    return { data: promo.promoState(null) };
  });
  t.after(session.close);
  assert.deepEqual(await Promise.all([session.run('boost'), session.run('boost')]), [true, false]);
  assert.deepEqual(requests.map(([name, p]) => [name, p.operation]), [
    ['beta_promo', 'read'], ['beta_promo', 'boost'], ['beta_promo', 'boost'],
  ]);
  assert.ok(requests[1][1].request_key);
  assert.equal(requests[1][1].request_key, requests[2][1].request_key);
});

test('Iklan terhenti atau akun berubah saat iklan tidak memicu penambahan poin', async t => {
  for (const change of [false, true]) {
    const operations = [];
    const session = await workerPromo(async (_, params) => {
      operations.push(params.operation);
      return { data: promo.promoState(null) };
    }, user => {
      if (change) user.authId = 'other';
      return change;
    });
    t.after(session.close);
    assert.equal(await session.run('earn'), false);
    assert.deepEqual(operations, ['read', 'read']);
  }
});
