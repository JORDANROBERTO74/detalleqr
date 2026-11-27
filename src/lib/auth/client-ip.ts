import { headers } from 'next/headers'

/**
 * Client IP for rate limiting. On Vercel `x-forwarded-for` is written by the
 * platform; behind another proxy it must be sanitised there, otherwise the
 * first value is spoofable and rate limits can be bypassed.
 */
export async function clientIp(): Promise<string> {
  const headerList = await headers()
  const real = headerList.get('x-real-ip')?.trim()
  if (real) return real

  const forwarded = headerList.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }

  return 'unknown'
}
