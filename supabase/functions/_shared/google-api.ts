// Helper akses Google Drive / Docs / Sheets API (bukan SDK resmi, murni fetch).

export async function googleFetch(token: string, url: string, init: RequestInit = {}): Promise<any> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Google API ${res.status}: ${text}`)
  }
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/json')) return await res.json()
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

export async function ensureFolder(token: string, name: string, parentId?: string): Promise<string> {
  const body: any = { name, mimeType: 'application/vnd.google-apps.folder' }
  if (parentId) body.parents = [parentId]
  const res = await googleFetch(token, 'https://www.googleapis.com/drive/v3/files?fields=id', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return res.id as string
}

export async function findFolder(token: string, name: string, parentId?: string): Promise<string | null> {
  let q = `mimeType='application/vnd.google-apps.folder' and name='${name.replace(/'/g, "\\'")}' and trashed=false`
  if (parentId && parentId !== 'root') q += ` and '${parentId}' in parents`
  const res = await googleFetch(
    token,
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name)&pageSize=5`,
  )
  const files = res.files || []
  return files[0]?.id || null
}

export async function copyTemplate(token: string, templateId: string, name: string, parentId?: string): Promise<string> {
  const body: any = { name }
  if (parentId) body.parents = [parentId]
  const res = await googleFetch(token, `https://www.googleapis.com/drive/v3/files/${templateId}/copy?fields=id`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return res.id as string
}

export async function replaceDocPlaceholders(token: string, documentId: string, values: Record<string, string>): Promise<void> {
  const requests = Object.entries(values)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => ({
      replaceAllText: { containsText: { text: `{{${key}}}`, matchCase: true }, replaceText: value },
    }))
  if (requests.length === 0) return
  await googleFetch(token, `https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
    method: 'POST',
    body: JSON.stringify({ requests }),
  })
}

export async function exportPdf(token: string, fileId: string): Promise<ArrayBuffer> {
  const url = `https://www.googleapis.com/drive/v3/files/${fileId}/export?mimeType=application%2Fpdf`
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Google export ${res.status}: ${text}`)
  }
  return await res.arrayBuffer()
}
