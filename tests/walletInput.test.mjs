import assert from 'node:assert/strict';
import test from 'node:test';
import { maskedDestination, parseWalletAmount, validTopUp, validWithdrawal } from '../src/utils/walletInput.ts';

test('Nominal rupiah menerima titik ribuan yang tepat dan menolak input ambigu', () => {
  assert.equal(parseWalletAmount('1234567'), 1234567);
  assert.equal(parseWalletAmount(' 1.234.567 '), 1234567);
  for (const invalid of ['', '00012', '0', '12.34', '10000.000', '1,000', '1 000', '10e3', '-1', '1.000,00', 'Rp100', '9007199254740992']) {
    assert.equal(parseWalletAmount(invalid), 0, invalid);
  }
});

test('Isi saldo mensyaratkan metode sah dan hasil bilangan bulat aman', () => {
  assert.equal(validTopUp(1, 'QRIS', 0), true);
  assert.equal(validTopUp(10000, 'Virtual Account', 100), true);
  assert.equal(validTopUp(10000, 'Transfer', 100), false);
  assert.equal(validTopUp(Number.MAX_SAFE_INTEGER, 'QRIS', 1), false);
  for (const invalid of [0, -2, 1.5, NaN, Infinity]) assert.equal(validTopUp(invalid, 'QRIS', 10), false);
});

test('Penarikan dibatasi saldo, minimum dan tujuan simulasi yang disamarkan', () => {
  const target = maskedDestination('GoPay', '0007');
  assert.equal(target, 'GoPay •••• 0007');
  assert.equal(maskedDestination('Bank BCA', '123456789'), '');
  assert.equal(maskedDestination('Metode asing', '0007'), '');
  assert.equal(validWithdrawal(10000, target, 10000), true);
  for (const invalid of [9999, 10000.01, 10001, NaN, Infinity]) {
    assert.equal(validWithdrawal(invalid, target, 10000), false);
  }
  for (const invalid of ['', 'GoPay 0007', 'GoPay •••• 00077', 'Bank BCA •••• 00aa', 'Bank BRI 123456789']) {
    assert.equal(validWithdrawal(10000, invalid, 10000), false);
  }
});
