import { invokeGoogle } from './invoke'
import type { DocumentGenerateResult, PdfExportResult } from './types'

/**
 * Membuat dokumen Google Docs dari template untuk sebuah rapat
 * (misal: undangan, notulen).
 */
export function generateDocument(
  rapatId: string,
  jenisDokumen = 'undangan',
): Promise<DocumentGenerateResult> {
  return invokeGoogle<DocumentGenerateResult>('docs:generate', {
    rapat_id: rapatId,
    jenis_dokumen: jenisDokumen,
  })
}

export function exportDocumentPdf(documentId: string): Promise<PdfExportResult> {
  return invokeGoogle<PdfExportResult>('docs:exportPdf', { document_id: documentId })
}

export function documentEditUrl(documentId: string): string {
  return `https://docs.google.com/document/d/${documentId}/edit`
}

export function documentPreviewUrl(documentId: string): string {
  return `https://docs.google.com/document/d/${documentId}/preview`
}

/** Unduh dokumen sebagai PDF ke perangkat. */
export async function downloadPdf(documentId: string, fileName?: string): Promise<void> {
  const res = await exportDocumentPdf(documentId)
  const binary = atob(res.pdfBase64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  const blob = new Blob([bytes], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName || res.fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
