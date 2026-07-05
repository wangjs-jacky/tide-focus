const { execFileSync } = require('child_process');

const args = process.argv.slice(2);
const channelIndex = args.indexOf('--channel');
const channel = channelIndex >= 0 ? args[channelIndex + 1] : 'production';
const BUCKET = 'happy-app-ota-jacky';
const REGION = 'oss-cn-hangzhou';
const RUNTIME_VERSION = 'tide-focus-1';
const PLATFORM = 'android';
const ALIYUN_BIN = process.env.ALIYUN_BIN || 'aliyun';
const ENDPOINT = process.env.OSS_UPLOAD_ENDPOINT || `https://${REGION}.aliyuncs.com`;
const STYLE = process.env.OSS_ADDRESSING_STYLE || 'virtual';

function run(a) {
  return execFileSync(ALIYUN_BIN, a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
}

const prefix = `manifests/${PLATFORM}/${RUNTIME_VERSION}/${channel}/`;
const out = run(['ossutil', 'ls', `oss://${BUCKET}/${prefix}`, '--endpoint', ENDPOINT, '--addressing-style', STYLE]);
const versions = out
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => /\d+\.json$/.test(line))
  .map((line) => line.split(/\s+/).pop())
  .filter(Boolean);

if (versions.length === 0) {
  console.error(`No OTA versions found for ${channel}`);
  process.exit(1);
}

console.log(`Versions for ${channel}:`);
versions.forEach((v, i) => console.log(`${i + 1}. ${v}`));
console.log('\nRollback is intentionally manual. Copy the selected object to latest.json, for example:');
console.log(`aliyun ossutil cp oss://${BUCKET}/${versions[versions.length - 1]} oss://${BUCKET}/${prefix}latest.json --force --endpoint ${ENDPOINT} --addressing-style ${STYLE}`);

