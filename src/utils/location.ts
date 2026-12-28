import type { BoostReach } from '@/types';

const CITY_COORDS: Record<string, [number, number]> = {
  jakarta: [-6.2, 106.85],
  bekasi: [-6.24, 107],
  tangerang: [-6.18, 106.63],
  depok: [-6.4, 106.82],
  bandung: [-6.92, 107.61],
  surabaya: [-7.25, 112.75],
  benowo: [-7.23, 112.62],
  gresik: [-7.16, 112.65],
  sidoarjo: [-7.45, 112.72],
  semarang: [-6.97, 110.42],
  yogyakarta: [-7.79, 110.37],
  medan: [3.59, 98.67],
  makassar: [-5.15, 119.43],
  denpasar: [-8.65, 115.21],
};

function cityName(location: string) {
  return location.split('(')[0].trim().toLowerCase().replace(/^(kota|kabupaten|kecamatan)\s+/, '');
}

function coordsFor(city: string): [number, number] | undefined {
  const key = cityName(city);
  return Object.hasOwn(CITY_COORDS, key) ? CITY_COORDS[key] : undefined;
}

export function hasCityCoordinates(city: string) {
  return !!coordsFor(city);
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
  if (reach === 'city') {
    return !!cityName(jobLocation) && cityName(jobLocation) === cityName(userLocation);
  }
  return jobDistanceKm(jobLocation, userLocation) <= 50;
}

/** Perkiraan jarak antarpusat wilayah. Infinity berarti jarak fisik tidak tersedia. */
export function jobDistanceKm(location: string, userLocation: string): number {
  if (/\bremote\b/i.test(location)) return Infinity;
  const from = coordsFor(userLocation);
  const to = coordsFor(location);
  if (!from || !to) return Infinity;
  return Math.round(haversineKm(from, to));
}
