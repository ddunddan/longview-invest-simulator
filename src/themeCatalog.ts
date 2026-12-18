// Theme catalog. Product facts come from each issuer's official fund page,
// read on `checkedAt`; every figure keeps its own "as of" date. No prices,
// returns or drawdowns are stored here: those need a licensed market data feed.

export const checkedAt = '2026-12-18'

type Dated = { asOf: string }
export type Fund = {
  ticker: string
  name: string
  issuer: string
  exchange?: string
  inception: string
  /** Percent per year as printed by the issuer. */
  expense: number
  expenseNote?: string
  /** Net assets in millions of US dollars. */
  assets: Dated & { usdMillions: number; scope?: 'etf-class' }
  index: string
  weighting?: string
  holdings?: Dated & { count: number }
  top?: Dated & { names: [string, number][]; top10?: number }
  /** 30-day median bid/ask spread in percent, published under SEC Rule 6c-11. */
  spread?: Dated & { pct: number }
  exposure: string
  cautions: string[]
  history?: { date: string; text: string; source: string }[]
  source: string
}
export type Theme = {
  id: string
  name: string
  summary: string
  funds: Fund[]
  /** Why no product is listed. Required when `funds` is empty. */
  none?: { reason: string; nearby: string; sources: [string, string][] }
  note?: string
}

const ishares = 'iShares (BlackRock)'
const spdr = 'State Street'
const invesco = 'Invesco'
const vanguard = 'Vanguard'
const vaneck = 'VanEck'
const globalx = 'Global X'
const d17 = '2026-12-17'
const n30 = '2026-11-30'
const vanguardFee = 'Vanguard 공시 기준일 2025-12-19'

export const themes: Theme[] = [
  {
    id: 'aerospace',
    name: '항공우주·방산',
    summary: '항공기·엔진·부품 제조와 방위산업 기업에 투자합니다.',
    funds: [
      {
        ticker: 'ITA',
        name: 'iShares U.S. Aerospace & Defense ETF',
        issuer: ishares,
        exchange: 'Cboe BZX',
        inception: '2006-05-01',
        expense: 0.37,
        assets: { usdMillions: 11616, asOf: d17 },
        index: 'Dow Jones U.S. Select Aerospace & Defense Index',
        holdings: { count: 50, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['GE Aerospace', 21.51],
            ['RTX', 16.55],
            ['Boeing', 5.92],
          ],
          top10: 76.02,
        },
        spread: { pct: 0.04, asOf: d17 },
        exposure:
          '미국 항공우주·방산 기업 50곳으로 구성되며 상위 10개 비중이 76%입니다.',
        cautions: ['상위 두 종목 비중이 약 38%로 소수 대기업 영향이 큽니다.'],
        source:
          'https://www.ishares.com/us/products/239502/ishares-u-s-aerospace-defense-etf',
      },
      {
        ticker: 'XAR',
        name: 'State Street SPDR S&P Aerospace & Defense ETF',
        issuer: spdr,
        exchange: 'NYSE Arca',
        inception: '2011-09-28',
        expense: 0.35,
        expenseNote: '총보수(gross) 기준',
        assets: { usdMillions: 5056.25, asOf: d17 },
        index: 'S&P Aerospace & Defense Select Industry Index',
        weighting: '수정 균등가중',
        holdings: { count: 50, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['StandardAero', 3.38],
            ['Honeywell Aerospace', 3.38],
            ['TransDigm', 3.37],
          ],
          top10: 32.79,
        },
        spread: { pct: 0.13, asOf: d17 },
        exposure:
          '종목별 비중을 비슷하게 맞춰 중소형 부품·방산 기업 비중이 상대적으로 큽니다.',
        cautions: [
          '같은 테마라도 대형주 중심 ITA와 구성 방식이 달라 성과가 크게 다를 수 있습니다.',
        ],
        source:
          'https://www.ssga.com/us/en/intermediary/etfs/state-street-spdr-sp-aerospace-defense-etf-xar',
      },
      {
        ticker: 'PPA',
        name: 'Invesco Aerospace & Defense ETF',
        issuer: invesco,
        exchange: 'NYSE Arca',
        inception: '2005-10-26',
        expense: 0.58,
        assets: { usdMillions: 7320, asOf: d17 },
        index: 'SPADE Defense Index',
        holdings: { count: 68, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['GE Aerospace', 9.32],
            ['RTX', 9.23],
            ['Lockheed Martin', 8.9],
          ],
        },
        spread: { pct: 0.08, asOf: d17 },
        exposure:
          '미국 국방·군사·국토안보·정부 우주 사업 관련 기업을 담습니다.',
        cautions: ['세 상품 중 보수가 가장 높습니다.'],
        source:
          'https://www.invesco.com/us/en/financial-products/etfs/invesco-aerospace-defense-etf.html',
      },
    ],
  },
  {
    id: 'semiconductor',
    name: '반도체',
    summary: '반도체 설계·제조와 장비 기업에 투자합니다.',
    funds: [
      {
        ticker: 'SMH',
        name: 'VanEck Semiconductor ETF',
        issuer: vaneck,
        exchange: 'Nasdaq',
        inception: '2011-12-20',
        expense: 0.35,
        assets: { usdMillions: 61750, asOf: d17 },
        index: 'MVIS US Listed Semiconductor 25 Index',
        holdings: { count: 26, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['Nvidia', 15.18],
            ['TSMC', 9.4],
            ['Broadcom', 7.49],
          ],
          top10: 67.69,
        },
        spread: { pct: 0.03, asOf: d17 },
        exposure:
          '미국에 상장된 대형 반도체 기업 약 25곳에 집중합니다. TSMC·ASML 같은 해외 기업의 미국 상장 주식도 포함합니다.',
        cautions: [
          '한 종목 비중이 15%를 넘어 특정 기업 영향이 큽니다.',
          '운용사 기준 설정일 이전의 SMH 가격은 이 펀드의 성과가 아닙니다.',
        ],
        source:
          'https://www.vaneck.com/us/en/investments/semiconductor-etf-smh/',
      },
      {
        ticker: 'SOXX',
        name: 'iShares Semiconductor ETF',
        issuer: ishares,
        exchange: 'Nasdaq',
        inception: '2001-07-10',
        expense: 0.33,
        assets: { usdMillions: 45116, asOf: d17 },
        index: 'NYSE Semiconductor Index',
        holdings: { count: 30, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['AMD', 9.77],
            ['Broadcom', 9.53],
            ['Micron', 8.14],
          ],
          top10: 61.63,
        },
        spread: { pct: 0.01, asOf: d17 },
        exposure:
          '미국 상장 반도체 기업 30곳으로 구성되며 상위 10개 비중이 62%입니다.',
        cautions: [
          '업종 하나에 집중한 상품이라 경기와 재고 순환에 따라 변동이 큽니다.',
          '2021년 6월 이전 성과는 다른 이름과 지수로 운용된 기간입니다.',
        ],
        history: [
          {
            date: '2021-06-21',
            text: '이름이 iShares PHLX Semiconductor ETF에서 바뀌고, PHLX Semiconductor Sector Index 대신 ICE Semiconductor Index를 따르기 시작했습니다(운용사 공시상 예정일). 이 지수는 2023년 NYSE Semiconductor Index로 이름이 바뀌었습니다.',
            source:
              'https://www.sec.gov/Archives/edgar/data/1100663/000119312521126827/d82642d497.htm',
          },
        ],
        source:
          'https://www.ishares.com/us/products/239705/ishares-semiconductor-etf',
      },
    ],
  },
  {
    id: 'datacenter',
    name: '데이터센터',
    summary: '데이터센터·통신탑을 소유하거나 장비를 만드는 기업에 투자합니다.',
    funds: [
      {
        ticker: 'DTCR',
        name: 'Global X Data Center & Digital Infrastructure ETF',
        issuer: globalx,
        exchange: 'Nasdaq',
        inception: '2020-10-27',
        expense: 0.5,
        assets: { usdMillions: 1600, asOf: d17 },
        index: 'Solactive Data Center REITs & Digital Infrastructure Index',
        holdings: { count: 25, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['American Tower', 15.95],
            ['Equinix', 14.11],
            ['Digital Realty', 13.45],
          ],
          top10: 75.66,
        },
        spread: { pct: 0.04, asOf: d17 },
        exposure:
          '데이터센터·통신탑 리츠가 중심이고(부동산 67%) 서버·장비 등 정보기술 기업이 31%입니다(2026.11.30 기준). 해외 상장 기업도 포함합니다.',
        cautions: ['상위 4개 통신탑·데이터센터 리츠 비중이 55%입니다.'],
        history: [
          {
            date: '2024-04-01',
            text: '이름이 Global X Data Center REITs & Digital Infrastructure ETF에서 바뀌고 티커가 VPN에서 DTCR로 변경됐습니다. 이전 가격 자료는 VPN으로 기록됐을 수 있습니다.',
            source:
              'https://www.sec.gov/Archives/edgar/data/1432353/000093041325000420/c111468_ncsr-ixbrl.htm',
          },
        ],
        source: 'https://www.globalxetfs.com/funds/dtcr/',
      },
      {
        ticker: 'SRVR',
        name: 'Pacer Data & Infrastructure Real Estate ETF',
        issuer: 'Pacer',
        inception: '2018-05-15',
        expense: 0.49,
        assets: { usdMillions: 235.45, asOf: d17 },
        index: 'Solactive GPR Data & Infrastructure Real Estate Index',
        holdings: { count: 75, asOf: d17 },
        top: {
          asOf: '2026-12-18',
          names: [
            ['American Tower', 18.29],
            ['Equinix', 16.78],
            ['Digital Realty', 15.14],
          ],
          top10: 77.17,
        },
        spread: { pct: 0.18, asOf: d17 },
        exposure:
          '데이터·통신 인프라 부동산 기업을 담고, 운용사는 전력 생산과 연결 인프라까지 대상으로 설명합니다.',
        cautions: [
          '상위 3개 종목이 DTCR과 같아 두 상품을 함께 보유하면 노출이 크게 겹칩니다.',
          '운용 규모가 비교 상품보다 작습니다.',
        ],
        history: [
          {
            date: '2022-11-01',
            text: '추종 지수가 Solactive GPR Data & Infrastructure Real Estate Index로 바뀌었습니다. 이전 기간은 다른 지수를 따랐습니다.',
            source: 'https://www.paceretfs.com/products/srvr',
          },
          {
            date: '2025-08-29',
            text: '운용보수가 0.60%에서 0.49%로 인하됐습니다.',
            source: 'https://www.paceretfs.com/products/srvr',
          },
        ],
        source: 'https://www.paceretfs.com/products/srvr',
      },
    ],
  },
  {
    id: 'ai',
    name: 'AI',
    summary: '인공지능 개발·인프라·응용 기업에 투자합니다.',
    note: 'AI 상품의 상위 종목은 대형 기술주와 많이 겹칩니다. 이미 나스닥100·S&P500 상품을 보유했다면 중복 노출을 확인하세요.',
    funds: [
      {
        ticker: 'AIQ',
        name: 'Global X Artificial Intelligence & Technology ETF',
        issuer: globalx,
        exchange: 'Nasdaq',
        inception: '2018-05-11',
        expense: 0.68,
        assets: { usdMillions: 9410, asOf: d17 },
        index: 'Indxx Artificial Intelligence & Big Data Index',
        holdings: { count: 89, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['Palantir', 4.65],
            ['Anthropic', 3.89],
            ['SpaceX', 3.79],
          ],
          top10: 35.09,
        },
        spread: { pct: 0.04, asOf: d17 },
        exposure:
          'AI를 활용하는 소프트웨어·인터넷 기업과 AI 하드웨어 기업을 함께 담습니다.',
        cautions: [
          '상위 10개에 Microsoft·Meta·Amazon·Apple 등 대형 기술주가 포함됩니다.',
        ],
        source: 'https://www.globalxetfs.com/funds/aiq/',
      },
      {
        ticker: 'ARTY',
        name: 'iShares Future AI & Tech ETF',
        issuer: ishares,
        exchange: 'NYSE Arca',
        inception: '2018-06-26',
        expense: 0.47,
        assets: { usdMillions: 3126, asOf: d17 },
        index: 'Morningstar Global Artificial Intelligence Select Index (Net)',
        holdings: { count: 50, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['Broadcom', 5.77],
            ['AMD', 5.6],
            ['Micron', 4.47],
          ],
        },
        spread: { pct: 0.22, asOf: d17 },
        exposure:
          'AI 반도체·데이터 인프라·소프트웨어 기업 50곳 안팎에 투자합니다.',
        cautions: [
          '2024년 8월 이전 성과는 다른 이름과 지수로 운용된 기간입니다.',
        ],
        history: [
          {
            date: '2024-08-12',
            text: 'IRBO에서 ARTY로 이름·티커가 바뀌고, NYSE FactSet Global Robotics and Artificial Intelligence Index 대신 현재 지수를 따르기 시작했습니다.',
            source:
              'https://www.ishares.com/us/literature/product-brief/arty-product-brief.pdf',
          },
        ],
        source:
          'https://www.ishares.com/us/products/297905/ishares-future-ai-tech-etf',
      },
    ],
  },
  {
    id: 'biotech',
    name: '바이오',
    summary: '신약 개발과 생명공학 기업에 투자합니다.',
    funds: [
      {
        ticker: 'XBI',
        name: 'State Street SPDR S&P Biotech ETF',
        issuer: spdr,
        exchange: 'NYSE Arca',
        inception: '2006-01-31',
        expense: 0.35,
        expenseNote: '총보수(gross) 기준',
        assets: { usdMillions: 10487.71, asOf: d17 },
        index: 'S&P Biotechnology Select Industry Index',
        weighting: '수정 균등가중',
        holdings: { count: 165, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['Moderna', 2.52],
            ['Alkermes', 2.15],
            ['Biogen', 1.98],
          ],
          top10: 19.0,
        },
        spread: { pct: 0.03, asOf: d17 },
        exposure:
          '종목별 비중을 비슷하게 맞춰 중소형 바이오 기업 비중이 상대적으로 큽니다. 상위 10개 비중은 19%입니다.',
        cautions: ['개별 기업의 임상·허가 결과에 따라 변동이 클 수 있습니다.'],
        source:
          'https://www.ssga.com/us/en/intermediary/etfs/state-street-spdr-sp-biotech-etf-xbi',
      },
      {
        ticker: 'IBB',
        name: 'iShares Biotechnology ETF',
        issuer: ishares,
        exchange: 'Nasdaq',
        inception: '2001-02-05',
        expense: 0.44,
        assets: { usdMillions: 11812, asOf: d17 },
        index: 'NYSE Biotechnology Index',
        holdings: { count: 251, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['Amgen', 8.31],
            ['Gilead Sciences', 8.0],
            ['Vertex Pharmaceuticals', 7.35],
          ],
          top10: 51.43,
        },
        spread: { pct: 0.03, asOf: d17 },
        exposure: '대형 바이오 기업 비중이 커서 상위 10개가 51%를 차지합니다.',
        cautions: ['XBI와 이름은 비슷하지만 대형주 비중이 훨씬 큽니다.'],
        source:
          'https://www.ishares.com/us/products/239699/ishares-biotechnology-etf',
      },
    ],
  },
  {
    id: 'staples',
    name: '생활필수품',
    summary: '식품·음료·생활용품·대형 유통 기업에 투자합니다.',
    funds: [
      {
        ticker: 'XLP',
        name: 'State Street Consumer Staples Select Sector SPDR ETF',
        issuer: spdr,
        exchange: 'NYSE Arca',
        inception: '1998-12-16',
        expense: 0.08,
        expenseNote: '총보수(gross) 기준',
        assets: { usdMillions: 14960.17, asOf: d17 },
        index: 'Consumer Staples Select Sector Index',
        holdings: { count: 34, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['Walmart', 11.09],
            ['Costco', 9.37],
            ['Procter & Gamble', 8.28],
          ],
          top10: 63.82,
        },
        spread: { pct: 0.01, asOf: d17 },
        exposure: 'S&P 500에 속한 필수소비재 기업만 담습니다.',
        cautions: ['대형 유통 두 기업 비중이 약 20%입니다.'],
        source:
          'https://www.ssga.com/us/en/intermediary/etfs/state-street-consumer-staples-select-sector-spdr-etf-xlp',
      },
      {
        ticker: 'VDC',
        name: 'Vanguard Consumer Staples ETF',
        issuer: vanguard,
        exchange: 'NYSE Arca',
        inception: '2004-01-26',
        expense: 0.09,
        expenseNote: vanguardFee,
        assets: { usdMillions: 8400, asOf: n30, scope: 'etf-class' },
        index: 'MSCI US Investable Market Consumer Staples 25/50 Index',
        holdings: { count: 104, asOf: n30 },
        top: {
          asOf: n30,
          names: [
            ['Walmart', 14.52],
            ['Costco', 12.04],
            ['Procter & Gamble', 9.79],
          ],
        },
        spread: { pct: 0.04, asOf: d17 },
        exposure: '대형주와 함께 중소형 필수소비재 기업까지 담습니다.',
        cautions: ['상위 종목은 XLP와 대부분 겹칩니다.'],
        source:
          'https://advisors.vanguard.com/investments/products/vdc/vanguard-consumer-staples-etf',
      },
    ],
  },
  {
    id: 'financials',
    name: '금융',
    summary: '은행·보험·결제·자산운용 기업에 투자합니다.',
    funds: [
      {
        ticker: 'XLF',
        name: 'State Street Financial Select Sector SPDR ETF',
        issuer: spdr,
        exchange: 'NYSE Arca',
        inception: '1998-12-16',
        expense: 0.08,
        expenseNote: '총보수(gross) 기준',
        assets: { usdMillions: 49358.44, asOf: d17 },
        index: 'Financial Select Sector Index',
        holdings: { count: 77, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['Berkshire Hathaway', 13.81],
            ['JPMorgan Chase', 10.46],
            ['Visa', 9.45],
          ],
          top10: 57.67,
        },
        spread: { pct: 0.02, asOf: d17 },
        exposure:
          'S&P 500의 금융 기업으로 은행 외에 결제망·보험·지주회사를 포함합니다.',
        cautions: [
          '결제 기업 비중이 커서 전통 은행 업종과 움직임이 다를 수 있습니다.',
        ],
        source:
          'https://www.ssga.com/us/en/intermediary/etfs/state-street-financial-select-sector-spdr-etf-xlf',
      },
      {
        ticker: 'VFH',
        name: 'Vanguard Financials ETF',
        issuer: vanguard,
        exchange: 'NYSE Arca',
        inception: '2004-01-26',
        expense: 0.09,
        expenseNote: vanguardFee,
        assets: { usdMillions: 13300, asOf: n30, scope: 'etf-class' },
        index: 'MSCI US Investable Market Financials 25/50 Index',
        holdings: { count: 428, asOf: n30 },
        top: {
          asOf: n30,
          names: [
            ['JPMorgan Chase', 9.69],
            ['Berkshire Hathaway', 9.15],
            ['Visa', 8.27],
          ],
        },
        spread: { pct: 0.01, asOf: d17 },
        exposure: '중소형 은행과 보험사까지 400곳 이상을 담습니다.',
        cautions: ['상위 종목 구성은 XLF와 비슷합니다.'],
        source:
          'https://advisors.vanguard.com/investments/products/vfh/vanguard-financials-etf',
      },
    ],
  },
  {
    id: 'energy',
    name: '에너지',
    summary: '석유·가스 개발, 정제, 운송 기업에 투자합니다.',
    funds: [
      {
        ticker: 'XLE',
        name: 'State Street Energy Select Sector SPDR ETF',
        issuer: spdr,
        exchange: 'NYSE Arca',
        inception: '1998-12-16',
        expense: 0.08,
        expenseNote: '총보수(gross) 기준',
        assets: { usdMillions: 36433.12, asOf: d17 },
        index: 'Energy Select Sector Index',
        holdings: { count: 21, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['ExxonMobil', 23.3],
            ['Chevron', 18.28],
            ['ConocoPhillips', 7.18],
          ],
          top10: 78.18,
        },
        spread: { pct: 0.02, asOf: d17 },
        exposure: 'S&P 500의 석유·가스 기업 20여 곳으로 구성됩니다.',
        cautions: ['상위 두 기업 비중이 40%를 넘고 유가에 민감합니다.'],
        source:
          'https://www.ssga.com/us/en/intermediary/etfs/state-street-energy-select-sector-spdr-etf-xle',
      },
      {
        ticker: 'VDE',
        name: 'Vanguard Energy ETF',
        issuer: vanguard,
        exchange: 'NYSE Arca',
        inception: '2004-09-23',
        expense: 0.09,
        expenseNote: vanguardFee,
        assets: { usdMillions: 10300, asOf: n30, scope: 'etf-class' },
        index: 'MSCI US Investable Market Energy 25/50 Index',
        holdings: { count: 114, asOf: n30 },
        top: {
          asOf: n30,
          names: [
            ['ExxonMobil', 22.27],
            ['Chevron', 15.04],
            ['ConocoPhillips', 6.53],
          ],
        },
        spread: { pct: 0.03, asOf: d17 },
        exposure: '중소형 에너지 기업까지 100곳 이상을 담습니다.',
        cautions: ['상위 종목은 XLE와 같고 유가에 민감합니다.'],
        source:
          'https://advisors.vanguard.com/investments/products/vde/vanguard-energy-etf',
      },
    ],
  },
  {
    id: 'aquaculture',
    name: '수산·양식',
    summary: '어업·양식·수산물 가공 기업에 투자하는 상품을 찾아봤습니다.',
    funds: [],
    none: {
      reason:
        '미국 거래소에서 거래 중인 수산·양식 전용 ETF를 찾지 못했습니다. 미국 상장 수산 ETF였던 Global X Fishing Industry ETF(FISN)는 2012년 청산과 함께 거래가 중단됐습니다. 양식을 일부 담던 해양 테마 ETF도 AHOY는 2024년 12월 거래를 마치고 청산됐고, KSEA는 2025년 5월 27일 청산됐습니다.',
      nearby:
        '농업 테마의 MOO는 추종 지수 대상 업종에 양식·어업을 포함합니다. MOO와 VEGI가 노르웨이 양식 기업 Mowi를 보유하지만 비중이 작아(MOO 3.51%, VEGI 1.96%, 2026.12.17 기준) 양식 기업에 투자하려는 목적에 맞는 상품으로 보기는 어렵습니다.',
      sources: [
        [
          'FISN 상장폐지 공시 (SEC)',
          'https://www.sec.gov/Archives/edgar/data/1143362/000114336214000068/globalx_delist.txt',
        ],
        [
          'AHOY 거래 종료 공시 (SEC)',
          'https://www.sec.gov/Archives/edgar/data/1742912/000199937124015484/ahoy-497_121324.htm',
        ],
        [
          'KSEA 청산 보고서 (KraneShares)',
          'https://kraneshares.com/resources/compliance/2025_05_28_ksea_annual.TSR.report.pdf',
        ],
        [
          'MOO 보유 종목 (VanEck)',
          'https://www.vaneck.com/us/en/investments/agribusiness-etf-moo/holdings/',
        ],
        [
          'VEGI 보유 종목 (iShares)',
          'https://www.ishares.com/us/products/239652/ishares-msci-global-agriculture-producers-etf',
        ],
      ],
    },
  },
  {
    id: 'agriculture',
    name: '농업',
    summary: '비료·종자·농기계·곡물 유통 기업에 투자합니다.',
    funds: [
      {
        ticker: 'MOO',
        name: 'VanEck Agribusiness ETF',
        issuer: vaneck,
        exchange: 'NYSE Arca',
        inception: '2007-08-31',
        expense: 0.56,
        assets: { usdMillions: 1010, asOf: d17 },
        index: 'MVIS Global Agribusiness Index',
        holdings: { count: 55, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['Bayer', 9.14],
            ['Deere', 8.22],
            ['Zoetis', 6.7],
          ],
          top10: 58.02,
        },
        spread: { pct: 0.19, asOf: d17 },
        exposure:
          '농화학·비료·농기계·동물약품·곡물 유통 기업을 전 세계에서 담습니다.',
        cautions: [
          '미국 외 기업 비중이 있어 환율과 해외 시장 영향을 받습니다.',
        ],
        history: [
          {
            date: '2013-03-18',
            text: '이 날짜 이전 지수 자료는 DAXglobal Agribusiness Index 기준입니다. 현재 지수와 섞인 이력입니다.',
            source:
              'https://www.vaneck.com/us/en/investments/agribusiness-etf-moo/',
          },
        ],
        source:
          'https://www.vaneck.com/us/en/investments/agribusiness-etf-moo/',
      },
      {
        ticker: 'VEGI',
        name: 'iShares MSCI Agriculture Producers ETF',
        issuer: ishares,
        exchange: 'NYSE Arca',
        inception: '2012-01-31',
        expense: 0.39,
        assets: { usdMillions: 185, asOf: d17 },
        index: 'MSCI ACWI Select Agriculture Producers IMI Index (Net)',
        holdings: { count: 118, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['Deere', 30.76],
            ['Vylor', 9.28],
            ['Nutrien', 6.37],
          ],
          top10: 66.88,
        },
        spread: { pct: 0.24, asOf: d17 },
        exposure: '농기계·비료·농산물 생산 기업을 전 세계에서 담습니다.',
        cautions: [
          '한 종목 비중이 30%를 넘어 사실상 농기계 기업 영향이 큽니다.',
          '운용 규모가 작고 호가 스프레드가 넓은 편입니다.',
        ],
        source:
          'https://www.ishares.com/us/products/239652/ishares-msci-global-agriculture-producers-etf',
      },
    ],
  },
  {
    id: 'water',
    name: '물',
    summary: '수처리·배관·계측 장비와 수도 사업 기업에 투자합니다.',
    funds: [
      {
        ticker: 'PHO',
        name: 'Invesco Water Resources ETF',
        issuer: invesco,
        exchange: 'Nasdaq',
        inception: '2005-12-06',
        expense: 0.59,
        assets: { usdMillions: 2270, asOf: d17 },
        index: 'Nasdaq OMX US Water Index',
        holdings: { count: 41, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['IDEXX Laboratories', 8.44],
            ['Ferguson', 8.13],
            ['Ecolab', 8.05],
          ],
        },
        spread: { pct: 0.12, asOf: d17 },
        exposure: '물 절약·정화 제품을 만드는 미국 상장 기업 중심입니다.',
        cautions: ['수처리 외 검사·유통 기업도 상위에 있습니다.'],
        history: [
          {
            date: '2011-07-27',
            text: '현재 지수의 시작일입니다. 펀드 설정일(2005-12-06)보다 늦어 초기 기간에는 다른 지수를 따랐습니다.',
            source: 'https://indexes.nasdaqomx.com/Index/Overview/GRNWATUSL',
          },
        ],
        source:
          'https://www.invesco.com/us/en/financial-products/etfs/invesco-water-resources-etf.html',
      },
      {
        ticker: 'CGW',
        name: 'Invesco S&P Global Water Index ETF',
        issuer: invesco,
        exchange: 'NYSE Arca',
        inception: '2007-05-14',
        expense: 0.58,
        assets: { usdMillions: 1020, asOf: d17 },
        index: 'S&P Global Water Index',
        holdings: { count: 73, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['American Water Works', 9.53],
            ['Xylem', 7.38],
            ['Veralto', 7.03],
          ],
        },
        spread: { pct: 0.2, asOf: d17 },
        exposure: '수도 사업자와 수처리 장비 기업을 전 세계에서 담습니다.',
        cautions: [
          '수도 유틸리티 비중이 있어 규제 요금과 금리 영향을 받습니다.',
        ],
        source:
          'https://www.invesco.com/us/en/financial-products/etfs/invesco-sp-global-water-index-etf.html',
      },
    ],
  },
  {
    id: 'transport',
    name: '운송',
    summary: '철도·화물·항공·물류 기업에 투자합니다.',
    funds: [
      {
        ticker: 'IYT',
        name: 'iShares U.S. Transportation ETF',
        issuer: ishares,
        exchange: 'Cboe BZX',
        inception: '2003-10-06',
        expense: 0.37,
        assets: { usdMillions: 1884, asOf: d17 },
        index: 'S&P Transportation Select Industry FMC Capped Index',
        holdings: { count: 44, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['Union Pacific', 18.07],
            ['Uber', 13.14],
            ['CSX', 9.54],
          ],
          top10: 72.61,
        },
        spread: { pct: 0.04, asOf: d17 },
        exposure: '철도와 차량 호출, 화물 운송 대기업 비중이 큽니다.',
        cautions: [
          '상위 두 종목 비중이 30%를 넘습니다.',
          '2021년 7월 이전 성과는 다른 이름과 지수로 운용된 기간입니다.',
        ],
        history: [
          {
            date: '2021-07-19',
            text: '이름이 iShares Transportation Average ETF에서 바뀌고, Dow Jones Transportation Average Index 대신 현재 지수를 따르기 시작했습니다(운용사 공시상 예정일).',
            source:
              'https://www.sec.gov/Archives/edgar/data/1100663/000119312521156343/d405395d497.htm',
          },
        ],
        source:
          'https://www.ishares.com/us/products/239501/ishares-u-s-transportation-etf',
      },
      {
        ticker: 'XTN',
        name: 'State Street SPDR S&P Transportation ETF',
        issuer: spdr,
        exchange: 'NYSE Arca',
        inception: '2011-01-26',
        expense: 0.35,
        expenseNote: '총보수(gross) 기준',
        assets: { usdMillions: 229.7, asOf: d17 },
        index: 'S&P Transportation Select Industry Index',
        weighting: '수정 균등가중',
        holdings: { count: 44, asOf: d17 },
        top: {
          asOf: d17,
          names: [
            ['RXO', 4.38],
            ['GXO Logistics', 3.53],
            ['UPS', 3.25],
          ],
          top10: 32.47,
        },
        spread: { pct: 0.13, asOf: d17 },
        exposure:
          '종목별 비중을 비슷하게 맞춰 물류·항공·트럭 운송 기업이 고르게 들어 있습니다.',
        cautions: ['운용 규모가 작고 항공사 비중이 있어 유가 영향을 받습니다.'],
        source:
          'https://www.ssga.com/us/en/intermediary/etfs/state-street-spdr-sp-transportation-etf-xtn',
      },
    ],
  },
]

export const funds = themes.flatMap((t) =>
  t.funds.map((f) => ({ ...f, theme: t })),
)
export function findFund(ticker: string) {
  return funds.find((f) => f.ticker === ticker)
}

/** Net assets in Korean units of 100 million dollars. */
export function usd(millions: number) {
  const eok = millions / 100
  return (
    (eok >= 100
      ? Math.round(eok).toLocaleString('ko-KR')
      : eok.toFixed(1).replace(/\.0$/, '')) + '억 달러'
  )
}
/** Completed years between the fund's inception and the check date. */
export function age(inception: string, at = checkedAt) {
  const [y, m, d] = inception.split('-').map(Number)
  const [Y, M, D] = at.split('-').map(Number)
  return Y - y - (M < m || (M === m && D < d) ? 1 : 0)
}
