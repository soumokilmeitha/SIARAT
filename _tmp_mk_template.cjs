const fs = require('fs')
const crypto = require('crypto')
const { createClient } = require('@supabase/supabase-js')

const SA_PATH = 'C:\\Users\\Meitha\\Downloads\\siarat-386ede65cde2.json'
const ROOT_FOLDER_ID = '1f35uscg8xrsAXUpJepS6ij-aoY2b8wL3mwhdPozlbWA8kznaRu01ZOIY3ZzzFGoxKeuxhkKQ'
const url = 'https://mlppppqvwohssamypwav.supabase.co'
const FUNC_URL = url + '/functions/v1/google'
const anon =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1scHBwcHF2d29oc3NhbXlwd2F2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU2MTQzNjYsImV4cCI6MjEwMTE5MDM2Nn0.H0XD0jaOWtBuaOzGipnhxxhxhhIZXMHFOTgwvwyaswA'

const TEMPLATE_TEXT = [
  'NOTULEN RAPAT',
  '{{judul}}',
  '',
  'Nomor Rapat: {{nomor_rapat}}',
  'Hari/Tanggal: {{tanggal}}',
  'Waktu: {{jam_mulai}}',
  'Tempat: {{tempat}}',
  '',
  'Pimpinan Rapat: {{pimpinan}}',
  'Anggota Komisi: {{anggota}}',
  'OPD Terkait: {{opd}}',
  '',
  'RINGKASAN / HASIL RAPAT',
  '{{ringkasan}}',
  '',
  'Keputusan Rapat:',
  '1. ',
  '2. ',
  '3. ',
  '',
  'Tindak Lanjut:',
  '1. ',
  '2. ',
  '3. ',
  '',
  'Notulis: ____________________________',
  '',
  'Pimpinan Rapat: ____________________________',
].join('\n')

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
function signJwt(sa) {
  const now = Math.floor(Date.now() / 1000)
  const data =
    b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) +
    '.' +
    b64url(JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/drive',
      aud: sa.token_uri,
      iat: now,
      exp: now + 3600,
    }))
  const sig = crypto.sign('RSA-SHA256', Buffer.from(data), sa.private_key)
  return data + '.' + b64url(sig)
}

async function getToken(sa) {
  const tok = await fetch(sa.token_uri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: signJwt(sa) }),
  }).then((r) => r.json())
  if (!tok.access_token) throw new Error('TOKEN_FAIL ' + JSON.stringify(tok))
  return tok.access_token
}

;(async () => {
  const sa = JSON.parse(fs.readFileSync(SA_PATH, 'utf8'))
  const token = await getToken(sa)

  const created = await fetch('https://www.googleapis.com/drive/v3/files?fields=id,name', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Template Notulen SIARAT',
      mimeType: 'application/vnd.google-apps.document',
      parents: [ROOT_FOLDER_ID],
    }),
  }).then((r) => r.json())
  if (!created.id) {
    console.log('CREATE_FAIL', JSON.stringify(created))
    return
  }
  console.log('TEMPLATE_CREATED', created.id)

  const upd = await fetch(`https://docs.googleapis.com/v1/documents/${created.id}:batchUpdate`, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ requests: [{ insertText: { location: { index: 1 }, text: TEMPLATE_TEXT } }] }),
  }).then((r) => r.json())
  if (upd.error) {
    console.log('INSERT_TEXT_FAIL', JSON.stringify(upd.error))
    return
  }
  console.log('TEMPLATE_CONTENT_OK')

  const sb = createClient(url, anon)
  const { error: authErr, data: sess } = await sb.auth.signInWithPassword({
    email: 'admin@siarat.app',
    password: 'Admin123!',
  })
  if (authErr) {
    console.log('AUTH_FAIL', JSON.stringify(authErr))
    return
  }
  const { data: existing } = await sb
    .from('app_settings')
    .select('key')
    .eq('key', 'google_docs_template_notulen_id')
  if (existing && existing.length) {
    const { error: upErr } = await sb
      .from('app_settings')
      .update({ value: created.id, updated_by: sess.user.id, updated_at: new Date().toISOString() })
      .eq('key', 'google_docs_template_notulen_id')
    console.log(upErr ? 'UPDATE_FAIL ' + JSON.stringify(upErr) : 'SETTING_UPDATED')
  } else {
    const { error: insErr } = await sb
      .from('app_settings')
      .insert({ key: 'google_docs_template_notulen_id', value: created.id, updated_by: sess.user.id })
    console.log(insErr ? 'INSERT_FAIL ' + JSON.stringify(insErr) : 'SETTING_INSERTED')
  }

  const cfgRes = await fetch(FUNC_URL, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + sess.session.access_token, 'Content-Type': 'application/json', apikey: anon },
    body: JSON.stringify({ action: 'config:status' }),
  })
  console.log('CONFIG_STATUS', cfgRes.status, await cfgRes.text())
})()
