// Cameroon → APK (MoMo / Payunit). Elsewhere → Google Play.
// Edge, so the answer is ready before the portrait finishes painting.
// Private cache only: a shared CDN cache would hand one country to everyone.

export const config = { runtime: 'edge' };

export default function handler(request) {
  const country = (request.headers.get('x-vercel-ip-country') || '').toUpperCase();
  const channel = country === 'CM' ? 'apk' : 'play';
  return Response.json(
    { country: country || null, channel },
    {
      headers: {
        'cache-control': 'private, max-age=86400',
      },
    },
  );
}
