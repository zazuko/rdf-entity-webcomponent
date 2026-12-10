import type { DatasetCore, Term } from '@rdfjs/types'
import type TermSet from '@rdfjs/term-set'
import rdf from './rdf-ext.ts'
import { createEntityWithContext } from './builder/entityBuilder.ts'
import type { BuilderOptions, EntityListInput, EntityModel } from './types.ts'

function getSecondary (primary: TermSet, dataset: DatasetCore): TermSet {
  const secondary = rdf.termSet()
  for (const quad of dataset) {
    if (!primary.has(quad.subject)) {
      secondary.add(quad.subject)
    }
  }
  return secondary
}

/**
 * Builds the models of all the subjects of the dataset,
 * starting with the given terms.
 */
function createModel ({ dataset, terms }: EntityListInput, options: Partial<BuilderOptions>): EntityModel[] {
  const visited = rdf.termSet()
  const entities: EntityModel[] = []

  // render the user-specified terms first
  const primary = rdf.termSet(terms || [])

  const subjects: Term[] = [...terms || [], ...getSecondary(primary, dataset)]

  for (const subject of subjects) {
    if (!visited.has(subject)) {
      const singlePointer = rdf.clownface({ dataset, term: subject })

      const { entity } = createEntityWithContext(singlePointer, options,
        { visited })

      entities.push(entity)
    }
  }
  return entities
}

export { createModel }
