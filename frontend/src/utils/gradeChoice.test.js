import { afterEach, expect, it, vi } from 'vitest'
import { rememberGrade, startingGrade } from './gradeChoice'

afterEach(() => vi.unstubAllGlobals())

it('opens on the last choice, then the class, then grade 10', () => {
  const store = {}
  vi.stubGlobal('localStorage', { getItem: (key) => store[key] ?? null, setItem: (key, value) => { store[key] = value } })
  const user = { id: 7, student_class: '12A1' }
  expect(startingGrade(user)).toBe(12)
  expect(startingGrade({ id: 8, student_class: 'mẫu' })).toBe(10)
  rememberGrade(user, 11)
  expect(startingGrade(user)).toBe(11)
  expect(startingGrade({ id: 9 })).toBe(10)
})
