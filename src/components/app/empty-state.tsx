import type { ReactNode } from 'react'

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <section className="rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
      {icon ? <div className="mx-auto flex size-10 items-center justify-center text-muted-foreground">{icon}</div> : null}
      <h2 className="mt-3 text-base font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </section>
  )
}
