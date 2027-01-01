// Pictures of the THCS book labs. A step scene shows the steps already done: `has(id)` is true once a step is finished.
import { Component, Suspense, lazy, useCallback, useState } from 'react'
import { Apple, Axe, Bandage, Beef, Blocks, Cable, Carrot, Cherry, Citrus, Droplets, Footprints, Gem, Hammer, Hand, House, Layers, Leaf, Milk, Mountain, Package, PanelTop, Pen, PowerOff, Ruler, Salad, Scissors, Soup, TreePine, Wheat, Wrench } from 'lucide-react'

const Scene3D = lazy(() => import('./Scene3D'))

const canDraw3D = () => { try { return Boolean(document.createElement('canvas').getContext('webgl2')) } catch { return false } }
class Safe extends Component {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  render() { return this.state.broken ? this.props.flat : this.props.children }
}
/** The realistic picture, or the flat drawing on a device that cannot show 3D. */
export function Realistic({ scene, state, label, caption, flat }) {
  const [failed, setFailed] = useState(() => !canDraw3D())
  const onFail = useCallback(() => setFailed(true), [])
  if (failed) return flat
  return <Safe flat={flat}><Suspense fallback={<div role="img" aria-label={label} className="min-h-64 animate-pulse rounded-lg bg-slate-200" />}><Scene3D scene={scene} state={state} label={label} caption={caption} onFail={onFail} /></Suspense></Safe>
}

const INK = '#334155'
const Frame = ({ label, children, sky = '#f1f5f9' }) => (
  <svg role="img" aria-label={label} viewBox="0 0 350 300" className="mx-auto max-h-[46vh] w-full rounded-lg" style={{ background: sky }}>{children}</svg>
)
const Words = ({ x, y, size = 14, anchor = 'middle', fill = '#0f172a', children }) => <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight="700" fill={fill}>{children}</text>
const Dots = ({ at, r = 3, fill }) => at.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={fill} />)

function HouseScene({ has }) {
  const wall = has('paint') ? '#fde68a' : '#c2410c'
  return (
    <>
      <rect x="-200" y="250" width="750" height="50" fill="#a16207" />
      {has('base') ? <path d="M70 250H280V274H262V262H88V274H70Z" fill="#94a3b8" stroke={INK} strokeWidth="2" /> : <path d="M70 250H280" stroke="#fff" strokeWidth="3" strokeDasharray="8 6" />}
      {has('wall') && <><rect x="80" y="135" width="190" height="115" fill={wall} />{!has('paint') && [150, 165, 180, 195, 210, 225, 240].map((y) => <path key={y} d={`M80 ${y}H270`} stroke="#fdba74" strokeWidth="1.5" />)}</>}
      {has('pipe') && !has('paint') && <><path d="M98 245V160H135" fill="none" stroke="#2563eb" strokeWidth="5" /><path d="M255 245V155H215" fill="none" stroke="#facc15" strokeWidth="4" /></>}
      {has('frame') && <path d={`M84 250V137H266V250M175 137V${has('door') ? 175 : 250}`} fill="none" stroke="#64748b" strokeWidth={has('paint') ? 3 : 9} />}
      {has('roof') && <path d="M58 138L175 58L292 138Z" fill="#b91c1c" stroke={INK} strokeWidth="2" />}
      {has('door') && <><rect x="152" y="178" width="46" height="72" fill={has('paint') ? '#92400e' : '#e2e8f0'} stroke="#78350f" strokeWidth="5" /><rect x="215" y="175" width="38" height="34" fill="#bae6fd" stroke="#78350f" strokeWidth="5" /></>}
      {has('floor') && <rect x="70" y="244" width="210" height="8" fill={has('tile') ? '#0f766e' : '#cbd5e1'} stroke={INK} />}
      {has('device') && <><circle cx="118" cy="160" r="9" fill="#fef08a" stroke="#ca8a04" strokeWidth="3" /><path d="M95 218H140M100 218V244M135 218V244" stroke="#78350f" strokeWidth="5" /></>}
    </>
  )
}

const BITS = [[0, 0, '#ef4444'], [24, -6, '#facc15'], [48, 2, '#22c55e'], [12, 16, '#f472b6'], [36, 17, '#ef4444']]
function SaladScene({ has }) {
  const served = has('serve')
  return (
    <>
      <rect x="-200" y="225" width="750" height="75" fill="#d6b48a" />
      {!has('mix') && BITS.map(([x, y, fill]) => has('cut')
        ? [0, 9].map((gap) => <rect key={`${x}-${gap}`} x={35 + x * 1.5 + gap} y={70 + y} width="8" height="12" fill={fill} stroke={INK} />)
        : <g key={`${x}-${y}`}><circle cx={35 + x * 1.5} cy={80 + y * 1.7} r="13" fill={fill} stroke={INK} />{!has('wash') && <Dots at={[[31 + x * 1.5, 77 + y * 1.7], [39 + x * 1.5, 84 + y * 1.7]]} fill="#713f12" />}</g>)}
      {!has('leaf') && <path d="M235 105C200 70 250 40 265 70C290 40 330 75 295 105Z" fill="#4ade80" stroke="#166534" strokeWidth="2" />}
      <ellipse cx="250" cy="228" rx="84" ry="20" fill="#fff" stroke={INK} strokeWidth="2" />
      {has('leaf') && <path d="M180 226C190 198 215 218 225 202C245 190 265 200 280 204C300 196 318 210 320 226C280 238 220 238 180 226Z" fill="#4ade80" stroke="#166534" strokeWidth="2" />}
      {served && BITS.flatMap(([x, y, fill], index) => [<rect key={index} x={216 + x} y={192 + y} width="14" height="14" rx="3" fill={fill} stroke="#fff7ed" strokeWidth="2" />])}
      <path d="M28 180H142C140 225 120 245 85 245S30 225 28 180Z" fill="#e0f2fe" stroke={INK} strokeWidth="2" />
      {has('sauce') && !served && <path d="M36 200H134C128 228 112 238 85 238S42 228 36 200Z" fill="#fef3c7" />}
      {has('mix') && !served && BITS.map(([x, y, fill]) => <rect key={x} x={54 + x} y={200 + y} width="13" height="13" rx="3" fill={fill} stroke="#fff7ed" strokeWidth="2" />)}
      <Words x="85" y="268">Bát trộn</Words><Words x="250" y="268">Đĩa</Words>
    </>
  )
}

function CookerScene({ has }) {
  const seated = has('seat')
  const pot = seated ? [193, 148] : [30, 130]
  return (
    <>
      <rect x="-200" y="255" width="750" height="45" fill="#d6b48a" />
      <path d="M170 130H320V235Q320 255 300 255H190Q170 255 170 235Z" fill="#f8fafc" stroke={INK} strokeWidth="3" />
      <rect x="200" y="238" width="90" height="9" rx="4" fill={has('cook') ? '#ef4444' : '#94a3b8'} />
      {!has('plate') && <Dots at={[[215, 236], [245, 235], [272, 236]]} r={4} fill="#fff7ed" />}
      <g transform={`translate(${pot})`}>
        <path d="M0 0H104V70Q104 86 88 86H16Q0 86 0 70Z" fill="#cbd5e1" stroke={INK} strokeWidth="2" />
        {has('water') && <><rect x="6" y="28" width="92" height="36" fill="#7dd3fc" /><rect x="6" y="52" width="92" height="27" rx="8" fill="#fff" /></>}
        {has('water') && !has('dry') && <Dots at={[[-7, 20], [-6, 50], [111, 30], [110, 60]]} r={5} fill="#38bdf8" />}
      </g>
      {seated ? <path d="M168 130Q245 88 322 130Z" fill="#e2e8f0" stroke={INK} strokeWidth="3" /> : <path d="M320 130Q345 80 325 40" fill="none" stroke={INK} strokeWidth="7" />}
      {has('plug') && <path d="M320 225Q345 225 340 180V60" fill="none" stroke={INK} strokeWidth="4" />}
      {has('cook') && [225, 245, 265].map((x) => <path key={x} d={`M${x} 95q-9 -12 0 -22t0 -22`} fill="none" stroke="#94a3b8" strokeWidth="4" />)}
      <circle cx="308" cy="210" r="7" fill={has('cook') ? '#dc2626' : has('plug') ? '#facc15' : '#94a3b8'} stroke={INK} />
      <Words x="245" y="278">{has('cook') ? 'Đang nấu' : 'Nồi cơm điện'}</Words>{!seated && <Words x="82" y="245">Nồi nấu</Words>}
    </>
  )
}

function StoveScene({ has }) {
  const hot = has('mode')
  const on = has('on') && !has('off')
  return (
    <>
      <rect x="-200" y="240" width="750" height="60" fill="#d6b48a" />
      <path d="M60 195H290L318 240H32Z" fill="#1e293b" /><rect x="32" y="240" width="286" height="18" fill="#0f172a" />
      <ellipse cx="175" cy="213" rx="80" ry="12" fill={hot ? '#dc2626' : '#475569'} />
      {!has('clean') && <Dots at={[[110, 205], [150, 222], [205, 207], [240, 220]]} r={6} fill="#d6b48a" />}
      {has('pot') && <><path d="M100 135H250V198Q250 212 234 212H116Q100 212 100 198Z" fill="#cbd5e1" stroke={INK} strokeWidth="3" /><path d="M100 150H78M250 150H272" stroke={INK} strokeWidth="8" /></>}
      {on && hot && [140, 175, 210].map((x) => <path key={x} d={`M${x} 125q-10 -14 0 -26t0 -26`} fill="none" stroke="#94a3b8" strokeWidth="4" />)}
      {has('plug') && <path d="M318 250H335V80" fill="none" stroke={INK} strokeWidth="5" />}
      <rect x="118" y="242" width="114" height="14" fill={on ? '#fef08a' : '#334155'} /><Words x="175" y="253" size="11" fill={on ? '#0f172a' : '#e2e8f0'}>{on ? (hot ? 'LẨU 180 °C' : 'BẬT') : 'TẮT'}</Words>
      <Words x="175" y="282">{has('off') ? 'Mặt bếp còn nóng, không chạm vào' : 'Bếp hồng ngoại'}</Words>
    </>
  )
}

const LeafAt = ({ x, y, turn = 0, size = 1 }) => <path transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} d="M0 0C12 -14 30 -12 40 0C30 12 12 14 0 0Z" fill="#22c55e" stroke="#166534" strokeWidth="1.5" />
const ROOTS = 'M0 0q-10 10 -18 22M0 0q-2 14 -5 28M0 0q4 14 8 26M0 0q12 8 20 20'

function CuttingScene({ has }) {
  const planted = has('stick')
  const long = !has('cut')
  return (
    <>
      <path d="M215 205H335L322 280H228Z" fill="#c2410c" stroke={INK} strokeWidth="2" /><path d="M221 212H329L326 232H224Z" fill={has('care') ? '#713f12' : '#a16207'} />
      {has('choose') && (
        <g transform={planted ? 'translate(275 232)' : 'translate(90 245)'}>
          {has('care') && <path d={ROOTS} fill="none" stroke="#fef3c7" strokeWidth="3" />}
          <path d={long ? 'M0 20V-190' : 'M-5 6L5 -5V-110H-5Z'} stroke="#4d7c0f" strokeWidth={long ? 10 : 1} fill="#4d7c0f" />
          {(long ? [-170, -130, -90, -50] : [-100]).map((y) => <g key={y}><LeafAt x="4" y={y} turn={-25} /><LeafAt x="-4" y={y + 12} turn={205} /></g>)}
          {has('dip') && !planted && <rect x="-6" y="-16" width="12" height="22" fill="#e879f9" />}
        </g>
      )}
      {has('dip') && !planted && <><path d="M62 222V268H118V222" fill="none" stroke={INK} strokeWidth="3" /><rect x="64" y="246" width="52" height="21" fill="#f0abfc" opacity=".7" /></>}
      {has('care') && <Dots at={[[205, 90], [225, 120], [330, 95], [318, 130]]} r={6} fill="#38bdf8" />}
      <Words x="275" y="296" size="12">Khay đất ẩm</Words>{!has('choose') && <Words x="100" y="150">Chưa có cành</Words>}
    </>
  )
}

function LayeringScene({ has }) {
  const free = has('cutoff')
  const ball = <><ellipse cx="0" cy="0" rx="34" ry="24" fill="#92400e" stroke="#451a03" strokeWidth="2" />{has('wrap') && !free && <><ellipse rx="40" ry="28" fill="#bae6fd" opacity=".55" stroke="#0284c7" strokeWidth="2" /><path d="M-40 -13V13M40 -13V13" stroke="#dc2626" strokeWidth="6" /></>}</>
  return (
    <>
      <rect x="-200" y="255" width="750" height="45" fill="#a16207" /><path d="M38 255L46 20H74L82 255Z" fill="#92400e" />
      <LeafAt x="62" y="40" turn={-40} size={1.3} /><LeafAt x="55" y="45" turn={210} />
      {free ? (
        <g><path d="M240 250V80" stroke="#65a30d" strokeWidth="10" />{[90, 130, 170].map((y) => <g key={y}><LeafAt x="244" y={y} turn={-25} /><LeafAt x="236" y={y + 12} turn={205} /></g>)}<g transform="translate(240 268)">{ball}<path d={ROOTS} fill="none" stroke="#fef3c7" strokeWidth="3" /></g><path d="M70 150H105" stroke="#65a30d" strokeWidth="12" /></g>
      ) : (
        <g>
          <path d="M66 150H320" stroke={has('choose') ? '#65a30d' : '#a3a3a3'} strokeWidth="12" />{[230, 265, 300].map((x) => <g key={x}><LeafAt x={x} y="146" turn={-60} /><LeafAt x={x} y="154" turn={60} /></g>)}
          {has('ring') && <rect x="140" y="143" width="36" height="14" fill="#fef3c7" stroke="#92400e" />}{has('dip') && <rect x="140" y="143" width="36" height="14" fill="#e879f9" />}
          {has('soil') && <g transform="translate(158 150)">{ball}</g>}
        </g>
      )}
      <Words x="60" y="280" fill="#fff">Cây mẹ</Words>
    </>
  )
}

function ForestScene({ has, mission }) {
  const { bare } = mission
  const planted = has('put')
  const pit = !bare || has('hole')
  const ballGone = bare || has('bag')
  return (
    <>
      <rect x="-200" y="160" width="750" height="140" fill="#a16207" />
      {pit && <path d="M115 160H285L268 285H132Z" fill={bare ? '#f1f5f9' : '#713f12'} />}
      {!bare && has('hole') && <path d="M165 160H235V262H165Z" fill="#f1f5f9" />}
      <g transform={planted ? 'translate(200 168)' : 'translate(55 100)'}>
        <path d="M0 0V-88" stroke="#78350f" strokeWidth="7" />{[-80, -55, -30].map((y) => <g key={y}><LeafAt x="2" y={y} turn={-25} size={0.9} /><LeafAt x="-2" y={y + 8} turn={205} size={0.9} /></g>)}
        {bare ? <path d="M0 0q-20 20 -26 50M0 0q-5 30 -6 66M0 0q8 30 12 62M0 0q20 16 30 46" fill="none" stroke="#78350f" strokeWidth="4" /> : <><rect x="-26" y="0" width="52" height="72" rx="5" fill={ballGone ? '#78350f' : '#0f172a'} stroke="#0f172a" strokeWidth="2" />{ballGone && <path d="M0 8q-14 20 -18 50M0 8q0 26 2 54M0 8q12 20 18 46" fill="none" stroke="#fef3c7" strokeWidth="2.5" />}</>}
      </g>
      {has('press1') && (bare
        ? <path d="M115 160H285L268 285H132Z" fill="#713f12" opacity={has('press2') ? 0.8 : 0.5} />
        : <g fill="#451a03"><path d="M165 212H175V262H165ZM225 212H235V262H225ZM165 239H235V262H165Z" /></g>)}
      {!bare && has('press2') && <g fill="#451a03"><path d="M165 160H175V213H165ZM225 160H235V213H225ZM165 160H235V169H165Z" /></g>}
      {has('mound') && <path d="M120 162Q200 118 280 162Z" fill="#713f12" stroke="#451a03" strokeWidth="2" />}
      {!planted && !has('hole') && <Words x="200" y="225" fill="#fff">{bare ? 'Chưa đào hố' : 'Hố đã bón lót'}</Words>}
    </>
  )
}

const Carp = ({ x, y, turn = 0 }) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><ellipse rx="15" ry="8" fill="#f97316" /><path d="M12 0L26 -9V9Z" fill="#f97316" /><circle cx="-8" cy="-2" r="2" fill="#0f172a" /></g>
function PondScene({ has, mission }) {
  const { filled } = mission
  const water = filled || !has('drain') || has('fill')
  return (
    <>
      <rect x="-200" y="110" width="750" height="190" fill="#a16207" /><path d="M25 110H325L280 260H70Z" fill="#fef3c7" />
      {water && <path d="M31 130H319L280 260H70Z" fill={filled || has('fill') ? '#38bdf8' : '#65a30d'} opacity=".8" />}
      {!filled && !has('mud') && <path d="M60 225H290L280 260H70Z" fill="#422006" />}
      {!filled && !has('catch') && <><Carp x="130" y="218" /><Carp x="215" y="220" turn={10} /></>}
      {!filled && has('lime') && !has('fill') && <Dots at={[80, 110, 140, 170, 200, 230, 260].flatMap((x) => [[x, 250], [x + 8, 236]])} r={4} fill="#fff" />}
      {!filled && has('sun') && <><circle cx="300" cy="45" r="24" fill="#facc15" />{!has('fill') && <path d="M110 258l12 -14l10 14M190 258l10 -18l12 18" fill="none" stroke="#a16207" strokeWidth="3" />}</>}
      {filled && !has('swim') && <><path d={`M130 ${has('float') ? 105 : 20}H220L228 ${has('float') ? 185 : 92}H122Z`} fill="#e0f2fe" opacity=".85" stroke="#0369a1" strokeWidth="3" /><Carp x="160" y={has('float') ? 145 : 55} /><Carp x="195" y={has('float') ? 165 : 74} />{has('open') ? <Words x="175" y="95">Túi đã mở</Words> : <path d={`M145 ${has('float') ? 105 : 20}H205`} stroke="#dc2626" strokeWidth="7" />}</>}
      {filled && has('swim') && <><Carp x="115" y="170" /><Carp x="180" y="205" turn={-8} /><Carp x="245" y="165" turn={6} /></>}
    </>
  )
}

function JoiningScene({ has }) {
  const part = (id) => (has(id) ? { fill: '#bfdbfe', stroke: '#1e3a8a', strokeWidth: 2.5 } : { fill: 'none', stroke: '#94a3b8', strokeWidth: 2, strokeDasharray: '6 5' })
  return (
    <>
      <rect x="20" y="215" width="310" height="34" {...part('base')} />
      <path d="M36 215V202H96Q102 202 102 194V98H118V215Z" {...part('stand')} /><path d="M314 215V202H254Q248 202 248 194V98H232V215Z" {...part('stand')} />
      <g {...part('shaft')}><rect x="88" y="117" width="174" height="16" /><rect x="122" y="111" width="106" height="28" /></g>
      <Words x="30" y="272">Đế (1)</Words><Words x="290" y="190">Giá đỡ (2)</Words><Words x="175" y="100">Trục (3)</Words>
    </>
  )
}

const Lying = ({ chin }) => (
  <g><circle cx="72" cy="206" r="24" fill="#fed7aa" stroke={INK} strokeWidth="2" /><path d="M52 194Q48 226 66 229" fill="none" stroke="#1e293b" strokeWidth="12" /><path d="M96 190H205V232H96Q88 210 96 190Z" fill="#5eead4" stroke={INK} strokeWidth="2" /><path d="M205 194H320V212H205ZM205 214H320V230H205Z" fill="#475569" /><circle cx="76" cy="190" r="2.5" fill="#0f172a" />{chin && <path d="M100 180Q84 160 66 168" fill="none" stroke="#dc2626" strokeWidth="4" />}</g>
)
function AidScene({ has, last }) {
  const helper = { check: [88, 130], ready: [55, 120], press: [150, 88], breath: [88, 150] }[last]
  return (
    <>
      <rect x="-200" y="232" width="750" height="68" fill="#cbd5e1" />
      {last === 'hospital'
        ? <><rect x="45" y="110" width="250" height="118" rx="14" fill="#fff" stroke={INK} strokeWidth="3" /><path d="M235 110V228M245 130H285V170H245Z" stroke={INK} strokeWidth="3" fill="#bae6fd" /><path d="M125 145H165M145 125V165" stroke="#dc2626" strokeWidth="12" /><circle cx="95" cy="230" r="20" fill="#1e293b" /><circle cx="250" cy="230" r="20" fill="#1e293b" /><Words x="145" y="200">Xe cấp cứu 115</Words></>
        : <Lying chin={has('ready')} />}
      {helper && (
        <g>
          <path d={last === 'press' ? 'M128 112H172V150L160 186H140L128 150Z' : `M${helper[0] + 14} ${helper[1] + 12}Q${helper[0] + 70} ${helper[1] - 20} ${helper[0] + 78} ${helper[1] + 50}L${helper[0] + 32} ${helper[1] + 46}Z`} fill="#f87171" stroke={INK} strokeWidth="2" />
          <circle cx={helper[0]} cy={helper[1]} r="22" fill="#fed7aa" stroke={INK} strokeWidth="2" /><path d={`M${helper[0] - 20} ${helper[1] - 8}A22 22 0 0 1 ${helper[0] + 20} ${helper[1] - 8}Z`} fill="#1e293b" />
          {last === 'press' && <path d="M195 120V165M186 154L195 168L204 154" fill="none" stroke="#dc2626" strokeWidth="5" />}
        </g>
      )}
      <Words x="175" y="40">{AID_WORDS[last] || 'Nạn nhân đã tách khỏi nguồn điện'}</Words>
    </>
  )
}

const AID_WORDS = { check: 'Nghe hơi thở, xem lồng ngực', ready: 'Nằm ngửa, nâng cằm cho thông đường thở', press: 'Hai tay ép giữa ngực', breath: 'Bịt mũi, thổi hơi vào miệng', hospital: 'Chuyển tới cơ sở y tế' }
const STEP_SCENES = { house: HouseScene, salad: SaladScene, cooker: CookerScene, stove: StoveScene, cutting: CuttingScene, layering: LayeringScene, forest: ForestScene, pond: PondScene, joining: JoiningScene, aid: AidScene }
const ROUGH = ['base', 'frame', 'wall', 'floor', 'roof', 'door', 'pipe']

export function StepScene({ mission, done }) {
  const Scene = STEP_SCENES[mission.scene]
  const has = (id) => done.includes(id) || Boolean(mission.built && ROUGH.includes(id))
  const last = done.at(-1)
  const label = last ? `Đã làm ${done.length} trên ${mission.steps.length} bước. Vừa xong: ${mission.steps[done.length - 1][1]}` : 'Chưa làm bước nào'
  const caption = mission.scene === 'aid' ? AID_WORDS[last] : mission.scene === 'stove' && last === 'off' ? 'Mặt bếp còn nóng, không chạm vào' : ''
  return <Realistic scene={mission.scene} state={{ done, last, built: mission.built, bare: mission.bare, filled: mission.filled }} label={label} caption={caption} flat={<Frame label={label} sky="#e0f2fe"><Scene has={has} last={last} mission={mission} /></Frame>} />
}

// ---------------------------------------------------------------------------------------------------- Set
const ITEM_ICONS = {
  cement: Package, sand: Mountain, water: Droplets, wood: TreePine, tile: Layers, glass: PanelTop,
  apple: Apple, pineapple: Citrus, cucumber: Carrot, tomato: Cherry, lettuce: Salad, milk: Milk, mayo: Soup, meat: Beef, oil: Droplets, rice: Wheat,
  cut: PowerOff, pen: Pen, gloves: Hand, shoes: Footprints, pliers: Wrench, wet: Droplets, ring: Gem, bare: Wrench,
  strip: Wrench, cutp: Scissors, screw: Hammer, tape: Bandage, ruler: Ruler, wire: Cable, saw: Axe, glue: Bandage, caliper: Blocks,
}
const TRAYS = { mixer: ['Máy trộn', '#94a3b8'], basket: ['Bàn bếp', '#d6b48a'], toolbox: ['Hộp dụng cụ', '#3b82f6'] }
export function SetScene({ mission, chosen }) {
  const [name, colour] = TRAYS[mission.scene]
  const items = mission.items.filter(([id]) => chosen.includes(id))
  const size = items.length > 6 ? 1 : 1.25
  const label = items.length ? `${name} có: ${items.map((item) => item[1]).join(', ')}` : `${name} còn trống`
  const flat = (
    <Frame label={label}>
      <rect x="12" y="30" width="326" height="258" rx="20" fill={colour} opacity=".35" stroke={colour} strokeWidth="5" /><Words x="175" y="22">{name}</Words>
      {items.map(([id, label], index) => {
        const Icon = ITEM_ICONS[id] || Leaf
        const words = label.split(' ')
        const half = label.length > 13 ? Math.ceil(words.length / 2) : words.length
        return (
          <g key={id} transform={`translate(${70 + (index % 3) * 105} ${(items.length > 6 ? 62 : 100) + Math.floor(index / 3) * (items.length > 6 ? 78 : 115)}) scale(${size})`}>
            <circle r="22" cy="-4" fill="#fff" stroke={INK} strokeWidth="1.5" /><Icon x="-14" y="-18" width="28" height="28" color="#1e3a8a" />
            <Words x="0" y="32" size="11">{words.slice(0, half).join(' ')}</Words>{half < words.length && <Words x="0" y="44" size="11">{words.slice(half).join(' ')}</Words>}
          </g>
        )
      })}
      {!items.length && <House x="151" y="130" width="48" height="48" color="#94a3b8" />}
    </Frame>
  )
  return <Realistic scene="tray" state={{ chosen, last: chosen.at(-1), kind: mission.scene }} label={label} caption={items.length ? '' : name} flat={flat} />
}

// ---------------------------------------------------------------------------------------------------- Pick
function Branches({ choice }) {
  return [['young', 'A', '#a3e635', 5], ['ripe', 'B', '#65a30d', 9], ['old', 'C', '#78350f', 16], ['sick', 'D', '#65a30d', 9]].map(([id, name, colour, width], index) => {
    const x = 50 + index * 84
    return (
      <g key={id}>
        {choice === id && <rect x={x - 40} y="14" width="80" height="276" rx="10" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="3" />}
        <path d={id === 'young' ? `M${x} 250Q${x - 4} 150 ${x + 12} 60` : `M${x} 250V50`} fill="none" stroke={colour} strokeWidth={width} />
        {[80, 125, 170].map((y) => <g key={y}><LeafAt x={x + 3} y={y} turn={-25} size={0.75} /><LeafAt x={x - 3} y={y + 10} turn={205} size={0.75} />{id === 'ripe' && <circle cx={x} cy={y + 24} r="5" fill="#d9f99d" stroke="#3f6212" />}</g>)}
        {id === 'old' && [70, 110, 150, 200, 230].map((y) => <path key={y} d={`M${x - 6} ${y}l6 9l6 -7`} fill="none" stroke="#fef3c7" strokeWidth="2" />)}
        {id === 'sick' && <><Dots at={[[x + 18, 72], [x - 18, 98], [x + 20, 116], [x - 16, 142], [x + 16, 164], [x, 205]]} r={5} fill="#451a03" /></>}
        <Words x={x} y="278">{name}</Words>
      </g>
    )
  })
}
function SawScene({ choice }) {
  const at = { on: 240, near: 246, far: 300, in: 230 }[choice]
  return (
    <>
      <rect x="40" y="150" width="280" height="50" fill="#cbd5e1" stroke={INK} strokeWidth="2" /><path d="M240 150V200" stroke="#dc2626" strokeWidth="2" />
      <path d="M40 225H240M40 217V233M240 217V233" stroke={INK} strokeWidth="2" /><Words x="140" y="246">50 mm</Words><Words x="240" y="268" fill="#b91c1c">vạch dấu</Words><path d="M240 204V254" stroke="#b91c1c" strokeDasharray="4 4" />
      <path d="M20 122H110V149H20ZM20 201H110V216H20Z" fill="#64748b" />
      {at && <><rect x={at - 2} y="62" width="4" height="122" fill="#0f172a" /><path d={`M${at} 62V40H${at > 260 ? at - 60 : at + 60}`} fill="none" stroke="#1d4ed8" strokeWidth="9" /></>}
      {!at && <Words x="175" y="90">Chọn chỗ đặt lưỡi cưa</Words>}
    </>
  )
}
function ChiselScene({ choice }) {
  const at = { tip: 76, right: 104, low: 196 }[choice]
  return (
    <>
      <rect x="-200" y="262" width="750" height="38" fill="#64748b" /><path d="M163 70H187V220L175 262L163 220Z" fill="#94a3b8" stroke={INK} strokeWidth="2" /><ellipse cx="175" cy="70" rx="12" ry="5" fill="#e2e8f0" stroke={INK} />
      <rect x="140" y="26" width="72" height="28" rx="4" fill="#334155" /><path d="M212 40H335" stroke="#92400e" strokeWidth="12" />
      {at && <rect x="146" y={at - 14} width="58" height={choice === 'right' ? 46 : 44} rx="18" fill="#fed7aa" stroke={INK} strokeWidth="2" />}
      <path d="M115 70H160M115 104H160M125 70V104" stroke="#1d4ed8" strokeWidth="2" /><Words x="70" y="92" fill="#1d4ed8">? mm</Words><Words x="270" y="250">Lưỡi cắt ở dưới</Words>
    </>
  )
}
function RescueScene({ choice }) {
  const safe = choice === 'stick'
  const bad = choice && !safe
  return (
    <>
      <rect x="-200" y="232" width="750" height="68" fill="#cbd5e1" /><Lying />
      <path d={safe ? 'M345 20Q330 110 338 285' : 'M345 20Q240 60 180 182Q175 215 190 285'} fill="none" stroke="#0f172a" strokeWidth="6" />
      {!safe && <path d="M176 160l-14 20h12l-8 18" fill="none" stroke="#f59e0b" strokeWidth="5" />}
      {choice && <g><circle cx="40" cy="70" r="20" fill="#fed7aa" stroke={INK} strokeWidth="2" /><path d="M22 92H58V160H22Z" fill="#f87171" stroke={INK} strokeWidth="2" /></g>}
      {choice === 'hand' && <path d="M58 105L110 185" stroke="#fed7aa" strokeWidth="11" />}
      {(safe || choice === 'metal') && <path d="M50 120L300 130" stroke={safe ? '#a16207' : '#64748b'} strokeWidth="9" />}
      {choice === 'water' && <Dots at={[[90, 110], [115, 125], [140, 145], [160, 170], [120, 150]]} r={7} fill="#38bdf8" />}
      {bad && <path d="M78 46l-14 22h13l-9 20" fill="none" stroke="#f59e0b" strokeWidth="6" />}
      <Words x="175" y="262">{safe ? 'Dây điện đã rời khỏi người' : 'Dây điện đè lên người'}</Words>
    </>
  )
}
const PICK_SCENES = { branches: ['Bốn cành A, B, C, D', Branches], saw: ['Phôi có vạch dấu ở 50 mm', SawScene], chisel: ['Búa và đục', ChiselScene], rescue: ['Người nằm dưới dây điện', RescueScene] }
export function PickScene({ mission, choice }) {
  const [label, Scene] = PICK_SCENES[mission.scene]
  const caption = mission.scene === 'rescue' ? (choice === 'stick' ? 'Dây điện đã rời khỏi người' : 'Dây điện đè lên người') : mission.scene === 'saw' ? 'Vạch đỏ: 50 mm' : mission.scene === 'chisel' ? 'Hai vạch xanh: 20 mm và 30 mm' : ''
  return <Realistic scene={mission.scene} state={{ choice }} label={label} caption={caption} flat={<Frame label={label}><Scene choice={choice} /></Frame>} />
}
