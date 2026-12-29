import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useSyncMonitor } from '@/store/useSyncMonitor';
import { useAppStore } from '@/store/useAppStore';
import { syncLabels } from '@/utils/refreshQueue';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Alert, Pressable, Text, View } from 'react-native';
import { openURL } from 'expo-linking';
import { supportEmail } from '@/utils/privacy';
import { useAccentColor } from '@/hooks/useAccentColor';
import { AppIcon } from './AppBrand';
import { alphaLabel, BetaFeedback } from './BetaFeedback';
import { Card } from './ui/Card';

const documents = [
  { href: '/(legal)/terms', label: 'Syarat & ketentuan', icon: 'document-text-outline' },
  { href: '/(legal)/privacy', label: 'Kebijakan privasi', icon: 'shield-checkmark-outline' },
] as const;

export function LegalLinks({ compact = false, disabled = false }: { compact?: boolean; disabled?: boolean }) {
  const accent = useAccentColor();
  return (
    <View className={compact ? 'flex-row flex-wrap justify-center gap-x-4' : 'mt-2 border-t border-slate-200 dark:border-slate-700'}>
      {documents.map(({ href, label, icon }) => (
        <Pressable key={href} accessibilityRole="link" disabled={disabled} onPress={() => router.push(href)}
          className="min-h-11 flex-row items-center gap-3 active:opacity-60 disabled:opacity-50">
          {!compact && <Ionicons name={icon} size={20} color={accent} />}
          <Text className={compact ? 'text-sm font-semibold text-lime-800 dark:text-primary' : 'flex-1 font-semibold text-slate-800 dark:text-slate-100'}>
            {label}
          </Text>
          {!compact && <Ionicons name="chevron-forward" size={16} color={accent} />}
        </Pressable>
      ))}
    </View>
  );
}

function SyncStatus() {
  const { resources, results } = useSyncMonitor();
  const [open, setOpen] = useState(false);
  const accent = useAccentColor();
  if (!resources.length) return null;
  const failed = resources.some(key => results[key]?.ok === false);
  const pending = resources.some(key => !results[key]);
  return (
    <View>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)}
        className="min-h-11 flex-row items-center gap-3 active:opacity-60">
        <Ionicons name="sync-outline" size={20} color={accent} />
        <Text className="flex-1 font-semibold text-slate-800 dark:text-slate-100">Sinkronisasi</Text>
        <Text className={failed ? 'text-amber-800 dark:text-amber-300' : 'text-slate-600 dark:text-slate-300'}>
          {failed ? 'Tertunda' : pending ? 'Memuat' : 'Berhasil'}
        </Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={accent} />
      </Pressable>
      {open && resources.map(key => {
        const result = results[key];
        return (
          <View key={key} className="flex-row flex-wrap justify-between gap-2 py-1">
            <Text className="text-slate-700 dark:text-slate-200">{syncLabels[key]}</Text>
            <Text className="text-slate-600 dark:text-slate-300">
              {!result ? 'Memuat' : !result.ok ? 'Tertunda' :
                new Date(result.at).toTimeString().slice(0, 8) + ' · ' + result.elapsed + ' ms'}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function AboutCard() {
  const admin = useAppStore(s => s.user?.role === 'admin');
  const version = Constants.expoConfig?.version;
  const preview = Constants.expoConfig?.extra?.internalBeta === true;
  return (
    <Card>
      <View className="flex-row items-center gap-3">
        <AppIcon size={36} />
        <View className="flex-1">
          <Text className="font-bold text-slate-900 dark:text-white">Tentang Nyambi Kerja</Text>
          {!!version && <Text className="text-sm text-slate-600 dark:text-slate-300">Versi {version}</Text>}
        </View>
        {preview && <Text className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-slate-950">{alphaLabel}</Text>}
      </View>
      <LegalLinks />
      <Pressable accessibilityRole="link" className="min-h-12 justify-center"
        onPress={() => void openURL('mailto:' + supportEmail).catch(() => Alert.alert('Hubungi bantuan', supportEmail))}>
        <Text className="text-xs text-slate-600 dark:text-slate-300">Layanan pelanggan</Text>
        <Text className="font-semibold text-lime-800 dark:text-primary">{supportEmail}</Text>
      </Pressable>
      {preview && <BetaFeedback version={version} />}
      {admin && <SyncStatus />}
    </Card>
  );
}
