export default function BallotArt() {
  return (
    <svg className="art" viewBox="0 0 480 294" fill="none" aria-hidden="true">
      <ellipse cx="242" cy="265" rx="209" ry="17" fill="#bcded5" />
      <path
        fill="#ccebe3"
        d="M51 248C17 221 4 165 38 123s76-22 107-58C225-24 294 5 328 57s91 22 121 96c15 37-1 82-23 94z"
      />
      <g
        stroke="#11383f"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M137 149 182 110H375L334 149Z" fill="#54b9a8" />
        <path d="m334 149 41-39v119l-41 36z" fill="#005b57" />
        <path fill="#087a70" d="M137 149h197v116H137z" />
        <path d="m133 150 45-43h202l-44 43z" fill="#8bd5bf" />
        <path d="M133 150h203v14H133z" fill="#38a999" />
        <path d="m336 150 44-43v14l-44 43z" fill="#148b7a" />
        <path d="m185 131 9-9h134l-8 9z" fill="#11383f" />
        <path d="m212 130-27-92 105-27 31 119Z" fill="#fffefa" />
        <g transform="rotate(-14 250 76)">
          <path
            d="m251 31 5 10 12 2-9 9 2 11-10-5-11 5 2-11-8-9 11-2z"
            fill="#ffc346"
          />
          {[74, 91, 108].map((y, i) => (
            <g key={y}>
              <path d={"M211 " + y + "h12"} />
              {[232, 244, 256, 268, 280, 292].map((x, j) => (
                <circle
                  key={x}
                  cx={x}
                  cy={y}
                  r="4"
                  strokeWidth="2"
                  fill={j === [5, 1, 3][i] ? "#138a78" : "white"}
                />
              ))}
            </g>
          ))}
        </g>
        <path d="M185 131h135" />
        <rect x="201" y="184" width="69" height="60" rx="9" fill="#fffefa" />
        <path
          d="m235 193 7 14 16 2-12 11 3 15-14-7-14 7 3-15-11-11 15-2Z"
          fill="#ffbf39"
        />
        <g transform="rotate(-12 103 225)">
          <rect x="35" y="182" width="137" height="82" rx="6" fill="#fed687" />
          <path d="m38 262 58-47q7-6 15 0l58 47" fill="#ffbc3d" />
          <path d="m37 185 59 44q7 6 15 0l59-44" fill="#ffe5ac" />
        </g>
        <path
          d="M89 161C15 114 101 64 121 111c13 32-57 24-35-23q11-22 42-30"
          strokeDasharray="5 8"
          strokeWidth="2.7"
        />
        <path d="m110 53 55-16-25 43-6-20z" fill="#fffefa" />
        <path d="m134 60 31-23" />
        <g transform="rotate(14 405 215)">
          <rect x="362" y="192" width="94" height="60" fill="#fffefa" rx="6" />
          <path d="m365 249 37-30q6-5 12 0l39 30" fill="#e5f5f0" />
          <path d="m364 194 38 32q7 5 13 0l39-32" fill="#fffefa" />
        </g>
      </g>
    </svg>
  );
}
