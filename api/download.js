/**
 * Redirects to the APK named in latest.json on paul-mbou/seraphine-songs-apk,
 * tag direct-latest. The filename includes the version, so this route reads
 * the manifest instead of guessing it.
 */
const MANIFEST_URL =
  'https://github.com/paul-mbou/seraphine-songs-apk/releases/download/direct-latest/latest.json';

const APK_PATH_PREFIX = '/paul-mbou/seraphine-songs-apk/releases/download/';

function trustedApkUrl(value) {
  if (typeof value !== 'string') return null;
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.hostname !== 'github.com') return null;
  if (!url.pathname.startsWith(APK_PATH_PREFIX)) return null;
  if (!url.pathname.toLowerCase().endsWith('.apk')) return null;
  return url.toString();
}

module.exports = async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const response = await fetch(MANIFEST_URL, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'seraphine-songs-web',
      },
    });
    if (!response.ok) {
      res.writeHead(502);
      res.end();
      return;
    }
    const body = await response.json();
    const apk = trustedApkUrl(body && body.apkUrl);
    if (!apk) {
      res.writeHead(502);
      res.end();
      return;
    }
    res.writeHead(302, { Location: apk });
    res.end();
  } catch {
    res.writeHead(502);
    res.end();
  }
};

module.exports.trustedApkUrl = trustedApkUrl;
