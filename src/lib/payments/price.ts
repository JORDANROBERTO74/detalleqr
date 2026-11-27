export const PRICE_USD_CENTS = 1700
export const PRICE_CURRENCY = 'usd'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function formatUsd(cents: number): string {
  return usd.format(cents / 100)
}

/**
 * Stripe Adaptive Pricing can charge in the customer's currency even when the
 * session is created in USD, so receipts must format the currency reported by
 * the session instead of assuming dollars.
 */
export function formatCurrency(cents: number, currency: string): string {
  try {
    return new Intl.NumberFormat('es-BO', { style: 'currency', currency: currency.toUpperCase() }).format(cents / 100)
  } catch {
    return usd.format(cents / 100)
  }
}

