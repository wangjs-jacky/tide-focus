const { withAppBuildGradle } = require('@expo/config-plugins');

const SIGNING_VARS = `def tideReleaseStoreFile = findProperty("TIDE_RELEASE_STORE_FILE") ?: System.getenv("TIDE_RELEASE_STORE_FILE")
def tideReleaseStorePassword = findProperty("TIDE_RELEASE_STORE_PASSWORD") ?: System.getenv("TIDE_RELEASE_STORE_PASSWORD")
def tideReleaseKeyAlias = findProperty("TIDE_RELEASE_KEY_ALIAS") ?: System.getenv("TIDE_RELEASE_KEY_ALIAS")
def tideReleaseKeyPassword = findProperty("TIDE_RELEASE_KEY_PASSWORD") ?: System.getenv("TIDE_RELEASE_KEY_PASSWORD")
def hasTideReleaseSigning = tideReleaseStoreFile && tideReleaseStorePassword && tideReleaseKeyAlias && tideReleaseKeyPassword
`;

const RELEASE_SIGNING_CONFIG = `        release {
            if (hasTideReleaseSigning) {
                storeFile file(tideReleaseStoreFile)
                storePassword tideReleaseStorePassword
                keyAlias tideReleaseKeyAlias
                keyPassword tideReleaseKeyPassword
            }
        }
`;

module.exports = function withAndroidReleaseSigning(config) {
  return withAppBuildGradle(config, (config) => {
    if (config.modResults.language !== 'groovy') {
      return config;
    }

    let contents = config.modResults.contents;

    if (!contents.includes('def tideReleaseStoreFile')) {
      contents = contents.replace(/\nandroid \{/, `\n${SIGNING_VARS}\nandroid {`);
    }

    if (!contents.includes('release {\n            if (hasTideReleaseSigning)')) {
      contents = contents.replace(
        /(signingConfigs\s*\{\n\s*debug\s*\{[\s\S]*?\n\s*}\n)(\s*})/,
        `$1${RELEASE_SIGNING_CONFIG}$2`,
      );
    }

    contents = contents.replace(
      /signingConfig signingConfigs\.debug(\n\s*def enableShrinkResources)/,
      'signingConfig hasTideReleaseSigning ? signingConfigs.release : signingConfigs.debug$1',
    );

    config.modResults.contents = contents;
    return config;
  });
};
