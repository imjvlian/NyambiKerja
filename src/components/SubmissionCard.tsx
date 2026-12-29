import { localKey } from '@/utils/environment';
import { signedApplicationPdf } from '@/lib/recruitment';
import { usePdfPreview } from '@/hooks/usePdfPreview';
import { ChatLink } from '@/components/ChatLink';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { File, Paths } from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '@/components/ui/Badge';
import { InterviewPanel } from '@/components/InterviewPanel';
import { OfferPanel } from '@/components/OfferPanel';
import { Card } from '@/components/ui/Card';
import { useAppStore } from '@/store/useAppStore';
import { isClosed, stageLabels, stageOf, timeline, type Submission } from '@/utils/recruitment';

export function SubmissionCard({ item }: { item: Submission }) {
  const [expanded, setExpanded] = useState(false);
  const employer = useAppStore(s => s.user?.role === 'employer');
  const account = useAppStore(s => s.user?.authId);
  const preview = usePdfPreview(account);
  const change = useAppStore(s => s.changeSubmission);
  const stage = stageOf(item);
  const redacted = employer && stage === 'withdrawn';
  async function toggle() {
    if (employer && !expanded && stage === 'submitted' && !await change(item.id, { type: 'viewed' })) {
      return Alert.alert('Lamaran gagal dibuka. Coba lagi.');
    }
    setExpanded(!expanded);
  }
  return (
    <Card>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={toggle}>
        <View className="flex-row items-start gap-2">
          <View className="flex-1 gap-1">
            <Text className="text-base font-bold text-slate-900 dark:text-white">{employer ? item.name : item.title}</Text>
            <Text className="text-sm text-slate-600 dark:text-slate-300">{employer ? item.title + ' · ' : ''}{item.company}</Text>
          </View>
          <Badge label={stageLabels[stage]} variant={stage === 'hired' ? 'success' : isClosed(item) ? 'neutral' : 'accent'} />
        </View>
        <View className="mt-3 flex-row items-center gap-2">
          {item.interview && ['invited', 'confirmed'].includes(stage) ?
          <Text className="flex-1 text-xs font-semibold text-lime-800 dark:text-primary">
            {new Date(item.interview.at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
          </Text> :
          <Text className="flex-1 text-xs text-slate-600 dark:text-slate-400">{new Date(item.submittedAt).toLocaleDateString('id-ID')}</Text>}
          <Text className="text-sm font-bold text-lime-800 dark:text-primary">{expanded ? 'Tutup' : 'Rincian'}</Text>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={15} color="#8492A6" />
        </View>
      </Pressable>
      {expanded && redacted && <Text className="mt-3 text-slate-600 dark:text-slate-300">Pelamar menarik lamaran. Rincian tidak tersedia.</Text>}
      {expanded && !redacted && (
        <View className="mt-3 gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
          {timeline(item).map((event, index) => (
            <View key={index} className="flex-row items-center gap-2">
              <Ionicons name="ellipse" size={9} color="#65A30D" />
              <Text className="flex-1 font-semibold text-slate-800 dark:text-slate-100">{stageLabels[event.stage]}</Text>
              <Text className="text-xs text-slate-600 dark:text-slate-400">{new Date(event.at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</Text>
            </View>
          ))}
          <Text className="text-sm text-slate-600 dark:text-slate-300">{item.name} · {item.email}</Text>
          {!!item.skills.length && <Text className="text-sm text-slate-600 dark:text-slate-300">{item.skills.join(' · ')}</Text>}
          {!!item.letter && <Text className="text-sm leading-5 text-slate-700 dark:text-slate-200">{item.letter}</Text>}
          {!!item.attachment && <Pressable accessibilityRole="button" className="min-h-[44px] justify-center"
            onPress={async () => {
              try {
                if (account) await preview(item.attachment!, owner => signedApplicationPdf(owner, item));
                else await new File(Paths.document, localKey(item.id + '.pdf')).preview();
              }
              catch { Alert.alert('Lampiran tidak dapat dibuka.'); }
            }}>
            <Text className="font-bold text-lime-800 dark:text-primary">Buka {item.attachment}</Text>
          </Pressable>}
          {!isClosed(item) && !item.offer && <InterviewPanel item={item} employer={employer} />}
          {stage !== 'withdrawn' && (
            <ChatLink label={employer ? 'Chat pelamar' : 'Chat perusahaan'} topic={employer
              ? { kind: 'submission', reference: item.id, name: item.name, title: item.title }
              : { kind: 'job', reference: item.jobId, name: item.company, title: item.title }} />
          )}
          <OfferPanel item={item} employer={employer} />
          {!employer && !isClosed(item) && !item.offer && (
            <Pressable accessibilityRole="button" className="min-h-[44px] justify-center"
              onPress={() => Alert.alert('Tarik lamaran?', 'Anda tidak dapat melamar kembali untuk posisi ini.', [
                { text: 'Batal', style: 'cancel' },
                { text: 'Tarik lamaran', style: 'destructive', onPress: async () => {
                  if (!await change(item.id, { type: 'withdrawn' })) Alert.alert('Status sudah berubah.');
                } },
              ])}>
              <Text className="font-semibold text-red-600 dark:text-red-400">Tarik lamaran</Text>
            </Pressable>
          )}
          {employer && !isClosed(item) && !item.offer && stage !== 'submitted' && (
            <Pressable accessibilityRole="button" className="min-h-[44px] justify-center"
              onPress={() => Alert.alert('Tolak lamaran?', item.name, [
                { text: 'Batal' }, { text: 'Tolak', style: 'destructive', onPress: async () => { if (!await change(item.id, { type: 'rejected' })) Alert.alert('Status belum berubah.'); } },
              ])}>
              <Text className="font-semibold text-red-600 dark:text-red-400">Tolak lamaran</Text>
            </Pressable>
          )}
        </View>
      )}
    </Card>
  );
}
