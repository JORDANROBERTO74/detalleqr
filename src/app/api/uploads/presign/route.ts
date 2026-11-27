import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireUser } from '@/lib/supabase/server'
import { rateLimitAsync } from '@/lib/auth/rate-limit'
import { extensionFor, isAllowedMime, maxBytesFor, validateMedia } from '@/lib/media/limits'

const bodySchema = z.object({
  cardId: z.string().uuid(),
  kind: z.enum(['image', 'video']),
  mime: z.string().min(1).max(100),
  bytes: z.number().int().positive(),
})

export async function POST(request: Request) {
  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: 'Cuerpo no válido.' }, { status: 400 })
  }

  const parsed = bodySchema.safeParse(raw)
  if (!parsed.success) return NextResponse.json({ error: 'Datos no válidos.' }, { status: 422 })

  const { cardId, kind, mime, bytes } = parsed.data
  const invalid = validateMedia(kind, mime, bytes)
  if (invalid) return NextResponse.json({ error: invalid }, { status: 422 })

  const { supabase, user } = await requireUser()

  const limit = await rateLimitAsync(`presign:${user.id}`, { limit: 60, windowMs: 3_600_000 })
  if (!limit.ok) return NextResponse.json({ error: 'Demasiadas subidas seguidas. Espera un momento.' }, { status: 429 })

  const { data: card } = await supabase
    .from('cards')
    .select('id')
    .eq('id', cardId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (!card) return NextResponse.json({ error: 'No encontramos esa carta.' }, { status: 404 })

  const { data: existing } = await supabase.from('media').select('kind').eq('card_id', card.id)
  const count = existing?.filter((item) => item.kind === kind).length ?? 0
  if (kind === 'image' && count >= 7) {
    return NextResponse.json({ error: 'Esta carta ya tiene 7 fotos.' }, { status: 409 })
  }
  if (kind === 'video' && count >= 1) {
    return NextResponse.json({ error: 'Esta carta ya tiene un video.' }, { status: 409 })
  }

  const mediaId = crypto.randomUUID()
  const objectKey = `${card.id}/${mediaId}.${extensionFor(mime)}`

  const { data, error } = await supabase.storage.from('cards').createSignedUploadUrl(objectKey)
  if (error || !data) return NextResponse.json({ error: 'No pudimos preparar la subida.' }, { status: 500 })

  return NextResponse.json({
    mediaId,
    objectKey,
    signedUrl: data.signedUrl,
    maxBytes: maxBytesFor(kind),
    allowed: isAllowedMime(kind, mime),
  })
}
