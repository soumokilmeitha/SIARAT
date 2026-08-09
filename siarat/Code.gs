/**
 * ============================================================
 *  SIARAT - Sistem Informasi Arsip & Monitoring Rapat
 *  Backend Google Apps Script (V8) - Database: Google Sheets
 * ============================================================
 *  ARSITEKTUR: Notulen sebagai PUSAT data.
 *  Alur: Agenda -> Rapat -> Notulen -> (PDF -> Google Drive)
 *        -> Hasil Rapat -> Monitoring -> Laporan -> Arsip Digital
 *
 *  Sheet DB: Users, Agenda, Notulen, HasilRapat, Monitoring,
 *            OPD, Arsip, LogAktivitas, Master (+Config, Sessions)
 *
 *  AKUN DEFAULT: username = admin , password = admin123
 */

/* ==================== KONSTANTA SHEET ==================== */

var DB = {
  Config: 'Config',
  Sessions: 'Sessions',
  Users: 'Users',
  Agenda: 'Agenda',
  Notulen: 'Notulen',
  HasilRapat: 'HasilRapat',
  Monitoring: 'Monitoring',
  OPD: 'OPD',
  Arsip: 'Arsip',
  LogAktivitas: 'LogAktivitas',
  Master: 'Master'
}

var SHEET_HEADERS = {
  Config: ['key', 'value'],
  Sessions: ['id', 'token', 'username', 'expiry', 'created_at'],
  Users: ['id', 'username', 'password', 'nama', 'role', 'opd_id', 'email', 'aktif', 'created_at', 'updated_at'],
  Agenda: ['id', 'nomor_agenda', 'jenis_id', 'judul', 'tanggal', 'jam_mulai', 'jam_selesai', 'tempat', 'pimpinan', 'peserta', 'status', 'catatan', 'created_by', 'created_at', 'updated_at'],
  Notulen: ['id', 'agenda_id', 'nomor_rapat', 'tanggal', 'jam', 'tempat', 'pimpinan', 'peserta', 'pokok_bahasan', 'jalannya_pembahasan', 'kesimpulan', 'rekomendasi', 'opd_ids', 'target_penyelesaian', 'status', 'doc_url', 'pdf_url', 'created_by', 'created_at', 'updated_at'],
  HasilRapat: ['id', 'notulen_id', 'no_urut', 'rekomendasi', 'opd_ids', 'deadline', 'status', 'created_at', 'updated_at'],
  Monitoring: ['id', 'hasil_id', 'notulen_id', 'opd_id', 'status', 'progress', 'keterangan', 'bukti_url', 'updated_by', 'updated_at', 'created_at'],
  OPD: ['id', 'kode', 'nama', 'pimpinan', 'alamat', 'email', 'telepon', 'aktif', 'created_at', 'updated_at'],
  Arsip: ['id', 'notulen_id', 'tipe', 'nama', 'url', 'tahun', 'bulan', 'keterangan', 'created_by', 'created_at', 'updated_at'],
  LogAktivitas: ['id', 'username', 'aksi', 'detail', 'waktu'],
  Master: ['id', 'kategori', 'nama', 'warna', 'urutan', 'ekstra', 'aktif', 'created_at', 'updated_at']
}

var DATE_ONLY_COLS = ['tanggal', 'deadline', 'target_penyelesaian']

var ROLES = [
  { nama: 'admin', label: 'Admin / Pendamping', level: 100, keterangan: 'Akses penuh semua menu, kelola user, verifikasi monitoring' },
  { nama: 'pimpinan', label: 'Pimpinan', level: 80, keterangan: 'Dashboard, monitoring, laporan, lihat arsip' },
  { nama: 'komisi', label: 'Anggota Komisi', level: 60, keterangan: 'Agenda, notulen, hasil rapat, monitoring, laporan' },
  { nama: 'opd', label: 'OPD', level: 40, keterangan: 'Lihat rekomendasi, update status, upload bukti' }
]

var STATIC_AGENDA_STATUS = ['Dijadwalkan', 'Berlangsung', 'Selesai', 'Dibatalkan']
var STATIC_NOTULEN_STATUS = ['Draft', 'Final', 'Terkirim']
var STATUS_MONITORING = ['Belum Ditindaklanjuti', 'Dalam Proses', 'Selesai', 'Terlambat']

/* ==================== ENTITY / SCHEMA ====================
 * Dipakai backend utk validasi + dikirim ke client utk
 * auto-generate form & tabel (single source of truth).
 * listView: [{key, label, map?, multi?}]
 * form: [{key, label, type, req?, options?/optionsKey?, ...}]
 * type: text | textarea | date | time | number | password | select | multiselect
 * kategori: entity yang disimpan di sheet Master
 * ========================================================== */

var ENTITY = {
  agenda: {
    sheet: 'Agenda', label: 'Agenda Rapat', write: ['admin', 'komisi'],
    listView: [
      { key: 'nomor_agenda', label: 'No. Agenda' },
      { key: 'jenis_id', label: 'Jenis', map: 'jenis' },
      { key: 'judul', label: 'Judul / Pokok Bahasan' },
      { key: 'tanggal', label: 'Tanggal' },
      { key: 'jam_mulai', label: 'Jam' },
      { key: 'tempat', label: 'Tempat' },
      { key: 'status', label: 'Status' }
    ],
    form: [
      { key: 'id', type: 'hidden' },
      { key: 'nomor_agenda', label: 'Nomor Agenda', type: 'text' },
      { key: 'jenis_id', label: 'Jenis Rapat', type: 'select', optionsKey: 'jenis', req: 1 },
      { key: 'judul', label: 'Judul / Pokok Bahasan', type: 'text', req: 1 },
      { key: 'tanggal', label: 'Tanggal', type: 'date', req: 1 },
      { key: 'jam_mulai', label: 'Jam Mulai', type: 'time' },
      { key: 'jam_selesai', label: 'Jam Selesai', type: 'time' },
      { key: 'tempat', label: 'Tempat', type: 'text' },
      { key: 'pimpinan', label: 'Pimpinan Rapat', type: 'text' },
      { key: 'peserta', label: 'Peserta (dipisah tanda koma)', type: 'textarea' },
      { key: 'status', label: 'Status', type: 'select', options: STATIC_AGENDA_STATUS },
      { key: 'catatan', label: 'Catatan', type: 'textarea' }
    ]
  },
  notulen: {
    sheet: 'Notulen', label: 'Notulen Rapat', write: ['admin', 'komisi'],
    listView: [
      { key: 'nomor_rapat', label: 'No. Rapat' },
      { key: 'agenda_id', label: 'Agenda', map: 'agenda' },
      { key: 'tanggal', label: 'Tanggal' },
      { key: 'pimpinan', label: 'Pimpinan' },
      { key: 'status', label: 'Status' },
      { key: 'pdf_url', label: 'PDF', url: 1 }
    ],
    form: [
      { key: 'id', type: 'hidden' },
      { key: 'agenda_id', label: 'Dari Agenda (opsional)', type: 'select', optionsKey: 'agenda', optionalEmpty: 1 },
      { key: 'nomor_rapat', label: 'Nomor Rapat', type: 'text', req: 1 },
      { key: 'tanggal', label: 'Hari / Tanggal', type: 'date', req: 1 },
      { key: 'jam', label: 'Jam', type: 'time' },
      { key: 'tempat', label: 'Tempat', type: 'text' },
      { key: 'pimpinan', label: 'Pimpinan Rapat', type: 'text' },
      { key: 'peserta', label: 'Peserta', type: 'textarea' },
      { key: 'pokok_bahasan', label: 'Pokok Bahasan', type: 'textarea' },
      { key: 'jalannya_pembahasan', label: 'Jalannya Pembahasan', type: 'textarea', big: 1 },
      { key: 'kesimpulan', label: 'Kesimpulan', type: 'textarea' },
      { key: 'rekomendasi', label: 'Rekomendasi (tulis satu baris per rekomendasi)', type: 'textarea', big: 1 },
      { key: 'opd_ids', label: 'OPD Penanggung Jawab', type: 'multiselect', optionsKey: 'opd' },
      { key: 'target_penyelesaian', label: 'Target Penyelesaian', type: 'date' },
      { key: 'status', label: 'Status', type: 'select', options: STATIC_NOTULEN_STATUS },
      { key: 'doc_url', label: 'Link Dokumen (Google Docs)', type: 'text' },
      { key: 'pdf_url', label: 'Link PDF (Google Drive)', type: 'text' }
    ]
  },
  hasil_rapat: {
    sheet: 'HasilRapat', label: 'Hasil Rapat / Rekomendasi', write: ['admin', 'komisi'],
    listView: [
      { key: 'no_urut', label: 'No.' },
      { key: 'rekomendasi', label: 'Rekomendasi' },
      { key: 'notulen_id', label: 'Notulen', map: 'notulen' },
      { key: 'opd_ids', label: 'OPD', map: 'opd', multi: 1 },
      { key: 'deadline', label: 'Target' },
      { key: 'status', label: 'Status', map: 'status' }
    ],
    form: [
      { key: 'id', type: 'hidden' },
      { key: 'notulen_id', label: 'Notulen', type: 'select', optionsKey: 'notulen', req: 1 },
      { key: 'rekomendasi', label: 'Rekomendasi', type: 'textarea', req: 1 },
      { key: 'opd_ids', label: 'OPD Penanggung Jawab', type: 'multiselect', optionsKey: 'opd' },
      { key: 'deadline', label: 'Target Penyelesaian', type: 'date' },
      { key: 'status', label: 'Status', type: 'select', optionsKey: 'status' }
    ]
  },
  monitoring: {
    sheet: 'Monitoring', label: 'Monitoring Tindak Lanjut', write: ['admin', 'komisi', 'opd'],
    listView: [
      { key: 'hasil_id', label: 'Rekomendasi', map: 'hasil' },
      { key: 'opd_id', label: 'OPD', map: 'opd' },
      { key: 'status', label: 'Status', map: 'status' },
      { key: 'progress', label: 'Progress' },
      { key: 'bukti_url', label: 'Bukti', url: 1 },
      { key: 'updated_at', label: 'Update' }
    ],
    form: [
      { key: 'id', type: 'hidden' },
      { key: 'hasil_id', label: 'Rekomendasi', type: 'select', optionsKey: 'hasil', req: 1 },
      { key: 'opd_id', label: 'OPD', type: 'select', optionsKey: 'opd', req: 1 },
      { key: 'status', label: 'Status', type: 'select', optionsKey: 'status' },
      { key: 'progress', label: 'Progress (%)', type: 'number' },
      { key: 'keterangan', label: 'Keterangan / Catatan', type: 'textarea' },
      { key: 'bukti_url', label: 'Link Bukti (Google Drive / foto)', type: 'text' }
    ]
  },
  arsip: {
    sheet: 'Arsip', label: 'Arsip Digital', write: ['admin', 'komisi'],
    listView: [
      { key: 'tipe', label: 'Tipe' },
      { key: 'nama', label: 'Nama File' },
      { key: 'notulen_id', label: 'Notulen', map: 'notulen' },
      { key: 'tahun', label: 'Tahun' },
      { key: 'url', label: 'Link', url: 1 }
    ],
    form: [
      { key: 'id', type: 'hidden' },
      { key: 'notulen_id', label: 'Notulen (opsional)', type: 'select', optionsKey: 'notulen', optionalEmpty: 1 },
      { key: 'tipe', label: 'Tipe Arsip', type: 'select', options: ['Notulen', 'Hasil Rapat', 'Dokumentasi', 'Lampiran'] },
      { key: 'nama', label: 'Nama File', type: 'text', req: 1 },
      { key: 'url', label: 'Link Google Drive', type: 'text' },
      { key: 'tahun', label: 'Tahun', type: 'text' },
      { key: 'keterangan', label: 'Keterangan', type: 'textarea' }
    ]
  },
  opd: {
    sheet: 'OPD', label: 'Data OPD', write: ['admin'],
    listView: [
      { key: 'kode', label: 'Kode' },
      { key: 'nama', label: 'Nama OPD' },
      { key: 'pimpinan', label: 'Pimpinan' },
      { key: 'email', label: 'Email' },
      { key: 'aktif', label: 'Aktif' }
    ],
    form: [
      { key: 'id', type: 'hidden' },
      { key: 'kode', label: 'Kode', type: 'text', req: 1 },
      { key: 'nama', label: 'Nama OPD', type: 'text', req: 1 },
      { key: 'pimpinan', label: 'Pimpinan / Kepala OPD', type: 'text' },
      { key: 'alamat', label: 'Alamat', type: 'textarea' },
      { key: 'email', label: 'Email', type: 'text' },
      { key: 'telepon', label: 'Telepon', type: 'text' },
      { key: 'aktif', label: 'Aktif', type: 'select', options: ['true', 'false'] }
    ]
  },
  user: {
    sheet: 'Users', label: 'Pengguna', write: ['admin'],
    listView: [
      { key: 'username', label: 'Username' },
      { key: 'nama', label: 'Nama' },
      { key: 'role', label: 'Role', map: 'role' },
      { key: 'opd_id', label: 'OPD', map: 'opd' },
      { key: 'aktif', label: 'Aktif' }
    ],
    form: [
      { key: 'id', type: 'hidden' },
      { key: 'username', label: 'Username', type: 'text', req: 1 },
      { key: 'password', label: 'Password (kosongkan jika tidak diganti)', type: 'password' },
      { key: 'nama', label: 'Nama Lengkap', type: 'text', req: 1 },
      { key: 'role', label: 'Role', type: 'select', optionsKey: 'role' },
      { key: 'opd_id', label: 'OPD (wajib utk role OPD)', type: 'select', optionsKey: 'opd', optionalEmpty: 1 },
      { key: 'email', label: 'Email', type: 'text' },
      { key: 'aktif', label: 'Aktif', type: 'select', options: ['true', 'false'] }
    ]
  },
  jenis: {
    sheet: 'Master', kategori: 'jenis', label: 'Jenis Rapat', write: ['admin'],
    listView: [
      { key: 'nama', label: 'Nama' },
      { key: 'warna', label: 'Warna' },
      { key: 'urutan', label: 'Urutan' },
      { key: 'aktif', label: 'Aktif' }
    ],
    form: [
      { key: 'id', type: 'hidden' },
      { key: 'nama', label: 'Nama Jenis Rapat', type: 'text', req: 1 },
      { key: 'warna', label: 'Warna', type: 'select', options: ['#2563eb', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#0d9488', '#64748b', '#9333ea'] },
      { key: 'urutan', label: 'Urutan', type: 'number' },
      { key: 'aktif', label: 'Aktif', type: 'select', options: ['true', 'false'] }
    ]
  },
  komisi: {
    sheet: 'Master', kategori: 'komisi', label: 'Komisi', write: ['admin'],
    listView: [
      { key: 'nama', label: 'Nama Komisi' },
      { key: 'warna', label: 'Warna' },
      { key: 'aktif', label: 'Aktif' }
    ],
    form: [
      { key: 'id', type: 'hidden' },
      { key: 'nama', label: 'Nama Komisi', type: 'text', req: 1 },
      { key: 'warna', label: 'Warna', type: 'select', options: ['#2563eb', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#0d9488', '#64748b', '#9333ea'] },
      { key: 'aktif', label: 'Aktif', type: 'select', options: ['true', 'false'] }
    ]
  },
  status: {
    sheet: 'Master', kategori: 'status', label: 'Status Monitoring', write: ['admin'],
    listView: [
      { key: 'nama', label: 'Nama Status' },
      { key: 'warna', label: 'Warna' },
      { key: 'urutan', label: 'Urutan' },
      { key: 'aktif', label: 'Aktif' }
    ],
    form: [
      { key: 'id', type: 'hidden' },
      { key: 'nama', label: 'Nama Status', type: 'text', req: 1 },
      { key: 'warna', label: 'Warna', type: 'select', options: ['#2563eb', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#0d9488', '#64748b', '#9333ea'] },
      { key: 'urutan', label: 'Urutan', type: 'number' },
      { key: 'aktif', label: 'Aktif', type: 'select', options: ['true', 'false'] }
    ]
  },
  anggota: {
    sheet: 'Master', kategori: 'anggota', label: 'Anggota DPRD', write: ['admin'],
    listView: [
      { key: 'nama', label: 'Nama' },
      { key: 'jabatan', label: 'Jabatan' },
      { key: 'partai', label: 'Partai / Fraksi' },
      { key: 'aktif', label: 'Aktif' }
    ],
    form: [
      { key: 'id', type: 'hidden' },
      { key: 'nama', label: 'Nama Anggota', type: 'text', req: 1 },
      { key: 'jabatan', label: 'Jabatan', type: 'text' },
      { key: 'partai', label: 'Partai / Fraksi', type: 'text' },
      { key: 'email', label: 'Email', type: 'text' },
      { key: 'aktif', label: 'Aktif', type: 'select', options: ['true', 'false'] }
    ]
  }
}

/* ==================== WEB APP ENTRY ==================== */

function doGet() {
  ensureSheets_()
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('SIARAT - Sistem Informasi Arsip & Monitoring Rapat')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent()
}

/* ==================== AUTH ==================== */

function hash_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 0xFF).toString(16)).slice(-2) }).join('')
}

function login(username, password) {
  ensureSheets_()
  var rows = readAll_(DB.Users)
  var u = rows.filter(function (r) { return r.username === username })[0]
  if (!u || u.password !== hash_(password)) throw new Error('Username atau password salah')
  if (String(u.aktif) !== 'true') throw new Error('Akun dinonaktifkan. Hubungi admin.')
  var token = Utilities.getUuid()
  var exp = new Date(Date.now() + 7 * 24 * 3600 * 1000)
  insert_(DB.Sessions, { token: token, username: username, expiry: exp })
  log_('login', username, 'Login berhasil')
  return { token: token, user: publicUser_(u) }
}

function logout(token) {
  var rows = readAll_(DB.Sessions)
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].token === token) {
      SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DB.Sessions).deleteRow(i + 2)
      break
    }
  }
  return true
}

function me(token) {
  var u = requireUser_(token)
  return publicUser_(u)
}

function requireUser_(token) {
  if (!token) throw new Error('Sesi tidak valid. Silakan login.')
  var s = readAll_(DB.Sessions).filter(function (r) { return r.token === token })[0]
  if (!s) throw new Error('Sesi tidak valid. Silakan login ulang.')
  var exp = new Date(s.expiry)
  if (exp.getTime() < Date.now()) throw new Error('Sesi berakhir. Silakan login ulang.')
  var u = readAll_(DB.Users).filter(function (r) { return r.username === s.username })[0]
  if (!u) throw new Error('User tidak ditemukan.')
  if (String(u.aktif) !== 'true') throw new Error('Akun dinonaktifkan.')
  return u
}

function publicUser_(u) {
  var o = {}
  for (var k in u) { if (k !== 'password') o[k] = u[k] }
  return o
}

function requirePerm_(role, allowed) {
  if (!allowed) return
  if (allowed.indexOf(role) === -1) throw new Error('Anda tidak memiliki hak akses untuk aksi ini')
}

function changePassword(token, oldPass, newPass) {
  var u = requireUser_(token)
  if (u.password !== hash_(oldPass)) throw new Error('Password lama salah')
  if (!newPass || newPass.length < 5) throw new Error('Password baru minimal 5 karakter')
  update_(DB.Users, u.id, { id: u.id, password: hash_(newPass) })
  log_('password', u.username, 'Mengganti password')
  return true
}

/* ==================== GENERIC API ==================== */

function initData(token) {
  var u = requireUser_(token)
  var master = {
    jenis: readMaster_('jenis'),
    komisi: readMaster_('komisi'),
    status: readMaster_('status'),
    anggota: readMaster_('anggota'),
    opd: readAll_(DB.OPD).filter(function (r) { return String(r.aktif) === 'true' }),
    user: readAll_(DB.Users).map(publicUser_),
    role: ROLES,
    agenda: readAll_(DB.Agenda),
    notulen: readAll_(DB.Notulen),
    hasil: readAll_(DB.HasilRapat)
  }
  return { schema: ENTITY, master: master, user: publicUser_(u) }
}

function list(token, entity) {
  var u = requireUser_(token)
  var cfg = ENTITY[entity]
  if (!cfg) throw new Error('Entity tidak dikenal')
  var rows = cfg.kategori ? readMaster_(cfg.kategori) : readAll_(cfg.sheet)
  if (u.role === 'opd') {
    if (entity === 'monitoring') rows = rows.filter(function (m) { return String(m.opd_id) === String(u.opd_id) })
    if (entity === 'user' || entity === 'jenis' || entity === 'komisi' || entity === 'anggota') rows = []
  }
  return rows.map(stripPass_)
}

function stripPass_(r) {
  if (r.password !== undefined) {
    var o = {}
    for (var k in r) { if (k !== 'password') o[k] = r[k] }
    return o
  }
  return r
}

function nextAgendaNumber(token, jenisId) {
  requireUser_(token)
  var jenis = readMaster_('jenis').filter(function (r) { return String(r.id) === String(jenisId) })[0]
  var kode = jenisKode_(jenis ? jenis.nama : '')
  var year = new Date().getFullYear()
  var maxSeq = 0
  var re = new RegExp('^(\\d+)/' + kode + '/KOM\\.III/DPRD/(\\d+)$')
  readAll_(DB.Agenda).forEach(function (r) {
    var m = String(r.nomor_agenda || '').match(re)
    if (m && m[2] === String(year) && String(r.jenis_id) === String(jenisId)) {
      var n = parseInt(m[1], 10)
      if (n > maxSeq) maxSeq = n
    }
  })
  return ('000' + (maxSeq + 1)).slice(-3) + '/' + kode + '/KOM.III/DPRD/' + year
}

function jenisKode_(nama) {
  nama = String(nama || '').toUpperCase()
  if (nama.indexOf('DENGAR PENDAPAT') !== -1) return 'RDP'
  if (nama.indexOf('INTERNAL') !== -1) return 'INTERNAL'
  if (nama.indexOf('KERJA') !== -1) return 'RAKER'
  if (nama.indexOf('AUDIENSI') !== -1) return 'AUDIENSI'
  if (nama.indexOf('ON THE SPOT') !== -1) return 'OTS'
  if (nama.indexOf('KUNJUNGAN') !== -1) return 'KUNJ'
  if (nama.indexOf('KOORDINASI') !== -1) return 'RAKOR'
  if (nama.indexOf('PARIPURNA') !== -1) return 'PARIPURNA'
  return 'RAPAT'
}

function save(token, entity, payload) {
  var u = requireUser_(token)
  var cfg = ENTITY[entity]
  if (!cfg) throw new Error('Entity tidak dikenal')
  requirePerm_(u.role, cfg.write)

  if (entity === 'monitoring' && u.role === 'opd') {
    if (!payload.id) throw new Error('OPD hanya dapat memperbarui monitoring miliknya')
    var own = readAll_(DB.Monitoring).filter(function (m) { return String(m.id) === String(payload.id) })[0]
    if (!own || String(own.opd_id) !== String(u.opd_id)) throw new Error('Anda hanya dapat mengubah data OPD sendiri')
  }

  var data = {}
  cfg.form.forEach(function (f) {
    if (f.type === 'hidden') return
    var v = payload[f.key]
    if (v === undefined || v === null) {
      if (payload.id) return
      v = ''
    }
    if (f.type === 'password') {
      data[f.key] = v ? hash_(v) : undefined
    } else if (f.type === 'multiselect') {
      data[f.key] = Array.isArray(v) ? v.join(',') : String(v || '')
    } else {
      data[f.key] = v
    }
  })
  if (cfg.kategori) data.kategori = cfg.kategori
  if (cfg.kategori === 'anggota') {
    data.ekstra = JSON.stringify({ jabatan: data.jabatan || '', partai: data.partai || '', email: data.email || '' })
    delete data.jabatan
    delete data.partai
    delete data.email
  }

  var saved
  if (payload.id) {
    data.id = payload.id
    var existing = readAll_(cfg.sheet).filter(function (r) { return String(r.id) === String(payload.id) })[0]
    if (existing && data.password === undefined) data.password = existing.password
    if (data.password === undefined) delete data.password
    saved = update_(cfg.sheet, data.id, data)
    log_('save:' + entity, u.username, 'Update ' + entity + ' ' + data.id)
  } else {
    data.password = data.password || hash_('12345')
    data.created_by = u.username
    delete data.id
    saved = insert_(cfg.sheet, data)
    log_('save:' + entity, u.username, 'Buat ' + entity + ' ' + saved.id)
  }

  if (entity === 'notulen') syncHasilRapat_(saved)
  return stripPass_(saved)
}

function remove(token, entity, id) {
  var u = requireUser_(token)
  var cfg = ENTITY[entity]
  if (!cfg) throw new Error('Entity tidak dikenal')
  requirePerm_(u.role, cfg.write)
  if (entity === 'monitoring' && u.role === 'opd') throw new Error('OPD tidak dapat menghapus monitoring')
  delete_(cfg.sheet, id)
  if (entity === 'notulen') {
    var hasils = readAll_(DB.HasilRapat).filter(function (h) { return String(h.notulen_id) === String(id) })
    var ids = hasils.map(function (h) { return String(h.id) })
    deleteWhere_(DB.HasilRapat, function (h) { return String(h.notulen_id) === String(id) })
    deleteWhere_(DB.Monitoring, function (m) { return ids.indexOf(String(m.hasil_id)) !== -1 })
  }
  log_('delete:' + entity, u.username, 'Hapus ' + entity + ' ' + id)
  return true
}

/* ==================== NOTULEN -> HASIL RAPAT -> MONITORING ==================== */

function syncHasilRapat_(notulen) {
  var hasils = readAll_(DB.HasilRapat).filter(function (h) { return String(h.notulen_id) === String(notulen.id) })
  var ids = hasils.map(function (h) { return String(h.id) })
  deleteWhere_(DB.HasilRapat, function (h) { return String(h.notulen_id) === String(notulen.id) })
  deleteWhere_(DB.Monitoring, function (m) { return ids.indexOf(String(m.hasil_id)) !== -1 })

  var lines = String(notulen.rekomendasi || '').split(/\r?\n/).map(function (s) { return s.trim() }).filter(function (s) { return s })
  var opdIds = String(notulen.opd_ids || '').split(',').map(function (s) { return String(s).trim() }).filter(function (s) { return s })
  var no = 0
  lines.forEach(function (line) {
    no++
    var hasil = insert_(DB.HasilRapat, {
      notulen_id: notulen.id,
      no_urut: no,
      rekomendasi: line,
      opd_ids: opdIds.join(','),
      deadline: notulen.target_penyelesaian || '',
      status: 'Belum Ditindaklanjuti'
    })
    opdIds.forEach(function (opdId) {
      insert_(DB.Monitoring, {
        hasil_id: hasil.id,
        notulen_id: notulen.id,
        opd_id: opdId,
        status: 'Belum Ditindaklanjuti',
        progress: 0
      })
    })
  })
  return true
}

/* ==================== DASHBOARD ==================== */

function getDashboard(token) {
  var u = requireUser_(token)
  var agenda = readAll_(DB.Agenda)
  var notulen = readAll_(DB.Notulen)
  var hasil = readAll_(DB.HasilRapat)
  var mon = readAll_(DB.Monitoring)
  var opds = readAll_(DB.OPD)
  var arsip = readAll_(DB.Arsip)

  if (u.role === 'opd') {
    mon = mon.filter(function (m) { return String(m.opd_id) === String(u.opd_id) })
    var myIds = {}
    mon.forEach(function (m) { myIds[String(m.hasil_id)] = true })
    hasil = hasil.filter(function (h) { return myIds[String(h.id)] })
  }

  var now = new Date()
  now.setHours(0, 0, 0, 0)
  var monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  var monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)

  function inRange(d, a, b) {
    var t = new Date(d)
    return t >= a && t <= b
  }

  var stats = {
    totalAgenda: agenda.length,
    agendaHariIni: agenda.filter(function (a) { return inRange(a.tanggal, now, now) }).length,
    totalNotulen: notulen.length,
    notulenBulan: notulen.filter(function (n) { return inRange(n.tanggal, monthStart, monthEnd) }).length,
    totalHasil: hasil.length,
    belum: hasil.filter(function (h) { return h.status === 'Belum Ditindaklanjuti' }).length,
    dalamProses: hasil.filter(function (h) { return h.status === 'Dalam Proses' }).length,
    selesai: hasil.filter(function (h) { return h.status === 'Selesai' }).length,
    terlambat: hasil.filter(function (h) { return h.status !== 'Selesai' && isOverdue_(h.deadline) }).length,
    totalArsip: arsip.length,
    opdAktif: opds.filter(function (o) { return String(o.aktif) === 'true' }).length
  }

  var bulanNama = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  var rapatPerBulan = []
  for (var i = 5; i >= 0; i--) {
    var d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    var start = new Date(d.getFullYear(), d.getMonth(), 1)
    var end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59)
    rapatPerBulan.push({
      bulan: d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2),
      label: bulanNama[d.getMonth()],
      total: notulen.filter(function (n) { return inRange(n.tanggal, start, end) }).length
    })
  }

  var tlPerOpd = []
  opds.forEach(function (o) {
    var rows = mon.filter(function (m) { return String(m.opd_id) === String(o.id) })
    if (!rows.length) return
    tlPerOpd.push({
      nama: o.nama,
      total: rows.length,
      selesai: rows.filter(function (r) { return r.status === 'Selesai' }).length
    })
  })
  tlPerOpd.sort(function (a, b) { return b.total - a.total })

  var statusDist = STATUS_MONITORING.map(function (s) {
    return { nama: s, total: hasil.filter(function (h) { return h.status === s }).length }
  }).filter(function (s) { return s.total > 0 })

  var upcoming = hasil.filter(function (h) {
    if (!h.deadline || h.status === 'Selesai') return false
    var t = new Date(h.deadline)
    return t >= now && t <= new Date(now.getTime() + 7 * 86400000)
  }).sort(function (a, b) { return new Date(a.deadline) - new Date(b.deadline) }).slice(0, 8)

  var recent = notulen.slice().sort(function (a, b) { return new Date(b.tanggal || 0) - new Date(a.tanggal || 0) }).slice(0, 8)

  return {
    stats: stats,
    rapatPerBulan: rapatPerBulan,
    tlPerOpd: tlPerOpd,
    statusDist: statusDist,
    agendaHariIni: agenda.filter(function (a) { return inRange(a.tanggal, now, now) }),
    upcoming: upcoming,
    recent: recent
  }
}

/* ==================== PENGATURAN & BACKUP ==================== */

function getConfig(token) {
  requireUser_(token)
  var out = {}
  readAll_(DB.Config).forEach(function (r) { out[r.key] = r.value })
  return out
}

function saveConfig(token, obj) {
  var u = requireUser_(token)
  requirePerm_(u.role, ['admin'])
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DB.Config)
  for (var key in obj) {
    var found = readAll_(DB.Config).filter(function (r) { return r.key === key })[0]
    if (found) {
      var vals = sh.getRange(2, 1, Math.max(0, sh.getLastRow() - 1), 2).getValues()
      for (var i = 0; i < vals.length; i++) { if (vals[i][0] === key) sh.getRange(i + 2, 2).setValue(obj[key]) }
    } else {
      sh.appendRow([key, obj[key]])
    }
  }
  log_('config', u.username, 'Update pengaturan')
  return true
}

function backupAll(token) {
  var u = requireUser_(token)
  requirePerm_(u.role, ['admin'])
  var out = { exported_at: now_(), by: u.username }
  for (var name in DB) { out[name] = readAll_(DB[name]) }
  return JSON.stringify(out)
}

function restoreData(token, jsonStr) {
  var u = requireUser_(token)
  requirePerm_(u.role, ['admin'])
  var data = JSON.parse(jsonStr)
  var ss = SpreadsheetApp.getActiveSpreadsheet()
  for (var name in DB) {
    if (!data[name]) continue
    var sh = ss.getSheetByName(name)
    if (!sh) continue
    var headers = SHEET_HEADERS[name]
    sh.clearContents()
    sh.getRange(1, 1, 1, headers.length).setValues([headers])
    data[name].forEach(function (row) {
      var vals = headers.map(function (h) { return row[h] === undefined ? '' : row[h] })
      sh.appendRow(vals)
    })
  }
  log_('restore', u.username, 'Pulihkan data dari backup')
  return true
}

function getLogs(token) {
  var u = requireUser_(token)
  requirePerm_(u.role, ['admin'])
  return readAll_(DB.LogAktivitas).reverse()
}

/* ==================== INTEGRASI GOOGLE DRIVE / PDF ==================== */

var DRIVE_STRUCTURE = ['01_TEMPLATE', '02_NOTULEN', '03_HASIL_RAPAT', '04_DOKUMENTASI', '05_LAMPIRAN', '06_TINDAK_LANJUT_OPD', '07_LAPORAN', '08_BACKUP_DATABASE']

function setConfig_(key, value) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DB.Config)
  var found = readAll_(DB.Config).filter(function (r) { return r.key === key })[0]
  if (found) {
    var vals = sh.getRange(2, 1, Math.max(0, sh.getLastRow() - 1), 2).getValues()
    for (var i = 0; i < vals.length; i++) { if (vals[i][0] === key) sh.getRange(i + 2, 2).setValue(value) }
  } else {
    sh.appendRow([key, value])
  }
  return value
}

function getConfigMap_() {
  var cfg = {}
  readAll_(DB.Config).forEach(function (r) { cfg[r.key] = r.value })
  return cfg
}

function getOrCreateFolder_(parentId, name) {
  if (parentId) {
    var parent = DriveApp.getFolderById(parentId)
    var it = parent.getFoldersByName(name)
    if (it.hasNext()) return it.next()
    return parent.createFolder(name)
  }
  var rootIt = DriveApp.getFoldersByName(name)
  if (rootIt.hasNext()) return rootIt.next()
  return DriveApp.createFolder(name)
}

function getNotulenFolder_(rootId, tanggal) {
  var yearFolder = getOrCreateFolder_(rootId, '02_NOTULEN')
  var m = String(tanggal || '').match(/^(\d{4})-(\d{2})/)
  var year = m ? m[1] : String(new Date().getFullYear())
  var monthIdx = m ? parseInt(m[2], 10) - 1 : new Date().getMonth()
  var monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
  return getOrCreateFolder_(getOrCreateFolder_(yearFolder, year).getId(), monthNames[monthIdx] || 'Januari')
}

function setupDrive(token) {
  var u = requireUser_(token)
  requirePerm_(u.role, ['admin'])
  var root = getOrCreateFolder_(null, 'SIARAT')
  DRIVE_STRUCTURE.forEach(function (name) { getOrCreateFolder_(root.getId(), name) })
  setConfig_('drive_root', root.getId())
  log_('drive', u.username, 'Buat struktur folder SIARAT di Google Drive')
  return { rootId: root.getId(), url: root.getUrl() }
}

function escapeRe_(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function generatePDF(token, notulenId) {
  var u = requireUser_(token)
  requirePerm_(u.role, ['admin', 'komisi'])
  var notulen = readAll_(DB.Notulen).filter(function (r) { return String(r.id) === String(notulenId) })[0]
  if (!notulen) throw new Error('Notulen tidak ditemukan')

  var cfg = getConfigMap_()
  var tmplId = cfg.notulen_template_id
  if (!tmplId) throw new Error('Template Notulen belum diatur. Buka Pengaturan > Integrasi Google terlebih dahulu.')

  var rootId = cfg.drive_root
  var root = rootId ? getOrCreateFolder_(rootId, 'SIARAT') : getOrCreateFolder_(null, 'SIARAT')
  if (!rootId) setConfig_('drive_root', root.getId())

  var folder = getNotulenFolder_(root.getId(), notulen.tanggal)
  var fileName = 'Notulen ' + (notulen.nomor_rapat || 'Tanpa Nomor')

  var copy = DriveApp.getFileById(tmplId).makeCopy(fileName, folder)
  var docId = copy.getId()

  var opdNames = String(notulen.opd_ids || '').split(',').map(function (s) { return String(s).trim() }).filter(function (s) { return s })
    .map(function (id) {
      var o = readAll_(DB.OPD).filter(function (x) { return String(x.id) === String(id) })[0]
      return o ? o.nama : id
    }).join('\n')

  var data = {
    'nomor_rapat': notulen.nomor_rapat,
    'tanggal': notulen.tanggal,
    'jam': notulen.jam,
    'tempat': notulen.tempat,
    'pimpinan': notulen.pimpinan,
    'peserta': notulen.peserta,
    'pokok_bahasan': notulen.pokok_bahasan,
    'jalannya_pembahasan': notulen.jalannya_pembahasan,
    'kesimpulan': notulen.kesimpulan,
    'rekomendasi': notulen.rekomendasi,
    'opd': opdNames,
    'target': notulen.target_penyelesaian,
    'institusi': cfg.institusi || ''
  }

  var body = DocumentApp.openById(docId).getBody()
  for (var k in data) {
    body.replaceText(escapeRe_('{{' + k + '}}'), data[k] || '')
  }

  var docUrl = 'https://docs.google.com/document/d/' + docId + '/edit'
  var pdfFile = folder.createFile(copy.getAs('application/pdf')).setName(fileName + '.pdf')
  var pdfUrl = pdfFile.getUrl()

  update_(DB.Notulen, notulen.id, { id: notulen.id, doc_url: docUrl, pdf_url: pdfUrl })

  var m = String(notulen.tanggal || '').match(/^(\d{4})-(\d{2})/)
  var monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
  insert_(DB.Arsip, {
    notulen_id: notulen.id,
    tipe: 'Notulen',
    nama: fileName + '.pdf',
    url: pdfUrl,
    tahun: m ? m[1] : String(new Date().getFullYear()),
    bulan: m ? monthNames[parseInt(m[2], 10) - 1] : '',
    created_by: u.username
  })

  log_('pdf', u.username, 'Generate PDF notulen ' + notulen.nomor_rapat)
  return { docUrl: docUrl, pdfUrl: pdfUrl }
}

/* ==================== DB HELPERS ==================== */

function ensureSheets_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet()
  for (var name in SHEET_HEADERS) {
    var headers = SHEET_HEADERS[name]
    var sh = ss.getSheetByName(name)
    if (!sh) {
      sh = ss.insertSheet(name)
      sh.appendRow(headers)
      sh.setFrozenRows(1)
      sh.getRange(1, 1, 1, headers.length).setBackground('#0f172a').setFontColor('#ffffff').setFontWeight('bold')
      SpreadsheetApp.flush()
    } else {
      var existing = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      var added = false
      for (var i = 0; i < headers.length; i++) {
        if (existing.indexOf(headers[i]) === -1) {
          sh.getRange(1, sh.getLastColumn() + 1).setValue(headers[i])
          existing = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
          added = true
        }
      }
      if (added) {
        sh.getRange(1, 1, 1, sh.getLastColumn()).setBackground('#0f172a').setFontColor('#ffffff').setFontWeight('bold')
        SpreadsheetApp.flush()
      }
    }
  }
  seedDefaults_()
}

function seedDefaults_() {
  if (readAll_(DB.Users).length === 0) {
    insert_(DB.Users, { username: 'admin', password: hash_('admin123'), nama: 'Administrator', role: 'admin', email: '', aktif: 'true' })
    log_('system', 'system', 'Inisialisasi database + akun admin (admin/admin123)')
  }

  seedMasterOnce_('jenis', [
    { nama: 'Rapat Dengar Pendapat (RDP)', warna: '#d97706', urutan: 1 },
    { nama: 'Rapat Internal', warna: '#2563eb', urutan: 2 },
    { nama: 'Rapat Kerja', warna: '#0d9488', urutan: 3 },
    { nama: 'Audiensi', warna: '#7c3aed', urutan: 4 },
    { nama: 'On The Spot', warna: '#dc2626', urutan: 5 },
    { nama: 'Kunjungan Kerja', warna: '#16a34a', urutan: 6 },
    { nama: 'Rapat Koordinasi', warna: '#64748b', urutan: 7 },
    { nama: 'Paripurna', warna: '#9333ea', urutan: 8 }
  ], 'm_jenis')

  seedMasterOnce_('status', STATUS_MONITORING.map(function (s, i) {
    var warna = ['#64748b', '#d97706', '#16a34a', '#dc2626'][i] || '#64748b'
    return { nama: s, warna: warna, urutan: i + 1 }
  }), 'm_status')

  seedMasterOnce_('komisi', [
    { nama: 'Komisi III', warna: '#2563eb', urutan: 1 }
  ], 'm_komisi')

  seedMasterOnce_('anggota', [
    { nama: 'Morits Librecht Tamaela, S.E', ekstra: { jabatan: 'Kordinator' } },
    { nama: 'Harry Putra Far Far, S.H', ekstra: { jabatan: 'Ketua' } },
    { nama: 'Gunawan Mochtar, S.E., M.Si', ekstra: { jabatan: 'Wakil Ketua' } },
    { nama: "Ma'ad Patty, S.H., M.H", ekstra: { jabatan: 'Sekretaris' } },
    { nama: 'Lucky Leonard Upulatu Nikyjuluw, S.Pi., M.Si', ekstra: { jabatan: 'Anggota' } },
    { nama: 'Swenly Hursepunny, A.Md', ekstra: { jabatan: 'Anggota' } },
    { nama: 'Aditya Sahuburua, S.H., M.H', ekstra: { jabatan: 'Anggota' } },
    { nama: 'Femri Tuwanakotta, S.Kom., M.H', ekstra: { jabatan: 'Anggota' } },
    { nama: 'Valentino Jones Amahorseja, S.E., M.M', ekstra: { jabatan: 'Anggota' } },
    { nama: 'Andi Rahman', ekstra: { jabatan: 'Anggota' } },
    { nama: 'Hadi Mairuhu', ekstra: { jabatan: 'Anggota' } },
    { nama: 'Nathan Palonda, S.H., M.H', ekstra: { jabatan: 'Anggota' } }
  ], 'm_anggota')

  seedOPDOnce_()

  if (readAll_(DB.Config).length === 0) {
    [['nama_app', 'SIARAT'], ['institusi', 'Dewan Perwakilan Rakyat Daerah'], ['periode', '2024-2029'], ['tahun_berjalan', String(new Date().getFullYear())]].forEach(function (c) {
      insert_(DB.Config, { key: c[0], value: c[1] })
    })
  }
}

function seedMasterOnce_(kategori, rows, flag) {
  var cfg = {}
  readAll_(DB.Config).forEach(function (r) { cfg[r.key] = r.value })
  if (cfg[flag] === '1') return

  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DB.Master)
  var lastRow = sh.getLastRow()
  if (lastRow > 1) {
    var vals = sh.getRange(2, 1, lastRow - 1, 2).getValues()
    for (var i = vals.length - 1; i >= 0; i--) {
      if (vals[i][1] === kategori) sh.deleteRow(i + 2)
    }
  }
  rows.forEach(function (r) {
    var ekstra = typeof r.ekstra === 'string' ? r.ekstra : JSON.stringify(r.ekstra || '')
    insert_(DB.Master, { kategori: kategori, nama: r.nama, warna: r.warna || '', urutan: r.urutan || '', ekstra: ekstra, aktif: 'true' })
  })
  insert_(DB.Config, { key: flag, value: '1' })
  SpreadsheetApp.flush()
}

function seedOPDOnce_() {
  var cfg = {}
  readAll_(DB.Config).forEach(function (r) { cfg[r.key] = r.value })
  if (cfg.opd_seeded === '1') return

  var opds = [['PUPR', 'Dinas Pekerjaan Umum dan Penataan Ruang'],
    ['PERKIM', 'Dinas Perumahan Rakyat dan Kawasan Permukiman'],
    ['DISKAN', 'Dinas Perikanan'],
    ['DISHUB', 'Dinas Perhubungan'],
    ['DLHP', 'Dinas Lingkungan Hidup dan Persampahan'],
    ['DPKP', 'Dinas Pertanian dan Ketahanan Pangan'],
    ['PROKOPIMDA', 'Bagian Komunikasi Pimpinan dan Protokol'],
    ['BAG. TU', 'Bagian Tata Usaha Pimpinan'],
    ['BARJAS', 'Bagian Pengadaan Barang dan Jasa'],
    ['SATPOL PP', 'Satuan Polisi Pamong Praja'],
    ['DAMKAR', 'Dinas Pemadam Kebakaran dan Penyelamatan'],
    ['BAG. ADPEM', 'Bagian Administrasi Pembangunan'],
    ['ASISTEN III', 'Asisten III']]

  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DB.OPD)
  var lastRow = sh.getLastRow()
  if (lastRow > 1) sh.deleteRows(2, lastRow - 1)
  opds.forEach(function (o) {
    insert_(DB.OPD, { kode: o[0], nama: o[1], pimpinan: '', alamat: '', email: '', telepon: '', aktif: 'true' })
  })
  insert_(DB.Config, { key: 'opd_seeded', value: '1' })
  SpreadsheetApp.flush()
}

function readMaster_(kategori) {
  var out = []
  readAll_(DB.Master).forEach(function (r) {
    if (r.kategori !== kategori) return
    var o = { id: r.id, nama: r.nama, warna: r.warna || '', urutan: r.urutan || '', aktif: String(r.aktif) }
    if (r.ekstra) {
      try {
        var e = JSON.parse(r.ekstra)
        for (var k in e) o[k] = e[k]
      } catch (err) { /* abaikan */ }
    }
    out.push(o)
  })
  return out
}

function readAll_(sheetName) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName)
  if (!sh) return []
  var lastCol = sh.getLastColumn()
  var lastRow = sh.getLastRow()
  if (lastRow <= 1) return []
  var headers = sh.getRange(1, 1, 1, lastCol).getValues()[0]
  var data = sh.getRange(2, 1, lastRow - 1, lastCol).getValues()
  var out = []
  for (var i = 0; i < data.length; i++) {
    var row = data[i]
    if (!row[0]) continue
    var o = {}
    for (var j = 0; j < headers.length; j++) {
      var h = headers[j]
      if (h === '') continue
      var v = row[j]
      o[h] = v instanceof Date ? (DATE_ONLY_COLS.indexOf(h) !== -1 ? fmtDate_(v) : fmtDT_(v)) : v
    }
    out.push(o)
  }
  return out
}

function insert_(sheetName, obj) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName)
  if (!obj.id) obj.id = Utilities.getUuid()
  if (obj.created_at === undefined) obj.created_at = now_()
  obj.updated_at = now_()
  var headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
  var row = headers.map(function (h) { var v = obj[h]; return v === undefined ? '' : v })
  sh.appendRow(row)
  return obj
}

function update_(sheetName, id, obj) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName)
  var lastRow = sh.getLastRow()
  if (lastRow <= 1) throw new Error('Data tidak ditemukan')
  var headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
  var vals = sh.getRange(2, 1, lastRow - 1, headers.length).getValues()
  for (var i = 0; i < vals.length; i++) {
    if (String(vals[i][0]) === String(id)) {
      for (var j = 0; j < headers.length; j++) {
        if (obj[headers[j]] === undefined) obj[headers[j]] = vals[i][j]
      }
      obj.updated_at = now_()
      var row = headers.map(function (h) { var v = obj[h]; return v === undefined ? '' : v })
      sh.getRange(i + 2, 1, 1, headers.length).setValues([row])
      return obj
    }
  }
  throw new Error('Data tidak ditemukan')
}

function delete_(sheetName, id) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName)
  var lastRow = sh.getLastRow()
  if (lastRow <= 1) return true
  var vals = sh.getRange(2, 1, lastRow - 1, 1).getValues()
  for (var i = 0; i < vals.length; i++) {
    if (String(vals[i][0]) === String(id)) { sh.deleteRow(i + 2); return true }
  }
  throw new Error('Data tidak ditemukan')
}

function deleteWhere_(sheetName, pred) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName)
  var lastRow = sh.getLastRow()
  if (lastRow <= 1) return
  var headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
  var vals = sh.getRange(2, 1, lastRow - 1, sh.getLastColumn()).getValues()
  var toDelete = []
  for (var i = 0; i < vals.length; i++) {
    var o = {}
    for (var j = 0; j < headers.length; j++) { if (headers[j]) o[headers[j]] = vals[i][j] }
    if (pred(o)) toDelete.push(i + 2)
  }
  for (var k = toDelete.length - 1; k >= 0; k--) sh.deleteRow(toDelete[k])
}

function log_(aksi, username, detail) {
  try {
    insert_(DB.LogAktivitas, { username: username, aksi: aksi, detail: detail, waktu: now_() })
  } catch (e) { /* abaikan */ }
}

/* ==================== UTIL ==================== */

function now_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')
}

function today_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd')
}

function fmtDate_(d) {
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd')
}

function fmtDT_(d) {
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')
}

function isOverdue_(d) {
  if (!d) return false
  var m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!m) return false
  var today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(+m[1], +m[2] - 1, +m[3]).getTime() < today.getTime()
}
