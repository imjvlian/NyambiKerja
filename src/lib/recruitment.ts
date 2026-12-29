import { localKey } from '@/utils/environment';
import { File, Paths } from 'expo-file-system';
import { fetch } from 'expo/fetch';
import type { Job, Resume } from '@/types';
import type { RecruitmentAction, Submission } from '@/utils/recruitment';
import { submission, type ListingRow, type SubmissionRow } from '@/utils/recruitmentSync';
import { resumeError } from '@/utils/resume';
import { clientFor, ensureResume } from './media';

export async function loadRecruitment(account: string) {
  const client = await clientFor(account);
  async function pages<T>(table: string, sort: string) {
    const rows: T[] = [];
    for (;;) {
      const { data, error } = await client.from(table).select('*').order(sort, { ascending: false })
        .order('id').range(rows.length, rows.length + 199);
      if (error) throw error;
      rows.push(...data as T[]);
      if (data.length < 200) return rows;
    }
  }
  return Promise.all([pages<ListingRow>('jobs', 'published'), pages<SubmissionRow>('submissions', 'submitted')]);
}

export async function saveListing(account: string, input: Job, enabled?: boolean) {
  const client = await clientFor(account);
  const { data: result, error } = enabled === undefined
    ? await client.rpc('save_job', { input })
    : await client.rpc('set_job_active', { target: input.id, enabled });
  const data = Array.isArray(result) ? result[0] : result;
  if (error || !data?.id) throw Error('Listing failed');
  return data as ListingRow;
}

export async function submitRemote(account: string, target: string, message: string, resume?: Resume) {
  const client = await clientFor(account);
  let cv: string | null = null;
  if (resume) {
    const body = await (await ensureResume(account, resume)).arrayBuffer();
    if (resumeError(resume.name, body.byteLength, new Uint8Array(body, 0, 5))) throw Error('Invalid PDF');
    cv = account + '/' + target + '-' + Date.now() + '.pdf';
    await clientFor(account);
    const upload = await client.storage.from('applications').upload(cv, body, { contentType: 'application/pdf' });
    if (upload.error) throw upload.error;
  }
  await clientFor(account);
  const { data: result, error } = await client.rpc('submit_job', { target, message, cv });
  const data = Array.isArray(result) ? result[0] : result;
  if (error || !data?.id) throw Error('Submission failed');
  return submission(data);
}

export async function advanceRemote(account: string, item: Submission, action: RecruitmentAction) {
  const client = await clientFor(account);
  const { data: result, error } = await client.rpc('advance_submission', {
    target: item.id, expected: item.events?.length ?? 0, action,
  });
  const data = Array.isArray(result) ? result[0] : result;
  if (error || !data?.id) throw Error('Stage changed');
  return submission(data);
}

export async function previewApplication(account: string, item: Submission) {
  if (!item.cvPath || !item.attachment) throw Error('CV unavailable');
  const client = await clientFor(account);
  const { data, error } = await client.storage.from('applications').createSignedUrl(item.cvPath, 60);
  if (error) throw error;
  const response = await fetch(data.signedUrl);
  if (!response.ok) throw Error('Download failed');
  const bytes = await response.bytes();
  if (resumeError(item.attachment, bytes.length, bytes.slice(0, 5))) throw Error('Invalid PDF');
  await clientFor(account);
  const file = new File(Paths.cache, localKey('application-' + item.id + '-' + Date.now() + '.pdf'));
  try {
    await file.write(bytes);
    await file.preview({ title: item.attachment });
  } finally {
    if (file.exists) file.delete();
  }
}
