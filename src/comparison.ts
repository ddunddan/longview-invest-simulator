import { Decimal } from 'decimal.js'
import { analyzeDrawdown, moveMonths } from './drawdown.ts'
import type { Market } from './market.ts'

export type ComparisonMode = 'common' | 'individual'
export const windows = [1, 3, 5, 10, 30] as const
const D = Decimal.clone({ precision: 100, rounding: Decimal.ROUND_HALF_EVEN })
const days = (a: string, b: string) =>
  (Date.parse(b) - Date.parse(a)) / 86400000

// Prices are raw USD closes. Do not derive the first price from a later split
// basis or intersect away missing sessions inside the comparison interval.
export function compareAssets(
  market: Market,
  ids: string[],
  mode: ComparisonMode,
  asOf: string,
  years: number,
) {
  if (
    !['common', 'individual'].includes(mode) ||
    !windows.some((n) => n === years) ||
    !/^\d{4}-\d\d-\d\d$/.test(asOf) ||
    !Number.isFinite(Date.parse(asOf)) ||
    new Date(asOf).toISOString().slice(0, 10) !== asOf ||
    asOf > market.asOf
  )
    throw Error('비교 기간과 자료 기준일을 확인해 주세요.')
  if (
    ids.length < 2 ||
    ids.length > 5 ||
    new Set(ids).size !== ids.length ||
    ids.some((id) => !Object.hasOwn(market.instruments, id))
  )
    throw Error('서로 다른 종목을 2~5개 선택해 주세요.')
  const universe = new Set(market.sessions)
  for (const item of Object.values(market.instruments))
    for (const d of Object.keys(item.prices)) universe.add(d)
  const calendar = [...universe].filter((d) => d <= asOf).sort()
  const bounds = ids.map((id) => {
    const asset = market.instruments[id]
    const eligible = calendar.filter((d) => Object.hasOwn(asset.prices, d))
    if (!eligible.length) throw Error(id + '의 기준일 이전 종가가 없습니다.')
    return { id, asset, first: eligible[0], last: eligible.at(-1)! }
  })
  const start = bounds
    .map((b) => b.first)
    .sort()
    .at(-1)!
  const end = bounds.map((b) => b.last).sort()[0]
  const paths: Record<string, { date: string; value: number }[]> = {}
  const rows = bounds.map(({ id, asset, first, last }) => {
    const until = mode === 'common' ? end : last
    const cutoff = moveMonths(until, -12 * years)
    const begin = mode === 'common' ? start : first
    const dates = calendar.filter(
      (d) => d >= cutoff && d >= begin && d <= until,
    )
    if (dates.length < 2)
      throw Error(
        mode === 'common'
          ? '공통 거래일이 2일 미만입니다. 종목별 기간으로 전환해 보세요.'
          : id + '의 관측 종가가 2개 미만입니다.',
      )
    const prices: Record<string, string> = {}
    const splits: Record<string, string> = {}
    let shares = new D(1)
    for (const [i, d] of dates.entries()) {
      if (!Object.hasOwn(asset.prices, d))
        throw Error(id + '의 ' + d + ' 종가가 빠져 비교를 중단했습니다.')
      if (i && days(dates[i - 1], d) > 7)
        throw Error(id + '의 ' + d + ' 이전 관측 공백이 7일을 넘습니다.')
      prices[d] = asset.prices[d]
      if (asset.splits[d]) {
        splits[d] = asset.splits[d]
        if (i) shares = shares.times(splits[d])
      }
    }
    const a = analyzeDrawdown({ prices, splits }, 0)
    const length = days(a.first, a.last)
    const growth = shares.times(prices[a.last]).div(prices[a.first])
    const priceReturn = growth.minus(1).toNumber()
    const cagr =
      length < 365
        ? null
        : growth.pow(new D(365).div(length)).minus(1).toNumber()
    if (
      !Number.isFinite(priceReturn) ||
      (cagr !== null && !Number.isFinite(cagr))
    )
      throw Error('수익률 표시 범위를 벗어났습니다.')
    const startPrice = a.points[0].price
    paths[id] = a.points.map((p) => ({
      date: p.date,
      value: (p.price / startPrice) * 100,
    }))
    if (paths[id].some((p) => !Number.isFinite(p.value)))
      throw Error('가격 표시 범위를 벗어났습니다.')
    return {
      id,
      first: a.first,
      last: a.last,
      count: dates.length,
      startPrice,
      endPrice: a.close,
      priceReturn,
      cagr,
      maxDrawdown: Math.min(...a.points.map((p) => p.drop)),
      drawdown: a.drawdown,
      peakDate: a.peakDate,
      peakDays: a.peakDays,
      weekDrawdown: a.weekDrawdown,
      weekDays: a.weekDays,
    }
  })
  return { rows, paths }
}
export type Comparison = ReturnType<typeof compareAssets>
