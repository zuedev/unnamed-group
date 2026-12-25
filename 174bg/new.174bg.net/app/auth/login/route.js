import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { authCookie, redirectUri } from '@/lib/oauth'
import { pb } from '@/lib/pocketbase'

export async function GET(request) {
  const clientId = process.env.DISCORD_CLIENT_ID
  let provider
  try {
    if (!clientId) throw new Error('DISCORD_CLIENT_ID is not set')
    const { oauth2 } = await pb('members/auth-methods')
    provider = oauth2.providers.find((p) => p.name === 'discord')
    if (!provider) throw new Error('Discord provider not found')
  } catch (err) {
    console.error('Sign-in unavailable:', err.message)
    return new Response('Sign-in is unavailable right now. Please try again later.', { status: 502 })
  }

  const jar = await cookies()
  jar.set('oauth_state', provider.state, authCookie)
  jar.set('oauth_verifier', provider.codeVerifier, authCookie)
  jar.set('oauth_to', request.nextUrl.searchParams.get('to') === 'secret' ? '/secret' : '/manager', authCookie)

  const url = new URL(provider.authURL)
  // Must be the same Discord application the member database uses, or its code exchange will fail.
  url.searchParams.set('client_id', clientId)
  url.searchParams.set('redirect_uri', redirectUri(request))
  redirect(url.href)
}
