// Public project identifier, also used to preserve the existing dev cache.
const { developmentRef } = require('./src/utils/environment.js');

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
  return {
    ...config,
    name: config.name + ' Dev',
    scheme: config.scheme + '-dev',
    android: { ...config.android, package: config.android.package + '.dev' },
    ios: { ...config.ios, bundleIdentifier: config.ios.bundleIdentifier + '.dev' },
  };
};
