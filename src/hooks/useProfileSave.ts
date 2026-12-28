import { useRef, useState } from 'react';
import { Alert } from 'react-native';
import { saveFields } from '@/lib/media';
import { useAppStore } from '@/store/useAppStore';
import { skillProfile } from '@/utils/skills';
import type { ProfilePatch } from '@/utils/profileData';

export function useProfileSave() {
  const [saving, setSaving] = useState(false);
  const locked = useRef(false);
  const user = useAppStore(s => s.user);

  async function commit(fields: ProfilePatch & { email?: string }) {
    if (locked.current || !user || useAppStore.getState().user !== user) return false;
    locked.current = true;
    setSaving(true);
    try {
      const result = user.authId
        ? await saveFields(user.authId, fields, user.photo, user.role === 'employer' ? 'logo' : 'avatar')
        : fields;
      const state = useAppStore.getState();
      if (!state.user || state.user.authId !== user.authId) return false;
      const { location, skillRatings, company, portfolios, ...profile } = result;
      const skills = skillRatings && skillProfile(skillRatings);
      useAppStore.setState({
        user: { ...state.user, ...profile, email: user.authId ? user.email : fields.email ?? user.email,
          ...(skills && { skillRatings: skills.skillRatings }) },
        ...(skills && { skills: skills.skills }),
        ...(location && { location }),
        ...(portfolios && { portfolios }),
        ...(company && { catalog: { ...state.catalog, companies: {
          ...state.catalog.companies, [state.walletOwner]: company,
        } } }),
      });
      return true;
    } catch {
      Alert.alert('Perubahan belum tersimpan', fields.photo && fields.photo !== user.photo
        ? 'Periksa koneksi. Gunakan gambar JPG, PNG atau WebP maksimal 5 MB.'
        : 'Periksa koneksi dan coba lagi.');
      return false;
    } finally {
      locked.current = false;
      setSaving(false);
    }
  }
  return { commit, saving };
}
