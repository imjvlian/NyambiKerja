import assert from 'node:assert/strict';
import test from 'node:test';
import { submitPushTest } from '../src/utils/pushTest.ts';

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
