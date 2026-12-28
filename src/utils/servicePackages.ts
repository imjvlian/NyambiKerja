import type { Freelancer } from '../types/index';

export interface ServicePackage {
  id: string;
  title: string;
  price: number;
  days: number;
  revisions: number;
  scope: string;
}

// The demo catalog uses formatted prices. Keep the unit separate from the offer amount.
const details: Record<string, Omit<ServicePackage, 'title' | 'price'>> = {
  'fl-1/Pengembangan Aplikasi Mobile': {
    id: 'fl-1-mobile', days: 21, revisions: 2,
    scope: 'Satu aplikasi React Native dan Expo untuk Android dan iOS, hingga 5 layar beserta kode sumber.',
  },
  'fl-1/Desain UI/UX': {
    id: 'fl-1-ui', days: 10, revisions: 2,
    scope: 'Desain 5 layar di Figma, prototipe interaktif, dan panduan komponen.',
  },
  'fl-2/Desain Grafis': {
    id: 'fl-2-brand', days: 7, revisions: 2,
    scope: 'Satu logo, poster digital, dan palet warna dalam berkas sumber dan PNG.',
  },
  'fl-2/Desain Media Sosial': {
    id: 'fl-2-social', days: 4, revisions: 1,
    scope: 'Enam desain konten untuk Instagram, Facebook, atau TikTok dalam format PNG.',
  },
  'fl-3/Content Writing': {
    id: 'fl-3-article', days: 2, revisions: 1,
    scope: 'Satu artikel blog atau web hingga 800 kata, termasuk riset kata kunci.',
  },
  'fl-3/Copywriting': {
    id: 'fl-3-copy', days: 3, revisions: 2,
    scope: 'Naskah untuk satu iklan dengan tiga pilihan judul dan ajakan bertindak.',
  },
};

export function getPackages(person: Freelancer): (ServicePackage & { unit: string })[] {
  return person.services.flatMap(service => {
    const item = details[`${person.id}/${service.title}`];
    const match = /^Rp\s*([1-9]\d{0,2}(?:\.\d{3})*)\s*\/\s*(\w+)$/i.exec(service.price);
    if (!item || !match) return [];
    const price = Number(match[1].replaceAll('.', ''));
    if (!Number.isSafeInteger(price)) return [];
    const unit = match[2] === 'project' ? 'proyek' : match[2];
    return [{ ...item, title: service.title, price, unit }];
  });
}
