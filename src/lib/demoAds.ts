import { Platform, TurboModuleRegistry } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Never import the native SDK in Expo Go or an older preview APK.
export const demoAdsAvailable = Platform.OS === 'android' &&
  (process.env.EXPO_PUBLIC_APP_ENV ?? 'development') === 'development' &&
  !!TurboModuleRegistry.get('RNGoogleMobileAdsRewardedModule');

let presenting = false;
const deviceKey = 'nyambi-admob-preview-device-v1';

export async function setTestDevice(value: string, isAdmin: () => boolean) {
  const id = value.trim().toUpperCase();
  if (!demoAdsAvailable || presenting || !isAdmin() || !/^[A-F0-9]{32}$/.test(id)) return false;
  const { default: mobileAds } = await import('react-native-google-mobile-ads');
  if (!isAdmin()) return false;
  await mobileAds().setRequestConfiguration({ testDeviceIdentifiers: [id] });
  if (!isAdmin()) return false;
  await AsyncStorage.setItem(deviceKey, id);
  return true;
}

async function prepare(sdk: ReturnType<typeof import('react-native-google-mobile-ads').default>) {
  const id = await AsyncStorage.getItem(deviceKey);
  if (id && /^[A-F0-9]{32}$/.test(id)) {
    await sdk.setRequestConfiguration({ testDeviceIdentifiers: [id] });
  }
  await sdk.initialize();
}

export async function inspectAds(tool: 'inspector' | 'unit' | 'load', unit: string | undefined, isAdmin: () => boolean) {
  if (!demoAdsAvailable || presenting || !isAdmin() || (tool === 'unit' && !unit)) return false;
  presenting = true;
  try {
    const { default: mobileAds, AdsConsent, AdEventType, RewardedAd, RewardedAdEventType, TestIds } = await import('react-native-google-mobile-ads');
    const consent = await AdsConsent.gatherConsent();
    if (!consent.canRequestAds || !isAdmin()) return false;
    const sdk = mobileAds();
    await prepare(sdk);
    if (!isAdmin()) return false;
    if (tool === 'load') {
      const ad = RewardedAd.createForAdRequest(TestIds.REWARDED, { requestNonPersonalizedAdsOnly: true });
      return await new Promise<boolean>((resolve, reject) => {
        const timer = setTimeout(() => finish(false), 25000);
        const loaded = ad.addAdEventListener(RewardedAdEventType.LOADED, () => finish(true));
        const failed = ad.addAdEventListener(AdEventType.ERROR, () => finish(false));
        function finish(ok: boolean) {
          clearTimeout(timer);
          loaded();
          failed();
          if (ok) resolve(true);
          else reject(Error('Test ad unavailable'));
        }
        ad.load();
      });
    }
    if (tool === 'unit' && unit) sdk.openDebugMenu(unit);
    else await sdk.openAdInspector();
    return true;
  } finally {
    presenting = false;
  }
}

export async function showDemoAd(current: () => boolean) {
  if (!demoAdsAvailable || presenting || !current()) return false;
  presenting = true;
  try {
    const { default: mobileAds, AdsConsent, AdEventType, RewardedAd, RewardedAdEventType, TestIds } =
      await import('react-native-google-mobile-ads');
    const consent = await AdsConsent.gatherConsent();
    if (!consent.canRequestAds || !current()) throw Error('Ads unavailable');
    await prepare(mobileAds());
    const ad = RewardedAd.createForAdRequest(TestIds.REWARDED, { requestNonPersonalizedAdsOnly: true });
    return await new Promise<boolean>((resolve, reject) => {
      let earned = false;
      const timer = setTimeout(() => finish(true), 25000);
      const remove = [
        ad.addAdEventListener(RewardedAdEventType.LOADED, () => {
          clearTimeout(timer);
          if (!current()) return finish(false);
          void ad.show().catch(() => finish(true));
        }),
        ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { earned = true; }),
        ad.addAdEventListener(AdEventType.CLOSED, () => finish(false)),
        ad.addAdEventListener(AdEventType.ERROR, () => finish(true)),
      ];
      function finish(failed: boolean) {
        clearTimeout(timer);
        remove.forEach(off => off());
        if (failed && !earned) reject(Error('Ad unavailable'));
        else resolve(earned);
      }
      ad.load();
    });
  } finally {
    presenting = false;
  }
}
