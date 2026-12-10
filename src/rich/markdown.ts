import { Lexer } from 'marked'
import type { Token, Tokens } from 'marked'
import type { RichNode, Tag } from './features.ts'

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' '
}

/**
 * Decodes the character references Markdown allows in text (`&amp;`, `&#38;`, `&#x26;`, …).
 */
function decodeEntities (value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (match, entity: string) => {
    if (entity[0] === '#') {
      const codePoint = entity[1].toLowerCase() === 'x'
        ? parseInt(entity.slice(2), 16)
        : parseInt(entity.slice(1), 10)
      return codePoint > 0 && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : match
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match
  })
}

const text = (value: string): RichNode => ({ type: 'text', value })
const element = (tag: Tag, children: RichNode[], attributes?: Record<string, string | undefined>): RichNode => ({
  type: 'element',
  tag,
  children,
  ...(attributes && { attributes: Object.fromEntries(Object.entries(attributes).filter(([, v]) => v)) })
})

function convertTokens (tokens: Token[] | undefined): RichNode[] {
  return (tokens ?? []).flatMap(convertToken)
}

function convertToken (token: Token): RichNode[] {
  switch (token.type) {
    case 'paragraph':
      return [element('p', convertTokens(token.tokens))]
    case 'text':
      return token.tokens ? convertTokens(token.tokens) : [text(decodeEntities(token.text))]
    case 'escape':
      return [text(token.text)]
    case 'strong':
      return [element('strong', convertTokens(token.tokens))]
    case 'em':
      return [element('em', convertTokens(token.tokens))]
    case 'del':
      return [element('del', convertTokens(token.tokens))]
    case 'codespan':
      return [element('code', [text(token.text)])]
    case 'br':
      return [element('br', [])]
    case 'link':
      return [element('a', convertTokens(token.tokens), { href: token.href, title: token.title ?? undefined })]
    case 'image':
      return [element('img', [], { src: token.href, alt: token.text, title: token.title ?? undefined })]
    case 'heading':
      return [element(`h${Math.min(Math.max(token.depth, 1), 6)}` as Tag, convertTokens(token.tokens))]
    case 'code':
      return [element('pre', [text(token.text)])]
    case 'blockquote':
      return [element('blockquote', convertTokens(token.tokens))]
    case 'list': {
      const list = token as Tokens.List
      return [element(list.ordered ? 'ol' : 'ul', list.items.map(item => element('li', convertTokens(item.tokens))))]
    }
    case 'checkbox':
      return [text(token.checked ? '☑ ' : '☐ ')]
    case 'table': {
      const table = token as Tokens.Table
      const cell = (tag: 'th' | 'td') => (c: Tokens.TableCell) => element(tag, convertTokens(c.tokens))
      return [element('table', [
        element('thead', [element('tr', table.header.map(cell('th')))]),
        element('tbody', table.rows.map(row => element('tr', row.map(cell('td')))))
      ])]
    }
    case 'hr':
      return [element('hr', [])]
    case 'html':
      // Raw HTML is displayed as text
      return [text(token.text)]
    case 'space':
    case 'def':
      return []
    default:
      return 'tokens' in token && Array.isArray(token.tokens)
        ? convertTokens(token.tokens)
        : [text(token.raw)]
  }
}

/**
 * Parses GitHub flavored Markdown into a safe rich tree.
 * Single line breaks are kept, as in GitHub comments.
 */
function parseMarkdown (markdown: string): RichNode[] {
  return convertTokens(Lexer.lex(markdown, { gfm: true, breaks: true }))
}

export { parseMarkdown, convertTokens, decodeEntities }
