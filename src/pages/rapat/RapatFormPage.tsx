import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Save, ArrowLeft, Users, X } from 'lucide-react'
import { rapatSchema, RapatForm } from '@/lib/validators'
import { useRapatById, useCreateRapat, useUpdateRapat, usePesertaRapat } from '@/hooks/queries/useRapat'
import { useKategoriRapat } from '@/hooks/queries/useMasterData'
import { useUsers } from '@/hooks/queries/useUser'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingState } from '@/components/shared/LoadingState'
import { generateNomorRapat } from '@/lib/utils'
import { ROUTES } from '@/config/routes'
import { SEO } from '@/components/shared/SEO'

export default function RapatFormPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id

  const { data: rapat, isLoading } = useRapatById(id || '')
  const createRapat = useCreateRapat()
  const updateRapat = useUpdateRapat()
  const { data: kategori } = useKategoriRapat()
  const { data: users } = useUsers({ limit: 100 })
  const { data: pesertaData } = usePesertaRapat(id || '')
  const [selectedPeserta, setSelectedPeserta] = useState<string[]>([])

  const { register, handleSubmit, formState: { errors }, reset } = useForm<RapatForm>({
    resolver: zodResolver(rapatSchema),
    defaultValues: {
      nomor_rapat: generateNomorRapat(),
      jam_mulai: '09:00',
    },
  })

  useEffect(() => {
    if (isEdit && rapat) {
      reset({
        nomor_rapat: rapat.nomor_rapat,
        judul: rapat.judul,
        kategori_id: rapat.kategori_id,
        tanggal: rapat.tanggal,
        jam_mulai: rapat.jam_mulai,
        jam_selesai: rapat.jam_selesai || '',
        tempat: rapat.tempat,
        pimpinan_id: rapat.pimpinan_id,
        moderator_id: rapat.moderator_id,
        notulis_id: rapat.notulis_id,
        ringkasan: rapat.ringkasan || '',
      })
    }
  }, [isEdit, rapat, reset])

  useEffect(() => {
    if (pesertaData) {
      setSelectedPeserta(pesertaData.map((p: any) => p.profile_id))
    }
  }, [pesertaData])

  const onSubmit = async (data: RapatForm) => {
    try {
      const payload = { ...data, peserta: selectedPeserta, jam_selesai: data.jam_selesai || null }
      if (isEdit && id) {
        await updateRapat.mutateAsync({ id, data: payload })
      } else {
        await createRapat.mutateAsync(payload)
      }
      navigate(ROUTES.RAPAT)
      toast.success(isEdit ? 'Rapat berhasil diperbarui' : 'Rapat berhasil dibuat')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan rapat')
    }
  }

  if (isEdit && isLoading) return <LoadingState type="form" />

  return (
    <div className="space-y-6">
      <SEO title="Form Rapat" />
      <PageHeader
        title={isEdit ? 'Edit Rapat' : 'Buat Rapat Baru'}
        description={isEdit ? 'Ubah data rapat' : 'Isi form untuk membuat rapat baru'}
        action={
          <Button variant="outline" onClick={() => navigate(ROUTES.RAPAT)}>
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Button>
        }
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Informasi Rapat</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="nomor_rapat">Nomor Rapat</Label>
                <Input id="nomor_rapat" {...register('nomor_rapat')} />
                {errors.nomor_rapat && <p className="text-xs text-destructive">{errors.nomor_rapat.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="kategori_id">Jenis Rapat</Label>
                <Select
                  id="kategori_id"
                  {...register('kategori_id')}
                  placeholder="Pilih jenis rapat"
                  options={(kategori || []).map((k: any) => ({ value: k.id, label: k.nama }))}
                />
                {errors.kategori_id && <p className="text-xs text-destructive">{errors.kategori_id.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="judul">Judul Rapat</Label>
              <Input id="judul" {...register('judul')} />
              {errors.judul && <p className="text-xs text-destructive">{errors.judul.message}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="tanggal">Tanggal</Label>
                <Input id="tanggal" type="date" {...register('tanggal')} />
                {errors.tanggal && <p className="text-xs text-destructive">{errors.tanggal.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="jam_mulai">Jam Mulai</Label>
                <Input id="jam_mulai" type="time" {...register('jam_mulai')} />
                {errors.jam_mulai && <p className="text-xs text-destructive">{errors.jam_mulai.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="jam_selesai">Jam Selesai (opsional)</Label>
                <Input id="jam_selesai" type="time" {...register('jam_selesai')} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tempat">Tempat</Label>
              <Input id="tempat" {...register('tempat')} />
              {errors.tempat && <p className="text-xs text-destructive">{errors.tempat.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="ringkasan">Ringkasan (opsional)</Label>
              <textarea
                id="ringkasan"
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                {...register('ringkasan')}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pimpinan Rapat</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="pimpinan_id">Pimpinan</Label>
              <Select
                id="pimpinan_id"
                {...register('pimpinan_id')}
                placeholder="Pilih pimpinan"
                options={(users?.data || []).map((u: any) => ({ value: u.id, label: u.nama }))}
              />
              {errors.pimpinan_id && <p className="text-xs text-destructive">{errors.pimpinan_id.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="moderator_id">Moderator</Label>
              <Select
                id="moderator_id"
                {...register('moderator_id')}
                placeholder="Pilih moderator"
                options={(users?.data || []).map((u: any) => ({ value: u.id, label: u.nama }))}
              />
              {errors.moderator_id && <p className="text-xs text-destructive">{errors.moderator_id.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="notulis_id">Notulis</Label>
              <Select
                id="notulis_id"
                {...register('notulis_id')}
                placeholder="Pilih notulis"
                options={(users?.data || []).map((u: any) => ({ value: u.id, label: u.nama }))}
              />
              {errors.notulis_id && <p className="text-xs text-destructive">{errors.notulis_id.message}</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Peserta Rapat
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedPeserta.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-1">
                {selectedPeserta.map((pid) => {
                  const user = (users?.data || []).find((u: any) => u.id === pid)
                  return (
                    <span key={pid} className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-1 text-xs">
                      {user?.nama || pid}
                      <button type="button" onClick={() => setSelectedPeserta((prev) => prev.filter((p) => p !== pid))} aria-label={`Hapus peserta ${user?.nama || pid}`}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )
                })}
              </div>
            )}
            <div className="max-h-48 overflow-y-auto space-y-1">
              {(users?.data || []).map((u: any) => (
                <label key={u.id} className="flex items-center gap-2 rounded px-2 py-1 hover:bg-muted cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={selectedPeserta.includes(u.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedPeserta((prev) => [...prev, u.id])
                      } else {
                        setSelectedPeserta((prev) => prev.filter((p) => p !== u.id))
                      }
                    }}
                    className="h-4 w-4 accent-primary"
                  />
                  <span>{u.nama}</span>
                  <span className="text-xs text-muted-foreground ml-auto">{u.email}</span>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => navigate(ROUTES.RAPAT)}>
            Batal
          </Button>
          <Button type="submit" disabled={createRapat.isPending || updateRapat.isPending}>
            <Save className="h-4 w-4" />
            {isEdit ? 'Simpan Perubahan' : 'Simpan'}
          </Button>
        </div>
      </form>
    </div>
  )
}
