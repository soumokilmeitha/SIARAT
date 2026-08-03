import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  Folder,
  FileText,
  ExternalLink,
  Eye,
  Download,
  Plus,
  Loader2,
  X,
} from 'lucide-react'
import { supabase } from '@/config/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PermissionGate } from '@/components/shared/PermissionGate'
import { cn } from '@/lib/utils'
import {
  useGoogleStatus,
  ensureRapatFolder,
  generateDocument,
  downloadPdf,
  documentEditUrl,
  documentPreviewUrl,
  rapatFolderUrl,
  GoogleIntegrationError,
} from '@/lib/google'
import type { RapatDokumen } from '@/lib/google'

interface GoogleDokumenCardProps {
  rapatId: string
  driveFolderId?: string | null
}

export function GoogleDokumenCard({ rapatId, driveFolderId }: GoogleDokumenCardProps) {
  const queryClient = useQueryClient()
  const { data: status, isLoading: statusLoading } = useGoogleStatus()
  const [previewDoc, setPreviewDoc] = useState<RapatDokumen | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  const { data: dokumen, refetch } = useQuery({
    queryKey: ['rapat-dokumen', rapatId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rapat_dokumen')
        .select('*')
        .eq('rapat_id', rapatId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data || []) as RapatDokumen[]
    },
    enabled: !!rapatId,
  })

  const configured = status?.configured === true

  const handleEnsureFolder = async () => {
    setBusy('folder')
    try {
      await ensureRapatFolder(rapatId)
      await queryClient.invalidateQueries({ queryKey: ['rapat', rapatId] })
      toast.success('Folder Google Drive berhasil dibuat')
    } catch (err) {
      toast.error(err instanceof GoogleIntegrationError ? err.message : 'Gagal membuat folder Google Drive')
    } finally {
      setBusy(null)
    }
  }

  const handleGenerate = async (jenis: string, label: string) => {
    setBusy(`gen-${jenis}`)
    try {
      await generateDocument(rapatId, jenis)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['rapat', rapatId] }),
        refetch(),
      ])
      toast.success(`Dokumen ${label} berhasil dibuat`)
    } catch (err) {
      toast.error(err instanceof GoogleIntegrationError ? err.message : `Gagal membuat dokumen ${label}`)
    } finally {
      setBusy(null)
    }
  }

  const handleDownload = async (doc: RapatDokumen) => {
    setBusy(`pdf-${doc.id}`)
    try {
      await downloadPdf(doc.google_doc_id, `${doc.nama_dokumen}.pdf`)
    } catch (err) {
      toast.error(err instanceof GoogleIntegrationError ? err.message : 'Gagal mengunduh PDF')
    } finally {
      setBusy(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <Folder className="h-4 w-4" />
            Dokumen Google Workspace
          </CardTitle>
          {configured && (
            <PermissionGate permission="manage_rapat">
              <Button size="sm" variant="outline" onClick={handleEnsureFolder} disabled={busy === 'folder'}>
                {busy === 'folder' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Folder className="h-4 w-4" />}
                Buat Folder
              </Button>
            </PermissionGate>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!configured && !statusLoading && (
          <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            Integrasi Google Workspace belum dikonfigurasi. Hubungi administrator untuk mengatur
            Service Account dan template dokumen.
          </div>
        )}

        {configured && (
          <>
            {driveFolderId && (
              <a
                href={rapatFolderUrl(driveFolderId)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                <Folder className="h-4 w-4" />
                Buka folder rapat di Google Drive
                <ExternalLink className="h-3 w-3" />
              </a>
            )}

            <PermissionGate permission="manage_rapat">
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => handleGenerate('undangan', 'Undangan')} disabled={busy !== null}>
                  {busy === 'gen-undangan' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  Buat Undangan
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleGenerate('notulen', 'Notulen')} disabled={busy !== null}>
                  {busy === 'gen-notulen' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  Buat Notulen
                </Button>
              </div>
            </PermissionGate>

            {(dokumen || []).length > 0 && (
              <div className="space-y-2">
                {(dokumen || []).map((doc) => (
                  <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3">
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 truncate text-sm font-medium">
                        <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                        {doc.nama_dokumen}
                      </p>
                      <Badge variant="outline" className="mt-1 capitalize">{doc.jenis_dokumen}</Badge>
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      <a
                        href={documentEditUrl(doc.google_doc_id)}
                        target="_blank"
                        rel="noreferrer"
                        className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
                      >
                        <ExternalLink className="h-4 w-4" />
                        Edit
                      </a>
                      <Button size="sm" variant="ghost" onClick={() => setPreviewDoc(doc)}>
                        <Eye className="h-4 w-4" />
                        Preview
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDownload(doc)} disabled={busy === `pdf-${doc.id}`}>
                        {busy === `pdf-${doc.id}` ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                        PDF
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>

      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setPreviewDoc(null)} />
          <div className="relative z-10 w-full max-w-5xl overflow-hidden rounded-lg border bg-background shadow-xl">
            <div className="flex items-center justify-between border-b p-3">
              <p className="truncate text-sm font-medium">{previewDoc.nama_dokumen}</p>
              <Button size="sm" variant="ghost" onClick={() => setPreviewDoc(null)}>
                <X className="h-4 w-4" />
                Tutup
              </Button>
            </div>
            <iframe
              src={documentPreviewUrl(previewDoc.google_doc_id)}
              title={previewDoc.nama_dokumen}
              className="h-[70vh] w-full"
            />
          </div>
        </div>
      )}
    </Card>
  )
}
