/** @type {import('next').NextConfig} */
const baseHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
]

const productionHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      // Next injects inline bootstrap scripts; there is no dangerouslySetInnerHTML in the app.
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      // Media is served from Supabase Storage; uploads go there directly by signed URL.
      "img-src 'self' data: blob: https://*.supabase.co",
      "media-src 'self' blob: https://*.supabase.co",
      "font-src 'self' data:",
      "connect-src 'self' https://*.supabase.co https://vitals.vercel-insights.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join('; '),
  },
]

const nextConfig = {
  poweredByHeader: false,
  images: {
    // Restrict the optimizer to this project's Storage host when the URL is known.
    remotePatterns: [
      {
        protocol: 'https',
        hostname: (() => {
          try {
            return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
          } catch {
            return '*.supabase.co'
          }
        })(),
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: process.env.NODE_ENV === 'production' ? [...baseHeaders, ...productionHeaders] : baseHeaders,
      },
    ]
  },
}

export default nextConfig
