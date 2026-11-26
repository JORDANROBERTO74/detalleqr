import { getAuthUser } from '@/lib/supabase/server'
import { siteUrl } from '@/lib/email/links'
import { qrPng, qrSvg } from '@/lib/qr/generate'

export const runtime = 'nodejs'

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { supabase, user } = await getAuthUser()
  if (!user) return new Response('No autorizado', { status: 401 })

  const { data: card } = await supabase
    .from('cards')
    .select('slug, paid_at')
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle()

  if (!card || !card.paid_at) return new Response('No encontrado', { status: 404 })

  const target = `${siteUrl()}/c/${card.slug}`
  const format = new URL(request.url).searchParams.get('format') === 'svg' ? 'svg' : 'png'

  if (format === 'svg') {
    const svg = await qrSvg(target)
    return new Response(svg, {
      headers: {
        'Content-Type': 'image/svg+xml; charset=utf-8',
        'Cache-Control': 'private, max-age=3600',
        'Content-Disposition': 'attachment; filename="detalleqr.svg"',
      },
    })
  }

  const png = await qrPng(target)
  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'private, max-age=3600',
      'Content-Disposition': 'attachment; filename="detalleqr.png"',
    },
  })
}
