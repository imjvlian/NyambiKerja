import { ConnectedProjects } from '@/components/ConnectedProjects';
import { ChatLink } from '@/components/ChatLink';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { ProjectPanel } from '@/components/ProjectPanel';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { FREELANCERS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';
import { makeOffer, ownerKey, parsePrice, statusLabels } from '@/utils/projects';
import { getPackages } from '@/utils/servicePackages';

const catalog = FREELANCERS.flatMap(person => getPackages(person).map(pkg => ({ pkg, person })));

export default function ProjectsScreen() {
  const account = useAppStore(s => s.user?.authId);
  return account ? <ConnectedProjects key={account} /> : <DemoProjectsScreen />;
}

function DemoProjectsScreen() {
  const { packageId, projectId } = useLocalSearchParams<{ packageId?: string; projectId?: string }>();
  const user = useAppStore(s => s.user);
  const projects = useAppStore(s => s.projects);
  const save = useAppStore(s => s.saveProject);
  const selection = catalog.find(entry => entry.pkg.id === packageId);
  const [brief, setBrief] = useState('');
  const [price, setPrice] = useState(String(selection?.pkg.price ?? ''));
  const [error, setError] = useState('');
  if (!user) return null;
  const mine = projects.filter(item => item.owner === ownerKey(user));
  const project = mine.find(item => item.id === projectId);
  const employer = user.role === 'employer';
  const open = (id: string) => router.push({ pathname: '/projects', params: { projectId: id } });
  const offer = selection && makeOffer(user, selection.pkg, selection.person.id, selection.person.name, brief, price, 0);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" keyboardShouldPersistTaps="handled"
      contentContainerClassName="gap-3 px-5 pb-16 pt-6">
      <ScreenHeading title={packageId ? 'Ajukan penawaran' : projectId ? 'Detail proyek' : 'Proyek freelance'} />
      <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">
        Simulasi di perangkat ini. Tidak ada pesan atau pembayaran yang dikirim.
      </Text>
      {error && <Text accessibilityRole="alert" className="text-red-600 dark:text-red-400">{error}</Text>}
      {selection ? (
        <>
          <Card className="gap-2">
            <Text className="font-bold text-lime-800 dark:text-primary">
              {employer ? selection.person.name : 'Studio Nusantara (demo)'}
            </Text>
            <Text className="text-lg font-bold text-slate-900 dark:text-white">{selection.pkg.title}</Text>
            <Text className="leading-5 text-slate-600 dark:text-slate-300">{selection.pkg.scope}</Text>
            <Text className="font-bold text-slate-800 dark:text-slate-200">
              {selection.pkg.days} hari · {selection.pkg.revisions} revisi
            </Text>
          </Card>
          <Text className="font-bold text-slate-900 dark:text-white">Kebutuhan proyek</Text>
          <TextInput multiline maxLength={600} textAlignVertical="top" value={brief}
            onChangeText={value => { setBrief(value); setError(''); }}
            accessibilityLabel="Kebutuhan proyek" placeholder="Jelaskan tujuan dan hasil yang diinginkan (min. 10 karakter)"
            placeholderTextColor="#8491a5" className="min-h-28 rounded-2xl border border-slate-300 bg-white p-4 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          <Text className="font-bold text-slate-900 dark:text-white">Harga total (Rp)</Text>
          <TextInput accessibilityLabel="Harga total" keyboardType="number-pad" value={price}
            onChangeText={setPrice} className="rounded-2xl border border-slate-300 bg-white p-4 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          <Text className="text-slate-600 dark:text-slate-300">
            {parsePrice(price) ? formatRupiah(parsePrice(price)) : 'Isi 1–12 digit tanpa pemisah, lebih dari nol.'}
          </Text>
          <Button title="Kirim penawaran" disabled={!offer} onPress={() => {
            if (!offer) return;
            const now = Date.now();
            if (!save({ ...offer, id: 'project-' + now, createdAt: now })) {
              setError('Penawaran yang sama masih menunggu. Periksa daftar proyek.');
              return;
            }
            router.replace('/projects');
          }} />
        </>
      ) : project ? (
        <>
          <ChatLink label="Chat tentang proyek" topic={{
            kind: 'project', reference: project.id, name: employer ? project.worker : project.employer, title: project.title,
          }} />
          <ProjectPanel project={project} side={project.creator}
            onChange={next => { if (!save(next, project)) setError('Proyek berubah. Buka ulang detail proyek.'); }} />
        </>
      ) : projectId || packageId ? (
        <Text className="text-slate-700 dark:text-slate-200">Data tidak ditemukan.</Text>
      ) : (
        <>
          {employer && <Button title="Cari freelancer" onPress={() => router.push('/(employer)/freelancers')} />}
          <Text className="text-lg font-black text-slate-900 dark:text-white">Proyek saya ({mine.length})</Text>
          {!mine.length && <Text className="text-slate-600 dark:text-slate-300">Belum ada penawaran.</Text>}
          {mine.map(item => (
            <Pressable key={item.id} accessibilityRole="button" onPress={() => open(item.id)}>
              <Card className="gap-1">
                <Text className="font-bold text-lime-800 dark:text-primary">{statusLabels[item.status]}</Text>
                <Text className="text-base font-bold text-slate-900 dark:text-white">{item.title}</Text>
                <Text numberOfLines={1} className="text-slate-600 dark:text-slate-300">{item.brief}</Text>
                <Text className="text-slate-700 dark:text-slate-200">
                  {employer ? item.worker : item.employer} · {formatRupiah(item.price)}
                </Text>
              </Card>
            </Pressable>
          ))}
          {!employer && (
            <View className="mt-3 gap-3">
              <Text className="text-lg font-black text-slate-900 dark:text-white">Proyek terbuka</Text>
              <Text className="text-slate-600 dark:text-slate-300">Pilih pekerjaan untuk mengajukan tarif ke Studio Nusantara (demo).</Text>
              {catalog.map(({ pkg }) => (
                <Pressable key={pkg.id} accessibilityRole="button"
                  onPress={() => router.push({ pathname: '/projects', params: { packageId: pkg.id } })}>
                  <Card className="gap-1">
                    <Text className="font-bold text-slate-900 dark:text-white">{pkg.title}</Text>
                    <Text className="text-slate-600 dark:text-slate-300">{formatRupiah(pkg.price)} · {pkg.days} hari</Text>
                    <Text className="mt-1 font-bold text-lime-800 dark:text-primary">Ajukan penawaran →</Text>
                  </Card>
                </Pressable>
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}
