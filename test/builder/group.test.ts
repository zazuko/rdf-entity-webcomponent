import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { groupRows } from '../../src/builder/group.ts'
import rdf from '../../src/rdf-ext.ts'
import type { EntityModel, Row } from '../../src/types.ts'

const node = (iri: string): EntityModel => ({ term: rdf.namedNode(iri), label: { value: iri } })
const p1 = node('p1')
const p2 = node('p2')
const v1 = node('v1')
const v2 = node('v2')

const rows = (): Row[] => [
  { properties: [p1], values: [v1, v2] },
  { properties: [p2], values: [v1, v2] }
]

const summary = (rows: Row[]) => rows.map(row => [
  row.properties.map(p => p.term.value).join(','),
  row.values.map(v => v.term.value).join(',')
])

describe('groupRows', () => {
  it('keeps the rows as they are without grouping', () => {
    const result = groupRows(rows(), { groupValuesByProperty: true, groupPropertiesByValue: false })
    assert.deepEqual(summary(result), [['p1', 'v1,v2'], ['p2', 'v1,v2']])
  })

  it('creates one row per value when values are not grouped by property', () => {
    const result = groupRows(rows(), { groupValuesByProperty: false, groupPropertiesByValue: false })
    assert.deepEqual(summary(result), [['p1', 'v1'], ['p1', 'v2'], ['p2', 'v1'], ['p2', 'v2']])
  })

  it('merges the properties of rows having the same values', () => {
    const result = groupRows(rows(), { groupValuesByProperty: true, groupPropertiesByValue: true })
    assert.deepEqual(summary(result), [['p1,p2', 'v1,v2']])
  })

  it('merges properties by single value when both groupings are used on expanded rows', () => {
    const result = groupRows(rows(), { groupValuesByProperty: false, groupPropertiesByValue: true })
    assert.deepEqual(summary(result), [['p1,p2', 'v1'], ['p1,p2', 'v2']])
  })

  it('does not merge rows with different values', () => {
    const result = groupRows([
      { properties: [p1], values: [v1] },
      { properties: [p2], values: [v1, v2] }
    ], { groupValuesByProperty: true, groupPropertiesByValue: true })
    assert.deepEqual(summary(result), [['p1', 'v1'], ['p2', 'v1,v2']])
  })
})
