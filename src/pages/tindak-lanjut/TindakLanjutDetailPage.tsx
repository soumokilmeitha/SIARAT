import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Send } from 'lucide-react'
import { STATUS_TINDAK_LANJUT } from '@/config/constants'
import { useTindakLanjutById, useUpdateTindakLanjut, useTimelineTindakLanjut, useKomentar, useCreateKomentar, useLampiranTindakLanjut } from '@/hooks/queries/useTindakLanjut'
import { usePrioritas, useStatus } from '@/hooks/queries/useMasterData'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { PriorityBadge } from '@/components/shared/PriorityBadge'
import { ProgressBar } from '@/components/shared/ProgressBar'
import { LoadingState } from '@/components/shared/LoadingState'
import { ErrorState } from '@/components/shared/ErrorState'
import { PermissionGate } from '@/components/shared/PermissionGate'
import { UserAvatar } from '@/components/shared/UserAvatar'
import { FileUpload } from '@/components/shared/FileUpload'
import { Input } from '@/components/ui/input'
import { uploadService } from '@/services/upload'
import { formatDate, getDaysRemaining } from '@/lib/utils'
import { ROUTES } from '@/config/routes'
import { useAuthStore } from '@/stores/authStore'
import { SEO } from '@/components/shared/SEO'

export default function TindakLanjutDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const [activeTab, setActiveTab] = useState('info')
  const [komentarText, setKomentarText] = useState('')

  const { data: tl, isLoading, error, refetch } = useTindakLanjutById(id || '')
  const { data: timeline } = useTimelineTindakLanjut(id || '')
  const { data: komentar } = useKomentar(id || '')
  const { data: lampiran } = useLampiranTindakLanjut(id || '')
  const updateTl = useUpdateTindakLanjut()
  const createKomentar = useCreateKomentar()
  const { data: prioritasList } = usePrioritas()
  const { data: statusList } = useStatus()

  const handleProgressUpdate = async (progress: number) => {
    if (!id) return
    try {
      const statusId = progress === 100
        ? statusList?.find((s: any) => s.nama === 'Verifikasi')?.id
        : statusList?.find((s: any) => s.nama === STATUS_TINDAK_LANJUT.BERJALAN)?.id
      await updateTl.mutateAsync({ id, data: { progress, status_id: statusId || tl?.status_id } })
      toast.success('Progress diperbarui')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal update progress')
    }
  }

  const handleStatusChange = async (statusId: string) => {
    if (!id) return
    try {
      await updateTl.mutateAsync({ id, data: { status_id: statusId } })
      toast.success('Status diperbarui')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal update status')
    }
  }

  const handleKomentarSubmit = async () => {
    if (!komentarText.trim() || !id) return
    try {
      await createKomentar.mutateAsync({
        tindak_lanjut_id: id,
        user_id: user?.id || '',
        isi: komentarText,
        mentions: [],
      })
      setKomentarText('')
      toast.success('Komentar ditambahkan')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menambah komentar')
    }
  }

  const handleUpload = async (file: File) => {
    if (!id) return
    await uploadService.uploadTindakLanjutLampiran(file, id)
    refetch()
  }

  if (isLoading) return <LoadingState type="detail" />
  if (error || !tl) return <ErrorState onRetry={refetch} />

  const days = getDaysRemaining(tl.deadline)
  const isPIC = user?.id === tl.pic_id
  const canUpdate = user?.role === 'super_admin' || user?.role === 'admin' || isPIC

  const tabs = [
    { id: 'info', label: 'Informasi' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'komentar', label: 'Komentar' },
    { id: 'lampiran', label: 'Lampiran' },
  ]

  return (
    <div className="space-y-6">
      <SEO title="Detail Tindak Lanjut" />
      <PageHeader
        title={tl.judul}
        description={
          <span>
            Deadline: {formatDate(tl.deadline)} ({days < 0 ? `Terlambat ${Math.abs(days)} hari` : `H-${days}`})
          </span>
        }
        action={
          <Button variant="outline" onClick={() => navigate(ROUTES.TINDAK_LANJUT)}>
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">PIC</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <UserAvatar name={tl.pic?.nama || '-'} />
              <span className="text-sm font-medium">{tl.pic?.nama || '-'}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">Prioritas</CardTitle>
          </CardHeader>
          <CardContent>
            <PriorityBadge priority={tl.prioritas?.nama || '-'} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusBadge label={tl.status?.nama || '-'} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <ProgressBar value={tl.progress} size="lg" />
          {canUpdate && (
            <div className="mt-4 flex gap-2">
              {[0, 25, 50, 75, 100].map((p) => (
                <Button
                  key={p}
                  variant={tl.progress === p ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleProgressUpdate(p)}
                >
                  {p}%
                </Button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {tl.deskripsi && (
        <Card>
          <CardHeader>
            <CardTitle>Deskripsi</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{tl.deskripsi}</p>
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

      {activeTab === 'info' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Detail Tugas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Unit Kerja</p>
                <p className="text-sm font-medium">{tl.unit?.nama || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Tanggal Mulai</p>
                <p className="text-sm font-medium">{tl.tanggal_mulai ? formatDate(tl.tanggal_mulai) : '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Tanggal Selesai</p>
                <p className="text-sm font-medium">{tl.tanggal_selesai ? formatDate(tl.tanggal_selesai) : '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Catatan</p>
                <p className="text-sm">{tl.catatan || '-'}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Approval</CardTitle>
            </CardHeader>
            <CardContent>
              {canUpdate && tl.status?.nama !== STATUS_TINDAK_LANJUT.SELESAI && tl.status?.nama !== STATUS_TINDAK_LANJUT.DIBATALKAN && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Ubah status tindak lanjut:
                  </p>
                  {statusList?.map((s: any) => (
                    <Button
                      key={s.id}
                      variant={tl.status_id === s.id ? 'default' : 'outline'}
                      size="sm"
                      className="mr-2 mb-2"
                      onClick={() => handleStatusChange(s.id)}
                    >
                      {s.nama}
                    </Button>
                  ))}
                </div>
              )}
              {tl.status?.nama === STATUS_TINDAK_LANJUT.SELESAI && (
                <p className="text-sm text-green-600 font-medium">✓ Tugas telah selesai</p>
              )}
              {tl.status?.nama === STATUS_TINDAK_LANJUT.DIBATALKAN && (
                <p className="text-sm text-destructive font-medium">✕ Tugas dibatalkan</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'timeline' && (
        <Card>
          <CardHeader>
            <CardTitle>Aktivitas</CardTitle>
          </CardHeader>
          <CardContent>
            {!timeline || timeline.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">Belum ada aktivitas</p>
            ) : (
              <div className="space-y-4">
                {timeline.map((item: any) => (
                  <div key={item.id} className="flex items-start gap-3">
                    <div className="mt-1.5 flex h-2 w-2 shrink-0 rounded-full bg-primary" />
                    <div>
                      <p className="text-sm">
                        <span className="font-medium">{item.user?.nama}</span> {item.keterangan}
                      </p>
                      <p className="text-xs text-muted-foreground">{formatDate(item.created_at, 'full')}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'komentar' && (
        <Card>
          <CardHeader>
            <CardTitle>Komentar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 mb-4 max-h-96 overflow-auto">
              {!komentar || komentar.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">Belum ada komentar</p>
              ) : (
                komentar.map((k: any) => (
                  <div key={k.id} className="flex gap-3">
                    <UserAvatar name={k.user?.nama || '?'} className="h-8 w-8" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{k.user?.nama}</span>
                        <span className="text-xs text-muted-foreground">{formatDate(k.created_at, 'full')}</span>
                      </div>
                      <p className="text-sm mt-1">{k.isi}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Tulis komentar... (gunakan @ untuk mention)"
                value={komentarText}
                onChange={(e) => setKomentarText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleKomentarSubmit() } }}
              />
              <Button onClick={handleKomentarSubmit} aria-label="Kirim komentar">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'lampiran' && (
        <div className="space-y-4">
          <PermissionGate permission="upload_dokumen">
            <FileUpload onUpload={handleUpload} label="Upload bukti pendukung" />
          </PermissionGate>

          <Card>
            <CardHeader>
              <CardTitle>Dokumen Terupload</CardTitle>
            </CardHeader>
            <CardContent>
              {!lampiran || lampiran.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">Belum ada lampiran</p>
              ) : (
                <div className="grid gap-2">
                  {lampiran.map((l: any) => (
                    <div key={l.id} className="flex items-center justify-between rounded-md border p-3">
                      <div>
                        <p className="text-sm font-medium">{l.nama_file}</p>
                        <p className="text-xs text-muted-foreground">
                          {(l.ukuran_file / 1024).toFixed(1)} KB
                        </p>
                      </div>
                      <a href={l.url} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm">Download</Button>
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
