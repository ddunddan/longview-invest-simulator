import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

async function audit(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  expect(
    result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([])
}

// A synthetic SMH-labelled series that starts before the fund's inception
// date. No actual market data.
function earlySmh() {
  const prices: Record<string, string> = {}
  for (
    let t = Date.UTC(2011, 0, 3);
    t <= Date.UTC(2013, 0, 31);
    t += 86400000
  ) {
    const d = new Date(t)
    if ([0, 6].includes(d.getUTCDay())) continue
    prices[d.toISOString().slice(0, 10)] = (40 + (t % 7)).toFixed(2)
  }
  return {
    source: '검산 전용 가상 종목',
    version: 1,
    asOf: '2013-01-31',
    instruments: {
      SMH: { prices, adjusted: prices, splits: {}, dividends: [] },
    },
  }
}

test('테마 전환, 공식 자료 기준일, 없는 테마와 접근성', async ({
  page,
}, info) => {
  await page.goto('/')
  await page.getByRole('button', { name: '테마 탐색' }).click()
  await expect(page).toHaveURL(/#themes$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('테마 탐색')
  await expect(page.getByRole('button', { name: '테마 탐색' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(
    page.getByRole('button', { name: '투자 시뮬레이터' }),
  ).toHaveAttribute('aria-pressed', 'false')
  const picker = page.getByRole('group', { name: '테마 선택' })
  await expect(picker.getByRole('button')).toHaveCount(12)
  await expect(page.locator('.fundCard')).toHaveCount(3)
  await expect(page.locator('.priceNotice')).toContainText('표시하지 않습니다')

  // Keyboard selection updates the address without reloading the page.
  await picker.getByRole('button', { name: /반도체/ }).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#themes\/semiconductor$/)
  await expect(page.locator('#theme-title')).toHaveText('반도체')
  const smh = page.getByRole('article', { name: /SMH/ })
  await expect(smh).toContainText('0.35%')
  await expect(smh).toContainText('2011.12.20')
  await expect(smh).toContainText('2026.12.17')
  await expect(
    smh.getByRole('link', { name: /운용사 페이지/ }),
  ).toHaveAttribute('href', /^https:\/\/www\.vaneck\.com\//)
  await expect(smh).toContainText('0.03%')
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())
  await page.screenshot({ path: 'docs/themes-' + info.project.name + '.png' })
  await audit(page)

  await page.goto('/#themes/datacenter')
  const dtcr = page.getByRole('article', { name: /DTCR/ })
  await expect(dtcr).toContainText('2024.04.01')
  await expect(dtcr).toContainText('VPN')

  await page.goto('/#themes/aquaculture')
  await expect(page.locator('.fundCard')).toHaveCount(0)
  await expect(page.locator('.noFund')).toContainText(
    '적합한 미국 상장 ETF가 없습니다',
  )
  await expect(page.locator('.noFund')).toContainText('FISN')
  await expect(page.locator('.noFund')).toContainText('KSEA')
  await expect(page.locator('.priceNotice')).toHaveCount(0)
  await expect(
    picker.getByRole('button', { name: /수산·양식/ }),
  ).toBeInViewport()
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
  ).toBe(false)
  await audit(page)

  await page.getByRole('button', { name: '선정 기준과 한계' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Rule 6c-11')
  await expect(dialog).toContainText('청산된 테마 ETF')
  await audit(page)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})

test('테마 종목을 하락 분석으로 넘기고 설정일 이전 자료를 경고한다', async ({
  page,
}) => {
  await page.goto('/#themes/semiconductor')
  await page
    .getByRole('article', { name: /SMH/ })
    .getByRole('button', { name: '하락 분석에서 열기' })
    .click()
  await expect(page).toHaveURL(/#risk$/)
  const notice = page.locator('.focusNotice')
  await expect(notice).toContainText('SMH 자료가 가상 예시 자료에 없습니다')
  await expect(page.locator('.riskView .figure')).toBeVisible()

  await page.locator('input[type=file]').setInputFiles({
    name: 'smh.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(earlySmh())),
  })
  await expect(page.getByLabel('분석 종목')).toHaveValue('SMH')
  await expect(notice).toContainText('SMH 자료를 분석합니다')
  await expect(notice).toContainText('2011-12-20')
  await expect(notice).toContainText('2011-01-03')
  await audit(page)

  await notice.getByRole('button', { name: '선택 해제' }).click()
  await expect(notice).toHaveCount(0)
})
