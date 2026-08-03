// Akses PostgREST (Supabase) dengan service_role untuk operasi server-side.

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || ''
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''

export async function rest<T = any>(
  path: string,
  opts: { method?: string; body?: unknown; headers?: Record<string, string> } = {},
): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method: opts.method || 'GET',
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...opts.headers,
    },
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`PostgREST ${res.status}: ${text}`)
  }
  if (res.status === 204) return undefined as T
  const text = await res.text()
  return (text ? JSON.parse(text) : undefined) as T
}

export async function getSetting(key: string): Promise<string | null> {
  const rows = await rest<Array<{ value: string | null }>>(
    `app_settings?select=value&key=eq.${encodeURIComponent(key)}&limit=1`,
  )
  return rows?.[0]?.value ?? null
}

export async function setSetting(key: string, value: string): Promise<void> {
  const upsert = { key, value, updated_at: new Date().toISOString() }
  await rest('app_settings', { method: 'POST', body: upsert, headers: { Prefer: 'resolution=merge-duplicates' } })
}
