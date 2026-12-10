import type { GraphPointer } from 'clownface'
import type { Quad, Term } from '@rdfjs/types'
import type { NamespaceBuilder } from '@rdfjs/namespace'
import { ns } from '../namespaces.ts'
import rdf from '../rdf-ext.ts'
import type { VocabValue } from '../types.ts'

function subjects (cf: GraphPointer): Term[] {
  return [...rdf.termSet(quads(cf).map(quad => quad.subject))]
}

function predicates (cf: GraphPointer): Term[] {
  return [...rdf.termSet(quads(cf).map(quad => quad.predicate))]
}

function quads (cf: GraphPointer): Quad[] {
  return [...cf.dataset.match(cf.term, null, null, null)]
}

function splitIfVocab (iri: string): VocabValue {
  const namespaces: Array<[string, NamespaceBuilder]> = Object.entries(ns)
  const candidates = namespaces.filter(([_, value]) => {
    return iri.startsWith(value().value)
  })
  if (candidates.length) {
    // Use the most specific (longest) matching namespace
    candidates.sort(([, ns1], [, ns2]) => ns2().value.length - ns1().value.length)
    const [vocab, namespace] = candidates[0]

    return {
      value: iri.slice(namespace().value.length),
      vocab
    }
  }
  const lastSegment = iri.endsWith('/')
    ? iri.slice(0, -1).split('/').pop()
    : iri.split('/').pop()
  return {
    value: lastSegment ?? ''
  }
}

export { subjects, predicates, quads, splitIfVocab }
