import { ConnectedProjects } from '@/components/ConnectedProjects';
import { withReviews } from '@/utils/projectReviews';
import { useAppStore } from '@/store/useAppStore';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { FilterChoices } from '@/components/FilterChoices';
import { FreelancerCard } from '@/components/FreelancerCard';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { FREELANCERS } from '@/data/mock';
import { searchFreelancers } from '@/utils/searchFreelancers';

const cities = [...new Set(FREELANCERS.map(person => person.location))].sort();

export default function FreelancersScreen() {
  const account = useAppStore(s => s.user?.authId);
  return account ? <ConnectedProjects key={account} browse /> : <DemoFreelancersScreen />;
}

function DemoFreelancersScreen() {
  const projects = useAppStore(s => s.projects);
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [locations, setLocations] = useState<string[]>([]);
  const [rating, setRating] = useState<number[]>([]);
  const count = locations.length + rating.length;
  const people = FREELANCERS.map(person => withReviews(person, projects));
  const results = searchFreelancers(people, query, locations, rating[0]);

  function reset() {
    setQuery('');
    setLocations([]);
    setRating([]);
  }

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag" contentContainerClassName="px-5 pb-16 pt-6">
      <ScreenHeading title="Cari freelancer" />
      <View className="mt-2 flex-row gap-2">
        <View className="flex-1 flex-row items-center gap-2 rounded-2xl border border-slate-200 bg-white pl-3 dark:border-slate-800 dark:bg-slate-900">
          <Ionicons name="search" size={19} color="#94a3b8" />
          <TextInput accessibilityLabel="Cari freelancer" placeholder="Nama, keahlian, layanan"
            placeholderTextColor="#8491a5" autoCorrect={false} returnKeyType="search"
            className="min-h-12 flex-1 text-sm text-slate-900 dark:text-white"
            value={query} onChangeText={setQuery} />
          {!!query && (
            <Pressable accessibilityRole="button" accessibilityLabel="Hapus kata pencarian"
              onPress={() => setQuery('')} className="h-11 w-11 items-center justify-center">
              <Ionicons name="close-circle" size={20} color="#94a3b8" />
            </Pressable>
          )}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Filter, ${count} aktif`}
          accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)}
          className="flex-row items-center gap-1 rounded-2xl bg-primary px-4">
          <Ionicons name="options-outline" size={22} color="#020617" />
          {count > 0 && <Text className="font-bold text-slate-950">{count}</Text>}
        </Pressable>
      </View>
      {expanded && (
        <View>
          <FilterChoices title="Kota" options={cities} value={locations} onChange={setLocations} />
          <FilterChoices title="Rating minimum" options={[4.5, 4.8, 4.9]} single value={rating} onChange={setRating} />
        </View>
      )}
      <View className="min-h-14 flex-row items-center justify-between">
        <Text accessibilityLiveRegion="polite" className="font-bold text-slate-700 dark:text-slate-300">
          {results.length} freelancer
        </Text>
        {!!(count || query) && (
          <Pressable accessibilityRole="button" onPress={reset} className="min-h-11 justify-center">
            <Text className="font-bold text-lime-800 dark:text-primary">Reset semua</Text>
          </Pressable>
        )}
      </View>
      <View className="gap-3">
        {results.map(({ person, service }) => <FreelancerCard key={person.id} person={person} service={service} />)}
        {!results.length && (
          <Text className="py-10 text-center text-slate-600 dark:text-slate-300">
            Tidak ada freelancer yang cocok. Coba kata lain atau kurangi filter.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}
