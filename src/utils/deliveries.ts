import { progressPercent } from './milestones.ts';
import type { Project, Side } from './projects';

export interface Delivery {
  url: string;
  note: string;
  submittedAt: number;
  revisionReason?: string;
  reviewedAt?: number;
}

export function validDeliveryUrl(input: string) {
  const value = input.trim();
  if (!/^https:\/\/[^/]/i.test(value) || /[\s\\]/.test(value) || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return url.hostname.includes('.') && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function deliveryError(project: Project, side: Side, url: string, note: string) {
  if (side !== 'worker') return 'Hanya freelancer yang dapat menyerahkan hasil.';
  const previous = project.deliveries ?? [];
  if (project.status === 'active' && !previous.length) {
    if (progressPercent(project) < 100) return 'Selesaikan semua tahapan terlebih dahulu.';
  } else if (project.status !== 'revision' || !previous.at(-1)?.revisionReason || previous.length > project.revisions) {
    return 'Kontrak belum menerima hasil baru.';
  }
  if (!validDeliveryUrl(url)) return 'Masukkan tautan HTTPS yang valid tanpa spasi atau kredensial.';
  if (!note.trim() || note.trim().length > 500) return 'Isi catatan penyerahan hingga 500 karakter.';
}

export function submitDelivery(project: Project, side: Side, url: string, note: string, now = Date.now()): Project {
  if (deliveryError(project, side, url, note)) return project;
  const delivery = { url: url.trim(), note: note.trim(), submittedAt: now };
  return { ...project, status: 'submitted', deliveries: [...(project.deliveries ?? []), delivery] };
}
