import { useGigs } from '@/hooks/useEmployer';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams } from 'expo-router';
import BackButton from '@/components/BackButton';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { RatingModal } from '@/components/ui/RatingModal';
import { ReportModal } from '@/components/ui/ReportModal';
import { StarRating } from '@/components/ui/StarRating';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

export default function GigDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const claimGig = useAppStore((s) => s.claimGig);
  const submitGigProof = useAppStore((s) => s.submitGigProof);
  const claimedGigIds = useAppStore((s) => s.claimedGigIds);
  const gigClaims = useAppStore((s) => s.gigClaims);
  const ratings = useAppStore((s) => s.ratings);
  const addRating = useAppStore((s) => s.addRating);
  const addReport = useAppStore((s) => s.addReport);
  const [ratingVisible, setRatingVisible] = useState(false);
  const [reportVisible, setReportVisible] = useState(false);
  const [sending, setSending] = useState(false);
  const connected = useAppStore(s => !!s.user?.authId);
  const [proofUri, setProofUri] = useState<string | null>(null);
  const [proofName, setProofName] = useState<string | null>(null);
  const gig = useGigs().find((g) => g.id === id);

  const claim = gig ? gigClaims[gig.id] : undefined;
  const claimed = gig ? claimedGigIds.includes(gig.id) : false;
  const status = claim?.status;
  const timeLimitMinutes = gig?.timeLimitMinutes ?? 60;

  const [now, setNow] = useState(Date.now);
  const timeLeft = Math.max(0, (claim?.deadlineAt ?? 0) - Math.max(now, claim?.startedAt ?? 0));

  const handlePickProof = async () => {
    const permission = await ImagePicker.getMediaLibraryPermissionsAsync();
    if (permission.granted === false) {
      const requested = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (requested.granted === false) {
        Alert.alert('Izin galeri', 'Izinkan akses galeri untuk memilih bukti tugas.');
        return;
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setProofUri(result.assets[0].uri);
      setProofName(result.assets[0].fileName ?? result.assets[0].uri.split('/').pop() ?? null);
    }
  };

  useEffect(() => {
    if (!gig || !claim || status !== 'claimed') return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [gig, claim, status]);

  if (!gig) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-6 dark:bg-slate-900">
        <Text className="text-base text-slate-500">Task tidak ditemukan.</Text>
        <BackButton className="mt-4" />
      </View>
    );
  }

  const myEmployerRating = ratings.find(
    (r) => r.targetKind === 'employer' && r.targetKey === `gig:${gig.id}`
  );

  const minutes = Math.floor(timeLeft / 60000);
  const seconds = Math.floor((timeLeft % 60000) / 1000);
  const timeLabel = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const isExpired = status === 'claimed' && timeLeft <= 0;

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <BackButton />

      <Text className="mt-4 text-2xl font-black text-slate-900 dark:text-white">{gig.title}</Text>
      <Text className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-300">{gig.description}</Text>

      {gig.employerName ? (
        <View className="mt-3 flex-row flex-wrap items-center gap-2">
          <Text className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Pemberi Tugas: {gig.employerName}
          </Text>
          {gig.employerRating ? (
            <StarRating value={gig.employerRating} size={15} showValue />
          ) : null}
          <Text className="text-xs text-slate-400">({gig.employerRatingCount ?? 0} ulasan)</Text>
        </View>
      ) : null}

      <View className="mt-5 flex-row gap-3">
        <Card className="flex-1 items-center">
          <Text className="text-xs uppercase text-slate-400">Imbalan</Text>
          <Text className="mt-1 text-lg font-black text-slate-900 dark:text-primary">
            {formatRupiah(gig.reward)}
          </Text>
        </Card>
        <Card className="flex-1 items-center">
          <Text className="text-xs uppercase text-slate-400">Sisa kuota</Text>
          <Text className="mt-1 text-lg font-black text-slate-900 dark:text-white">
            {gig.remainingQuota}/{gig.quota}
          </Text>
        </Card>
      </View>

      {/* Status tugas */}
      {status === 'verified' && (
        <Card className="mt-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
          <Text className="text-sm font-semibold text-green-700 dark:text-green-300">
            ✅ Tugas selesai — imbalan {formatRupiah(claim?.reward ?? 0)} telah masuk ke saldo Anda.
          </Text>
        </Card>
      )}
      {status === 'rejected' && (
        <Card className="mt-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
          <Text className="text-sm font-semibold text-red-700 dark:text-red-300">
            ❌ Bukti ditolak oleh pemberi tugas. Silakan coba tugas lain.
          </Text>
        </Card>
      )}
      {status === 'submitted' && (
        <Card className="mt-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <Text className="text-sm font-semibold text-blue-700 dark:text-blue-300">
            ⏳ Bukti telah dikirim, menunggu verifikasi pemberi tugas.
          </Text>
        </Card>
      )}
      {isExpired && (
        <Card className="mt-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800">
          <Text className="text-sm font-semibold text-orange-700 dark:text-orange-300">
            ⏰ Waktu tugas telah habis. Silakan ambil tugas lain.
          </Text>
        </Card>
      )}

      <Card className="mt-3">
        <Text className="font-bold text-slate-900 dark:text-white">Langkah pengerjaan</Text>
        {gig.steps.map((step, i) => (
          <Text key={step} className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {i + 1}. {step}
          </Text>
        ))}
      </Card>

      {/* Tombol aksi sesuai status */}
      {status === 'verified' || status === 'rejected' || status === 'submitted' || isExpired ? null : (
        <>
          {claimed && status === 'claimed' && !isExpired ? (
            <>
              <Card className="mt-4 bg-slate-100 dark:bg-slate-800 p-4">
                <View className="flex-row items-center justify-between mb-3">
                  <Text className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                    Batas waktu tersisa
                  </Text>
                  <Text className="text-lg font-black text-red-600 dark:text-red-400">{timeLabel}</Text>
                </View>
                <Text className="text-xs text-slate-500 dark:text-slate-400">
                  Selesaikan dan kirim bukti sebelum waktu habis.
                </Text>
              </Card>

              <Pressable
                onPress={handlePickProof}
                className="mt-3 items-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 dark:border-slate-600 dark:bg-slate-800"
              >
                {proofUri ? (
                  <>
                    <Image
                      source={{ uri: proofUri }}
                      className="h-40 w-full rounded-xl"
                      resizeMode="cover"
                    />
                    <Text className="mt-3 text-sm font-semibold text-slate-900 dark:text-white" numberOfLines={1}>
                      {proofName ?? proofUri.split('/').pop() ?? proofUri}
                    </Text>
                    <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
                      Ketuk untuk mengganti bukti
                    </Text>
                  </>
                ) : (
                  <>
                    <Text className="font-bold text-slate-900 dark:text-white">
                      Ketuk untuk memilih bukti dari galeri
                    </Text>
                    <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
                      Yang dibutuhkan: {gig.proofRequired}
                    </Text>
                  </>
                )}
              </Pressable>

              {connected && <Text className="mt-3 text-sm text-slate-600 dark:text-slate-300">Bukti privat untuk verifikasi perusahaan. JPG, PNG atau WebP hingga 5 MB.</Text>}
              <Button
                title={sending ? 'Mengirim…' : 'Kirim Bukti & Tunggu Verifikasi'}
                disabled={!proofUri || sending}
                className="mt-6"
                onPress={async () => {
                  if (!proofUri || sending) return;
                  setSending(true);
                  const sent = await submitGigProof(gig.id, proofUri);
                  setSending(false);
                  if (!sent) return Alert.alert('Bukti gagal dikirim', 'Periksa status tugas dan batas waktu.');
                  Alert.alert('Bukti Terkirim', 'Pemberi tugas akan memverifikasi bukti Anda segera.');
                }}
              />
            </>
          ) : (
            <Button
              title="Ambil Tugas"
              className="mt-6"
              onPress={async () => {
                if (!await claimGig(gig.id)) return Alert.alert('Tugas tidak tersedia', 'Periksa status dan sisa kuota.');
                Alert.alert(
                  'Tugas Diambil',
                  `Anda memiliki ${timeLimitMinutes} menit untuk menyelesaikan tugas dan mengunggah bukti.`
                );
              }}
            />
          )}
        </>
      )}

      {status === 'verified' && gig.employerName ? (
        myEmployerRating ? (
          <Text className="mt-4 text-center text-sm font-semibold text-green-600 dark:text-green-400">
            Anda menilai pemberi tugas {myEmployerRating.stars}/5
          </Text>
        ) : (
          <Button
            title="Beri Rating Pemberi Tugas"
            variant="outline"
            className="mt-3"
            onPress={() => setRatingVisible(true)}
          />
        )
      ) : null}

      <Button
        title="Laporkan Tugas"
        variant="outline"
        className="mt-3"
        onPress={() => setReportVisible(true)}
      />

      <RatingModal
        visible={ratingVisible}
        title="Beri Rating Pemberi Tugas"
        subtitle={gig.employerName ? `Bagaimana pengalaman Anda dengan ${gig.employerName}?` : 'Bagaimana pengalaman Anda?'}
        onClose={() => setRatingVisible(false)}
        onSubmit={(stars, comment) => {
          addRating({ targetKind: 'employer', targetKey: `gig:${gig.id}`, stars, comment });
          Alert.alert('Rating Terkirim', 'Terima kasih atas penilaian Anda.');
        }}
      />
      <ReportModal
        visible={reportVisible}
        targetTitle={`tugas "${gig.title}"`}
        onClose={() => setReportVisible(false)}
        onSubmit={async (reason, description) => {
          if (!await addReport({ targetKind: 'gig', targetId: gig.id, targetTitle: gig.title, reason, description })) {
            Alert.alert('Laporan belum dikirim', 'Periksa koneksi dan pastikan tidak ada laporan yang sama menunggu tinjauan.');
            return false;
          }
          Alert.alert('Laporan Terkirim', 'Terima kasih atas laporan Anda. Tim moderasi akan meninjau tugas ini.');
          return true;
        }}
      />
    </ScrollView>
  );
}
