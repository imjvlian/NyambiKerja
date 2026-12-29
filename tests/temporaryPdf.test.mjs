import test from 'node:test';
import assert from 'node:assert/strict';
import { temporaryPdf } from '../src/utils/temporaryPdf.ts';

const pdf = async () => new TextEncoder().encode('%PDF-1.7');
const valid = async () => {};
function fixture() {
  const files = [];
  let back;
  const scope = temporaryPdf(() => {
    const file = {
      exists: false, opened: false,
      create({ overwrite }) { assert.equal(overwrite, false); this.exists = true; },
      async write() {},
      async preview() { this.opened = true; },
      delete() { this.exists = false; },
    };
    files.push(file);
    return file;
  }, callback => { back = callback; return () => { back = undefined; }; });
  return { scope, files, leave: () => back?.() };
}

test('Salinan bertahan selama dibaca dan dilepas ketika kembali, berganti dokumen atau keluar', async () => {
  const { scope, files, leave } = fixture();
  await scope.open('CV', pdf, valid);
  assert.ok(files[0].opened && files[0].exists);
  leave();
  assert.equal(files[0].exists, false);
  await scope.open('Lain', pdf, valid);
  await scope.open('Baru', pdf, valid);
  assert.equal(files[1].exists, false);
  scope.dispose();
  assert.equal(files[2].exists, false);
});

test('Berkas rusak, pergantian akun dan navigasi saat unduhan tidak meninggalkan salinan', async () => {
  const { scope, files } = fixture();
  await assert.rejects(scope.open('CV', async () => new Uint8Array(), valid));
  assert.equal(files.length, 0);
  await assert.rejects(scope.open('CV', pdf, async () => { throw Error('session changed'); }));
  assert.equal(files[0].exists, false);
  assert.equal(files[0].opened, false);
  const request = scope.open('CV', pdf, valid);
  scope.dispose();
  await request;
  assert.equal(files.length, 1);
});
