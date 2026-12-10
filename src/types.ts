import type { DatasetCore, Term } from '@rdfjs/types'
import type { AnyPointer, GraphPointer } from 'clownface'
import type TermMap from '@rdfjs/term-map'
import type TermSet from '@rdfjs/term-set'
import type { FormatOptions } from './rich/formats.ts'

/**
 * A value split into a vocabulary prefix (when known) and a local name,
 * e.g. `{ vocab: 'xsd', value: 'string' }`.
 */
export interface VocabValue {
  value: string
  vocab?: string
}

/**
 * How a term is displayed.
 */
export interface Label {
  value: string
  vocab?: string
  language?: string
  datatype?: VocabValue
  /** The property the label was read from (e.g. `rdfs:label`) */
  property?: Term
  /** `true` when no label was found, and the label is derived from the IRI */
  fallbackLabel?: boolean
}

/**
 * The model of a term, with its rows when the term is described in the dataset.
 */
export interface EntityModel {
  term: Term
  label: Label
  renderAs?: string
  rows?: Row[]
  types?: EntityModel[]
}

/**
 * One row of an entity: one or more properties, with their values.
 */
export interface Row {
  renderAs?: string
  properties: EntityModel[]
  values: EntityModel[]
}

export interface BuilderContext {
  level: number
  visited: TermSet
  remainingEntities: Array<{ property: EntityModel, term: Term }>
  incomingProperty?: Term
}

export interface BuilderOptions {
  /** Properties used to find labels, by priority */
  labelProperties: Term[]
  /** Additional dataset in which labels are looked up */
  externalLabels?: AnyPointer
  /** Properties that are not displayed */
  ignoreProperties: TermSet
  groupValuesByProperty: boolean
  groupPropertiesByValue: boolean
  embedLists: boolean
  embedNamedNodes: boolean
  embedBlankNodes: boolean
  sortRows: boolean
  /**
   * Properties to display first, in this order.
   * The other properties are displayed after them, in the default order.
   */
  propertyOrder?: Term[]
  /** Render some literals as Markdown (disabled by default) */
  markdown?: FormatOptions
  /** Render some literals as HTML (disabled by default) */
  html?: FormatOptions
  /** Render some literals as XML (disabled by default) */
  xml?: FormatOptions
  maxLevel?: number
  preferredLanguages: string[]
  highlightLanguage?: string
  technicalCues?: boolean
  showImages?: boolean
  simplifiedMode?: boolean
  /** Returns how a term should be rendered (e.g. `'Image'`), or `undefined` */
  renderAs: (cf: GraphPointer, options: BuilderOptions, context: BuilderContext) => string | undefined
}

export type { FormatOptions }

export interface RenderContext {
  anchorFor: TermMap<Term, string>
}

export interface EntityListInput {
  dataset: DatasetCore
  terms?: Term[]
}
