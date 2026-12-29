import { useAccentColor } from '@/hooks/useAccentColor';
import { RecruitmentSync } from '@/components/RecruitmentSync';
import { useBoosts, useJobs } from '@/hooks/useEmployer';
import { useEffect, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Keyboard, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { JobCard } from '@/components/JobCard';
import { LocationPicker } from '@/components/ui/LocationPicker';
import { JobFilterSheet } from '@/components/JobFilterSheet';
import { SearchLibrary, sortLabels } from '@/components/SearchLibrary';
import { useUserSearches, type SearchInput } from '@/store/useSearchStore';
import { emptyFilters, searchJobs, matchPercent, type JobSort } from '@/utils/searchJobs';
import { useAppStore, useGpsLocation } from '@/store/useAppStore';
import { isBoostEffective, jobDistanceKm } from '@/utils/location';


export default function SearchScreen() {
  const accent = useAccentColor();
  const jobs = useJobs();
  const categories = ['Semua', ...new Set(jobs.map(job => job.category))];
  const router = useRouter();
  const boostedEntries = useBoosts();
  const userLocation = useAppStore((s) => s.location);
  const { start: detectGps } = useGpsLocation();

  useEffect(() => {
    detectGps();
  }, [detectGps]);

  const savedJobIds = useAppStore((s) => s.savedJobIds);
  const saveJob = useAppStore((s) => s.saveJob);
  const unsaveJob = useAppStore((s) => s.unsaveJob);
  const boostedForMe = useMemo(() => new Set(
    boostedEntries
      .filter((e) => isBoostEffective(e.reach, jobs.find((j) => j.id === e.jobId)?.location ?? '', userLocation))
      .map((e) => e.jobId),
  ), [boostedEntries, userLocation, jobs]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Semua');
  const [locationOptionsVisible, setLocationOptionsVisible] = useState(false);

  const ranked = useMemo(() => {
    const city = userLocation.trim().toLowerCase();
    const local = (location: string) => location.split('(')[0].trim().toLowerCase() === city;
    return [...jobs].sort((a, b) => {
      const nearby = local(a.location);
      const byCity = Number(local(b.location)) - Number(nearby);
      if (byCity) return byCity;
      const byDistance = nearby ? jobDistanceKm(a.location, city) - jobDistanceKm(b.location, city) : 0;
      return byDistance || Number(boostedForMe.has(b.id)) - Number(boostedForMe.has(a.id));
    });
  }, [boostedForMe, userLocation, jobs]);
  const skills = useAppStore((s) => s.skills);
  const setLocation = useAppStore((s) => s.setLocation);
  const { ready, remember } = useUserSearches();
  const [sort, setSort] = useState<JobSort>('recommended');
  const [sortOpen, setSortOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [filters, setFilters] = useState(emptyFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const count = [filters.salary, filters.types.length, filters.education.length, filters.experience.length,
    filters.modes.length, filters.postedDays, filters.radiusKm].filter(Boolean).length;
  const current: SearchInput = { query, category, filters, sort, location: userLocation };
  const results = searchJobs(ranked, query, category, filters, { location: userLocation, skills, sort });
  const searching = Boolean(query.trim() || count) || category !== 'Semua' || sort !== 'recommended';

  function loadSearch(input: SearchInput) {
    setQuery(input.query);
    setCategory(input.category);
    setFilters(input.filters);
    setLocation(input.location);
    setSort(input.sort);
    remember(input);
    setLibraryOpen(false);
  }

  function resetSearch() {
    setSort('recommended');
    setSortOpen(false);
    setQuery('');
    setCategory('Semua');
    setFilters(emptyFilters);
  }

  return (
    <ScrollView
      className="flex-1 bg-white dark:bg-slate-950"
      contentContainerClassName="px-5 pb-10 pt-6"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text className="text-2xl font-black text-slate-900 dark:text-white">Lowongan</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Simpan pencarian, riwayat dan notifikasi"
          disabled={!ready} onPress={() => {
            Keyboard.dismiss();
            setSortOpen(false);
            setLocationOptionsVisible(false);
            setLibraryOpen(true);
          }} className="ml-auto min-h-[44px] flex-row items-center gap-1 px-1">
          <Ionicons name="time-outline" size={18} color="#8492A6" />
          <Text className="text-xs font-bold text-slate-600 dark:text-slate-300">Riwayat</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Prioritaskan lokasi, saat ini ${userLocation}`}
          accessibilityState={{ expanded: locationOptionsVisible }}
          onPress={() => setLocationOptionsVisible((visible) => !visible)}
          className="min-h-[44px] flex-row items-center gap-2 rounded-full bg-slate-100 px-3 dark:bg-slate-800">
          <Ionicons name="location" size={16} color={accent} />
          <Text className="text-sm font-bold text-slate-900 dark:text-white">{userLocation}</Text>
          <Ionicons name={locationOptionsVisible ? 'chevron-up' : 'chevron-down'} size={14} color={accent} />
        </Pressable>
      </View>
      {libraryOpen && ready && (
        <SearchLibrary current={current} onClose={() => setLibraryOpen(false)} onLoad={loadSearch} />
      )}
      <LocationPicker visible={locationOptionsVisible} onClose={() => setLocationOptionsVisible(false)} />

      <RecruitmentSync />
      <View className="mt-4 flex-row items-center rounded-2xl border border-slate-200 bg-slate-50 pl-4 pr-1 dark:border-slate-700 dark:bg-slate-900">
        <Ionicons name="search" size={21} color="#64748B" />
        <TextInput
          accessibilityLabel="Cari posisi, perusahaan, atau keahlian"
          value={query}
          onChangeText={setQuery}
          onFocus={() => setLocationOptionsVisible(false)}
          onEndEditing={() => { if (query.trim()) remember(current); }}
          returnKeyType="search"
          autoCorrect={false}
          placeholder="Posisi, perusahaan, keahlian"
          placeholderTextColor="#8492A6"
          className="min-h-[52px] flex-1 px-3 text-base text-slate-900 dark:text-white"
        />
        {query.length > 0 && (
          <Pressable accessibilityRole="button" accessibilityLabel="Hapus kata kunci"
            onPress={() => setQuery('')} className="h-11 w-11 items-center justify-center">
            <Ionicons name="close-circle" size={21} color="#94A3B8" />
          </Pressable>
        )}
        <Pressable accessibilityRole="button" accessibilityLabel="Simpan pencarian" disabled={!ready}
          onPress={() => { Keyboard.dismiss(); setSortOpen(false); setLibraryOpen(true); }}
          className="h-11 w-11 items-center justify-center">
          <Ionicons name="notifications-outline" size={21} color="#84A319" />
        </Pressable>
      </View>

      <View className="mt-2 flex-row items-center gap-2">
        <Pressable accessibilityRole="button" accessibilityLabel={`Filter lowongan, ${count} aktif`}
          onPress={() => { Keyboard.dismiss(); setSortOpen(false); setLocationOptionsVisible(false); setFiltersOpen(true); }}
          className="min-h-[44px] justify-center">
          <View className={`flex-row items-center gap-1.5 rounded-xl px-3 py-2 ${count ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800'}`}>
            <Ionicons name="options-outline" size={18} color={count ? '#020617' : accent} />
            <Text className={`text-sm font-bold ${count ? 'text-slate-950' : 'text-slate-900 dark:text-white'}`}>
              {count ? `Filter (${count})` : 'Filter'}
            </Text>
          </View>
        </Pressable>
        <View className="h-5 w-px bg-slate-200 dark:bg-slate-700" />
        <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false}
          className="flex-1" contentContainerClassName="gap-1">
          {categories.map((c) => {
            const active = category === c;
            return (
              <Pressable key={c} accessibilityRole="button" accessibilityState={{ selected: active }}
                onPress={() => {
                  setCategory(c);
                  if (c !== 'Semua' || searching) remember({ ...current, category: c });
                }} className="min-h-[44px] justify-center">
                <View className={`rounded-full px-3 py-2 ${active ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  <Text className={`text-sm font-bold ${active ? 'text-slate-950' : 'text-slate-600 dark:text-slate-200'}`}>
                    {c}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      {filtersOpen && (
        <JobFilterSheet filters={filters} onClose={() => setFiltersOpen(false)}
          onApply={(next) => {
            setFilters(next);
            setFiltersOpen(false);
            remember({ ...current, filters: next });
          }} />
      )}
      <View className="mb-1 min-h-[44px] flex-row items-center gap-2">
        <Text accessibilityLiveRegion="polite" className="flex-1 text-base font-bold text-slate-900 dark:text-white">
          {results.length} lowongan
        </Text>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: sortOpen }}
          accessibilityLabel={`Urutkan, ${sortLabels[sort]}`} onPress={() => setSortOpen(!sortOpen)}
          className="min-h-[44px] flex-row items-center gap-1">
          <Ionicons name="swap-vertical" size={16} color="#8492A6" />
          <Text className="text-xs font-bold text-slate-600 dark:text-slate-300">{sortLabels[sort]}</Text>
        </Pressable>
        {searching && (
          <Pressable accessibilityRole="button" accessibilityLabel="Atur ulang pencarian" onPress={resetSearch}
            className="h-11 w-11 items-center justify-center">
            <Ionicons name="refresh-outline" size={20} color="#8492A6" />
          </Pressable>
        )}
      </View>
      {sortOpen && (
        <View className="mb-3 rounded-2xl bg-slate-100 px-3 py-1 dark:bg-slate-900">
          {(Object.keys(sortLabels) as JobSort[]).map((item) => (
            <Pressable key={item} accessibilityRole="radio" accessibilityState={{ checked: item === sort }}
              className="min-h-[44px] flex-row items-center justify-between"
              onPress={() => {
                setSort(item);
                setSortOpen(false);
                remember({ ...current, sort: item });
              }}>
              <Text className="font-semibold text-slate-800 dark:text-white">{sortLabels[item]}</Text>
              {sort === item && <Ionicons name="checkmark-circle" size={20} color="#84CC16" />}
            </Pressable>
          ))}
        </View>
      )}
      {results.map((job) => {
        const km = jobDistanceKm(job.location, userLocation);
        return (
        <JobCard
          key={job.id}
          job={job}
          showPublication
          matchPercent={sort === 'match' ? matchPercent(job, skills) : undefined}
          distanceLabel={Number.isFinite(km) && (sort === 'nearest' || filters.radiusKm)
            ? km === 0 ? 'Satu wilayah' : `≈ ${km} km` : undefined}
          boosted={boostedForMe.has(job.id)}
          isSaved={savedJobIds.includes(job.id)}
          onSave={() => {
            if (savedJobIds.includes(job.id)) unsaveJob(job.id);
            else saveJob(job.id);
          }}
          onPress={() => {
            if (searching) remember(current);
            router.push({ pathname: '/(jobseeker)/job/[id]', params: { id: job.id } });
          }}
        />
        );
      })}
      {results.length === 0 && (
        <View className="items-center rounded-2xl bg-slate-50 px-5 py-8 dark:bg-slate-900">
          <Ionicons name="search-outline" size={32} color="#94A3B8" />
          <Text className="mt-3 text-center text-lg font-bold text-slate-900 dark:text-white">Belum ada yang cocok</Text>
          <Text className="mt-1 text-center text-sm text-slate-600 dark:text-slate-300">
            Coba ubah kata kunci atau filter yang dipilih.
          </Text>
          <Pressable accessibilityRole="button" onPress={resetSearch} className="mt-5 rounded-full bg-primary px-5 py-3">
            <Text className="font-bold text-slate-950">Lihat semua lowongan</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}
