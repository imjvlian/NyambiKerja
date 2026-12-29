import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { type usePromo } from '@/hooks/usePromo';
import { creditCost, dailyLimit, pointsPerAd } from '@/utils/promo';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

export function CvPromo({ promo, premium, choose, busy }: {
  promo: ReturnType<typeof usePromo>;
  premium: boolean;
  choose: (value: boolean) => void;
  busy: boolean;
}) {
  const { state, working, run } = promo;
  const [privacy, setPrivacy] = useState(false);
  if (!state) return null;
  const disabled = busy || working || privacy;
  const capped = state.views >= dailyLimit;
  async function privacyOptions() {
    setPrivacy(true);
    try {
      const { AdsConsent } = await import('react-native-google-mobile-ads');
      const info = await AdsConsent.requestInfoUpdate();
      if (info.privacyOptionsRequirementStatus === 'REQUIRED') await AdsConsent.showPrivacyOptionsForm();
      else Alert.alert('Tidak ada pilihan privasi tambahan.');
    } catch {
      Alert.alert('Privasi iklan belum tersedia.');
    } finally { setPrivacy(false); }
  }
  return (
    <Card className="gap-3">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text className="font-bold text-slate-900 dark:text-white">Tema CV</Text>
        <Text accessibilityLiveRegion="polite" className="font-bold text-lime-800 dark:text-primary">
          {state.points} poin · {state.credits} kredit
        </Text>
      </View>
      <View className="flex-row gap-2">
        {['Klasik · Gratis', 'Navy · 1 kredit'].map((label, index) => {
          const selected = premium === !!index;
          return <Pressable key={label} accessibilityRole="radio" accessibilityState={{ checked: selected }}
            disabled={disabled || (!!index && !state.credits)} onPress={() => choose(!!index)}
            className={'min-h-12 flex-1 items-center justify-center rounded-xl px-2 ' +
              (selected ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800')}>
            <Text className={'text-center text-sm font-bold ' + (selected ? 'text-slate-950' : 'text-slate-700 dark:text-white')}>{label}</Text>
          </Pressable>;
        })}
      </View>
      <Text className="text-sm text-slate-600 dark:text-slate-300">
        {state.views}/{dailyLimit} iklan hari ini · Kredit simulasi hanya untuk PDF di perangkat ini. Tidak bisa diuangkan.
      </Text>
      {!capped && <Button variant="outline" disabled={disabled}
        title={working ? 'Memproses…' : 'Tonton iklan uji sampai selesai · +' + pointsPerAd + ' poin'}
        onPress={() => void run('earn')} />}
      {state.points >= creditCost && <Button disabled={disabled} title={'Tukar ' + creditCost + ' poin jadi 1 kredit CV'}
        onPress={() => void run('redeem')} />}
      <Pressable disabled={disabled} accessibilityRole="button" onPress={privacyOptions} className="min-h-11 justify-center">
        <Text className="text-center text-sm font-semibold text-lime-800 dark:text-primary">Privasi iklan Google</Text>
      </Pressable>
    </Card>
  );
}
