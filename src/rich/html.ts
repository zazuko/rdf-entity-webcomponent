import { parseDocument } from 'htmlparser2'
import { isCDATA, isTag, isText } from 'domhandler'
import type { ChildNode } from 'domhandler'
import type { RichNode, Tag } from './features.ts'

/** HTML elements, and the tag they are rendered as */
const TAGS: Record<string, Tag> = {
  p: 'p',
  div: 'div',
  section: 'div',
  article: 'div',
  header: 'div',
  footer: 'div',
  main: 'div',
  aside: 'div',
  nav: 'div',
  figure: 'div',
  figcaption: 'div',
  address: 'div',
  br: 'br',
  strong: 'strong',
  b: 'strong',
  em: 'em',
  i: 'em',
  del: 'del',
  s: 'del',
  strike: 'del',
  a: 'a',
  code: 'code',
  kbd: 'code',
  samp: 'code',
  pre: 'pre',
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  h6: 'h6',
  ul: 'ul',
  ol: 'ol',
  li: 'li',
  blockquote: 'blockquote',
  img: 'img',
  hr: 'hr',
  table: 'table',
  thead: 'thead',
  tbody: 'tbody',
  tfoot: 'tbody',
  tr: 'tr',
  th: 'th',
  td: 'td'
}

/** Elements that are dropped with their content */
const DROPPED = new Set([
  'script', 'style', 'template', 'iframe', 'object', 'embed', 'noscript',
  'head', 'title', 'svg', 'math', 'textarea', 'select'
])

function convertNodes (nodes: ChildNode[]): RichNode[] {
  return nodes.flatMap(convertNode)
}

function convertNode (node: ChildNode): RichNode[] {
  if (isText(node)) {
    return [{ type: 'text', value: node.data }]
  }
  if (isCDATA(node)) {
    return convertNodes(node.children)
  }
  if (!isTag(node)) {
    // comments, processing instructions, …
    return []
  }

  // In XML, use the local name (e.g. `xhtml:strong` → `strong`)
  const name = node.name.split(':').pop()!.toLowerCase()
  if (DROPPED.has(name)) {
    return []
  }
  const children = convertNodes(node.children)
  const tag = TAGS[name]
  if (!tag) {
    // Other elements (span, font, custom XML elements, …) are reduced to their content
    return children
  }

  const attributes: Record<string, string> = {}
  for (const attribute of ['href', 'src', 'alt', 'title']) {
    if (node.attribs[attribute]) {
      attributes[attribute] = node.attribs[attribute]
    }
  }
  return [{
    type: 'element',
    tag,
    children,
    ...(Object.keys(attributes).length > 0 && { attributes })
  }]
}

/**
 * Parses HTML into a safe rich tree.
 */
function parseHtml (value: string): RichNode[] {
  return convertNodes(parseDocument(value).children)
}

/**
 * Parses XML into a safe rich tree: XHTML elements are rendered like HTML
 * (by local name), other elements are reduced to their content.
 */
function parseXml (value: string): RichNode[] {
  return convertNodes(parseDocument(value, { xmlMode: true }).children)
}

export { parseHtml, parseXml }
