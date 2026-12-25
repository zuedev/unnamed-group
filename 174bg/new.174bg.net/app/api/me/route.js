import { getSession } from '@/lib/session'

export async function GET() {
  const session = await getSession()
  const headers = { 'Cache-Control': 'no-store' }
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401, headers })
  return Response.json({ id: session.sub, username: session.username }, { headers })
}
