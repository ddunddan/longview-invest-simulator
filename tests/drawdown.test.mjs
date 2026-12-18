import assert from 'node:assert/strict'
import test from 'node:test'
import {
  analyzeDrawdown,
  analyzeMarketDrawdown,
  recoveryMedian,
} from '../src/drawdown.ts'

function instrument(prices, splits = {}, adjusted = prices, dividends = []) {
  return { prices, splits, adjusted, dividends }
}

function approx(actual, expected) {
  assert.equal(typeof actual, 'number')
  assert.ok(
    Math.abs(actual - expected) <= 1e-12,
    `Expected ${expected}, received ${actual}`,
  )
}

function returns(actual, expected) {
  assert.equal(actual.length, expected.length)
  for (const [index, value] of expected.entries()) {
    if (value === null) assert.equal(actual[index], null)
    else approx(actual[index], value)
  }
}

test('uses the latest share basis, ignores dividends, and excludes the 364th prior day from the 52-week view', () => {
  const prices = {
    '2025-12-31': '90',
    '2023-12-29': '360',
    '2024-07-01': '240',
    '2024-12-31': '360',
    '2025-01-01': '390',
    '2025-01-02': '300',
    '2025-06-02': '100',
  }
  const splits = { '2024-07-01': '2', '2025-06-02': '3' }
  const adjusted = Object.fromEntries(
    Object.keys(prices).map((date) => [date, '1']),
  )
  const dividends = [
    { date: '2025-01-02', payDate: '2025-06-02', perShare: '10' },
  ]
  const result = analyzeDrawdown(
    instrument(prices, splits, adjusted, dividends),
  )
  assert.equal(result.first, '2023-12-29')
  assert.equal(result.last, '2025-12-31')
  // The comparable closes are 60, 80, 120, 130, 100, 100, and 90 in date order.
  approx(result.close, 90)
  assert.equal(result.peakDate, '2025-01-01')
  approx(result.peakPrice, 130)
  assert.equal(result.peakDays, 364)
  approx(result.drawdown, -4 / 13)
  assert.equal(result.weekPeakDate, '2025-06-02')
  approx(result.weekPeakPrice, 100)
  approx(result.weekDrawdown, -0.1)
  approx(result.threshold, 4 / 13)
  assert.equal(result.events.length, 1)
  const [event] = result.events
  assert.equal(event.hitDate, '2025-12-31')
  assert.equal(event.lowDate, '2025-12-31')
  approx(event.hitDrop, -4 / 13)
  approx(event.additional, 0)
  assert.equal(event.recoveryDate, null)
  assert.equal(event.recoveryDays, null)
  assert.equal(event.observedDays, 0)
  assert.deepEqual(event.returns, [null, null, null])
})

test('a price at exactly 363 days before the last session remains in the 52-week window', () => {
  const result = analyzeDrawdown(
    instrument({
      '2024-01-01': '400',
      '2025-01-01': '300',
      '2025-01-02': '200',
      '2025-05-01': '150',
      '2025-12-31': '100',
    }),
  )
  assert.equal(result.weekPeakDate, '2025-01-02')
  approx(result.weekDrawdown, -0.5)
})

test('includes the clamped 30-year boundary on a leap-day observation', () => {
  const result = analyzeDrawdown(
    instrument({
      '1994-02-25': '400',
      '1994-02-28': '200',
      '1994-03-01': '100',
      '2024-02-29': '150',
    }),
  )
  assert.equal(result.first, '1994-02-28')
  assert.equal(result.peakDate, '1994-02-28')
  approx(result.peakPrice, 200)
  approx(result.drawdown, -0.25)
})

test('counts first hits once, recovers on an equal close, and keeps unrecovered events and valid horizons', () => {
  const result = analyzeDrawdown(
    instrument({
      '2018-01-30': '100',
      '2018-01-31': '100',
      '2018-02-01': '94',
      '2018-02-05': '90',
      '2018-02-06': '75',
      '2018-02-07': '75',
      '2018-02-08': '95',
      '2018-02-09': '85',
      '2018-02-12': '100',
      '2018-02-13': '92',
      '2018-02-14': '100',
      '2018-08-06': '108',
      '2019-02-05': '81',
      '2019-08-05': '81',
      '2020-02-05': '108',
      '2021-02-05': '90',
      '2021-05-06': '84',
      '2021-08-05': '81',
      '2021-08-06': '84',
    }),
    0.1,
  )
  assert.equal(result.peakDate, '2020-02-05')
  assert.equal(result.events.length, 3)
  const first = result.events.find((event) => event.hitDate === '2018-02-05')
  const second = result.events.find((event) => event.hitDate === '2019-02-05')
  const unresolved = result.events.find(
    (event) => event.hitDate === '2021-02-05',
  )
  assert.ok(first && second && unresolved)

  assert.equal(first.peakDate, '2018-01-31')
  approx(first.hitDrop, -0.1)
  assert.equal(first.lowDate, '2018-02-06')
  approx(first.additional, -1 / 6)
  assert.equal(first.recoveryDate, '2018-02-12')
  assert.equal(first.recoveryDays, 7)
  assert.equal(first.observedDays, 7)
  returns(first.returns, [0.2, -0.1, 0])

  assert.equal(second.peakDate, '2018-08-06')
  approx(second.hitDrop, -0.25)
  assert.equal(second.lowDate, '2019-02-05')
  approx(second.additional, 0)
  assert.equal(second.recoveryDate, '2020-02-05')
  assert.equal(second.recoveryDays, 365)
  assert.equal(second.observedDays, 365)
  returns(second.returns, [0, 1 / 3, null])

  assert.equal(unresolved.peakDate, '2020-02-05')
  assert.equal(unresolved.lowDate, '2021-08-05')
  approx(unresolved.additional, -0.1)
  assert.equal(unresolved.recoveryDate, null)
  assert.equal(unresolved.recoveryDays, null)
  assert.equal(unresolved.observedDays, 182)
  returns(unresolved.returns, [-0.1, null, null])
  assert.equal(result.recoveryMedian, 365)

  assert.equal(result.stats.length, 3)
  const [sixMonths, oneYear, threeYears] = result.stats
  assert.equal(sixMonths.n, 3)
  approx(sixMonths.median, 0)
  approx(sixMonths.min, -0.1)
  approx(sixMonths.max, 0.2)
  assert.equal(sixMonths.positive, 1)
  assert.equal(oneYear.n, 2)
  approx(oneYear.median, 7 / 60)
  approx(oneYear.min, -0.1)
  approx(oneYear.max, 1 / 3)
  assert.equal(oneYear.positive, 1)
  assert.deepEqual(threeYears, { n: 1, median: 0, min: 0, max: 0, positive: 0 })
})

test('adds calendar months with end-of-month clamping and advances to the next priced session', () => {
  const result = analyzeDrawdown(
    instrument({
      '2017-08-29': '200',
      '2017-08-31': '180',
      '2018-02-27': '100',
      '2018-02-28': '144',
      '2018-03-01': '162',
      '2018-08-30': '170',
      '2018-09-04': '216',
      '2020-08-31': '180',
    }),
    0.1,
  )
  const event = result.events.find((item) => item.hitDate === '2017-08-31')
  assert.ok(event)
  // Targets are Feb 28, Aug 31, and Aug 31. The 1-year target takes Sep 4.
  returns(event.returns, [-0.2, 0.2, 0])
})

test('zero threshold returns an empty sample even if the instrument fell before reaching a new high', () => {
  const result = analyzeDrawdown(
    instrument({
      '2024-01-31': '100',
      '2024-02-29': '50',
      '2024-03-28': '110',
    }),
  )
  approx(result.drawdown, 0)
  approx(result.threshold, 0)
  assert.equal(result.peakDays, 0)
  assert.deepEqual(result.events, [])
  assert.equal(result.recoveryMedian, null)
  assert.deepEqual(
    result.stats,
    Array.from({ length: 3 }, () => ({
      n: 0,
      median: null,
      min: null,
      max: null,
      positive: 0,
    })),
  )
})

test('Kaplan-Meier median retains unrecovered cases in the risk set through their final day', () => {
  const recovered = (day) => ({ observedDays: day, recoveryDays: day })
  const censored = (day) => ({ observedDays: day, recoveryDays: null })

  assert.equal(recoveryMedian([]), null)
  // One recovery leaves exactly half of the original risk set unrecovered.
  assert.equal(recoveryMedian([recovered(10), censored(20)]), 10)
  // At day 10, three cases are still at risk. Same-day censoring leaves the
  // recovery probability at 1/3, so the median is still unobserved.
  assert.equal(
    recoveryMedian([censored(5), recovered(10), censored(10), censored(15)]),
    null,
  )
  // The survival estimate falls from 3/4 to 3/8 at the second recovery.
  assert.equal(
    recoveryMedian([
      censored(5),
      recovered(10),
      censored(10),
      recovered(20),
      censored(30),
    ]),
    20,
  )
})

test('replaying as of a weekend cannot see the later trough, split, recovery or following high', () => {
  const past = { '2025-01-02': '100', '2025-01-03': '90' }
  const future = { '2025-01-06': '30', '2025-01-07': '51' }
  const market = {
    asOf: '2025-01-07',
    instruments: {
      A: instrument({ ...past, ...future }, { '2025-01-06': '2' }),
    },
  }
  const history = analyzeMarketDrawdown(market, 'A', '2025-01-05')
  assert.deepEqual(history, analyzeDrawdown(instrument(past)))
  assert.equal(history.last, '2025-01-03')
  assert.equal(history.events[0].additional, 0)
  assert.equal(history.recoveryMedian, null)
  assert.equal(history.close, 90)
  const later = analyzeMarketDrawdown(market, 'A', '2025-01-07', 0.1)
  assert.equal(later.events[0].hitDate, history.events[0].hitDate)
  assert.equal(later.events[0].lowDate, '2025-01-06')
  assert.equal(later.recoveryMedian, 4)
  approx(later.additional.min, -1 / 3)
  assert.equal(later.events[0].hitPrice, 45)
})
test('gaps cannot silently become a rebound or later observation', () => {
  const market = {
    asOf: '2025-02-12',
    instruments: { A: instrument({ '2025-02-03': '100', '2025-02-05': '80' }) },
  }
  const more = instrument({
    '2025-02-03': '100',
    '2025-02-04': '95',
    '2025-02-05': '80',
  })
  assert.throws(
    () =>
      analyzeMarketDrawdown(
        { ...market, sessions: Object.keys(more.prices) },
        'A',
        market.asOf,
      ),
    /2025-02-04/,
  )
  assert.throws(
    () =>
      analyzeMarketDrawdown(
        { ...market, instruments: { ...market.instruments, B: more } },
        'A',
        market.asOf,
      ),
    /2025-02-04/,
  )
  const gap = instrument({ '2025-02-03': '100', '2025-02-12': '78' })
  assert.throws(
    () =>
      analyzeMarketDrawdown(
        { ...market, instruments: { A: gap } },
        'A',
        market.asOf,
      ),
    /공백/,
  )
})
test('invalid prices, dates, event ratios and thresholds are rejected', () => {
  const valid = instrument({ '2024-03-01': '100' })
  for (const limit of [-1, 1, NaN, Infinity])
    assert.throws(() => analyzeDrawdown(valid, limit))
  for (const p of ['', '0', '-1', 'Infinity', 'NaN'])
    assert.throws(() => analyzeDrawdown(instrument({ '2024-03-01': p })))
  for (const prices of [{}, { '2024-02-31': '100' }])
    assert.throws(() => analyzeDrawdown(instrument(prices)))
  assert.throws(() =>
    analyzeDrawdown(instrument(valid.prices, { '2024-03-04': '2' })),
  )
  assert.throws(() =>
    analyzeDrawdown(instrument(valid.prices, { '2024-03-01': '0' })),
  )
})

test('a missing close on the requested session is not treated as a day off', () => {
  const A = instrument({
    '2025-01-02': '100',
    '2025-01-03': '90',
    '2025-01-07': '95',
  })
  const market = { asOf: '2025-01-07', instruments: { A } }
  const sessions = ['2025-01-02', '2025-01-03', '2025-01-06', '2025-01-07']
  const B = instrument({ '2025-01-06': '40' })
  for (const data of [
    { ...market, sessions },
    { ...market, instruments: { A, B } },
  ]) {
    assert.equal(
      analyzeMarketDrawdown(data, 'A', '2025-01-05').last,
      '2025-01-03',
    )
    assert.throws(
      () => analyzeMarketDrawdown(data, 'A', '2025-01-06'),
      /2025-01-06 종가/,
    )
  }
})
test('an unverified long trailing gap is not a fresh price', () => {
  const A = instrument({ '2025-01-02': '100', '2025-01-03': '90' })
  const market = { asOf: '2025-01-13', instruments: { A } }
  assert.throws(() => analyzeMarketDrawdown(market, 'A', market.asOf), /공백/)
})
