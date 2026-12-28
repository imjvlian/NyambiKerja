import assert from 'node:assert/strict';
import test from 'node:test';
import { getSupabase, supabaseConfig } from '../src/lib/supabase.ts';

const url = 'https://abcdefghijklmnopqrst.supabase.co';
const key = 'sb_publishable_fixture';

test('Konfigurasi Supabase hanya menerima URL proyek HTTPS dan kunci publik', () => {
  assert.deepEqual(supabaseConfig(url + '/', key), { endpoint: url, key });
  for (const invalid of [undefined, '', url.replace('https', 'http'), url + '/rest/v1', url + '.example.com']) {
    assert.throws(() => supabaseConfig(invalid, key), /SUPABASE_URL/);
  }
  for (const invalid of [undefined, '', 'sb_secret_fixture', 'sb_publishable_', 'demo']) {
    assert.throws(() => supabaseConfig(url, invalid), error =>
      error.message.includes('PUBLISHABLE_KEY') && !error.message.includes('fixture'));
  }
});

test('Klien dùng chung, không tự tạo phiên đăng nhập từ dữ liệu demo', async () => {
  const previous = process.env;
  process.env = { ...previous, EXPO_PUBLIC_SUPABASE_URL: url, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key };
  try {
    const client = getSupabase();
    assert.equal(getSupabase(), client);
    const { data, error } = await client.auth.getSession();
    assert.equal(error, null);
    assert.equal(data.session, null);
  } finally {
    process.env = previous;
  }
});
