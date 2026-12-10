import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { predicates, quads, splitIfVocab, subjects } from '../../src/builder/utils.ts'
import rdf from '../../src/rdf-ext.ts'
import { toClownface } from '../support/serialization.ts'

const entities = [
  'https://example.org/people/',
  'http://www.w3.org/2001/XMLSchema#string',
  'https://example.org/people']

describe('utils', () => {
  for (const named of entities) {
    it(`splitIfVocab ${named}`, (t) => {
      const result = splitIfVocab(named)
      t.assert.snapshot(result)
    })
  }

  it('splitIfVocab uses the known vocabularies', () => {
    assert.deepEqual(splitIfVocab('http://schema.org/name'), { value: 'name', vocab: 'schema' })
    assert.deepEqual(splitIfVocab('http://www.w3.org/2004/02/skos/core#prefLabel'), { value: 'prefLabel', vocab: 'skos' })
    assert.deepEqual(splitIfVocab('http://www.w3.org/2008/05/skos-xl#Label'), { value: 'Label', vocab: 'skosxl' })
    assert.deepEqual(splitIfVocab('http://www.w3.org/ns/shacl#path'), { value: 'path', vocab: 'sh' })
  })

  it('splitIfVocab falls back to the last path segment', () => {
    assert.deepEqual(splitIfVocab('http://example.org/a/b/c'), { value: 'c' })
    assert.deepEqual(splitIfVocab('http://example.org/a/b/'), { value: 'b' })
    assert.deepEqual(splitIfVocab('urn:example:a'), { value: 'urn:example:a' })
  })

  it('lists the quads, subjects and predicates of a pointer', () => {
    const cf = toClownface(`
      <http://example.org/a> <http://example.org/p> "1", "2" ; <http://example.org/q> "3" .
      <http://example.org/b> <http://example.org/p> "4" .`, rdf.namedNode('http://example.org/a'))
    assert.equal(quads(cf).length, 3)
    assert.deepEqual(subjects(cf).map(t => t.value), ['http://example.org/a'])
    assert.deepEqual(predicates(cf).map(t => t.value), ['http://example.org/p', 'http://example.org/q'])
  })
})
