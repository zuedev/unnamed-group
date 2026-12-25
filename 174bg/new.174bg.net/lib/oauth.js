export const authCookie = { httpOnly: true, secure: true, sameSite: 'lax', path: '/auth', maxAge: 600 }

export function redirectUri(request) {
  const h = request.headers
  const host = h.get('x-forwarded-host') ?? h.get('host')
  const proto = h.get('x-forwarded-proto')?.split(',')[0] ?? 'http'
  return `${proto}://${host}/auth/callback`
}
