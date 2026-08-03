import { supabase } from '@/config/supabase'
import { APP_SETTING_KEYS } from './invoke'

export interface GoogleTemplateOption {
  key: string
  label: string
  description: string
}

export const GOOGLE_TEMPLATES: GoogleTemplateOption[] = [
  {
    key: APP_SETTING_KEYS.DOCS_TEMPLATE,
    label: 'Undangan Rapat',
    description: 'Template Google Docs untuk undangan rapat',
  },
  {
    key: APP_SETTING_KEYS.DOCS_TEMPLATE_NOTULEN,
    label: 'Notulen Rapat',
    description: 'Template Google Docs untuk notulen/berita acara rapat',
  },
]

export interface GoogleTemplateValue {
  key: string
  label: string
  value: string | null
}

/** Membaca ID template yang terkonfigurasi dari tabel app_settings. */
export async function listTemplates(): Promise<GoogleTemplateValue[]> {
  const { data } = await supabase
    .from('app_settings')
    .select('key, value')
    .in('key', GOOGLE_TEMPLATES.map((t) => t.key))
  const map = new Map((data || []).map((r: any) => [r.key, r.value as string | null]))
  return GOOGLE_TEMPLATES.map((t) => ({
    key: t.key,
    label: t.label,
    value: map.get(t.key) ?? null,
  }))
}
