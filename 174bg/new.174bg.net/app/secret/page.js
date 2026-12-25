import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'

export default async function Secret() {
  const session = await getSession()
  if (!session) redirect('/auth/login?to=secret')
  return (
    <>
      <h1>Secret page</h1>
      <dl>
        <dt>Discord ID</dt>
        <dd>{session.sub}</dd>
        <dt>Username</dt>
        <dd>{session.username}</dd>
      </dl>
      <form action="/auth/logout" method="post">
        <button>Sign out</button>
      </form>
      <p><a href="/">Home</a></p>
    </>
  )
}
