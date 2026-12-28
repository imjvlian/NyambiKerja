import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../supabase/' + path, import.meta.url), 'utf8');
const config = read('config.toml');

test('Kode OTP email menggunakan 6 digit', () => {
  assert.match(config, /\[auth\.email\]\s+otp_length = 6\s/);
});

for (const kind of ['confirmation', 'recovery']) {
  test('Templat ' + kind + ' mengirim satu kode tanpa tautan atau pelacak', () => {
    const section = config.split('[auth.email.template.' + kind + ']')[1]?.split('[')[0];
    assert.ok(section?.includes('content_path = "./supabase/templates/' + kind + '.html"'));
    const html = read('templates/' + kind + '.html');
    assert.deepEqual(html.match(/{{.*?}}/g), ['{{ .Token }}']);
    assert.doesNotMatch(html, /<script|<img|href\s*=|https?:\/\//i);
    assert.match(html, /kode 6 digit/);
    assert.match(html, /Jangan bagikan kode/);
  });
}
