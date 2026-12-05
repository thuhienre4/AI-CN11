// The circuit behind the VR electrical lab (Công nghệ 12, Bài 10 – lamp controlled from two places with two
// three-way switches, and Bài 11 – electrical safety). Pure functions: the scene only draws what these return.

// Terminals the student can wire. The supply side (src_L before the breaker) is fixed.
export const TERMINALS = {
  cb_out: { label: 'Aptomat – ra (dây pha)', group: 'panel' },
  N: { label: 'Thanh trung tính N', group: 'panel' },
  S1_C: { label: 'Công tắc 1 – cực chung', group: 'switch1' },
  S1_1: { label: 'Công tắc 1 – cực 1', group: 'switch1' },
  S1_2: { label: 'Công tắc 1 – cực 2', group: 'switch1' },
  S2_C: { label: 'Công tắc 2 – cực chung', group: 'switch2' },
  S2_1: { label: 'Công tắc 2 – cực 1', group: 'switch2' },
  S2_2: { label: 'Công tắc 2 – cực 2', group: 'switch2' },
  LAMP_1: { label: 'Đui đèn – cực 1', group: 'lamp' },
  LAMP_2: { label: 'Đui đèn – cực 2', group: 'lamp' },
}

export const WIRES_NEEDED = 5

export const STEPS = [
  { id: 'ppe', title: 'Mặc bảo hộ', hint: 'Đeo găng tay cách điện, đi giày cách điện, tháo nhẫn và đồng hồ kim loại.' },
  { id: 'breaker_off', title: 'Ngắt aptomat', hint: 'Gạt cần aptomat xuống vị trí OFF trước khi chạm vào dây.' },
  { id: 'test_dead', title: 'Thử điện', hint: 'Chọn bút thử điện, chạm vào cực ra của aptomat: bút không sáng là đã hết điện.' },
  { id: 'wire', title: 'Đấu dây', hint: 'Pha → cực chung công tắc 1; cực 1 – cực 1 và cực 2 – cực 2 giữa hai công tắc; cực chung công tắc 2 → đèn; đèn → trung tính.' },
  { id: 'breaker_on', title: 'Đóng điện', hint: 'Kiểm tra lại các mối nối, cất dụng cụ rồi gạt aptomat lên ON.' },
  { id: 'verify', title: 'Kiểm tra mạch', hint: 'Đổi lần lượt từng công tắc, ghi trạng thái đèn cho đủ 4 tổ hợp.' },
]

export const PPE_ITEMS = [
  { id: 'gloves', label: 'Găng tay cách điện', required: true },
  { id: 'boots', label: 'Giày cách điện', required: true },
  { id: 'no_metal', label: 'Tháo nhẫn, đồng hồ kim loại', required: true },
  { id: 'wet_hands', label: 'Làm khi tay còn ướt', required: false },
]

const key = (a, b) => [a, b].sort().join('|')

/** Union–find over the conductors: wires, the switches' inner contacts, and the breaker when it is on. */
function components(wires, state) {
  const parent = {}
  const find = (x) => {
    parent[x] ??= x
    while (parent[x] !== x) x = parent[x] = parent[parent[x]] ?? parent[x]
    return x
  }
  const join = (a, b) => { parent[find(a)] = find(b) }
  ;['src_L', ...Object.keys(TERMINALS)].forEach(find)
  wires.forEach(([a, b]) => join(a, b))
  if (state.breakerOn) join('src_L', 'cb_out')
  join('S1_C', state.switch1 === 1 ? 'S1_1' : 'S1_2')
  join('S2_C', state.switch2 === 1 ? 'S2_1' : 'S2_2')
  return find
}

/** What the circuit does now: is the lamp lit, is there a short circuit, which terminals are live. */
export function evaluate(wires, state) {
  const find = components(wires, state)
  const live = find('src_L')
  const neutral = find('N')
  const short = live === neutral
  const isLive = (terminal) => find(terminal) === live
  const lampAcross = (isLive('LAMP_1') && find('LAMP_2') === neutral) || (isLive('LAMP_2') && find('LAMP_1') === neutral)
  return { short, lit: !short && lampAcross, isLive }
}

const COMBOS = [[1, 1], [1, 2], [2, 1], [2, 2]]

/** Judges the finished wiring by what it does, so any correct variant (crossed travellers, reversed lamp) passes. */
export function checkWiring(wires) {
  const problems = []
  const results = COMBOS.map(([switch1, switch2]) => ({
    switch1, switch2, ...evaluate(wires, { breakerOn: true, switch1, switch2 }),
  }))
  if (results.some((row) => row.short)) problems.push('short')
  const lit = (a, b) => results.find((row) => row.switch1 === a && row.switch2 === b).lit
  const eachSwitchToggles = COMBOS.every(([a, b]) => lit(a, b) !== lit(a === 1 ? 2 : 1, b) && lit(a, b) !== lit(a, b === 1 ? 2 : 1))
  if (!problems.includes('short') && !eachSwitchToggles) problems.push('not_two_way')
  // The switches must break the live wire: with the lamp off, its socket must not stay live
  const socketLiveWhenOff = results.some((row) => !row.short && !row.lit && (row.isLive('LAMP_1') || row.isLive('LAMP_2')))
  if (!problems.length && socketLiveWhenOff) problems.push('switch_on_neutral')
  return { ok: problems.length === 0, problems, table: results.map(({ switch1, switch2, lit: on }) => ({ switch1, switch2, lit: on })) }
}

export const PROBLEM_TEXT = {
  short: 'Chập mạch: dây pha nối thẳng sang dây trung tính, aptomat sẽ nhảy. Kiểm tra lại các dây nối giữa hai công tắc và tới thanh N.',
  not_two_way: 'Mạch chưa điều khiển được đèn từ hai vị trí: đổi một công tắc bất kì phải làm đèn đổi trạng thái.',
  switch_on_neutral: 'Công tắc đang ngắt dây trung tính: đèn tắt nhưng đui đèn vẫn có điện, rất nguy hiểm khi thay bóng. Công tắc phải đặt trên dây pha.',
}

export const initialLab = (mode = 'guided') => ({
  mode, // guided: hints and retries; exam: scored, a shock ends the attempt
  step: 'ppe',
  ppe: [],
  breakerOn: true,
  switch1: 1,
  switch2: 1,
  tool: 'hand',
  wires: [],
  pending: null,
  testedDead: false,
  tripped: false,
  observed: {},
  mistakes: [],
  message: { tone: 'info', text: STEPS[0].hint },
  finished: false,
  failed: false,
  startedAt: Date.now(),
})

const stepIndex = (id) => STEPS.findIndex((step) => step.id === id)
const goTo = (lab, step, text) => ({ ...lab, step, message: { tone: 'success', text: text || (lab.mode === 'guided' ? STEPS[stepIndex(step)].hint : `Bước ${stepIndex(step) + 1}: ${STEPS[stepIndex(step)].title}.`) } })
const mistake = (lab, id, text, critical = false) => ({
  ...lab,
  mistakes: [...lab.mistakes, { id, text, critical }],
  message: { tone: 'danger', text },
  failed: lab.failed || (critical && lab.mode === 'exam'),
})

/** One action of the student; returns the next lab state. */
export function act(lab, action) {
  if (lab.finished || lab.failed) return lab
  switch (action.type) {
    case 'ppe': {
      const ppe = lab.ppe.includes(action.item) ? lab.ppe.filter((item) => item !== action.item) : [...lab.ppe, action.item]
      return { ...lab, ppe }
    }
    case 'ppe_done': {
      if (lab.ppe.includes('wet_hands')) return mistake(lab, 'wet_hands', 'Tay ướt dẫn điện tốt hơn nhiều: luôn lau khô tay trước khi làm việc với điện.', true)
      const missing = PPE_ITEMS.filter((item) => item.required && !lab.ppe.includes(item.id))
      if (missing.length) return mistake(lab, 'ppe_missing', `Còn thiếu: ${missing.map((item) => item.label.toLowerCase()).join(', ')}.`)
      return goTo(lab, 'breaker_off')
    }
    case 'tool':
      return { ...lab, tool: action.tool, pending: null }
    case 'breaker': {
      if (lab.breakerOn) {
        const next = { ...lab, breakerOn: false, tripped: false }
        return lab.step === 'breaker_off' ? goTo(next, 'test_dead') : { ...next, message: { tone: 'info', text: 'Đã ngắt aptomat.' } }
      }
      if (stepIndex(lab.step) < stepIndex('breaker_on')) {
        return mistake({ ...lab, breakerOn: true }, 'early_power', 'Không đóng điện khi chưa đấu xong và kiểm tra mạch. Hãy ngắt aptomat lại.')
      }
      const check = checkWiring(lab.wires)
      if (check.problems.includes('short')) {
        return mistake({ ...lab, breakerOn: false, tripped: true }, 'short', `Aptomat nhảy! ${PROBLEM_TEXT.short}`, true)
      }
      const powered = { ...lab, breakerOn: true }
      return lab.step === 'breaker_on' ? goTo(powered, 'verify') : powered
    }
    case 'probe': {
      const live = evaluate(lab.wires, lab).isLive(action.terminal)
      const text = live ? `Bút thử điện SÁNG: ${TERMINALS[action.terminal].label} đang có điện.` : `Bút thử điện không sáng: ${TERMINALS[action.terminal].label} không có điện.`
      if (lab.step === 'test_dead' && action.terminal === 'cb_out' && !live) return goTo({ ...lab, testedDead: true, tool: 'hand' }, 'wire', `${text} An toàn để đấu dây.`)
      return { ...lab, message: { tone: live ? 'danger' : 'info', text } }
    }
    case 'terminal': {
      if (lab.tool === 'tester') return act(lab, { type: 'probe', terminal: action.terminal })
      if (stepIndex(lab.step) < stepIndex('wire')) {
        return mistake(lab, 'wire_too_early', 'Chưa được đấu dây: phải ngắt aptomat và thử điện trước.', false)
      }
      // Touching a live conductor with the breaker on
      if (lab.breakerOn && evaluate(lab.wires, lab).isLive(action.terminal)) {
        return mistake({ ...lab, pending: null }, 'shock', 'ĐIỆN GIẬT! Em vừa chạm vào dây đang có điện. Luôn ngắt aptomat và thử điện trước khi đấu nối.', true)
      }
      if (!lab.pending) return { ...lab, pending: action.terminal, message: { tone: 'info', text: `Đã chọn ${TERMINALS[action.terminal].label}. Chọn cực thứ hai để nối dây.` } }
      if (lab.pending === action.terminal) return { ...lab, pending: null, message: { tone: 'info', text: 'Đã bỏ chọn.' } }
      const wireKey = key(lab.pending, action.terminal)
      const exists = lab.wires.some(([a, b]) => key(a, b) === wireKey)
      const wires = exists ? lab.wires.filter(([a, b]) => key(a, b) !== wireKey) : [...lab.wires, [lab.pending, action.terminal]]
      const next = { ...lab, wires, pending: null, message: { tone: 'info', text: exists ? 'Đã tháo dây.' : `Đã nối: ${TERMINALS[lab.pending].label} ↔ ${TERMINALS[action.terminal].label}.` } }
      return next
    }
    case 'wire_done': {
      if (lab.wires.length < WIRES_NEEDED) return { ...lab, message: { tone: 'warning', text: `Mạch cần ${WIRES_NEEDED} dây, em mới nối ${lab.wires.length}.` } }
      const check = checkWiring(lab.wires)
      const notShort = check.problems.filter((problem) => problem !== 'short')
      if (lab.mode === 'guided' && notShort.length) return mistake(lab, notShort[0], PROBLEM_TEXT[notShort[0]])
      if (notShort.includes('switch_on_neutral')) {
        // In the exam the error is recorded but the student may continue and will see it in the result
        return goTo({ ...lab, mistakes: [...lab.mistakes, { id: 'switch_on_neutral', text: PROBLEM_TEXT.switch_on_neutral, critical: true }] }, 'breaker_on')
      }
      return goTo(lab, 'breaker_on')
    }
    case 'switch': {
      const next = { ...lab, [action.which]: lab[action.which] === 1 ? 2 : 1 }
      if (lab.step !== 'verify') return next
      const { lit } = evaluate(next.wires, next)
      const observed = { ...lab.observed, [`${next.switch1}-${next.switch2}`]: lit }
      const done = Object.keys(observed).length === 4
      return { ...next, observed, message: { tone: 'info', text: `Công tắc 1 ở vị trí ${next.switch1}, công tắc 2 ở vị trí ${next.switch2}: đèn ${lit ? 'SÁNG' : 'tắt'}.${done ? ' Đã đủ 4 tổ hợp, bấm Hoàn thành.' : ''}` } }
    }
    case 'finish': {
      if (Object.keys(lab.observed).length < 4) return { ...lab, message: { tone: 'warning', text: 'Hãy thử đủ 4 tổ hợp vị trí hai công tắc trước khi hoàn thành.' } }
      return { ...lab, finished: true, message: { tone: 'success', text: 'Hoàn thành bài thực hành.' } }
    }
    default:
      return lab
  }
}

/** Score out of 100 and a verdict, from the mistakes and whether the circuit works. */
export function score(lab) {
  const check = checkWiring(lab.wires)
  let points = 100
  lab.mistakes.forEach((item) => { points -= item.critical ? 30 : 10 })
  if (!check.ok) points -= 30
  points = Math.max(0, points)
  const seconds = Math.round((Date.now() - lab.startedAt) / 1000)
  const passed = !lab.failed && check.ok && !lab.mistakes.some((item) => item.critical)
  return { points, passed, seconds, check }
}
