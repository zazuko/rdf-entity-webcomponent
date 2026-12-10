import type { NamedNode, Term } from '@rdfjs/types'
import { DEFAULT_LABEL_PROPERTIES } from './builder/entityBuilder.ts'
import { ns } from './namespaces.ts'
import rdf from './rdf-ext.ts'
import type { BuilderOptions } from './types.ts'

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
