import type { NamedNode, Term } from '@rdfjs/types'
import rdf from '../rdf-ext.ts'
import type { Feature } from './features.ts'

/**
 * Configuration of a rich literal format (Markdown, …).
 */
export interface FormatOptions {
  /** Disabled by default */
  enabled: boolean
  /** Literals with one of these datatypes are rendered */
  datatypes: Term[]
  /** Render literals of any datatype */
  anyDatatype?: boolean
  /** Literal values of these properties are rendered, whatever their datatype */
  properties: Term[]
  /** The kinds of items that are rendered; the others are displayed as text */
  features: Feature[]
}

/**
 * Datatypes commonly used for Markdown literals.
 */
export const DEFAULT_MARKDOWN_DATATYPES: NamedNode[] = [
  // IANA media type, as an IRI
  rdf.namedNode('https://www.iana.org/assignments/media-types/text/markdown'),
  // W3C IANA media types vocabulary (used by Solid)
  rdf.namedNode('http://www.w3.org/ns/iana/media-types/text/markdown#Resource'),
  // OntoWiki
  rdf.namedNode('http://ns.ontowiki.net/SysOnt/Markdown')
]

/**
 * Datatypes commonly used for HTML literals.
 */
export const DEFAULT_HTML_DATATYPES: NamedNode[] = [
  rdf.namedNode('http://www.w3.org/1999/02/22-rdf-syntax-ns#HTML'),
  rdf.namedNode('https://www.iana.org/assignments/media-types/text/html'),
  rdf.namedNode('http://www.w3.org/ns/iana/media-types/text/html#Resource')
]

/**
 * Datatypes commonly used for XML literals.
 */
export const DEFAULT_XML_DATATYPES: NamedNode[] = [
  rdf.namedNode('http://www.w3.org/1999/02/22-rdf-syntax-ns#XMLLiteral'),
  rdf.namedNode('https://www.iana.org/assignments/media-types/application/xml'),
  rdf.namedNode('http://www.w3.org/ns/iana/media-types/application/xml#Resource')
]

export type FormatName = 'Markdown' | 'HTML' | 'XML'

/**
 * Tells whether a term is a literal to render with the given format,
 * because of its datatype or property (`explicit`), or because any datatype is allowed.
 */
export function matchesFormat (
  term: Term,
  property: Term | undefined,
  format: FormatOptions | undefined,
  { explicitOnly = false } = {}
): boolean {
  if (!format?.enabled || term.termType !== 'Literal') {
    return false
  }
  if (format.datatypes.some(datatype => datatype.equals(term.datatype))) {
    return true
  }
  if (property !== undefined && format.properties.some(p => p.equals(property))) {
    return true
  }
  return !explicitOnly && format.anyDatatype === true
}

/**
 * Selects the format to render a literal with. A format selected by datatype or property
 * wins over a format that allows any datatype; then Markdown, HTML and XML are tried in this order.
 */
export function selectFormat (
  term: Term,
  property: Term | undefined,
  formats: Partial<Record<FormatName, FormatOptions>>
): FormatName | undefined {
  const names: FormatName[] = ['Markdown', 'HTML', 'XML']
  return names.find(name => matchesFormat(term, property, formats[name], { explicitOnly: true })) ??
    names.find(name => matchesFormat(term, property, formats[name]))
}
