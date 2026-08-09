/**
 * Monitoring Tindak Lanjut Rapat
 * Backend Google Apps Script (V8) - Database: Google Sheets
 *
 * Cara pakai:
 * 1. Buka script.google.com -> New project
 * 2. Tempel isi file ini di Code.gs
 * 3. Tempel Index.html, Style.html, Script.html sebagai file HTML
 * 4. Tempel appsscript.json sebagai manifest
 * 5. Deploy -> New deployment -> Web app -> jalankan sebagai diri sendiri / user
 */

var SHEET_TL = 'TindakLanjut'
var SHEET_HISTORY = 'History'

var COLUMNS = [
  'id', 'nama_rapat', 'tanggal_rapat', 'judul', 'deskripsi',
  'pic', 'unit_kerja', 'deadline', 'prioritas', 'status', 'progress',
  'catatan', 'created_at', 'updated_at', 'created_by', 'updated_by'
]

var STATUS_OPTIONS = ['Belum Mulai', 'On Progress', 'Selesai', 'Ditunda']
var PRIORITAS_OPTIONS = ['Tinggi', 'Sedang', 'Rendah']

function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Monitoring Tindak Lanjut Rapat')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent()
}

function getCurrentUser() {
  var email = Session.getActiveUser().getEmail()
  return email || 'anonymous'
}

/**
 * Inisialisasi sheet jika belum ada, lalu kembalikan objek sheet.
 */
function ensureSheets_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet()

  var tl = ss.getSheetByName(SHEET_TL)
  if (!tl) {
    tl = ss.insertSheet(SHEET_TL)
    tl.appendRow(COLUMNS)
    tl.setFrozenRows(1)
    var headerRange = tl.getRange(1, 1, 1, COLUMNS.length)
    headerRange.setBackground('#1e293b').setFontColor('#ffffff').setFontWeight('bold')
    tl.setColumnWidth(1, 100)
    tl.setColumnWidth(4, 300)
    tl.setColumnWidth(5, 220)

    var statusCol = COLUMNS.indexOf('status') + 1
    var priorCol = COLUMNS.indexOf('prioritas') + 1
    var valStatus = SpreadsheetApp.newDataValidation().requireValueInList(STATUS_OPTIONS, true).build()
    var valPrior = SpreadsheetApp.newDataValidation().requireValueInList(PRIORITAS_OPTIONS, true).build()
    tl.getRange(2, statusCol, 500, 1).setDataValidation(valStatus)
    tl.getRange(2, priorCol, 500, 1).setDataValidation(valPrior)
  }

  var hist = ss.getSheetByName(SHEET_HISTORY)
  if (!hist) {
    hist = ss.insertSheet(SHEET_HISTORY)
    hist.appendRow(['id', 'aksi', 'keterangan', 'oleh', 'waktu'])
    hist.getRange(1, 1, 1, 5).setBackground('#1e293b').setFontColor('#ffffff').setFontWeight('bold')
  }

  return { tl: tl, hist: hist }
}

function getMeta() {
  return {
    statuses: STATUS_OPTIONS,
    prioritas: PRIORITAS_OPTIONS,
    user: getCurrentUser(),
    timezone: Session.getScriptTimeZone()
  }
}

/* ============ READ ============ */

function getTindakLanjut() {
  var sheets = ensureSheets_()
  var sheet = sheets.tl
  var lastRow = sheet.getLastRow()
  if (lastRow <= 1) return []
  var values = sheet.getRange(2, 1, lastRow - 1, COLUMNS.length).getValues()
  var result = []
  for (var i = 0; i < values.length; i++) {
    var row = values[i]
    if (!row[0]) continue
    var item = {}
    for (var j = 0; j < COLUMNS.length; j++) {
      item[COLUMNS[j]] = j === 2 || j === 7 ? fmtDate_(row[j]) : row[j]
    }
    result.push(item)
  }
  return result
}

function getHistory(id) {
  var sheets = ensureSheets_()
  var sheet = sheets.hist
  var lastRow = sheet.getLastRow()
  if (lastRow <= 1) return []
  var values = sheet.getRange(2, 1, lastRow - 1, 5).getValues()
  var result = []
  for (var i = 0; i < values.length; i++) {
    if (values[i][0] === id) {
      result.push({ aksi: values[i][1], keterangan: values[i][2], oleh: values[i][3], waktu: values[i][4] })
    }
  }
  result.reverse()
  return result
}

function getStats() {
  var items = getTindakLanjut()
  var stats = { total: items.length, selesai: 0, onProgress: 0, belumMulai: 0, terlambat: 0 }
  for (var i = 0; i < items.length; i++) {
    var it = items[i]
    if (it.status === 'Selesai') stats.selesai++
    else if (it.status === 'On Progress') stats.onProgress++
    else if (it.status === 'Belum Mulai') stats.belumMulai++
    if (it.status !== 'Selesai' && isOverdue_(it.deadline)) stats.terlambat++
  }
  return stats
}

/* ============ WRITE ============ */

function addTindakLanjut(data) {
  var sheets = ensureSheets_()
  var now = timestamp_()
  var user = getCurrentUser()
  var id = Utilities.getUuid()
  var row = [
    id,
    data.nama_rapat || '',
    parseDate_(data.tanggal_rapat),
    data.judul || '',
    data.deskripsi || '',
    data.pic || '',
    data.unit_kerja || '',
    parseDate_(data.deadline),
    data.prioritas || 'Sedang',
    data.status || 'Belum Mulai',
    Number(data.progress) || 0,
    data.catatan || '',
    now,
    now,
    user,
    ''
  ]
  sheets.tl.appendRow(row)
  logHistory_(sheets.hist, id, 'Dibuat', 'Tindak lanjut baru: ' + (data.judul || ''), user)
  return id
}

function updateTindakLanjut(item) {
  var sheets = ensureSheets_()
  var sheet = sheets.tl
  var lastRow = sheet.getLastRow()
  if (lastRow <= 1) throw new Error('Data tidak ditemukan')
  var values = sheet.getRange(2, 1, lastRow - 1, COLUMNS.length).getValues()
  var now = timestamp_()
  var user = getCurrentUser()
  for (var i = 0; i < values.length; i++) {
    if (values[i][0] === item.id) {
      var prev = {}
      for (var j = 0; j < COLUMNS.length; j++) prev[COLUMNS[j]] = values[i][j]
      var changes = describeChanges_(prev, item)
      var newRow = [
        item.id,
        item.nama_rapat || '',
        parseDate_(item.tanggal_rapat),
        item.judul || '',
        item.deskripsi || '',
        item.pic || '',
        item.unit_kerja || '',
        parseDate_(item.deadline),
        item.prioritas || 'Sedang',
        item.status || 'Belum Mulai',
        Number(item.progress) || 0,
        item.catatan || '',
        prev.created_at || now,
        now,
        prev.created_by || user,
        user
      ]
      sheet.getRange(i + 2, 1, 1, COLUMNS.length).setValues([newRow])
      if (changes) logHistory_(sheets.hist, item.id, 'Diperbarui', changes, user)
      return true
    }
  }
  throw new Error('Data tidak ditemukan')
}

function deleteTindakLanjut(id) {
  var sheets = ensureSheets_()
  var sheet = sheets.tl
  var lastRow = sheet.getLastRow()
  if (lastRow <= 1) throw new Error('Data tidak ditemukan')
  var values = sheet.getRange(2, 1, lastRow - 1, COLUMNS.length).getValues()
  for (var i = 0; i < values.length; i++) {
    if (values[i][0] === id) {
      sheet.deleteRow(i + 2)
      logHistory_(sheets.hist, id, 'Dihapus', 'Tindak lanjut dihapus', getCurrentUser())
      return true
    }
  }
  throw new Error('Data tidak ditemukan')
}

function updateProgress(id, progress) {
  var sheets = ensureSheets_()
  var sheet = sheets.tl
  var lastRow = sheet.getLastRow()
  if (lastRow <= 1) throw new Error('Data tidak ditemukan')
  var values = sheet.getRange(2, 1, lastRow - 1, COLUMNS.length).getValues()
  for (var i = 0; i < values.length; i++) {
    if (values[i][0] === id) {
      var now = timestamp_()
      var user = getCurrentUser()
      var prevProgress = values[i][COLUMNS.indexOf('progress')]
      sheet.getRange(i + 2, COLUMNS.indexOf('progress') + 1).setValue(Number(progress) || 0)
      sheet.getRange(i + 2, COLUMNS.indexOf('updated_at') + 1).setValue(now)
      sheet.getRange(i + 2, COLUMNS.indexOf('updated_by') + 1).setValue(user)
      if (String(prevProgress) !== String(progress)) {
        logHistory_(sheets.hist, id, 'Progress', 'Progress ' + prevProgress + '% -> ' + progress + '%', user)
      }
      return true
    }
  }
  throw new Error('Data tidak ditemukan')
}

/* ============ EXPORT ============ */

function exportCsv() {
  var items = getTindakLanjut()
  if (!items.length) return 'Belum ada data'
  var cols = ['nama_rapat', 'tanggal_rapat', 'judul', 'pic', 'unit_kerja', 'deadline', 'prioritas', 'status', 'progress']
  var lines = [cols.join(',')]
  for (var i = 0; i < items.length; i++) {
    var it = items[i]
    var vals = cols.map(function (c) { return '"' + String(it[c] == null ? '' : it[c]).replace(/"/g, '""') + '"' })
    lines.push(vals.join(','))
  }
  return lines.join('\n')
}

/* ============ HELPERS ============ */

function timestamp_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')
}

function fmtDate_(d) {
  if (!d) return ''
  if (d instanceof Date) {
    var y = d.getFullYear()
    var m = ('0' + (d.getMonth() + 1)).slice(-2)
    var day = ('0' + d.getDate()).slice(-2)
    return y + '-' + m + '-' + day
  }
  return String(d).slice(0, 10)
}

function parseDate_(s) {
  if (!s) return null
  var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!m) return null
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
}

function isOverdue_(d) {
  var s = fmtDate_(d)
  var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!m) return false
  var deadline = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  var today = new Date()
  today.setHours(0, 0, 0, 0)
  return deadline.getTime() < today.getTime()
}

function describeChanges_(prev, curr) {
  var fields = ['nama_rapat', 'tanggal_rapat', 'judul', 'deskripsi', 'pic', 'unit_kerja', 'deadline', 'prioritas', 'status', 'progress', 'catatan']
  var parts = []
  for (var i = 0; i < fields.length; i++) {
    var f = fields[i]
    var a = prev[f] == null ? '' : String(prev[f])
    var b = curr[f] == null ? '' : String(curr[f])
    if (a !== b) {
      parts.push(f + ': ' + a + ' -> ' + b)
    }
  }
  return parts.length ? parts.join('; ') : ''
}

function logHistory_(histSheet, id, aksi, keterangan, oleh) {
  histSheet.appendRow([id, aksi, keterangan || '', oleh || '', timestamp_()])
}
