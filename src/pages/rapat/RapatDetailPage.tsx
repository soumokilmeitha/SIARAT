import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Edit,
  Plus,
  Clock,
  MapPin,
  Users,
  FileText,
} from 'lucide-react'
import { useRapatById, useAgenda, useKeputusan, usePesertaRapat, useCreateKeputusan, useDeleteKeputusan } from '@/hooks/queries/useRapat'
import { useCreateTindakLanjut, useTindakLanjutByKeputusan } from '@/hooks/queries/useTindakLanjut'
import { tindakLanjutService } from '@/services/tindak-lanjut'
import { GoogleDokumenCard } from '@/components/rapat/GoogleDokumenCard'
import { useUsers } from '@/hooks/queries/useUser'
import { usePrioritas, useStatus, useUnitKerja } from '@/hooks/queries/useMasterData'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { ProgressBar } from '@/components/shared/ProgressBar'
import { PriorityBadge } from '@/components/shared/PriorityBadge'
import { LoadingState } from '@/components/shared/LoadingState'
import { ErrorState } from '@/components/shared/ErrorState'
import { PermissionGate } from '@/components/shared/PermissionGate'
import { Dialog, DialogHeader, DialogTitle, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { formatDate, formatTime } from '@/lib/utils'
import { ROUTES } from '@/config/routes'
import { STATUS_TINDAK_LANJUT } from '@/config/constants'
import { SEO } from '@/components/shared/SEO'

export default function RapatDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('keputusan')
  const [showKeputusanForm, setShowKeputusanForm] = useState(false)
  const [showTlForm, setShowTlForm] = useState<string | null>(null)
  const [keputusanText, setKeputusanText] = useState('')
  const [tlForm, setTlForm] = useState({
    judul: '',
    pic_id: '',
    unit_kerja_id: '',
    deadline: '',
    prioritas_id: '',
  })

  const { data: rapat, isLoading, error, refetch } = useRapatById(id || '')
  const { data: agenda } = useAgenda(id || '')
  const { data: keputusan } = useKeputusan(id || '')
  const { data: peserta } = usePesertaRapat(id || '')
  const { data: users } = useUsers({ limit: 100 }, !!showTlForm)
  const { data: prioritas } = usePrioritas()
  const { data: statusList } = useStatus()
  const { data: unitKerja } = useUnitKerja()

  const createKeputusan = useCreateKeputusan()
  const deleteKeputusan = useDeleteKeputusan()
  const createTl = useCreateTindakLanjut()

  const [tindakLanjutData, setTindakLanjutData] = useState<Record<string, any[]>>({})
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => { mountedRef.current = false }
  }, [])

  const loadTl = async (keputusanId: string) => {
    try {
      const data = await tindakLanjutService.getByKeputusan(keputusanId)
      if (mountedRef.current) {
        setTindakLanjutData((prev) => ({ ...prev, [keputusanId]: data }))
      }
    } catch {
      // error handled by service
    }
  }

  const handleTambahKeputusan = async () => {
    if (!keputusanText.trim()) return
    try {
      await createKeputusan.mutateAsync({
        rapat_id: id!,
        isi_keputusan: keputusanText,
        nomor_urut: (keputusan?.length || 0) + 1,
      })
      setKeputusanText('')
      setShowKeputusanForm(false)
      toast.success('Keputusan ditambahkan')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menambah keputusan')
    }
  }

  const handleBuatTindakLanjut = async (keputusanId: string) => {
    try {
      await createTl.mutateAsync({
        keputusan_id: keputusanId,
        ...tlForm,
        status_id: statusList?.find((s: any) => s.nama === STATUS_TINDAK_LANJUT.BELUM_MULAI)?.id || '',
        progress: 0,
      })
      setShowTlForm(null)
      setTlForm({ judul: '', pic_id: '', unit_kerja_id: '', deadline: '', prioritas_id: '' })
      loadTl(keputusanId)
      toast.success('Tindak lanjut berhasil dibuat')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal membuat tindak lanjut')
    }
  }

  if (isLoading) return <LoadingState type="detail" />
  if (error || !rapat) return <ErrorState onRetry={refetch} />

  const tabs = [
    { id: 'keputusan', label: 'Keputusan & Tindak Lanjut' },
    { id: 'agenda', label: 'Agenda' },
    { id: 'peserta', label: 'Peserta' },
  ]

  return (
    <div className="space-y-6">
      <SEO title="Detail Rapat" />
      <PageHeader
        title={rapat.judul}
        description={`${rapat.nomor_rapat} • ${formatDate(rapat.tanggal)}`}
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate(ROUTES.RAPAT)}>
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </Button>
            <PermissionGate permission="manage_rapat">
              <Button onClick={() => navigate(ROUTES.RAPAT_EDIT(rapat.id))}>
                <Edit className="h-4 w-4" />
                Edit
              </Button>
            </PermissionGate>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Clock className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Waktu</p>
              <p className="text-sm font-medium">{formatDate(rapat.tanggal)} • {formatTime(rapat.jam_mulai)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <MapPin className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Tempat</p>
              <p className="text-sm font-medium">{rapat.tempat}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-start gap-3">
            <Users className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div className="space-y-2">
              <div>
                <p className="text-xs text-muted-foreground">Pimpinan</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {(rapat.pimpinan_list || []).length > 0 ? (
                    rapat.pimpinan_list!.map((p) => (
                      <Badge key={p.id} variant="secondary">{p.nama}</Badge>
                    ))
                  ) : (
                    <span className="text-sm font-medium text-muted-foreground">-</span>
                  )}
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Anggota Komisi</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {(rapat.anggota_list || []).length > 0 ? (
                    rapat.anggota_list!.map((p) => (
                      <Badge key={p.id} variant="outline">{p.nama}</Badge>
                    ))
                  ) : (
                    <span className="text-sm font-medium text-muted-foreground">-</span>
                  )}
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Daftar OPD</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {(rapat.opd_list || []).length > 0 ? (
                    rapat.opd_list!.map((u) => (
                      <Badge key={u.id} variant="outline">{u.nama}</Badge>
                    ))
                  ) : (
                    <span className="text-sm font-medium text-muted-foreground">-</span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <FileText className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Status</p>
              <StatusBadge label={rapat.status} />
            </div>
          </CardContent>
        </Card>
      </div>

      <GoogleDokumenCard rapatId={rapat.id} driveFolderId={rapat.drive_folder_id} />

      {rapat.ringkasan && (
        <Card>
          <CardHeader>
            <CardTitle>Ringkasan</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{rapat.ringkasan}</p>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <div className="flex border-b">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'keputusan' && (
        <div className="space-y-4">
          <PermissionGate permission="manage_rapat">
            <Button onClick={() => setShowKeputusanForm(true)}>
              <Plus className="h-4 w-4" /> Tambah Keputusan
            </Button>
          </PermissionGate>

          {(!keputusan || keputusan.length === 0) && (
            <Card>
              <CardContent className="p-6 text-center text-sm text-muted-foreground">
                Belum ada keputusan rapat. Tambah keputusan untuk mulai membuat tindak lanjut.
              </CardContent>
            </Card>
          )}

          {keputusan?.map((k: any) => (
            <Card key={k.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">Keputusan #{k.nomor_urut}</CardTitle>
                  <PermissionGate permission="manage_rapat">
                    <Button variant="ghost" size="sm" onClick={() => deleteKeputusan.mutate(k.id, {
                      onSuccess: () => toast.success('Keputusan berhasil dihapus'),
                      onError: (err: any) => toast.error(err?.message || 'Gagal menghapus keputusan'),
                    })}>
                      Hapus
                    </Button>
                  </PermissionGate>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm mb-4">{k.isi_keputusan}</p>

                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium text-muted-foreground">Tindak Lanjut</p>
                  <PermissionGate permission="manage_rapat">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { setShowTlForm(k.id); loadTl(k.id) }}
                    >
                      <Plus className="h-3 w-3" /> Buat TL
                    </Button>
                  </PermissionGate>
                </div>

                {tindakLanjutData[k.id]?.map((tl: any) => (
                  <div
                    key={tl.id}
                    className="flex items-center justify-between rounded-md border p-3 mb-2 hover:bg-muted/50 cursor-pointer"
                    onClick={() => navigate(ROUTES.TINDAK_LANJUT_DETAIL(tl.id))}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{tl.judul}</p>
                      <p className="text-xs text-muted-foreground">
                        PIC: {tl.pic?.nama} • Deadline: {formatDate(tl.deadline)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 ml-2">
                      <PriorityBadge priority={tl.prioritas?.nama || '-'} />
                      <StatusBadge label={tl.status?.nama || '-'} />
                    </div>
                  </div>
                ))}

                {/* TL Form */}
                {showTlForm === k.id && (
                  <Card className="mt-2">
                    <CardContent className="p-4 space-y-3">
                      <Input
                        placeholder="Judul tindak lanjut"
                        value={tlForm.judul}
                        onChange={(e) => setTlForm((p) => ({ ...p, judul: e.target.value }))}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <Select
                          placeholder="Pilih PIC"
                          options={(users?.data || []).map((u: any) => ({ value: u.id, label: u.nama }))}
                          value={tlForm.pic_id}
                          onChange={(e) => setTlForm((p) => ({ ...p, pic_id: e.target.value }))}
                        />
                        <Select
                          placeholder="Pilih Unit"
                          options={(unitKerja || []).map((u: any) => ({ value: u.id, label: u.nama }))}
                          value={tlForm.unit_kerja_id}
                          onChange={(e) => setTlForm((p) => ({ ...p, unit_kerja_id: e.target.value }))}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          type="date"
                          value={tlForm.deadline}
                          onChange={(e) => setTlForm((p) => ({ ...p, deadline: e.target.value }))}
                        />
                        <Select
                          placeholder="Prioritas"
                          options={(prioritas || []).map((p: any) => ({ value: p.id, label: p.nama }))}
                          value={tlForm.prioritas_id}
                          onChange={(e) => setTlForm((p) => ({ ...p, prioritas_id: e.target.value }))}
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => setShowTlForm(null)}>Batal</Button>
                        <Button size="sm" onClick={() => handleBuatTindakLanjut(k.id)}>Simpan</Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          ))}

          {/* Keputusan Form Dialog */}
          {showKeputusanForm && (
            <Dialog open={showKeputusanForm} onOpenChange={setShowKeputusanForm}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Tambah Keputusan</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Isi Keputusan</Label>
                    <textarea
                      className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={keputusanText}
                      onChange={(e) => setKeputusanText(e.target.value)}
                      placeholder="Tulis isi keputusan..."
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowKeputusanForm(false)}>Batal</Button>
                    <Button onClick={handleTambahKeputusan}>Simpan</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      )}

      {activeTab === 'agenda' && (
        <Card>
          <CardHeader>
            <CardTitle>Agenda Rapat</CardTitle>
          </CardHeader>
          <CardContent>
            {(!agenda || agenda.length === 0) ? (
              <p className="text-sm text-muted-foreground text-center py-4">Belum ada agenda</p>
            ) : (
              <div className="space-y-3">
                {agenda.map((a: any) => (
                  <div key={a.id} className="flex items-start gap-3 border-b pb-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium">
                      {a.urutan}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{a.judul}</p>
                      {a.deskripsi && <p className="text-xs text-muted-foreground">{a.deskripsi}</p>}
                      {a.durasi_menit && <p className="text-xs text-muted-foreground mt-1">{a.durasi_menit} menit</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'peserta' && (
        <Card>
          <CardHeader>
            <CardTitle>Peserta Rapat</CardTitle>
          </CardHeader>
          <CardContent>
            {(!peserta || peserta.length === 0) ? (
              <p className="text-sm text-muted-foreground text-center py-4">Belum ada peserta</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {peserta.map((p: any) => {
                  const nama = p.nama || p.profile?.nama || 'Peserta'
                  return (
                    <div key={p.id} className="flex items-center gap-3 rounded-md border p-3">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-xs font-medium text-primary">
                          {nama.charAt(0)}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{nama}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {p.jabatan || p.profile?.jabatan?.nama || <span className="capitalize">{p.status_hadir}</span>}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] capitalize text-muted-foreground">
                        {p.status_hadir}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
