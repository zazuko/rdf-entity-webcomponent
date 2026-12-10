import { snapshot } from 'node:test'

/**
 * RDF/JS terms expose some of their fields (like `termType`) through getters,
 * which `JSON.stringify` ignores. Serialize them explicitly so snapshots
 * keep all the information needed to tell terms apart.
 */
function termReplacer (_key: string, value: any): unknown {
  if (value && typeof value === 'object' && typeof value.termType === 'string') {
    return {
      termType: value.termType,
      value: value.value,
      ...(value.language && { language: value.language }),
      ...(value.datatype && { datatype: value.datatype.value })
    }
  }
  return value
}

snapshot.setDefaultSnapshotSerializers([
  (value: unknown) => JSON.stringify(value, termReplacer, 2)
])
