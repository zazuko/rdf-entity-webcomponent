import type { GraphPointer } from 'clownface'
import { ns } from '../namespaces.ts'
import type { BuilderOptions, EntityModel } from '../types.ts'
import { getLabel } from './labels.ts'

function getTypes (cf: GraphPointer, options: BuilderOptions): EntityModel[] {
  const terms = cf.out(ns.rdf.type).terms
  return terms.map(term => {
    return {
      term,
      label: getLabel(cf.node(term), options)
    }
  })
}

export { getTypes }
