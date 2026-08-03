// Helper untuk mendapatkan access token Google dari Service Account
// menggunakan Web Crypto (RS256 / PKCS8) - tanpa dependency eksternal.

export interface ServiceAccount {
  client_email: string
  private_key: string
  token_uri?: string
}

const SCOPES = [
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/documents',
  'https://www.googleapis.com/auth/spreadsheets',
].join(' ')

function base64Url(str: string): string {
  let binary = ''
  for (let i = 0; i < str.length; i++) binary += String.fromCharCode(str.charCodeAt(i))
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlBytes(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function signJwt(header: object, claims: object, privateKeyPem: string): Promise<string> {
  const enc = new TextEncoder()
  const unsigned = `${base64Url(JSON.stringify(header))}.${base64Url(JSON.stringify(claims))}`

  const pemBody = privateKeyPem
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '')

  const binary = atob(pemBody)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)

  const key = await crypto.subtle.importKey(
    'pkcs8',
    bytes.buffer as ArrayBuffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign({ name: 'RSASSA-PKCS1-v1_5' }, key, enc.encode(unsigned))
  return `${unsigned}.${base64UrlBytes(new Uint8Array(signature))}`
}

export async function getGoogleAccessToken(sa: ServiceAccount): Promise<string> {
  const tokenUri = sa.token_uri || 'https://oauth2.googleapis.com/token'
  const now = Math.floor(Date.now() / 1000)

  const jwt = await signJwt(
    { alg: 'RS256', typ: 'JWT' },
    { iss: sa.client_email, scope: SCOPES, aud: tokenUri, iat: now, exp: now + 3600 },
    sa.private_key,
  )

  const res = await fetch(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${encodeURIComponent(jwt)}`,
  })
  const json = await res.json()
  if (!res.ok) {
    throw new Error(`Google token error: ${JSON.stringify(json)}`)
  }
  return json.access_token as string
}
