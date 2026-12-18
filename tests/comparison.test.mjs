import test from 'node:test'
import assert from 'node:assert/strict'
import { compareAssets } from '../src/comparison.ts'

const asset = (prices, splits = {}) => ({
  prices,
  splits,
  adjusted: prices,
  dividends: [],
})
function fixture() {
  const A = asset(
    {
      '2025-01-02': '100',
      '2025-01-03': '110',
      '2025-01-06': '55',
      '2025-01-07': '44',
      '2025-01-08': '130',
    },
    { '2025-01-06': '2', '2025-01-08': '0.5' },
  )
  const B = asset({
    '2025-01-03': '200',
    '2025-01-06': '50',
    '2025-01-07': '100',
  })
  return { asOf: '2025-01-08', instruments: { A, B } }
}
test('comparison excludes future splits and treats identical peaks and short periods consistently', () => {
  const m = fixture()
  const {
    rows: [a, b],
    paths,
  } = compareAssets(m, ['A', 'B'], 'common', m.asOf, 30)
  assert.equal(a.first, '2025-01-03')
  assert.equal(a.last, '2025-01-07')
  assert.equal(a.peakDate, '2025-01-06')
  assert.equal(a.startPrice, 55)
  assert.deepEqual(
    paths.A.map((p) => p.value),
    [100, 100, 80],
  )
  assert.equal(a.maxDrawdown, -0.2)
  assert.equal(a.cagr, null)
  assert.equal(b.drawdown, -0.5)
  assert.equal(b.maxDrawdown, -0.75)
  const own = compareAssets(m, ['A', 'B'], 'individual', m.asOf, 30)
  assert.equal(own.rows[0].priceReturn, 0.3)
  assert.equal(own.rows[0].maxDrawdown, -0.2)
  assert.equal(own.rows[1].count, 3)
  assert.equal(own.rows[0].count, 5)
  assert.deepEqual(
    compareAssets(m, ['A', 'B'], 'common', '2025-01-07', 30).rows,
    [a, b],
  )
})
test('comparison does not erase a missing trading day by intersecting arrays', () => {
  const m = fixture()
  delete m.instruments.B.prices['2025-01-06']
  for (const mode of ['common', 'individual'])
    assert.throws(
      () => compareAssets(m, ['A', 'B'], mode, m.asOf, 1),
      /2025-01-06/,
    )
  delete m.instruments.A.prices['2025-01-06']
  delete m.instruments.A.splits['2025-01-06']
  m.sessions = ['2025-01-06']
  assert.throws(
    () => compareAssets(m, ['A', 'B'], 'common', m.asOf, 1),
    /2025-01-06/,
  )
})
test('invalid comparison parameters and non-overlapping periods are explicitly rejected', () => {
  const m = fixture()
  for (const ids of [[], ['A'], ['A', 'A'], ['A', 'BAD'], ['A', 'constructor']])
    assert.throws(() => compareAssets(m, ids, 'common', m.asOf, 1))
  for (const asOf of ['2024-02-30', '2025-01-09', '2024-12-31'])
    assert.throws(() => compareAssets(m, ['A', 'B'], 'common', asOf, 1))
  for (const years of [0, 2, 31, NaN])
    assert.throws(() => compareAssets(m, ['A', 'B'], 'common', m.asOf, years))
  m.instruments.C = asset({ '2024-10-01': '1', '2024-10-03': '2' })
  assert.throws(
    () => compareAssets(m, ['A', 'C'], 'common', m.asOf, 30),
    /공통 거래일/,
  )
  assert.equal(
    compareAssets(m, ['A', 'C'], 'individual', m.asOf, 30).rows[1].priceReturn,
    1,
  )
})
