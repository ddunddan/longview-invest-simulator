# 시장 데이터 공개 범위

2026-12-18 확인 · 한국에서 운영하는 로그인 없는 상용 웹서비스와 공개 소스 저장소 기준

**미국 주식과 ETF**는 조사한 공급처 중 원시 일봉, 수정종가, 실제 주당 배당금과 지급일, 분할 이력을 함께 제공하고 상용 웹 표시와 재배포까지 무료로 허용하는 곳을 확인하지 못했다. 서비스가 무료여도 외부에 데이터를 제공하는 조건은 적용된다. 공개 예시는 자체 생성한 시계열로 유지한다. 별도 권한이 있는 사용자의 개인 파일은 브라우저 안에서만 계산하고, 서버 수집·결과 공유·샘플 편입은 피한다.

**원/달러 과거 환율**은 미국 연방준비제도 이사회가 직접 제공하는 H.10 원자료를 무료로 사용할 수 있다. 실제 주가와 실제 환율을 동시에 확보했을 때만 두 경로를 함께 사용한 결과를 실데이터 기반으로 표시한다.

## 환율 경로

| 경로 | 외부 표시와 재배포 | 저장과 계산 결과 |
| --- | --- | --- |
| 연준 이사회 H.10 직접 수집 | [이사회의 공개 정책](https://www.federalreserve.gov/disclaimer.htm)에 따르면 별도 표시가 없는 이사회 자료는 공공영역에 해당해 복제와 배포가 가능하다. 수치와 원출처를 함께 표시한다. | 원자료 저장, 환율 차트, 원화 평가와 환율 효과 계산에 사용 가능하다. 기관 로고나 제3자 저작물은 제외한다. |
| FRED의 [DEXKOUS](https://fred.stlouisfed.org/series/DEXKOUS) | 시리즈에는 공공영역·인용 요청 표시가 있다. [FRED 약관](https://fred.stlouisfed.org/legal/terms/)은 내부 상업 이용과 특정 간행물 등을 허용하며 그 밖의 상업 이용에는 사전 서면 동의를 요구한다. | [API 약관](https://fred.stlouisfed.org/docs/api/terms_of_use.html)도 적용된다. 기존 FRED 파일, 캐시, 웹 계산 결과를 상용 앱에서 배포할 권한으로 확대 해석하지 않는다. 이사회 원본에서 별도로 취득한다. |

연준의 [1990~1999년 표](https://www.federalreserve.gov/releases/h10/hist/dat96_ko.htm)와 [2000년 이후 표](https://www.federalreserve.gov/releases/h10/hist/dat00_ko.htm)를 이어서 쓸 수 있다. 표시 예시는 “출처 미국 연방준비제도 이사회 H.10 · 뉴욕 정오 · 1 USD당 KRW”다. 영업일별 관측값은 [발표 일정](https://www.federalreserve.gov/releases/h10/)상 다음 월요일 미국 동부시간 16시 15분에 공개되고 연방 공휴일이면 다음 영업일로 넘어간다. 관측일, 발표일, 수집일을 구분한다. 실시간 환율이나 국내 세무 신고용 결제환율로 표시하지 않는다. `ND`와 빈칸은 결측으로 처리한다. 일별 시험 계산에서는 직전 4일 이내 관측값만 사용하고 이월 건수와 거래별 환율 관측일을 표시한다. 더 오래된 환율밖에 없으면 계산을 중단한다.

## 미국 주식·ETF 공급처 비교

표시 금액은 확인일 기준 미 달러 월 결제 가격이다. 서비스에 필요한 데이터와 이용권을 모두 포함하는 견적은 제공처 확인이 필요하다.

| 공급처 | 비용과 상용 웹 표시 | 원본 재배포·장기 저장 | 계산 결과 공개 |
| --- | --- | --- | --- |
| Yahoo Finance | [시세 제공 정책](https://help.yahoo.com/kb/account/SLN2310.html)은 제공 정보의 재배포를 금지한다. 공개 차트용으로 채택하지 않는다. | [일반 약관](https://legal.yahoo.com/us/en/yahoo/terms/otos/index.html)은 자동 수집에 명시적인 사전 허가를 요구한다. 기존 다운로드, 정기 수집, 서버 캐시, 공개 저장소 모두 제외한다. | 가공만으로 상용 이용 허가를 확보할 근거를 확인하지 못했다. |
| Twelve Data | [Business 가격](https://twelvedata.com/pricing-business)상 무료 Basic은 평가용이다. Venture는 월 $149부터 표시되며 외부 표시 범위는 선택 상품·거래소 조건에 따른다. | [약관 2절](https://twelvedata.com/terms)에 따라 재배포는 별도 권리가 필요하다. 문서상 허용 기간을 초과한 캐싱이 금지되어 30년 DB 보관은 사전 확인한다. | 계약에 부합하고 원시 값을 역산할 수 없는 파생 데이터 생성은 허용한다. 외부 노출과 파생 금융상품은 따로 검토한다. |
| EODHD | [상용 요금표](https://eodhd.com/commercial-pricing)상 월 $499 내부용은 외부 표시가 금지된다. 공개 서비스는 맞춤 견적을 요청할 대상이다. | [개인용 저장 허가](https://eodhd.com/help/storage)는 상용 캐시에 적용할 수 없다. 기업 서버 저장도 요금제별 옵션이다. 원시 파일 재배포는 별도 협의한다. | [상용 이용 안내](https://eodhd.com/help/commercial)는 파생 결과의 표시·다운로드·재배포와 접속 대상을 계약 검토 항목으로 명시한다. |
| Massive | [Stocks Business](https://massive.com/business)는 월 $2,499다. [공개 차트도 재배포](https://massive.com/knowledge-base/article/how-can-i-redistribute-massives-market-data)에 포함되며 상업용 계약이 필요하다. | [개인용 약관](https://massive.com/legal/market-data-terms-of-service)의 저장 허가는 서비스용으로 사용할 수 없다. 상업용 DB 보관 기간과 제3자 전송은 계약에서 정한다. | 기초 가격 노출 정도에 따라 달라진다. 시뮬레이터의 실제 출력 예시로 판단을 받아야 한다. |
| Alpha Vantage | [API 문서](https://www.alphavantage.co/documentation/#dailyadj)의 수정 일봉은 Premium이다. [사용 약관](https://www.alphavantage.co/terms_of_service/)에 따라 상업 이용은 서면 협의가 필요하다. | 개인용 유료 구독만으로 공개 저장, 장기 캐시, 제3자 재배포 권한을 확인할 수 없다. | 제3자의 간접 접근도 상업 이용에 포함될 수 있어 별도 계약 전에는 공개 계산에 사용하지 않는다. |

## 계약 전 데이터 검증

1. **EODHD를 첫 번째 검증 후보로 둔다.** [일봉 문서](https://eodhd.com/financial-apis/api-for-historical-data-and-volumes)의 `close`는 거래 당시 종가이고 `adjusted_close`는 배당·분할 반영값이다. [기업행사 JSON](https://eodhd.com/financial-apis/api-splits-dividends)에서 `date`는 배당락일, `paymentDate`는 지급일, `unadjustedValue`는 당시 주당 배당액이다. CSV에는 지급일과 원시 배당액이 없고 JSON의 지급일도 비어 있을 수 있다. [30년 이상 제공 범위](https://eodhd.com/pricing)는 각 종목의 모든 필드가 30년간 완전하다는 보장이 아니다.
2. **Massive는 대조 후보로 둔다.** [일봉](https://massive.com/knowledge-base/article/is-massives-stock-data-adjusted-for-splits-or-dividends)은 `adjusted=false`로 원시 가격을 요청한다. 기본 수정값은 분할만 반영한다. [배당](https://massive.com/docs/rest/stocks/corporate-actions/dividends)의 `ex_dividend_date`, `pay_date`, `cash_amount`와 [분할](https://massive.com/docs/rest/stocks/corporate-actions/splits)을 분리한다. 배당까지 반영한 수정종가는 별도 산출·검증이 필요하다. [Twelve Data의 기본 일봉](https://support.twelvedata.com/en/articles/5179064-are-the-prices-adjusted)도 분할 조정에 유의한다.
3. 원장에는 당시 종가와 실제 수량 기준 기업행사를 적용한다. 배당 반영 수정종가에 배당을 다시 더하지 않는다. 배당락일에 권리를 확정하고 지급일부터 재투자한다. 지급일 누락, 통화 불일치, 분할 비율 미확인, 상장 이전, 거래 정지, 휴장 및 수집 실패를 구분한다. 완전한 기간과 결측을 종목별로 알린다.
4. 익명 사용자의 차트 표시, 서버 계산, 원장 다운로드, 결과 공유 이미지, CDN 캐시 기간, 백업 및 해지 후 삭제, 지연 시세, 출처 문구를 계약서에 각각 명시한다. 예를 들어 한 종목의 평가액과 수량을 함께 노출하면 기초 가격을 역산할 수 있다. 브라우저가 일봉 전체를 JSON으로 받는 설계는 화면 표시 권한만으로 진행하지 않는다.

## Cloudflare 무료 운영 범위

무료 정적 데모에는 합성 예시, 공개가 허용된 코드와 문서만 포함한다. [Workers 정적 파일 요청](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)은 무료이며 [Workers Free](https://developers.cloudflare.com/workers/platform/limits/)는 동적 요청 하루 10만 건, HTTP 요청 및 예약 실행당 CPU 10ms 제한이 있다. 대량 검증은 빌드 시 수행하고, 유료 시세 계약 체결 뒤에는 키를 서버 비밀 설정에 두고 허용된 결과만 API로 내보낸다. 호스팅 비용과 시세 라이선스 비용은 별도다.
