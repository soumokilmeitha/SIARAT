import { useNavigate } from 'react-router-dom'
import { User, Lock, Monitor, Moon, Sun, Shield } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { useThemeStore } from '@/stores/themeStore'
import { useAuthStore } from '@/stores/authStore'
import { ROUTES } from '@/config/routes'
import { getRoleLabel } from '@/lib/utils'
import { SEO } from '@/components/shared/SEO'

export default function PengaturanPage() {
  const navigate = useNavigate()
  const { isDark, toggle } = useThemeStore()
  const user = useAuthStore((state) => state.user)

  return (
    <div className="space-y-6">
      <SEO title="Pengaturan" />
      <PageHeader title="Pengaturan" description="Konfigurasi akun dan sistem" />

      {user && (
        <Card>
          <CardHeader>
            <CardTitle>Informasi Akun</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-lg font-medium">{user.nama}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
                <p className="text-xs text-muted-foreground">{getRoleLabel(user.role)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(ROUTES.PROFILE)}>
          <CardContent className="p-6 flex items-center gap-4">
            <User className="h-8 w-8 text-primary" />
            <div>
              <p className="font-medium">Profile</p>
              <p className="text-xs text-muted-foreground">Kelola data diri</p>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(ROUTES.CHANGE_PASSWORD)}>
          <CardContent className="p-6 flex items-center gap-4">
            <Lock className="h-8 w-8 text-primary" />
            <div>
              <p className="font-medium">Ubah Password</p>
              <p className="text-xs text-muted-foreground">Perbarui password</p>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={toggle}>
          <CardContent className="p-6 flex items-center gap-4">
            {isDark ? <Sun className="h-8 w-8 text-yellow-500" /> : <Moon className="h-8 w-8 text-primary" />}
            <div>
              <p className="font-medium">Tampilan</p>
              <p className="text-xs text-muted-foreground">
                Mode {isDark ? 'Terang' : 'Gelap'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tentang Aplikasi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p><strong>SIARAT</strong> - Sistem Informasi Administrasi Rapat Komisi III DPRD Kota Ambon</p>
          <p>Versi 1.0.0</p>
          <p>Dibangun dengan React + Vite + TypeScript + Supabase</p>
        </CardContent>
      </Card>
    </div>
  )
}
