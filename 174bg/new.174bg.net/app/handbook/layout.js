import Form from 'next/form'
import NavLink from '@/components/NavLink'
import { SECTIONS, href } from '@/lib/handbook'

export const metadata = {
  title: { default: 'Handbook', template: '%s - 174th Battle Group Handbook' },
  description: 'A guide for members of the 174th Battle Group community.',
}

export default function HandbookLayout({ children }) {
  return (
    <div className="docs">
      <nav aria-label="Handbook">
        <Form action="/handbook/search">
          <input type="search" name="q" placeholder="Search handbook" aria-label="Search handbook" required />
          <button>Search</button>
        </Form>
        {SECTIONS.map(({ title, items }) => (
          <div key={title ?? ''}>
            {title && <strong>{title}</strong>}
            <ul>
              {items.map(([slug, label]) => (
                <li key={slug}><NavLink href={href(slug)}>{label}</NavLink></li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <article>{children}</article>
    </div>
  )
}
