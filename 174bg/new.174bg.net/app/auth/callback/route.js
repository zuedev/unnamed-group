import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { authCookie, redirectUri } from '@/lib/oauth'
import { pb } from '@/lib/pocketbase'
import { createSession } from '@/lib/session'

export async function GET(request) {
  const params = request.nextUrl.searchParams
  const jar = await cookies()
  const state = jar.get('oauth_state')?.value
  const codeVerifier = jar.get('oauth_verifier')?.value
  const to = jar.get('oauth_to')?.value === '/secret' ? '/secret' : '/manager'
  for (const name of ['oauth_state', 'oauth_verifier', 'oauth_to']) jar.set(name, '', { ...authCookie, maxAge: 0 })

  if (!state || !codeVerifier || params.get('state') !== state) {
    return new Response('Invalid or expired sign-in attempt. Please try again.', { status: 400 })
  }
  if (params.get('error') === 'access_denied') redirect('/')
  const code = params.get('code')
  if (!code) return new Response('Missing authorization code.', { status: 400 })

  try {
    // The member database exchanges the code with Discord, using its own credentials.
    const { token, meta } = await pb('members/auth-with-oauth2', {
      body: { provider: 'discord', code, codeVerifier, redirectURL: redirectUri(request) },
    })
    await createSession({ id: meta.id, username: meta.username }, token)
  } catch (err) {
    console.error('Sign-in failed:', err.message)
    return new Response('Sign-in failed. Please try again. If you are not a member yet, join our Discord first.', {
      status: err.status >= 400 && err.status < 500 ? 403 : 502,
    })
  }
  redirect(to)
}
