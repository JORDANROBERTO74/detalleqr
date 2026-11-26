export const PRICE_USD_CENTS = 1700
export const PRICE_CURRENCY = 'usd'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function formatUsd(cents: number): string {
  return usd.format(cents / 100)
}
