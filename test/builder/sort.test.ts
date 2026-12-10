import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { sortRows } from '../../src/builder/sort.ts'
import { ns } from '../../src/namespaces.ts'
import rdf from '../../src/rdf-ext.ts'
import type { EntityModel, Row } from '../../src/types.ts'

const node = (iri: string, label = iri): EntityModel => ({ term: rdf.namedNode(iri), label: { value: label } })
const row = (property: EntityModel, ...values: EntityModel[]): Row => ({ properties: [property], values })
const propertyOrder = (rows: Row[]) => rows.map(row => row.properties.map(p => p.term.value).join(','))

describe('sortRows', () => {
  it('does nothing when disabled', () => {
    const rows = [row(node('http://ex.org/b')), row(node('http://ex.org/a'))]
    sortRows(rows, { sortRows: false })
    assert.deepEqual(propertyOrder(rows), ['http://ex.org/b', 'http://ex.org/a'])
  })

  it('sorts rows by property IRI, case insensitive', () => {
    const rows = [
      row(node('http://ex.org/c')),
      row(node('http://ex.org/B')),
      row(node('http://ex.org/a'))
    ]
    sortRows(rows, { sortRows: true })
    assert.deepEqual(propertyOrder(rows), ['http://ex.org/a', 'http://ex.org/B', 'http://ex.org/c'])
  })

  it('puts rdf:type first', () => {
    const rows = [row(node('http://ex.org/a')), row(node(ns.rdf.type.value)), row(node('http://ex.org/z'))]
    sortRows(rows, { sortRows: true })
    assert.deepEqual(propertyOrder(rows), [ns.rdf.type.value, 'http://ex.org/a', 'http://ex.org/z'])
  })

  it('sorts values by label', () => {
    const rows = [row(node('http://ex.org/p'), node('http://ex.org/1', 'beta'), node('http://ex.org/2', 'alpha'))]
    sortRows(rows, { sortRows: true })
    assert.deepEqual(rows[0].values.map(v => v.label.value), ['alpha', 'beta'])
  })

  it('sorts the properties of grouped rows by label', () => {
    const rows: Row[] = [{ properties: [node('http://ex.org/1', 'b'), node('http://ex.org/2', 'a')], values: [] }]
    sortRows(rows, { sortRows: true })
    assert.deepEqual(rows[0].properties.map(p => p.label.value), ['a', 'b'])
  })
})
