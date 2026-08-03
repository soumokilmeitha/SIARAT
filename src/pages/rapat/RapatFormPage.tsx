import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Save, ArrowLeft, Users } from 'lucide-react'
import { rapatSchema, RapatForm } from '@/lib/validators'
import { useRapatById, useCreateRapat, useUpdateRapat, usePesertaRapat } from '@/hooks/queries/useRapat'
import { useKategoriRapat, useUnitKerja } from '@/hooks/queries/useMasterData'
import { useUsers } from '@/hooks/queries/useUser'
import { PesertaRapatInput, PesertaItem } from '@/components/rapat/PesertaRapatInput'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { MultiSelect } from '@/components/ui/multi-select'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/shared/PageHeader'
import { LoadingState } from '@/components/shared/LoadingState'
import { generateNomorRapat } from '@/lib/utils'
import { ensureRapatFolder } from '@/lib/google'
import { ROUTES } from '@/config/routes'
import { SEO } from '@/components/shared/SEO'

const PIMPINAN_ORDER = [
  'Harry Putra Far Far, S.H',
  'Gunawan Mochtar, S.E., M.Si',
  "Ma'ad Patty, S.H., M.H",
]

const ANGGOTA_KOMISI_ORDER = [
  'Morits Librecht Tamaela, S.E',
  'Lucky Leonard Upulatu Nikyjuluw, S.Pi., M.Si',
  'Swenly Hursepunny, A.Md',
  'Aditya Sahuburua, S.H., M.H',
  'Femri Tuwanakotta, S.Kom., M.H',
  'Valentino Jones Amahorseja, S.E., M.M',
  'Andi Rahman',
  'Hadi Mairuhu',
  'Nathan Palonda, S.H., M.H',
]

const OPD_ORDER = [
  'Asisten III',
  'Dinas Pekerjaan Umum dan Penataan Ruang',
  'Dinas Perumahan Rakyat dan Kawasan Permukiman',
  'Dinas Perikanan',
  'Dinas Perhubungan',
  'Dinas Lingkungan Hidup dan Persampahan',
  'Dinas Pertanian dan Ketahanan Pangan',
  'Bagian Komunikasi Pimpinan dan Protokol',
  'Bagian Tata Usaha Pimpinan',
  'Bagian Pengadaan Barang dan Jasa',
  'Satuan Polisi Pamong Praja',
  'Dinas Pemadam Kebakaran dan Penyelamatan',
  'Bagian Administrasi Pembangunan',
]

export default function RapatFormPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id

  const { data: rapat, isLoading } = useRapatById(id || '')
  const createRapat = useCreateRapat()
  const updateRapat = useUpdateRapat()
  const { data: kategori } = useKategoriRapat()
  const { data: opdList } = useUnitKerja()
  const { data: users } = useUsers({ limit: 100 })
  const { data: pesertaData } = usePesertaRapat(id || '')
  const [pesertaList, setPesertaList] = useState<PesertaItem[]>([])

  const { register, handleSubmit, watch, setValue, formState: { errors }, reset } = useForm<RapatForm>({
    resolver: zodResolver(rapatSchema),
    defaultValues: {
      nomor_rapat: generateNomorRapat(),
      jam_mulai: '09:00',
      pimpinan_ids: [],
      anggota_ids: [],
      opd_ids: [],
    },
  })

  const pimpinanOptions = (users?.data || [])
    .filter((u: any) => u.role === 'pimpinan')
    .sort((a: any, b: any) => PIMPINAN_ORDER.indexOf(a.nama) - PIMPINAN_ORDER.indexOf(b.nama))
    .map((u: any) => ({ value: u.id, label: u.nama }))
  const anggotaOptions = (users?.data || [])
    .filter((u: any) => u.jabatan?.nama === 'Anggota Komisi')
    .sort((a: any, b: any) => ANGGOTA_KOMISI_ORDER.indexOf(a.nama) - ANGGOTA_KOMISI_ORDER.indexOf(b.nama))
    .map((u: any) => ({ value: u.id, label: u.nama }))
  const opdOptions = (opdList || [])
    .sort((a: any, b: any) => OPD_ORDER.indexOf(a.nama) - OPD_ORDER.indexOf(b.nama))
    .map((u: any) => ({ value: u.id, label: u.nama }))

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
        pimpinan_ids: (rapat.pimpinan_list || []).map((p: any) => p.id),
        anggota_ids: (rapat.anggota_list || []).map((p: any) => p.id),
        opd_ids: (rapat.opd_list || []).map((u: any) => u.id),
        ringkasan: rapat.ringkasan || '',
      })
    }
  }, [isEdit, rapat, reset])

  useEffect(() => {
    if (pesertaData) {
      setPesertaList(
        pesertaData.map((p: any) => ({
          profile_id: p.profile_id || null,
          nama: p.nama || p.profile?.nama || '',
          jabatan: p.jabatan || p.profile?.jabatan?.nama || null,
        }))
      )
    }
  }, [pesertaData])

  const onSubmit = async (data: RapatForm) => {
    try {
      const payload = { ...data, peserta: pesertaList, jam_selesai: data.jam_selesai || null }
      if (isEdit && id) {
        await updateRapat.mutateAsync({ id, data: payload })
      } else {
        const created = await createRapat.mutateAsync(payload)
        ensureRapatFolder(created.id).catch(() => {
          // Folder Google Drive dibuat asinkron; kegagalan tidak menghalangi rapat tersimpan.
        })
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
              <Label htmlFor="pimpinan_ids">Pimpinan</Label>
              <MultiSelect
                id="pimpinan_ids"
                options={pimpinanOptions}
                value={watch('pimpinan_ids') || []}
                onChange={(v) => setValue('pimpinan_ids', v, { shouldValidate: true })}
                placeholder="Pilih pimpinan"
                error={errors.pimpinan_ids?.message}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="anggota_ids">Anggota Komisi</Label>
              <MultiSelect
                id="anggota_ids"
                options={anggotaOptions}
                value={watch('anggota_ids') || []}
                onChange={(v) => setValue('anggota_ids', v, { shouldValidate: true })}
                placeholder="Pilih anggota komisi"
                error={errors.anggota_ids?.message}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="opd_ids">Daftar OPD</Label>
              <MultiSelect
                id="opd_ids"
                options={opdOptions}
                value={watch('opd_ids') || []}
                onChange={(v) => setValue('opd_ids', v, { shouldValidate: true })}
                placeholder="Pilih OPD"
                error={errors.opd_ids?.message}
              />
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
            <PesertaRapatInput
              value={pesertaList}
              onChange={setPesertaList}
              users={users?.data || []}
            />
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
