// Edge Function "google" - router integrasi Google Workspace.
// Aksi:
//   folder:ensure   - buat hierarki folder Drive SIARAT/Tahun/Bulan/Judul untuk rapat
//   docs:generate   - buat dokumen Google Docs dari template
//   docs:exportPdf  - ekspor dokumen Google Docs ke PDF
//   sheets:sync     - sinkronkan data monitoring ke Google Sheets
//   config:status   - cek status konfigurasi (dipakai sisi klien)

import { getGoogleAccessToken, type ServiceAccount } from '../_shared/google-auth.ts'
import { rest, getSetting, setSetting } from '../_shared/supabase.ts'
import {
  googleFetch,
  ensureFolder,
  findFolder,
  copyTemplate,
  replaceDocPlaceholders,
  exportPdf,
} from '../_shared/google-api.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
}

function sanitizeName(s: string): string {
  return s.replace(/[/\\:*?"<>|]/g, '-').trim().slice(0, 80)
}

function decodeBase64Url(s: string): string {
  const b = s.replace(/-/g, '+').replace(/_/g, '/')
  const pad = b.length % 4 ? '='.repeat(4 - (b.length % 4)) : ''
  const bytes = Uint8Array.from(atob(b + pad), (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

async function getActor(req: Request): Promise<{ id: string } | null> {
  const auth = req.headers.get('Authorization') || ''
  const token = auth.replace(/^Bearer\s+/i, '')
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 3) return null
  try {
    const payload = JSON.parse(decodeBase64Url(parts[1]))
    return payload?.sub ? { id: payload.sub } : null
  } catch {
    return null
  }
}

async function assertAdmin(actor: { id: string }): Promise<void> {
  const rows = await rest<Array<{ role: string }>>(`profiles?select=role&id=eq.${actor.id}&limit=1`)
  const role = rows?.[0]?.role
  if (role !== 'super_admin' && role !== 'admin') {
    throw new StatusError(403, 'FORBIDDEN', 'Anda tidak memiliki izin untuk aksi ini')
  }
}

class StatusError extends Error {
  status: number
  code: string
  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

async function ensureRapatFolder(token: string, rapatId: string): Promise<string> {
  const rows = await rest<Array<{ id: string; judul: string; tanggal: string; drive_folder_id: string | null }>>(
    `rapat?select=id,judul,tanggal,drive_folder_id&id=eq.${rapatId}&limit=1`,
  )
  const rapat = rows?.[0]
  if (!rapat) throw new StatusError(404, 'RAPAT_NOT_FOUND', 'Rapat tidak ditemukan')
  if (rapat.drive_folder_id) return rapat.drive_folder_id

  const rootId = (await getSetting('google_drive_root_folder_id')) || 'root'

  const tanggal = new Date(`${rapat.tanggal}T00:00:00`)
  const tahun = tanggal.getFullYear().toString()
  const bulan = tanggal.toLocaleString('id-ID', { month: 'long' })

  const siarat = (await findFolder(token, 'SIARAT', rootId)) || (await ensureFolder(token, 'SIARAT', rootId))
  const tahunF = (await findFolder(token, tahun, siarat)) || (await ensureFolder(token, tahun, siarat))
  const bulanF = (await findFolder(token, bulan, tahunF)) || (await ensureFolder(token, bulan, tahunF))
  const namaFolder = sanitizeName(rapat.judul)
  const rapatF = (await findFolder(token, namaFolder, bulanF)) || (await ensureFolder(token, namaFolder, bulanF))

  await rest(`rapat?id=eq.${rapatId}`, { method: 'PATCH', body: { drive_folder_id: rapatF } })
  return rapatF
}

async function handlerFolderEnsure(token: string, actor: { id: string }, body: any) {
  await assertAdmin(actor)
  const rapatId = body?.rapat_id
  if (!rapatId) throw new StatusError(400, 'BAD_REQUEST', 'rapat_id diperlukan')
  const folderId = await ensureRapatFolder(token, rapatId)
  return json({ ok: true, folderId })
}

async function handlerDocsGenerate(token: string, actor: { id: string }, body: any) {
  await assertAdmin(actor)
  const rapatId = body?.rapat_id
  const jenisDokumen = body?.jenis_dokumen || 'undangan'
  if (!rapatId) throw new StatusError(400, 'BAD_REQUEST', 'rapat_id diperlukan')

  const rows = await rest<any[]>(
    `rapat?select=*,kategori:kategori_id(nama),pimpinan_list:rapat_pimpinan(profile:profile_id(nama)),anggota_list:rapat_anggota(profile:profile_id(nama)),opd_list:rapat_opd(unit_kerja:unit_kerja_id(nama))&id=eq.${rapatId}&limit=1`,
  )
  const rapat = rows?.[0]
  if (!rapat) throw new StatusError(404, 'RAPAT_NOT_FOUND', 'Rapat tidak ditemukan')

  const folderId = rapat.drive_folder_id || (await ensureRapatFolder(token, rapatId))

  const templateKey = jenisDokumen === 'notulen' ? 'google_docs_template_notulen_id' : 'google_docs_template_id'
  const templateId = await getSetting(templateKey)
  if (!templateId) throw new StatusError(400, 'TEMPLATE_NOT_CONFIGURED', `Template dokumen belum dikonfigurasi (${templateKey})`)

  const namaDokumen = `${sanitizeName(rapat.judul || 'Rapat')} - ${jenisDokumen}`
  const documentId = await copyTemplate(token, templateId, namaDokumen, folderId)

  const values: Record<string, string> = {
    judul: rapat.judul || '',
    nomor_rapat: rapat.nomor_rapat || '',
    tanggal: rapat.tanggal || '',
    jam_mulai: rapat.jam_mulai || '',
    tempat: rapat.tempat || '',
    ringkasan: rapat.ringkasan || '',
    pimpinan: (rapat.pimpinan_list || []).map((x: any) => x.profile?.nama).filter(Boolean).join(', '),
    anggota: (rapat.anggota_list || []).map((x: any) => x.profile?.nama).filter(Boolean).join(', '),
    opd: (rapat.opd_list || []).map((x: any) => x.unit_kerja?.nama).filter(Boolean).join(', '),
  }
  try {
    await replaceDocPlaceholders(token, documentId, values)
  } catch {
    // placeholder bersifat opsional
  }

  const url = `https://docs.google.com/document/d/${documentId}/edit`
  await rest(`rapat?id=eq.${rapatId}`, { method: 'PATCH', body: { google_doc_id: documentId, google_doc_url: url } })

  const existing = await rest<any[]>(
    `rapat_dokumen?select=id&rapat_id=eq.${rapatId}&jenis_dokumen=eq.${jenisDokumen}&limit=1`,
  )
  if (existing && existing[0]) {
    await rest(`rapat_dokumen?id=eq.${existing[0].id}`, {
      method: 'PATCH',
      body: { nama_dokumen: namaDokumen, google_doc_id: documentId, google_doc_url: url },
    })
  } else {
    await rest('rapat_dokumen', {
      method: 'POST',
      body: { rapat_id: rapatId, nama_dokumen: namaDokumen, jenis_dokumen: jenisDokumen, google_doc_id: documentId, google_doc_url: url, created_by: actor.id },
      headers: { Prefer: 'return=representation' },
    })
  }

  return json({ ok: true, documentId, url })
}

async function handlerDocsExportPdf(token: string, _actor: { id: string }, body: any) {
  const documentId = body?.document_id
  if (!documentId) throw new StatusError(400, 'BAD_REQUEST', 'document_id diperlukan')
  const buffer = await exportPdf(token, documentId)
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  const pdfBase64 = btoa(binary)
  return json({ ok: true, pdfBase64, fileName: `dokumen-${documentId}.pdf`, size: bytes.byteLength })
}

async function handlerSheetsSync(token: string, actor: { id: string }, _body: any) {
  await assertAdmin(actor)

  let sheetId = await getSetting('google_monitoring_sheet_id')
  let sheetUrl = await getSetting('google_monitoring_sheet_url')
  if (!sheetId) {
    const sp = await googleFetch(token, 'https://sheets.googleapis.com/v4/spreadsheets', {
      method: 'POST',
      body: JSON.stringify({ properties: { title: 'SIARAT - Monitoring Tindak Lanjut' } }),
    })
    sheetId = sp.spreadsheetId
    sheetUrl = sp.spreadsheetUrl
    await setSetting('google_monitoring_sheet_id', sheetId)
    await setSetting('google_monitoring_sheet_url', sheetUrl)
  }

  const rows = await rest<any[]>(
    `tindak_lanjut?select=judul,progress,deadline,catatan,pic:pic_id(nama),unit:unit_kerja_id(nama),status:status_id(nama),keputusan:keputusan_id(isi_keputusan,rapat:rapat_id(judul))&order=updated_at.desc&limit=1000`,
  )
  const headers = ['Judul Tindak Lanjut', 'Rapat', 'Keputusan/Rekomendasi', 'OPD', 'PIC', 'Status', 'Progress (%)', 'Deadline', 'Catatan']
  const data = (rows || []).map((t: any) => [
    t.judul || '',
    t.keputusan?.rapat?.judul || '',
    t.keputusan?.isi_keputusan || '',
    t.unit?.nama || '',
    t.pic?.nama || '',
    t.status?.nama || '',
    t.progress ?? 0,
    t.deadline || '',
    t.catatan || '',
  ])

  const range = 'Sheet1'
  await googleFetch(token, `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}:clear`, {
    method: 'POST',
    body: '{}',
  })
  await googleFetch(
    token,
    `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}:append?valueInputOption=RAW`,
    { method: 'POST', body: JSON.stringify({ majorDimension: 'ROWS', values: [headers, ...data] }) },
  )

  return json({ ok: true, sheetId, url: sheetUrl, rows: data.length })
}

async function handlerConfigStatus(_token: string, _actor: { id: string }, _body: any) {
  const root = await getSetting('google_drive_root_folder_id')
  const template = await getSetting('google_docs_template_id')
  const sheet = await getSetting('google_monitoring_sheet_id')
  return json({
    ok: true,
    configured: true,
    driveRootConfigured: !!root,
    templateConfigured: !!template,
    sheetConfigured: !!sheet,
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const saJson = Deno.env.get('GOOGLE_SERVICE_ACCOUNT_JSON')
    if (!saJson) {
      return json({ error: 'GOOGLE_NOT_CONFIGURED', configured: false, message: 'Integrasi Google Workspace belum dikonfigurasi' }, 503)
    }
    const sa: ServiceAccount = JSON.parse(saJson)
    const actor = await getActor(req)
    if (!actor) return json({ error: 'UNAUTHORIZED', message: 'Autentikasi diperlukan' }, 401)

    const { action, ...body } = await req.json()
    const token = await getGoogleAccessToken(sa)

    switch (action) {
      case 'folder:ensure':
        return await handlerFolderEnsure(token, actor, body)
      case 'docs:generate':
        return await handlerDocsGenerate(token, actor, body)
      case 'docs:exportPdf':
        return await handlerDocsExportPdf(token, actor, body)
      case 'sheets:sync':
        return await handlerSheetsSync(token, actor, body)
      case 'config:status':
        return await handlerConfigStatus(token, actor, body)
      default:
        return json({ error: 'UNKNOWN_ACTION', message: `Aksi tidak dikenal: ${action}` }, 400)
    }
  } catch (err) {
    if (err instanceof StatusError) {
      return json({ error: err.code, message: err.message }, err.status)
    }
    const msg = err instanceof Error ? err.message : 'Terjadi kesalahan'
    return json({ error: 'ERROR', message: msg }, 500)
  }
})
