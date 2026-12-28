import assert from 'node:assert/strict';
import test from 'node:test';
import { deliveryFor, imageType, imageLimit } from '../supabase/functions/nyambi-images/image.ts';

const png = new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,0]);
test('Foto dibatasi ke gambar raster hingga 5 MB', () => {
  assert.equal(imageType(png), 'image/png');
  assert.equal(imageType(new Uint8Array([255,216,255,...png])), 'image/jpeg');
  assert.equal(imageType(new TextEncoder().encode('RIFFxxxxWEBP')), 'image/webp');
  assert.equal(imageType(new TextEncoder().encode('<svg>image</svg>')), undefined);
  const huge = new Uint8Array(imageLimit + 1);
  huge.set(png);
  assert.equal(imageType(huge), undefined);
});

test('Peran menentukan tujuan unggahan dan bukti selalu privat', () => {
  assert.equal(deliveryFor('proof', 'job_seeker'), 'authenticated');
  assert.equal(deliveryFor('avatar', 'employer'), undefined);
  assert.equal(deliveryFor('logo', 'employer'), 'upload');
  assert.equal(deliveryFor('logo', 'job_seeker'), undefined);
});

test('Edge Function memakai identitas Auth dan menyimpan bukti tanpa URL publik', async t => {
  const env = { SUPABASE_URL: 'https://example.test', SUPABASE_ANON_KEY: 'demo', SUPABASE_SERVICE_ROLE_KEY: 'demo',
    CLOUDINARY_CLOUD_NAME: 'demo', CLOUDINARY_API_KEY: 'demo', CLOUDINARY_API_SECRET: 'demo' };
  globalThis.Deno = { serve: () => {}, env: { get: key => env[key] } };
  t.after(() => { delete globalThis.Deno; });
  const { handle } = await import('../supabase/functions/nyambi-images/index.ts');
  let record;
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url.endsWith('/user')) return Response.json({ id: 'worker', email_confirmed_at: 'today' });
    if (url.includes('/profiles?')) return Response.json([{ role: 'job_seeker', details: {} }]);
    if (url.includes('/profile_images?')) return Response.json([]);
    if (url.endsWith('/upload')) {
      assert.equal(init.body.get('type'), 'authenticated');
      return Response.json({ asset_id: 'asset', public_id: init.body.get('public_id'), type: 'authenticated', version: 1 });
    }
    if (url.endsWith('/profile_images')) {
      record = JSON.parse(init.body);
      return new Response(null, { status: 201 });
    }
    throw Error('Unexpected request');
  });
  const request = new Request('https://example.test', { method: 'POST', headers: { authorization: 'Bearer fixture', 'x-purpose': 'proof' }, body: png });
  const response = await handle(request);
  assert.equal(response.status, 200);
  assert.equal(record.owner_id, 'worker');
  assert.equal(record.url, null);
  assert.deepEqual(await response.json(), { id: record.id, url: null });
});

test('Pratinjau bukti hanya untuk peserta tugas dan tidak membuka URL Cloudinary', async t => {
  globalThis.Deno = { serve: () => {}, env: { get: key => key.endsWith('_KEYS') ? '{}' : 'demo' } };
  t.after(() => { delete globalThis.Deno; });
  const { handle } = await import('../supabase/functions/nyambi-images/index.ts');
  let caller = 'other', reads = 0;
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('/user')) return Response.json({ id: caller, email_confirmed_at: 'today' });
    if (url.includes('/profiles?')) return Response.json([{ role: 'employer' }]);
    if (url.includes('/task_claims?') && url.includes('status=eq.submitted')) return Response.json([{ worker: 'worker', employer: 'firm' }]);
    if (url.startsWith('https://res.cloudinary.com/demo/image/authenticated/s--')) {
      reads++;
      return new Response(png);
    }
    throw Error('Invalid request');
  });
  const request = new Request('https://example.test', { method: 'POST', headers: { authorization: 'Bearer fixture',
    'x-purpose': 'proof', 'x-action': 'preview', 'x-image-id': '00000000-0000-4000-8000-000000000080' } });
  assert.equal((await handle(request)).status, 403);
  assert.equal(reads, 0);
  caller = 'firm';
  const response = await handle(request);
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.deepEqual(new Uint8Array(await response.arrayBuffer()), png);
});
