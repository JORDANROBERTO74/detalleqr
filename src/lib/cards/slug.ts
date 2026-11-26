// Public slug for a card: lowercase, no ambiguous characters, generated once
// and never changed (printed QR codes depend on it).
const ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789'

export function generateCardSlug(length = 10): string {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  let slug = ''
  for (const byte of bytes) slug += ALPHABET[byte % ALPHABET.length]
  return slug
}
