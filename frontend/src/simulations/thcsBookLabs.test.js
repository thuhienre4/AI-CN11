import { describe, expect, it } from 'vitest'
import { SCENES } from './book3d/scenes'
import { THING_IDS } from './book3d/workshop'
import { getSampleLesson } from '../data/courseCatalog'
import { VR_LABS } from '../data/vrLabs'
import {
  BOOK_LABS, BREAKERS, COST_ITEMS, COST_TOTAL, FISH_PLAN, TERMINAL_NAMES, caliperLines, checkBreaker, checkCaliper, checkCost, checkFile, checkLabel, checkPlan,
  checkSet, checkWires, judgeStep, readNumber, runCircuit, stepChoices,
} from './thcsBookLabs'

const all = Object.entries(BOOK_LABS).flatMap(([lab, { missions }]) => missions.map((mission) => ({ ...mission, where: `${lab}/${mission.id}` })))
const of = (kind) => all.filter((mission) => mission.kind === kind)
const find = (where) => all.find((mission) => mission.where === where)

describe('labs that follow the THCS books', () => {
  it('has a page, a lesson of its grade, a source and a sound question for each lab', () => {
    expect(Object.keys(BOOK_LABS)).toHaveLength(15)
    Object.entries(BOOK_LABS).forEach(([id, { title, lessonId, missions }]) => {
      const entry = VR_LABS.find((lab) => lab.id === id)
      expect(entry, id).toMatchObject({ to: `/vr-lab/${id}`, title, grade: Math.floor(lessonId / 10000) })
      expect(entry.lessonIds).toContain(lessonId)
      const numbers = entry.lessonIds.map((lesson) => /^Bài (\d+)/.exec(getSampleLesson(lesson).title)[1])
      expect(entry.lessons).toBe(`Bài ${numbers.join(', ')}`)
      expect(missions.length).toBeGreaterThanOrEqual(2)
      expect(new Set(missions.map((mission) => mission.id)).size).toBe(missions.length)
    })
    all.forEach(({ where, source, ask }) => {
      expect(source, where).toMatch(/Bài \d+/)
      expect(new Set(ask.options).size, where).toBe(ask.options.length)
      expect(ask.options[ask.answer] && ask.why, where).toBeTruthy()
    })
  })

  it('has a realistic scene for each picture and a model for each thing on a tray', () => {
    all.filter(({ kind }) => ['steps', 'pick'].includes(kind)).forEach(({ where, scene }) => expect(SCENES[scene]?.build, where).toBeTypeOf('function'))
    of('set').forEach(({ items }) => items.forEach(([id]) => expect(THING_IDS, id).toContain(id)))
  })

  it('takes the steps only in order, and never lists them in that order', () => {
    of('steps').forEach((mission) => {
      const order = mission.steps.map(([id]) => id)
      order.forEach((id, index) => {
        const done = order.slice(0, index)
        expect(judgeStep(mission, done, id).good, mission.where).toBe(true)
        order.slice(index + 1).concat(mission.traps.map(([trap]) => trap)).forEach((other) => expect(judgeStep(mission, done, other)).toMatchObject({ good: false, text: expect.any(String) }))
      })
      const listed = stepChoices(mission).map(([id]) => id)
      expect(listed).toHaveLength(order.length + mission.traps.length)
      expect(listed.filter((id) => order.includes(id)), mission.where).not.toEqual(order)
    })
  })

  it('accepts exactly the needed things and says why a trap is wrong', () => {
    of('set').forEach((mission) => {
      expect(checkSet(mission, mission.need)).toEqual([])
      expect(checkSet(mission, mission.need.slice(1))).toHaveLength(1)
      mission.items.filter(([id]) => !mission.need.includes(id)).forEach(([id, name, why]) => expect(checkSet(mission, [...mission.need, id])).toEqual([`${name}: ${why}`]))
    })
    of('pick').forEach((mission) => { expect(mission.options.filter(([id]) => id === mission.best)).toHaveLength(1); mission.options.forEach((option) => expect(option[2]).toBeTruthy()) })
    of('label').forEach((mission) => {
      expect(checkLabel(mission, mission.want)).toEqual([])
      expect(checkLabel(mission, { ...mission.want, iron: 0 })).toHaveLength(1)
    })
    of('read').forEach((mission) => mission.fields.forEach(([, , options, answer]) => expect(options[answer]).toBeTruthy()))
  })

  it('has a fish plan within each budget, and refuses a tank that is too small', () => {
    const keys = Object.keys(FISH_PLAN)
    const plans = keys.reduce((list, key) => list.flatMap((plan) => FISH_PLAN[key].options.map(([id]) => ({ ...plan, [key]: id }))), [{}])
    of('plan').forEach((mission) => {
      const good = plans.filter((plan) => !checkPlan(mission, plan).length)
      expect(good.length, mission.where).toBeGreaterThan(0)
      good.forEach((plan) => expect(plan).toMatchObject({ food: 'yes', care: 'yes' }))
    })
    expect(checkPlan(find('be-ca/viet'), { fish: 'gold', tank: 'small', filter: 'mini', food: 'yes', care: 'yes' })).toEqual(['Bể quá nhỏ cho số cá này.'])
  })

  it('measures: caliper, filing and breakers', () => {
    const caliper = find('moc-khoa/caliper')
    expect(caliperLines(caliper.value)).toEqual({ whole: 23, tenth: 4 })
    expect(['23,4', '23.4', '23,7', '24', 'abc'].map((text) => Boolean(checkCaliper(caliper, text)))).toEqual([false, false, true, true, true])
    expect(['7', ' 3,5 ', '-2', '', '1e3'].map(readNumber)).toEqual([7, 3.5, null, null, null])
    const file = find('moc-khoa/file')
    expect([53.4, 51.1, 51, 50, 49, 48.9].map((size) => Boolean(checkFile(file, size)))).toEqual([true, true, false, false, false, true])
    expect(of('breaker').map((mission) => BREAKERS.filter((amps) => !checkBreaker(mission, amps)))).toEqual([[6], [10], [16]])
  })

  it('adds up the classroom of the book', () => {
    expect(COST_TOTAL).toBe(2492300)
    of('cost').filter((mission) => mission.part !== 'total').forEach((mission) => {
      const right = Object.fromEntries(mission.items.map((id) => [id, String(COST_ITEMS.find((item) => item.id === id).count)]))
      expect(checkCost(mission, right)).toEqual([])
      expect(checkCost(mission, { ...right, [mission.items[0]]: '99' })).toHaveLength(1)
    })
    expect(['2492300', '2.492.300', '2 492 300 đ', '2492301', ''].map((total) => checkCost(find('du-toan/total'), { total }).length)).toEqual([0, 0, 0, 1, 1])
  })

  it('runs the circuits: the sample works, a missing wire, a short circuit and a bypassed fuse do not', () => {
    of('wires').forEach((mission) => {
      mission.terminals.forEach(([id]) => expect(TERMINAL_NAMES[id]).toBeTruthy())
      expect(checkWires(mission, mission.sample), mission.where).toEqual([])
      mission.sample.forEach((wire) => expect(checkWires(mission, mission.sample.filter((other) => other !== wire)).length, mission.where).toBeGreaterThan(0))
      const short = [...mission.sample, mission.poles]
      expect(runCircuit(mission, short, mission.positions[0][0]).short).toBe(true)
      expect(checkWires(mission, [...mission.sample, mission.fuse]).join()).toMatch(/cầu chì/)
    })
    const one = find('mach-dien/series')
    expect(checkWires(one, [['plus', 's1'], ['s2', 'f1'], ['f2', 'l1'], ['l2', 'minus']])[0]).toMatch(/Cầu chì phải nối ngay/)
    // The lamp beside the switch is lit even with the switch open
    expect(checkWires(one, [['plus', 'f1'], ['f2', 'l1'], ['l2', 'minus']])[0]).toMatch(/không được có điện/)
    const two = find('mach-hai-den/lamps')
    expect(checkWires(two, two.sample.map(([a, b]) => [a === 't1' ? 't2' : a === 't2' ? 't1' : a, b]))).toHaveLength(4)
  })
})
