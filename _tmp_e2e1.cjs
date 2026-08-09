const { createClient } = require('@supabase/supabase-js')
const url = 'https://mlppppqvwohssamypwav.supabase.co'
const FUNC_URL = url + '/functions/v1/google'
const anon =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1scHBwcHF2d29oc3NhbXlwd2F2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU2MTQzNjYsImV4cCI6MjEwMTE5MDM2Nn0.H0XD0jaOWtBuaOzGipnhxxhxhhIZXMHFOTgwvwyaswA'
const sb = createClient(url, anon)
;(async () => {
  const { error: authErr, data: sess } = await sb.auth.signInWithPassword({
    email: 'admin@siarat.app',
    password: 'Admin123!',
  })
  if (authErr) {
    console.log('AUTH_FAIL', JSON.stringify(authErr))
    return
  }
  const uid = sess.user.id
  const id = crypto.randomUUID()
  const today = new Date().toISOString().split('T')[0]
  const { error: insErr } = await sb
    .from('rapat')
    .insert({
      id,
      nomor_rapat: 'TEST-E2E-' + Date.now().toString().slice(-6),
      judul: 'Rapat Uji End-to-End Google Workspace',
      tanggal: today,
      jam_mulai: '09:00',
      jam_selesai: '11:00',
      tempat: 'Ruang Rapat Komisi III',
      status: 'selesai',
      created_by: uid,
    })
  if (insErr) {
    console.log('INSERT_FAIL', JSON.stringify(insErr))
    return
  }
  console.log('RAPAT_CREATED', id)

  const fnRes = await fetch(FUNC_URL, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + sess.session.access_token,
      'Content-Type': 'application/json',
      apikey: anon,
    },
    body: JSON.stringify({ action: 'folder:ensure', rapat_id: id }),
  })
  const fn = await fnRes.json()
  console.log('FOLDER_ENSURE', fnRes.status, JSON.stringify(fn))

  const { data: rapat } = await sb.from('rapat').select('drive_folder_id').eq('id', id).single()
  console.log('RAPAT_DRIVE_FOLDER_ID', rapat?.drive_folder_id || 'NULL')
})()
