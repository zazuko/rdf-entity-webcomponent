import type { Term } from '@rdfjs/types'
import { ns } from '../namespaces.ts'
import type { BuilderOptions, EntityModel, Row } from '../types.ts'

function sortRows (rows: Row[], options: Pick<BuilderOptions, 'sortRows'>): void {
  const { sortRows } = options
  if (sortRows) {
    rows.sort(_sortRows)
    for (const row of rows) {
      row.properties.sort(_sortItem)
      row.values.sort(_sortItem)
    }
  }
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
