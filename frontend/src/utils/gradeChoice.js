// Which grade a page opens on: the one this person chose last, else the grade of their class, else 10.
const keyOf = (user) => `enginelab-grade-${user?.id || 'guest'}`
const valid = (value) => ([10, 11, 12].includes(Number(value)) ? Number(value) : null)

export function startingGrade(user) {
  let saved = null
  try { saved = valid(localStorage.getItem(keyOf(user))) } catch { /* storage may be blocked */ }
  return saved ?? valid(/^\s*(10|11|12)/.exec(user?.student_class || '')?.[1]) ?? 10
}

export function rememberGrade(user, grade) {
  try { localStorage.setItem(keyOf(user), String(grade)) } catch { /* the page still works */ }
}
