import { useLocation } from 'react-router-dom'
import { getSampleLesson } from '../data/courseCatalog'
import { VR_LABS } from '../data/vrLabs'

/** The lesson named in the address of a lab (`?bai=`), if one of the cards of that lab lists it. */
export const askedLesson = (pathname, search) => {
  const asked = Number(new URLSearchParams(search).get('bai'))
  return asked && VR_LABS.some((lab) => lab.to?.split('?')[0] === pathname && lab.lessonIds.includes(asked)) ? asked : null
}

/** Some labs serve several lessons, even of two grades: /vr-lab/hop-chieu?bai=80102 is the projection box for
 * grade 8. The lab then belongs to that lesson: its name, the way back and the recorded result. An address
 * without a known lesson keeps the lab's own one. */
export const useLabLesson = (lessonId, title) => {
  const { pathname, search } = useLocation()
  const asked = askedLesson(pathname, search)
  const other = asked && asked !== lessonId ? getSampleLesson(asked) : null
  return other ? { lessonId: other.id, title: other.title } : { lessonId, title: title || getSampleLesson(lessonId)?.title }
}
