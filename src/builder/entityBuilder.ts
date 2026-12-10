import type { GraphPointer } from 'clownface'
import type { Term } from '@rdfjs/types'
import { ns } from '../namespaces.ts'
import rdf from '../rdf-ext.ts'
import type { BuilderContext, BuilderOptions, EntityModel, Row } from '../types.ts'
import { groupRows } from './group.ts'
import { getLabel } from './labels.ts'
import { sortRows } from './sort.ts'
import { getTypes } from './types.ts'
import { predicates } from './utils.ts'
import { selectFormat } from '../rich/formats.ts'

const DEFAULT_LABEL_PROPERTIES: Term[] = [
  ns.foaf.name, ns.skos.prefLabel, ns.schema.name, ns.rdfs.label]

const defaultOptions: BuilderOptions = {
  labelProperties: DEFAULT_LABEL_PROPERTIES,
  externalLabels: rdf.clownface({ dataset: rdf.dataset() }),
  ignoreProperties: rdf.termSet([]),
  groupValuesByProperty: true,
  groupPropertiesByValue: true,
  embedLists: true,
  embedNamedNodes: false,
  embedBlankNodes: true,
  sortRows: true,
  propertyOrder: [],
  maxLevel: undefined,
  preferredLanguages: ['en'],
  renderAs: (cf, options, context) => {
    if (context.incomingProperty) {
      // Adds 'Image' tag to the specified properties
      if (options.showImages) {
        for (const imageProperty of [ns.foaf.img, ns.schema.image]) {
          if (imageProperty.equals(context.incomingProperty)) {
            return 'Image'
          }
        }
      }
      const format = selectFormat(cf.term, context.incomingProperty, {
        Markdown: options.markdown, HTML: options.html, XML: options.xml
      })
      if (format) {
        return format
      }
    }
    return undefined
  }
}

/**
 * Builds the model of the entity the pointer points to.
 */
function createEntity (cf: GraphPointer, options?: Partial<BuilderOptions>, context?: Partial<BuilderContext>): EntityModel {
  return createEntityWithContext(cf, options || {}, context || {}).entity
}

function createEntityWithContext (cf: GraphPointer, options: Partial<BuilderOptions>, context: Partial<BuilderContext>) {
  if (!cf) {
    throw Error('Requires pointer')
  }
  if (cf.datasets.length !== 1) {
    throw Error('Single pointer required')
  }

  const defaultContext: BuilderContext = {
    level: 0,
    visited: rdf.termSet(),
    remainingEntities: [],
    incomingProperty: undefined
  }

  return getEntity(cf, { ...defaultOptions, ...options },
    { ...defaultContext, ...context })
}

function nodeWithLabels (cf: GraphPointer, options: BuilderOptions, context: BuilderContext): EntityModel {
  const label = getLabel(cf, options)
  const renderAs = options.renderAs(cf, options, context)

  return {
    term: cf.term, ...(label && { label }), ...(renderAs && { renderAs })
  }
}

function canEmbed (options: BuilderOptions, context: BuilderContext) {
  return (term: Term) => {
    return (term.termType === 'NamedNode' || term.termType === 'BlankNode') &&
      !context.visited.has(term)
  }
}

function shouldEmbed (options: BuilderOptions, context: BuilderContext) {
  return (term: Term) => {
    if (term.termType === 'NamedNode' && !options.embedNamedNodes) {
      return false
    }
    if (term.termType === 'BlankNode' && !options.embedBlankNodes) {
      return false
    }
    return !(options.maxLevel && (context.level >= options.maxLevel))
  }
}

// @TODO this should have the option: Breadth-first in addition to Depth-first
function getRows (cf: GraphPointer, options: BuilderOptions, context: BuilderContext): Row[] {
  return predicates(cf)
    .filter(property => !options.ignoreProperties.has(property))
    .map(property => {
      const labeledProperty = nodeWithLabels(cf.node(property), options,
        context)
      const childContext = {
        ...context, level: context.level + 1, incomingProperty: property
      }
      const renderAsList = options.embedLists && cf.out(property).isList()
      const listItems = renderAsList ? [...cf.out(property).list() ?? []] : []
      // The same value can appear in several graphs: only keep it once (except in lists)
      const terms = renderAsList
        ? listItems.map(cf => cf.term)
        : [...rdf.termSet(cf.out(property).terms)]

      if (renderAsList) {
        // If visualization is as list, do not show the auxiliary blank nodes.
        listItems.map(cf => cf.in(ns.rdf.first).term)
          .forEach(term => {
            if (term) {
              context.visited.add(term)
            }
          })
      }

      const values = terms.map(term => {
        const isCanEmbed = canEmbed(options, childContext)(term)
        const isShouldEmbed = shouldEmbed(options, childContext)(term)

        if (isCanEmbed && isShouldEmbed) {
          return getEntity(cf.node(term), options, childContext).entity
        } else if (isCanEmbed && !isShouldEmbed) {
          context.remainingEntities.push({ property: labeledProperty, term })
        }
        return nodeWithLabels(cf.node(term), options, childContext)
      })
      return {
        ...(renderAsList && { renderAs: 'List' }),
        properties: [labeledProperty],
        values
      }
    })
}

function getEntity (cf: GraphPointer, options: BuilderOptions, context: BuilderContext) {
  context.visited.add(cf.term)
  const rows = getRows(cf, options, context)
  const grouped = groupRows(rows, options)
  sortRows(grouped, options)

  const entity: EntityModel = {
    ...nodeWithLabels(cf, options, context),
    ...(grouped && grouped.length &&
      { rows: grouped })
  }

  const types = getTypes(cf, options)
  if (types && types.length) {
    entity.types = types
  }

  return { entity, context }
}

export { createEntity, createEntityWithContext, DEFAULT_LABEL_PROPERTIES }
