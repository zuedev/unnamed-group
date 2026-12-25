import Link from 'next/link'
import './globals.css'

export const metadata = {
  title: { default: '174th Battle Group - Star Citizen Military Organization', template: '%s - 174th Battle Group' },
  description: 'The "Red Right Hand" of the UEE',
  icons: '/images/logo/logo_icon.png',
}

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <nav>
            <Link href="/">174th Battle Group</Link>
            <Link href="/handbook">Handbook</Link>
            <Link href="/manager">Manager</Link>
            <a href="/discord">Discord</a>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  )
}
