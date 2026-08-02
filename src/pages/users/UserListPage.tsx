import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, ToggleLeft, ToggleRight, Shield } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { SearchInput } from '@/components/shared/SearchInput'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { LoadingState } from '@/components/shared/LoadingState'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { useUsers, useToggleUserActive } from '@/hooks/queries/useUser'
import { getRoleLabel } from '@/lib/utils'
import { ROUTES } from '@/config/routes'
import { SEO } from '@/components/shared/SEO'

export default function UserListPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const { data, isLoading } = useUsers({ search })
  const toggleActive = useToggleUserActive()

  const handleSearch = useCallback((value: string) => setSearch(value), [])

  if (isLoading) return <LoadingState type="table" />

  const getRoleBadgeVariant = (role: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      super_admin: 'default',
      admin: 'default',
      pimpinan: 'secondary',
      pic: 'outline',
      viewer: 'outline',
    }
    return variants[role] || 'outline'
  }

  return (
    <div className="space-y-4">
      <SEO title="Pengguna" />
      <PageHeader
        title="User"
        description="Kelola pengguna sistem"
        action={
          <Button onClick={() => navigate(ROUTES.USER_BARU)}>
            <Plus className="h-4 w-4" /> Tambah User
          </Button>
        }
      />

      <SearchInput placeholder="Cari user..." onSearch={handleSearch} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(data?.data || []).map((user: any) => (
          <Card key={user.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <UserAvatar name={user.nama} avatarUrl={user.avatar_url} />
                  <div>
                    <p className="text-sm font-medium">{user.nama}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => toggleActive.mutate(
                    { id: user.id, isActive: !user.is_active },
                    { onError: (err: any) => toast.error(err?.message || 'Gagal mengubah status user') }
                  )}
                  aria-label={user.is_active ? 'Nonaktifkan user' : 'Aktifkan user'}
                >
                  {user.is_active ? (
                    <ToggleRight className="h-5 w-5 text-green-500" />
                  ) : (
                    <ToggleLeft className="h-5 w-5 text-muted-foreground" />
                  )}
                </Button>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Badge variant={getRoleBadgeVariant(user.role)}>{getRoleLabel(user.role)}</Badge>
                <span className="text-xs text-muted-foreground">{user.unit_kerja?.nama || '-'}</span>
              </div>
              <div className="mt-3 flex gap-2">
                <Button variant="outline" size="sm" className="w-full" onClick={() => navigate(ROUTES.USER_EDIT(user.id))}>
                  Edit
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {(!data?.data || data.data.length === 0) && (
        <div className="text-center py-12 text-muted-foreground">
          <Shield className="mx-auto h-12 w-12 mb-4" />
          <p>Tidak ada user ditemukan</p>
        </div>
      )}
    </div>
  )
}
