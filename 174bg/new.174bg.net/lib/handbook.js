import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import MarkdownIt from 'markdown-it'
import anchor from 'markdown-it-anchor'
import attrs from 'markdown-it-attrs'
import container from 'markdown-it-container'

export const SECTIONS = [
  { items: [['', 'Introduction']] },
  {
    title: 'Organization',
    items: [
      ['organization/departments', 'Departments'],
      ['organization/divisions', 'Divisions'],
      ['organization/roles', 'Roles'],
      ['organization/ranks', 'Ranks'],
      ['organization/command-structure', 'Command Structure'],
    ],
  },
  {
    title: 'Membership',
    items: [
      ['membership/joining-process', 'Joining Process'],
      ['membership/leave-of-absence', 'Leave of Absence'],
    ],
  },
  {
    title: 'Conduct',
    items: [
      ['conduct/rules-of-engagement', 'Rules of Engagement'],
      ['conduct/code-of-conduct', 'Code of Conduct'],
    ],
  },
  {
    title: 'Fleet',
    items: [
      ['fleet/fleet-composition', 'Fleet Composition'],
      ['fleet/gear-loadouts', 'Gear Loadouts'],
    ],
  },
]

export const PAGES = SECTIONS.flatMap((s) => s.items)
export const SLUGS = [...PAGES.map(([slug]) => slug), 'todo'] // todo is reachable and searchable but not in the menu

export const href = (slug) => (slug ? `/handbook/${slug}` : '/handbook')

const md = new MarkdownIt({ html: true, linkify: true })
  .use(attrs)
  .use(anchor, {
    slugify: (s) => s.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, ''),
    permalink: anchor.permalink.headerLink(),
  })
  .use(container, 'info', {
    render: (tokens, i) =>
      tokens[i].nesting === 1
        ? `<div class="info"><strong>${md.utils.escapeHtml(tokens[i].info.trim().slice(4).trim() || 'Info')}</strong>\n`
        : '</div>\n',
  })

const linkOpen = md.renderer.rules.link_open ?? ((tokens, i, options, env, self) => self.renderToken(tokens, i, options))
md.renderer.rules.link_open = (tokens, i, ...rest) => {
  if (/^https?:/.test(tokens[i].attrGet('href'))) {
    tokens[i].attrSet('target', '_blank')
    tokens[i].attrSet('rel', 'noreferrer')
  }
  return linkOpen(tokens, i, ...rest)
}

const text = (token) => token.children.map((t) => (t.type.endsWith('break') ? ' ' : t.content)).join('')

const cache = new Map()

// Returns { html, title, sections: [{ level, id, heading, text }] }
export function getPage(slug) {
  if (cache.has(slug)) return cache.get(slug)
  const source = readFileSync(join(process.cwd(), 'content/handbook', `${slug || 'index'}.md`), 'utf8')
  const tokens = md.parse(source, {})
  const sections = []
  tokens.forEach((token, i) => {
    if (token.type === 'heading_open') {
      sections.push({ level: Number(token.tag[1]), id: token.attrGet('id'), heading: text(tokens[i + 1]), text: '' })
    } else if (token.type === 'inline' && tokens[i - 1].type !== 'heading_open' && sections.length) {
      sections.at(-1).text += `${text(token)} `
    }
  })
  const page = { html: md.renderer.render(tokens, md.options, {}), title: sections[0].heading, sections }
  if (process.env.NODE_ENV === 'production') cache.set(slug, page)
  return page
}

export function search(query) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!terms.length) return []
  const has = (value, term) => value.toLowerCase().includes(term)
  return SLUGS.flatMap((slug) => {
    const page = getPage(slug)
    return page.sections
      .filter((s) => terms.every((t) => has(s.heading, t) || has(s.text, t)))
      .map((s) => {
        const at = Math.max(0, s.text.toLowerCase().indexOf(terms[0]) - 60)
        return {
          href: `${href(slug)}#${s.id}`,
          title: s.heading === page.title ? page.title : `${page.title}: ${s.heading}`,
          excerpt: `${at ? '…' : ''}${s.text.slice(at, at + 160).trim()}${s.text.length > at + 160 ? '…' : ''}`,
          score: terms.filter((t) => has(s.heading, t)).length,
        }
      })
  }).sort((a, b) => b.score - a.score)
}
