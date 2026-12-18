import { Decimal } from 'decimal.js'
import type { Market } from './market.ts'

const D = Decimal.clone({ precision: 100, rounding: Decimal.ROUND_HALF_EVEN })
type Asset = Pick<Market['instruments'][string], 'prices' | 'splits'>
export const horizons = [6, 12, 36] as const
const day = (date: string) => Date.parse(date) / 86400000
export function moveMonths(date: string, months: number) {
  const d = new Date(date)
  const month = d.getUTCMonth() + months
  const limit = new Date(
    Date.UTC(d.getUTCFullYear(), month + 1, 0),
  ).getUTCDate()
  d.setUTCMonth(month, Math.min(d.getUTCDate(), limit))
  return d.toISOString().slice(0, 10)
}
function price(text: string) {
  if (
    typeof text !== 'string' ||
    !/^\d{1,16}(\.\d{1,40})?$/.test(text) ||
    Number(text) <= 0
  )
    throw Error('종가와 분할 배수는 양수여야 합니다.')
  return new D(text)
}
function numeric(x: Decimal) {
  const value = x.toNumber()
  if (!Number.isFinite(value) || (!value && !x.isZero()))
    throw Error('가격 또는 수익률이 표시 가능한 범위를 벗어났습니다.')
  return value
}
const change = (from: Decimal, to: Decimal) => numeric(to.minus(from).div(from))
function atOrAfter(dates: string[], target: string) {
  let lo = 0,
    hi = dates.length
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (dates[mid] < target) lo = mid + 1
    else hi = mid
  }
  return lo < dates.length ? lo : null
}

type Duration = { observedDays: number; recoveryDays: number | null }
// Product-limit estimate of time from first crossing to the old high.
// Censored observations leave the risk set after tied recoveries. Compare
// rational survival to 1/2 exactly, including an exact 50% plateau.
export function recoveryMedian(events: Duration[]) {
  const times = new Map<number, { total: number; recoveries: number }>()
  for (const event of events) {
    const t = event.observedDays
    const group = times.get(t) ?? { total: 0, recoveries: 0 }
    group.total++
    if (event.recoveryDays !== null) group.recoveries++
    times.set(t, group)
  }
  let remaining = events.length,
    numerator = 1n,
    denominator = 1n
  for (const t of [...times.keys()].sort((a, b) => a - b)) {
    const { total, recoveries } = times.get(t)!
    numerator *= BigInt(remaining - recoveries)
    denominator *= BigInt(remaining)
    if (2n * numerator <= denominator) return t
    remaining -= total
  }
  return null
}
function summarize(values: (number | null)[]) {
  const sorted = values
    .filter((v): v is number => v !== null)
    .sort((a, b) => a - b)
  const n = sorted.length
  const median = n
    ? (sorted[Math.floor((n - 1) / 2)] + sorted[Math.floor(n / 2)]) / 2
    : null
  return {
    n,
    min: sorted[0] ?? null,
    median,
    max: sorted.at(-1) ?? null,
    positive: sorted.filter((v) => v > 0).length,
  }
}
export type Hit = {
  peakDate: string
  peakPrice: number
  hitDate: string
  hitPrice: number
  hitDrop: number
  lowDate: string
  lowPrice: number
  additional: number
  recoveryDate: string | null
  recoveryDays: number | null
  observedDays: number
  returns: (number | null)[]
  returnDates: (string | null)[]
}
export function analyzeDrawdown(asset: Asset, threshold?: number) {
  if (
    threshold !== undefined &&
    (!Number.isFinite(threshold) || threshold < 0 || threshold >= 1)
  )
    throw Error('하락 기준은 0% 이상 100% 미만이어야 합니다.')
  const { prices, splits = {} } = asset
  const all = Object.keys(prices).sort()
  if (!all.length) throw Error('관측 종가가 없습니다.')
  for (const d of all) {
    if (
      !/^\d{4}-\d\d-\d\d$/.test(d) ||
      !Number.isFinite(day(d)) ||
      new Date(d).toISOString().slice(0, 10) !== d
    )
      throw Error('거래일이 잘못되었습니다.')
  }
  for (const d of Object.keys(splits)) {
    if (!Object.hasOwn(prices, d)) throw Error(d + ' 분할일 종가가 없습니다.')
    price(splits[d])
  }
  const last = all.at(-1)!
  const cutoff = moveMonths(last, -360)
  const dates = all.filter((d) => d >= cutoff)
  const first = dates[0],
    end = dates.length - 1

  // Express prices in the share basis of the first observation. A split acts
  // before the close on its date. Only presentation converts to today's shares.
  let factor = new D(1)
  const series = dates.map((d) => {
    if (splits[d]) factor = factor.times(splits[d])
    return price(prices[d]).times(factor)
  })
  const pricesNow = series.map((p) => numeric(p.div(factor)))
  let high = 0,
    week = end
  const points = dates.map((date, i) => {
    if (series[i].gte(series[high])) high = i
    if (day(last) - day(date) < 364 && series[i].gte(series[week])) week = i
    return {
      date,
      price: pricesNow[i],
      peakIndex: high,
      drop: change(series[high], series[i]),
    }
  })
  const drawdown = points[end].drop
  // For "current" compare cross products. No rounded percentage enters the trigger.
  const target =
    threshold === undefined ? series[end] : new D(1).minus(threshold)
  const reference = threshold === undefined ? series[high] : new D(1)
  const events: Hit[] = []
  let active: { peak: number; hit: number; low: number } | null = null
  function append(
    event: { peak: number; hit: number; low: number },
    recovered: number | null,
  ) {
    const { peak, hit, low } = event
    const observedDays = day(dates[recovered ?? end]) - day(dates[hit])
    const next = horizons.map((months) =>
      atOrAfter(dates, moveMonths(dates[hit], months)),
    )
    events.push({
      peakDate: dates[peak],
      peakPrice: pricesNow[peak],
      hitDate: dates[hit],
      hitPrice: pricesNow[hit],
      hitDrop: points[hit].drop,
      lowDate: dates[low],
      lowPrice: pricesNow[low],
      additional: change(series[hit], series[low]),
      recoveryDate: recovered === null ? null : dates[recovered],
      recoveryDays: recovered === null ? null : observedDays,
      observedDays,
      returns: next.map((j) =>
        j === null ? null : change(series[hit], series[j]),
      ),
      returnDates: next.map((j) => (j === null ? null : dates[j])),
    })
  }
  if (target.lt(reference)) {
    for (let i = 1; i < dates.length; i++) {
      const peak = points[i].peakIndex
      if (active) {
        if (peak === i) {
          append(active, i)
          active = null
        } else if (series[i].lt(series[active.low])) active.low = i
      } else if (
        peak !== i &&
        series[i].times(reference).lte(series[peak].times(target))
      ) {
        active = { peak, hit: i, low: i }
      }
    }
    if (active) append(active, null)
  }
  const stats = horizons.map((_, index) =>
    summarize(events.map((e) => e.returns[index])),
  )
  return {
    first,
    last,
    close: pricesNow[end],
    peakDate: dates[high],
    peakPrice: pricesNow[high],
    peakDays: day(last) - day(dates[high]),
    drawdown,
    weekPeakDate: dates[week],
    weekPeakPrice: pricesNow[week],
    weekDrawdown: change(series[week], series[end]),
    weekDays: day(last) - day(dates[week]),
    threshold: threshold ?? Math.abs(drawdown),
    events,
    stats,
    points,
    recoveryMedian: recoveryMedian(events),
    additional: summarize(events.map((e) => e.additional)),
    incomplete: events.filter((e) => e.recoveryDate === null).length,
  }
}
export type Analysis = ReturnType<typeof analyzeDrawdown>

// Slice the data before computing *any* peak, threshold, split or outcome.
// The selected date may be a holiday; use the last available session before it.
export function analyzeMarketDrawdown(
  market: Market,
  id: string,
  asOf: string,
  threshold?: number,
) {
  const instrument = market.instruments[id]
  if (
    !instrument ||
    !/^\d{4}-\d\d-\d\d$/.test(asOf) ||
    !Number.isFinite(day(asOf)) ||
    new Date(asOf).toISOString().slice(0, 10) !== asOf ||
    asOf > market.asOf
  )
    throw Error('종목과 분석 기준일을 확인해 주세요.')
  const until = (series: Record<string, string>) =>
    Object.fromEntries(Object.entries(series).filter(([d]) => d <= asOf))
  const result = analyzeDrawdown(
    { prices: until(instrument.prices), splits: until(instrument.splits) },
    threshold,
  )
  const missing = (d: string) =>
    d >= result.first && d <= asOf && !instrument.prices[d]
  const gap =
    market.sessions?.find(missing) ??
    Object.values(market.instruments)
      .map((a) => Object.keys(a.prices).find(missing))
      .find(Boolean)
  if (gap)
    throw Error(
      id + '의 ' + gap + ' 종가가 없습니다. 하락 통계를 계산하지 않았습니다.',
    )
  if (day(asOf) - day(result.last) > 7)
    throw Error(
      result.last +
        ' 이후 기준일까지 공백이 7일을 넘습니다. 관측 내역을 확인해 주세요.',
    )
  for (let i = 1; i < result.points.length; i++) {
    if (day(result.points[i].date) - day(result.points[i - 1].date) > 7)
      throw Error(
        result.points[i].date +
          ' 전 거래일 공백이 7일을 넘습니다. 관측 내역을 확인해 주세요.',
      )
  }
  return result
}
