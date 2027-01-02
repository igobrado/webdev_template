import type { ReactNode } from 'react'

import type { DrawingKey } from '@/lib/drawings'

type Point = readonly [x: number, y: number]

// Ista čestica u svakoj skici; mijenja se samo ono o čemu rečenica govori. Svjetlija ploha je predmet posla.
const A: Point = [120, 96]
const B: Point = [420, 64]
const C: Point = [470, 330]
const D: Point = [96, 372]
const CORNERS = [A, B, C, D]
const OUTLINE = CORNERS.join(' ')

const line = 'fill-none stroke-on-page stroke-[2.5] [stroke-linejoin:round]'
const thin = 'fill-none stroke-on-page stroke-[1.25]'
const subject = 'fill-subject stroke-on-page stroke-[2.5]'
const dashed = '[stroke-dasharray:9_7]'

const Points = ({ at = CORNERS }: { at?: readonly Point[] }) =>
  at.map(([x, y]) => (
    <circle
      key={`${x}-${y}`}
      cx={x}
      cy={y}
      r={6}
      className="fill-accent stroke-on-page stroke-[2.5]"
    />
  ))

type LabelProps = { at: Point; strong?: boolean; turned?: boolean; children: string }

const Label = ({ at: [x, y], strong, turned, children }: LabelProps) => (
  <text
    transform={`translate(${x} ${y})${turned ? ' rotate(90)' : ''}`}
    textAnchor="middle"
    className={`fill-on-page ${strong ? 'text-[22px] font-semibold' : 'text-[18px] font-medium'}`}
  >
    {children}
  </text>
)

const Plot = ({ filled = false }) => (
  <polygon points={OUTLINE} className={filled ? subject : line} />
)

/** Zgrade stoje usporedno s ulicom. */
const Turned = ({ around, children }: { around: string; children: ReactNode }) => (
  <g transform={`rotate(-6.4 ${around})`}>{children}</g>
)
const HOUSE = '210 280'
const BUILDING = '280 220'

const House = ({ className = 'fill-[url(#srafura)] stroke-on-page stroke-[2.5]' }) => (
  <Turned around={HOUSE}>
    <rect x={150} y={236} width={120} height={80} className={className} />
  </Turned>
)

const DIVISION: Point[] = [
  [290, 78],
  [306, 348],
]

const drawings: Record<DrawingKey, ReactNode> = {
  parcel: (
    <>
      <Plot filled />
      <Points />
      <Label at={[284, 222]} strong>
        1204
      </Label>
    </>
  ),
  subdivision: (
    <>
      <polygon points={[DIVISION[0], B, C, DIVISION[1]].join(' ')} className="fill-subject" />
      <Plot />
      <polyline points={DIVISION.join(' ')} className={`${line} ${dashed}`} />
      <House />
      <Points at={[...CORNERS, ...DIVISION]} />
      <Label at={[204, 170]} strong>
        1204/1
      </Label>
      <Label at={[378, 210]} strong>
        1204/2
      </Label>
    </>
  ),
  boundary: (
    <>
      <polygon points="384,68 420,64 470,330 424,335" className="fill-subject" />
      <path d="M420 64 120 96 96 372 470 330" className={line} />
      <path d="M384 68 424 335M420 64 470 330" className={`${line} ${dashed}`} />
      <House />
      <Points at={[A, D]} />
      <Label at={[250, 180]} strong>
        1204
      </Label>
      <Label at={[428, 206]} strong>
        ?
      </Label>
    </>
  ),
  areas: (
    <>
      <polygon points="120,96 168,91 150,366 96,372" className="fill-subject" />
      <Plot />
      <path d="M168 91 150 366" className={`${line} ${dashed}`} />
      <Points />
      <Label at={[306, 186]} strong>
        812 m²
      </Label>
      <Label at={[306, 222]} strong>
        ≠
      </Label>
      <Label at={[306, 258]} strong>
        706 m²
      </Label>
    </>
  ),
  unregistered: (
    <>
      <Plot />
      <House className={`${subject} ${dashed}`} />
      <Points />
      <Label at={[300, 160]} strong>
        1204
      </Label>
    </>
  ),
  extension: (
    <>
      <Plot />
      <House />
      <Turned around={HOUSE}>
        <rect x={270} y={256} width={80} height={60} className={subject} />
      </Turned>
      <Points />
      <Label at={[280, 160]} strong>
        1204
      </Label>
    </>
  ),
  sale: (
    <>
      <Plot filled />
      <House />
      <Points />
      <Label at={[290, 150]} strong>
        1204
      </Label>
      <Label at={[290, 178]}>812 m²</Label>
    </>
  ),
  flats: (
    <>
      <Plot />
      <Points />
      <Turned around={BUILDING}>
        <rect x={160} y={140} width={230} height={150} className={subject} />
        <path d="M260 140V290M290 140V290M160 215H260M290 215H390" className={line} />
        <Label at={[210, 186]} strong>
          1
        </Label>
        <Label at={[210, 261]} strong>
          2
        </Label>
        <Label at={[340, 186]} strong>
          3
        </Label>
        <Label at={[340, 261]} strong>
          4
        </Label>
      </Turned>
    </>
  ),
  floorplan: (
    <>
      <Plot />
      <Points />
      <Turned around={BUILDING}>
        <rect x={160} y={140} width={220} height={150} className={subject} />
        <path
          d="M250 140V290M250 220H380M160 200H250M160 308H380M160 300V316M380 300V316M396 140V290M388 140H404M388 290H404"
          className={thin}
        />
        <Label at={[270, 330]}>14,20</Label>
        <Label at={[406, 215]} turned>
          9,30
        </Label>
      </Turned>
    </>
  ),
  topography: (
    <>
      <clipPath id="cestica">
        <polygon points={OUTLINE} />
      </clipPath>
      <Plot filled />
      <path
        clipPath="url(#cestica)"
        d="M80 150C190 100 290 190 480 110M80 205C200 150 300 245 490 170M80 262C200 210 310 300 490 232M80 320C210 268 320 350 490 290"
        className={thin}
      />
      <Points />
      {(
        [
          [190, 118, '118,4'],
          [330, 208, '117,9'],
          [220, 300, '117,2'],
        ] as const
      ).map(([x, y, height]) => (
        <g key={height}>
          <circle cx={x - 34} cy={y - 6} r={3.5} className="fill-on-page" />
          <Label at={[x, y]}>{height}</Label>
        </g>
      ))}
    </>
  ),
  setout: (
    <>
      <Plot />
      <Points />
      <Turned around={BUILDING}>
        <path d="M130 170H420M130 280H420M190 140V310M360 140V310" className={thin} />
        <rect x={190} y={170} width={170} height={110} className={`${subject} ${dashed}`} />
        <Points
          at={[
            [190, 170],
            [360, 170],
            [190, 280],
            [360, 280],
          ]}
        />
      </Turned>
    </>
  ),
  utilities: (
    <>
      <Plot />
      <path d="M8 452 552 391M252 424 238 317" className="fill-none stroke-subject stroke-[18]" />
      <path d="M8 452 552 391M252 424 238 317" className={line} />
      <House />
      <Points at={[...CORNERS, [252, 425], [243, 356], [420, 406]]} />
      <Label at={[290, 160]} strong>
        1204
      </Label>
      <Label at={[284, 396]}>1,20</Label>
    </>
  ),
  asbuilt: (
    <>
      <Plot />
      <Points />
      <Turned around={BUILDING}>
        <rect x={190} y={160} width={170} height={110} className={subject} />
        <path d="M190 215H118M360 215H438M275 160V84M275 270V356" className={thin} />
        <Label at={[150, 206]}>5,10</Label>
        <Label at={[398, 206]}>6,35</Label>
        <Label at={[302, 130]}>5,60</Label>
        <Label at={[302, 320]}>6,00</Label>
      </Turned>
    </>
  ),
}

/** Čestica s odabranom situacijom. Ukras uz rečenicu: sve što kaže piše i u odgovoru, pa je čitači preskaču. */
export const Drawing = ({ name }: { name: DrawingKey }) => (
  <svg viewBox="0 0 560 500" aria-hidden="true" data-drawing={name} className="block h-auto w-full">
    <defs>
      <pattern
        id="srafura"
        width={9}
        height={9}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <path d="M0 0V9" className="stroke-on-page stroke-[1.5]" />
      </pattern>
    </defs>
    {/* susjedne čestice i ulica */}
    <path
      d="M120 96 102 8M120 96 8 108M420 64 410 8M420 64 552 50M470 330 552 321M96 372 8 382M8 420 552 359M8 482 552 421"
      className={thin}
    />
    <Label at={[56, 244]}>1203</Label>
    <Label at={[258, 44]}>1206</Label>
    <Label at={[508, 196]}>1205</Label>
    <g key={name} className="animate-answer">
      {drawings[name]}
    </g>
  </svg>
)
