import type { Freelancer } from '../types/index';

export function searchFreelancers(
  people: Freelancer[], query: string, cities: string[] = [], minRating = 0,
) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return people.flatMap(person => {
    if (cities.length && !cities.includes(person.location)) return [];
    if (person.ratingAvg < minRating) return [];

    const services = person.services.map(s => [s.title, s.desc].join(' ').toLowerCase());
    const profile = [
      person.name, person.location, person.bio, ...person.skills, ...services,
      ...person.portfolios.flatMap(p => [p.title, p.description]),
    ].join(' ').toLowerCase();
    if (!words.every(word => profile.includes(word))) return [];

    // Tampilkan tarif layanan yang paling sesuai dengan kata pencarian.
    const scores = services.map(service => words.filter(word => service.includes(word)).length);
    const best = scores.indexOf(Math.max(...scores));
    return [{ person, service: person.services[best] }];
  });
}
