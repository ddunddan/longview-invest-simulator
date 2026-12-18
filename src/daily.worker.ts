import { backtest, type Market, type Strategy } from './market.ts'
let market: Market
self.onmessage = ({ data }: { data: { market?: Market; plan: Strategy } }) => {
  try {
    if (data.market) market = data.market
    self.postMessage({ result: backtest(market, data.plan) })
  } catch (e) {
    self.postMessage({
      error: e instanceof Error ? e.message : '계산할 수 없는 자료입니다.',
    })
  }
}
