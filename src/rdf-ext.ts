import clownface from 'clownface'
import dataModel from '@rdfjs/data-model'
import datasetFactory from '@rdfjs/dataset'
import namespace from '@rdfjs/namespace'
import TermSet from '@rdfjs/term-set'
import TermMap from '@rdfjs/term-map'
import { Parser } from 'n3'
import type { DatasetCore, Quad, Term } from '@rdfjs/types'
import type { NamespaceBuilder } from '@rdfjs/namespace'

const parser = new Parser()

interface Extensions {
  dataset: (quads?: Quad[]) => DatasetCore
  clownface: typeof clownface
  namespace: (baseIRI: string) => NamespaceBuilder
  termSet: <T extends Term = Term>(terms?: Iterable<T>) => TermSet<T>
  termMap: <K extends Term = Term, V = any>(entries?: Array<[Term, V]>) => TermMap<K, V>
  parse: (turtle: string) => DatasetCore
}

const extensions: Extensions = {
  dataset: (quads?: Quad[]): DatasetCore => datasetFactory.dataset(quads),
  clownface,
  namespace: (baseIRI: string) => namespace(baseIRI),
  termSet: <T extends Term = Term>(terms?: Iterable<T>) => new TermSet<T>(terms),
  termMap: <K extends Term = Term, V = any>(entries?: Array<[Term, V]>) => new TermMap<K, V>(entries),
  parse: (turtle: string): DatasetCore => {
    const dataset = datasetFactory.dataset()
    for (const quad of parser.parse(turtle)) {
      dataset.add(quad)
    }
    return dataset
  }
}

/**
 * The RDF/JS data factory, extended with helpers to create datasets,
 * pointers, namespaces, term sets and maps, and to parse Turtle.
 */
const rdf: typeof dataModel & Extensions = Object.assign(dataModel, extensions)

export default rdf
