import { ChatLink } from './ChatLink';
import { useCallback, useRef, useState } from 'react';
import { rankProjectPosts } from '@/utils/rankProjectPosts';
import { freelancerDetails } from '@/utils/detailRoutes';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { clientFor } from '@/lib/media';
import { refreshProjects, useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';
import { parsePrice, statusLabels } from '@/utils/projects';
import { projectAction, type ProjectPost } from '@/utils/projectSync';
import { ProjectPanel } from './ProjectPanel';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { ScreenHeading } from './ui/ScreenHeading';
import { ListStatus } from './ListStatus';

const emptyPosts: ProjectPost[] = [];
const titleStyle = 'text-lg font-black text-slate-900 dark:text-white';
const body = 'text-sm leading-5 text-slate-600 dark:text-slate-300';
const accent = 'font-bold text-lime-800 dark:text-primary';

async function record(account: string | undefined, promoted: string | undefined, kind: 'impression' | 'profile' | 'chat') {
  if (!account || !promoted) return;
  try {
    const client = await clientFor(account);
    await client.rpc('record_boost_event', { post_id: promoted, event_kind: kind });
  } catch {
    // Analytics must never interrupt a search or chat.
  }
}

function useImpression(account?: string, promoted?: string) {
  const [nearTop, setNearTop] = useState(true);
  useFocusEffect(useCallback(() => {
    if (!nearTop || !promoted) return;
    const timer = setTimeout(() => void record(account, promoted, 'impression'), 800);
    return () => clearTimeout(timer);
  }, [nearTop, promoted, account]));
  return setNearTop;
}

export function ConnectedProjects({ browse = false, freelancerId }: { browse?: boolean; freelancerId?: string }) {
  const detail = freelancerId !== undefined;
  const params = useLocalSearchParams<{ projectId?: string; tab?: string }>();
  const { projectId, tab: initialTab } = detail ? {} : params;
  const user = useAppStore(s => s.user);
  const projects = useAppStore(s => s.projects);
  const posts = useAppStore(s => s.projectPosts) ?? emptyPosts;
  const sync = useAppStore(s => s.projectSync);
  const [tab, setTab] = useState(initialTab === 'publish' ? 2 : browse ? 1 : 0);
  const [selected, select] = useState<ProjectPost>();
  const [query, search] = useState('');
  const [title, setTitle] = useState('');
  const [scope, setScope] = useState('');
  const [days, setDays] = useState('7');
  const [revisions, setRevisions] = useState('1');
  const [price, setPrice] = useState('');
  const [brief, setBrief] = useState('');
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const side = user?.role === 'employer' ? 'employer' : 'worker';
  const employer = side === 'employer';
  const account = user?.authId;
  const project = projects.find(p => p.id === projectId);
  const mine = posts.filter(p => p.author === account);
  const seeking = !detail && employer && tab === 1 && !selected && !projectId;
  const [promotion, setPromotion] = useState<{ account: string; authors: string[]; slot: number }>();
  useFocusEffect(useCallback(() => {
    if (!seeking || !account || !posts.length) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function update(owner: string) {
      let window: { authors: string[]; slot: number; refresh_ms: number } | undefined;
      try {
        const client = await clientFor(owner);
        const { data, error } = await client.rpc('boost_search_window').abortSignal(controller.signal)
          .single<NonNullable<typeof window>>();
        if (!error && data) window = data;
      } catch {
        // Keep organic results available when the promotion service is unavailable.
      }
      if (controller.signal.aborted) return;
      setPromotion(window ? { account: owner, authors: window.authors, slot: window.slot } : undefined);
      timer = setTimeout(() => void update(owner), window ? window.refresh_ms + 250 : 60_000);
    }
    void update(account);
    return () => { controller.abort(); clearTimeout(timer); setPromotion(undefined); };
  }, [account, posts, seeking]));
  const authors = promotion && promotion.account === account ? promotion.authors : [];
  const results = detail ? freelancerDetails(posts, freelancerId) : rankProjectPosts(posts, side, query, authors, promotion?.slot ?? 0);
  const promoted = seeking && results.length && authors.includes(results[0].author) ? results[0].id : undefined;
  const [opened, showProfile] = useState<string>();
  const profile = detail ? results[0]?.id : opened;
  const setNearTop = useImpression(account, promoted);

  async function send(operation: string, args: Record<string, unknown>) {
    if (!account || locked.current) return;
    locked.current = true;
    setBusy(true);
    try {
      const client = await clientFor(account);
      const { error } = await client.rpc(operation, args);
      if (error) throw error;
      if (useAppStore.getState().user?.authId !== account) return;
      if (operation === 'publish_project') {
        setTitle(''); setScope(''); setPrice('');
        Alert.alert('Publikasi berhasil', 'Publikasi dapat ditutup kapan saja.');
      }
      if (operation === 'offer_project') {
        select(undefined); setBrief(''); setPrice(''); setTab(detail ? 1 : 0);
      }
    } catch {
      Alert.alert('Perubahan belum terkonfirmasi', 'Periksa koneksi dan penawaran tertunda untuk publikasi ini.');
    } finally {
      await refreshProjects();
      locked.current = false;
      setBusy(false);
    }
  }

  function publish() {
    if (title.trim().length < 3 || scope.trim().length < 10 || !parsePrice(price)
      || !/^\d+$/.test(days) || +days < 1 || +days > 365 || !/^\d+$/.test(revisions) || +revisions > 20) {
      return Alert.alert('Periksa publikasi', 'Isi judul minimal 3 karakter, deskripsi minimal 10 karakter, harga positif, durasi 1–365 hari dan 0–20 revisi.');
    }
    Alert.alert('Terbitkan untuk pengguna lain?', 'Pengguna lain dapat melihat nama dan publikasi Anda. Hindari data pribadi.', [
      { text: 'Batal' }, { text: 'Terbitkan', onPress: () => void send('publish_project',
        { title, scope, price: +price, days: +days, revisions: +revisions }) },
    ]);
  }

  if (detail && !results.length) return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-16 pt-6">
      <ScreenHeading title="Profil freelancer" />
      <View className="mt-6">
        <ListStatus source="projects" icon="person-outline" emptyTitle="Freelancer tidak tersedia" reloadOnEmpty />
      </View>
    </ScrollView>
  );

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" keyboardShouldPersistTaps="handled"
      onScroll={seeking ? e => setNearTop(e.nativeEvent.contentOffset.y < 240) : undefined} scrollEventThrottle={150}
      contentContainerClassName="gap-3 px-5 pb-16 pt-6">
      <ScreenHeading title={detail ? 'Profil freelancer' : projectId ? 'Detail proyek' : 'Proyek freelance'} />
      <Pressable accessibilityRole="button" disabled={busy} onPress={() => void refreshProjects()}
        className="min-h-11 flex-row items-center justify-between gap-2 rounded-xl bg-slate-100 px-3 dark:bg-slate-800">
        <Text className="flex-1 text-sm text-slate-900 dark:text-white">{busy ? 'Menyimpan…' : sync === 'failed' ? 'Data belum diperbarui' :
          sync === 'loading' ? 'Memuat proyek…' : 'Pembayaran masih simulasi'}</Text>
        <Text className="font-bold text-lime-800 dark:text-primary">Muat ulang</Text>
      </Pressable>
      {projectId ? project ? (
        <View pointerEvents={busy ? 'none' : 'auto'}>
          <ChatLink label="Chat tentang proyek" topic={{ kind: 'project', reference: project.id,
            name: employer ? project.worker : project.employer, title: project.title }} />
          <ProjectPanel key={project.id} project={project} side={side} onChange={next => {
            const action = projectAction(project, next, side);
            if (action) void send('act_project', { target: project.id, expected: project.version, action });
          }} />
        </View>
      ) : sync === 'ready' && <Text className={body}>Proyek tidak tersedia.</Text> : <>
        {!detail && <View className="flex-row gap-1 rounded-2xl bg-slate-200 p-1 dark:bg-slate-900">
          {['Proyek saya', employer ? 'Cari jasa' : 'Cari proyek', 'Publikasi'].map((label,i) =>
            <Pressable key={label} disabled={busy} accessibilityRole="tab" accessibilityState={{ selected: tab === i }}
              onPress={() => { setTab(i); select(undefined); setPrice(''); }}
              className={'min-h-11 flex-1 items-center justify-center rounded-xl ' + (tab === i ? 'bg-primary' : '')}>
              <Text className={'text-center text-sm font-bold ' + (tab === i ? 'text-slate-950' : 'text-slate-700 dark:text-slate-300')}>{label}</Text>
            </Pressable>)}
        </View>}
        {tab === 0 && <>
          {!projects.length && sync === 'ready' && <Card className="gap-3">
            <Text className={titleStyle}>Belum ada penawaran</Text>
            <Button title={employer ? 'Cari freelancer' : 'Cari proyek'} onPress={() => setTab(1)} />
          </Card>}
          {projects.map(item => <Pressable accessibilityRole="button" key={item.id}
            onPress={() => router.push({ pathname: '/projects', params: { projectId: item.id } })}>
            <Card className="gap-1">
              <Text className={accent}>{statusLabels[item.status]}</Text>
              <Text className={titleStyle}>{item.title}</Text>
              <Text className={body}>{employer ? item.worker : item.employer} · {formatRupiah(item.price)}</Text>
            </Card>
          </Pressable>)}
        </>}
        {tab === 1 && !selected && <>
          {!detail && <Input value={query} onChangeText={search} placeholder={employer ? 'Cari nama, keahlian atau kota' : 'Cari nama atau proyek'} />}
          {!results.length && sync === 'ready' && <Text className={body}>{query ? 'Tidak ada hasil yang cocok.' : 'Belum ada publikasi tersedia.'}</Text>}
          {results.map(item => <Card key={item.id} className="gap-2">
            <View className="flex-row flex-wrap items-center justify-between gap-2">
              <Text className={accent}>{item.author_name}</Text>
              {item.id === promoted && (
                <Text className="rounded-full bg-lime-100 px-3 py-1 text-xs font-bold text-lime-900 dark:bg-lime-950 dark:text-primary">
                  Dipromosikan
                </Text>
              )}
            </View>
            <Text className={titleStyle}>{item.title}</Text>
            <Text className={body}>{item.scope}</Text>
            <Text className={body}>{formatRupiah(item.price)} · {item.days} hari · {item.revisions} revisi</Text>
            {employer && <>
              {!detail && <Button variant="outline" title={profile === item.id ? 'Tutup profil' : 'Lihat profil freelancer'}
                onPress={() => {
                  if (profile !== item.id && promoted === item.id) void record(account, promoted, 'profile');
                  showProfile(profile === item.id ? undefined : item.id);
                }} />}
              {profile === item.id && <View className="gap-2 rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
                <Text className={titleStyle}>{item.author_name}</Text>
                <Text className={accent}>Layanan aktif</Text>
                {posts.filter(p => p.active && p.author === item.author && p.side === 'worker').map(p =>
                  <Text key={p.id} className={body}>{p.title} · {formatRupiah(p.price)} · {p.days} hari</Text>)}
                <ChatLink label="Chat freelancer" topic={{ kind: 'freelancer', reference: item.id,
                  name: item.author_name, title: item.title }}
                  onConfirm={promoted === item.id ? () => void record(account, promoted, 'chat') : undefined} />
              </View>}
            </>}
            <Button title="Ajukan penawaran" onPress={() => { select(item); setPrice(String(item.price)); setBrief(''); }} />
          </Card>)}
        </>}
        {tab === 1 && selected && <>
          <Text className={titleStyle}>{selected.title}</Text>
          <Text className={body}>{selected.author_name} · {selected.days} hari · {selected.revisions} revisi</Text>
          <Text className={body}>{selected.scope}</Text>
          <Input label="Rincian penawaran" value={brief} onChangeText={setBrief} multiline maxLength={600} placeholder="Minimal 10 karakter" />
          <Input label="Harga total (Rp)" value={price} onChangeText={setPrice} keyboardType="number-pad" maxLength={12} />
          <Button disabled={busy || brief.trim().length < 10 || !parsePrice(price)} title="Kirim penawaran"
            onPress={() => void send('offer_project', { target: selected.id, brief, price: +price })} />
          <Button title="Kembali ke daftar" variant="outline" onPress={() => select(undefined)} />
        </>}
        {tab === 2 && <>
          {mine.map(item => <Card key={item.id} className="gap-2">
            <Text className={titleStyle}>{item.title}</Text>
            <Text className={body}>{formatRupiah(item.price)} · {item.days} hari</Text>
            <Button disabled={busy} variant="outline" title="Tutup publikasi" onPress={() =>
              Alert.alert('Tutup publikasi?', 'Proyek yang sudah ada tetap bisa dilanjutkan.', [
                { text: 'Batal' }, { text: 'Tutup', onPress: () => void send('close_project_post', { target: item.id }) },
              ])} />
          </Card>)}
          <Text className={titleStyle}>{employer ? 'Terbitkan kebutuhan proyek' : 'Tawarkan layanan'}</Text>
          <Input label="Judul" value={title} onChangeText={setTitle} maxLength={100} />
          <Input label="Ruang lingkup" multiline value={scope} onChangeText={setScope} maxLength={600}
            placeholder={employer ? 'Jelaskan hasil yang diharapkan' : 'Sebutkan keahlian, hasil dan kota layanan atau daring'} />
          <Input label="Harga total (Rp)" value={price} onChangeText={setPrice} keyboardType="number-pad" maxLength={12} />
          <View className="flex-row gap-3">
            <View className="flex-1"><Input label="Durasi (hari)" keyboardType="number-pad" value={days} onChangeText={setDays} maxLength={3} /></View>
            <View className="flex-1"><Input label="Revisi" keyboardType="number-pad" value={revisions} onChangeText={setRevisions} maxLength={2} /></View>
          </View>
          <Button disabled={busy} title="Terbitkan" onPress={publish} />
        </>}
      </>}
    </ScrollView>
  );
}
