// Run with Node 24: node --test tests/searchJobs.test.mjs
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

// Metro resolves extensionless local TypeScript imports.
const hook = registerHooks({
  resolve(specifier, context, next) {
    return next(specifier === './location' ? './location.ts' : specifier, context);
  },
});
const { searchJobs, emptyFilters } = await import('../src/utils/searchJobs.ts');
const { JOBS } = await import('./fixtures/catalog.ts');
hook.deregister();

const search = (filters, context = {}) =>
  searchJobs(JOBS, '', 'Semua', { ...emptyFilters, ...filters }, { location: 'Benowo', ...context });

test('multi-word search combines with category and inclusive pay bounds', () => {
  const filters = {
    ...emptyFilters, types: ['part_time', 'full_time'], education: ['D3'], experience: ['1–2 tahun'],
    modes: ['Remote'], salary: { unit: 'bulan', min: 5000000, max: 5000000 },
  };
  const find = () => searchJobs(JOBS, '  FIGMA   visual ', 'Desain', filters);
  assert.deepEqual(find().map((job) => job.id), ['job-2']);
  assert.equal(searchJobs(JOBS, 'Figma', 'Logistik', filters).length, 0);
  filters.salary.unit = 'jam';
  assert.equal(find().length, 0);
});

test('a radius excludes unknown locations and remote jobs', () => {
  assert.deepEqual(search({ radiusKm: 5 }).map((job) => job.id), ['job-5']);
  assert.equal(search({ radiusKm: 100 }, { location: 'Unknown' }).length, 0);
  assert.equal(search({ radiusKm: 5, modes: ['Remote'] }, { location: 'Bandung' }).length, 0);
});

test('rolling time window includes the boundary and excludes future listings', () => {
  const now = Date.parse(JOBS[0].publishedAt) + 86400000;
  const contains = (time) => search({ postedDays: 1 }, { now: time }).includes(JOBS[0]);
  assert.ok(contains(now));
  assert.ok(!contains(now + 1));
  assert.ok(!contains(now - 86400001));
});

test('sorting leaves the original list intact', () => {
  const before = JOBS.slice();
  assert.equal(search({}, { sort: 'nearest' })[0].location, 'Benowo');
  assert.equal(search({}, { sort: 'salary' })[0].salary, Math.max(...JOBS.map((job) => job.salary)));
  assert.equal(search({}, { sort: 'match', skills: JOBS[0].requirements })[0], JOBS[0]);
  const dates = search({}, { sort: 'newest' }).map((job) => job.publishedAt);
  assert.deepEqual(dates, [...dates].sort().reverse());
  assert.deepEqual(JOBS, before);
});
