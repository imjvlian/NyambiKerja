import test from 'node:test';
import assert from 'node:assert/strict';
import { boostPurchaseError, boostQuote, boostRequirements } from '../src/utils/freelancerBoost.ts';

const work = { title: 'Karya', url: 'https://example.test/karya' };
test('Boost memerlukan profil minimal 80% dan karya dengan judul serta media', () => {
  assert.equal(boostRequirements(79, [work]).eligible, false);
  assert.equal(boostRequirements(80, []).eligible, false);
  assert.equal(boostRequirements(100, [{ ...work, url: ' ' }]).eligible, false);
  assert.equal(boostRequirements(80, [work]).eligible, true);
});

const plan = { id: 'pro', name: 'Pro', price: 25000, days: 7 };
test('Gunakan harga utuh dari katalog, bukan angka harian yang dibulatkan', () => {
  assert.deepEqual(boostQuote(plan, 25000), { daily: 3571, shortfall: 0, remaining: 0 });
  assert.equal(boostQuote(plan, 30000).remaining, 5000);
  assert.equal(boostQuote(plan, 10000).shortfall, 15000);
  assert.equal(boostQuote(plan, 10000).remaining, undefined);
});
test('Saldo yang belum sinkron tidak dianggap nol', () => {
  assert.equal(boostQuote(plan, undefined).shortfall, undefined);
  assert.equal(boostQuote(plan, undefined).remaining, undefined);
});

test('Pesan pembayaran membedakan penolakan dari hasil yang belum diketahui', () => {
  assert.match(boostPurchaseError('Boost active'), /aktif/);
  assert.match(boostPurchaseError('Plan changed'), /berubah/);
  assert.match(boostPurchaseError('Insufficient balance'), /tidak cukup/);
  assert.match(boostPurchaseError('Portfolio required'), /karya/);
  assert.match(boostPurchaseError('timeout'), /belum terkonfirmasi/);
});
