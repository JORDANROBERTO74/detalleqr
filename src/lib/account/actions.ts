'use server'

import { redirect } from 'next/navigation'
import { requireUser } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

/**
 * Deletes the account and everything it owns. Storage objects are not covered
 * by the FK cascade, so they go first; auth.users cascades the rest.
 */
export async function deleteAccountAction(confirmation: string): Promise<{ error?: string }> {
  const { user } = await requireUser()

  if (confirmation.trim().toUpperCase() !== 'ELIMINAR') {
    return { error: 'Escribe ELIMINAR para confirmar.' }
  }

  const admin = createAdminClient()

  const { data: cards } = await admin.from('cards').select('id').eq('user_id', user.id)
  if (cards && cards.length > 0) {
    const { data: media } = await admin
      .from('media')
      .select('object_key')
      .in(
        'card_id',
        cards.map((card) => card.id)
      )

    if (media && media.length > 0) {
      const { error: storageError } = await admin.storage.from('cards').remove(media.map((item) => item.object_key))
      if (storageError) return { error: 'No pudimos borrar tus archivos. Inténtalo de nuevo.' }
    }
  }

  const { error } = await admin.auth.admin.deleteUser(user.id)
  if (error) return { error: 'No pudimos eliminar la cuenta. Escríbenos y lo hacemos a mano.' }

  redirect('/?account=deleted')
}
