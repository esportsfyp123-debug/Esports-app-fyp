module.exports = ({ config }) => {
  const callback = process.env.EXPO_PUBLIC_AUTH_SCHEME;
  const scheme = callback && callback !== config.scheme ? [config.scheme, callback] : config.scheme;
  return {
    ...config, scheme,
    android: { ...config.android, ...(process.env.ANDROID_GOOGLE_SERVICES_FILE ? { googleServicesFile: process.env.ANDROID_GOOGLE_SERVICES_FILE } : {}) },
    ios: { ...config.ios, ...(process.env.IOS_GOOGLE_SERVICES_FILE ? { googleServicesFile: process.env.IOS_GOOGLE_SERVICES_FILE } : {}) },
  };
};
