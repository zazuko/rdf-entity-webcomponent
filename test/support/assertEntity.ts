import assert from 'node:assert/strict'

const TERM_TYPES = ['BlankNode', 'NamedNode', 'Literal']

/**
 * Asserts that a value produced by the entity builder has the expected shape,
 * recursively checking rows, their properties and values, and types.
 */
function assertEntity (entity: any, path = 'entity'): void {
  assert.equal(typeof entity, 'object', `${path} should be an object`)
  assert.ok(entity.term, `${path}.term is required`)
  assert.ok(TERM_TYPES.includes(entity.term.termType),
    `${path}.term.termType should be one of ${TERM_TYPES.join(', ')}`)
  assert.equal(typeof entity.term.value, 'string',
    `${path}.term.value should be a string`)

  assert.ok(entity.label, `${path}.label is required`)
  assert.equal(typeof entity.label.value, 'string',
    `${path}.label.value should be a string`)
  for (const key of ['vocab', 'language']) {
    if (entity.label[key] !== undefined) {
      assert.equal(typeof entity.label[key], 'string',
        `${path}.label.${key} should be a string`)
    }
  }

  if (entity.rows !== undefined) {
    assert.ok(Array.isArray(entity.rows), `${path}.rows should be an array`)
    entity.rows.forEach((row: any, i: number) => {
      const rowPath = `${path}.rows[${i}]`
      if (row.renderAs !== undefined) {
        assert.equal(typeof row.renderAs, 'string',
          `${rowPath}.renderAs should be a string`)
      }
      assert.ok(Array.isArray(row.properties),
        `${rowPath}.properties should be an array`)
      assert.ok(Array.isArray(row.values),
        `${rowPath}.values should be an array`)
      row.properties.forEach((p: unknown, j: number) => assertEntity(p, `${rowPath}.properties[${j}]`))
      row.values.forEach((v: unknown, j: number) => assertEntity(v, `${rowPath}.values[${j}]`))
    })
  }

  if (entity.types !== undefined) {
    assert.ok(Array.isArray(entity.types), `${path}.types should be an array`)
    entity.types.forEach((t: unknown, i: number) => assertEntity(t, `${path}.types[${i}]`))
  }
}

export { assertEntity }
