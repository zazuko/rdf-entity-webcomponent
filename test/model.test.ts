import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createModel } from '../src/model.ts'
import rdf from '../src/rdf-ext.ts'

const ex = (name: string) => rdf.namedNode(`http://example.org/${name}`)

describe('createModel', () => {
  it('creates one entity per subject', () => {
    const dataset = rdf.parse(`
      <http://example.org/a> <http://example.org/p> "1" .
      <http://example.org/b> <http://example.org/p> "2" .`)
    const entities = createModel({ dataset }, {})
    assert.deepEqual(entities.map(e => e.term.value), [ex('a').value, ex('b').value])
  })

  it('starts with the given terms', () => {
    const dataset = rdf.parse(`
      <http://example.org/a> <http://example.org/p> "1" .
      <http://example.org/b> <http://example.org/p> "2" .`)
    const entities = createModel({ dataset, terms: [ex('b')] }, {})
    assert.deepEqual(entities.map(e => e.term.value), [ex('b').value, ex('a').value])
  })

  it('does not repeat embedded entities', () => {
    const dataset = rdf.parse('<http://example.org/a> <http://example.org/p> [ <http://example.org/q> "x" ] .')
    const entities = createModel({ dataset, terms: [ex('a')] }, { embedBlankNodes: true })
    assert.equal(entities.length, 1)
    assert.equal(entities[0].rows?.[0].values[0].rows?.length, 1)
  })

  it('displays each subject only once', () => {
    // without terms, subjects follow the dataset order: here the blank node comes first,
    // so it is displayed on its own and only referenced from <a>
    const dataset = rdf.parse('<http://example.org/a> <http://example.org/p> [ <http://example.org/q> "x" ] .')
    const entities = createModel({ dataset }, { embedBlankNodes: true })
    assert.deepEqual(entities.map(e => e.term.termType), ['BlankNode', 'NamedNode'])
    assert.equal(entities[1].rows?.[0].values[0].rows, undefined)
  })

  it('lists entities that are not embedded separately', () => {
    const dataset = rdf.parse(`
      <http://example.org/a> <http://example.org/p> <http://example.org/b> .
      <http://example.org/b> <http://example.org/q> "x" .`)
    const entities = createModel({ dataset }, { embedNamedNodes: false })
    assert.deepEqual(entities.map(e => e.term.value), [ex('a').value, ex('b').value])
    assert.equal(entities[0].rows?.[0].values[0].rows, undefined)
  })
})
