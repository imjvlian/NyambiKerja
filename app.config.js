// Public project identifier, also used to preserve the existing dev cache.
const { developmentRef } = require('./src/utils/environment.js');

// The preview package is a separate AdMob app. Never reuse its IDs for production.
function previewAds(config) {
  const appId = process.env.ADMOB_ANDROID_APP_ID?.trim();
  const rewarded = process.env.ADMOB_ANDROID_REWARDED_ID?.trim();
  if (!appId && !rewarded) return {};
  const app = /^ca-app-pub-(\d{16})~\d{10}$/.exec(appId ?? '');
  const unit = /^ca-app-pub-(\d{16})\/\d{10}$/.exec(rewarded ?? '');
  if (!app || !unit || app[1] !== unit[1] || app[1] === '3940256099942544') {
    throw new Error('Periksa App ID Android (~) dan ID unit Rewarded (/) AdMob dari penerbit yang sama.');
  }
  const name = 'react-native-google-mobile-ads';
  const plugins = config.plugins.map(plugin => Array.isArray(plugin) && plugin[0] === name
    ? [name, { ...plugin[1], androidAppId: appId }] : plugin);
  return { plugins, extra: { ...config.extra, admobPreview: { rewarded } } };
}

module.exports = ({ config }) => {
  const env = process.env.EXPO_PUBLIC_APP_ENV ?? 'development';
  const profile = process.env.EAS_BUILD_PROFILE;
  const production = env === 'production';
  if (!['development', 'production'].includes(env) ||
      (profile && (profile === 'production') !== production)) {
    throw new Error('Periksa EXPO_PUBLIC_APP_ENV dan profil build.');
  }
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim().replace(/\/$/, '');
  const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const ref = process.env.SUPABASE_PRODUCTION_REF?.trim();
  if (production && (!ref || !/^[a-z0-9]{20}$/.test(ref) || ref === developmentRef)) {
    throw new Error('Tetapkan SUPABASE_PRODUCTION_REF terpisah dari proyek dev.');
  }
  if (production || profile || url || key) {
    if (url !== 'https://' + (production ? ref : developmentRef) + '.supabase.co' ||
        !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key ?? '')) {
      throw new Error('Periksa proyek Supabase dan publishable key untuk ' + env + '.');
    }
  }
  if (production) return config;
  const preview = { ...config, ...previewAds(config) };
  return {
    ...preview,
    // Keep the preview APK debuggable at startup after the R8 WorkDatabase crash.
    plugins: preview.plugins.map(plugin => Array.isArray(plugin) && plugin[0] === 'expo-build-properties'
      ? [plugin[0], { ...plugin[1], android: { ...plugin[1].android,
          enableMinifyInReleaseBuilds: false, enableShrinkResourcesInReleaseBuilds: false } }]
      : plugin),
    name: config.name + ' Dev',
    scheme: config.scheme + '-dev',
    android: { ...config.android, package: config.android.package + '.dev' },
    ios: { ...config.ios, bundleIdentifier: config.ios.bundleIdentifier + '.dev' },
  };
};
