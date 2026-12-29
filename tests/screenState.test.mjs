import assert from 'node:assert/strict';
import test from 'node:test';
import { homeFor, listState } from '../src/utils/screenState.ts';

test('Tanpa riwayat, kembali ke beranda yang sesuai sesi', () => {
  assert.equal(homeFor(), '/');
  assert.equal(homeFor('job_seeker'), '/(jobseeker)');
  assert.equal(homeFor('employer'), '/(employer)');
  assert.equal(homeFor('admin'), '/(admin)');
});

test('Status pemuatan dan kegagalan mendahului pesan kosong', () => {
  for (const empty of [true, false]) {
    assert.equal(listState('loading', empty), 'loading');
    assert.equal(listState('failed', empty), 'failed');
  }
});

test('Daftar lokal dan hasil sinkronisasi hanya tampil kosong jika tidak ada hasil', () => {
  for (const sync of [undefined, 'ready']) {
    assert.equal(listState(sync, true), 'empty');
    assert.equal(listState(sync, false), 'ready');
  }
});
