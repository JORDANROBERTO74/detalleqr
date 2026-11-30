'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Loader2 } from 'lucide-react'
import { createCardAction } from '@/lib/cards/actions'
import type { TemplateSlug } from '@/lib/supabase/database.types'

type Option = { slug: TemplateSlug; name: string; description: string }

export function TemplatePicker({ options }: { options: Option[] }) {
  const [selected, setSelected] = useState<TemplateSlug>(options[0].slug)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const current = options.find((option) => option.slug === selected) ?? options[0]

  function create() {
    setError(null)
    startTransition(async () => {
      const result = await createCardAction({ templateSlug: selected })
      if (result?.error) setError(result.error)
    })
  }

  return (
    <div className="flex flex-col gap-5">
      <div role="radiogroup" aria-label="Plantilla de la carta" className="grid gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const active = option.slug === selected
          const id = `template-${option.slug}`

          return (
            <div
              key={option.slug}
              className={`rounded-xl border p-4 transition ${
                active ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-primary/40'
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="radio"
                  id={id}
                  name="template"
                  value={option.slug}
                  checked={active}
                  onChange={() => setSelected(option.slug)}
                  className="mt-1 size-4 accent-primary"
                />
                <div className="min-w-0">
                  <label htmlFor={id} className="block cursor-pointer text-sm font-semibold">
                    {option.name}
                  </label>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{option.description}</p>
                  <Link
                    href={`/templates/${option.slug}`}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    Ver demo
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div>
        <button
          type="button"
          onClick={create}
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {isPending ? 'Creando…' : `Crear carta de ${current.name.toLowerCase()}`}
        </button>
        {error ? (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  )
}
