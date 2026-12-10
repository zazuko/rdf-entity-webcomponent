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
 * Tells whether a term is a literal to render with the given format.
 */
export function matchesFormat (term: Term, property: Term | undefined, format: FormatOptions | undefined): boolean {
  if (!format?.enabled || term.termType !== 'Literal') {
    return false
  }
  if (format.anyDatatype || format.datatypes.some(datatype => datatype.equals(term.datatype))) {
    return true
  }
  return property !== undefined && format.properties.some(p => p.equals(property))
}
