import test from 'node:test';
import assert from 'node:assert/strict';
import { createRefreshQueue, syncResources } from '../src/utils/refreshQueue.ts';

test('admin polls only the ledger and moderation, including after reconnect', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const calls = [];
  const keys = syncResources(false);
  assert.deepEqual(keys, ['inbox', 'recruitment', 'projects', 'tasks', 'wallet', 'moderation']);
  const queue = createRefreshQueue(Object.fromEntries(keys.map(k => [k, async () => calls.push(k)])),
    () => true, undefined, syncResources(true));
  for (const polling of [false, true, false]) {
    queue.all(polling);
    queue.request('tasks');
    t.mock.timers.tick(200);
    await Promise.resolve();
    assert.deepEqual(calls.splice(0), ['wallet', 'moderation']);
  }
  queue.dispose();
});

test('rejected reads recover on poll and late results stay out of the next session', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const results = [];
  let first = true;
  const queue = createRefreshQueue({ inbox: async () => {
    if (first) throw new Error('private');
  } }, () => true, (...args) => results.push(args));
  for (let i = 0; i < 3; i++) {
    queue.all(true);
    t.mock.timers.tick(200);
    if (i === 2) queue.dispose();
    await Promise.resolve();
    first = false;
  }
  assert.deepEqual(results.map(([key, ok]) => [key, ok]), [['inbox', false], ['inbox', true]]);
  assert.ok(results.every(args => args.length === 3 && Number.isInteger(args[2])));
});

test('startup and reconnect coalesce bursts and reload every resource', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const calls = [];
  const queue = createRefreshQueue({
    inbox: async () => calls.push('inbox'),
    moderation: async () => calls.push('moderation'),
  }, () => true);
  queue.all();
  queue.all();
  queue.request('inbox');
  t.mock.timers.tick(200);
  await Promise.resolve();
  assert.deepEqual(calls, ['inbox', 'moderation']);
  queue.all();
  t.mock.timers.tick(200);
  assert.deepEqual(calls, ['inbox', 'moderation', 'inbox', 'moderation']);
  queue.dispose();
});

test('a busy resource ignores polls and replays changes once after the read', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let reads = 0;
  let finish;
  const queue = createRefreshQueue({
    wallet: () => new Promise(resolve => { reads++; finish = resolve; }),
  }, () => true);
  queue.all();
  t.mock.timers.tick(200);
  queue.request('wallet');
  queue.request('wallet');
  t.mock.timers.tick(500);
  assert.equal(reads, 1);
  finish();
  await Promise.resolve();
  t.mock.timers.tick(200);
  assert.equal(reads, 2);
  queue.all(true);
  finish();
  await Promise.resolve();
  t.mock.timers.tick(200);
  assert.equal(reads, 2);
  queue.dispose();
});

test('stale accounts, background state and late callbacks cannot run queued work', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let current = true;
  let reads = 0;
  const queue = createRefreshQueue({ inbox: async () => reads++ }, () => current);
  queue.all();
  current = false;
  t.mock.timers.tick(200);
  queue.all();
  current = true;
  t.mock.timers.tick(200);
  queue.all();
  queue.dispose();
  queue.all();
  t.mock.timers.tick(200);
  assert.equal(reads, 0);
});
