import type { City } from './model';

// A separate silhouette for each profile, drawn in the dashboard palette.
export function Skyline({ city }: { city: City }) {
  return (
    <svg
      className="landscape skyline"
      aria-hidden="true"
      viewBox="0 0 760 280"
      preserveAspectRatio="xMaxYMax slice"
    >
      <defs>
        <linearGradient id="smSky" x2="0" y2="1">
          <stop stopColor="#0c4036" />
          <stop offset=".6" stopColor="#6dba96" />
          <stop offset="1" stopColor="#e9e9a1" />
        </linearGradient>
        <linearGradient id="smShade">
          <stop stopColor="#0c4036" />
          <stop offset="1" stopColor="#0c4036" stopOpacity="0" />
        </linearGradient>
        <pattern
          id="smLights"
          width="14"
          height="17"
          patternUnits="userSpaceOnUse"
        >
          <path fill="#94d6aa" d="M3 3h5v8H3z" />
          <path fill="#ffd690" d="M3 4h5v2H3z" />
        </pattern>
      </defs>
      <path fill="url(#smSky)" d="M0 0h760v280H0z" />
      <circle cx="640" cy="114" r="52" fill="#ffefb1" />
      <path
        d="M456 86q8-2 12 4q6-8 14-7m-1 18q6-1 10 3q4-6 10-5m200-43q7-2 13 3q5-7 12-6"
        fill="none"
        stroke="#154d42"
        strokeWidth="2"
      />
      {[0, 1, 2].map((n) => (
        <g key={n} fill={['#478b73', '#246453', '#144c42'][n]}>
          {Array.from({ length: 25 }, (_, i) => {
            const h =
              32 +
              ((i * 37 + n * 23) % 74) * (city === 'warszawa' ? 1.5 : 0.65) +
              40 -
              n * 25;
            return (
              <g
                key={i}
                transform={
                  'translate(' + (i * 32 - n * 13) + ' ' + (246 - h) + ')'
                }
              >
                <path d={'M0 0h34v' + h + 'H0z'} />
                {city !== 'warszawa' ? (
                  <path d="M-1 0l18-14L35 0Z" />
                ) : (
                  <path d="M5 0v-6h10v6" />
                )}
                <rect
                  x={3}
                  y={5}
                  width={27}
                  height={h - 7}
                  fill="url(#smLights)"
                  opacity={0.15 + n * 0.15}
                />
              </g>
            );
          })}
        </g>
      ))}
      <g fill="#093b34">
        {city === 'warszawa' ? (
          <>
            <path d="M515 245V150h25v-43h15V73h10V51h10V17h3v34h9v22h10v34h15v43h25v95Z" />
            <path
              fill="url(#smLights)"
              d="M562 107h27v113h-27zM542 151h12v69h-12zM599 151h12v69h-12z"
            />
            <circle cx="576" cy="88" r="9" fill="#ffda91" />
            <path stroke="#093b34" strokeWidth="2" d="M576 81v7h6" />
          </>
        ) : city === 'rybnik' ? (
          <>
            <path d="M468 231v-95l13-14 8-82 9 82 12 14v95zm98 0v-95l13-14 8-82 9 82 12 14v95z" />
            <path d="M490 230v-60l48-55 50 55v60z" />
            <path
              fill="url(#smLights)"
              d="M478 145h20v73h-20zM578 145h20v73h-20z"
            />
            <circle cx="538" cy="161" r="12" fill="#ffda91" />
          </>
        ) : (
          <>
            <path d="M421 230v-57l36-35h55v-32h11q-15-23 13-38l3-36 3 36q28 15 13 38h11v32h55l36 35v57z" />
            <path fill="url(#smLights)" d="M443 176h192v50H443z" />
            <circle cx="539" cy="129" r="12" fill="#ffda91" />
            <path stroke="#083c31" strokeWidth="2" d="M539 120v9h8" />
          </>
        )}
        <path d="M0 245q100-60 350-10t410-24v69H0Z" />
        {Array.from({ length: 14 }, (_, i) => (
          <circle
            key={i}
            cx={350 + i * 34}
            cy={244 + Math.sin(i) * 10}
            r={22 + (i % 4) * 4}
          />
        ))}
      </g>
      <path fill="url(#smShade)" d="M0 0h525v280H0z" />
    </svg>
  );
}
