# CLAUDE.md - Tide Focus

Tide Focus is an Expo/React Native app modeled after the Happy/Paws engineering
stack: Expo Router, TypeScript, Android APK sideload release, GitHub Release,
and self-hosted Expo OTA through Alibaba OSS + FC.

## Commands

- `pnpm install` - install dependencies.
- `pnpm typecheck` - run TypeScript checks.
- `pnpm start` - start Expo dev server.
- `pnpm prebuild` - regenerate native `android/` and `ios/`.
- `pnpm android:production` - install production release variant on Android.
- `pnpm ota:selfhost` - export and publish Android OTA to production channel.
- `pnpm ota:selfhost:preview` - export and publish Android OTA to preview channel.

## Release

Android APK build:

```bash
pnpm prebuild
cd android
APP_ENV=production ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

APK path:

```text
android/app/build/outputs/apk/release/app-release.apk
```

Release tags use `android-v<app-version>`.

## OTA

The app reuses the already verified Happy self-hosted OTA FC endpoint to avoid
creating extra cloud resources. Tide Focus is isolated by runtime version:

```text
runtimeVersion = tide-focus-1
```

Manifests and bundles are stored under separate OSS prefixes:

```text
manifests/android/tide-focus-1/<channel>/latest.json
updates/android/tide-focus-1/<stamp>/
```

Do not create additional Alibaba Cloud resources unless the existing shared OTA
endpoint becomes unsuitable.

## Development Rules

- Keep user-visible app text in Chinese for the first release.
- Use local persistence first; avoid server state unless explicitly required.
- External costs must remain near zero: OSS object storage and FC invocation
reuse are acceptable; paid databases, queues, or third-party subscriptions are
not.
- Do not commit APKs or native build outputs.
- Do not start Expo dev servers or emulators unless explicitly requested.

