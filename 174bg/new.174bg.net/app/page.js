import Link from 'next/link'
import { getSession } from '@/lib/session'

export default async function Home() {
  const session = await getSession()
  return (
    <>
      <p className="notice">This site is under construction, bear with us!</p>
      <div className="hero">
        <img src="/images/logo/logo.png" alt="174th Battle Group logo" width="100" height="100" />
        <div>
          <h1>174th Battle Group</h1>
          <p className="tagline">The "Red Right Hand" of the UEE</p>
        </div>
      </div>

      <p>
        We're a Star Citizen organisation focused on structured play, small-team tactics, and distributed
        operations, aiming to provide a rich and varied experience for our members.
      </p>
      <p>
        Our bigger sessions are held on Saturdays around 17-18:00 UTC and usually last 4 hours. We also run
        smaller weekday sessions using an "on call" system. Members are expected to attend at least one bigger
        session every two weeks, though real life comes first and we will work around schedules.
      </p>
      <p>
        We welcome anyone interested in joining, regardless of experience. New members must be respectful,
        professional, and follow our <Link href="/handbook/conduct/code-of-conduct">code of conduct</Link>. They
        should either know Star Citizen and its mechanics or be willing to learn and improve.
      </p>
      <p>
        If you're interested in joining the 174th Battle Group, reach out through our Discord server below. We
        look forward to welcoming you and working together toward our goals in the 'verse.
      </p>

      <ul>
        <li><a href="/discord">Discord</a></li>
        <li><Link href="/handbook">Handbook</Link></li>
        <li><Link href="/manager">Manager</Link></li>
        <li><Link href="/secret" prefetch={false}>Secret page</Link></li>
      </ul>
      <p>
        {session ? `Signed in as ${session.username}.` : <a href="/auth/login">Sign in with Discord</a>}
      </p>
      <p className="motto">Expose. Exploit. Erase.</p>
    </>
  )
}
