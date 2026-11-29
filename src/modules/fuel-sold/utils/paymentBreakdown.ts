// ── Payment breakdown (Cash / KHQR × Riel / Dollar) ──────────────────────
// Pure helpers shared by the payment popup. The total to compare against is
// the sale's own total in the station currency (= total_amount_khr or
// total_amount_us); every received amount is converted into that currency
// with the sale's exchange rate.

export type PaymentKey = 'cash_khr' | 'khqr_khr' | 'cash_usd' | 'khqr_usd'

export const PAYMENT_KEYS: PaymentKey[] = ['cash_khr', 'khqr_khr', 'cash_usd', 'khqr_usd']

export type PaymentValues = Record<PaymentKey, number | null>

export interface SaleTotals {
    liters: number
    /** Station currency — 'USD' or anything else (treated as Riel). */
    currency: string
    pricePerLiterKhr: number
    pricePerLiterUs: number
    rate: number
}

/** Differences smaller than this count as matched (rounding). */
export const TOLERANCE = { KHR: 100, USD: 0.03 }

export const isUsdKey = (key: PaymentKey) => key.endsWith('_usd')

const num = (v: unknown) => {
    const n = Number(v)
    return Number.isFinite(n) ? n : 0
}

export const isUsdStation = (currency: string) => currency === 'USD'

/** Sale total in the station currency. */
export const expectedTotal = (s: SaleTotals) =>
    isUsdStation(s.currency) ? num(s.liters) * num(s.pricePerLiterUs) : num(s.liters) * num(s.pricePerLiterKhr)

/** Everything received, converted into the station currency. */
export const receivedTotal = (values: Partial<PaymentValues>, s: SaleTotals) => {
    const khr = num(values.cash_khr) + num(values.khqr_khr)
    const usd = num(values.cash_usd) + num(values.khqr_usd)
    const rate = num(s.rate)
    if (isUsdStation(s.currency)) return usd + (rate > 0 ? khr / rate : 0)
    return khr + usd * rate
}

export type MatchStatus = 'matched' | 'short' | 'over'

export const compare = (values: Partial<PaymentValues>, s: SaleTotals) => {
    const total = expectedTotal(s)
    const received = receivedTotal(values, s)
    const diff = received - total
    const tol = isUsdStation(s.currency) ? TOLERANCE.USD : TOLERANCE.KHR
    const status: MatchStatus = Math.abs(diff) < tol ? 'matched' : diff < 0 ? 'short' : 'over'
    return { total, received, diff, status }
}

/** Round to what the currency can hold: whole Riel, or cents. */
export const roundFor = (key: PaymentKey, value: number) =>
    isUsdKey(key) ? Math.round(value * 100) / 100 : Math.round(value)

/** True when converting between Riel and Dollar is impossible (no rate). */
export const needsRate = (values: Partial<PaymentValues>, s: SaleTotals) => {
    if (num(s.rate) > 0) return false
    const usdStation = isUsdStation(s.currency)
    return PAYMENT_KEYS.some(k => isUsdKey(k) !== usdStation && num(values[k]) > 0)
}

export const formatMoney = (value: number, usd: boolean) =>
    usd
        ? `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        : `${Math.round(value).toLocaleString('en-US')} ៛`
