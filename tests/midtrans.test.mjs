import test from 'node:test';
import assert from 'node:assert/strict';
import { paymentState, validCheckout } from '../supabase/functions/nyambi-midtrans/payment.ts';

const order = { id: 'abc', amount: 10000 };
const payment = { order_id: 'NK-abc', transaction_id: 'one', currency: 'IDR', gross_amount: '10000.00',
  status_code: '200', transaction_status: 'settlement' };
test('Midtrans hanya menerima halaman Snap sandbox', () => {
  assert.ok(validCheckout('https://app.sandbox.midtrans.com/snap/v2/vtweb/abc-123'));
  assert.ok(validCheckout('https://app.sandbox.midtrans.com/snap/v3/redirection/abc-123'));
  assert.ok(validCheckout('https://app.sandbox.midtrans.com/snap/v4/redirection/abc-123'));
  assert.equal(validCheckout('https://app.sandbox.midtrans.com/snap/v4/redirection/abc?url=x'), false);
  for (const url of ['https://app.midtrans.com/snap/v2/vtweb/abc', 'https://example.test', null]) {
    assert.equal(validCheckout(url), false);
  }
});
test('Kredit hanya untuk settlement atau capture yang diterima', () => {
  assert.equal(paymentState(order, payment), 'paid');
  const capture = { ...payment, transaction_status: 'capture' };
  assert.equal(paymentState(order, capture), 'pending');
  assert.equal(paymentState(order, { ...capture, fraud_status: 'accept' }), 'paid');
  for (const update of [{ status_code: '201' }, { transaction_status: 'pending' }, { fraud_status: 'challenge' }]) {
    assert.equal(paymentState(order, { ...payment, ...update }), 'pending');
  }
  for (const state of ['deny','cancel','expire','failure']) {
    assert.equal(paymentState(order, { ...payment, transaction_status: state }), 'failed');
  }
});
test('Tolak order, jumlah, mata uang dan referensi yang tidak sesuai', () => {
  for (const update of [{ order_id: 'other' }, { gross_amount: '10000.01' }, { currency: 'USD' }, { transaction_id: '' }]) {
    assert.throws(() => paymentState(order, { ...payment, ...update }));
  }
});
