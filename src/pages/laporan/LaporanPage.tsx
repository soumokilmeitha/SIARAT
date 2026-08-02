import { useState, useEffect } from 'react'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { toast } from 'sonner'
import { FileText, Download, FileSpreadsheet } from 'lucide-react'
import { useUnitKerja } from '@/hooks/queries/useMasterData'
import { useUsers } from '@/hooks/queries/useUser'
import { useStatus } from '@/hooks/queries/useMasterData'
import { tindakLanjutService } from '@/services/tindak-lanjut'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { SEO } from '@/components/shared/SEO'

export default function LaporanPage() {
  const [filterType, setFilterType] = useState('bulanan')
  const [bulan, setBulan] = useState(new Date().getMonth() + 1)
  const [tahun, setTahun] = useState(new Date().getFullYear())
  const [unitId, setUnitId] = useState('')
  const [picId, setPicId] = useState('')
  const [statusId, setStatusId] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { data: unitKerja } = useUnitKerja()
  const { data: users } = useUsers({ limit: 100 })
  const { data: statusList } = useStatus()
  const [previewData, setPreviewData] = useState<any[] | null>(null)
  const [previewLoading, setPreviewLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    const loadPreview = async () => {
      setPreviewLoading(true)
      try {
        const data = await fetchFiltered()
        if (cancelled) return
        setPreviewData(data.slice(0, 5))
      } catch (err) {
        if (cancelled) return
        toast.error(err instanceof Error ? err.message : 'Gagal memuat preview')
      } finally {
        if (!cancelled) setPreviewLoading(false)
      }
    }
    loadPreview()
    return () => { cancelled = true }
  }, [filterType, bulan, tahun, unitId, picId, statusId])

  const fetchFiltered = async () => {
    return tindakLanjutService.getFilteredLaporan({ filterType, bulan, tahun, unitId, picId, statusId })
  }

  const handleExportCSV = async () => {
    setIsLoading(true)
    try {
      const filtered = await fetchFiltered()
      const rows = filtered.map((t: any) => [t.judul, t.pic?.nama || '-', t.status?.nama || '-', `${t.progress}%`, t.deadline])
      const csv = [
        ['Judul', 'PIC', 'Status', 'Progress', 'Deadline'].join(','),
        ...rows.map((r: string[]) => r.map((c) => `"${c}"`).join(',')),
      ].join('\n')

      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `laporan-tindak-lanjut-${tahun}-${bulan}.csv`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Laporan CSV berhasil di-download')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal export CSV')
    } finally {
      setIsLoading(false)
    }
  }

  const handleExportExcel = async () => {
    setIsLoading(true)
    try {
      const filtered = await fetchFiltered()
      const data = filtered.map((t: any) => ({
        Judul: t.judul,
        PIC: t.pic?.nama || '-',
        Status: t.status?.nama || '-',
        Progress: `${t.progress}%`,
        Deadline: t.deadline,
      }))

      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.json_to_sheet(data)
      XLSX.utils.book_append_sheet(wb, ws, 'Tindak Lanjut')
      XLSX.writeFile(wb, `laporan-tindak-lanjut-${tahun}-${bulan}.xlsx`)
      toast.success('Laporan Excel berhasil di-download')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal export Excel')
    } finally {
      setIsLoading(false)
    }
  }

  const handleExportPDF = async () => {
    setIsLoading(true)
    try {
      const filtered = await fetchFiltered()
      const rows = filtered.map((t: any) => [t.judul, t.pic?.nama || '-', t.status?.nama || '-', `${t.progress}%`, t.deadline])

      const doc = new jsPDF()
      doc.setFontSize(14)
      doc.text('Laporan Tindak Lanjut', 14, 20)
      doc.setFontSize(10)
      doc.text(`Periode: ${filterType === 'tahunan' ? tahun : `${bulan}/${tahun}`}`, 14, 28)

      autoTable(doc, {
        head: [['Judul', 'PIC', 'Status', 'Progress', 'Deadline']],
        body: rows,
        startY: 34,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [59, 130, 246] },
      })

      doc.save(`laporan-tindak-lanjut-${tahun}-${bulan}.pdf`)
      toast.success('Laporan PDF berhasil di-download')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal export PDF')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <SEO title="Laporan" />
      <PageHeader title="Laporan" description="Export laporan tindak lanjut" />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Filter Laporan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Jenis Laporan</Label>
              <Select
                value={filterType}
                onChange={(e: any) => setFilterType(e.target.value)}
                options={[
                  { value: 'bulanan', label: 'Bulanan' },
                  { value: 'tahunan', label: 'Tahunan' },
                  { value: 'per_unit', label: 'Per Unit Kerja' },
                  { value: 'per_pic', label: 'Per PIC' },
                  { value: 'per_status', label: 'Per Status' },
                ]}
              />
            </div>

            {(filterType === 'bulanan' || filterType === 'tahunan') && (
              <div className="grid grid-cols-2 gap-2">
                {filterType === 'bulanan' && (
                  <div className="space-y-2">
                    <Label>Bulan</Label>
                    <Select
                      value={String(bulan)}
                      onChange={(e: any) => setBulan(parseInt(e.target.value))}
                      options={Array.from({ length: 12 }, (_, i) => ({
                        value: String(i + 1),
                        label: new Date(2024, i).toLocaleDateString('id-ID', { month: 'long' }),
                      }))}
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Label>Tahun</Label>
                  <Input type="number" value={tahun} onChange={(e) => setTahun(parseInt(e.target.value))} />
                </div>
              </div>
            )}

            {filterType === 'per_unit' && (
              <div className="space-y-2">
                <Label>Unit Kerja</Label>
                <Select
                  value={unitId}
                  onChange={(e: any) => setUnitId(e.target.value)}
                  placeholder="Pilih unit"
                  options={(unitKerja || []).map((u: any) => ({ value: u.id, label: u.nama }))}
                />
              </div>
            )}

            {filterType === 'per_pic' && (
              <div className="space-y-2">
                <Label>PIC</Label>
                <Select
                  value={picId}
                  onChange={(e: any) => setPicId(e.target.value)}
                  placeholder="Pilih PIC"
                  options={(users?.data || []).map((u: any) => ({ value: u.id, label: u.nama }))}
                />
              </div>
            )}

            {filterType === 'per_status' && (
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={statusId}
                  onChange={(e: any) => setStatusId(e.target.value)}
                  placeholder="Pilih status"
                  options={(statusList || []).map((s: any) => ({ value: s.id, label: s.nama }))}
                />
              </div>
            )}

            <div className="pt-4 space-y-2">
              <Button className="w-full" onClick={handleExportPDF} disabled={isLoading}>
                <FileText className="h-4 w-4" />
                Export PDF
              </Button>
              <Button className="w-full" variant="outline" onClick={handleExportExcel} disabled={isLoading}>
                <FileSpreadsheet className="h-4 w-4" />
                Export Excel
              </Button>
              <Button className="w-full" variant="ghost" onClick={handleExportCSV} disabled={isLoading}>
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Preview Laporan</CardTitle>
          </CardHeader>
          <CardContent>
            {previewLoading ? (
              <div className="py-12 text-center text-sm text-muted-foreground">Memuat data...</div>
            ) : previewData && previewData.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                      <th className="pb-2 pr-4">Judul</th>
                      <th className="pb-2 pr-4">PIC</th>
                      <th className="pb-2 pr-4">Status</th>
                      <th className="pb-2 pr-4">Progress</th>
                      <th className="pb-2">Deadline</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((t: any, i: number) => (
                      <tr key={t.id || i} className="border-b last:border-b-0">
                        <td className="py-2 pr-4 font-medium truncate max-w-[200px]">{t.judul}</td>
                        <td className="py-2 pr-4">{t.pic?.nama || '-'}</td>
                        <td className="py-2 pr-4">{t.status?.nama || '-'}</td>
                        <td className="py-2 pr-4">{t.progress}%</td>
                        <td className="py-2">{t.deadline}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {previewData.length >= 5 && (
                  <p className="mt-2 text-xs text-muted-foreground text-center">
                    Menampilkan 5 dari {previewData.length}+ data. Gunakan export untuk data lengkap.
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-lg border bg-muted/30 p-8 text-center">
                <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground">
                  Pilih filter untuk melihat preview
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}