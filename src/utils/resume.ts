export const resumeLimit = 5 * 1024 * 1024;

export function resumeError(name: string, size: number, header: Uint8Array) {
  if (!size) return 'File kosong atau tidak dapat dibaca.';
  if (size > resumeLimit) return 'Ukuran CV melebihi 5 MB.';
  if (!/\.pdf$/i.test(name) || String.fromCharCode(...header) !== '%PDF-') {
    return 'Pilih dokumen PDF yang valid.';
  }
}

export function resumeSize(bytes: number) {
  if (bytes < 1024 * 1024) return Math.ceil(bytes / 1024) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1).replace('.', ',') + ' MB';
}
