import { cn } from '@/lib/utils'

export function StatusBadge({ status, paid }: { status: 'draft' | 'published'; paid: boolean }) {
  if (status === 'published') {
    return (
      <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
        Publicada
      </span>
    )
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold',
        paid ? 'bg-muted text-muted-foreground' : 'bg-secondary text-secondary-foreground'
      )}
    >
      Borrador
    </span>
  )
}
