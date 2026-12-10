import type TermSet from '@rdfjs/term-set'
import rdf from '../rdf-ext.ts'
import type { BuilderOptions, Row } from '../types.ts'

type GroupOptions = Pick<BuilderOptions, 'groupValuesByProperty' | 'groupPropertiesByValue'>

function groupRows (rows: Row[], options: GroupOptions): Row[] {
  // Already grouped by property. If groupValuesByProperty is false, expand.
  // Lists are kept together, as their values only make sense as a whole.
  const byProperty = options.groupValuesByProperty
    ? rows
    : rows.map(
      row => row.renderAs === 'List'
        ? [row]
        : row.values.map(value => {
          return {
            properties: row.properties, values: [value]
          }
        })).flat()
  return options.groupPropertiesByValue
    ? _groupByValue(byProperty)
    : byProperty
}

function _groupByValue (rows: Row[]): Row[] {
  const rowsByObject = new Map<TermSet, Row>()
  const eqSet = (a: TermSet, b: TermSet) => a.size === b.size &&
    [...a].every(value => b.has(value))

  function hasKey (key1: TermSet) {
    for (const [key2] of rowsByObject) {
      if (eqSet(key1, key2)) {
        return true
      }
    }
  }

  function get (key1: TermSet) {
    for (const [key2, value] of rowsByObject) {
      if (eqSet(key1, key2)) {
        return value
      }
    }
  }

  for (const row of rows) {
    const objectTarget = rdf.termSet(row.values.map(value => value.term))
    const currentTarget = hasKey(objectTarget) ? get(objectTarget) : undefined
    if (currentTarget) {
      currentTarget.properties = [
        ...currentTarget.properties, ...row.properties]
    } else {
      rowsByObject.set(objectTarget, row)
    }
  }
  return [...rowsByObject.values()]
}

export { groupRows }
