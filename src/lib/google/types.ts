export interface GoogleConfigStatus {
  configured: boolean
  driveRootConfigured?: boolean
  templateConfigured?: boolean
  sheetConfigured?: boolean
}

export interface FolderEnsureResult {
  ok: boolean
  folderId: string
}

export interface DocumentGenerateResult {
  ok: boolean
  documentId: string
  url: string
}

export interface PdfExportResult {
  ok: boolean
  pdfBase64: string
  fileName: string
  size: number
}

export interface SheetSyncResult {
  ok: boolean
  sheetId: string
  url: string | null
  rows: number
}

export interface RapatDokumen {
  id: string
  rapat_id: string
  nama_dokumen: string
  jenis_dokumen: string
  google_doc_id: string
  google_doc_url: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}
