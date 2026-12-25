import { cache } from 'react'
import { getSession } from '@/lib/session'

export const PB_URL = 'https://db.174bg.net'

export async function pb(path, { token, body, method = body ? 'POST' : 'GET' } = {}) {
  const res = await fetch(`${PB_URL}/api/collections/${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: token }) },
    body: body && JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const fields = Object.entries(data?.data ?? {}).map(([field, e]) => `${field}: ${e.message}`)
    const message = [data?.message || `Database returned ${res.status}`, ...fields].join(' ')
    throw Object.assign(new Error(message), { status: res.status })
  }
  return data
}

// The signed-in member's current record, or null if they need to sign in.
export const getMember = cache(async () => {
  const token = (await getSession())?.pb
  if (!token) return null
  try {
    const { record } = await pb('members/auth-refresh', { token, method: 'POST' })
    return { token, record }
  } catch (err) {
    if ([401, 403, 404].includes(err.status)) return null
    throw err
  }
})
