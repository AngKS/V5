import type { AreaId } from "@/lib/skill-groups";

const yellow = "var(--yellow)",
  ink = "var(--ink)",
  blue = "var(--accent)",
  paper = "var(--sheet)";

// Draw at icon scale so the same print stays sharp in the compact picker.
function Drawing({ area }: { area: AreaId }) {
  switch (area) {
    case "languages":
      return (
        <>
          <rect x="57" y="26" width="128" height="86" rx="7" />
          <path d="M57 44H185" />
          <path d="M68 35h1m9 0h1m9 0h1" strokeWidth="5" />
          <path
            d="m98 60-18 16 18 15m46-31 18 16-18 15"
            stroke={blue}
            strokeWidth="7"
            fill="none"
          />
          <path d="m128 54-14 43" strokeWidth="7" />
          <path d="M43 109h156l-5 10H51Z" fill={yellow} />
          <path d="M108 109h26l-3 4h-20Z" fill={ink} />
        </>
      );
    case "ml":
      return (
        <>
          {[0, 90, 180, 270].map((angle) => (
            <g key={angle} transform={"rotate(" + angle + " 120 72)"}>
              {[90, 105, 120, 135, 150].map((x) => (
                <rect
                  key={x}
                  x={x - 3}
                  y="14"
                  width="6"
                  height="17"
                  fill={yellow}
                />
              ))}
            </g>
          ))}
          <rect x="76" y="28" width="88" height="88" rx="9" />
          <rect x="84" y="36" width="72" height="72" rx="4" fill={blue} />
          <path
            d="M98 59 120 86 142 72 120 52 98 85 120 70 98 59 120 52M98 85l22 1m0-16 22 2"
            stroke={paper}
            strokeWidth="2"
            fill="none"
          />
          {[
            [98, 59],
            [98, 85],
            [120, 52],
            [120, 70],
            [120, 86],
            [142, 72],
          ].map(([x, y]) => (
            <circle
              key={x + "-" + y}
              cx={x}
              cy={y}
              r={5.5}
              fill={x === 120 ? yellow : paper}
              strokeWidth="2"
            />
          ))}
        </>
      );
    case "llms":
      return (
        <>
          <path
            d="M106 54h80q10 0 10 10v41q0 10-10 10h-6v17l-23-17h-51q-10 0-10-10V64q0-10 10-10Z"
            fill={yellow}
          />
          <path d="M157 22H60q-10 0-10 10v51q0 10 10 10h12v20l26-20h59q10 0 10-10V32q0-10-10-10Z" />
          <path
            d="M112 33q4 21 24 25-20 4-24 25-4-21-24-25 20-4 24-25Z"
            fill={yellow}
          />
          <path
            d="M79 40v14m-7-7h14m54 20v12m-6-6h12M130 103h2m12 0h2m12 0h2"
            strokeWidth="4"
          />
        </>
      );
    case "data":
      return (
        <>
          {[91, 65, 39].map((y) => (
            <g key={y}>
              <path d={`M69 ${y}v23a51 15 0 0 0 102 0V${y}Z`} />
              <ellipse cx="120" cy={y} rx="51" ry="15" fill={yellow} />
              <circle cx="88" cy={y + 22} r="3" fill={blue} stroke="none" />
              <path d={`M98 ${y + 23}l12 1m39 -1 11 -3`} strokeWidth="3" />
            </g>
          ))}
          <path d="M89 39q12-7 36-6" fill="none" stroke={paper} />
        </>
      );
    case "devops":
      return (
        <>
          <path d="M76 78a21 21 0 0 1 2-42 34 34 0 0 1 64-3 18 18 0 0 1 26 11 18 18 0 0 1 0 35Z" />
          <path d="M114 72V50h-13l19-19 19 19h-13v22" fill={yellow} />
          {[69, 96].map((y) => (
            <g key={y} transform={"translate(0 " + y + ")"}>
              <rect x="63" width="114" height="26" rx="5" />
              <path d="M75 10v7m8-7v7m8-7v7m8-7v7" strokeWidth="3" />
              <circle cx="161" cy="13" r="5" fill={yellow} />
              <circle cx="145" cy="13" r="3" fill={blue} stroke="none" />
            </g>
          ))}
        </>
      );
    case "web":
      return (
        <>
          <rect x="48" y="23" width="128" height="88" rx="6" />
          <path d="M48 42h128M62 32h1m9 0h1m9 0h1" />
          <path d="M61 54h44v43H61z" fill={yellow} />
          <path d="M61 97l17-22 9 11 6-8 12 19Z" fill={paper} />
          <circle cx="94" cy="66" r="4" fill={ink} stroke="none" />
          <path d="M116 57h22m-22 13h33m-33 9h33m-33 9h23" />
          <rect x="147" y="51" width="44" height="80" rx="7" fill={paper} />
          <path d="M154 63h30v55h-30z" fill={blue} />
          <path d="M165 57h8m-7 67h6" />
          <path d="M161 91h16m-8-8v16" stroke={paper} />
        </>
      );
    case "design":
      return (
        <>
          <path
            d="M50 36h140M50 102a70 66 0 0 1 140 0"
            stroke={paper}
            fill="none"
          />
          <path d="M120 37 88 86l17 18h30l17-18Z" fill={yellow} />
          <path d="M120 40v40" />
          <circle cx="120" cy="82" r="7" />
          <rect x="100" y="104" width="40" height="16" rx="2" />
          <path d="M108 112h24" strokeWidth="2" />
          {[50, 190].map((x) => (
            <g key={x}>
              <circle cx={x} cy="36" r="6" fill={yellow} />
              <rect x={x - 6} y="96" width="12" height="12" />
            </g>
          ))}
          <rect x="113" y="29" width="14" height="14" />
        </>
      );
  }
}

export function SkillArt({ area }: { area: AreaId }) {
  return (
    <svg
      viewBox="0 0 240 146"
      fill={paper}
      stroke={ink}
      strokeWidth="3.5"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path
        d="M35 57q1 13 13 14-12 2-13 15-2-13-14-15 12-1 14-14Zm166 11q1 9 10 10-9 1-10 11-1-10-10-11 9-1 10-10Z"
        strokeWidth="2"
        fill={yellow}
      />
      <path
        d="m45 102-20 12 24-7-10 15 22-15m112-78 12-18-4 18 24-10-24 20"
        fill={paper}
        stroke="none"
      />
      <g
        transform="rotate(-7 120 73)"
        style={{ filter: "drop-shadow(4px 5px 0 var(--ink))" }}
      >
        <Drawing area={area} />
      </g>
    </svg>
  );
}
