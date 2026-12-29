import assert from 'node:assert/strict';
import test from 'node:test';
import { parseCheckout } from '../src/utils/checkout.ts';

const order = {
  id: '00000000-0000-4000-8000-000000000095',
  amount: 10000,
  url: 'https://app.sandbox.midtrans.com/snap/v4/redirection/example',
};

test('Lanjut bayar hanya menerima pesanan sandbox dengan nominal dan referensi valid', () => {
  assert.deepEqual(parseCheckout(order), order);
  assert.equal(parseCheckout({ ...order, amount: 10000000 }).amount, 10000000);
  for (const amount of [9999, 10000001, 10000.5, '10000', NaN]) {
    assert.throws(() => parseCheckout({ ...order, amount }));
  }
  for (const patch of [{ id: 'abc' }, { url: 'https://example.test/' }, { url: order.url + '?next=x' }]) {
    assert.throws(() => parseCheckout({ ...order, ...patch }));
  }
});
