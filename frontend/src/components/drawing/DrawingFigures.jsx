import { useMemo } from 'react'
import { VIEWS, isometricFaces, joinLines, turnShape, viewSize } from '../../utils/drawingGeometry'

const FACE_COLORS = { top: '#e3ebf3', front: '#c3d2e1', left: '#a3b8cd' }
const LINE_STYLE = {
  visible: { stroke: '#0f172a', strokeWidth: 3.4 },
  hidden: { stroke: '#334155', strokeWidth: 1.8, strokeDasharray: '8 5' },
}

export function IsometricPicture({ shape, turned = false, arrow = true, unit = 24, label = 'Hình không gian của vật thể' }) {
  const faces = useMemo(() => isometricFaces(turned ? turnShape(shape) : shape), [shape, turned])
  const [length, width, height] = shape.size
  const screen = ([a, b]) => [a * unit * 0.866, -b * unit * 0.5]
  const point = (x, y, z) => screen([x - y, x + y + 2 * z])
  const showArrow = arrow && !turned
  const left = -width * unit * 0.866 - 8
  const right = (length + (showArrow ? 1.4 : 0)) * unit * 0.866 + 8
  const top = -(length + width + 2 * height) * unit * 0.5 - 8
  const bottom = showArrow ? unit * 1.6 : 8
  const from = point(length / 2, -2.6, 0)
  const to = point(length / 2, -0.7, 0)
  return (
    <svg role="img" aria-label={label} viewBox={`${left} ${top} ${right - left} ${bottom - top}`} className="mx-auto w-full" style={{ maxWidth: (right - left) * 1.3 }}>
      {faces.map(({ name, points, edges }, index) => (
        <g key={index}>
          <polygon points={points.map((item) => screen(item).join(',')).join(' ')} fill={FACE_COLORS[name]} stroke={FACE_COLORS[name]} strokeWidth="0.6" />
          {edges.map(([start, end], edge) => {
            const [x1, y1] = screen(start)
            const [x2, y2] = screen(end)
            return <line key={edge} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
          })}
        </g>
      ))}
      {showArrow && (
        <g stroke="#c2410c" fill="#c2410c">
          <defs><marker id="front-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 8 4 0 8z" stroke="none" /></marker></defs>
          <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} strokeWidth="2" markerEnd="url(#front-arrow)" />
          <text x={from[0]} y={from[1] + 13} textAnchor="middle" stroke="none" fontSize="11" fontWeight="600">Từ trước</text>
        </g>
      )}
    </svg>
  )
}

const CELL = 36
const GAP = 2

/** Cabinet picture of lesson 11: the front face at true size, depth at 45° and half length. */
export function ObliquePicture({ shape, unit = 28, label }) {
  const [length, width, height] = shape.size
  const depth = Math.SQRT1_2 / 2
  const screen = ([x, y, z]) => [(x - y * depth) * unit, -(z + y * depth) * unit]
  const left = -width * depth * unit - 8
  const top = -(height + width * depth) * unit - 8
  return (
    <svg role="img" aria-label={label} viewBox={`${left} ${top} ${length * unit + 8 - left} ${8 - top}`} className="mx-auto w-full" style={{ maxWidth: (length * unit + 8 - left) * 1.3 }}>
      {isometricFaces(shape).map(({ name, corners, sides }, index) => (
        <g key={index}>
          <polygon points={corners.map((corner) => screen(corner).join(',')).join(' ')} fill={FACE_COLORS[name]} stroke={FACE_COLORS[name]} strokeWidth="0.6" />
          {sides.map(([from, to], side) => {
            const [[x1, y1], [x2, y2]] = [screen(from), screen(to)]
            return <line key={side} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
          })}
        </g>
      ))}
    </svg>
  )
}

/**
 * Three views in first-angle positions on a grid, or only the `front` one.
 * With `onNode` / `onCell` the grid takes clicks; `marks` colours checked segments.
 */
export function DrawingSheet({ shape, views, only, hatch = {}, answer, marks = {}, start, onNode, onCell, label }) {
  const [length, width, height] = shape.size
  const shown = VIEWS.filter(({ id }) => !only || id === only)
  const origin = { front: [1, 1], left: [1 + length + GAP, 1], top: [1, 1 + height + GAP] }
  const cols = only ? length + 2 : length + width + GAP + 2
  const rows = only ? height + 2 : height + width + GAP + 2

  return (
    <svg role={onNode ? 'group' : 'img'} aria-label={label} viewBox={`0 0 ${cols * CELL} ${rows * CELL}`} className="mx-auto w-full touch-manipulation select-none" style={{ maxWidth: cols * CELL * 1.15 }}>
      <defs>
        <pattern id="hatching" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" stroke="#475569" strokeWidth="1.6" /></pattern>
      </defs>
      {shown.map(({ id, label: name }) => {
        const size = viewSize(shape, id)
        const [ox, oy] = origin[id]
        const at = (u, v) => [(ox + u) * CELL, (oy + size.rows - v) * CELL]
        const drawLines = (segments, style) => joinLines(segments).map((line) => {
          const [x1, y1] = at(line.u1, line.v1)
          const [x2, y2] = at(line.u2, line.v2)
          return <line key={`${line.keys[0]}${line.type}`} x1={x1} y1={y1} x2={x2} y2={y2} strokeLinecap={line.type === 'visible' ? 'square' : 'butt'} {...LINE_STYLE[line.type]} {...style} />
        })
        const group = (state) => Object.fromEntries(Object.entries(views[id] || {}).filter(([key]) => (marks[id]?.[key] || 'plain') === state))
        return (
          <g key={id}>
            <text x={ox * CELL} y={oy * CELL - 11} fontSize="13" fontWeight="600" fill="#475569">{only ? 'Hình cắt A–A' : name}</text>
            {Array.from({ length: size.cols + 1 }, (_, u) => <line key={`u${u}`} x1={at(u, 0)[0]} y1={at(u, 0)[1]} x2={at(u, size.rows)[0]} y2={at(u, size.rows)[1]} stroke="#dbe4ed" />)}
            {Array.from({ length: size.rows + 1 }, (_, v) => <line key={`v${v}`} x1={at(0, v)[0]} y1={at(0, v)[1]} x2={at(size.cols, v)[0]} y2={at(size.cols, v)[1]} stroke="#dbe4ed" />)}
            {id === 'front' && Object.keys(hatch).map((key) => {
              const [u, v] = key.split(':').map(Number)
              const [x, y] = at(u, v + 1)
              const wrong = marks.hatch?.[key]
              return <g key={key}>{wrong && <rect x={x} y={y} width={CELL} height={CELL} fill="#fecaca" />}<rect x={x} y={y} width={CELL} height={CELL} fill="url(#hatching)" /></g>
            })}
            {answer?.[id] && drawLines(answer[id], { stroke: '#059669', strokeWidth: 7, strokeOpacity: 0.35, strokeDasharray: undefined })}
            {drawLines(group('plain'))}
            {drawLines(group('wrongType'), { stroke: '#d97706' })}
            {drawLines(group('extra'), { stroke: '#dc2626' })}
            {onCell && id === 'front' && Array.from({ length: size.cols * size.rows }, (_, index) => {
              const u = index % size.cols
              const v = Math.floor(index / size.cols)
              const [x, y] = at(u, v + 1)
              return <rect key={index} x={x} y={y} width={CELL} height={CELL} fill="transparent" className="cursor-pointer hover:fill-blue-500/20" role="button" aria-label={`Ô cột ${u + 1}, hàng ${v + 1} từ dưới lên`} onClick={() => onCell(`${u}:${v}`)} />
            })}
            {onNode && Array.from({ length: (size.cols + 1) * (size.rows + 1) }, (_, index) => {
              const u = index % (size.cols + 1)
              const v = Math.floor(index / (size.cols + 1))
              const [x, y] = at(u, v)
              const active = start?.view === id && start.u === u && start.v === v
              const press = () => onNode({ view: id, u, v })
              return (
                <g key={index} role="button" tabIndex={0} aria-label={`${name}: điểm ${u}, ${v}`} aria-pressed={active} className="group cursor-pointer outline-none" onClick={press}
                  onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); press() } }}>
                  <rect x={x - CELL / 2} y={y - CELL / 2} width={CELL} height={CELL} fill="transparent" />
                  <circle cx={x} cy={y} r={active ? 7 : 3} className={active ? 'fill-orange-600' : 'fill-slate-400 group-hover:fill-blue-600 group-focus-visible:fill-orange-600'} />
                </g>
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}

const THICK = { stroke: '#0f172a', strokeWidth: 0.7, fill: 'none' }
const THIN = { stroke: '#334155', strokeWidth: 0.3, fill: 'none' }
const AXIS = { stroke: '#1f4e79', strokeWidth: 0.3, strokeDasharray: '6 1.5 1 1.5', fill: 'none' }
const Label = ({ x, y, children }) => <text x={x} y={y} fontSize="4" textAnchor="middle" fill="#334155">{children}</text>
// Three quarters of a circle: the root of a thread seen from its end.
const openRing = (cx, cy, r) => `M${cx} ${cy - r}A${r} ${r} 0 1 0 ${cx + r} ${cy}`

/** Model answers for the two thread drawings of lesson 13; 1 user unit = 1 mm. */
export function ThreadAnswer({ kind }) {
  if (kind === 'shaft') {
    return (
      <svg role="img" aria-label="Lời giải: trục có ren ngoài M30" viewBox="0 0 120 58" className="mx-auto w-full max-w-xl">
        <rect x="10" y="12" width="50" height="30" {...THICK} />
        <path d="M10 14.5H50M10 39.5H50" {...THIN} />
        <path d="M50 12V42" {...THICK} />
        <path d="M5 27H65M75 27H113M94 8V46" {...AXIS} />
        <circle cx="94" cy="27" r="15" {...THICK} />
        <path d={openRing(94, 27, 12.5)} {...THIN} />
        <Label x={30} y={51}>Phần ren 40</Label><Label x={35} y={8}>Dài 50, ren M30</Label><Label x={94} y={51}>Nhìn vào đầu ren</Label>
      </svg>
    )
  }
  return (
    <svg role="img" aria-label="Lời giải: ống có ren trong" viewBox="0 0 140 66" className="mx-auto w-full max-w-xl">
      <defs><pattern id="thread-hatch" width="2.5" height="2.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2.5" stroke="#475569" strokeWidth="0.35" /></pattern></defs>
      <rect x="10" y="10" width="60" height="7.5" fill="url(#thread-hatch)" /><rect x="10" y="42.5" width="60" height="7.5" fill="url(#thread-hatch)" />
      <rect x="10" y="10" width="60" height="40" {...THICK} />
      <path d="M10 17.5H70M10 42.5H70M45 15V45" {...THICK} />
      <path d="M10 15H45M10 45H45" {...THIN} />
      <path d="M5 30H75M85 30H135M110 6V54" {...AXIS} />
      <circle cx="110" cy="30" r="20" {...THICK} /><circle cx="110" cy="30" r="12.5" {...THICK} />
      <path d={openRing(110, 30, 15)} {...THIN} />
      <Label x={27} y={58}>Phần ren 35</Label><Label x={40} y={7}>Dài 60</Label><Label x={110} y={60}>Nhìn vào đầu ren</Label>
    </svg>
  )
}

/** Plan of a one-storey house, dimensions between wall axes. 1 user unit = 20 mm. */
export function FloorPlan() {
  const wall = { stroke: '#0f172a', strokeWidth: 10, strokeLinecap: 'square' }
  const rooms = [[120, 255, 'Phòng khách'], [345, 255, 'Phòng ngủ'], [120, 75, 'Bếp – ăn'], [307, 75, 'Làm việc'], [412, 75, 'Vệ sinh']]
  // [x, y, length, vertical]
  const windows = [[150, 360, 60, 0], [450, 230, 60, 1], [90, 0, 60, 0], [280, 0, 60, 0], [400, 0, 30, 0]]
  // [gap start, gap end, arc]: door leaf and swing
  const doors = [
    ['M40 360H90', 'M40 360V310A50 50 0 0 1 90 360'],
    ['M240 270V310', 'M240 310H280A40 40 0 0 0 240 270'],
    ['M160 150H200', 'M160 150V190A40 40 0 0 0 200 150'],
    ['M260 150H300', 'M260 150V110A40 40 0 0 1 300 150'],
    ['M390 150H425', 'M390 150V115A35 35 0 0 1 425 150'],
  ]
  const dims = [[0, 240, '4800'], [240, 375, '2700'], [375, 450, '1500']]
  return (
    <svg role="img" aria-label="Mặt bằng nhà một tầng: phòng khách 4800 × 4200, phòng ngủ 4200 × 4200, bếp – ăn 4800 × 3000, làm việc 2700 × 3000, vệ sinh 1500 × 3000" viewBox="-75 -60 550 500" className="mx-auto w-full max-w-xl">
      <path d="M0 0H450V360H0ZM240 0V360M0 150H450M375 0V150" fill="none" {...wall} />
      {windows.map(([x, y, size, vertical]) => (
        <g key={`${x}-${y}`} fill="#fff" stroke="#0f172a" strokeWidth="1.2">
          <rect x={vertical ? x - 5 : x} y={vertical ? y : y - 5} width={vertical ? 10 : size} height={vertical ? size : 10} />
          <path d={vertical ? `M${x} ${y}v${size}` : `M${x} ${y}h${size}`} />
        </g>
      ))}
      {doors.map(([gap, leaf]) => <g key={gap} fill="none"><path d={gap} stroke="#fff" strokeWidth="12" /><path d={leaf} stroke="#0f172a" strokeWidth="1.4" /></g>)}
      <g fontSize="15" fontWeight="600" fill="#0f172a" textAnchor="middle">{rooms.map(([x, y, name]) => <text key={name} x={x} y={y} fontSize={name === 'Vệ sinh' ? 13 : 15}>{name}</text>)}</g>
      <g stroke="#475569" strokeWidth="1" fontSize="13" textAnchor="middle">
        {dims.map(([from, to, text]) => <g key={text}><path d={`M${from} -10V-38M${to} -10V-38M${from} -32H${to}`} /><path d={`M${from - 4} -28l8 -8M${to - 4} -28l8 -8`} /><text x={(from + to) / 2} y="-38" stroke="none" fill="#0f172a">{text}</text></g>)}
        {[[0, 240, '4800'], [240, 450, '4200']].map(([from, to, text]) => <g key={text}><path d={`M${from} 370V400M${to} 370V400M${from} 394H${to}`} /><path d={`M${from - 4} 398l8 -8M${to - 4} 398l8 -8`} /><text x={(from + to) / 2} y="389" stroke="none" fill="#0f172a">{text}</text></g>)}
        {[[0, 150, '3000'], [150, 360, '4200']].map(([from, to, text]) => <g key={text}><path d={`M-10 ${from}H-40M-10 ${to}H-40M-34 ${from}V${to}`} /><path d={`M-38 ${from + 4}l8 -8M-38 ${to + 4}l8 -8`} /><text transform={`translate(-39 ${(from + to) / 2}) rotate(-90)`} stroke="none" fill="#0f172a">{text}</text></g>)}
      </g>
      <text x="225" y="428" textAnchor="middle" fontSize="14" fontWeight="600" fill="#334155">Mặt bằng (kích thước theo trục tường, mm)</text>
    </svg>
  )
}
