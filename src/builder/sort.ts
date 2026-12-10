import type { Term } from '@rdfjs/types'
import { ns } from '../namespaces.ts'
import rdf from '../rdf-ext.ts'
import type { BuilderOptions, EntityModel, Row } from '../types.ts'

function sortRows (rows: Row[], options: Pick<BuilderOptions, 'sortRows' | 'propertyOrder'>): void {
  const { sortRows, propertyOrder } = options
  if (sortRows) {
    rows.sort(_sortRows)
    for (const row of rows) {
      row.properties.sort(_sortItem)
      row.values.sort(_sortItem)
    }
  }
  if (propertyOrder?.length) {
    _applyPropertyOrder(rows, propertyOrder)
  }
}

/**
 * Moves the rows with the given properties first, in the given order.
 * Other rows keep their relative order, as sorting is stable.
 */
function _applyPropertyOrder (rows: Row[], propertyOrder: Term[]): void {
  const ranks = rdf.termMap<Term, number>()
  propertyOrder.forEach((property, index) => {
    if (!ranks.has(property)) {
      ranks.set(property, index)
    }
  })
  const rankOf = (item: EntityModel) => ranks.get(item.term) ?? propertyOrder.length
  // A row with several properties (compact mode) is ranked by its best-ranked property
  const rowRank = (row: Row) => Math.min(propertyOrder.length, ...row.properties.map(rankOf))

  for (const row of rows) {
    row.properties.sort((a, b) => rankOf(a) - rankOf(b))
  }
  rows.sort((a, b) => rowRank(a) - rowRank(b))
}

const sortStrings = (a: string, b: string) => a.toUpperCase().localeCompare(b.toUpperCase())
const sortNamed = (a: Term, b: Term) => sortStrings(a.value, b.value)

function _sortItem (a: EntityModel, b: EntityModel): number {
  if (a.label && b.label) {
    return a.label.value.localeCompare(b.label.value)
  }
  return sortNamed(a.term, b.term)
}

function _sortRows (a: Row, b: Row): number {
  if (!b.properties) {
    return 0
  }
  if (!a.properties) {
    return 0
  }

  if ((a.properties.length === 1) && (b.properties.length === 1)) {
    if (ns.rdf.type.equals(b.properties[0].term)) {
      return 1
    }
    if (ns.rdf.type.equals(a.properties[0].term)) {
      return -1
    }
    return sortNamed(a.properties[0].term, b.properties[0].term)
  }

  return b.properties.length < a.properties.length ? 1 : 0
}

export { sortRows }
