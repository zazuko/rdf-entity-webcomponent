import type { NamedNode, Term } from '@rdfjs/types'
import { DEFAULT_LABEL_PROPERTIES } from './builder/entityBuilder.ts'
import { ns } from './namespaces.ts'
import rdf from './rdf-ext.ts'
import type { BuilderOptions } from './types.ts'
import { DEFAULT_FEATURES, isFeature } from './rich/features.ts'
import { DEFAULT_HTML_DATATYPES, DEFAULT_MARKDOWN_DATATYPES, DEFAULT_XML_DATATYPES } from './rich/formats.ts'
import type { FormatOptions } from './rich/formats.ts'

/**
 * The options exposed by the web component.
 */
export interface WebComponentOptions {
  technicalCues?: boolean
  compactMode?: boolean
  preferredLanguages?: string[]
  embedLists?: boolean
  embedNamedNodes?: boolean
  embedBlankNodes?: boolean
  maxLevel?: number
  showImages?: boolean
  simplifiedMode?: boolean
  /** Properties to display first, as IRIs, prefixed names (e.g. `schema:name`) or RDF/JS terms */
  propertyOrder?: Array<string | Term>
  /** Render some literals as Markdown */
  renderMarkdown?: boolean
  /** Datatypes of the literals to render as Markdown (`*` for any datatype) */
  markdownDatatypes?: Array<string | Term>
  /** Properties whose literal values are rendered as Markdown */
  markdownProperties?: Array<string | Term>
  /** Kinds of Markdown items to render (see FEATURES) */
  markdownFeatures?: string[]
  /** Render some literals as HTML */
  renderHtml?: boolean
  /** Datatypes of the literals to render as HTML (`*` for any datatype) */
  htmlDatatypes?: Array<string | Term>
  /** Properties whose literal values are rendered as HTML */
  htmlProperties?: Array<string | Term>
  /** Kinds of HTML elements to render (see FEATURES) */
  htmlFeatures?: string[]
  /** Render some literals as XML */
  renderXml?: boolean
  /** Datatypes of the literals to render as XML (`*` for any datatype) */
  xmlDatatypes?: Array<string | Term>
  /** Properties whose literal values are rendered as XML */
  xmlProperties?: Array<string | Term>
  /** Kinds of XML (XHTML) elements to render (see FEATURES) */
  xmlFeatures?: string[]
}

/**
 * Turns an IRI or a prefixed name using one of the known prefixes
 * (e.g. `schema:name`) into a named node. Terms are returned as they are.
 */
function toTerm (value: string | Term): Term {
  if (typeof value !== 'string') {
    return value
  }
  const iri = value.trim()
  const separator = iri.indexOf(':')
  const prefix = iri.slice(0, separator)
  if (separator > 0 && Object.hasOwn(ns, prefix) && !iri.startsWith(`${prefix}://`)) {
    const namespace = ns[prefix as keyof typeof ns] as unknown as (term: string) => NamedNode
    return namespace(iri.slice(separator + 1))
  }
  return rdf.namedNode(iri)
}

function boolean (value: unknown, defaultValue: boolean): boolean {
  if (value === undefined) {
    return defaultValue
  } else {
    return !!value
  }
}

function formatOptions (
  enabled: boolean | undefined,
  datatypes: Array<string | Term> | undefined,
  properties: Array<string | Term> | undefined,
  features: string[] | undefined,
  defaultDatatypes: Term[]
): FormatOptions {
  return {
    enabled: boolean(enabled, false),
    datatypes: datatypes
      ? datatypes.filter(datatype => datatype !== '*').map(toTerm)
      : defaultDatatypes,
    anyDatatype: datatypes?.includes('*') ?? false,
    properties: (properties ?? []).map(toTerm),
    features: features ? features.filter(isFeature) : DEFAULT_FEATURES
  }
}

function getBuilderOptions (webComponent: WebComponentOptions): Partial<BuilderOptions> {
  const preferredLanguages = webComponent.preferredLanguages ??
    ['en', 'fr', 'de', 'it']
  const highlightLanguage = preferredLanguages.length > 0
    ? preferredLanguages[0]
    : undefined
  return {
    technicalCues: boolean(webComponent.technicalCues, false),
    preferredLanguages,
    highlightLanguage,
    embedLists: boolean(webComponent.embedLists, false),
    embedNamedNodes: boolean(webComponent.embedNamedNodes, false),
    embedBlankNodes: boolean(webComponent.embedBlankNodes, false),
    maxLevel: webComponent.maxLevel ?? 3,
    showImages: boolean(webComponent.showImages, false),
    simplifiedMode: boolean(webComponent.simplifiedMode, false),
    propertyOrder: (webComponent.propertyOrder ?? []).map(toTerm),
    markdown: formatOptions(webComponent.renderMarkdown, webComponent.markdownDatatypes,
      webComponent.markdownProperties, webComponent.markdownFeatures, DEFAULT_MARKDOWN_DATATYPES),
    html: formatOptions(webComponent.renderHtml, webComponent.htmlDatatypes,
      webComponent.htmlProperties, webComponent.htmlFeatures, DEFAULT_HTML_DATATYPES),
    xml: formatOptions(webComponent.renderXml, webComponent.xmlDatatypes,
      webComponent.xmlProperties, webComponent.xmlFeatures, DEFAULT_XML_DATATYPES),

    // The following are specific properties not intended to be exposed by the Web component
    ignoreProperties: webComponent.simplifiedMode
      ? rdf.termSet(
        [ns.rdf.type, ...DEFAULT_LABEL_PROPERTIES])
      : rdf.termSet([]),
    groupValuesByProperty: boolean(webComponent.compactMode, false),
    groupPropertiesByValue: boolean(webComponent.compactMode, false)
  }
}

const DEFAULT_BUILDER_OPTIONS = getBuilderOptions({})

export { getBuilderOptions, toTerm, DEFAULT_BUILDER_OPTIONS }
