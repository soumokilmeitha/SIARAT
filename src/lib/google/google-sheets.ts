import { invokeGoogle } from './invoke'
import type { SheetSyncResult } from './types'

/**
 * Menyinkronkan data monitoring tindak lanjut ke Google Sheets
 * (otomatis membuat spreadsheet bila belum ada).
 */
export function syncMonitoringSheet(): Promise<SheetSyncResult> {
  return invokeGoogle<SheetSyncResult>('sheets:sync')
}

export function sheetUrl(spreadsheetId: string): string {
  return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`
}
