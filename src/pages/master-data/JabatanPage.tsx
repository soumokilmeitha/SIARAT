import { useState } from 'react'
import { toast } from 'sonner'
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LoadingState } from '@/components/shared/LoadingState'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { useJabatan, useCreateJabatan, useUpdateJabatan, useDeleteJabatan } from '@/hooks/queries/useMasterData'
import { SEO } from '@/components/shared/SEO'

export default function JabatanPage() {
  const { data, isLoading } = useJabatan()
  const createItem = useCreateJabatan()
  const updateItem = useUpdateJabatan()
  const deleteItem = useDeleteJabatan()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({ nama: '', deskripsi: '' })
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
      setFormData({ nama: '', deskripsi: '' })
      toast.success(id ? 'Jabatan diperbarui' : 'Jabatan ditambahkan')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan jabatan')
    }
  }

  return (
    <div className="space-y-6">
      <SEO title="Jabatan" />
      <PageHeader
        title="Jabatan"
        description="Kelola jabatan"
        action={
          <Button onClick={() => { setIsAdding(true); setFormData({ nama: '', deskripsi: '' }) }}>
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
                <th className="text-left p-4 text-sm font-medium">Deskripsi</th>
                <th className="text-right p-4 text-sm font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {isAdding && (
                <tr className="border-b">
                  <td className="p-4"><Input value={formData.nama} onChange={(e) => setFormData((p) => ({ ...p, nama: e.target.value }))} placeholder="Nama jabatan" /></td>
                  <td className="p-4"><Input value={formData.deskripsi} onChange={(e) => setFormData((p) => ({ ...p, deskripsi: e.target.value }))} placeholder="Deskripsi" /></td>
                  <td className="p-4 text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleSave()} aria-label="Simpan jabatan baru"><Save className="h-4 w-4 text-green-500" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => setIsAdding(false)} aria-label="Batal tambah jabatan"><X className="h-4 w-4" /></Button>
                  </td>
                </tr>
              )}
              {!data?.length && !isAdding ? (
                <tr>
                  <td colSpan={3} className="p-8 text-center text-sm text-muted-foreground">Belum ada data jabatan</td>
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
                        <Button variant="ghost" size="icon" onClick={() => { setEditingId(item.id); setFormData({ nama: item.nama, deskripsi: item.deskripsi || '' }) }} aria-label="Edit"><Edit2 className="h-4 w-4" /></Button>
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
        title="Hapus Jabatan"
        description="Apakah Anda yakin ingin menghapus jabatan ini?"
        onConfirm={() => { if (deleteId) { deleteItem.mutate(deleteId, { onSuccess: () => toast.success('Jabatan berhasil dihapus'), onError: (err: any) => toast.error(err?.message || 'Gagal menghapus jabatan') }); setDeleteId(null) } }}
      />
    </div>
  )
}
