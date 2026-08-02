import { useState } from 'react'
import { toast } from 'sonner'
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LoadingState } from '@/components/shared/LoadingState'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { useUnitKerja, useCreateUnitKerja, useUpdateUnitKerja, useDeleteUnitKerja } from '@/hooks/queries/useMasterData'
import { SEO } from '@/components/shared/SEO'

export default function UnitKerjaPage() {
  const { data, isLoading } = useUnitKerja()
  const createUnit = useCreateUnitKerja()
  const updateUnit = useUpdateUnitKerja()
  const deleteUnit = useDeleteUnitKerja()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({ nama: '', kode: '', deskripsi: '' })
  const [isAdding, setIsAdding] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  if (isLoading) return <LoadingState type="table" />

  const handleSave = async (id?: string) => {
    try {
      if (id) {
        await updateUnit.mutateAsync({ id, data: formData })
      } else {
        await createUnit.mutateAsync(formData)
      }
      setEditingId(null)
      setIsAdding(false)
      setFormData({ nama: '', kode: '', deskripsi: '' })
      toast.success(id ? 'Unit kerja diperbarui' : 'Unit kerja ditambahkan')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan unit kerja')
    }
  }

  return (
    <div className="space-y-6">
      <SEO title="Unit Kerja" />
      <PageHeader
        title="Unit Kerja"
        description="Kelola unit kerja"
        action={
          <Button onClick={() => { setIsAdding(true); setFormData({ nama: '', kode: '', deskripsi: '' }) }}>
            <Plus className="h-4 w-4" /> Tambah
          </Button>
        }
      />

      <Card>
        <CardContent className="p-0">
          <table className="w-full">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="text-left p-4 text-sm font-medium">Nama</th>
                <th className="text-left p-4 text-sm font-medium">Kode</th>
                <th className="text-left p-4 text-sm font-medium">Deskripsi</th>
                <th className="text-right p-4 text-sm font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {isAdding && (
                <tr className="border-b">
                  <td className="p-4">
                    <Input value={formData.nama} onChange={(e) => setFormData((p) => ({ ...p, nama: e.target.value }))} placeholder="Nama unit" />
                  </td>
                  <td className="p-4">
                    <Input value={formData.kode} onChange={(e) => setFormData((p) => ({ ...p, kode: e.target.value }))} placeholder="Kode" />
                  </td>
                  <td className="p-4">
                    <Input value={formData.deskripsi} onChange={(e) => setFormData((p) => ({ ...p, deskripsi: e.target.value }))} placeholder="Deskripsi" />
                  </td>
                  <td className="p-4 text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleSave()} aria-label="Simpan unit kerja baru">
                      <Save className="h-4 w-4 text-green-500" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setIsAdding(false)} aria-label="Batal tambah unit kerja">
                      <X className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              )}
              {!data?.length && !isAdding ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-sm text-muted-foreground">Belum ada data unit kerja</td>
                </tr>
              ) : (data || []).map((item: any) => (
                <tr key={item.id} className="border-b hover:bg-muted/50">
                  <td className="p-4">
                    {editingId === item.id ? (
                      <Input value={formData.nama} onChange={(e) => setFormData((p) => ({ ...p, nama: e.target.value }))} />
                    ) : (
                      <span className="text-sm font-medium">{item.nama}</span>
                    )}
                  </td>
                  <td className="p-4">
                    {editingId === item.id ? (
                      <Input value={formData.kode} onChange={(e) => setFormData((p) => ({ ...p, kode: e.target.value }))} />
                    ) : (
                      <span className="text-sm">{item.kode}</span>
                    )}
                  </td>
                  <td className="p-4">
                    {editingId === item.id ? (
                      <Input value={formData.deskripsi} onChange={(e) => setFormData((p) => ({ ...p, deskripsi: e.target.value }))} />
                    ) : (
                      <span className="text-sm text-muted-foreground">{item.deskripsi || '-'}</span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    {editingId === item.id ? (
                      <>
                        <Button variant="ghost" size="icon" onClick={() => handleSave(item.id)} aria-label="Simpan">
                          <Save className="h-4 w-4 text-green-500" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setEditingId(null)} aria-label="Batal">
                          <X className="h-4 w-4" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button variant="ghost" size="icon" onClick={() => { setEditingId(item.id); setFormData({ nama: item.nama, kode: item.kode, deskripsi: item.deskripsi || '' }) }} aria-label="Edit">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteId(item.id)} aria-label="Hapus">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Hapus Unit Kerja"
        description="Apakah Anda yakin ingin menghapus unit kerja ini?"
        onConfirm={() => { if (deleteId) { deleteUnit.mutate(deleteId, { onSuccess: () => toast.success('Unit kerja berhasil dihapus'), onError: (err: any) => toast.error(err?.message || 'Gagal menghapus unit kerja') }); setDeleteId(null) } }}
      />
    </div>
  )
}
