import { Link } from 'react-router-dom'
import { Shield, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/config/routes'
import { SEO } from '@/components/shared/SEO'

export default function NotFoundPage() {
  return (
    <>
      <SEO title="Halaman Tidak Ditemukan" />
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <Shield className="h-16 w-16 text-muted-foreground mb-4" />
      <h1 className="text-4xl font-bold">404</h1>
      <p className="mt-2 text-lg text-muted-foreground">Halaman tidak ditemukan</p>
      <Link to={ROUTES.DASHBOARD}>
        <Button className="mt-6">
          <Home className="h-4 w-4 mr-2" />
          Kembali ke Dashboard
        </Button>
      </Link>
    </div>
    </>
  )
}
