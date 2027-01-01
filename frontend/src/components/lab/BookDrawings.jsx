// Technical pictures of the THCS book labs: drawings redrawn from the numbers of the books, gauges and circuits.
const INK = '#0f172a'
const View = ({ label, box = '0 0 350 300', children }) => <svg role="img" aria-label={label} viewBox={box} className="mx-auto max-h-[56vh] w-full rounded-lg bg-white">{children}</svg>
const T = ({ x, y, size = 11, anchor = 'middle', fill = INK, turn, bold, children }) => <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={bold ? 700 : 500} fill={fill} transform={turn ? `rotate(-90 ${x} ${y})` : undefined}>{children}</text>
/** A dimension line with arrows at both ends; the number sits over the middle. */
function Dim({ from, to, text }) {
  const [[a, b], [c, d]] = [from, to]
  const upright = a === c
  const tips = upright ? `M${a - 2.5} ${b + 8}L${a} ${b}L${a + 2.5} ${b + 8}ZM${c - 2.5} ${d - 8}L${c} ${d}L${c + 2.5} ${d - 8}Z` : `M${a + 8} ${b - 2.5}L${a} ${b}L${a + 8} ${b + 2.5}ZM${c - 8} ${d - 2.5}L${c} ${d}L${c - 8} ${d + 2.5}Z`
  return <g><path d={`M${a} ${b}L${c} ${d}`} stroke={INK} strokeWidth=".8" /><path d={tips} fill={INK} />{upright ? <T x={a - 4} y={(b + d) / 2} turn>{text}</T> : <T x={(a + c) / 2} y={b - 4}>{text}</T>}</g>
}
const thick = { fill: 'none', stroke: INK, strokeWidth: 2 }
const thin = { fill: 'none', stroke: INK, strokeWidth: 0.8 }
const hidden = { ...thin, strokeWidth: 1.1, strokeDasharray: '5 3' }
const axis = { ...thin, strokeDasharray: '12 3 2 3' }

/** Hình 3.6: 3 units to a millimetre. */
export const SupportDrawing = () => (
  <View label="Bản vẽ gối đỡ: hình chiếu đứng, hình chiếu bằng, kích thước 50, 25, 25, 30, 10, Ø20, yêu cầu kĩ thuật và khung tên" box="0 0 350 345">
    <rect x="4" y="4" width="342" height="337" {...thick} />
    <path d="M60 123V93H90V48H180V93H210V123Z" {...thick} /><path d="M105 48V123M165 48V123" {...hidden} /><path d="M135 40V131M135 138V236M92 186H178" {...axis} />
    <path d="M60 148.500H210V223.500H60ZM90 148.500V223.500M180 148.500V223.500" {...thick} /><circle cx="135" cy="186" r="30" {...thick} />
    <path d="M90 46V24M180 46V24M182 48H264M212 93H238M212 123H264M212 148.500H238M212 223.500H238M60 226V250M210 226V250" {...thin} />
    <Dim from={[90, 28]} to={[180, 28]} text="30" /><Dim from={[260, 48]} to={[260, 123]} text="25" /><Dim from={[234, 93]} to={[234, 123]} text="10" /><Dim from={[234, 148.5]} to={[234, 223.5]} text="25" /><Dim from={[60, 246]} to={[210, 246]} text="50" />
    <path d="M112 205L158 167L170 142H192" {...thin} /><T x="182" y="139">Ø20</T>
    <T x="248" y="180" anchor="start" bold>Yêu cầu kĩ thuật</T><T x="248" y="196" anchor="start">1. Làm tù cạnh</T><T x="248" y="211" anchor="start">2. Mạ kẽm</T>
    <path d="M110 265H346M110 265V341M110 290H346M225 265V341M110 315H225M285 290V341M285 315H346" {...thick} strokeWidth="1.2" />
    <T x="167" y="282">Người vẽ</T><T x="167" y="307">Kiểm tra</T><T x="167" y="332">Trường THCS</T><T x="285" y="283" size="14" bold>GỐI ĐỠ</T><T x="255" y="320">Thép</T><T x="315" y="307">Tỉ lệ 1:1</T><T x="315" y="332">Tờ số 03</T>
  </View>
)

/** Hình 4.8: front, side and top view with the list of parts. */
export const FrameDrawing = () => (
  <View label="Bản vẽ lắp bộ giá đỡ: ba hình chiếu, kích thước 360, 40, 158, 270, 81, Ø30, Ø21, bảng kê và khung tên" box="0 0 350 372">
    <rect x="4" y="4" width="342" height="364" {...thick} />
    <path d="M20 122H218V142H20ZM28 122V113H62Q66 113 66 108V48H75V122M210 122V113H176Q172 113 172 108V48H163V122" {...thick} strokeWidth="1.6" /><path d="M78 56H160V72H78ZM56 59H78V69H56ZM160 59H182V69H160Z" {...thick} strokeWidth="1.6" /><path d="M48 64H190" {...axis} />
    <path d="M40 113V130M48 113V130M36 130H52V142M36 130V142M190 113V130M198 113V130M186 130H202V142M186 130V142" {...hidden} />
    <path d="M44 144V160M194 144V160M75 46V26M163 46V26" {...thin} /><Dim from={[44, 157]} to={[194, 157]} text="270" /><Dim from={[75, 30]} to={[163, 30]} text="81" /><Dim from={[120, 56]} to={[120, 72]} text="" /><T x="138" y="85">Ø30</T><T x="38" y="60">Ø21</T>
    <path d="M140 64L196 30H208M172 90L212 62H224M205 132L232 98H244" {...thin} /><T x="203" y="27" bold>3</T><T x="219" y="59" bold>2</T><T x="239" y="95" bold>1</T>
    <path d="M264 142V54L270 48H298L304 54V142ZM264 122H304M264 113H304" {...thick} strokeWidth="1.6" /><circle cx="284" cy="64" r="6" {...thick} strokeWidth="1.6" /><path d="M300 48H332M306 142H332" {...thin} /><Dim from={[328, 48]} to={[328, 142]} text="158" />
    <path d="M20 178H218V220H20ZM28 178V220M210 178V220M66 178V220M75 178V220M163 178V220M172 178V220M78 191H160V207H78ZM56 194H78V204H56ZM160 194H182V204H160Z" {...thick} strokeWidth="1.6" />
    {[[44, 189], [44, 209], [194, 189], [194, 209]].map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r="3" {...thick} strokeWidth="1.4" /><circle cx={x} cy={y} r="7" {...hidden} /></g>)}
    <path d="M220 178H250M220 220H250M20 222V240M218 222V240M194 209L226 233H262" {...thin} /><Dim from={[246, 178]} to={[246, 220]} text="40" /><Dim from={[20, 237]} to={[218, 237]} text="360" /><T x="246" y="230" size="10">4×Ø6</T>
    <path d="M110 250H346M110 250V368M110 267H346M110 284H346M110 301H346M110 318H346M140 250V318M220 250V318M275 250V368M110 343H346" {...thick} strokeWidth="1.1" />
    {[['3', 'Trục', '1', 'Thép'], ['2', 'Giá đỡ', '2', 'Thép'], ['1', 'Đế', '1', 'Thép'], ['STT', 'Tên gọi', 'S. lượng', 'V. liệu']].map((row, line) => row.map((cell, index) => <T key={`${line}-${index}`} x={[125, 180, 247, 310][index]} y={263 + line * 17}>{cell}</T>))}
    <T x="192" y="335" size="13" bold>BỘ GIÁ ĐỠ</T><T x="310" y="335">Tỉ lệ 1:2</T><T x="192" y="360">Nhà máy cơ khí</T><T x="310" y="360">Tờ số 04</T>
  </View>
)

/** The scales of a 0,1 mm caliper close up: ten divisions of the sliding scale cover nine millimetres. */
export function CaliperPicture({ value }) {
  const from = Math.floor(value) - 1.5
  const x = (mm) => 10 + (mm - from) * 26
  const ticks = Array.from({ length: 13 }, (_, index) => Math.floor(value) - 1 + index)
  return (
    <View label="Thước cặp phóng to: thước chính ở trên, du xích ở dưới" box="0 0 350 225">
      <rect x="0" y="30" width="350" height="85" fill="#e2e8f0" /><rect x={x(value) - 12} y="115" width={26 * 9 + 24} height="75" fill="#bfdbfe" stroke="#1d4ed8" />
      {ticks.map((mm) => <g key={mm}><path d={`M${x(mm)} 115V${mm % 5 ? 85 : 68}`} stroke={INK} strokeWidth="1.3" />{mm % 5 === 0 && <T x={x(mm)} y="60" size="16" bold>{mm}</T>}</g>)}
      {Array.from({ length: 11 }, (_, index) => <g key={index}><path d={`M${x(value + index * 0.9)} 115V${index % 5 ? 140 : 152}`} stroke="#1e3a8a" strokeWidth="1.3" /><T x={x(value + index * 0.9)} y="170" size="12" fill="#1e3a8a" bold>{index}</T></g>)}
      <T x="8" y="22" anchor="start" size="13" bold>Thước chính (mm)</T><T x="342" y="212" anchor="end" size="13" fill="#1e3a8a" bold>Du xích: mỗi vạch 0,1 mm</T>
    </View>
  )
}

/** The blank in the vice; the finished length ends at the scribed line. */
export function FilePicture({ size, want, shown }) {
  const end = 50 + size * 4.4
  const line = 50 + want * 4.4
  return (
    <View label={shown ? `Chi tiết dài ${size.toLocaleString('vi-VN')} mm` : 'Chi tiết kẹp trên ê tô, chưa đo'} box="0 0 350 220">
      <path d="M20 125H150V190H20Z" fill="#64748b" /><path d="M20 62H150V92H20Z" fill="#64748b" /><rect x="50" y="92" width={end - 50} height="33" fill="#cbd5e1" stroke={INK} strokeWidth="1.5" /><circle cx="72" cy="108" r="8" fill="#fff" stroke={INK} />
      <path d={`M${line} 84V133`} stroke="#dc2626" strokeWidth="2" strokeDasharray="4 3" /><T x={line - 4} y="150" size="12" anchor="end" fill="#b91c1c" bold>vạch dấu</T>
      <rect x={end} y="72" width="11" height="72" fill="#334155" /><rect x={end + 1} y="144" width="9" height="34" rx="4" fill="#a16207" />
      <T x="175" y="36" size="18" bold>{shown ? `${size.toLocaleString('vi-VN', { minimumFractionDigits: 1 })} mm` : 'Chưa đo'}</T>
    </View>
  )
}

const Bulb = ({ x, y, on }) => <g>{on && <circle cx={x} cy={y} r="34" fill="#fde047" opacity=".55" />}<circle cx={x} cy={y} r="19" fill={on ? '#fef08a' : '#fff'} stroke={INK} strokeWidth="2" /><path d={`M${x - 13} ${y - 13}L${x + 13} ${y + 13}M${x + 13} ${y - 13}L${x - 13} ${y + 13}`} stroke={INK} strokeWidth="1.5" /></g>
const Fan = ({ x, y, on }) => <g><circle cx={x} cy={y} r="19" fill={on ? '#bae6fd' : '#fff'} stroke={INK} strokeWidth="2" />{[0, 120, 240].map((turn) => <ellipse key={turn} cx={x} cy={y - 9} rx="5" ry="8" fill={on ? '#0284c7' : '#94a3b8'} transform={`rotate(${turn} ${x} ${y})`} />)}</g>

/** A board of parts with terminals to join. `powered` shows what runs in this switch position. */
export function WiringBoard({ mission, names, wires, position, lit, blown, picked, onPick, disabled }) {
  const at = Object.fromEntries(mission.terminals.map(([id, x, y]) => [id, [x, y]]))
  const live = mission.poles[0]
  return (
    <svg role="group" aria-label="Bảng lắp mạch" viewBox="0 0 350 320" className="mx-auto max-h-[52vh] w-full touch-manipulation rounded-lg bg-slate-50">
      {wires.map(([a, b]) => <path key={`${a}-${b}`} d={`M${at[a]}L${at[b]}`} stroke={[a, b].includes(live) ? '#dc2626' : [a, b].includes(mission.poles[1]) ? '#2563eb' : '#475569'} strokeWidth="5" strokeLinecap="round" />)}
      {mission.parts.map(([kind, x, y, label]) => {
        const lamp = mission.lamps.find(([, a]) => Math.abs(at[a][0] - x) < 2)
        const on = lamp && lit.includes(lamp[0])
        return (
          <g key={label}>
            {kind === 'battery' && <><rect x="8" y="205" width="36" height="90" rx="5" fill="#334155" /><T x="26" y="255" fill="#fff" size="10" bold>Ắc quy</T></>}
            {kind === 'fuse' && <><rect x={x - 24} y={y - 11} width="48" height="22" rx="4" fill="#fff" stroke={INK} strokeWidth="2" /><path d={blown ? `M${x - 24} ${y}H${x - 6}M${x + 6} ${y}H${x + 24}` : `M${x - 24} ${y}H${x + 24}`} stroke="#b45309" strokeWidth="2.5" /></>}
            {kind === 'switch' && <path d={`M${x - 35} ${y}L${x + 30} ${position === 'on' ? y : y - 32}`} stroke={INK} strokeWidth="5" strokeLinecap="round" />}
            {kind === 'switch3' && <path d={`M${at.com}L${position === 'one' ? at.t1 : at.t2}`} stroke={INK} strokeWidth="5" strokeLinecap="round" />}
            {(kind === 'lamp' || kind === 'fan') && <><path d={`M${x} ${y - 40}V${y + 40}`} stroke="#94a3b8" strokeWidth="2" />{kind === 'lamp' ? <Bulb x={x} y={y} on={on} /> : <Fan x={x} y={y} on={on} />}</>}
            {kind !== 'battery' && <T x={['lamp', 'fan'].includes(kind) ? x + 24 : kind === 'switch3' ? x + 5 : x} y={['lamp', 'fan'].includes(kind) ? y + 4 : kind === 'switch3' ? y - 46 : y - 38} anchor={['lamp', 'fan'].includes(kind) ? 'start' : 'middle'} size={['lamp', 'fan'].includes(kind) ? 10 : 12} bold>{['lamp', 'fan'].includes(kind) ? '' : label}</T>}
            {['lamp', 'fan'].includes(kind) && <T x={x} y={at[lamp[2]][1] + 27} size="12" bold>{label}</T>}
          </g>
        )
      })}
      {mission.terminals.map(([id, x, y, mark]) => (
        <g key={id} role="button" tabIndex={disabled ? -1 : 0} aria-label={names[id]} aria-pressed={picked === id} aria-disabled={disabled} className="cursor-pointer" onClick={() => !disabled && onPick(id)} onKeyDown={(event) => { if (!disabled && ['Enter', ' '].includes(event.key)) { event.preventDefault(); onPick(id) } }}>
          <circle cx={x} cy={y} r="21" fill="transparent" /><circle cx={x} cy={y} r="10" fill={picked === id ? '#facc15' : '#fff'} stroke={picked === id ? '#b45309' : INK} strokeWidth="3" />
          {mark && <T x={x + (['t1', 't2', 'plus', 'minus'].includes(id) ? 18 : id === 'com' ? -14 : 0)} y={id === 'O' || id === 'A' ? y - 16 : id === 'minus' ? y + 24 : y + 5} anchor={id === 'com' ? 'end' : 'middle'} size="13" bold>{mark}</T>}
        </g>
      ))}
    </svg>
  )
}

export function BreakerPicture({ amps, watts, trips }) {
  return (
    <View label={amps ? `Aptomat ${amps} A, đồ dùng ${watts} W${trips ? ', đã ngắt' : ''}` : `Chưa chọn aptomat cho đồ dùng ${watts} W`} box="0 0 350 250">
      <path d="M10 125H110M205 125H250" stroke="#dc2626" strokeWidth="5" />
      <rect x="110" y="35" width="95" height="180" rx="8" fill="#fff" stroke={INK} strokeWidth="3" /><rect x="128" y="85" width="59" height="80" rx="5" fill="#e2e8f0" stroke={INK} /><rect x="142" y={trips || !amps ? 125 : 90} width="31" height="34" rx="4" fill="#1e293b" />
      <T x="157" y="65" size="18" bold>{amps ? `${amps} A` : '? A'}</T><T x="157" y="190" size="13">240 V</T><T x="157" y="206" size="12" bold>{amps ? (trips ? 'NGẮT' : 'ĐÓNG') : ''}</T>
      <rect x="250" y="70" width="90" height="110" rx="12" fill={amps && !trips ? '#fed7aa' : '#f1f5f9'} stroke={INK} strokeWidth="3" /><T x="295" y="122" size="17" bold>{watts} W</T><T x="295" y="144" size="13">220 V</T><T x="40" y="112" size="13" bold>Nguồn</T>
    </View>
  )
}

/** Hình 5.3 with the distances of the exercise: lamps and fans each hang on one line. */
export const ClassroomDiagram = () => (
  <View label="Sơ đồ lắp đặt mạng điện lớp học: nguồn cách bảng điện 7 m; bảng điện có aptomat, ổ cắm, hai công tắc; đèn 1 cách 10 m, đèn 2 cách 15 m; quạt 1 cách 12 m, quạt 2 cách 20 m" box="-14 0 364 290">
    <rect x="36" y="95" width="92" height="160" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="6 4" /><T x="82" y="272" size="12" bold>Bảng điện</T>
    <path d="M10 14H74V112M98 178H112V66H290V82M196 66V82" fill="none" stroke="#2563eb" strokeWidth="2.5" />
    <path d="M10 28H60V112M60 135V240M60 205H104V34H316V48M216 34V48M60 240H120V76H282V82M188 76V82" fill="none" stroke="#dc2626" strokeWidth="2.5" />
    <path d="M74 135V178H112M98 14H330V48M230 14V48M98 14V178" fill="none" stroke="#2563eb" strokeWidth="2.5" />
    <path d="M60 112L50 133M74 112L64 133" stroke={INK} strokeWidth="3" /><T x="34" y="120" size="8.5" anchor="end">Aptomat</T>
    {[[178, 'Ổ cắm'], [205, 'Công tắc'], [240, 'Công tắc']].map(([y, name]) => <g key={y}><circle cx="82" cy={y} r="10" fill="#fff" stroke={INK} strokeWidth="2" />{name === 'Ổ cắm' ? <><circle cx="78" cy={y} r="2" /><circle cx="86" cy={y} r="2" /></> : <path d={`M75 ${y + 3}L88 ${y - 4}`} stroke={INK} strokeWidth="2" />}<T x="34" y={y + 4} size="8.5" anchor="end">{name}</T></g>)}
    {[[192, 'Đèn 1'], [286, 'Đèn 2']].map(([x, name]) => <g key={name}><circle cx={x} cy="93" r="11" fill="#fef9c3" stroke={INK} strokeWidth="2" /><path d={`M${x - 8} 85L${x + 8} 101M${x + 8} 85L${x - 8} 101`} stroke={INK} strokeWidth="1.5" /><T x={x} y="120" size="12" bold>{name}</T></g>)}
    {[[223, 'Quạt 1'], [323, 'Quạt 2']].map(([x, name]) => <g key={name}><path d={`M${x - 16} 46V60L${x + 16} 46V60Z`} fill="#e0f2fe" stroke={INK} strokeWidth="1.5" /></g>)}
    <T x="246" y="60" size="12" bold anchor="start">Quạt 1</T><T x="342" y="76" size="12" bold anchor="end">Quạt 2</T>
    <rect x="140" y="140" width="204" height="118" rx="8" fill="#f8fafc" stroke="#94a3b8" />
    {['Nguồn – bảng điện: 7 m', 'Bảng điện – đèn 1: 10 m', 'Bảng điện – đèn 2: 15 m', 'Bảng điện – quạt 1: 12 m', 'Bảng điện – quạt 2: 20 m'].map((text, index) => <T key={text} x="152" y={162 + index * 21} size="13" anchor="start" bold>{text}</T>)}
    <T x="4" y="10" size="11" anchor="start" fill="#1d4ed8" bold>O</T><T x="4" y="42" size="11" anchor="start" fill="#b91c1c" bold>A</T>
  </View>
)
