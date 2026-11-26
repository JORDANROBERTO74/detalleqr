const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''

/** Public URL for an object in the `cards` bucket. Store keys, never URLs. */
export function mediaUrl(objectKey: string): string {
  return `${SUPABASE_URL}/storage/v1/object/public/cards/${objectKey}`
}
