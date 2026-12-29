const developmentRef = 'tlhjtzqcldfzidamogbd';

/** @param {string} name */
function localKey(name, env = process.env.EXPO_PUBLIC_APP_ENV ?? 'development',
  url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '') {
  const ref = /^https:\/\/([a-z0-9]{20})\.supabase\.co\/?$/.exec(url.trim())?.[1];
  if (env === 'development' && ref === developmentRef) return name;
  return env + '-' + (ref ?? 'offline') + '-' + name;
}

module.exports = { developmentRef, localKey };
