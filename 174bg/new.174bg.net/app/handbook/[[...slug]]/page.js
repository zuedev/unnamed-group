import Link from 'next/link'
import { PAGES, SLUGS, getPage, href } from '@/lib/handbook'

export const dynamicParams = false

export const generateStaticParams = () => SLUGS.map((slug) => ({ slug: slug ? slug.split('/') : [] }))

const read = async (params) => ((await params).slug ?? []).join('/')

export async function generateMetadata({ params }) {
  const slug = await read(params)
  return slug ? { title: getPage(slug).title } : {}
}

export default async function HandbookPage({ params }) {
  const slug = await read(params)
  const { html, sections } = getPage(slug)
  const outline = sections.filter((s) => s.level === 2 || s.level === 3)
  const index = PAGES.findIndex(([s]) => s === slug)
  const previous = PAGES[index - 1]
  const next = index >= 0 && PAGES[index + 1]
  return (
    <>
      {outline.length > 1 && (
        <details>
          <summary>On this page</summary>
          <ul>
            {outline.map((s) => (
              <li key={s.id} className={`level-${s.level}`}><a href={`#${s.id}`}>{s.heading}</a></li>
            ))}
          </ul>
        </details>
      )}
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <nav className="pager" aria-label="Previous and next page">
        {previous && <Link href={href(previous[0])}>← {previous[1]}</Link>}
        {next && <Link href={href(next[0])}>{next[1]} →</Link>}
      </nav>
    </>
  )
}
