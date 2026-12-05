import { describe, expect, it } from 'vitest'
import { act, checkWiring, evaluate, initialLab, score } from './electricLab'

const CORRECT = [['cb_out', 'S1_C'], ['S1_1', 'S2_1'], ['S1_2', 'S2_2'], ['S2_C', 'LAMP_1'], ['LAMP_2', 'N']]

const run = (lab, ...actions) => actions.reduce((state, action) => act(state, action), lab)
const ready = (mode = 'guided') => run(initialLab(mode),
  { type: 'ppe', item: 'gloves' }, { type: 'ppe', item: 'boots' }, { type: 'ppe', item: 'no_metal' }, { type: 'ppe_done' },
  { type: 'breaker' }, { type: 'tool', tool: 'tester' }, { type: 'terminal', terminal: 'cb_out' })
const wire = (lab, wires) => wires.reduce((state, [a, b]) => run(state, { type: 'terminal', terminal: a }, { type: 'terminal', terminal: b }), lab)

describe('circuit', () => {
  it('lights the lamp as a two-way switch circuit', () => {
    const lit = (switch1, switch2) => evaluate(CORRECT, { breakerOn: true, switch1, switch2 }).lit
    expect([lit(1, 1), lit(1, 2), lit(2, 1), lit(2, 2)]).toEqual([true, false, false, true])
    expect(evaluate(CORRECT, { breakerOn: false, switch1: 1, switch2: 1 }).lit).toBe(false)
    expect(checkWiring(CORRECT).ok).toBe(true)
  })

  it('accepts crossed travellers and a reversed lamp', () => {
    const crossed = [['cb_out', 'S1_C'], ['S1_1', 'S2_2'], ['S1_2', 'S2_1'], ['S2_C', 'LAMP_2'], ['LAMP_1', 'N']]
    expect(checkWiring(crossed).ok).toBe(true)
  })

  it('finds a short circuit, a one-way circuit and switches on the neutral', () => {
    expect(checkWiring([['cb_out', 'S1_C'], ['S1_1', 'N'], ['S1_2', 'S2_2'], ['S2_C', 'LAMP_1'], ['LAMP_2', 'N']]).problems).toContain('short')
    expect(checkWiring([['cb_out', 'S1_C'], ['S1_1', 'LAMP_1'], ['LAMP_2', 'N'], ['S2_C', 'S2_1'], ['S1_2', 'S2_2']]).problems).toContain('not_two_way')
    const onNeutral = [['cb_out', 'LAMP_1'], ['LAMP_2', 'S2_C'], ['S2_1', 'S1_1'], ['S2_2', 'S1_2'], ['S1_C', 'N']]
    expect(checkWiring(onNeutral).problems).toEqual(['switch_on_neutral'])
  })
})

describe('lab procedure', () => {
  it('runs the whole safe procedure to a passing score', () => {
    let lab = wire(ready(), CORRECT)
    expect(lab.step).toBe('wire')
    lab = run(lab, { type: 'wire_done' }, { type: 'breaker' })
    expect(lab.step).toBe('verify')
    lab = run(lab, { type: 'switch', which: 'switch1' }, { type: 'switch', which: 'switch2' }, { type: 'switch', which: 'switch1' }, { type: 'switch', which: 'switch2' })
    lab = run(lab, { type: 'finish' })
    expect(lab.finished).toBe(true)
    expect(lab.observed).toEqual({ '2-1': false, '2-2': true, '1-2': false, '1-1': true })
    const result = score(lab)
    expect(result.passed).toBe(true)
    expect(result.points).toBe(100)
  })

  it('refuses missing or wrong protective equipment', () => {
    expect(run(initialLab(), { type: 'ppe', item: 'gloves' }, { type: 'ppe_done' }).message.tone).toBe('danger')
    const wet = run(initialLab('exam'), { type: 'ppe', item: 'gloves' }, { type: 'ppe', item: 'boots' }, { type: 'ppe', item: 'no_metal' },
      { type: 'ppe', item: 'wet_hands' }, { type: 'ppe_done' })
    expect(wet.failed).toBe(true)
  })

  it('a shock stops an exam when a live terminal is touched', () => {
    const lab = run(initialLab('exam'), { type: 'ppe', item: 'gloves' }, { type: 'ppe', item: 'boots' }, { type: 'ppe', item: 'no_metal' }, { type: 'ppe_done' })
    expect(run(lab, { type: 'terminal', terminal: 'cb_out' }).failed).toBe(false) // too early: a warning, not a shock
    const skippedBreaker = { ...lab, step: 'wire' }
    const shocked = run(skippedBreaker, { type: 'terminal', terminal: 'cb_out' })
    expect(shocked.failed).toBe(true)
    expect(shocked.mistakes.at(-1).id).toBe('shock')
  })

  it('the breaker trips on a short circuit and the tester shows live terminals', () => {
    let lab = wire(ready('exam'), [['cb_out', 'S1_C'], ['S1_1', 'N'], ['S1_2', 'S2_2'], ['S2_C', 'LAMP_1'], ['LAMP_2', 'N']])
    lab = run(lab, { type: 'wire_done' }, { type: 'breaker' })
    expect(lab.tripped).toBe(true)
    expect(lab.breakerOn).toBe(false)
    expect(lab.failed).toBe(true)

    let guided = wire(ready(), CORRECT)
    guided = run(guided, { type: 'wire_done' }, { type: 'breaker' }, { type: 'tool', tool: 'tester' }, { type: 'terminal', terminal: 'S1_C' })
    expect(guided.message.text).toMatch(/SÁNG/)
  })

  it('in guided mode a wrong circuit is explained before power is on', () => {
    const onNeutral = [['cb_out', 'LAMP_1'], ['LAMP_2', 'S2_C'], ['S2_1', 'S1_1'], ['S2_2', 'S1_2'], ['S1_C', 'N']]
    const lab = run(wire(ready(), onNeutral), { type: 'wire_done' })
    expect(lab.step).toBe('wire')
    expect(lab.message.text).toMatch(/dây pha/)
  })
})
