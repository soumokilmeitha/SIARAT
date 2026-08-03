import { useQuery } from '@tanstack/react-query'
import { invokeGoogle, GoogleIntegrationError } from './invoke'
import type { GoogleConfigStatus } from './types'

/**
 * Status konfigurasi integrasi Google Workspace.
 * Berbagai kondisi "belum siap" dipetakan ke { configured: false } agar UI
 * tetap ramah saat layanan/belum dikonfigurasi.
 */
export async function getGoogleStatus(): Promise<GoogleConfigStatus> {
  try {
    const res = await invokeGoogle<GoogleConfigStatus & { configured?: boolean; error?: string }>('config:status')
    return { ...res, configured: !!res.configured }
  } catch (err) {
    if (err instanceof GoogleIntegrationError) {
      const notReady = ['GOOGLE_NOT_CONFIGURED', 'FETCH_ERROR', 'RELAY_ERROR', 'UNAUTHORIZED']
      if (notReady.includes(err.code) || err.status === 503 || err.status === 401) {
        return { configured: false }
      }
    }
    throw err
  }
}

export function useGoogleStatus() {
  return useQuery({
    queryKey: ['google', 'status'],
    queryFn: getGoogleStatus,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })
}
