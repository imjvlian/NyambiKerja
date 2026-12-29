import type { WalletTransaction } from '../types/index';

const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

export function receiptNumber(item: WalletTransaction) {
  const suffix = item.status === 'pending' ? 'P' : item.status === 'rejected' ? 'R' : 'S';
  return 'NK-' + item.id + '-' + suffix;
}

export function receiptHtml(item: WalletTransaction) {
  const status = item.status === 'pending' ? 'Menunggu · Dana ditahan'
    : item.status === 'rejected' ? 'Ditolak · Tidak dibayarkan'
    : item.refund ? 'Dikembalikan' : 'Berhasil';
  const time = (ms: number) => new Date(ms).toLocaleString('id-ID', {
    timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'medium',
  }) + ' WIB';
  const detail = (label: string, value?: string) => value
    ? '<tr><th>' + label + '</th><td>' + escape(value) + '</td></tr>' : '';
  const direction = item.status === 'pending' || item.status === 'rejected'
    ? 'Nominal pengajuan' : item.kind === 'credit' ? 'Dana masuk' : 'Dana keluar';
  return `<!doctype html><html lang="id"><head><meta charset="utf-8">
    <style>
      @page{margin:16mm}body{font:15px/1.5 sans-serif;color:#10213b;margin:0}
      main{max-width:660px;margin:auto;border:1px solid #dce3ed;border-radius:18px;padding:28px}
      header{font-weight:bold;font-size:19px;border-bottom:5px solid #bcdf33;padding-bottom:16px}
      small{display:block;color:#40536c}h1{font-size:25px;margin:18px 0 0}
      strong{font-size:31px}table{width:100%;border-collapse:collapse;margin:18px 0}
      th,td{text-align:left;vertical-align:top;padding:10px 0;border-bottom:1px solid #dce3ed}
      th{width:32%;color:#40536c}td{overflow-wrap:anywhere}footer{font-size:13px}
    </style></head><body><main><header>Nyambi Kerja</header>
    <h1>Bukti transaksi simulasi</h1><small>${escape(receiptNumber(item))}</small>
    <p>${direction}<br><strong>Rp${item.amount.toLocaleString('id-ID')}</strong></p>
    <table>${detail('Transaksi', item.description)}${detail('Status', status)}
    ${detail('Waktu', item.createdAt ? time(item.createdAt) : item.date)}
    ${detail('Ditinjau', item.reviewedAt ? time(item.reviewedAt) : undefined)}
    ${detail('Metode', item.method)}${detail('Alasan', item.reason)}
    ${detail('Pesanan Midtrans', item.paymentRef ? 'NK-' + item.paymentRef : undefined)}
    ${detail('Referensi', item.id)}</table>
    <footer>Khusus pengujian. Tidak ada perpindahan uang nyata.<br>
    Bantuan · help@nyambikerja.my.id</footer></main></body></html>`;
}
