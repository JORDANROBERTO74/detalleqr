'use client'

import { useState } from 'react'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { deleteCardAction } from '@/lib/cards/actions'

export function DeleteDraftButton({ cardId }: { cardId: string }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs font-semibold text-muted-foreground underline underline-offset-4 transition hover:text-destructive"
      >
        Eliminar borrador
      </button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Eliminar esta carta"
        description="Se borrarán el contenido y los archivos subidos. Esta acción no se puede deshacer."
        confirmLabel="Eliminar carta"
        onConfirm={() => deleteCardAction(cardId)}
      />
    </>
  )
}
