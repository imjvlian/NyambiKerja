import type { BoostReach } from '@/types';

const CITY_COORDS: Record<string, [number, number]> = {
  jakarta: [-6.2, 106.85],
  bandung: [-6.92, 107.61],
  surabaya: [-7.25, 112.75],
  semarang: [-6.97, 110.42],
  yogyakarta: [-7.79, 110.37],
  medan: [3.59, 98.67],
  makassar: [-5.15, 119.43],
  denpasar: [-8.65, 115.21],
};

function coordsFor(city: string): [number, number] | undefined {
  return CITY_COORDS[city.trim().toLowerCase()];
}

function haversineKm(a: [number, number], b: [number, number]): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** Apakah boost lowongan ini berlaku untuk pengguna di kota tertentu sesuai jangkauan yang dipilih pemberi kerja. */
export function isBoostEffective(reach: BoostReach, jobLocation: string, userLocation: string): boolean {
  if (reach === 'national') return true;
  const city = jobLocation.split('(')[0].trim();
  if (reach === 'city') {
    return city.toLowerCase() === userLocation.trim().toLowerCase();
  }
  return jobDistanceKm(jobLocation, userLocation) <= 50;
}

/** Jarak dalam km dari kota pengguna ke lokasi lowongan. Lowongan murni Remote berjarak 0. */
export function jobDistanceKm(location: string, userLocation: string): number {
  const city = location.split('(')[0].trim();
  if (city.toLowerCase() === 'remote') return 0;
  const from = coordsFor(userLocation);
  const to = coordsFor(city);
  if (!from || !to) return 9999;
  return Math.round(haversineKm(from, to));
}
