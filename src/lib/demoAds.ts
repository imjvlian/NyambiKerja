import { Platform, TurboModuleRegistry } from 'react-native';

// Never import the native SDK in Expo Go or an older preview APK.
export const demoAdsAvailable = Platform.OS === 'android' &&
  (process.env.EXPO_PUBLIC_APP_ENV ?? 'development') === 'development' &&
  !!TurboModuleRegistry.get('RNGoogleMobileAdsRewardedModule');

let presenting = false;

export async function inspectAds(tool: 'inspector' | 'unit', unit: string | undefined, isAdmin: () => boolean) {
  if (!demoAdsAvailable || presenting || !isAdmin() || (tool === 'unit' && !unit)) return false;
  presenting = true;
  try {
    const { default: mobileAds, AdsConsent } = await import('react-native-google-mobile-ads');
    const consent = await AdsConsent.gatherConsent();
    if (!consent.canRequestAds || !isAdmin()) return false;
    const sdk = mobileAds();
    await sdk.initialize();
    if (!isAdmin()) return false;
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
    await mobileAds().initialize();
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
