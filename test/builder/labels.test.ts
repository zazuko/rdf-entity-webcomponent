import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { DEFAULT_LABEL_PROPERTIES } from '../../src/builder/entityBuilder.ts'
import { getLabel } from '../../src/builder/labels.ts'
import { ns } from '../../src/namespaces.ts'
import rdf from '../../src/rdf-ext.ts'
import { toClownface } from '../support/serialization.ts'

const a = rdf.namedNode('http://example.org/a')
const options = { labelProperties: DEFAULT_LABEL_PROPERTIES, preferredLanguages: ['en'] }

describe('getLabel', () => {
  it('uses the value, language and datatype of literals', () => {
    const cf = rdf.clownface({ dataset: rdf.dataset() })
    assert.deepEqual(getLabel(cf.node(rdf.literal('chat', 'fr')), options), {
      language: 'fr',
      datatype: { value: 'langString', vocab: 'rdf' },
      value: 'chat'
    })
    assert.deepEqual(getLabel(cf.node(rdf.literal('42', ns.xsd.integer)), options), {
      datatype: { value: 'integer', vocab: 'xsd' },
      value: '42'
    })
  })

  it('follows the priority of the label properties', () => {
    const cf = toClownface(`
      <http://example.org/a> <http://www.w3.org/2000/01/rdf-schema#label> "rdfs" ;
        <http://xmlns.com/foaf/0.1/name> "foaf" .`, a)
    assert.equal(getLabel(cf, options).value, 'foaf')
    assert.equal(getLabel(cf, { ...options, labelProperties: [ns.rdfs.label, ns.foaf.name] }).value, 'rdfs')
  })

  it('tells which property the label comes from', () => {
    const cf = toClownface('<http://example.org/a> <http://schema.org/name> "A" .', a)
    assert.ok(ns.schema.name.equals(getLabel(cf, options).property ?? null))
  })

  it('prefers the highlight language, then the preferred languages', () => {
    const cf = toClownface(`
      <http://example.org/a> <http://schema.org/name> "Hallo"@de, "Hello"@en .`, a)
    assert.equal(getLabel(cf, { ...options, highlightLanguage: 'de' }).value, 'Hallo')
    assert.equal(getLabel(cf, { ...options, highlightLanguage: 'en' }).value, 'Hello')
    // `it` has no label: the preferred language, `en`, comes next
    assert.equal(getLabel(cf, { ...options, highlightLanguage: 'it' }).value, 'Hello')
  })

  it('follows the order of the preferred languages after the highlight language', () => {
    const cf = toClownface(`
      <http://example.org/a> <http://schema.org/name> "Hello"@en, "Bonjour"@fr, "Ciao"@it .`, a)
    const preferredLanguages = ['de', 'fr', 'it', 'en']
    assert.equal(getLabel(cf, { ...options, preferredLanguages, highlightLanguage: 'de' }).value, 'Bonjour')
    assert.equal(getLabel(cf, { ...options, preferredLanguages, highlightLanguage: 'it' }).value, 'Ciao')
  })

  it('uses any language when none of the languages has a label', () => {
    const cf = toClownface('<http://example.org/a> <http://schema.org/name> "Hej"@sv .', a)
    assert.deepEqual(getLabel(cf, { ...options, highlightLanguage: 'de' }), {
      property: ns.schema.name,
      language: 'sv',
      value: 'Hej'
    })
  })

  it('matches a regional label with its language', () => {
    const cf = toClownface(`
      <http://example.org/a> <http://schema.org/name> "Hello"@en, "Grüezi"@de-CH .`, a)
    assert.equal(getLabel(cf, { ...options, highlightLanguage: 'de' }).value, 'Grüezi')
  })

  it('uses the preferred languages without a highlight language', () => {
    const cf = toClownface(`
      <http://example.org/a> <http://schema.org/name> "Bonjour"@fr, "Hello"@en .`, a)
    assert.equal(getLabel(cf, { ...options, preferredLanguages: ['fr', 'en'] }).value, 'Bonjour')
    assert.equal(getLabel(cf, { ...options, preferredLanguages: ['en', 'fr'] }).value, 'Hello')
  })

  it('follows the languages in external labels too', () => {
    const cf = toClownface('<http://example.org/a> <http://example.org/p> "x" .', a)
    const externalLabels = toClownface(`
      <http://example.org/a> <http://schema.org/name> "Hello"@en, "Bonjour"@fr .`, a)
    const label = getLabel(cf, {
      ...options,
      preferredLanguages: ['de', 'fr', 'en'],
      highlightLanguage: 'de',
      externalLabels: rdf.clownface({ dataset: externalLabels.dataset })
    })
    assert.equal(label.value, 'Bonjour')
  })

  it('looks up labels in external labels', () => {
    const cf = toClownface('<http://example.org/a> <http://example.org/p> "x" .', a)
    const externalLabels = toClownface('<http://example.org/a> <http://schema.org/name> "External" .', a)
    const label = getLabel(cf, { ...options, externalLabels: rdf.clownface({ dataset: externalLabels.dataset }) })
    assert.equal(label.value, 'External')
  })

  it('prefers labels from the dataset over external labels', () => {
    const cf = toClownface('<http://example.org/a> <http://schema.org/name> "Local" .', a)
    const externalLabels = toClownface('<http://example.org/a> <http://schema.org/name> "External" .', a)
    const label = getLabel(cf, { ...options, externalLabels: rdf.clownface({ dataset: externalLabels.dataset }) })
    assert.equal(label.value, 'Local')
  })

  it('falls back to the end of the IRI', () => {
    const cf = toClownface('<http://example.org/a> <http://example.org/p> "x" .', a)
    assert.deepEqual(getLabel(cf, options), { value: 'a', fallbackLabel: true })
    assert.deepEqual(getLabel(cf.node(ns.schema.Person), options), {
      value: 'Person', vocab: 'schema', fallbackLabel: true
    })
  })
})
