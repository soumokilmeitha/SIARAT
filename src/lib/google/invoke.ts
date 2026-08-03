import { supabase } from '@/config/supabase'
import {
  FunctionsHttpError,
  FunctionsRelayError,
  FunctionsFetchError,
} from '@supabase/supabase-js'

export const GOOGLE_FUNCTION = 'google'

export const APP_SETTING_KEYS = {
  DRIVE_ROOT: 'google_drive_root_folder_id',
  DOCS_TEMPLATE: 'google_docs_template_id',
  DOCS_TEMPLATE_NOTULEN: 'google_docs_template_notulen_id',
  MONITORING_SHEET: 'google_monitoring_sheet_id',
  MONITORING_SHEET_URL: 'google_monitoring_sheet_url',
} as const

export class GoogleIntegrationError extends Error {
  code: string
  status: number
  constructor(message: string, code = 'ERROR', status = 500) {
    super(message)
    this.name = 'GoogleIntegrationError'
    this.code = code
    this.status = status
  }
}

export async function invokeGoogle<T = any>(
  action: string,
  payload: Record<string, unknown> = {},
): Promise<T> {
  try {
    const { data, error } = await supabase.functions.invoke(GOOGLE_FUNCTION, {
      body: { action, ...payload },
    })
    if (error) {
      if (error instanceof FunctionsHttpError) {
        const context = (error.context || {}) as { status?: number; data?: any }
        const data = context.data || {}
        throw new GoogleIntegrationError(
          data.message || 'Permintaan ke layanan Google gagal diproses',
          data.error || 'HTTP_ERROR',
          context.status || 500,
        )
      }
      if (error instanceof FunctionsFetchError) {
        throw new GoogleIntegrationError(
          'Layanan Google Workspace belum tersedia. Pastikan Edge Function sudah di-deploy.',
          'FETCH_ERROR',
          503,
        )
      }
      if (error instanceof FunctionsRelayError) {
        throw new GoogleIntegrationError(
          'Gagal menghubungi layanan Google Workspace.',
          'RELAY_ERROR',
          502,
        )
      }
      throw new GoogleIntegrationError(error.message || 'Terjadi kesalahan pada layanan Google', 'ERROR', 500)
    }
    return data as T
  } catch (err) {
    if (err instanceof GoogleIntegrationError) throw err
    throw new GoogleIntegrationError((err as Error)?.message || 'Terjadi kesalahan pada layanan Google')
  }
}
