import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { DEFAULT_LABEL_PROPERTIES } from '../src/builder/entityBuilder.ts'
import { ns } from '../src/namespaces.ts'
import { DEFAULT_BUILDER_OPTIONS, getBuilderOptions, toTerm } from '../src/options.ts'
import rdf from '../src/rdf-ext.ts'
import { DEFAULT_FEATURES } from '../src/rich/features.ts'
import { DEFAULT_HTML_DATATYPES, DEFAULT_MARKDOWN_DATATYPES, DEFAULT_XML_DATATYPES } from '../src/rich/formats.ts'

describe('getBuilderOptions', () => {
  it('has defaults', () => {
    assert.deepEqual(DEFAULT_BUILDER_OPTIONS.preferredLanguages, ['en', 'fr', 'de', 'it'])
    assert.equal(DEFAULT_BUILDER_OPTIONS.highlightLanguage, 'en')
    assert.equal(DEFAULT_BUILDER_OPTIONS.maxLevel, 3)
    for (const key of ['technicalCues', 'embedLists', 'embedNamedNodes', 'embedBlankNodes', 'showImages',
      'simplifiedMode', 'groupValuesByProperty', 'groupPropertiesByValue'] as const) {
      assert.equal(DEFAULT_BUILDER_OPTIONS[key], false, key)
    }
    assert.equal(DEFAULT_BUILDER_OPTIONS.ignoreProperties?.size, 0)
  })

  it('highlights the first preferred language', () => {
    assert.equal(getBuilderOptions({ preferredLanguages: ['de', 'en'] }).highlightLanguage, 'de')
    assert.equal(getBuilderOptions({ preferredLanguages: [] }).highlightLanguage, undefined)
  })

  it('groups values and properties in compact mode', () => {
    const options = getBuilderOptions({ compactMode: true })
    assert.equal(options.groupValuesByProperty, true)
    assert.equal(options.groupPropertiesByValue, true)
  })

  it('hides types and labels in simplified mode', () => {
    const options = getBuilderOptions({ simplifiedMode: true })
    for (const property of [ns.rdf.type, ...DEFAULT_LABEL_PROPERTIES]) {
      assert.ok(options.ignoreProperties?.has(property), property.value)
    }
  })

  it('passes the other options through', () => {
    const options = getBuilderOptions({ maxLevel: 1, embedLists: true, technicalCues: true })
    assert.equal(options.maxLevel, 1)
    assert.equal(options.embedLists, true)
    assert.equal(options.technicalCues, true)
  })
})

describe('toTerm', () => {
  it('expands known prefixes', () => {
    assert.ok(toTerm('schema:name').equals(ns.schema.name))
    assert.ok(toTerm('rdf:type').equals(ns.rdf.type))
  })

  it('keeps IRIs as they are', () => {
    assert.equal(toTerm('http://example.org/p').value, 'http://example.org/p')
    assert.equal(toTerm(' http://schema.org/name ').value, 'http://schema.org/name')
    assert.equal(toTerm('urn:example:p').value, 'urn:example:p')
    assert.equal(toTerm('schema://not-a-prefix').value, 'schema://not-a-prefix')
  })

  it('keeps terms as they are', () => {
    const term = rdf.namedNode('http://example.org/p')
    assert.equal(toTerm(term), term)
  })

  it('is used for the property order', () => {
    const { propertyOrder } = getBuilderOptions({ propertyOrder: ['schema:name', 'http://example.org/p'] })
    assert.deepEqual(propertyOrder?.map(term => term.value), [ns.schema.name.value, 'http://example.org/p'])
    assert.deepEqual(DEFAULT_BUILDER_OPTIONS.propertyOrder, [])
  })
})

describe('Markdown options', () => {
  it('are disabled by default, with the well-known datatypes and basic features', () => {
    const { markdown } = DEFAULT_BUILDER_OPTIONS
    assert.equal(markdown?.enabled, false)
    assert.equal(markdown?.datatypes, DEFAULT_MARKDOWN_DATATYPES)
    assert.equal(markdown?.anyDatatype, false)
    assert.deepEqual(markdown?.properties, [])
    assert.deepEqual(markdown?.features, DEFAULT_FEATURES)
  })

  it('can be configured', () => {
    const { markdown } = getBuilderOptions({
      renderMarkdown: true,
      markdownDatatypes: ['http://example.org/md'],
      markdownProperties: ['schema:description'],
      markdownFeatures: ['strong', 'image', 'unknown']
    })
    assert.equal(markdown?.enabled, true)
    assert.deepEqual(markdown?.datatypes.map(t => t.value), ['http://example.org/md'])
    assert.deepEqual(markdown?.properties.map(t => t.value), [ns.schema.description.value])
    assert.deepEqual(markdown?.features, ['strong', 'image'])
  })

  it('accepts * for any datatype', () => {
    const { markdown } = getBuilderOptions({ renderMarkdown: true, markdownDatatypes: ['*'] })
    assert.equal(markdown?.anyDatatype, true)
    assert.deepEqual(markdown?.datatypes, [])
  })
})

describe('HTML and XML options', () => {
  it('are disabled by default, with the well-known datatypes and basic features', () => {
    const { html, xml } = DEFAULT_BUILDER_OPTIONS
    assert.equal(html?.enabled, false)
    assert.equal(html?.datatypes, DEFAULT_HTML_DATATYPES)
    assert.deepEqual(html?.features, DEFAULT_FEATURES)
    assert.equal(xml?.enabled, false)
    assert.equal(xml?.datatypes, DEFAULT_XML_DATATYPES)
    assert.deepEqual(xml?.features, DEFAULT_FEATURES)
  })

  it('can be configured', () => {
    const { html, xml } = getBuilderOptions({
      renderHtml: true,
      htmlDatatypes: ['*'],
      htmlFeatures: ['list'],
      renderXml: true,
      xmlProperties: ['schema:text']
    })
    assert.equal(html?.enabled, true)
    assert.equal(html?.anyDatatype, true)
    assert.deepEqual(html?.features, ['list'])
    assert.equal(xml?.enabled, true)
    assert.deepEqual(xml?.properties.map(t => t.value), [ns.schema.text.value])
  })
})
