export function Wordmark() {
  return (
    <span className="wordmark" aria-hidden="true">
      <img src="/mark.svg" alt="" width="32" height="32" />
      <span>
        Longview<b>bird</b>
      </span>
    </span>
  )
}

export function Mascot({ empty = false }: { empty?: boolean }) {
  const [sky, far, sea, wing, night] = [
    '#e0f2ff',
    '#badfff',
    '#8fc6fc',
    '#2159ef',
    '#0c36a9',
  ]
  return (
    <svg viewBox="0 0 360 148" aria-hidden="true" className="birdScene">
      <path fill={sky} d="M0 0h360v148H0z" />
      <circle cx="288" cy="42" r="24" fill="#ffca63" />
      <g fill="#fff" opacity=".92">
        <path d="M-6 61q3-11 19-11C18 19 53 20 60 45q20-6 27 9 17-1 21 7Z" />
        <path d="M259 67q6-12 22-10c6-16 21-20 34-9 9-24 38-20 44-2l16 21Z" />
      </g>
      <path
        d="M0 101 0 82q21-10 41-2t32 5q27-9 56 16M248 100q24-22 48-15 17 3 35-6t29-5v26"
        fill={far}
      />
      <path d="M0 98h360v50H0z" fill={sea} />
      <path
        d="M0 99h360M23 110h48m194 4h33m-6 12h42m-265 6h26m-84-9h16"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity=".85"
      />
      <path
        d="M80 25q7 0 10 5 5-7 13-7m-1 15q4 0 7 4 3-5 8-5"
        fill="none"
        stroke={night}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <ellipse cx="180" cy="135" rx="63" ry="5" fill={night} opacity=".13" />
      <g>
        <path
          fill={night}
          d="M145 101 93 99q-9 0 3 7l19 8-10 5q-8 6 9 6l49-8z"
        />
        <path
          fill={wing}
          d="M189 80q37-51 92-51c8 0 9 4 1 9l-32 14q11-2 8 4-10 14-45 38z"
        />
        <path
          fill="#fff"
          d="M112 102q44-6 56-49c10-37 68-40 74 3 3 28-29 58-68 65q-41 9-62-19"
        />
        <path
          fill="#bedbff"
          d="M114 104c37 24 90 5 115-17-28 39-94 50-115 17"
        />
        <path
          fill={wing}
          d="M224 32q-36-10-44 28l-5 16-21 4 13-29q17-38 57-19M183 86C135 65 116 48 48 40c-10-1-11 4 0 10l48 23q-24-3-13 6 16 12 46 19-18 4-4 9 36 9 58-21"
        />
        <path fill="#77bdff" d="M47 40q73 6 136 46Q98 54 47 40" />
        <path
          fill={night}
          d="M102 66q23 8 49 21-28-5-49-21m26 25 32 4q-17 6-32-4"
        />
        <path fill="#ffaf26" d="M232 56q35 1 27 21-3-8-28-5z" />
        <path
          d="M231 70q10-1 15 0"
          fill="none"
          stroke="#da741c"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="214" cy="56" r="6.5" fill="#102947" />
        <circle cx="216" cy="54" r="2.2" fill="white" />
        <ellipse cx="203" cy="69" rx="8" ry="4" fill="#ffb499" />
      </g>
      {empty && (
        <g transform="translate(252 77) rotate(10 16 20)">
          <rect fill="white" x="-5" y="-5" width="42" height="51" rx="10" />
          <path fill={night} d="M5 4h22v31L16 28 5 35z" />
        </g>
      )}
    </svg>
  )
}
