import { lazy, Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { ROUTES } from '@/config/routes'
import { LoadingState } from '@/components/shared/LoadingState'
import { PageTransition } from '@/components/shared/PageTransition'

const LoginPage = lazy(() => import('@/pages/auth/LoginPage'))
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'))
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'))
const DashboardPimpinanPage = lazy(() => import('@/pages/dashboard/DashboardPimpinanPage'))
const RapatListPage = lazy(() => import('@/pages/rapat/RapatListPage'))
const RapatFormPage = lazy(() => import('@/pages/rapat/RapatFormPage'))
const RapatDetailPage = lazy(() => import('@/pages/rapat/RapatDetailPage'))
const TindakLanjutListPage = lazy(() => import('@/pages/tindak-lanjut/TindakLanjutListPage'))
const TindakLanjutDetailPage = lazy(() => import('@/pages/tindak-lanjut/TindakLanjutDetailPage'))
const TimelinePage = lazy(() => import('@/pages/timeline/TimelinePage'))
const KalenderPage = lazy(() => import('@/pages/kalender/KalenderPage'))
const DokumenPage = lazy(() => import('@/pages/dokumen/DokumenPage'))
const LaporanPage = lazy(() => import('@/pages/laporan/LaporanPage'))
const UnitKerjaPage = lazy(() => import('@/pages/master-data/UnitKerjaPage'))
const JabatanPage = lazy(() => import('@/pages/master-data/JabatanPage'))
const KategoriRapatPage = lazy(() => import('@/pages/master-data/KategoriRapatPage'))
const PrioritasStatusPage = lazy(() => import('@/pages/master-data/PrioritasStatusPage'))
const UserListPage = lazy(() => import('@/pages/users/UserListPage'))
const UserFormPage = lazy(() => import('@/pages/users/UserFormPage'))
const ProfilePage = lazy(() => import('@/pages/pengaturan/ProfilePage'))
const ChangePasswordPage = lazy(() => import('@/pages/pengaturan/ChangePasswordPage'))
const PengaturanPage = lazy(() => import('@/pages/pengaturan/PengaturanPage'))
const NotFoundPage = lazy(() => import('@/pages/errors/NotFoundPage'))
const ForbiddenPage = lazy(() => import('@/pages/errors/ForbiddenPage'))
const AgendaPage = lazy(() => import('@/pages/agenda/AgendaPage'))
const NotulenPage = lazy(() => import('@/pages/notulen/NotulenPage'))

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center p-8">
          <LoadingState type="card" count={3} />
        </div>
      }
    >
      <PageTransition>
        {children}
      </PageTransition>
    </Suspense>
  )
}

export const router = createBrowserRouter([
  {
    path: ROUTES.LOGIN,
    element: <SuspenseWrapper><LoginPage /></SuspenseWrapper>,
  },
  {
    path: ROUTES.FORGOT_PASSWORD,
    element: <SuspenseWrapper><ForgotPasswordPage /></SuspenseWrapper>,
  },
  {
    path: ROUTES.RESET_PASSWORD,
    element: <SuspenseWrapper><ResetPasswordPage /></SuspenseWrapper>,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: (
          <ProtectedRoute roles={['super_admin', 'admin', 'pimpinan', 'pic', 'viewer']}>
            <SuspenseWrapper><DashboardPage /></SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: 'dashboard-pimpinan',
        element: (
          <ProtectedRoute roles={['pimpinan']}>
            <SuspenseWrapper><DashboardPimpinanPage /></SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: 'rapat',
        children: [
          { index: true, element: <SuspenseWrapper><RapatListPage /></SuspenseWrapper> },
          { path: 'baru', element: <SuspenseWrapper><RapatFormPage /></SuspenseWrapper> },
          { path: ':id', element: <SuspenseWrapper><RapatDetailPage /></SuspenseWrapper> },
          { path: ':id/edit', element: <SuspenseWrapper><RapatFormPage /></SuspenseWrapper> },
        ],
      },
      {
        path: 'agenda',
        element: <SuspenseWrapper><AgendaPage /></SuspenseWrapper>,
      },
      {
        path: 'notulen',
        element: <SuspenseWrapper><NotulenPage /></SuspenseWrapper>,
      },
      {
        path: 'tindak-lanjut',
        children: [
          { index: true, element: <SuspenseWrapper><TindakLanjutListPage /></SuspenseWrapper> },
          { path: ':id', element: <SuspenseWrapper><TindakLanjutDetailPage /></SuspenseWrapper> },
        ],
      },
      {
        path: 'timeline',
        element: <SuspenseWrapper><TimelinePage /></SuspenseWrapper>,
      },
      {
        path: 'kalender',
        element: <SuspenseWrapper><KalenderPage /></SuspenseWrapper>,
      },
      {
        path: 'dokumen',
        element: <SuspenseWrapper><DokumenPage /></SuspenseWrapper>,
      },
      {
        path: 'laporan',
        element: <SuspenseWrapper><LaporanPage /></SuspenseWrapper>,
      },
      {
        path: 'master-data',
        children: [
          { path: 'unit-kerja', element: <SuspenseWrapper><UnitKerjaPage /></SuspenseWrapper> },
          { path: 'jabatan', element: <SuspenseWrapper><JabatanPage /></SuspenseWrapper> },
          { path: 'kategori-rapat', element: <SuspenseWrapper><KategoriRapatPage /></SuspenseWrapper> },
          { path: 'prioritas-status', element: <SuspenseWrapper><PrioritasStatusPage /></SuspenseWrapper> },
        ],
      },
      {
        path: 'users',
        children: [
          { index: true, element: <SuspenseWrapper><UserListPage /></SuspenseWrapper> },
          { path: 'baru', element: <SuspenseWrapper><UserFormPage /></SuspenseWrapper> },
          { path: ':id/edit', element: <SuspenseWrapper><UserFormPage /></SuspenseWrapper> },
        ],
      },
      {
        path: 'pengaturan',
        children: [
          { path: 'profile', element: <SuspenseWrapper><ProfilePage /></SuspenseWrapper> },
          { path: 'change-password', element: <SuspenseWrapper><ChangePasswordPage /></SuspenseWrapper> },
          { index: true, element: <SuspenseWrapper><PengaturanPage /></SuspenseWrapper> },
        ],
      },
    ],
  },
  {
    path: '/forbidden',
    element: <SuspenseWrapper><ForbiddenPage /></SuspenseWrapper>,
  },
  {
    path: '*',
    element: <SuspenseWrapper><NotFoundPage /></SuspenseWrapper>,
  },
])
