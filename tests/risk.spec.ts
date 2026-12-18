import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// A synthetic weekday series, with no actual security data. The fall predates a
// split. A second crossing cannot occur until the earlier high has recovered.
function sample() {
  const prices: Record<string, string> = {}
  for (
    let t = Date.UTC(2023, 0, 2);
    t <= Date.UTC(2025, 0, 31);
    t += 86400000
  ) {
    const d = new Date(t)
    if ([0, 6].includes(d.getUTCDay())) continue
    const date = d.toISOString().slice(0, 10)
    prices[date] =
      date < '2023-02-01'
        ? '100'
        : date < '2023-02-06'
          ? '90'
          : date < '2023-02-07'
            ? '40'
            : date < '2023-02-10'
              ? '47'
              : date < '2024-12-23'
                ? '50'
                : '45'
  }
  return {
    source: '검산 전용 가상 종목',
    version: 1,
    asOf: '2025-01-31',
    instruments: {
      TEST: {
        prices,
        adjusted: prices,
        splits: { '2023-02-06': '2' },
        dividends: [],
      },
    },
  }
}
test('과거 기준일, 주식 분할과 미회복, 자료 공유 범위', async ({ page }) => {
  await page.goto('/#daily')
  await page.locator('.daily .figure').waitFor()
  await page.locator('input[type=file]').setInputFiles({
    name: 'test.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(sample())),
  })
  await expect(page.locator('.daily .names')).toContainText('TEST')
  await page.getByRole('button', { name: '하락 분석' }).click()
  await expect(page.getByLabel('분석 종목')).toHaveValue('TEST')
  const chart = page.getByRole('slider', { name: '일별 낙폭 탐색' })
  await expect(chart).toBeVisible()
  await expect(page.locator('.riskView .figure')).toHaveText('−10.00%')
  await expect(page.locator('.incident')).toHaveCount(2)
  await expect(page.locator('.ongoing')).toContainText('2024-12-23')
  await expect(page.locator('.riskMeasures')).toContainText('중앙값9일')
  await expect(page.locator('.outcomes tbody tr').first()).toContainText('1건')
  await page.locator('.incident summary').last().click()
  await expect(page.locator('.incident[open]')).toContainText('−11.11%')
  await expect(page.locator('.incident[open]')).toContainText('2023-02-06')
  await chart.press('Home')
  await expect(chart).toHaveAttribute('aria-valuetext', /2023-01-02/)
  await chart.press('ArrowRight')
  await expect(chart).toHaveAttribute('aria-valuetext', /2023-01-03/)
  await chart.press('End')
  await expect(chart).toHaveAttribute('aria-valuetext', /2025-01-31/)
  await page.getByLabel('기준일', { exact: true }).fill('2023-02-01')
  await expect(page.locator('.ongoing')).toContainText(
    '도달일 이후 종가가 없습니다',
  )
  await expect(page.locator('.riskMeasures > div').nth(1)).toContainText('—')
  await expect(page.locator('.incident summary b').last()).toHaveText('—')
  await page.getByLabel('기준일', { exact: true }).fill('2023-02-05')
  await expect(page.locator('.riskDateNote')).toContainText('2023-02-03')
  await expect(page.locator('.quoteDay')).toContainText('2023-02-03')
  await expect(page.locator('.quoteDay')).toContainText('$90.00')
  await expect(page.locator('.incident')).toHaveCount(1)
  await expect(page.locator('.riskMeasures')).toContainText('산출 불가')
  await expect(page.locator('.outcomes tbody tr').first()).toContainText('0건')
  await page.getByRole('button', { name: '−20%', exact: true }).click()
  await expect(page.locator('.riskEmpty')).toContainText('사례가 없습니다')
  await page.getByRole('button', { name: '같은 낙폭' }).click()
  await page.getByLabel('기준일', { exact: true }).fill('2023-02-10')
  await expect(page.locator('.riskEmpty')).toContainText('관측 고점')
  await page.getByRole('button', { name: '최근', exact: true }).click()
  await expect(page.locator('.incident')).toHaveCount(2)
  await page.getByRole('button', { name: '자료 안내' }).click()
  await expect(page.getByRole('dialog')).toContainText('Kaplan')
  const audit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  expect(
    audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([])
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: '일별 분석' }).click()
  await expect(page.locator('.daily .names')).toContainText('TEST')
})
test('하락 분석 직접 진입, 다중 종목 전환과 가상 포트폴리오 낙폭 유지', async ({
  page,
}) => {
  const workers: string[] = []
  page.on('worker', (w) => workers.push(w.url()))
  await page.goto('/#risk')
  await page.getByLabel('분석 종목').selectOption('LVC')
  await expect(page.getByLabel('분석 종목')).toHaveValue('LVC')
  await page.getByRole('button', { name: '−10%', exact: true }).click()
  await expect(page.locator('.riskReport')).toContainText('−10.00%')
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
  const summary = await page.locator('.riskReport').textContent()
  const chart = page.getByRole('slider', { name: '일별 낙폭 탐색' })
  await page.getByRole('button', { name: '1년', exact: true }).click()
  expect(Number(await chart.getAttribute('aria-valuemin'))).toBeGreaterThan(0)
  expect(await page.locator('.riskReport').textContent()).toBe(summary)
  expect(workers).toHaveLength(0)
  await page.getByRole('button', { name: '일별 분석' }).click()
  await expect(page.locator('.daily .figure')).toBeVisible()
  expect(workers).toHaveLength(1)
  await page.getByRole('button', { name: '투자 시뮬레이터' }).click()
  await page.getByRole('button', { name: '최대 하락률' }).click()
  await expect(page.getByText('낙폭이 컸던 구간')).toBeVisible()
  await page.getByText('평가액으로 돌아가기').click()
  await expect(page.locator('.receipt')).toBeVisible()
})

test('기준일 종가 누락과 휴장 가능일을 구분하고 날짜를 바꾸면 복구한다', async ({
  page,
}) => {
  await page.goto('/#risk')
  await page.getByLabel('분석 종목').waitFor()
  const source = sample()
  const prices = source.instruments.TEST.prices
  const sessions = Object.keys(prices)
  delete prices['2023-02-03']
  await page.locator('input[type=file]').setInputFiles({
    name: 'gap.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ ...source, sessions })),
  })
  await expect(page.getByLabel('분석 종목')).toHaveValue('TEST')
  const date = page.getByLabel('기준일', { exact: true })
  await date.fill('2023-02-03')
  await expect(page.getByRole('alert')).toContainText(
    '2023-02-03 종가가 없습니다',
  )
  await expect(page.locator('.riskReport')).toHaveCount(0)
  await date.fill('2023-01-29')
  await expect(page.locator('.riskDateNote')).toContainText('2023-01-27')
  await expect(page.locator('.quoteDay')).toContainText('2023-01-27')
})
