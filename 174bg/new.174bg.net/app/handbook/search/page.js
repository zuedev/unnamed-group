import Link from 'next/link'
import { search } from '@/lib/handbook'

export const metadata = { title: 'Search' }

export default async function Search({ searchParams }) {
  const q = [(await searchParams).q ?? ''].flat()[0]
  const results = search(q)
  return (
    <>
      <h1>Search</h1>
      <p>{results.length} {results.length === 1 ? 'result' : 'results'} for “{q}”</p>
      {results.map((r) => (
        <p key={r.href}>
          <Link href={r.href}>{r.title}</Link><br />
          {r.excerpt}
        </p>
      ))}
    </>
  )
}
