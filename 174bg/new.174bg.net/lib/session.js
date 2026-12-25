import { hkdfSync } from 'node:crypto'
import { cookies } from 'next/headers'
import { EncryptJWT, jwtDecrypt } from 'jose'

const COOKIE = 'session'
const TTL = 60 * 60

// Trade-off: deriving the key avoids another env var, but rotating DISCORD_CLIENT_SECRET signs everyone out, and leaking it lets an attacker forge sessions.
function key() {
  const secret = process.env.DISCORD_CLIENT_SECRET
  if (!secret) throw new Error('DISCORD_CLIENT_SECRET is not set')
  return new Uint8Array(hkdfSync('sha256', secret, '', 'session-cookie-v1', 32))
}

export async function createSession({ id, username }, pb) {
  const token = await new EncryptJWT({ username, pb })
    .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
    .setSubject(id)
    .setIssuedAt()
    .setExpirationTime(`${TTL}s`)
    .encrypt(key())
  const jar = await cookies()
  jar.set(COOKIE, token, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: TTL })
}

export async function getSession() {
  const token = (await cookies()).get(COOKIE)?.value
  if (!token) return null
  const k = key()
  try {
    const { payload } = await jwtDecrypt(token, k, {
      keyManagementAlgorithms: ['dir'],
      contentEncryptionAlgorithms: ['A256GCM'],
      requiredClaims: ['sub', 'username', 'pb', 'iat', 'exp'],
    })
    return payload
  } catch {
    return null
  }
}

export async function clearSession() {
  const jar = await cookies()
  jar.set(COOKIE, '', { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 0 })
}
