import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Save, ArrowLeft } from 'lucide-react'
import { userSchema, UserForm } from '@/lib/validators'
import { useUserById, useCreateUser, useUpdateUser } from '@/hooks/queries/useUser'
import { useUnitKerja, useJabatan } from '@/hooks/queries/useMasterData'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { LoadingState } from '@/components/shared/LoadingState'
import { ROUTES } from '@/config/routes'
import { SEO } from '@/components/shared/SEO'

export default function UserFormPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id

  const { data: user, isLoading } = useUserById(id || '')
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const { data: unitKerja } = useUnitKerja()
  const { data: jabatan } = useJabatan()

  const { register, handleSubmit, formState: { errors }, reset } = useForm<UserForm>({
    resolver: zodResolver(userSchema),
    defaultValues: { role: 'pic' },
  })

  useEffect(() => {
    if (isEdit && user) {
      reset({
        email: user.email,
        nama: user.nama,
        nip: user.nip || '',
        role: user.role,
        unit_kerja_id: user.unit_kerja_id || '',
        jabatan_id: user.jabatan_id || '',
      })
    }
  }, [isEdit, user, reset])

  const onSubmit = async (data: UserForm) => {
    try {
      if (isEdit && id) {
        await updateUser.mutateAsync({ id, data })
      } else {
        await createUser.mutateAsync(data as UserForm & { password: string })
      }
      navigate(ROUTES.USER)
      toast.success(isEdit ? 'User berhasil diperbarui' : 'User berhasil dibuat')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan user')
    }
  }

  if (isEdit && isLoading) return <LoadingState type="form" />

  return (
    <div className="space-y-6">
      <SEO title="Form Pengguna" />
      <PageHeader
        title={isEdit ? 'Edit User' : 'Tambah User'}
        action={
          <Button variant="outline" onClick={() => navigate(ROUTES.USER)}>
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Button>
        }
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>Informasi User</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...register('email')} disabled={isEdit} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              {!isEdit && (
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" {...register('password')} />
                  {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="nama">Nama Lengkap</Label>
              <Input id="nama" {...register('nama')} />
              {errors.nama && <p className="text-xs text-destructive">{errors.nama.message}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select
                  id="role"
                  {...register('role')}
                  options={[
                    { value: 'super_admin', label: 'Super Admin' },
                    { value: 'admin', label: 'Administrator' },
                    { value: 'pimpinan', label: 'Pimpinan' },
                    { value: 'pic', label: 'PIC' },
                    { value: 'viewer', label: 'Viewer' },
                  ]}
                />
                {errors.role && <p className="text-xs text-destructive">{errors.role.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit_kerja_id">Unit Kerja</Label>
                <Select
                  id="unit_kerja_id"
                  {...register('unit_kerja_id')}
                  placeholder="Pilih unit"
                  options={(unitKerja || []).map((u: any) => ({ value: u.id, label: u.nama }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="jabatan_id">Jabatan</Label>
                <Select
                  id="jabatan_id"
                  {...register('jabatan_id')}
                  placeholder="Pilih jabatan"
                  options={(jabatan || []).map((j: any) => ({ value: j.id, label: j.nama }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nip">NIP (opsional)</Label>
              <Input id="nip" {...register('nip')} />
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => navigate(ROUTES.USER)}>Batal</Button>
          <Button type="submit" disabled={createUser.isPending || updateUser.isPending}>
            <Save className="h-4 w-4" /> {isEdit ? 'Simpan Perubahan' : 'Simpan'}
          </Button>
        </div>
      </form>
    </div>
  )
}
