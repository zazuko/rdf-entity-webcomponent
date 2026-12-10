/**
 * The kinds of items that can be rendered in rich literals (Markdown, HTML, XML).
 * Items that are not allowed are rendered as plain text.
 */
export const FEATURES = [
  'strong',
  'emphasis',
  'strikethrough',
  'link',
  'break',
  'code',
  'codeblock',
  'heading',
  'list',
  'blockquote',
  'image',
  'table',
  'rule'
] as const

export type Feature = typeof FEATURES[number]

/** Bold, emphasis, links and line breaks */
export const DEFAULT_FEATURES: Feature[] = ['strong', 'emphasis', 'link', 'break']

export function isFeature (value: string): value is Feature {
  return (FEATURES as readonly string[]).includes(value)
}

export type Tag =
  | 'p' | 'div' | 'br' | 'strong' | 'em' | 'del' | 'a' | 'code' | 'pre'
  | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  | 'ul' | 'ol' | 'li' | 'blockquote' | 'img' | 'hr'
  | 'table' | 'thead' | 'tbody' | 'tr' | 'th' | 'td'

/**
 * A safe intermediate tree: only the tags above can be rendered,
 * and only `href`, `src`, `alt` and `title` attributes are kept.
 */
export type RichNode =
  | { type: 'text', value: string }
  | { type: 'element', tag: Tag, attributes?: { href?: string, src?: string, alt?: string, title?: string }, children: RichNode[] }

/** The feature needed to render each tag (`p` and `div` are always allowed) */
export const FEATURE_OF_TAG: Record<Tag, Feature | undefined> = {
  p: undefined,
  div: undefined,
  br: 'break',
  strong: 'strong',
  em: 'emphasis',
  del: 'strikethrough',
  a: 'link',
  code: 'code',
  pre: 'codeblock',
  h1: 'heading',
  h2: 'heading',
  h3: 'heading',
  h4: 'heading',
  h5: 'heading',
  h6: 'heading',
  ul: 'list',
  ol: 'list',
  li: 'list',
  blockquote: 'blockquote',
  img: 'image',
  hr: 'rule',
  table: 'table',
  thead: 'table',
  tbody: 'table',
  tr: 'table',
  th: 'table',
  td: 'table'
}
