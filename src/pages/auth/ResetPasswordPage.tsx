import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, Shield } from 'lucide-react'
import { resetPasswordSchema, ResetPasswordForm } from '@/lib/validators'
import { authService } from '@/services/auth'
import { supabase } from '@/config/supabase'
import { ROUTES } from '@/config/routes'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SEO } from '@/components/shared/SEO'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isReady, setIsReady] = useState(false)
  const mountedRef = useRef(true)

  useEffect(() => {
    const initSession = async () => {
      try {
        const hashParams = new URLSearchParams(window.location.hash.substring(1))
        const accessToken = hashParams.get('access_token')
        const refreshToken = hashParams.get('refresh_token')

        if (accessToken) {
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken || '',
          })
        }

        const { data: sessionData } = await supabase.auth.getSession()
        if (!mountedRef.current) return
        if (sessionData?.session) {
          setIsReady(true)
        } else {
          setError('Sesi tidak valid. Silakan minta reset password lagi.')
        }
      } catch {
        if (!mountedRef.current) return
        setError('Gagal memverifikasi sesi. Silakan coba lagi.')
      }
    }
    initSession()
    return () => { mountedRef.current = false }
  }, [])

  const { register, handleSubmit, formState: { errors } } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
  })

  const onSubmit = async (data: ResetPasswordForm) => {
    setError(null)
    setIsLoading(true)
    try {
      await authService.resetPassword(data.password)
      navigate(ROUTES.LOGIN)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal reset password')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-blue-600/5 via-white to-indigo-600/5 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 p-4">
      <SEO title="Reset Password" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-blue-400/10 via-transparent to-transparent dark:from-blue-900/20" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-indigo-400/10 via-transparent to-transparent dark:from-indigo-900/20" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,_var(--border)_1px,_transparent_1px),linear-gradient(to_bottom,_var(--border)_1px,_transparent_1px)] bg-[size:4rem_4rem] opacity-[0.15]" />

      <div className="relative w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/70 shadow-xl shadow-primary/25 ring-1 ring-white/10">
            <Shield className="h-10 w-10 text-white" />
          </div>
          <h1 className="mt-5 text-2xl font-bold tracking-tight bg-gradient-to-r from-primary to-indigo-600 bg-clip-text text-transparent">Reset Password</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Masukkan password baru</p>
        </div>

        <div className="relative rounded-2xl border bg-card/80 p-7 shadow-xl shadow-black/5 backdrop-blur-xl">
          <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          {error && (
            <div className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive border border-destructive/20">{error}</div>
          )}
          {!isReady ? (
            <div className="py-8 text-center text-sm text-muted-foreground">Memverifikasi sesi...</div>
          ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="password">Password Baru</Label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input id="password" type="password" placeholder="Min. 6 karakter" className="pl-9 transition-shadow focus-visible:shadow-[0_0_0_2px_var(--primary)]" {...register('password')} />
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input id="confirmPassword" type="password" placeholder="Ulangi password" className="pl-9 transition-shadow focus-visible:shadow-[0_0_0_2px_var(--primary)]" {...register('confirmPassword')} />
              </div>
              {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>}
            </div>
            <Button type="submit" className="w-full h-11 bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-600/90 shadow-lg shadow-primary/25 transition-all duration-200 hover:shadow-xl hover:shadow-primary/30" disabled={isLoading}>
              {isLoading ? 'Menyimpan...' : 'Simpan Password Baru'}
            </Button>
          </form>
          )}
        </div>
      </div>
    </div>
  )
}
