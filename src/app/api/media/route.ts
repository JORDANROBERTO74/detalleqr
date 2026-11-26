import { NextResponse } from 'next/server'
import { z } from 'zod'
import { registerMediaAction, deleteMediaAction } from '@/lib/media/actions'

const registerSchema = z.object({
  cardId: z.string().uuid(),
  mediaId: z.string().uuid(),
  kind: z.enum(['image', 'video']),
  objectKey: z.string().min(10).max(300),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  bytes: z.number().int().positive(),
})

export async function POST(request: Request) {
  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: 'Cuerpo no válido.' }, { status: 400 })
  }

  const parsed = registerSchema.safeParse(raw)
  if (!parsed.success) return NextResponse.json({ error: 'Datos no válidos.' }, { status: 422 })

  const result = await registerMediaAction(parsed.data)
  if (result.error) return NextResponse.json({ error: result.error }, { status: 400 })

  return NextResponse.json({ media: result.media })
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Falta el id.' }, { status: 400 })

  const result = await deleteMediaAction(id)
  if (result.error) return NextResponse.json({ error: result.error }, { status: 400 })

  return NextResponse.json({ ok: true })
}
