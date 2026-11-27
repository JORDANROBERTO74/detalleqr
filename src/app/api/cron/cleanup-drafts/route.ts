import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const DRAFT_TTL_DAYS = 14
const BATCH_SIZE = 20

/**
 * Deletes unpaid drafts older than the TTL: storage objects first, then rows.
 * Free accounts can upload media before paying, so this is the cost guard.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  const authorization = request.headers.get('authorization')
  if (!secret || authorization !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const url = new URL(request.url)
  const dryRun = url.searchParams.get('dry') === '1'
  const cutoff = new Date(Date.now() - DRAFT_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString()

  const admin = createAdminClient()
  const { data: cards, error } = await admin
    .from('cards')
    .select('id, created_at')
    .eq('status', 'draft')
    .is('paid_at', null)
    .lt('created_at', cutoff)
    .limit(BATCH_SIZE)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!cards || cards.length === 0) return NextResponse.json({ deleted: 0, dryRun })

  if (dryRun) return NextResponse.json({ dryRun, cards: cards.map((card) => card.id) })

  for (const card of cards) {
    const { data: media } = await admin.from('media').select('object_key').eq('card_id', card.id)
    if (media && media.length > 0) {
      await admin.storage.from('cards').remove(media.map((item) => item.object_key))
    }
  }

  const { error: deleteError } = await admin
    .from('cards')
    .delete()
    .in('id', cards.map((card) => card.id))

  if (deleteError) return NextResponse.json({ error: deleteError.message }, { status: 500 })

  return NextResponse.json({ deleted: cards.length, dryRun: false })
}
