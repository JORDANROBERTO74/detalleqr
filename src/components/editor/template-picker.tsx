'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Check, Loader2 } from 'lucide-react'
import { createCardAction } from '@/lib/cards/actions'
import type { TemplateSlug } from '@/lib/supabase/database.types'

type Option = { slug: TemplateSlug; name: string; description: string; supportsVideo: boolean }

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
            /* The label wraps the whole card: no dead zones, one hit target. */
            <label
              key={option.slug}
              htmlFor={id}
              className={`flex cursor-pointer flex-col rounded-xl border p-4 transition-[border-color,background-color,box-shadow] ${
                active
                  ? 'border-primary bg-primary/5 ring-1 ring-primary'
                  : 'border-border bg-card hover:border-primary/40'
              }`}
            >
              <input
                type="radio"
                id={id}
                name="template"
                value={option.slug}
                checked={active}
                onChange={() => setSelected(option.slug)}
                className="sr-only"
              />
              <div className="flex items-start justify-between gap-3">
                <span className="text-sm font-semibold">{option.name}</span>
                <span
                  className={`grid size-5 shrink-0 place-items-center rounded-full border transition-colors ${
                    active ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  <Check className="size-3" />
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{option.description}</p>
              <span className="mt-2 text-[0.7rem] font-medium text-muted-foreground">
                {option.supportsVideo ? 'Incluye espacio para un video' : 'Solo fotos y texto'}
              </span>
            </label>
          )
        })}
      </div>

      <Link
        href={`/templates/${selected}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-primary underline-offset-4 hover:underline"
      >
        Ver la carta de {current.name.toLowerCase()} completa
        <ArrowUpRight className="size-3" aria-hidden="true" />
      </Link>

      <div>
        <button
          type="button"
          onClick={create}
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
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
