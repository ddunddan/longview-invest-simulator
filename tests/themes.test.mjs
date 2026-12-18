import assert from 'node:assert/strict'
import test from 'node:test'
import {
  age,
  checkedAt,
  findFund,
  funds,
  themes,
  usd,
} from '../src/themeCatalog.ts'

const iso = /^\d{4}-\d{2}-\d{2}$/
function date(value, label) {
  assert.match(value, iso, label)
  assert.equal(
    new Date(value + 'T00:00:00Z').toISOString().slice(0, 10),
    value,
    label + ' must be a real calendar date',
  )
  assert.ok(value <= checkedAt, label + ' cannot be after the check date')
}
function https(url, label) {
  const parsed = new URL(url)
  assert.equal(parsed.protocol, 'https:', label)
}

test('요청한 12개 테마를 모두 다루고 순서와 식별자가 고유하다', () => {
  assert.deepEqual(
    themes.map((t) => t.name),
    [
      '항공우주·방산',
      '반도체',
      '데이터센터',
      'AI',
      '바이오',
      '생활필수품',
      '금융',
      '에너지',
      '수산·양식',
      '농업',
      '물',
      '운송',
    ],
  )
  assert.equal(new Set(themes.map((t) => t.id)).size, themes.length)
  for (const t of themes) assert.match(t.id, /^[a-z]+$/)
})

test('테마당 ETF는 1~3개이고 없으면 이유와 근거를 함께 둔다', () => {
  for (const t of themes) {
    if (t.funds.length) {
      assert.ok(t.funds.length <= 3, t.name)
      assert.equal(t.none, undefined, t.name)
    } else {
      assert.ok(t.none, t.name + ' needs a reason')
      assert.ok(t.none.reason.length > 20)
      assert.ok(t.none.sources.length > 0)
      for (const [label, url] of t.none.sources) {
        assert.ok(label.trim(), 'source label')
        https(url, t.name)
      }
    }
  }
  assert.deepEqual(
    themes.filter((t) => !t.funds.length).map((t) => t.id),
    ['aquaculture'],
  )
})

test('ETF 사실 정보는 기준일과 출처를 갖고 선정 기준을 지킨다', () => {
  const tickers = funds.map((f) => f.ticker)
  assert.equal(new Set(tickers).size, tickers.length, 'ticker appears twice')
  for (const f of funds) {
    const label = f.ticker
    assert.match(f.ticker, /^[A-Z]{2,5}$/, label)
    assert.ok(f.name.endsWith('ETF'), label + ' name')
    https(f.source, label)
    date(f.inception, label + ' inception')
    assert.ok(f.expense > 0 && f.expense < 1, label + ' expense')
    assert.equal(
      Number(f.expense.toFixed(2)),
      f.expense,
      label + ' expense precision',
    )
    // Selection rule: at least 100 million dollars of net assets.
    assert.ok(f.assets.usdMillions >= 100, label + ' assets')
    date(f.assets.asOf, label + ' assets date')
    assert.ok(f.index.trim(), label + ' index')
    assert.ok(f.exposure.trim(), label + ' exposure')
    if (f.holdings) {
      assert.ok(Number.isInteger(f.holdings.count) && f.holdings.count > 0)
      date(f.holdings.asOf, label + ' holdings date')
    }
    if (f.spread) {
      assert.ok(f.spread.pct >= 0 && f.spread.pct < 1, label + ' spread')
      date(f.spread.asOf, label + ' spread date')
    }
    if (f.top) {
      date(f.top.asOf, label + ' top date')
      assert.equal(f.top.names.length, 3, label)
      const weights = f.top.names.map(([, w]) => w)
      for (const w of weights) assert.ok(w > 0 && w < 100, label)
      assert.deepEqual(
        weights,
        [...weights].sort((a, b) => b - a),
        label + ' top holdings must be sorted',
      )
      if (f.top.top10 !== undefined) {
        const top3 = weights.reduce((n, w) => n + w, 0)
        assert.ok(f.top.top10 >= top3 && f.top.top10 <= 100, label + ' top10')
      }
    }
    for (const h of f.history ?? []) {
      date(h.date, label + ' history')
      https(h.source, label + ' history source')
      assert.ok(h.text.trim())
    }
  }
})

test('운용사 기준 설정일 이전 날짜는 쓰지 않고 이름 변경을 기록한다', () => {
  assert.equal(findFund('SMH').inception, '2011-12-20')
  assert.equal(findFund('DTCR').history[0].date, '2024-04-01')
  assert.match(findFund('DTCR').history[0].text, /VPN/)
  assert.match(findFund('ARTY').history[0].text, /IRBO/)
  assert.equal(findFund('SOXX').history[0].date, '2021-06-21')
  assert.match(findFund('SOXX').history[0].text, /PHLX/)
  assert.equal(findFund('IYT').history[0].date, '2021-07-19')
  assert.match(findFund('IYT').history[0].text, /Dow Jones/)
  assert.equal(findFund('NONE'), undefined)
  assert.equal(findFund('SMH').theme.id, 'semiconductor')
})

test('순자산은 억 달러로, 이력은 확인일까지 채운 연수로 표시한다', () => {
  assert.equal(usd(11616), '116억 달러')
  assert.equal(usd(61750), '618억 달러')
  assert.equal(usd(5056.25), '50.6억 달러')
  assert.equal(usd(185), '1.9억 달러')
  assert.equal(usd(1000), '10억 달러')
  assert.equal(usd(9999), '100억 달러')
  assert.equal(age('2006-05-01', '2026-12-18'), 20)
  assert.equal(age('2011-12-20', '2026-12-18'), 14)
  assert.equal(age('2011-12-18', '2026-12-18'), 15)
  assert.equal(age('2024-02-29', '2025-02-28'), 0)
  assert.equal(age('2024-02-29', '2025-03-01'), 1)
})
