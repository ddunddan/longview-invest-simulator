import { useEffect, useRef, useState } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  History,
  ListChecks,
  SearchX,
  TriangleAlert,
} from 'lucide-react'
import {
  age,
  checkedAt,
  themes,
  usd,
  type Fund,
  type Theme,
} from './themeCatalog'
import './themes.css'

const dot = (iso: string) => iso.replaceAll('-', '.')
function themeFromHash() {
  const id = location.hash.split('/')[1]
  return themes.find((t) => t.id === id) ?? themes[0]
}

function Facts({ fund }: { fund: Fund }) {
  const years = age(fund.inception)
  return (
    <dl className="facts">
      <div>
        <dt>총보수</dt>
        <dd>
          <b>{fund.expense.toFixed(2)}%</b>
          {fund.expenseNote && <small>{fund.expenseNote}</small>}
        </dd>
      </div>
      <div>
        <dt>순자산</dt>
        <dd>
          <b>{usd(fund.assets.usdMillions)}</b>
          <small>
            {fund.assets.scope === 'etf-class' ? 'ETF 클래스 · ' : ''}
            {dot(fund.assets.asOf)}
          </small>
        </dd>
      </div>
      <div>
        <dt>설정일</dt>
        <dd>
          <b>{dot(fund.inception)}</b>
          <small>{years < 1 ? '1년 미만' : years + '년 이력'}</small>
        </dd>
      </div>
      <div>
        <dt>보유 종목</dt>
        <dd>
          {fund.holdings ? (
            <>
              <b>{fund.holdings.count}개</b>
              <small>{dot(fund.holdings.asOf)}</small>
            </>
          ) : (
            <span className="missing">확인 못함</span>
          )}
        </dd>
      </div>
      <div>
        <dt>호가 스프레드</dt>
        <dd>
          {fund.spread ? (
            <>
              <b>{fund.spread.pct.toFixed(2)}%</b>
              <small>30일 중간값 · {dot(fund.spread.asOf)}</small>
            </>
          ) : (
            <span className="missing">확인 못함</span>
          )}
        </dd>
      </div>
    </dl>
  )
}

function FundCard({
  fund,
  analyze,
}: {
  fund: Fund
  analyze: (ticker: string) => void
}) {
  const heading = 'fund-' + fund.ticker
  return (
    <article className="fundCard surface" aria-labelledby={heading}>
      <div className="fundHead">
        <h3 id={heading}>
          {fund.ticker}
          <span className="sr"> · </span>
          <small>{fund.name}</small>
        </h3>
        <p>
          {fund.issuer}
          {fund.exchange && ' · ' + fund.exchange}
        </p>
      </div>
      <Facts fund={fund} />
      <section aria-label={fund.ticker + ' 구성'}>
        <h4>실제로 담고 있는 것</h4>
        <p>{fund.exposure}</p>
        <p className="index">
          추종 지수 {fund.index}
          {fund.weighting && ' · ' + fund.weighting}
        </p>
        {fund.top ? (
          <table className="topHoldings">
            <caption>
              상위 종목 · {dot(fund.top.asOf)}
              {fund.top.top10 !== undefined &&
                ` · 상위 10개 합계 ${fund.top.top10.toFixed(2)}%`}
            </caption>
            <thead className="sr">
              <tr>
                <th>종목</th>
                <th>비중</th>
              </tr>
            </thead>
            <tbody>
              {fund.top.names.map(([name, weight]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>
                    <span className="weight">
                      <span
                        className="weightBar"
                        style={{ width: Math.min(weight, 40) * 2 + 'px' }}
                        aria-hidden="true"
                      />
                      {weight.toFixed(2)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="missing">
            상위 종목을 운용사 페이지에서 확인하지 못했습니다.
          </p>
        )}
      </section>
      {(fund.cautions.length > 0 || fund.history) && (
        <section className="cautions" aria-label={fund.ticker + ' 확인할 점'}>
          <h4>
            <TriangleAlert size={15} aria-hidden="true" />
            확인할 점
          </h4>
          <ul>
            {fund.cautions.map((c) => (
              <li key={c}>{c}</li>
            ))}
            {fund.history?.map((h) => (
              <li key={h.date} className="historyItem">
                <History size={14} aria-hidden="true" />
                <span>
                  <b>{dot(h.date)}</b> {h.text}{' '}
                  <a href={h.source} target="_blank" rel="noreferrer">
                    출처
                    <span className="sr">
                      {' '}
                      ({fund.ticker} 변경 이력, 새 창)
                    </span>
                  </a>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="fundActions">
        <button onClick={() => analyze(fund.ticker)}>
          <ArrowDownRight size={16} aria-hidden="true" />
          하락 분석에서 열기
        </button>
        <a
          className="external"
          href={fund.source}
          target="_blank"
          rel="noreferrer"
        >
          운용사 페이지
          <ArrowUpRight size={15} aria-hidden="true" />
          <span className="sr"> ({fund.ticker}, 새 창)</span>
        </a>
      </div>
    </article>
  )
}

function Empty({ theme }: { theme: Theme }) {
  const none = theme.none!
  return (
    <div className="noFund surface" role="note">
      <SearchX size={26} aria-hidden="true" />
      <h3>적합한 미국 상장 ETF가 없습니다</h3>
      <p>{none.reason}</p>
      <p>{none.nearby}</p>
      <ul>
        {none.sources.map(([label, url]) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noreferrer">
              {label}
              <ArrowUpRight size={14} aria-hidden="true" />
              <span className="sr"> (새 창)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Themes({
  analyze,
  criteria,
}: {
  analyze: (ticker: string) => void
  criteria: () => void
}) {
  const [theme, select] = useState(themeFromHash)
  const picker = useRef<HTMLDivElement>(null)
  // Keep the selected chip visible in the scrolling row on narrow screens.
  useEffect(() => {
    const row = picker.current
    const chip = row?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!row || !chip || row.scrollWidth <= row.clientWidth) return
    const left = chip.offsetLeft - row.offsetLeft
    if (
      left < row.scrollLeft ||
      left + chip.offsetWidth > row.scrollLeft + row.clientWidth
    )
      row.scrollLeft = left - 16
  }, [theme])
  useEffect(() => {
    const sync = () => select(themeFromHash())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  function choose(t: Theme) {
    select(t)
    history.replaceState(null, '', '#themes/' + t.id)
  }
  return (
    <main id="main" className="themes">
      <div className="themesHead">
        <div>
          <h1>테마 탐색</h1>
          <p>
            미국 상장 ETF를 테마별로 비교합니다. 운용사 공식 자료 ·{' '}
            {dot(checkedAt)} 확인
          </p>
        </div>
        <button onClick={criteria}>
          <ListChecks size={16} aria-hidden="true" />
          선정 기준과 한계
        </button>
      </div>
      <div
        className="themePicker"
        role="group"
        aria-label="테마 선택"
        ref={picker}
      >
        {themes.map((t) => (
          <button
            key={t.id}
            aria-pressed={t === theme}
            onClick={() => choose(t)}
          >
            {t.name}
            <small>{t.funds.length || '없음'}</small>
          </button>
        ))}
      </div>
      <section className="themeBody" aria-labelledby="theme-title">
        <div className="themeIntro">
          <h2 id="theme-title">{theme.name}</h2>
          <p>{theme.summary}</p>
          {theme.note && <p className="note">{theme.note}</p>}
        </div>
        {theme.funds.length > 0 && (
          <p className="priceNotice">
            현재가와 고점 대비 하락률은 표시하지 않습니다. 공개 웹에서 재배포가
            허용된 시세 계약이 없기 때문입니다. 사용할 권한이 있는 일별 자료가
            있으면 ‘하락 분석에서 열기’로 직접 분석할 수 있습니다.
          </p>
        )}
        {theme.funds.length ? (
          <div className="fundGrid" data-count={theme.funds.length}>
            {theme.funds.map((f) => (
              <FundCard key={f.ticker} fund={f} analyze={analyze} />
            ))}
          </div>
        ) : (
          <Empty theme={theme} />
        )}
      </section>
      <footer>
        <span>
          투자 권유가 아닙니다. 수치는 각 표시일 기준이며 이후 달라질 수
          있습니다.
        </span>
      </footer>
    </main>
  )
}

export function ThemeCriteria() {
  const listed = themes.reduce((n, t) => n + t.funds.length, 0)
  return (
    // Focusable so the text can be scrolled with the keyboard on small screens.
    <div
      className="notes"
      tabIndex={0}
      role="region"
      aria-label="테마 선정 기준 본문"
    >
      <h3>선정 기준</h3>
      <p>
        미국 거래소에 상장된 주식형 ETF만 다룹니다. 레버리지·인버스 상품, ETN,
        선물형 원자재 상품은 제외합니다. 운용사 공식 페이지에서 보수·순자산·
        설정일·추종 지수를 확인할 수 있고, 상위 보유 종목이 테마 사업과 맞는
        상품을 테마당 최대 3개 골랐습니다. 순자산 1억 달러 이상을 기준으로
        했습니다. 적합한 상품이 없으면 억지로 채우지 않고 이유를 표시합니다.
      </p>
      <p>
        현재 {themes.length}개 테마, {listed}개 ETF를 {dot(checkedAt)}에
        확인했습니다. 순서는 추천 순위가 아닙니다.
      </p>
      <h3>표시 항목</h3>
      <p>
        총보수는 운용사가 공시한 연간 비율입니다. 순자산·보유 종목·상위 종목은
        항목마다 기준일을 함께 표시합니다. Vanguard 상품의 순자산은 같은 펀드의
        다른 클래스를 뺀 ETF 클래스 기준입니다. 호가 스프레드는 미국 SEC
        규정(Rule 6c-11)에 따라 운용사가 공시하는 최근 30일 중간값이며 거래
        비용을 가늠하는 유동성 지표입니다.
      </p>
      <h3>한계</h3>
      <p>
        지금 거래되는 상품만 모았기 때문에 청산된 테마 ETF는 빠져 있습니다.
        살아남은 상품만 보면 테마 투자의 과거 성과가 실제보다 좋아 보일 수
        있습니다. 이름이나 추종 지수가 바뀐 상품은 변경 전 기간이 다른 전략의
        성과입니다. 설정일 이전 가격 자료는 다른 상품이나 지수를 이어 붙인 것일
        수 있어 분석에 쓰지 않습니다.
      </p>
      <p>
        현재가, 52주 고점 대비 하락률, 과거 유사 하락 통계는 공개 재배포가
        허용된 시세 계약 전까지 표시하지 않습니다. 사용할 권한이 있는 일별
        자료를 하락 분석에서 열면 같은 계산을 브라우저 안에서 할 수 있습니다.
      </p>
      <p>
        <a
          href="https://github.com/ddunddan/longviewbird/blob/main/docs/themes.md"
          target="_blank"
          rel="noreferrer"
        >
          상품별 확인 근거와 갱신 방법
          <span className="sr"> (새 창)</span>
        </a>
      </p>
    </div>
  )
}
