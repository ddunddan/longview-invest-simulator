# 테마 탐색 자료 기준

2026-12-18 확인 · 각 수치는 표에 적은 기준일의 운용사 공시입니다. 투자 권유나 추천 순위가 아닙니다.

[테마 목록과 수치](../src/themeCatalog.ts) · [화면](../src/Themes.tsx) · [자동 검사](../tests/themes.test.mjs) · [브라우저 검사](../tests/themes.spec.ts) · [데스크톱](themes-desktop.png) · [모바일](themes-mobile.png)

## 선정 기준

1. 미국 거래소에 상장된 주식형 ETF만 다룹니다. 레버리지·인버스 상품, ETN, 선물형 원자재 상품은 제외합니다.
2. 운용사 공식 상품 페이지에서 총보수, 순자산, 설정일, 추종 지수를 확인할 수 있어야 합니다.
3. 상위 보유 종목이 테마 사업과 맞아야 합니다. 이름만 테마와 같은 상품은 제외합니다.
4. 순자산 1억 달러 이상이어야 합니다.
5. 테마당 최대 3개를 고릅니다. 적합한 상품이 없으면 이유와 근거를 대신 표시합니다.

기준에 따라 뺀 상품도 있습니다. Global X Robotics & Artificial Intelligence ETF(BOTZ)는 상위 종목이 수술 로봇·산업용 로봇 기업이고 산업재 비중이 47%라 3번 기준에 맞지 않아 AI 테마에서 뺐습니다. First Trust Water ETF(FIW)는 운용사 페이지에 접속하지 못해 2번 기준을 확인할 수 없었습니다.

대표 기업은 따로 추천하지 않습니다. 각 ETF의 상위 보유 종목과 비중을 운용사 공시 그대로 보여 줍니다.

## 표시 항목과 기준일

| 항목 | 내용 |
| --- | --- |
| 총보수 | 운용사가 공시한 연간 비율. State Street는 총보수(gross)만 공시해 그 값을 씁니다. Vanguard는 페이지에 표시된 공시 기준일(2025-12-19)을 함께 적습니다. |
| 순자산 | 백만 달러 단위로 저장하고 화면에서는 억 달러로 바꿉니다. Vanguard는 같은 펀드의 다른 클래스를 뺀 ETF 클래스 순자산입니다. |
| 보유 종목·상위 종목 | 운용사 표의 기준일을 그대로 씁니다. 상위 10개 합계는 운용사 표의 상위 10개 비중을 더한 값입니다. 현금성 자산은 제외합니다. |
| 호가 스프레드 | 미국 SEC Rule 6c-11에 따라 ETF 운용사가 공시하는 최근 30일 중간 호가 스프레드입니다. 운용사 페이지에서 값을 찾지 못하면 ‘확인 못함’으로 표시합니다. |
| 확인할 점 | 집중도, 구성 방식, 이름·지수 변경처럼 공시로 확인한 사실만 적습니다. |

현재가, 52주 고점 대비 하락률, 과거 유사 하락 통계는 표시하지 않습니다. 공개 웹 재배포가 허용된 시세 계약이 없기 때문입니다([시장 데이터 공개 조건](market-rights.md)). ‘하락 분석에서 열기’를 누르면 종목을 기억해 두었다가 사용자가 연 일별 자료에 같은 티커가 있으면 바로 선택합니다. 자료의 첫 날짜가 운용사 설정일보다 빠르면 다른 상품이나 지수의 이력이 섞였을 수 있다고 경고합니다.

## 상품별 확인 근거

| 테마 | ETF | 운용사 | 총보수 | 순자산 기준일 | 설정일 | 보유 종목 기준일 | 30일 중간 스프레드 |
| --- | --- | --- | --: | --- | --- | --- | --: |
| 항공우주·방산 | [ITA](https://www.ishares.com/us/products/239502/ishares-u-s-aerospace-defense-etf) | iShares (BlackRock) | 0.37% | 2026.12.17 | 2006.05.01 | 2026.12.17 | 0.04% |
| 항공우주·방산 | [XAR](https://www.ssga.com/us/en/intermediary/etfs/state-street-spdr-sp-aerospace-defense-etf-xar) | State Street | 0.35% | 2026.12.17 | 2011.09.28 | 2026.12.17 | 0.13% |
| 항공우주·방산 | [PPA](https://www.invesco.com/us/en/financial-products/etfs/invesco-aerospace-defense-etf.html) | Invesco | 0.58% | 2026.12.17 | 2005.10.26 | 2026.12.17 | 0.08% |
| 반도체 | [SMH](https://www.vaneck.com/us/en/investments/semiconductor-etf-smh/) | VanEck | 0.35% | 2026.12.17 | 2011.12.20 | 2026.12.17 | 0.03% |
| 반도체 | [SOXX](https://www.ishares.com/us/products/239705/ishares-semiconductor-etf) | iShares (BlackRock) | 0.33% | 2026.12.17 | 2001.07.10 | 2026.12.17 | 0.01% |
| 데이터센터 | [DTCR](https://www.globalxetfs.com/funds/dtcr/) | Global X | 0.50% | 2026.12.17 | 2020.10.27 | 2026.12.17 | 0.04% |
| 데이터센터 | [SRVR](https://www.paceretfs.com/products/srvr) | Pacer | 0.49% | 2026.12.17 | 2018.05.15 | 2026.12.17 | 0.18% |
| AI | [AIQ](https://www.globalxetfs.com/funds/aiq/) | Global X | 0.68% | 2026.12.17 | 2018.05.11 | 2026.12.17 | 0.04% |
| AI | [ARTY](https://www.ishares.com/us/products/297905/ishares-future-ai-tech-etf) | iShares (BlackRock) | 0.47% | 2026.12.17 | 2018.06.26 | 2026.12.17 | 0.22% |
| 바이오 | [XBI](https://www.ssga.com/us/en/intermediary/etfs/state-street-spdr-sp-biotech-etf-xbi) | State Street | 0.35% | 2026.12.17 | 2006.01.31 | 2026.12.17 | 0.03% |
| 바이오 | [IBB](https://www.ishares.com/us/products/239699/ishares-biotechnology-etf) | iShares (BlackRock) | 0.44% | 2026.12.17 | 2001.02.05 | 2026.12.17 | 0.03% |
| 생활필수품 | [XLP](https://www.ssga.com/us/en/intermediary/etfs/state-street-consumer-staples-select-sector-spdr-etf-xlp) | State Street | 0.08% | 2026.12.17 | 1998.12.16 | 2026.12.17 | 0.01% |
| 생활필수품 | [VDC](https://advisors.vanguard.com/investments/products/vdc/vanguard-consumer-staples-etf) | Vanguard | 0.09% | 2026.11.30 | 2004.01.26 | 2026.11.30 | 0.04% |
| 금융 | [XLF](https://www.ssga.com/us/en/intermediary/etfs/state-street-financial-select-sector-spdr-etf-xlf) | State Street | 0.08% | 2026.12.17 | 1998.12.16 | 2026.12.17 | 0.02% |
| 금융 | [VFH](https://advisors.vanguard.com/investments/products/vfh/vanguard-financials-etf) | Vanguard | 0.09% | 2026.11.30 | 2004.01.26 | 2026.11.30 | 0.01% |
| 에너지 | [XLE](https://www.ssga.com/us/en/intermediary/etfs/state-street-energy-select-sector-spdr-etf-xle) | State Street | 0.08% | 2026.12.17 | 1998.12.16 | 2026.12.17 | 0.02% |
| 에너지 | [VDE](https://advisors.vanguard.com/investments/products/vde/vanguard-energy-etf) | Vanguard | 0.09% | 2026.11.30 | 2004.09.23 | 2026.11.30 | 0.03% |
| 농업 | [MOO](https://www.vaneck.com/us/en/investments/agribusiness-etf-moo/) | VanEck | 0.56% | 2026.12.17 | 2007.08.31 | 2026.12.17 | 0.19% |
| 농업 | [VEGI](https://www.ishares.com/us/products/239652/ishares-msci-global-agriculture-producers-etf) | iShares (BlackRock) | 0.39% | 2026.12.17 | 2012.01.31 | 2026.12.17 | 0.24% |
| 물 | [PHO](https://www.invesco.com/us/en/financial-products/etfs/invesco-water-resources-etf.html) | Invesco | 0.59% | 2026.12.17 | 2005.12.06 | 2026.12.17 | 0.12% |
| 물 | [CGW](https://www.invesco.com/us/en/financial-products/etfs/invesco-sp-global-water-index-etf.html) | Invesco | 0.58% | 2026.12.17 | 2007.05.14 | 2026.12.17 | 0.20% |
| 운송 | [IYT](https://www.ishares.com/us/products/239501/ishares-u-s-transportation-etf) | iShares (BlackRock) | 0.37% | 2026.12.17 | 2003.10.06 | 2026.12.17 | 0.04% |
| 운송 | [XTN](https://www.ssga.com/us/en/intermediary/etfs/state-street-spdr-sp-transportation-etf-xtn) | State Street | 0.35% | 2026.12.17 | 2011.01.26 | 2026.12.17 | 0.13% |

## 이름·지수·보수 변경

| ETF | 날짜 | 내용 | 출처 |
| --- | --- | --- | --- |
| SOXX | 2021.06.21 | 이름이 iShares PHLX Semiconductor ETF에서 바뀌고, PHLX Semiconductor Sector Index 대신 ICE Semiconductor Index를 따르기 시작했습니다(운용사 공시상 예정일). 이 지수는 2023년 NYSE Semiconductor Index로 이름이 바뀌었습니다. | [www.sec.gov](https://www.sec.gov/Archives/edgar/data/1100663/000119312521126827/d82642d497.htm) |
| DTCR | 2024.04.01 | 이름이 Global X Data Center REITs & Digital Infrastructure ETF에서 바뀌고 티커가 VPN에서 DTCR로 변경됐습니다. 이전 가격 자료는 VPN으로 기록됐을 수 있습니다. | [www.sec.gov](https://www.sec.gov/Archives/edgar/data/1432353/000093041325000420/c111468_ncsr-ixbrl.htm) |
| SRVR | 2022.11.01 | 추종 지수가 Solactive GPR Data & Infrastructure Real Estate Index로 바뀌었습니다. 이전 기간은 다른 지수를 따랐습니다. | [www.paceretfs.com](https://www.paceretfs.com/products/srvr) |
| SRVR | 2025.08.29 | 운용보수가 0.60%에서 0.49%로 인하됐습니다. | [www.paceretfs.com](https://www.paceretfs.com/products/srvr) |
| ARTY | 2024.08.12 | IRBO에서 ARTY로 이름·티커가 바뀌고, NYSE FactSet Global Robotics and Artificial Intelligence Index 대신 현재 지수를 따르기 시작했습니다. | [www.ishares.com](https://www.ishares.com/us/literature/product-brief/arty-product-brief.pdf) |
| MOO | 2013.03.18 | 이 날짜 이전 지수 자료는 DAXglobal Agribusiness Index 기준입니다. 현재 지수와 섞인 이력입니다. | [www.vaneck.com](https://www.vaneck.com/us/en/investments/agribusiness-etf-moo/) |
| PHO | 2011.07.27 | 현재 지수의 시작일입니다. 펀드 설정일(2005-12-06)보다 늦어 초기 기간에는 다른 지수를 따랐습니다. | [indexes.nasdaqomx.com](https://indexes.nasdaqomx.com/Index/Overview/GRNWATUSL) |
| IYT | 2021.07.19 | 이름이 iShares Transportation Average ETF에서 바뀌고, Dow Jones Transportation Average Index 대신 현재 지수를 따르기 시작했습니다(운용사 공시상 예정일). | [www.sec.gov](https://www.sec.gov/Archives/edgar/data/1100663/000119312521156343/d405395d497.htm) |

## 상품이 없는 테마

**수산·양식.** 미국 거래소에서 거래 중인 수산·양식 전용 ETF를 찾지 못했습니다.

- Global X Fishing Industry ETF(FISN)는 NYSE Arca의 [Form 25](https://www.sec.gov/Archives/edgar/data/1143362/000114336214000068/globalx_delist.txt)에 2012-02-17 청산에 따른 거래정지로 기록돼 있습니다.
- 양식을 일부 담던 해양 테마 상품도 남아 있지 않습니다. Newday Ocean Health ETF(AHOY)는 [SEC 공시](https://www.sec.gov/Archives/edgar/data/1742912/000199937124015484/ahoy-497_121324.htm)대로 2024-12-23 장 마감에 NYSE Arca 거래를 마치고 청산했습니다. KraneShares Rockefeller Ocean Engagement ETF(KSEA)는 [운용사 보고서](https://kraneshares.com/resources/compliance/2025_05_28_ksea_annual.TSR.report.pdf)에 2025-05-27 청산으로 적혀 있습니다.
- 농업 테마 MOO의 추종 지수는 대상 업종에 양식·어업을 포함합니다. MOO·VEGI가 노르웨이 양식 기업 Mowi를 보유하지만 비중이 4% 미만입니다.

## 확인 방법

1. 운용사 공식 상품 페이지를 헤드리스 Chromium으로 열어 화면에 표시된 텍스트를 저장했습니다. 스크립트로만 값을 표시하는 Invesco·Vanguard·VanEck·Global X 페이지도 같은 방법으로 읽었습니다. 저장한 원문은 제3자 저작물이라 저장소에 넣지 않습니다.
2. 별도 검산 스크립트로 데이터 파일의 설정일, 총보수, 순자산, 추종 지수, 보유 종목 수, 스프레드, 상위 3개 비중이 저장한 원문에 그대로 있는지 대조했습니다. 상위 10개 합계는 원문 표에서 다시 더해 비교했습니다. 이 과정에서 AIQ 상위 10개 합계의 덧셈 오류(34.09% → 35.09%)를 찾아 고쳤습니다.
3. 이름·지수 변경은 운용사 상품 설명서, SEC 공시, 지수 산출기관 페이지에서 확인했습니다.
4. 데이터와 문구를 만든 작업과 별도로 독립 검토를 한 번 더 했습니다. 이때 SRVR 보유 종목·스프레드와 SMH·MOO 스프레드를 운용사 페이지에서 찾아 채웠고, SOXX·IYT의 2021년 이름·지수 변경을 SEC 공시로 확인해 이력에 넣었으며, DTCR 이름 변경 출처를 VPN이 적힌 연례 보고서로 바꿨습니다.
5. [자동 검사](../tests/themes.test.mjs)는 테마 12개, 테마당 ETF 1~3개, 티커 중복, 날짜 형식과 확인일 이후 날짜, 순자산 1억 달러 기준, 상위 종목 정렬과 출처 URL 형식을 확인합니다.

## 갱신 방법

수치는 시간이 지나면 달라집니다. 갱신할 때는 위 표의 운용사 페이지를 다시 열어 각 항목과 기준일을 함께 바꾸고 `checkedAt`을 갱신합니다. 상품이 청산되거나 이름·지수가 바뀌면 목록에서 빼거나 변경 이력에 추가합니다. 마지막으로 `npm run check`를 실행합니다.

## 한계

- 지금 거래되는 상품만 모았기 때문에 청산된 테마 ETF가 빠진 생존 편향이 있습니다.
- 이름이나 추종 지수가 바뀐 상품은 변경 전 기간이 다른 전략의 성과입니다.
- 상위 종목 비중은 날마다 바뀝니다. 기준일이 지난 수치는 현재와 다를 수 있습니다.
- 한국 투자자가 국내 증권사에서 실제로 매수할 수 있는지, 과세 구조가 어떤지는 확인하지 않았습니다.
