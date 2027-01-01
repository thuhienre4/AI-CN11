import { Component, Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { SHOW_CAREERS, SHOW_MATERIALS, SHOW_THCS, SHOW_WORKSHOP } from './data/features'
import { SHOWN_LABS, VR_LABS } from './data/vrLabs'
import { useAuthStore } from './store'

// Pages
import { hasModel } from './data/modelLessons'

const reloadFresh = () => {
  // A new address skips any cached copy of the page that still names files of the old deployment
  const url = new URL(window.location.href)
  url.searchParams.set('v', Date.now())
  window.location.replace(url)
}

const lazyPage = (loader) =>
  lazy(() =>
    loader().then((page) => {
      sessionStorage.removeItem('chunk-reload-attempted')
      return page
    }).catch((error) => {
      const message = String(error?.message || error || '')
      const isChunkError =
        message.includes('Failed to fetch dynamically imported module') ||
        message.includes('Loading chunk') ||
        message.includes('Importing a module script failed')

      if (isChunkError && sessionStorage.getItem('chunk-reload-attempted') !== 'true') {
        sessionStorage.setItem('chunk-reload-attempted', 'true')
        reloadFresh()
        return new Promise(() => {})
      }

      throw error
    })
  )

const Login = lazyPage(() => import('./pages/Login'))
const Register = lazyPage(() => import('./pages/Register'))
const ForgotPassword = lazyPage(() => import('./pages/ForgotPassword'))
const Dashboard = lazyPage(() => import('./pages/Dashboard'))
const CourseDetail = lazyPage(() => import('./pages/CourseDetail'))
const LessonDetail = lazyPage(() => import('./pages/LessonDetail'))
const ChatBot = lazyPage(() => import('./pages/ChatBot'))
const AIWorkspace = lazyPage(() => import('./pages/AIWorkspace'))
const AISafety = lazyPage(() => import('./pages/AISafety'))
const AdminDashboard = lazyPage(() => import('./pages/AdminDashboard'))
const ElectricLab = lazyPage(() => import('./pages/ElectricLab'))
const ProjectionBoxLab = lazyPage(() => import('./pages/ProjectionBoxLab'))
const CutLab = lazyPage(() => import('./pages/CutLab'))
const FilterLab = lazyPage(() => import('./pages/FilterLab'))
const SmartHomeLab = lazyPage(() => import('./pages/SmartHomeLab'))
const LessonObservation = lazyPage(() => import('./pages/LessonObservation'))
const BlockLab = lazyPage(() => import('./pages/BlockLab'))
const PerspectiveLab = lazyPage(() => import('./pages/PerspectiveLab'))
const ThreadLab = lazyPage(() => import('./pages/ThreadLab'))
const PlanLab = lazyPage(() => import('./pages/PlanLab'))
const EngineLab = lazyPage(() => import('./pages/EngineLab'))
const TurningLab = lazyPage(() => import('./pages/TurningLab'))
const MealLab = lazyPage(() => import('./pages/MealLab'))
const HomeEnergyLab = lazyPage(() => import('./pages/HomeEnergyLab'))
const CareLab = lazyPage(() => import('./pages/CareLab'))
const DriveLab = lazyPage(() => import('./pages/DriveLab'))
const WateringLab = lazyPage(() => import('./pages/WateringLab'))
const BookLab = lazyPage(() => import('./pages/BookLab'))
const MeterLab = lazyPage(() => import('./pages/MeterLab'))
const GearboxLab = lazyPage(() => import('./pages/GearboxLab'))
const MaterialLab = lazyPage(() => import('./pages/MaterialLab'))
const VrLabs = lazyPage(() => import('./pages/VrLabs'))
const AccountVerification = lazyPage(() => import('./pages/AccountVerification'))
const Quiz = lazyPage(() => import('./pages/Quiz'))
const PersonalProgress = lazyPage(() => import('./pages/PersonalProgress'))
const ChapterTests = lazyPage(() => import('./pages/ChapterTests'))
const ChapterGame = lazyPage(() => import('./pages/ChapterGame'))
const Classroom = lazyPage(() => import('./pages/Classroom'))
const GameRoomStudio = lazyPage(() => import('./pages/GameRoomStudio'))
const MaterialsLibrary = SHOW_MATERIALS ? lazyPage(() => import('./pages/MaterialsLibrary')) : null
const AccountSettings = lazyPage(() => import('./pages/AccountSettings'))
const GameRoomJoin = lazyPage(() => import('./pages/GameRoomJoin'))
const PracticeBank = lazyPage(() => import('./pages/PracticeBank'))
const ProjectionPractice = lazyPage(() => import('./pages/ProjectionPractice'))
const DrawingPractice = lazyPage(() => import('./pages/DrawingPractice'))
const AvatarStudio = lazyPage(() => import('./pages/AvatarStudio'))
const MechanicalWorkshop = lazyPage(() => import('./pages/MechanicalWorkshop'))
const GameDemo = lazyPage(() => import('./pages/GameDemo'))
const ThreeDSimulation = lazyPage(() => import('./pages/ThreeDSimulation'))
const LessonTest = lazyPage(() => import('./pages/LessonTest'))
const ThptExam = lazyPage(() => import('./pages/ThptExam'))
const ThcsHome = lazyPage(() => import('./pages/ThcsHome'))
const ThcsExam = lazyPage(() => import('./pages/ThcsExam'))
const ChapterExam = lazyPage(() => import('./pages/ChapterExam'))
const UserGuide = lazyPage(() => import('./pages/UserGuide'))
const DailyChallenge = lazyPage(() => import('./pages/DailyChallenge'))
const CareerExperience = lazyPage(() => import('./pages/CareerExperience'))
const CareerSimulation = lazyPage(() => import('./pages/CareerSimulation'))
const NotFound = lazyPage(() => import('./pages/NotFound'))
const Landing = lazyPage(() => import('./pages/Landing'))
const Privacy = lazyPage(() => import('./pages/Privacy'))
const Terms = lazyPage(() => import('./pages/Terms'))
const Credits = lazyPage(() => import('./pages/Credits'))
const Judges = lazyPage(() => import('./pages/Judges'))

// Components
import AccountStatusNotice from './components/AccountStatusNotice'
import DemoNotice from './components/DemoNotice'
import SiteFooter from './components/SiteFooter'
import { JourneyRewards } from './components/JourneyPanel'
import Navigation from './components/Navigation'
import SEO from './components/SEO'
import { Skeleton } from './components/ui'
import { syncPendingLearningEvents } from './utils/learningEvents'
import { useSpace } from './utils/space'

// Protected Route Component
const getDefaultRoute = (user) => (user?.role === 'teacher' ? '/classroom' : '/')

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const location = useLocation()
  // The sign-in page returns here afterwards instead of always to the home page
  const from = `${location.pathname}${location.search}${location.hash}`
  return isAuthenticated ? children : <Navigate to="/login" replace state={{ from }} />
}

// Visitors see what EngineLab is and can try it; signed-in people get the home page of their platform
// While grades 6 to 9 are hidden, an old link to one of their lessons, chapters or labs leads home
function HiddenGrades({ children }) {
  const { pathname, search } = useLocation()
  if (SHOW_THCS) return children
  const inLabs = pathname.startsWith('/vr-lab/')
  const id = Number(/^\/(?:lessons|courses)\/(\d+)/.exec(pathname)?.[1]) || Number(inLabs && new URLSearchParams(search).get('bai'))
  const hidden = /^\/(de-)?thcs/.test(pathname) || (id >= 601 && id <= 999) || (id >= 60101 && id <= 99999)
    || (VR_LABS.some((lab) => lab.to === pathname) && !SHOWN_LABS.some((lab) => lab.to === pathname))
  return hidden ? <Navigate to="/" replace /> : children
}

function HomeRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const space = useSpace(useAuthStore((state) => state.user))
  if (!isAuthenticated) return <Landing />
  return space === 'thcs' ? <Navigate to="/thcs" replace /> : <Dashboard />
}

// Old links to a lesson without a device model go to the lesson itself
function ModelPage() {
  const { lessonId } = useParams()
  return hasModel(lessonId) ? <ThreeDSimulation /> : <Navigate to={`/lessons/${lessonId}`} replace />
}

const LessonRedirect = () => <Navigate to={`/lessons/${useParams().lessonId}`} replace />

const PublicOnlyRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const user = useAuthStore((state) => state.user)
  return isAuthenticated ? <Navigate to={getDefaultRoute(user)} replace /> : children
}

const PageFallback = () => (
  <div className="page-container" role="status" aria-label="Đang tải nội dung">
    <div className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]"><Skeleton className="h-64 w-full rounded-3xl" /><Skeleton className="h-64 w-full rounded-3xl" /></div>
    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-36 w-full rounded-2xl" />)}</div>
    <span className="sr-only">Đang tải không gian học tập...</span>
  </div>
)
class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Không tải được trang.',
    }
  }

  componentDidCatch(error, errorInfo) {
    console.error('App render error', error, errorInfo)
  }

  retry = () => {
    sessionStorage.removeItem('chunk-reload-attempted')
    reloadFresh()
  }

  goHome = () => {
    sessionStorage.removeItem('chunk-reload-attempted')
    window.location.href = import.meta.env.BASE_URL
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="page-container">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-6 text-center shadow-lg">
          <p className="text-sm font-black uppercase tracking-wide text-red-600">Trang đang gặp lỗi dữ liệu</p>
          <h1 className="mt-3 text-2xl font-black text-slate-950">Thử tải lại trang</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Có thể trình duyệt đang giữ phiên bản triển khai cũ. Bấm tải lại để lấy phiên bản mới nhất.
          </p>
          <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">{this.state.message}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={this.retry} className="primary-button">
              Tải lại
            </button>
            <button type="button" onClick={this.goHome} className="secondary-button">
              Về trang chính
            </button>
          </div>
        </div>
      </div>
    )
  }
}

function App() {
  const userId = useAuthStore((state) => state.user?.id)
  const isStudent = useAuthStore((state) => state.user?.role === 'student')

  useEffect(() => {
    if (!userId) return undefined
    const syncEvents = () => void syncPendingLearningEvents(userId)
    syncEvents()
    window.addEventListener('online', syncEvents)
    return () => window.removeEventListener('online', syncEvents)
  }, [userId])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!userId || !token || token.startsWith('local-token-')) return undefined

    let socket
    let retryTimer
    let heartbeat
    let disposed = false
    let retryDelay = 1000

    const connect = () => {
      const apiBase = import.meta.env.VITE_API_URL || window.location.origin
      const socketUrl = new URL('/api/ws/learning', apiBase)
      socketUrl.protocol = socketUrl.protocol === 'https:' ? 'wss:' : 'ws:'
      socket = new WebSocket(socketUrl)
      socket.onopen = () => {
        // The token goes in the first message, not the URL, so it never lands in server or proxy logs
        socket.send(JSON.stringify({ type: 'auth', token }))
        retryDelay = 1000
        heartbeat = window.setInterval(() => {
          if (socket?.readyState === WebSocket.OPEN) socket.send('ping')
        }, 25000)
      }
      socket.onmessage = (event) => {
        try {
          const detail = JSON.parse(event.data)
          if (detail.type === 'learning_update') {
            window.dispatchEvent(new CustomEvent('enginelab:learning-update', { detail }))
          }
        } catch {
          // Ignore malformed realtime payloads and keep the channel alive.
        }
      }
      socket.onclose = () => {
        window.clearInterval(heartbeat)
        if (!disposed) {
          retryTimer = window.setTimeout(connect, retryDelay)
          retryDelay = Math.min(retryDelay * 2, 30000)
        }
      }
    }

    connect()
    return () => {
      disposed = true
      window.clearTimeout(retryTimer)
      window.clearInterval(heartbeat)
      socket?.close()
    }
  }, [userId])

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <SEO />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3200,
          style: {
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            boxShadow: '0 10px 30px rgba(15, 36, 56, 0.12)',
            color: '#0f2438',
            fontWeight: 600,
          },
        }}
      />
      <div className="min-h-screen bg-transparent">
        <Navigation />
        {userId && isStudent && <JourneyRewards userId={userId} />}
        <DemoNotice />
        <AccountStatusNotice />
        <AppErrorBoundary>
          <Suspense fallback={<PageFallback />}>
          <HiddenGrades>
          <Routes>
            <Route path="/ai-workspace" element={<ProtectedRoute><AIWorkspace /></ProtectedRoute>} />
            <Route path="/ai-safety" element={<ProtectedRoute><AISafety /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/du-gio" element={<ProtectedRoute><LessonObservation /></ProtectedRoute>} />
            <Route path="/vr-lab" element={<ProtectedRoute><VrLabs /></ProtectedRoute>} />
            <Route path="/vr-lab/vat-lieu" element={<ProtectedRoute><MaterialLab /></ProtectedRoute>} />
            <Route path="/vr-lab/tien-truc" element={<ProtectedRoute><TurningLab /></ProtectedRoute>} />
            <Route path="/vr-lab/dong-co" element={<ProtectedRoute><EngineLab /></ProtectedRoute>} />
            <Route path="/vr-lab/bua-an" element={<ProtectedRoute><MealLab /></ProtectedRoute>} />
            <Route path="/vr-lab/tien-dien" element={<ProtectedRoute><HomeEnergyLab /></ProtectedRoute>} />
            <Route path="/vr-lab/vuon-rau" element={<ProtectedRoute><CareLab key="garden" kind="garden" /></ProtectedRoute>} />
            <Route path="/vr-lab/um-ga" element={<ProtectedRoute><CareLab key="chicks" kind="chicks" /></ProtectedRoute>} />
            <Route path="/vr-lab/ao-ca" element={<ProtectedRoute><CareLab key="pond" kind="pond" /></ProtectedRoute>} />
            <Route path="/vr-lab/truyen-dong" element={<ProtectedRoute><DriveLab /></ProtectedRoute>} />
            <Route path="/vr-lab/tuoi-cay" element={<ProtectedRoute><WateringLab /></ProtectedRoute>} />
            <Route path="/vr-lab/do-dien" element={<ProtectedRoute><MeterLab /></ProtectedRoute>} />
            <Route path="/vr-lab/xay-nha" element={<ProtectedRoute><BookLab key="xay-nha" lab="xay-nha" /></ProtectedRoute>} />
            <Route path="/vr-lab/sa-lat" element={<ProtectedRoute><BookLab key="sa-lat" lab="sa-lat" /></ProtectedRoute>} />
            <Route path="/vr-lab/giat-la" element={<ProtectedRoute><BookLab key="giat-la" lab="giat-la" /></ProtectedRoute>} />
            <Route path="/vr-lab/noi-com-bep" element={<ProtectedRoute><BookLab key="noi-com-bep" lab="noi-com-bep" /></ProtectedRoute>} />
            <Route path="/vr-lab/giam-canh" element={<ProtectedRoute><BookLab key="giam-canh" lab="giam-canh" /></ProtectedRoute>} />
            <Route path="/vr-lab/trong-rung" element={<ProtectedRoute><BookLab key="trong-rung" lab="trong-rung" /></ProtectedRoute>} />
            <Route path="/vr-lab/chuan-bi-ao" element={<ProtectedRoute><BookLab key="chuan-bi-ao" lab="chuan-bi-ao" /></ProtectedRoute>} />
            <Route path="/vr-lab/be-ca" element={<ProtectedRoute><BookLab key="be-ca" lab="be-ca" /></ProtectedRoute>} />
            <Route path="/vr-lab/doc-ban-ve" element={<ProtectedRoute><BookLab key="doc-ban-ve" lab="doc-ban-ve" /></ProtectedRoute>} />
            <Route path="/vr-lab/moc-khoa" element={<ProtectedRoute><BookLab key="moc-khoa" lab="moc-khoa" /></ProtectedRoute>} />
            <Route path="/vr-lab/so-cuu" element={<ProtectedRoute><BookLab key="so-cuu" lab="so-cuu" /></ProtectedRoute>} />
            <Route path="/vr-lab/mach-dien" element={<ProtectedRoute><BookLab key="mach-dien" lab="mach-dien" /></ProtectedRoute>} />
            <Route path="/vr-lab/chon-aptomat" element={<ProtectedRoute><BookLab key="chon-aptomat" lab="chon-aptomat" /></ProtectedRoute>} />
            <Route path="/vr-lab/du-toan" element={<ProtectedRoute><BookLab key="du-toan" lab="du-toan" /></ProtectedRoute>} />
            <Route path="/vr-lab/mach-hai-den" element={<ProtectedRoute><BookLab key="mach-hai-den" lab="mach-hai-den" /></ProtectedRoute>} />
            <Route path="/vr-lab/hop-so" element={<ProtectedRoute><GearboxLab /></ProtectedRoute>} />
            <Route path="/vr-lab/cat-vat-the" element={<ProtectedRoute><CutLab /></ProtectedRoute>} />
            <Route path="/vr-lab/xep-khoi" element={<ProtectedRoute><BlockLab /></ProtectedRoute>} />
            <Route path="/vr-lab/phoi-canh" element={<ProtectedRoute><PerspectiveLab /></ProtectedRoute>} />
            <Route path="/vr-lab/ve-ren" element={<ProtectedRoute><ThreadLab /></ProtectedRoute>} />
            <Route path="/vr-lab/mat-bang" element={<ProtectedRoute><PlanLab /></ProtectedRoute>} />
            <Route path="/vr-lab/loc-nuoc" element={<ProtectedRoute><FilterLab /></ProtectedRoute>} />
            <Route path="/vr-lab/gia-sach" element={<Navigate to="/vr-lab/loc-nuoc" replace />} />
            <Route path="/vr-lab/nha-thong-minh" element={<ProtectedRoute><SmartHomeLab /></ProtectedRoute>} />
            <Route path="/vr-lab/hop-chieu" element={<ProtectedRoute><ProjectionBoxLab /></ProtectedRoute>} />
            <Route path="/vr-lab/den-cau-thang" element={<ProtectedRoute><ElectricLab /></ProtectedRoute>} />
            {/* Public Routes */}
            <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
            <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
            <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute>} />
            <Route path="/thcs" element={<ThcsHome />} />
            <Route path="/de-thcs" element={<ProtectedRoute><ThcsExam /></ProtectedRoute>} />
            <Route path="/guide" element={<UserGuide />} />
            <Route path="/chinh-sach-bao-mat" element={<Privacy />} />
            <Route path="/dieu-khoan" element={<Terms />} />
            <Route path="/ghi-cong" element={<Credits />} />
            <Route path="/judges" element={<Judges />} />
            <Route path="/challenge" element={<ProtectedRoute><DailyChallenge /></ProtectedRoute>} />
            <Route path="/career" element={<ProtectedRoute>{SHOW_CAREERS ? <CareerExperience /> : <Navigate to="/" replace />}</ProtectedRoute>} />
            <Route path="/career/:jobId/3d" element={<ProtectedRoute>{SHOW_CAREERS ? <CareerSimulation /> : <Navigate to="/" replace />}</ProtectedRoute>} />
            <Route path="/lessons/:lessonId/career" element={<ProtectedRoute>{SHOW_CAREERS ? <CareerExperience /> : <LessonRedirect />}</ProtectedRoute>} />

          {/* Protected Routes */}
          <Route path="/" element={<HomeRoute />} />
          <Route
            path="/courses/:courseId"
            element={
              <ProtectedRoute>
                <CourseDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/progress"
            element={
              <ProtectedRoute>
                <PersonalProgress />
              </ProtectedRoute>
            }
          />
          <Route path="/avatar" element={<ProtectedRoute><AvatarStudio /></ProtectedRoute>} />
          <Route path="/account" element={<ProtectedRoute><AccountSettings /></ProtectedRoute>} />
          <Route
            path="/materials"
            element={
              <ProtectedRoute>
                {SHOW_MATERIALS ? <MaterialsLibrary /> : <Navigate to="/" replace />}
              </ProtectedRoute>
            }
          />
          <Route
            path="/accounts"
            element={
              <ProtectedRoute>
                <AccountVerification />
              </ProtectedRoute>
            }
          />
          <Route
            path="/classroom"
            element={
              <ProtectedRoute>
                <Classroom />
              </ProtectedRoute>
            }
          />
          <Route
            path="/games"
            element={
              <ProtectedRoute>
                <Navigate to="/practice-bank" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/contests"
            element={
              <ProtectedRoute>
                <Navigate to="/practice-bank" replace />
              </ProtectedRoute>
            }
          />
          <Route path="/lesson-test" element={<ProtectedRoute><LessonTest /></ProtectedRoute>} />
          <Route
            path="/thpt-exam"
            element={
              <ProtectedRoute>
                <ThptExam />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chapter-exam"
            element={
              <ProtectedRoute>
                <ChapterExam />
              </ProtectedRoute>
            }
          />
          <Route
            path="/practice-bank"
            element={
              <ProtectedRoute>
                <PracticeBank />
              </ProtectedRoute>
            }
          />
          <Route
            path="/game-demo"
            element={
              <ProtectedRoute>
                <GameDemo />
              </ProtectedRoute>
            }
          />
          <Route path="/drawing-practice" element={<ProtectedRoute><DrawingPractice /></ProtectedRoute>} />
          <Route
            path="/projection-practice"
            element={
              <ProtectedRoute>
                <ProjectionPractice />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mechanical-workshop"
            element={
              <ProtectedRoute>
                {SHOW_WORKSHOP ? <MechanicalWorkshop /> : <Navigate to="/" replace />}
              </ProtectedRoute>
            }
          />
          <Route
            path="/game-rooms"
            element={
              <ProtectedRoute>
                <GameRoomStudio />
              </ProtectedRoute>
            }
          />
          <Route
            path="/game-rooms/join"
            element={
              <ProtectedRoute>
                <GameRoomJoin />
              </ProtectedRoute>
            }
          />
          {/* The system-diagram tool was replaced by quiz rooms; old links land there */}
          <Route path="/design-lab" element={<Navigate to="/game-rooms" replace />} />
          <Route
            path="/courses/:courseId/game"
            element={
              <ProtectedRoute>
                <ChapterGame />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses/:courseId/chapter-tests"
            element={
              <ProtectedRoute>
                <ChapterTests />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lessons/:lessonId"
            element={
              <ProtectedRoute>
                <LessonDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lessons/:lessonId/chat"
            element={
              <ProtectedRoute>
                <ChatBot />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lessons/:lessonId/quiz"
            element={
              <ProtectedRoute>
                <Quiz />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lessons/:lessonId/3d"
            element={
              <ProtectedRoute>
                <ModelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lessons/:lessonId/simulation"
            element={
              <ProtectedRoute>
                <ThreeDSimulation />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lessons/:lessonId/game"
            element={
              <ProtectedRoute>
                <Navigate to="/practice-bank" replace />
              </ProtectedRoute>
            }
          />
          <Route path="/lessons/:lessonId/design" element={<Navigate to="/game-rooms" replace />} />
          {/* The circuit experiment page was removed; old links open the lesson */}
          <Route path="/lessons/:lessonId/circuit-lab" element={<LessonRedirect />} />

          {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </HiddenGrades>
          </Suspense>
        </AppErrorBoundary>
        <SiteFooter />
      </div>
    </BrowserRouter>
  )
}

export default App
