import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Save, ArrowLeft, Camera } from 'lucide-react'
import { profileSchema, ProfileForm } from '@/lib/validators'
import { authService } from '@/services/auth'
import { uploadService } from '@/services/upload'
import { useAuthStore } from '@/stores/authStore'
import { useUnitKerja, useJabatan } from '@/hooks/queries/useMasterData'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { AvatarCropDialog } from '@/components/shared/AvatarCropDialog'
import { ROUTES } from '@/config/routes'
import { useNavigate } from 'react-router-dom'
import { SEO } from '@/components/shared/SEO'

export default function ProfilePage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [cropDialogOpen, setCropDialogOpen] = useState(false)
  const [cropImageUrl, setCropImageUrl] = useState('')

  const { data: unitKerja } = useUnitKerja()
  const { data: jabatan } = useJabatan()

  const { register, handleSubmit, formState: { errors } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      nama: user?.nama || '',
      nip: user?.nip || '',
      unit_kerja_id: user?.unit_kerja_id || '',
      jabatan_id: user?.jabatan_id || '',
    },
  })

  const onSubmit = async (data: ProfileForm) => {
    if (!user) return
    setIsLoading(true)
    setSuccess(false)
    try {
      await authService.updateProfile(user.id, {
        nama: data.nama,
        nip: data.nip || null,
        unit_kerja_id: data.unit_kerja_id || null,
        jabatan_id: data.jabatan_id || null,
      })
      setUser({ ...user, ...data })
      setSuccess(true)
      toast.success('Profile berhasil diperbarui')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal update profile')
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setCropImageUrl(url)
    setCropDialogOpen(true)
    e.target.value = ''
  }

  const handleCropComplete = async (croppedBlob: Blob) => {
    if (!user) return
    setCropDialogOpen(false)
    URL.revokeObjectURL(cropImageUrl)

    const file = new File([croppedBlob], 'avatar.jpg', { type: 'image/jpeg' })
    try {
      const url = await uploadService.uploadAvatar(file, user.id)
      setUser({ ...user, avatar_url: url })
      toast.success('Foto profile berhasil diupload')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal upload foto profile')
    }
  }

  const handleCropClose = () => {
    setCropDialogOpen(false)
    URL.revokeObjectURL(cropImageUrl)
  }

  if (!user) return null

  return (
    <div className="space-y-6">
      <SEO title="Profil" />
      <PageHeader
        title="Profile"
        description="Kelola data profil Anda"
        action={
          <Button variant="outline" onClick={() => navigate(ROUTES.PENGATURAN)}>
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Foto Profile</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-6">
          <div className="relative group">
            <UserAvatar name={user.nama} avatarUrl={user.avatar_url} size="lg" className="ring-2 ring-border" />
            <label
              htmlFor="avatar"
              className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100"
            >
              <Camera className="h-6 w-6 text-white" />
            </label>
            <input id="avatar" type="file" className="hidden" accept="image/*" onChange={handleFileSelect} />
          </div>
          <div>
            <Label htmlFor="avatar" className="cursor-pointer text-sm font-medium text-primary hover:underline">
              Ganti Foto
            </Label>
            <p className="text-xs text-muted-foreground mt-1">JPG, PNG. Maks 2MB. Foto akan di-crop otomatis.</p>
          </div>
        </CardContent>
      </Card>

      <AvatarCropDialog
        open={cropDialogOpen}
        imageUrl={cropImageUrl}
        onCropComplete={handleCropComplete}
        onClose={handleCropClose}
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>Data Diri</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={user.email} disabled />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Input value={user.role} disabled />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nama">Nama Lengkap</Label>
              <Input id="nama" {...register('nama')} />
              {errors.nama && <p className="text-xs text-destructive">{errors.nama.message}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="nip">NIP</Label>
                <Input id="nip" {...register('nip')} />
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
          </CardContent>
        </Card>

        {success && (
          <div className="mt-4 rounded-lg bg-green-50 dark:bg-green-900/20 p-3 text-sm text-green-600 dark:text-green-400">
            Profile berhasil diperbarui
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <Button type="submit" disabled={isLoading}>
            <Save className="h-4 w-4" />
            {isLoading ? 'Menyimpan...' : 'Simpan Profile'}
          </Button>
        </div>
      </form>
    </div>
  )
}
