import type { Term } from '@rdfjs/types'
import type { GraphPointer } from 'clownface'
import { Parser } from 'n3'
import rdf from '../../src/rdf-ext.ts'

const parser = new Parser()

function toQuads (str: string) {
  return parser.parse(str)
}

function toClownface (turtle: string, term: Term): GraphPointer {
  const dataset = rdf.dataset()
  for (const quad of toQuads(turtle)) {
    dataset.add(quad)
  }
  return rdf.clownface({ dataset, term })
}

export { toQuads, toClownface }
