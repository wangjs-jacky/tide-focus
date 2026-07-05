const { execFileSync } = require('node:child_process');

const variant = process.env.APP_ENV || 'development';

const name = {
  development: '潮汐专注 (dev)',
  preview: '潮汐专注 (preview)',
  production: '潮汐专注',
}[variant];

const bundleId = {
  development: 'build.tidefocus.dev',
  preview: 'build.tidefocus.preview',
  production: 'build.tidefocus',
}[variant];

const otaChannel = {
  development: 'preview',
  preview: 'preview',
  production: 'production',
}[variant];

function git(args) {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim() || undefined;
  } catch {
    return undefined;
  }
}

const commitSha = process.env.GITHUB_SHA || git(['rev-parse', 'HEAD']);
const commitTimestamp = commitSha
  ? git(['show', '-s', '--format=%cI', commitSha])
  : git(['show', '-s', '--format=%cI', 'HEAD']);

export default {
  expo: {
    name,
    slug: 'tide-focus',
    version: '1.0.0',
    runtimeVersion: 'tide-focus-1',
    orientation: 'portrait',
    icon: './sources/assets/images/icon.png',
    scheme: 'tidefocus',
    userInterfaceStyle: 'automatic',
    ios: {
      supportsTablet: true,
      bundleIdentifier: bundleId,
      config: {
        usesNonExemptEncryption: false,
      },
      infoPlist: {
        UIBackgroundModes: ['audio'],
      },
    },
    android: {
      package: bundleId,
      adaptiveIcon: {
        foregroundImage: './sources/assets/images/icon-adaptive.png',
        backgroundColor: '#102A43',
      },
      permissions: [
        'android.permission.POST_NOTIFICATIONS',
        'android.permission.FOREGROUND_SERVICE',
        'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK',
      ],
      blockedPermissions: [
        'android.permission.RECORD_AUDIO',
        'android.permission.SYSTEM_ALERT_WINDOW',
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
      ],
    },
    web: {
      bundler: 'metro',
      output: 'single',
      favicon: './sources/assets/images/favicon.png',
    },
    plugins: [
      [
        'expo-router',
        {
          root: './sources/app',
        },
      ],
      'expo-updates',
      'expo-asset',
      'expo-font',
      'expo-notifications',
      './plugins/withAndroidReleaseSigning',
      [
        'expo-audio',
        {
          enableBackgroundPlayback: true,
        },
      ],
      [
        'expo-splash-screen',
        {
          ios: {
            backgroundColor: '#F5FBFF',
            dark: {
              backgroundColor: '#09111F',
            },
          },
          android: {
            image: './sources/assets/images/splash.png',
            backgroundColor: '#F5FBFF',
            dark: {
              image: './sources/assets/images/splash-dark.png',
              backgroundColor: '#09111F',
            },
          },
        },
      ],
    ],
    updates: {
      url: 'https://happy-oa-server-vqzpvgrhgx.cn-hangzhou.fcapp.run',
      requestHeaders: {
        'expo-channel-name': otaChannel,
      },
    },
    experiments: {
      typedRoutes: true,
    },
    extra: {
      router: {
        root: './sources/app',
      },
      eas: {
        projectId: '3c19d7db-1197-4b31-8990-99a21402f824',
      },
      app: {
        otaChannel,
        repositoryUrl: 'https://github.com/wangjs-jacky/tide-focus',
        buildCommitSha: commitSha,
        buildCommitTimestamp: commitTimestamp,
      },
    },
    owner: 'bulkacorp',
  },
};
