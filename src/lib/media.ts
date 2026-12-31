import { File } from 'expo-file-system';
import { fetch } from 'expo/fetch';
import { getSupabase } from './supabase';
import { resumeError } from '@/utils/resume';
import { imageUploadError, readUpload, unusedPortfolioPdf } from '@/utils/mediaUpload';
import { cloudImageId, documentPath, serializePatch, type ProfilePatch } from '@/utils/profileData';
import { resumeFile } from '@/utils/resumeFile';
import type { Resume } from '@/types';

type Purpose = 'logo' | 'avatar' | 'portfolio' | 'proof';

export async function clientFor(owner: string) {
  const client = getSupabase();
  const { data, error } = await client.auth.getSession();
  if (error || !owner || data.session?.user.id !== owner) throw Error('Session changed');
  return client;
}

export async function patchProfile(owner: string, fields: ProfilePatch) {
  const client = await clientFor(owner);
  const { error } = await client.rpc('save_profile_fields', { patch: serializePatch(fields) });
  if (error) throw error;
}

export async function uploadImage(owner: string, uri: string, purpose: Purpose) {
  const body = await readUpload(new File(uri));
  const client = await clientFor(owner);
  const { data, error } = await client.functions.invoke('nyambi-images', {
    headers: { 'x-purpose': purpose }, body,
  });
  if (error) throw imageUploadError(error.context?.status);
  if (!data?.id || (purpose !== 'proof' && !data.url)) throw imageUploadError(502);
  return data as { id: string; url: string | null };
}

export async function discardImage(owner: string, purpose: Purpose, id?: string) {
  if (!id) return;
  const client = await clientFor(owner);
  const { error } = await client.functions.invoke('nyambi-images', {
    headers: { 'x-purpose': purpose, 'x-action': 'discard', 'x-image-id': id },
  });
  if (error) throw error;
}

export async function saveFields(owner: string, patch: ProfilePatch, oldPhoto?: string, purpose: 'avatar' | 'logo' = 'avatar') {
  const changed = 'photo' in patch && patch.photo !== oldPhoto;
  const image = changed && patch.photo ? await uploadImage(owner, patch.photo, purpose) : null;
  const next = image ? { ...patch, photo: image.url! } : patch;
  try {
    await patchProfile(owner, next);
  } catch (error) {
    if (image) await discardImage(owner, purpose, image.id).catch(() => undefined);
    throw error;
  }
  if (changed) await discardImage(owner, purpose, cloudImageId(oldPhoto)).catch(() => undefined);
  return next;
}

export async function uploadPdf(owner: string, kind: 'cv' | 'portfolio', file: File, item: Resume) {
  const body = await readUpload(file, item);
  const client = await clientFor(owner);
  const { error } = await client.storage.from('documents').upload(documentPath(owner, kind, item.savedAt), body, { contentType: 'application/pdf' });
  if (error) throw error;
}

export async function deletePdf(owner: string, kind: 'cv' | 'portfolio', timestamp: number) {
  const client = await clientFor(owner);
  const { error } = await client.storage.from('documents').remove([documentPath(owner, kind, timestamp)]);
  if (error) throw error;
}

export async function discardPortfolioPdf(owner: string, timestamp: number) {
  // A lost RPC response can hide a successful save. Keep the PDF if in doubt.
  const client = await clientFor(owner);
  const { data, error } = await client.from('profiles').select('details').eq('id', owner).single();
  if (!error && unusedPortfolioPdf(data?.details, timestamp)) await deletePdf(owner, 'portfolio', timestamp);
}

export async function signedPdf(owner: string, kind: 'cv' | 'portfolio', timestamp: number) {
  const client = await clientFor(owner);
  const { data, error } = await client.storage.from('documents').createSignedUrl(documentPath(owner, kind, timestamp), 60);
  if (error || !data) throw Error('PDF unavailable');
  return data.signedUrl;
}

export async function ensureResume(owner: string | undefined, resume: Resume) {
  const file = resumeFile(resume, owner);
  if (!owner || (file.exists && file.size === resume.size)) return file;
  const response = await fetch(await signedPdf(owner, 'cv', resume.savedAt));
  if (!response.ok) throw Error('Cannot download');
  const bytes = await response.bytes();
  if (bytes.length !== resume.size || resumeError(resume.name, bytes.length, bytes.slice(0, 5))) throw Error('Invalid PDF');
  await clientFor(owner);
  await file.write(bytes);
  return file;
}
