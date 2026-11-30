export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type CardStatus = 'draft' | 'published'
export type MediaKind = 'image' | 'video'
export type OrderStatus = 'pending' | 'paid' | 'refunded' | 'disputed'

/**
 * Mirrors the `cards_template_slug_check` constraint. Adding a template means a
 * migration; `src/lib/templates/index.ts` is the source of truth and
 * `index.test.ts` keeps the two lists in step.
 */
export type TemplateSlug = 'graduation' | 'birthday'

export type CardRow = {
  id: string
  user_id: string
  template_slug: TemplateSlug
  slug: string
  status: CardStatus
  paid_at: string | null
  published_at: string | null
  created_at: string
}

export type CardContentRow = {
  card_id: string
  data: Json
  updated_at: string
}

export type MediaRow = {
  id: string
  card_id: string
  kind: MediaKind
  object_key: string
  width: number | null
  height: number | null
  bytes: number | null
  sort_order: number
  created_at: string
}

export type OrderRow = {
  id: string
  card_id: string
  user_id: string
  email: string
  stripe_session_id: string | null
  stripe_payment_intent: string | null
  amount_cents: number
  amount_total: number | null
  currency: string
  coupon_code: string | null
  status: OrderStatus
  paid_at: string | null
  created_at: string
}

type Table<Row, Insert, Update = Partial<Row>> = {
  Row: Row
  Insert: Insert
  Update: Update
  Relationships: []
}

export type Database = {
  public: {
    Tables: {
      cards: Table<
        CardRow,
        {
          user_id: string
          template_slug: TemplateSlug
          slug: string
          status?: CardStatus
          id?: string
          paid_at?: string | null
          published_at?: string | null
          created_at?: string
        }
      >
      card_content: Table<CardContentRow, { card_id: string; data: Json; updated_at?: string }>
      media: Table<
        MediaRow,
        {
          card_id: string
          kind: MediaKind
          object_key: string
          id?: string
          width?: number | null
          height?: number | null
          bytes?: number | null
          sort_order?: number
        }
      >
      orders: Table<
        OrderRow,
        {
          card_id: string
          user_id: string
          email: string
          amount_cents: number
          stripe_session_id?: string | null
          stripe_payment_intent?: string | null
          amount_total?: number | null
          currency?: string
          coupon_code?: string | null
          status?: OrderStatus
          paid_at?: string | null
        }
      >
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
