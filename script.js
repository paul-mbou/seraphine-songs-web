const copy = {
  fr: {
    appName: "Seraphine Thipavi",
    heroTitle: "Seraphine Thipavi",
    eyebrow: "Chants · Édification",
    ledeLite: "19 titres qui édifient, te parlent et te transforment.",
    apkDownloadLabel: "Télécharger l'app",
    privacy: "Politique de confidentialité",
    footerBrand: "Seraphine Thipavi",
    backHome: "Retour à l’accueil",
    privacyTitle: "Politique de confidentialité",
    privacyBody:
      "Seraphine Thipavi collecte les informations nécessaires au paiement Mobile Money (téléphone, opérateur) et à l’accès acheté. Les paroles peuvent être synchronisées depuis nos serveurs. Nous ne vendons pas vos données.",
    heroImageAlt: "Seraphine Thipavi — pochette",
    pageTitleHome: "Seraphine Thipavi",
    playBadgeAlt: "Disponible sur Google Play",
    soundOn: "Son",
    soundOff: "Silence",
  },
  en: {
    appName: "Seraphine Thipavi",
    heroTitle: "Seraphine Thipavi",
    eyebrow: "Songs · Edification",
    ledeLite: "19 songs that edify, speak to you, and transform you.",
    apkDownloadLabel: "Download the app",
    privacy: "Privacy policy",
    footerBrand: "Seraphine Thipavi",
    backHome: "Back home",
    privacyTitle: "Privacy policy",
    privacyBody:
      "Seraphine Thipavi collects the information needed for Mobile Money checkout (phone, operator) and purchased access. Lyrics may sync from our servers. We do not sell your data.",
    heroImageAlt: "Seraphine Thipavi — cover art",
    pageTitleHome: "Seraphine Thipavi",
    playBadgeAlt: "Get it on Google Play",
    soundOn: "Sound",
    soundOff: "Quiet",
  },
};

function detectLang() {
  const saved = localStorage.getItem("seraphine-lang");
  if (saved === "fr" || saved === "en") return saved;
  return (navigator.language || "fr").toLowerCase().startsWith("en")
    ? "en"
    : "fr";
}

function applySeraphineLang(lang) {
  const dict = copy[lang] || copy.fr;
  const channel = document.documentElement.dataset.downloadChannel || "play";
  document.documentElement.lang = lang;
  localStorage.setItem("seraphine-lang", lang);

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key && dict[key] != null) el.textContent = dict[key];
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria-label");
    if (key && dict[key] != null) el.setAttribute("aria-label", dict[key]);
  });
  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    const key = el.getAttribute("data-i18n-alt");
    if (key && dict[key] != null) el.setAttribute("alt", dict[key]);
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-lang") === lang);
  });

  document.querySelectorAll("[data-play-badge]").forEach((img) => {
    if (channel === "apk") {
      img.hidden = true;
      return;
    }
    const match = img.getAttribute("data-play-badge") === lang;
    img.hidden = !match;
    if (match && dict.playBadgeAlt) img.alt = dict.playBadgeAlt;
  });

  document.querySelectorAll(".apk-download-btn[data-i18n]").forEach((el) => {
    el.hidden = channel !== "apk";
  });

  document.querySelectorAll(".play-badge").forEach((anchor) => {
    const label = channel === "apk" ? dict.apkDownloadLabel : dict.playBadgeAlt;
    if (label) anchor.setAttribute("aria-label", label);
  });

  document.querySelectorAll("[data-lang-block]").forEach((block) => {
    const match = block.getAttribute("data-lang-block") === lang;
    block.hidden = !match;
    block.classList.toggle("is-lang-active", match);
  });

  if (dict.pageTitleHome && location.pathname === "/") {
    document.title = dict.pageTitleHome;
  }
}

window.applySeraphineLang = applySeraphineLang;

document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    applySeraphineLang(btn.getAttribute("data-lang") || "fr");
  });
});

applySeraphineLang(detectLang());

(function () {
  const audio = document.getElementById("opening-hymn");
  const button = document.querySelector("[data-sound]");
  if (!audio || !button) return;

  const quiet = 0.16;
  const playFor = 10000 * 2;
  let fadeId = 0;
  let stopTimer = 0;
  let on = false;

  function fadeTo(next, ms) {
    const id = ++fadeId;
    const start = audio.volume;
    const begun = performance.now();
    const timer = window.setInterval(() => {
      if (id !== fadeId) {
        window.clearInterval(timer);
        return;
      }
      const t = ms <= 0 ? 1 : Math.min(1, (performance.now() - begun) / ms);
      const eased = 1 - (1 - t) * (1 - t) * (1 - t);
      audio.volume = start + (next - start) * eased;
      if (t >= 1) window.clearInterval(timer);
    }, 40);
    return id;
  }

  function paint(playing) {
    button.setAttribute("aria-pressed", playing ? "true" : "false");
    const onLabel = button.querySelector("[data-sound-on]");
    const offLabel = button.querySelector("[data-sound-off]");
    if (onLabel) onLabel.hidden = !playing;
    if (offLabel) offLabel.hidden = playing;
  }

  function turnOn() {
    on = true;
    paint(true);
    const id = ++fadeId;
    audio.volume = 0;
    audio.play().then(() => {
      if (!on || id !== fadeId) return;
      fadeTo(quiet, 700);
      window.clearTimeout(stopTimer);
      stopTimer = window.setTimeout(() => {
        if (on) turnOff();
      }, playFor);
    }).catch(() => {
      on = false;
      paint(false);
    });
  }

  function turnOff() {
    window.clearTimeout(stopTimer);
    on = false;
    paint(false);
    const id = fadeTo(0, 220);
    window.setTimeout(() => {
      if (!on && id === fadeId) audio.pause();
    }, 240);
  }

  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (on) turnOff();
    else turnOn();
  });

  paint(false);
  if (document.readyState === "complete") turnOn();
  else window.addEventListener("load", turnOn, { once: true });
})();
