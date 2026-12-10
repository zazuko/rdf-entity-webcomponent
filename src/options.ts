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

export { getBuilderOptions, DEFAULT_BUILDER_OPTIONS }
