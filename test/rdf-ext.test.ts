import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import rdf from '../src/rdf-ext.ts'

describe('rdf-ext', () => {
  it('parses Turtle', () => {
    const dataset = rdf.parse('@prefix ex: <http://example.org/> . ex:a ex:p "x", "y" .')
    assert.equal(dataset.size, 2)
  })

  it('throws on invalid Turtle', () => {
    assert.throws(() => rdf.parse('not turtle'))
  })

  it('creates term sets and maps comparing terms by value', () => {
    const set = rdf.termSet([rdf.namedNode('http://example.org/a'), rdf.namedNode('http://example.org/a')])
    assert.equal(set.size, 1)
    assert.ok(set.has(rdf.namedNode('http://example.org/a')))

    const map = rdf.termMap<ReturnType<typeof rdf.namedNode>, number>()
    map.set(rdf.namedNode('http://example.org/a'), 1)
    assert.equal(map.get(rdf.namedNode('http://example.org/a')), 1)
  })

  it('creates namespaces', () => {
    const ex = rdf.namespace('http://example.org/')
    assert.equal(ex.a.value, 'http://example.org/a')
  })
})
