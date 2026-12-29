import assert from 'node:assert/strict';
import test from 'node:test';
import { submitPushTest } from '../src/utils/pushTest.ts';
import { defaultPreferences, pushTopics } from '../src/utils/notificationPolicy.ts';

test('Topik push mengikuti preferensi peran dan pilihan notifikasi instan', () => {
  assert.deepEqual(pushTopics('admin', defaultPreferences), ['moderation']);
  assert.deepEqual(pushTopics('job_seeker', defaultPreferences), ['chat', 'applications']);
  assert.deepEqual(pushTopics('employer', { ...defaultPreferences, chat: false }), ['applications']);
  assert.deepEqual(pushTopics('job_seeker', { ...defaultPreferences, instant: false }), []);
  assert.deepEqual(pushTopics('admin', { ...defaultPreferences, moderation: false }), []);
});

test('Tes push beta hanya menargetkan satu perangkat dan memakai rute admin', async () => {
  await submitPushTest('fixture', 'admin/fixture', async (url, options) => {
    assert.equal(url, 'https://exp.host/--/api/v2/push/send');
    const message = JSON.parse(options.body);
    assert.equal(message.to, 'fixture');
    assert.equal(message.ttl, 60);
    assert.deepEqual(message.data, { type: 'dev-announcement', recipient: 'admin/fixture' });
    return Response.json({ data: { status: 'ok', id: 'ticket' } });
  });
});

test('Tolak respons gagal atau tanpa tiket Expo', async () => {
  for (const reply of [new Response(null, { status: 503 }), Response.json({ data: { status: 'error' } }),
    Response.json({ data: [{ status: 'ok' }] })]) {
    await assert.rejects(submitPushTest('fixture', 'admin/fixture', async () => reply));
  }
});
