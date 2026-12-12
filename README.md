# Seraphine Thipavi — site vitrine

Static landing (HTML/CSS/JS) for downloading the Android app.

## Local

```bash
npm start
```

## Deploy

Vercel project from this folder. Play Store package: `com.appsindustry.seraphine_songs`.

## Dynamic download CTA

`/api/geo` uses `x-vercel-ip-country`:

- **CM** → APK channel (`/api/download`)
- **elsewhere** → Google Play badge

The download button (Cameroon) starts the APK immediately via `/api/download`, which redirects to `paul-mbou/seraphine-songs-apk` (`direct-latest`). That file is replaced by the app repo workflow on each release. The `/download` page stays as an install guide.

