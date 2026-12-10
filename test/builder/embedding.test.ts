import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createEntity, createEntityWithContext } from '../../src/builder/entityBuilder.ts'
import { ns } from '../../src/namespaces.ts'
import rdf from '../../src/rdf-ext.ts'
import type { EntityModel } from '../../src/types.ts'
import { toClownface } from '../support/serialization.ts'

const a = rdf.namedNode('http://example.org/a')
const firstValue = (entity: EntityModel) => entity.rows?.[0].values[0]

describe('createEntity', () => {
  it('requires a pointer', () => {
    // @ts-expect-error: testing a missing pointer
    assert.throws(() => createEntity(undefined), /Requires pointer/)
  })

  it('embeds named nodes only when asked to', () => {
    const cf = toClownface(`
      <http://example.org/a> <http://example.org/p> <http://example.org/b> .
      <http://example.org/b> <http://example.org/q> "x" .`, a)
    assert.equal(firstValue(createEntity(cf, { embedNamedNodes: false }))?.rows, undefined)
    assert.equal(firstValue(createEntity(cf, { embedNamedNodes: true }))?.rows?.length, 1)
  })

  it('embeds blank nodes only when asked to', () => {
    const cf = toClownface('<http://example.org/a> <http://example.org/p> [ <http://example.org/q> "x" ] .', a)
    assert.equal(firstValue(createEntity(cf, { embedBlankNodes: false }))?.rows, undefined)
    assert.equal(firstValue(createEntity(cf, { embedBlankNodes: true }))?.rows?.length, 1)
  })

  it('stops embedding at maxLevel and keeps track of the remaining entities', () => {
    const cf = toClownface(`
      <http://example.org/a> <http://example.org/p> [
        <http://example.org/p> [ <http://example.org/p> [ <http://example.org/p> "deep" ] ]
      ] .`, a)
    const { entity, context } = createEntityWithContext(cf, { maxLevel: 2 }, {})
    const level1 = firstValue(entity)
    const level2 = level1 && firstValue(level1)
    assert.ok(level1?.rows)
    assert.equal(level2?.rows, undefined)
    assert.equal(context.remainingEntities.length, 1)
    assert.equal(context.remainingEntities[0].term.termType, 'BlankNode')
  })

  it('does not loop on circular references', () => {
    const cf = toClownface(`
      <http://example.org/a> <http://example.org/p> <http://example.org/b> .
      <http://example.org/b> <http://example.org/p> <http://example.org/a> .`, a)
    const entity = createEntity(cf, { embedNamedNodes: true })
    const b = firstValue(entity)
    assert.equal(b?.term.value, 'http://example.org/b')
    assert.equal(b && firstValue(b)?.rows, undefined)
  })

  it('ignores properties', () => {
    const cf = toClownface(`
      <http://example.org/a> <http://example.org/p> "1" ; <http://example.org/q> "2" .`, a)
    const entity = createEntity(cf, { ignoreProperties: rdf.termSet([rdf.namedNode('http://example.org/p')]) })
    assert.deepEqual(entity.rows?.map(row => row.properties[0].term.value), ['http://example.org/q'])
  })

  it('renders lists in order', () => {
    const cf = toClownface('<http://example.org/a> <http://example.org/p> ( "z" "y" "x" ) .', a)
    const { entity, context } = createEntityWithContext(cf, { embedLists: true, sortRows: false }, {})
    assert.equal(entity.rows?.[0].renderAs, 'List')
    assert.deepEqual(entity.rows?.[0].values.map(v => v.term.value), ['z', 'y', 'x'])
    // the blank nodes of the list are not displayed on their own
    assert.equal([...context.visited].filter(term => term.termType === 'BlankNode').length, 3)
  })

  it('does not render lists as lists when disabled', () => {
    const cf = toClownface('<http://example.org/a> <http://example.org/p> ( "z" ) .', a)
    const entity = createEntity(cf, { embedLists: false, embedBlankNodes: false })
    assert.equal(entity.rows?.[0].renderAs, undefined)
    assert.equal(firstValue(entity)?.term.termType, 'BlankNode')
  })

  it('marks images when showImages is enabled', () => {
    const cf = toClownface(`
      <http://example.org/a> <http://schema.org/image> <http://example.org/cat.png> ;
        <http://xmlns.com/foaf/0.1/img> <http://example.org/dog.png> ;
        <http://example.org/p> <http://example.org/other.png> .`, a)
    const renderAs = (entity: EntityModel) => Object.fromEntries(
      entity.rows?.map(row => [row.properties[0].term.value, row.values[0].renderAs]) ?? [])

    assert.deepEqual(renderAs(createEntity(cf, { showImages: true })), {
      [ns.schema.image.value]: 'Image',
      [ns.foaf.img.value]: 'Image',
      'http://example.org/p': undefined
    })
    assert.deepEqual(Object.values(renderAs(createEntity(cf, { showImages: false }))), [undefined, undefined, undefined])
  })

  it('collects types', () => {
    const cf = toClownface(`
      <http://example.org/a> a <http://schema.org/Person> .
      <http://schema.org/Person> <http://www.w3.org/2000/01/rdf-schema#label> "Person"@en .`, a)
    const entity = createEntity(cf)
    assert.deepEqual(entity.types?.map(t => t.label.value), ['Person'])
  })
})
