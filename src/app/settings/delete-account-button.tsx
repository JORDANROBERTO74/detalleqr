'use client'

import { useState, useTransition } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { deleteAccountAction } from '@/lib/account/actions'

export function DeleteAccountButton() {
  const [open, setOpen] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="block w-full px-4 py-4 text-left text-sm font-semibold text-destructive transition hover:bg-muted"
      >
        Eliminar mi cuenta
      </button>

      <Dialog open={open} onClose={() => setOpen(false)} title="Eliminar mi cuenta" role="alertdialog">
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Se borrarán tu cuenta, tus cartas y todos los archivos. Esta acción no se puede deshacer.
        </p>
        <label htmlFor="delete-account-confirm" className="mt-4 block text-xs font-semibold">
          Escribe ELIMINAR para confirmar
        </label>
        <input
          id="delete-account-confirm"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          autoComplete="off"
          className="mt-2 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:border-primary focus:ring-3 focus:ring-ring/20"
        />
        {error ? (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={pending}>
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={pending || confirmation.trim().toUpperCase() !== 'ELIMINAR'}
            onClick={() =>
              startTransition(async () => {
                setError(null)
                const result = await deleteAccountAction(confirmation)
                if (result?.error) setError(result.error)
              })
            }
          >
            {pending ? 'Eliminando…' : 'Eliminar mi cuenta'}
          </Button>
        </div>
      </Dialog>
    </>
  )
}
