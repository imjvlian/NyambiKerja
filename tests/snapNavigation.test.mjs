import test from 'node:test';
import assert from 'node:assert/strict';
import { allowSnapPage, snapSource } from '../src/utils/snapNavigation.ts';

test('Snap dimuat di aplikasi dalam mode QR', () => {
  const url = 'https://app.sandbox.midtrans.com/snap/v4/redirection/example';
  const { uri } = snapSource(url);
  assert.equal(new URL(uri).searchParams.get('language'), 'id');
  assert.equal(new URL(uri).searchParams.get('gopayMode'), 'qr');
  assert.ok(allowSnapPage(uri));
  assert.ok(allowSnapPage('https://simulator.sandbox.midtrans.com/v2/'));
});

test('Navigasi pembayaran tidak diteruskan ke browser atau aplikasi luar', () => {
  for (const url of ['https://example.test/', 'intent://pay', 'gojek://pay', 'http://app.sandbox.midtrans.com/',
    'https://app.sandbox.midtrans.com.example.test/', 'https://app.midtrans.com/']) {
    assert.equal(allowSnapPage(url), false);
  }
});
