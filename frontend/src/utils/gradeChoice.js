import { gradeOfClass, isThcs, validGrade } from './grades'
import { spaceOf } from './space'

// Which grade a page opens on: the one this person chose last, else the grade of their class, else 10.
// Neither platform opens on a grade of the other level.
const keyOf = (user) => `enginelab-grade-${user?.id || 'guest'}`

export function startingGrade(user) {
  let saved = null
  try { saved = validGrade(localStorage.getItem(keyOf(user))) } catch { /* storage may be blocked */ }
  const own = gradeOfClass(user?.student_class)
  const grade = saved ?? own ?? 10
  const thcs = spaceOf(user) === 'thcs'
  if (isThcs(grade) === thcs) return grade
  return own && isThcs(own) === thcs ? own : thcs ? 6 : 10
}

export function rememberGrade(user, grade) {
  try { localStorage.setItem(keyOf(user), String(grade)) } catch { /* the page still works */ }
}
