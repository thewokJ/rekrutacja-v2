// Layered ridgelines with seeded variation keep the landscape stable across renders.
function ridge(level: number, color: string, scale: number) {
  let seed = 137 + level;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const height = (x: number) =>
    level +
    21 * Math.sin(x / 97 + level) +
    9 * Math.cos(x / 44 + level) -
    Math.max(0, x - 530) * 0.24;
  const points = Array.from({ length: 151 }, (_, i) => [i * 5, height(i * 5) + random() * 5]);
  return (
    <g fill={color}>
      <polygon points={'0,280 ' + points.join(' ') + ' 750,280'} />
      {scale > 0 &&
        points.map(([x, y]) => (
          <use
            key={x}
            href="#pine"
            transform={`translate(${x} ${y + 7}) scale(${scale * (0.18 + random() * 0.86)})`}
          />
        ))}
    </g>
  );
}
const landscape = (
  <svg
    className="landscape"
    viewBox="0 0 740 260"
    aria-hidden="true"
    preserveAspectRatio="xMaxYMid slice"
  >
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stopColor="#73bca3" />
        <stop offset=".62" stopColor="#ffedb3" />
      </linearGradient>
      <linearGradient id="mist">
        <stop stopColor="#0c4036" />
        <stop offset=".52" stopColor="#0c4036" stopOpacity="0" />
      </linearGradient>
      <path
        id="pine"
        d="M0 -100 -8 -71 -4 -74 -13 -54 -7 -57 -17 -34 -10 -38 -22 -12 -3 -17 -2 0 2 0 3 -17 22 -12 10 -38 17 -34 7 -57 13 -54 4 -74 8 -71Z"
      />
    </defs>
    <rect width="740" height="260" fill="url(#sky)" />
    <circle cx="430" cy="111" r="73" fill="#ffffcd" opacity=".18" />
    <circle cx="430" cy="111" r="54" fill="#fff5c3" />
    <path
      d="M245 92h167l-68 -5 -17 -6 -37 6ZM455 74h130l-52 -4 -12 -5Z"
      fill="#fff6d5"
      opacity=".6"
    />
    {ridge(134, '#9cc19d', 0)}
    {ridge(157, '#589983', 0.13)}
    {ridge(183, '#327968', 0.23)}
    <g stroke="#133f39" strokeWidth="5" fill="#133f39">
      <path d="M543 206 557 105H598L613 206M550 154H605L557 109M599 109 551 154 611 201M605 154 545 201M539 106H616M552 84H603V105H552Z" />
      <path d="M542 83 557 74H598L613 83Z" />
      <path d="M578 75V24M540 106V94H615V106M559 105V198M568 105V198" strokeWidth="2" />
      <path d="M554 91H601" stroke="#ffe8a6" strokeWidth="7" strokeDasharray="9 3" />
      <path d="M578 26q14 6 36 2v10q-22 4 -36 -2" stroke="none" fill="white" />
      <path d="M578 36q14 6 36 2v10q-22 4 -36 -2" stroke="none" fill="#da4250" />
      <path
        d="M312 57q7 0 10 5 4 -6 11 -7M340 45q5 0 8 4 3 -5 9 -6M351 69q4 0 7 3 2 -4 7 -5"
        fill="none"
        strokeWidth="2"
      />
    </g>
    {ridge(222, '#155849', 0.47)}
    {ridge(252, '#0c4036', 0.63)}
    <g fill="#092f2b">
      <use href="#pine" transform="translate(704 270) scale(2.35)" />
      <use href="#pine" transform="translate(657 280) scale(1.63)" />
      <use href="#pine" transform="translate(739 280) scale(2.02)" />
    </g>
    <rect width="740" height="260" fill="url(#mist)" />
  </svg>
);
export function Frontier() {
  return landscape;
}
