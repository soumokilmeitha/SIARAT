import { invokeGoogle } from './invoke'
import type { FolderEnsureResult } from './types'

/**
 * Memastikan hierarki folder Google Drive `SIARAT/<Tahun>/<Bulan>/<Judul Rapat>`
 * dibuat untuk sebuah rapat dan menyimpan folderId ke database.
 */
export function ensureRapatFolder(rapatId: string): Promise<FolderEnsureResult> {
  return invokeGoogle<FolderEnsureResult>('folder:ensure', { rapat_id: rapatId })
}

export function rapatFolderUrl(folderId: string): string {
  return `https://drive.google.com/drive/folders/${folderId}`
}
