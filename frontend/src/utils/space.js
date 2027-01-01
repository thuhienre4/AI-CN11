// The app is two platforms in one: THCS (grades 6 to 9) and THPT (grades 10 to 12). A person's own choice decides which
// one they see, else the grade of their class, else what this browser showed before they signed in.
import { create } from 'zustand'
import { SHOW_THCS } from '../data/features'
import { gradeOfClass, isThcs } from './grades'

const keyOf = (user) => `enginelab-space-${user?.id || 'guest'}`
const read = (user) => {
  try { const value = localStorage.getItem(keyOf(user)); return ['thcs', 'thpt'].includes(value) ? value : null } catch { return null }
}

const useChoices = create(() => ({}))
const choiceOf = (choices, user) => choices[keyOf(user)] ?? read(user)

const decide = (choices, user) => {
  if (!SHOW_THCS) return 'thpt'
  const own = user && choiceOf(choices, user)
  if (own) return own
  const grade = gradeOfClass(user?.student_class)
  if (grade) return isThcs(grade) ? 'thcs' : 'thpt'
  return choiceOf(choices, null) ?? 'thpt'
}

export const spaceOf = (user) => decide(useChoices.getState(), user)
export const useSpace = (user) => useChoices((choices) => decide(choices, user))
export const chooseSpace = (user, space) => {
  try { localStorage.setItem(keyOf(user), space) } catch { /* kept until the page closes */ }
  useChoices.setState({ [keyOf(user)]: space })
}
