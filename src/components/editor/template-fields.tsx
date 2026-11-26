'use client'

import { graduationFields, type GraduationField } from '@/lib/templates/graduation/fields'
import type { GraduationContent } from '@/lib/templates/graduation/schema'

type Props = {
  content: GraduationContent
  fieldErrors: Record<string, string>
  onChange: (key: keyof GraduationContent, value: unknown) => void
}

function Field({
  field,
  content,
  error,
  onChange,
}: {
  field: GraduationField
  content: GraduationContent
  error?: string
  onChange: Props['onChange']
}) {
  const id = `field-${field.name}`
  const value = content[field.name]
  const describedBy = [field.help ? `${id}-help` : null, error ? `${id}-error` : null].filter(Boolean).join(' ')

  const shared = {
    id,
    name: field.name,
    'aria-invalid': Boolean(error),
    'aria-describedby': describedBy || undefined,
    placeholder: field.placeholder,
    required: field.required,
    className:
      'mt-2 w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-3 focus:ring-ring/20',
  }

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold">
          {field.label}
          {field.required ? <span className="ml-1 text-destructive">*</span> : null}
        </label>
        {field.maxLength ? (
          <span className="text-xs text-muted-foreground">
            {String(value ?? '').length}/{field.maxLength}
          </span>
        ) : null}
      </div>

      {field.kind === 'textarea' ? (
        <textarea
          {...shared}
          rows={field.rows ?? 6}
          maxLength={field.maxLength}
          value={String(value ?? '')}
          onChange={(event) => onChange(field.name, event.target.value)}
        />
      ) : (
        <input
          {...shared}
          type={field.kind === 'number' ? 'number' : 'text'}
          inputMode={field.kind === 'number' ? 'numeric' : undefined}
          maxLength={field.maxLength}
          value={field.kind === 'number' ? Number(value) || '' : String(value ?? '')}
          onChange={(event) =>
            onChange(field.name, field.kind === 'number' ? Number(event.target.value) : event.target.value)
          }
        />
      )}

      {field.help ? (
        <p id={`${id}-help`} className="mt-1.5 text-xs text-muted-foreground">
          {field.help}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function TemplateFields({ content, fieldErrors, onChange }: Props) {
  return (
    <div className="flex flex-col gap-5">
      {graduationFields.map((field) => (
        <Field
          key={field.name}
          field={field}
          content={content}
          error={fieldErrors[field.name]}
          onChange={onChange}
        />
      ))}
    </div>
  )
}
