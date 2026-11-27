import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { fulfillCheckoutSession } from '@/lib/payments/fulfill'
import { rateLimitAsync } from '@/lib/auth/rate-limit'

export async function GET(request: Request) {
  const { user } = await getAuthUser()
  if (!user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 })

  const limit = await rateLimitAsync(`checkout-status:${user.id}`, { limit: 120, windowMs: 3_600_000 })
  if (!limit.ok) return NextResponse.json({ status: 'pending' }, { status: 429 })

  const sessionId = new URL(request.url).searchParams.get('session_id')
  if (!sessionId) return NextResponse.json({ status: 'not_found' }, { status: 400 })

  const admin = createAdminClient()
  const { data: order } = await admin
    .from('orders')
    .select('id, user_id, status')
    .eq('stripe_session_id', sessionId)
    .maybeSingle()

  if (!order || order.user_id !== user.id) {
    return NextResponse.json({ status: 'not_found' }, { status: 404 })
  }
  if (order.status === 'paid') return NextResponse.json({ status: 'paid' })

  try {
    const result = await fulfillCheckoutSession(sessionId)
    return NextResponse.json({ status: result })
  } catch {
    return NextResponse.json({ status: 'pending' })
  }
}
