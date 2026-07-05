// Publish an Expo Updates bundle to the shared Happy self-hosted OTA OSS bucket.
// Tide Focus is isolated by runtimeVersion = tide-focus-1, so it never collides
// with Paws manifests or bundles.

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--channel') out.channel = argv[++i];
    else if (a === '--platform') out.platform = argv[++i];
    else if (a === '--display-title') out.displayTitle = argv[++i];
    else if (a === '--display-message') out.displayMessage = argv[++i];
    else if (a.startsWith('--channel=')) out.channel = a.slice('--channel='.length);
    else if (a.startsWith('--platform=')) out.platform = a.slice('--platform='.length);
    else if (a.startsWith('--display-title=')) out.displayTitle = a.slice('--display-title='.length);
    else if (a.startsWith('--display-message=')) out.displayMessage = a.slice('--display-message='.length);
  }
  return out;
}

const ARGS = parseArgs(process.argv.slice(2));
const BUCKET = 'happy-app-ota-jacky';
const REGION = 'oss-cn-hangzhou';
const RUNTIME_VERSION = 'tide-focus-1';
const PLATFORM = ARGS.platform || 'android';
const CHANNEL = ARGS.channel || 'production';
const DIST_DIR = path.join(__dirname, '..', 'dist');
const ALIYUN_BIN = process.env.ALIYUN_BIN || 'aliyun';
const OSS_UPLOAD_ENDPOINT = process.env.OSS_UPLOAD_ENDPOINT || `https://${REGION}.aliyuncs.com`;
const OSS_ADDRESSING_STYLE = process.env.OSS_ADDRESSING_STYLE || 'virtual';
const OSS_PUBLIC_BASE = `https://${BUCKET}.${REGION}.aliyuncs.com`;

function sha256Base64URL(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('base64')
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function md5Hex(buffer) {
  return crypto.createHash('md5').update(buffer).digest('hex');
}

function mimeOf(ext) {
  const map = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    gif: 'image/gif',
    webp: 'image/webp',
    svg: 'image/svg+xml',
    ttf: 'font/ttf',
    otf: 'font/otf',
    woff: 'font/woff',
    woff2: 'font/woff2',
    json: 'application/json',
    mp4: 'video/mp4',
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
  };
  return map[(ext || '').toLowerCase()] || 'application/octet-stream';
}

function toUUID(hashHex) {
  const h = hashHex.slice(0, 32);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

function gitInfo() {
  const run = (args) => {
    try {
      return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    } catch {
      return '';
    }
  };
  return {
    sha: run(['rev-parse', '--short', 'HEAD']),
    branch: run(['rev-parse', '--abbrev-ref', 'HEAD']),
    subject: run(['log', '-1', '--pretty=%s']),
    dirty: run(['status', '--porcelain']).length > 0,
  };
}

function clean(value, maxLength) {
  if (!value) return '';
  return String(value).replace(/\r\n/g, '\n').trim().slice(0, maxLength);
}

function displayInfo(git) {
  const title = clean(ARGS.displayTitle || process.env.OTA_DISPLAY_TITLE, 160);
  const message = clean(ARGS.displayMessage || process.env.OTA_DISPLAY_MESSAGE, 2000);
  if (CHANNEL === 'preview' && git.dirty && !title) {
    console.error('Preview OTA with dirty worktree requires OTA_DISPLAY_TITLE.');
    process.exit(1);
  }
  const out = {};
  if (title) out.title = title;
  if (message) out.message = message;
  return out;
}

function ossUpload(localPath, ossKey, contentType) {
  execFileSync(
    ALIYUN_BIN,
    [
      'ossutil',
      'cp',
      localPath,
      `oss://${BUCKET}/${ossKey}`,
      '--force',
      '--content-type',
      contentType,
      '--endpoint',
      OSS_UPLOAD_ENDPOINT,
      '--addressing-style',
      OSS_ADDRESSING_STYLE,
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );
  console.log('  uploaded:', ossKey);
}

function ossUploadDir(localDir, ossPrefix) {
  execFileSync(
    ALIYUN_BIN,
    [
      'ossutil',
      'cp',
      localDir.replace(/\/?$/, '/'),
      `oss://${BUCKET}/${ossPrefix}`,
      '-r',
      '--force',
      '--endpoint',
      OSS_UPLOAD_ENDPOINT,
      '--addressing-style',
      OSS_ADDRESSING_STYLE,
    ],
    { stdio: ['ignore', 'inherit', 'inherit'] },
  );
}

async function main() {
  try {
    execFileSync(ALIYUN_BIN, ['ossutil', 'version'], { stdio: 'ignore' });
  } catch {
    console.error('No usable aliyun CLI found. Run `aliyun configure` first.');
    process.exit(1);
  }

  const metaPath = path.join(DIST_DIR, 'metadata.json');
  if (!fs.existsSync(metaPath)) {
    console.error(`Missing ${metaPath}. Run expo export first.`);
    process.exit(1);
  }

  const metadata = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  const fileMeta = metadata.fileMetadata[PLATFORM];
  if (!fileMeta) {
    console.error(`metadata.json does not contain platform ${PLATFORM}`);
    process.exit(1);
  }

  const git = gitInfo();
  const display = displayInfo(git);
  const stamp = String(Date.now());
  const baseKey = `updates/${PLATFORM}/${RUNTIME_VERSION}/${stamp}`;
  console.log('release dir:', baseKey);
  console.log('endpoint:', OSS_UPLOAD_ENDPOINT, 'addressing:', OSS_ADDRESSING_STYLE);

  const bundleRelPath = fileMeta.bundle;
  const bundlePath = path.join(DIST_DIR, bundleRelPath);
  const bundleBuf = fs.readFileSync(bundlePath);
  const bundleKey = `${baseKey}/bundle.js`;
  ossUpload(bundlePath, bundleKey, 'application/javascript');

  const launchAsset = {
    hash: sha256Base64URL(bundleBuf),
    key: md5Hex(bundleBuf),
    contentType: 'application/javascript',
    url: `${OSS_PUBLIC_BASE}/${bundleKey}`,
  };

  const assetList = fileMeta.assets || [];
  if (assetList.length > 0) {
    ossUploadDir(path.join(DIST_DIR, 'assets'), `${baseKey}/assets/`);
  }

  const assets = assetList.map((a) => {
    const assetBuf = fs.readFileSync(path.join(DIST_DIR, a.path));
    return {
      hash: sha256Base64URL(assetBuf),
      key: md5Hex(assetBuf),
      contentType: mimeOf(a.ext),
      fileExtension: `.${a.ext}`,
      url: `${OSS_PUBLIC_BASE}/${baseKey}/${a.path}`,
    };
  });

  const manifest = {
    id: toUUID(crypto.createHash('sha256').update(bundleBuf.toString('hex') + stamp).digest('hex')),
    createdAt: new Date(Number(stamp)).toISOString(),
    runtimeVersion: RUNTIME_VERSION,
    launchAsset,
    assets,
    metadata: {},
    extra: { git, display, app: 'tide-focus' },
  };

  const tmpManifest = path.join(os.tmpdir(), `tide-focus-ota-manifest-${stamp}.json`);
  fs.writeFileSync(tmpManifest, JSON.stringify(manifest, null, 2));
  const channelPrefix = `manifests/${PLATFORM}/${RUNTIME_VERSION}/${CHANNEL}`;
  const manifestKey = `${channelPrefix}/latest.json`;
  ossUpload(tmpManifest, manifestKey, 'application/json');
  ossUpload(tmpManifest, `${channelPrefix}/${stamp}.json`, 'application/json');
  fs.unlinkSync(tmpManifest);

  const meta = { stamp, createdAt: manifest.createdAt, id: manifest.id, channel: CHANNEL, git, display };
  const tmpMeta = path.join(os.tmpdir(), `tide-focus-ota-meta-${stamp}.json`);
  fs.writeFileSync(tmpMeta, JSON.stringify(meta, null, 2));
  ossUpload(tmpMeta, `meta/${PLATFORM}/${RUNTIME_VERSION}/${CHANNEL}/${stamp}.json`, 'application/json');
  fs.unlinkSync(tmpMeta);

  const manifestUrl = `${OSS_PUBLIC_BASE}/${manifestKey}`;
  console.log('\nOK published');
  console.log('channel:', CHANNEL);
  console.log('platform:', PLATFORM);
  console.log('runtimeVersion:', RUNTIME_VERSION);
  console.log('manifest:', manifestUrl);
  console.log('updateId:', manifest.id);
  if (git.sha) console.log('commit:', `${git.sha}${git.dirty ? '*' : ''} ${git.subject}`);

  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, [
      `ota_id=${manifest.id}`,
      `ota_channel=${CHANNEL}`,
      `ota_platform=${PLATFORM}`,
      `ota_runtime=${RUNTIME_VERSION}`,
      `ota_manifest_url=${manifestUrl}`,
      `ota_commit=${git.sha || ''}`,
    ].join('\n') + '\n');
  }
}

main().catch((err) => {
  console.error('publish failed:', err && (err.stderr ? err.stderr.toString() : err.message) || err);
  process.exit(1);
});

