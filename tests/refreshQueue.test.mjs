import test from 'node:test';
import assert from 'node:assert/strict';
import { createRefreshQueue } from '../src/utils/refreshQueue.ts';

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
