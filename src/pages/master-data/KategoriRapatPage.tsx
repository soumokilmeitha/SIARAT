import { useState } from 'react'
import { toast } from 'sonner'
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LoadingState } from '@/components/shared/LoadingState'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { useKategoriRapat, useCreateKategoriRapat, useUpdateKategoriRapat, useDeleteKategoriRapat } from '@/hooks/queries/useMasterData'
import { SEO } from '@/components/shared/SEO'

export default function KategoriRapatPage() {
  const { data, isLoading } = useKategoriRapat()
  const createItem = useCreateKategoriRapat()
  const updateItem = useUpdateKategoriRapat()
  const deleteItem = useDeleteKategoriRapat()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({ nama: '', warna: '#3B82F6', deskripsi: '' })
  const [isAdding, setIsAdding] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  if (isLoading) return <LoadingState type="table" />

  const handleSave = async (id?: string) => {
    try {
      if (id) {
        await updateItem.mutateAsync({ id, data: formData })
      } else {
        await createItem.mutateAsync(formData)
      }
      setEditingId(null)
      setIsAdding(false)
      setFormData({ nama: '', warna: '#3B82F6', deskripsi: '' })
      toast.success(id ? 'Jenis Rapat diperbarui' : 'Jenis Rapat ditambahkan')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan jenis rapat')
    }
  }

  return (
    <div className="space-y-6">
      <SEO title="Jenis Rapat" />
      <PageHeader
        title="Jenis Rapat"
        description="Kelola jenis rapat"
        action={
          <Button onClick={() => { setIsAdding(true); setFormData({ nama: '', warna: '#3B82F6', deskripsi: '' }) }}>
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
                <th className="text-left p-4 text-sm font-medium">Warna</th>
                <th className="text-left p-4 text-sm font-medium">Deskripsi</th>
                <th className="text-right p-4 text-sm font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {isAdding && (
                <tr className="border-b">
                  <td className="p-4"><Input value={formData.nama} onChange={(e) => setFormData((p) => ({ ...p, nama: e.target.value }))} placeholder="Nama jenis rapat" /></td>
                  <td className="p-4"><Input type="color" value={formData.warna} onChange={(e) => setFormData((p) => ({ ...p, warna: e.target.value }))} className="w-16 h-8 p-1" /></td>
                  <td className="p-4"><Input value={formData.deskripsi} onChange={(e) => setFormData((p) => ({ ...p, deskripsi: e.target.value }))} placeholder="Deskripsi" /></td>
                  <td className="p-4 text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleSave()} aria-label="Simpan jenis rapat baru"><Save className="h-4 w-4 text-green-500" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => setIsAdding(false)} aria-label="Batal tambah jenis rapat"><X className="h-4 w-4" /></Button>
                  </td>
                </tr>
              )}
              {!data?.length && !isAdding ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-sm text-muted-foreground">Belum ada data jenis rapat</td>
                </tr>
              ) : (data || []).map((item: any) => (
                <tr key={item.id} className="border-b hover:bg-muted/50">
                  <td className="p-4">
                    {editingId === item.id ? (
                      <Input value={formData.nama} onChange={(e) => setFormData((p) => ({ ...p, nama: e.target.value }))} />
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.warna }} />
                        <span className="text-sm font-medium">{item.nama}</span>
                      </div>
                    )}
                  </td>
                  <td className="p-4">
                    {editingId === item.id ? (
                      <Input type="color" value={formData.warna} onChange={(e) => setFormData((p) => ({ ...p, warna: e.target.value }))} className="w-16 h-8 p-1" />
                    ) : (
                      <span className="text-sm">{item.warna}</span>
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
                        <Button variant="ghost" size="icon" onClick={() => handleSave(item.id)} aria-label="Simpan"><Save className="h-4 w-4 text-green-500" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => setEditingId(null)} aria-label="Batal"><X className="h-4 w-4" /></Button>
                      </>
                    ) : (
                      <>
                        <Button variant="ghost" size="icon" onClick={() => { setEditingId(item.id); setFormData({ nama: item.nama, warna: item.warna, deskripsi: item.deskripsi || '' }) }} aria-label="Edit"><Edit2 className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteId(item.id)} aria-label="Hapus"><Trash2 className="h-4 w-4 text-destructive" /></Button>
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
        title="Hapus Jenis Rapat"
        description="Apakah Anda yakin ingin menghapus jenis rapat ini?"
        onConfirm={() => { if (deleteId) { deleteItem.mutate(deleteId, { onSuccess: () => toast.success('Jenis Rapat berhasil dihapus'), onError: (err: any) => toast.error(err?.message || 'Gagal menghapus jenis rapat') }); setDeleteId(null) } }}
      />
    </div>
  )
}
