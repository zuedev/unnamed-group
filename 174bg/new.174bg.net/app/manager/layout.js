import NavLink from '@/components/NavLink'
import { getSession } from '@/lib/session'

export const metadata = { title: 'Manager' }

export default async function ManagerLayout({ children }) {
  const signedIn = Boolean(await getSession())
  return (
    <>
      {signedIn && (
        <nav className="tabs" aria-label="Manager">
          <NavLink href="/manager">Overview</NavLink>
          <NavLink href="/manager/preferences">Role Preferences</NavLink>
          <NavLink href="/manager/oncall">On-Call Schedule</NavLink>
          <NavLink href="/manager/ledger">Ledger</NavLink>
          <form action="/auth/logout" method="post"><button>Sign out</button></form>
        </nav>
      )}
      {children}
    </>
  )
}
