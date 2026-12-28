import { useRef, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Keyboard, ScrollView, Text, View } from 'react-native';
import { FilterChoices } from '@/components/FilterChoices';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { JOB_TYPE_LABELS } from '@/data/options';
import { useEmployer } from '@/hooks/useEmployer';
import { EDUCATION_LEVELS, EXPERIENCE_LEVELS, WORK_MODES, type Job } from '@/types';
import { formatRupiah } from '@/utils/format';
import { jobCategories, jobDraft, jobTypes, payUnits, prepareJob, type JobDraft } from '@/utils/jobEditor';
import { salaryUnits } from '@/utils/searchJobs';

const heading = 'text-base font-black text-slate-900 dark:text-white';
const body = 'leading-5 text-slate-600 dark:text-slate-300';

export default function PostJobScreen() {
  const { editId } = useLocalSearchParams<{ editId?: string }>();
  const { jobs, draft, companyName, publishJob, saveDraft } = useEmployer();
  const previous = jobs.find(job => !job.sample && job.id === editId);
  if (editId && !previous) {
    return (
      <View className="flex-1 gap-4 bg-slate-50 p-5 dark:bg-slate-950">
        <ScreenHeading title="Lowongan tidak ditemukan" />
        <Button title="Buat lowongan" onPress={() => router.setParams({ editId: '' })} />
      </View>
    );
  }
  return <Editor key={editId || 'new'} previous={previous} companyName={companyName}
    draft={draft} publishJob={publishJob} saveDraft={saveDraft} />;
}

type Props = Pick<ReturnType<typeof useEmployer>, 'draft' | 'companyName' | 'publishJob' | 'saveDraft'> & { previous?: Job };

function Editor({ previous, draft, companyName, publishJob, saveDraft }: Props) {
  const [fields, setForm] = useState(() => previous ? jobDraft(companyName, previous) : draft ?? jobDraft(companyName));
  const [customName, setCustomName] = useState(!!previous || !!draft);
  const form = customName ? fields : { ...fields, company: companyName };
  const [preview, setPreview] = useState<Job>();
  const submitted = useRef(false);

  function update(changes: Partial<JobDraft>) {
    if (changes.company !== undefined) setCustomName(true);
    setForm(current => ({ ...current, ...changes }));
  }

  function review() {
    submitted.current = false;
    Keyboard.dismiss();
    const result = prepareJob(form, previous);
    if ('error' in result) return Alert.alert('Periksa lowongan', result.error);
    setPreview(result.job);
  }

  async function publish() {
    if (submitted.current) return;
    const result = prepareJob(form, previous);
    if ('error' in result) {
      setPreview(undefined);
      return Alert.alert('Periksa lowongan', result.error);
    }
    submitted.current = true;
    if (!await publishJob(result.job)) {
      submitted.current = false;
      return Alert.alert('Lowongan belum tersimpan', 'Periksa data lowongan dan coba lagi.');
    }
    if (previous) router.setParams({ editId: '' });
    else { setCustomName(false); setForm(jobDraft(companyName)); }
    setPreview(undefined);
    router.replace('/(employer)/jobs');
  }

  if (preview) {
    return (
      <ScrollView key="preview" className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="gap-3 px-5 pb-12 pt-6">
        <Text className="text-2xl font-black text-slate-900 dark:text-white">Pratinjau lowongan</Text>
        <Card className="gap-2">
          <Text className="text-xl font-black text-slate-900 dark:text-white">{preview.title}</Text>
          <Text className={body}>{preview.company} · {preview.location}</Text>
          <Text className="font-bold text-lime-800 dark:text-primary">{formatRupiah(preview.salary)}/{salaryUnits[preview.salaryType]}</Text>
          <Text className={body}>{preview.category} · {JOB_TYPE_LABELS[preview.jobType]} · {preview.workMode}</Text>
          <Text className={body}>{preview.minimumEducation} · {preview.experience}</Text>
          <Text className={body}>Batas lamaran {preview.deadline}</Text>
          <Text className={heading}>Deskripsi</Text>
          <Text className={body}>{preview.description}</Text>
          {!!preview.requirements.length && <Text className={heading}>Kualifikasi</Text>}
          {preview.requirements.map(item => <Text key={'r-' + item} className={body}>• {item}</Text>)}
          {!!preview.benefits.length && <Text className={heading}>Fasilitas</Text>}
          {preview.benefits.map(item => <Text key={'b-' + item} className={body}>• {item}</Text>)}
        </Card>
        <Text className={body}>Hanya lowongan aktif yang tampil di pencarian hingga batas lamaran.</Text>
        <Button title={previous ? 'Simpan perubahan' : 'Terbitkan lowongan'} onPress={publish} />
        <Button title="Kembali ke formulir" variant="outline" onPress={() => setPreview(undefined)} />
      </ScrollView>
    );
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
      className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="gap-4 px-5 pb-12 pt-6">
      {previous ? <ScreenHeading title="Edit lowongan" /> : (
        <View className="flex-row flex-wrap items-center justify-between gap-2">
          <Text className="text-2xl font-black text-slate-900 dark:text-white">Buat lowongan</Text>
          <Button title="Kelola" variant="outline" onPress={() => router.push('/(employer)/jobs')} />
        </View>
      )}
      {!previous && (
        <View className="gap-2">
          <Text className={body}>{draft ? 'Draf tersimpan di akun ini. Simpan lagi setelah mengedit.' : 'Simpan draf untuk melanjutkan nanti di perangkat ini.'}</Text>
          <View className="flex-row flex-wrap gap-2">
            <Button title="Simpan draf" variant="outline" onPress={() => {
              if (!saveDraft(form)) return Alert.alert('Draf gagal disimpan');
              setForm(form);
              setCustomName(true);
              Alert.alert('Draf tersimpan');
            }} />
            {!!draft && <Button title="Hapus draf" variant="outline" onPress={() => Alert.alert('Hapus draf?', 'Formulir akan dikosongkan.', [
              { text: 'Batal', style: 'cancel' },
              { text: 'Hapus', style: 'destructive', onPress: () => { saveDraft(undefined); setCustomName(false); setForm(jobDraft(companyName)); } },
            ])} />}
          </View>
        </View>
      )}
      <Card className="gap-3">
        <Text className={heading}>Posisi dan perusahaan</Text>
        <Input label="Judul lowongan" value={form.title} onChangeText={title => update({ title })} placeholder="Desainer grafis" />
        <Input label="Perusahaan" value={form.company} onChangeText={company => update({ company })} />
        <Input label="Lokasi" value={form.location} onChangeText={location => update({ location })} placeholder="Bandung" />
        <Input label="Batas lamaran" value={form.deadline} onChangeText={deadline => update({ deadline })} placeholder="YYYY-MM-DD" />
      </Card>
      <Card>
        <Input label="Gaji (Rp)" value={form.salary} onChangeText={salary => update({ salary })} keyboardType="number-pad" placeholder="5000000" />
        <FilterChoices title="Gaji per" options={payUnits} labels={salaryUnits} single value={[form.salaryType]}
          onChange={([salaryType]) => salaryType && update({ salaryType })} />
        <FilterChoices title="Kategori" options={jobCategories} single value={[form.category]}
          onChange={([category]) => category && update({ category })} />
        <FilterChoices<Job['jobType']> title="Jenis pekerjaan" options={jobTypes} labels={JOB_TYPE_LABELS} single value={[form.jobType]}
          onChange={([jobType]) => jobType && update({ jobType })} />
        <FilterChoices title="Sistem kerja" options={WORK_MODES} single value={[form.workMode]}
          onChange={([workMode]) => workMode && update({ workMode })} />
        <FilterChoices title="Pendidikan minimum" options={EDUCATION_LEVELS} single value={[form.minimumEducation]}
          onChange={([minimumEducation]) => minimumEducation && update({ minimumEducation })} />
        <FilterChoices title="Pengalaman" options={EXPERIENCE_LEVELS} single value={[form.experience]}
          onChange={([experience]) => experience && update({ experience })} />
      </Card>
      <Card className="gap-3">
        <Input label="Deskripsi" multiline value={form.description} onChangeText={description => update({ description })} placeholder="Tugas dan tanggung jawab" />
        <Input label="Kualifikasi (opsional)" multiline value={form.requirements} onChangeText={requirements => update({ requirements })} placeholder="Satu syarat per baris" />
        <Input label="Fasilitas (opsional)" multiline value={form.benefits} onChangeText={benefits => update({ benefits })} placeholder="Satu fasilitas per baris" />
      </Card>
      <Button title="Pratinjau lowongan" onPress={review} />
      {previous && <Button title="Batal edit" variant="outline" onPress={() => {
        router.setParams({ editId: '' });
        router.replace('/(employer)/jobs');
      }} />}
    </ScrollView>
  );
}
