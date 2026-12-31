import { describe, expect, it } from 'vitest'
import {
  CARE_LABS, DISHES, DRIVE_MISSIONS, ENERGY_MISSIONS, HOME_DEVICES, MEAL_MISSIONS, METER_MISSIONS, METER_RANGES, WATER_MISSIONS,
  checkDrive, checkHome, checkMeal, checkSocket, checkWatering, judgeCare, missionPoints, readClamp, readMeter,
} from './thcsLabs'

const subsets = (items) => items.reduce((sets, item) => [...sets, ...sets.map((set) => [...set, item])], [[]])

describe('labs of grades 6 to 9', () => {
  it('scores a clean run 100 and still passes after one wrong try each', () => {
    expect(missionPoints(0)).toBe(100)
    expect(missionPoints(1)).toBe(85)
    expect(missionPoints(9, false)).toBe(35)
  })

  it('has a good meal for every budget, and names what a bad one lacks', () => {
    MEAL_MISSIONS.forEach((mission) => expect(subsets(DISHES.map((dish) => dish.id)).some((tray) => tray.length <= 6 && !checkMeal(mission, tray).length), mission.name).toBe(true))
    const [lunch, grandma, saving] = MEAL_MISSIONS
    expect(checkMeal(saving, ['rice', 'tofu', 'spinach'])).toEqual([])
    expect(checkMeal(lunch, ['rice', 'friedChicken', 'friedEgg', 'soda']).join(' ')).toMatch(/vitamin.*Hai món rán.*Nước ngọt/s)
    expect(checkMeal(grandma, ['rice', 'ribs', 'pumpkin']).join(' ')).toMatch(/sườn nướng/)
  })

  it('makes the student look for the devices that use the most', () => {
    const [two, saver] = ENERGY_MISSIONS
    expect(checkHome(two, { lamp: 1, tv: 1 })).toHaveLength(1)
    expect(checkHome(two, { air: 1, heater: 1 })).toEqual([])
    expect(checkHome(two, { air: 1, heater: 1, tv: 1 })).toHaveLength(1)
    expect(checkHome(saver, { lamp: 1, air: 2, heater: 1, tv: 1 })).toEqual([])
    expect(HOME_DEVICES.every((device) => device.choices[0][1] === device.watts && device.choices[0][2] === device.hours)).toBe(true)
    expect(checkSocket(['cooker', 'microwave', 'fan', 'tv'])).toEqual([])
    expect(checkSocket(['cooker', 'microwave', 'kettle', 'tv'])[0]).toMatch(/Quá tải/)
  })

  it('has one right action for each sign, offered in the list and never the same picture twice', () => {
    Object.values(CARE_LABS).forEach((lab) => {
      const ids = lab.actions.map(([id]) => id)
      lab.days.forEach((day) => {
        expect(ids).toContain(day.act)
        expect(ids.filter((id) => judgeCare(day, id).good)).toEqual([day.act])
      })
      expect(new Set(lab.days.map((day) => JSON.stringify(day.look))).size).toBe(lab.days.length)
    })
  })

  it('has wheels that give the speed wanted', () => {
    DRIVE_MISSIONS.forEach((mission) => {
      const found = mission.first.flatMap((a) => mission.second.flatMap((b) => [false, true].map((idler) => checkDrive(mission, a, b, idler)))).filter((problems) => !problems.length)
      expect(found.length, mission.name).toBeGreaterThan(0)
    })
    expect(checkDrive(DRIVE_MISSIONS[0], 48, 16, false)).toEqual([])
    expect(checkDrive(DRIVE_MISSIONS[2], 40, 20, false)).toEqual(['Bánh ra đang quay ngược chiều bánh vào.'])
  })

  it('waters only through NO and with a threshold that suits the plant', () => {
    const fits = (mission, contact) => Array.from({ length: 17 }, (_, index) => 10 + index * 5).filter((threshold) => !checkWatering(mission, contact, threshold).length)
    WATER_MISSIONS.forEach((mission) => { expect(fits(mission, 'NO').length).toBeGreaterThan(1); expect(fits(mission, 'NC')).toEqual([]) })
    expect(fits(WATER_MISSIONS[0], 'NO').some((value) => fits(WATER_MISSIONS[1], 'NO').includes(value))).toBe(false)
  })

  it('accepts one meter setting for each measurement and warns about the dangerous ones', () => {
    METER_MISSIONS.forEach((mission) => expect(METER_RANGES.filter((range) => readMeter(mission, range.id, false).good).map((range) => range.id)).toEqual([mission.best]))
    expect(readMeter(METER_MISSIONS[2], 'ohm', true).shock).toBe(true)
    expect(readMeter(METER_MISSIONS[0], 'ohm', false).burnt).toBe(true)
    expect(readClamp('both').amps).toBe(0)
  })
})
