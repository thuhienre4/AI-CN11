import { useSearchParams } from 'react-router-dom'
import { getSampleLesson } from '../data/courseCatalog'
import { VR_LABS } from '../data/vrLabs'

/** Some labs serve two grades: /vr-lab/hop-chieu?bai=80102 is the projection box for grade 8. The lesson in the
 * address counts only if a lab lists it; otherwise the lab keeps its own lesson. */
export const useLabLesson = (lessonId, title) => {
  const [params] = useSearchParams()
  const asked = Number(params.get('bai'))
  const other = asked && asked !== lessonId && VR_LABS.some((lab) => lab.to?.includes('?bai=') && lab.lessonIds.includes(asked)) ? getSampleLesson(asked) : null
  return other ? { lessonId: other.id, title: other.title } : { lessonId, title: title || getSampleLesson(lessonId)?.title }
}
