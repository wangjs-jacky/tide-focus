// Optional standalone OTA server copy. The production app currently reuses the
// shared Happy OTA FC endpoint to avoid creating additional cloud resources.

const http = require('http');

const OSS_PUBLIC_BASE = process.env.OSS_PUBLIC_BASE || 'https://happy-app-ota-jacky.oss-cn-hangzhou.aliyuncs.com';
const BOUNDARY = 'expoupdatesboundarytidefocus20260706';
const PORT = process.env.FC_SERVER_PORT || 9000;

function buildMultipart(partName, jsonObj) {
  const body = JSON.stringify(jsonObj);
  return (
    `--${BOUNDARY}\r\n` +
    `content-type: application/json\r\n` +
    `content-disposition: form-data; name="${partName}"\r\n` +
    '\r\n' +
    `${body}\r\n` +
    `--${BOUNDARY}--\r\n`
  );
}

function parseTargetStamp(extraParamsHeader) {
  if (!extraParamsHeader) return null;
  const m = /ota-target-stamp\s*=\s*"?(\d+)"?/.exec(extraParamsHeader);
  return m ? m[1] : null;
}

const updatesHeaders = {
  'content-type': `multipart/mixed; boundary=${BOUNDARY}`,
  'expo-protocol-version': '1',
  'expo-sfv-version': '0',
  'cache-control': 'private, max-age=0',
};

const server = http.createServer(async (req, res) => {
  try {
    const h = req.headers;
    const runtimeVersion = h['expo-runtime-version'] || '';
    if (!runtimeVersion) {
      res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('tide-focus-ota-server ok');
      return;
    }

    const platform = h['expo-platform'] || 'android';
    const currentUpdateId = h['expo-current-update-id'] || '';
    const channel = h['expo-channel-name'] || 'production';
    const targetStamp = channel === 'preview' ? parseTargetStamp(h['expo-extra-params']) : null;
    const channelBase = `${OSS_PUBLIC_BASE}/manifests/${platform}/${runtimeVersion}/${channel}`;

    let r = targetStamp ? await fetch(`${channelBase}/${targetStamp}.json`) : null;
    if (!r || !r.ok) r = await fetch(`${channelBase}/latest.json`);
    if (!r.ok) {
      res.writeHead(200, updatesHeaders);
      res.end(buildMultipart('directive', { type: 'noUpdateAvailable' }));
      return;
    }

    const manifest = await r.json();
    const body = currentUpdateId && manifest.id === currentUpdateId
      ? buildMultipart('directive', { type: 'noUpdateAvailable' })
      : buildMultipart('manifest', manifest);
    res.writeHead(200, updatesHeaders);
    res.end(body);
  } catch (e) {
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end(`error: ${e && e.message}`);
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('tide-focus-ota-server listening on', PORT);
});

