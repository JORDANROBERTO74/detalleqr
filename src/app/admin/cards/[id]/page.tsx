import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { requireUser } from '@/lib/supabase/server'
import { getCardForUser } from '@/lib/cards/queries'
import { CardForm } from '@/components/editor/card-form'

export const metadata: Metadata = {
  title: 'Editar carta',
}

export default async function CardEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { user } = await requireUser()
  const detail = await getCardForUser(user.id, id)

  if (!detail) notFound()

  return <CardForm card={detail.card} initialContent={detail.content} initialMedia={detail.media} />
}
