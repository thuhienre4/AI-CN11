import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, ClipboardCheck, FlaskConical, Gamepad2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { coursesAPI, isBackendUnavailable, lessonsAPI } from '../services/api'
import {
  getSampleCourse,
  getSampleLessonsByCourse,
} from '../data/courseCatalog'
import {
  DRIVE_FOLDER_URL as GRADE_11_DRIVE_FOLDER_URL,
  getGrade11SlideMaterialsByCourse,
} from '../data/grade11SlideMaterials'
import {
  GRADE_10_DRIVE_FOLDER_URL,
  getGrade10SlideMaterialsByCourse,
} from '../data/grade10DriveMaterials'
import {
  GRADE_12_DRIVE_FOLDER_URL,
  getGrade12DriveMaterialsByCourse,
} from '../data/grade12DriveMaterials'
import { useAuthStore } from '../store'
import { canDeleteMaterial, isVerifiedTeacher } from '../utils/roles'
import {
  createReferenceMaterial,
  deleteReferenceMaterial,
  downloadReferenceMaterial,
  formatFileSize,
  readReferenceMaterials,
} from '../utils/referenceMaterials'
import { getChapterGame } from '../data/chapterGames'
import { getChapterAssessmentsByCourse } from '../data/catalogQuestions'
import { SHOW_MATERIALS } from '../data/features'
import { labsForLesson } from '../data/vrLabs'

const toArray = (value, keys = []) => {
  if (Array.isArray(value)) return value
  if (!value || typeof value !== 'object') return []

  for (const key of keys) {
    if (Array.isArray(value[key])) return value[key]
  }

  if (Array.isArray(value.data)) return value.data
  if (Array.isArray(value.items)) return value.items
  if (Array.isArray(value.results)) return value.results

  return []
}

function ChapterMiniTest({ test }) {
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)

  if (!test?.questions?.length) return null

  const answeredCount = Object.keys(answers).length
  const score = test.questions.reduce(
    (total, question, index) => total + (answers[index] === question.correct_index ? 1 : 0),
    0
  )

  const chooseAnswer = (questionIndex, optionIndex) => {
    if (submitted) return
    setAnswers((current) => ({ ...current, [questionIndex]: optionIndex }))
  }

  const retry = () => {
    setAnswers({})
    setSubmitted(false)
  }

  return (
    <details className="fold">
      <summary>Ôn nhanh ({test.questions.length} câu)</summary>
      <div className="space-y-4">
        {test.questions.map((question, questionIndex) => {
          const selectedAnswer = answers[questionIndex]
          const isCorrect = selectedAnswer === question.correct_index

          return (
            <article key={question.question} className="rounded-lg border border-slate-200 p-4">
              <h3 className="font-bold leading-7 text-slate-950">
                Câu {questionIndex + 1}. {question.question}
              </h3>
              <div className="mt-3 grid gap-2">
                {question.options.map((option, optionIndex) => {
                  const isSelected = selectedAnswer === optionIndex
                  const showCorrect = submitted && optionIndex === question.correct_index
                  const showIncorrect = submitted && isSelected && !showCorrect

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => chooseAnswer(questionIndex, optionIndex)}
                      className={`rounded-md border p-3 text-left text-sm leading-6 transition ${
                        showCorrect
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                          : showIncorrect
                            ? 'border-red-300 bg-red-50 text-red-900'
                            : isSelected
                              ? 'border-violet-400 bg-violet-50 text-violet-950'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300'
                      }`}
                    >
                      <span className="mr-2 font-black">{String.fromCharCode(65 + optionIndex)}.</span>
                      {option}
                    </button>
                  )
                })}
              </div>
              {submitted && (
                <div className={`mt-3 rounded-md p-3 text-sm leading-6 ${isCorrect ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-950'}`}>
                  <span className="font-black">{isCorrect ? 'Đúng.' : 'Chưa đúng.'}</span>{' '}
                  {question.explanation}
                </div>
              )}
            </article>
          )
        })}

        {submitted ? (
          <div className="flex flex-col gap-4 rounded-lg bp-sheet-dark p-5 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-300">Kết quả mini test</p>
              <p className="mt-1 text-2xl font-black">{score}/{test.questions.length} câu đúng</p>
            </div>
            <button type="button" onClick={retry} className="rounded-lg bg-white px-4 py-2 text-sm font-black text-slate-950">
              Làm lại
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            disabled={answeredCount !== test.questions.length}
            className="primary-button w-full justify-center disabled:cursor-not-allowed disabled:opacity-50"
          >
            {answeredCount === test.questions.length
              ? 'Nộp mini test'
              : `Đã trả lời ${answeredCount}/${test.questions.length} câu`}
          </button>
        )}
      </div>
    </details>
  )
}

export default function CourseDetail() {
  const { courseId } = useParams()
  const user = useAuthStore((state) => state.user)
  const isTeacher = isVerifiedTeacher(user)
  const [course, setCourse] = useState(null)
  const [lessons, setLessons] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [materials, setMaterials] = useState([])
  const [materialForm, setMaterialForm] = useState({ title: '', description: '', lessonId: '' })
  const [selectedMaterialFile, setSelectedMaterialFile] = useState(null)
  const [isUploadingMaterial, setIsUploadingMaterial] = useState(false)
  const chapterAssessments = getChapterAssessmentsByCourse(courseId)
  const driveFolderUrl = !SHOW_MATERIALS ? null : Number(course?.grade_level) === 10
    ? GRADE_10_DRIVE_FOLDER_URL
    : Number(course?.grade_level) === 11
      ? GRADE_11_DRIVE_FOLDER_URL
      : Number(course?.grade_level) === 12
        ? GRADE_12_DRIVE_FOLDER_URL
        : null

  useEffect(() => {
    fetchData()
    loadMaterials()
  }, [courseId])

  const fetchData = async () => {
    setIsLoading(true)
    const sampleCourse = getSampleCourse(courseId)
    const sampleLessons = getSampleLessonsByCourse(courseId)

    try {
      const courseRes = await coursesAPI.get(courseId)
      setCourse(
        courseRes.data && !Array.isArray(courseRes.data)
          ? { ...sampleCourse, ...courseRes.data }
          : sampleCourse
      )

      const lessonsRes = await lessonsAPI.list(courseId)
      const apiLessons = toArray(lessonsRes.data, ['lessons'])
      setLessons(apiLessons.length ? apiLessons : sampleLessons)
    } catch (error) {
      setCourse(sampleCourse)
      setLessons(sampleLessons)
    } finally {
      setIsLoading(false)
    }
  }

  const loadMaterials = async () => {
    if (!SHOW_MATERIALS) return
    try {
      setMaterials(await readReferenceMaterials())
    } catch (error) {
      // Without an API server the chapter still shows its bundled slides and documents.
      if (!isBackendUnavailable(error)) toast.error('Không đọc được tài liệu của chương')
    }
  }

  const chapterMaterials = useMemo(
    () => !SHOW_MATERIALS ? [] : [
      ...getGrade10SlideMaterialsByCourse(courseId),
      ...getGrade11SlideMaterialsByCourse(courseId),
      ...getGrade12DriveMaterialsByCourse(courseId),
      ...(Array.isArray(materials) ? materials : []).filter((material) => material.course_id === Number(courseId)),
    ],
    [materials, courseId],
  )

  const getLessonTitle = (lessonId) =>
    lessons.find((lesson) => lesson.id === Number(lessonId))?.title || 'Tài liệu chung của chương'

  const uploadChapterMaterial = async (event) => {
    event.preventDefault()
    setIsUploadingMaterial(true)

    try {
      await createReferenceMaterial({
        file: selectedMaterialFile,
        title: materialForm.title,
        description: materialForm.description,
        courseId,
        lessonId: materialForm.lessonId,
        uploader: user?.full_name || user?.username || 'Giáo viên',
        uploaderUserId: user?.id,
      })
      setMaterialForm({ title: '', description: '', lessonId: '' })
      setSelectedMaterialFile(null)
      event.target.reset()
      await loadMaterials()
      toast.success('Đã tải tài liệu lên chương')
    } catch (error) {
      toast.error(error.message || 'Không thể tải tài liệu')
    } finally {
      setIsUploadingMaterial(false)
    }
  }

  const removeChapterMaterial = async (materialId) => {
    try {
      await deleteReferenceMaterial(materialId)
      await loadMaterials()
      toast.success('Đã xóa tài liệu')
    } catch (error) {
      toast.error(error.message || 'Không thể xóa tài liệu')
    }
  }

  const downloadChapterMaterial = async (material) => {
    try {
      await downloadReferenceMaterial(material)
    } catch (error) {
      toast.error(error.message || 'Không thể tải tài liệu')
    }
  }

  if (isLoading) {
    return <div className="page-container text-center text-slate-600">Đang tải...</div>
  }

  const chapterLearningOutcomes = course?.learning_outcomes?.length
    ? course.learning_outcomes
    : [
        'Nắm được khái niệm, vai trò và yêu cầu kĩ thuật trọng tâm của chương.',
        'Giải thích được quy trình, cấu tạo hoặc hệ thống bằng lời của mình.',
        'Vận dụng kiến thức vào tình huống thực tế qua hoạt động, game và quiz.',
      ]

  return (
    <div className="page-container">
      <p className="text-sm font-semibold"><Link to="/" className="text-blue-800 hover:underline">← {course?.grade_label || 'Trang chủ'}</Link></p>
      <h1 className="mt-2 text-2xl font-bold text-slate-950 sm:text-3xl">{course?.title}</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {chapterAssessments.length > 0 && <Link to={`/courses/${courseId}/chapter-tests`} className="primary-button"><ClipboardCheck size={17} className="mr-2" />Kiểm tra chương</Link>}
        {getChapterGame(courseId)?.rounds.length > 0 && <Link to={`/courses/${courseId}/game`} className="secondary-button"><Gamepad2 size={17} className="mr-2" />Trò chơi</Link>}
      </div>

      <div className={`mt-6 grid grid-cols-1 gap-6 ${SHOW_MATERIALS ? 'lg:grid-cols-[1fr_320px]' : ''}`}>
        <section className="min-w-0">
          <div className="studio-course-list">
            {lessons.map((lesson, index) => (
              <Link key={lesson.id} to={`/lessons/${lesson.id}`} className="studio-course">
                <span className="studio-course-number">{index + 1}</span>
                <div><h2 className="font-semibold">{lesson.title}</h2></div>
                {labsForLesson(lesson.id).length > 0 && <span className="flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-800"><FlaskConical size={13} />Lab</span>}
                <ArrowRight size={18} />
              </Link>
            ))}
          </div>

          <div className="mt-4 space-y-3">
            <details className="fold">
              <summary>Tóm tắt và mục tiêu</summary>
              <div className="space-y-4 leading-7 text-slate-700">
                <p>{course?.chapter_summary || course?.description}</p>
                {course?.core_concepts?.length > 0 && <div><h3 className="font-bold text-slate-950">Khái niệm cốt lõi</h3><ul className="mt-1 list-disc space-y-1 pl-5">{course.core_concepts.map((item) => <li key={item}>{item}</li>)}</ul></div>}
                <div><h3 className="font-bold text-slate-950">Mục tiêu</h3><ul className="mt-1 list-disc space-y-1 pl-5">{chapterLearningOutcomes.map((item) => <li key={item}>{item}</li>)}</ul></div>
              </div>
            </details>
            <ChapterMiniTest key={course?.id} test={course?.mini_test} />
          </div>
        </section>

        {SHOW_MATERIALS && <aside className="space-y-4">
          <div className="motion-card rounded-lg border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-bold text-emerald-950">Tài liệu theo chương</h3>
              {driveFolderUrl && (
                <a
                  href={driveFolderUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-black text-emerald-700 hover:text-emerald-900"
                >
                  Mở thư mục Drive ↗
                </a>
              )}
            </div>
            <p className="mt-2 text-sm leading-6 text-emerald-900">
              Tài liệu được gắn với chương này, có thể chọn thêm từng bài học cụ thể khi tải lên.
            </p>

            {isTeacher && (
              <form onSubmit={uploadChapterMaterial} className="mt-4 space-y-3 rounded-lg bg-white p-4">
                <input
                  type="text"
                  value={materialForm.title}
                  onChange={(event) => setMaterialForm((prev) => ({ ...prev, title: event.target.value }))}
                  placeholder="Tên tài liệu"
                  className="w-full rounded-md border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                  required
                />
                <textarea
                  value={materialForm.description}
                  onChange={(event) => setMaterialForm((prev) => ({ ...prev, description: event.target.value }))}
                  placeholder="Mô tả ngắn"
                  rows="3"
                  className="w-full rounded-md border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
                <select
                  value={materialForm.lessonId}
                  onChange={(event) => setMaterialForm((prev) => ({ ...prev, lessonId: event.target.value }))}
                  className="w-full rounded-md border-slate-300 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                >
                  <option value="">Tài liệu chung của chương</option>
                  {lessons.map((lesson) => (
                    <option key={lesson.id} value={lesson.id}>{lesson.title}</option>
                  ))}
                </select>
                <input
                  type="file"
                  accept=".pdf,.ppt,.pptx,.doc,.docx"
                  onChange={(event) => setSelectedMaterialFile(event.target.files?.[0] || null)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                  required
                />
                {selectedMaterialFile && (
                  <p className="text-xs text-slate-500">
                    Đã chọn: {selectedMaterialFile.name} · {formatFileSize(selectedMaterialFile.size)}
                  </p>
                )}
                <button type="submit" disabled={isUploadingMaterial} className="primary-button w-full">
                  {isUploadingMaterial ? 'Đang tải lên...' : 'Tải tài liệu lên chương'}
                </button>
              </form>
            )}

            <div className="mt-4 space-y-3">
              {chapterMaterials.length === 0 ? (
                <p className="rounded-lg bg-white p-3 text-sm text-slate-600">Chưa có tài liệu cho chương này.</p>
              ) : (
                chapterMaterials.map((material) => (
                  <article key={material.id} className="rounded-lg border border-emerald-100 bg-white p-3">
                    <p className="font-bold text-slate-950">{material.title}</p>
                    <p className="mt-1 text-xs font-semibold text-emerald-700">
                      {material.lesson_title || getLessonTitle(material.lesson_id)}
                    </p>
                    {material.description && (
                      <p className="mt-2 text-sm leading-6 text-slate-600">{material.description}</p>
                    )}
                    <p className="mt-2 text-xs text-slate-500">
                      {material.file_name}
                      {material.file_size ? ` · ${formatFileSize(material.file_size)}` : ''}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {material.external_url ? (
                        <>
                          <a
                            href={material.external_url}
                            target="_blank"
                            rel="noreferrer"
                            className="primary-button"
                          >
                            {material.file_type === 'application/pdf' ? 'Xem PDF' : 'Xem slide'}
                          </a>
                          <a
                            href={material.download_url}
                            target="_blank"
                            rel="noreferrer"
                            className="secondary-button"
                          >
                            {material.file_type === 'application/pdf' ? 'Tải PDF' : 'Tải PPTX'}
                          </a>
                        </>
                      ) : (
                        <button type="button" onClick={() => downloadChapterMaterial(material)} className="primary-button">
                          Tải xuống
                        </button>
                      )}
                      {canDeleteMaterial(user, material) && !material.external_url && (
                        <button
                          type="button"
                          onClick={() => removeChapterMaterial(material.id)}
                          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-black text-red-700 transition hover:bg-red-100"
                        >
                          Xóa
                        </button>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        </aside>}
      </div>
    </div>
  )
}
