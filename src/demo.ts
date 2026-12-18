import { Decimal } from 'decimal.js'
import {
  runLedger,
  type Balance,
  type Frame,
  type LedgerInput,
} from './engine.ts'

// Synthetic price paths and gross annual dividend assumptions. No provider data.
const D = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_EVEN })
export const assets = {
  VOO: ['S&P 500', 'ETF', '#b82941', 1, 0.016],
  QQQ: ['나스닥 100', 'ETF', '#284ad2', 1.27, 0.007],
  SCHD: ['미국 배당주', 'ETF', '#08778e', 0.76, 0.035],
  AAPL: ['애플', '개별주식', '#283146', 1.42, 0.005],
  MSFT: ['마이크로소프트', '개별주식', '#0864a0', 1.31, 0.009],
  NVDA: ['엔비디아', '개별주식', '#477708', 1.78, 0.001],
  SPY: ['S&P 500', 'ETF', '#5843b0', 1, 0.015],
  SMH: ['반도체', 'ETF', '#8740ad', 1.5, 0.006],
} as const
export type Ticker = keyof typeof assets
export type Plan = {
  holdings: { id: Ticker; weight: number }[]
  initial: number
  monthly: number
  years: number
  fixed: boolean
  future: boolean
  rate: number
  tax: 'standard' | 'excluded'
}
export const initial: Plan = {
  holdings: [
    { id: 'VOO', weight: 60 },
    { id: 'QQQ', weight: 40 },
  ],
  initial: 1000,
  monthly: 50,
  years: 10,
  fixed: false,
  future: false,
  rate: 5,
  tax: 'standard',
}
export const fmt = (n: number) => Math.round(n).toLocaleString('ko-KR')
export const signed = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '')
export const pct = (n: number) =>
  signed(n) + (Math.abs(n) * 100).toFixed(2) + '%'
/**
 * Limit one allocation so that the total never exceeds 100%. `others` holds
 * the other weights; blank (NaN) fields count as 0. A blank value stays blank
 * so the field can be cleared while typing.
 */
export function capWeight(value: number, others: number[]) {
  if (!Number.isFinite(value)) return value
  const used = others.reduce((n, w) => n + (Number.isFinite(w) ? w : 0), 0)
  return Math.min(Math.max(value, 0), Math.max(0, 100 - used))
}
export function name(p: Plan) {
  return p.holdings.map((h) => h.id + ' ' + h.weight + '%').join(' · ')
}
export function problem(p: Plan) {
  if (!Array.isArray(p.holdings) || !p.holdings.length)
    return '종목을 한 개 이상 추가해 주세요.'
  if (
    p.holdings.length > 5 ||
    new Set(p.holdings.map((h) => h.id)).size !== p.holdings.length ||
    p.holdings.some(
      (h) =>
        !Object.hasOwn(assets, h.id) ||
        !Number.isInteger(h.weight) ||
        h.weight <= 0,
    ) ||
    p.holdings.reduce((n, h) => n + h.weight, 0) !== 100
  )
    return '비중은 양의 정수로 입력하고 합계를 100%로 맞춰 주세요.'
  if (
    ![p.initial, p.monthly].every(
      (v) => Number.isInteger(v) && v >= 0 && v <= 100000,
    ) ||
    !(p.initial + p.monthly)
  )
    return '투자금은 각각 0~100,000만원의 정수로 입력하고 한 항목 이상에 금액을 넣어 주세요.'
  if (
    ![1, 3, 5, 10].includes(p.years) ||
    ![p.fixed, p.future].every((v) => typeof v === 'boolean') ||
    !Number.isFinite(p.rate) ||
    p.rate < -50 ||
    p.rate > 50 ||
    !['standard', 'excluded'].includes(p.tax)
  )
    return '수익률은 −50~50%로 입력하고 세금 조건을 확인해 주세요.'
  return ''
}
const anchors = [
  1, 1.07, 1.09, 1.19, 1.17, 1.31, 1.4, 1.33, 1.47, 1.59, 1.65, 1.85, 1.95,
  1.82, 2.08, 2.21, 2.36, 2.49, 2.29, 2.52, 2.68,
]
function noise(i: number) {
  const n = Math.sin(i * 36.61) * 56789
  return n - Math.floor(n) - 0.5
}
function level(t: number, id: Ticker) {
  const i = Math.floor(t / 6)
  const sector = Object.keys(assets).indexOf(id)
  const dip = (m: number, width: number) => Math.exp(-(((t - m) / width) ** 2))
  const base =
    anchors[i] + (((anchors[i + 1] ?? anchors[i]) - anchors[i]) * (t % 6)) / 6
  const wiggle =
    0.048 * noise(t) +
    0.032 * noise(t + sector * 41) +
    0.018 * Math.sin(t * 0.9 + sector)
  return Math.pow(
    base *
      (1 +
        wiggle -
        0.24 * dip(51, 1.5) -
        0.175 * dip(81, 4) -
        0.085 * dip(104, 2) -
        0.095 * dip(112, 1.2)),
    assets[id][3],
  )
}
export type Row = Balance & {
  month: number
  label: string
  drop: number
  peak: number
}
function observations(p: Plan): LedgerInput {
  const weights = Object.fromEntries(
    p.holdings.map(({ id, weight }) => [id, weight]),
  )
  const frames: Frame[] = []
  const q = new D(p.rate).div(100).plus(1).pow(new D(1).div(12))
  for (let m = 0; m <= 12 * p.years; m++) {
    const t = 120 - 12 * p.years + m
    const date = new Date(
      Date.UTC(p.future ? 2026 : 2015, 12 + (p.future ? m : t), 0),
    )
      .toISOString()
      .slice(0, 10)
    const fx =
      p.future || p.fixed
        ? '1400'
        : (1210 + 1.34 * t + 42 * Math.sin(t / 10) + 21 * noise(t)).toFixed(6)
    const prices: Record<string, string> = {}
    const dividends: NonNullable<Frame['dividends']> = []
    for (const { id } of p.holdings) {
      const price = p.future
        ? q.pow(m).times(100)
        : new D(level(t, id)).times(100)
      prices[id] = price.toFixed(24)
      if (!p.future && m > 0)
        dividends.push({
          id,
          payDate: date,
          perShare: price.times(assets[id][4]).div(12).toFixed(24),
        })
    }
    frames.push({
      date,
      fx,
      prices,
      deposit: String(10000 * (m ? p.monthly : p.initial)),
      dividends,
    })
  }
  return { weights, frames, account: 'general', priceBasis: 'raw', tax: p.tax }
}

// Deposits are nonnegative and equally spaced. Terminal value increases
// monotonically with the monthly growth factor, so the positive root is unique.
function annualIRR(plan: Plan, end: number) {
  const n = plan.years * 12,
    start = plan.initial * 10000,
    monthly = plan.monthly * 10000
  if (end === start + n * monthly) return 0
  // Geometric sum of end-of-month contributions, including the final deposit.
  const terminal = (factor: Decimal) => {
    const scale = factor.pow(n)
    const annuity = factor.eq(1)
      ? new D(n)
      : scale.minus(1).div(factor.minus(1))
    return scale.times(start).plus(annuity.times(monthly))
  }
  let lo = new D(0),
    hi = new D(2)
  while (terminal(hi).lt(end)) hi = hi.times(2)
  for (let i = 0; i < 86; i++) {
    const mid = lo.plus(hi).div(2)
    if (terminal(mid).lt(end)) lo = mid
    else hi = mid
  }
  return lo.plus(hi).div(2).pow(12).minus(1).toNumber()
}
export function simulate(p: Plan) {
  const issue = problem(p)
  if (issue) throw Error(issue)
  const input = observations(p)
  const { rows: balances, ledger } = runLedger(input)
  let peak = 0
  const rows: Row[] = balances.map((b, month) => {
    if (b.unit >= balances[peak].unit) peak = month
    return {
      ...b,
      month,
      peak,
      label: p.future
        ? month
          ? month + '개월 차'
          : '시작'
        : b.date.slice(0, 7).replace('-', '.'),
      drop: b.unit / balances[peak].unit - 1,
    }
  })
  const investorAnnual = annualIRR(p, rows.at(-1)!.value)
  return { input, rows, ledger, investorAnnual }
}
export function preview(p: Plan) {
  return simulate(p).rows
}
export function episodes(rows: Row[]) {
  const events: { start: Row; low: Row; recovered?: Row }[] = []
  for (const r of rows) {
    const last = events.at(-1)
    if (last && !last.recovered) {
      if (r.unit >= last.start.unit) last.recovered = r
      else if (r.unit < last.low.unit) last.low = r
    } else if (r.drop < -1e-10) events.push({ start: rows[r.peak], low: r })
  }
  return events.sort((a, b) => a.low.drop - b.low.drop)
}
