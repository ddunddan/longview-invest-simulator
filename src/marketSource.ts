import {
  coverage,
  shift,
  parseMarket,
  type Market,
  type Strategy,
} from './market.ts'
export const privateHost = location.origin === 'http://127.0.0.1:4181'

export async function loadMarket(file?: File) {
  if (file && file.size > 25 * 1024 * 1024)
    throw Error('파일은 최대 25MB까지 불러올 수 있습니다.')
  const local = !file && privateHost
  const example = !file && !local
  let m: Market
  if (file) m = JSON.parse(await file.text())
  else if (local) {
    const response = await fetch('/private-market', {
      cache: 'no-store',
      headers: { 'X-Longviewbird-Local': '1' },
    })
    if (!response.ok)
      throw Error('로컬 자료를 읽지 못했습니다. 파일을 직접 선택해 주세요.')
    m = await response.json()
  } else
    m = {
      source: '가상 주가 · 미국 연준 H.10 환율',
      asOf: '',
      version: 1,
      fx: {},
      instruments: {},
    }
  if (
    !m ||
    typeof m !== 'object' ||
    Array.isArray(m) ||
    m.version !== 1 ||
    typeof m.instruments !== 'object' ||
    !m.instruments ||
    Array.isArray(m.instruments)
  )
    throw Error('Longviewbird 일별 자료 v1 파일을 선택해 주세요.')
  const fed = example || m.fx === undefined
  let fxLast = ''
  if (fed) {
    const res = await fetch('/h10-krw.json')
    if (!res.ok) throw Error('연준 기준환율을 불러올 수 없습니다.')
    const rates = await res.json()
    m.fx = rates.fx
    fxLast = rates.last
  }
  if (example) {
    m.asOf = fxLast
    const dates = Object.keys(m.fx)
      .filter((d) => d >= '2015-01-01')
      .sort()
    for (const [k, id] of ['LVA', 'LVB', 'LVC'].entries()) {
      const prices: Record<string, string> = {}
      const dividends: Market['instruments'][string]['dividends'] = []
      dates.forEach((date, i) => {
        if (k === 2 && date < '2021-01-01') return
        const price =
          (80 + 20 * k) *
          Math.exp(
            (0.00032 + k * 0.00006) * i +
              0.12 * Math.sin(i / 88 + k) +
              0.04 * Math.sin(i / 16 + k) +
              0.014 * Math.sin(i * 3.54) +
              0.009 * Math.sin(i * 1.45) -
              0.27 * Math.exp(-(((i - 1310) / 41) ** 2)),
          )
        prices[date] = price.toFixed(6)
        if (i % 63 === 0 && dates[i + 3])
          dividends.push({
            date,
            perShare: (price * 0.003).toFixed(6),
            payDate: dates[i + 3],
          })
      })
      // Independent price field for sample imports. The ledger consumes only raw prices.
      const adjusted: Record<string, string> = {}
      const payouts = new Map(
        dividends.map((d) => [d.date, Number(d.perShare)]),
      )
      let adjustment = 1
      const sessions = Object.keys(prices)
      for (let i = sessions.length - 1; i >= 0; i--) {
        const d = sessions[i]
        adjusted[d] = (Number(prices[d]) * adjustment).toFixed(8)
        if (i && payouts.has(d))
          adjustment *= 1 - payouts.get(d)! / Number(prices[sessions[i - 1]])
      }
      m.instruments[id] = { prices, adjusted, splits: {}, dividends }
    }
  }
  parseMarket(m)
  const tickers = Object.keys(m.instruments)
  const ids =
    local && m.instruments.VOO && m.instruments.QQQ
      ? ['VOO', 'QQQ']
      : tickers.slice(0, example ? 2 : 1)
  const weights =
    ids.length === 1 ? { [ids[0]]: 100 } : { [ids[0]]: 60, [ids[1]]: 40 }
  const initialPlan: Strategy = {
    weights,
    initial: 10000000,
    monthly: 500000,
    fixed: false,
    ...range(m, ids),
  }
  return { market: m, initialPlan, example, local, fed, fxLast }
}

export function range(market: Market, ids: string[], months = 360) {
  const period = coverage(market, ids)
  const end = period.end
  const start = shift(end, -months)
  return { start: start < period.start ? period.start : start, end }
}
