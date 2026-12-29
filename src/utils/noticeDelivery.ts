import type { Notice } from './notices';

// Keep lock-screen content generic. Saved searches have their own delivery path.
export const delivery = {
  Chat: ['chat_message', 'Pesan baru', 'Buka Chat untuk membaca pesan.'],
  Lamaran: ['application_status_updated', 'Pembaruan lamaran', 'Periksa status lamaran terbaru.'],
  Proyek: ['project_updated', 'Pembaruan proyek', 'Periksa aktivitas proyek terbaru.'],
  Saldo: ['wallet_updated', 'Aktivitas dompet', 'Periksa riwayat transaksi.'],
  Tugas: ['gig_updated', 'Pembaruan tugas', 'Periksa status bukti tugas.'],
} as const;
export type DeliveryCategory = keyof typeof delivery;

export function createQueueTracker() {
  let previous: Set<string> | undefined;
  return (rows: { id: string; status: string }[]) => {
    const next = new Set(rows.filter(row => row.status === 'pending').map(row => row.id));
    const changed = previous !== undefined && [...next].some(id => !previous?.has(id));
    previous = next;
    return changed;
  };
}

export function createNoticeTracker() {
  const previous = new Map<DeliveryCategory, Set<string>>();
  return (items: Notice[], ready: Record<DeliveryCategory, boolean>) => {
    const updates: DeliveryCategory[] = [];
    for (const category of Object.keys(delivery) as DeliveryCategory[]) {
      if (!ready[category]) continue;
      const known = previous.get(category);
      const next = new Set<string>();
      let changed = false;
      for (const item of items) {
        if (item.category !== category || item.example) continue;
        next.add(item.id);
        if (known && !known.has(item.id) && item.unread) changed = true;
      }
      previous.set(category, next);
      if (changed) updates.push(category);
    }
    return updates;
  };
}
