import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import rdf from '../src/rdf-ext.js'
import { createEntity } from '../src/builder/entityBuilder.js'
import { toClownface } from './support/serialization.js'
import { assertEntity } from './support/assertEntity.js'
import { battery } from './battery.js'

describe('entityBuilder', () => {
  it('should be a function', () => {
    assert.equal(typeof createEntity, 'function')
  })

  it('should create a model', () => {
    const data = '<a> <b> <c>.'
    const cf = toClownface(data, rdf.namedNode('a'))
    const result = createEntity(cf)

    assertEntity(result)
  })

  it('embeds blank nodes', () => {
    const data = '<a> <a> [ <a> [ <a> [ <a> [ <a> <a> ] ] ] ] .'
    const cf = toClownface(data, rdf.namedNode('a'))
    const result = createEntity(cf)

    assertEntity(result)
  })

  it('breaks circular references', () => {
    const data = '_:a <a> [ <b> _:a] .'
    const cf = toClownface(data, rdf.blankNode('_:a'))

    const result = createEntity(cf)
    assertEntity(result)
  })
})

describe('default', () => {
  for (const [testName, [turtle, term]] of Object.entries(battery)) {
    it(testName, (t) => {
      const cf = toClownface(turtle, term)
      const result = createEntity(cf)

      t.assert.snapshot([turtle, term, result])

      assertEntity(result)
    })
  }
})

describe('ignore property', () => {
  for (const [testName, [turtle, term]] of Object.entries(battery)) {
    it(testName, (t) => {
      const cf = toClownface(turtle, term)

      const options = {
        embedNamedNodes: true,
        embedBlankNodes: true,
        ignoreProperties: rdf.termSet(
          [rdf.namedNode('http://www.w3.org/2000/01/rdf-schema#label')])
      }

      const result = createEntity(cf, options)

      t.assert.snapshot([turtle, term, result])

      assertEntity(result)
    })
  }
})

describe('no grouping by value or property', () => {
  for (const [testName, [turtle, term]] of Object.entries(battery)) {
    it(testName, (t) => {
      const cf = toClownface(turtle, term)

      const options = {
        groupValuesByProperty: false,
        groupPropertiesByValue: false,
        embedNamedNodes: true,
        embedBlankNodes: true
      }

      const result = createEntity(cf, options)

      t.assert.snapshot([turtle, term, result])

      assertEntity(result)
    })
  }
})

it('do not repeat with compactMode false', (t) => {
  const data = `
<a> <d> <e> ;
    <d> <e> .
<e> <b> <c>.
`
  const cf = toClownface(data, rdf.namedNode('a'))

  const options = {
    embedLists: true,
    embedNamedNodes: true,
    groupValuesByProperty: true,
    groupPropertiesByValue: true,
    externalLabels: rdf.clownface({ dataset: rdf.dataset() }),
    preferredLanguages: ['de', 'fr', 'it', 'en']
  }

  const result = createEntity(cf, options)

  t.assert.snapshot(result)
})

it('do not repeat with compactMode true', (t) => {
  const data = `
<a> <d> <e> ;
    <d> <e> .
<e> <b> <c>.
`

  const cf = toClownface(data, rdf.namedNode('a'))

  const options = {
    embedLists: false,
    embedNamedNodes: true,
    groupValuesByProperty: false,
    groupPropertiesByValue: false,
    externalLabels: rdf.clownface({ dataset: rdf.dataset() }),
    preferredLanguages: ['de', 'fr', 'it', 'en']
  }
  const result = createEntity(cf, options)

  t.assert.snapshot(result)
})

it('fetch languages', (t) => {
  const data = `
<a> <http://schema.org/name> "Or me" ;
    <http://schema.org/name> "Me"@de .
`
  const cf = toClownface(data, rdf.namedNode('a'))

  const options = {
    externalLabels: rdf.clownface({ dataset: rdf.dataset() }),
    preferredLanguages: ['de', 'fr', 'it', 'en']
  }
  const result = createEntity(cf, options)
  t.assert.snapshot(result)
})

it('show images foaf', (t) => {
  const data = `
<dog> <http://xmlns.com/foaf/0.1/img> <dogImg> .
`
  const cf = toClownface(data, rdf.namedNode('dog'))

  const options = {
    showImages: true
  }
  const result = createEntity(cf, options)
  t.assert.snapshot(result)
})

it('show images schema', (t) => {
  const data = `
<cat> <http://schema.org/image> <catImg> .
`
  const cf = toClownface(data, rdf.namedNode('cat'))

  const options = {
    showImages: true
  }
  const result = createEntity(cf, options)
  t.assert.snapshot(result)
})
