(function () {
  const PLAY_HREF =
    'https://play.google.com/store/apps/details?id=com.appsindustry.seraphine_songs';
  const APK_HREF = '/api/download';

  function currentLang() {
    const lang = document.documentElement.lang;
    return lang === 'en' ? 'en' : 'fr';
  }

  function reapplyLang() {
    if (typeof window.applySeraphineLang === 'function') {
      window.applySeraphineLang(currentLang());
    }
  }

  function ensureApkLabel(anchor) {
    let label = anchor.querySelector('.apk-download-btn');
    if (!label) {
      label = document.createElement('span');
      label.className = 'apk-download-btn';
      label.setAttribute('data-i18n', 'apkDownloadLabel');
      label.hidden = true;
      anchor.appendChild(label);
    }
    return label;
  }

  function applyChannel(channel) {
    const resolved = channel === 'apk' ? 'apk' : 'play';
    document.documentElement.dataset.downloadChannel = resolved;

    document.querySelectorAll('.play-badge').forEach((anchor) => {
      if (!anchor.dataset.playHref) {
        anchor.dataset.playHref = anchor.getAttribute('href') || PLAY_HREF;
      }

      const apkLabel = ensureApkLabel(anchor);
      const imgs = anchor.querySelectorAll('.play-badge-img');

      if (resolved === 'apk') {
        anchor.setAttribute('href', APK_HREF);
        imgs.forEach((img) => {
          img.hidden = true;
        });
        apkLabel.hidden = false;
      } else {
        anchor.setAttribute('href', anchor.dataset.playHref || PLAY_HREF);
        apkLabel.hidden = true;
      }
    });

    reapplyLang();
  }

  function knownChannel() {
    const saved = document.documentElement.dataset.downloadChannel;
    if (saved === 'apk' || saved === 'play') return saved;
    const match = document.cookie.match(/(?:^|; )dl=(apk|play)/);
    return match ? match[1] : '';
  }

  function init() {
    const cached = knownChannel();
    if (cached) applyChannel(cached);

    const pending = window.__dl || fetch('/api/geo')
      .then((res) => {
        if (!res.ok) throw new Error('geo failed');
        return res.json();
      })
      .then((data) => (data && data.channel === 'apk' ? 'apk' : 'play'));

    Promise.resolve(pending)
      .then((channel) => {
        applyChannel(channel === 'apk' ? 'apk' : 'play');
      })
      .catch(() => {
        if (!knownChannel()) applyChannel('play');
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
