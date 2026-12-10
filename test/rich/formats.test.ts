import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ns } from '../../src/namespaces.ts'
import rdf from '../../src/rdf-ext.ts'
import { DEFAULT_FEATURES } from '../../src/rich/features.ts'
import { DEFAULT_HTML_DATATYPES, DEFAULT_MARKDOWN_DATATYPES, DEFAULT_XML_DATATYPES, matchesFormat, selectFormat } from '../../src/rich/formats.ts'
import type { FormatOptions } from '../../src/rich/formats.ts'

const markdownType = DEFAULT_MARKDOWN_DATATYPES[0]
const format = (options: Partial<FormatOptions> = {}): FormatOptions => ({
  enabled: true, datatypes: DEFAULT_MARKDOWN_DATATYPES, properties: [], features: DEFAULT_FEATURES, ...options
})
const description = ns.schema.description

describe('matchesFormat', () => {
  it('is disabled by default', () => {
    assert.equal(matchesFormat(rdf.literal('**a**', markdownType), description, undefined), false)
    assert.equal(matchesFormat(rdf.literal('**a**', markdownType), description, format({ enabled: false })), false)
  })

  it('matches literals by datatype', () => {
    assert.equal(matchesFormat(rdf.literal('**a**', markdownType), description, format()), true)
    assert.equal(matchesFormat(rdf.literal('**a**'), description, format()), false)
    assert.equal(matchesFormat(rdf.literal('**a**', 'en'), description, format()), false)
  })

  it('matches literals by property', () => {
    assert.equal(matchesFormat(rdf.literal('**a**'), description, format({ properties: [description] })), true)
    assert.equal(matchesFormat(rdf.literal('**a**'), ns.schema.name, format({ properties: [description] })), false)
  })

  it('can match any datatype', () => {
    assert.equal(matchesFormat(rdf.literal('**a**', 'en'), description, format({ anyDatatype: true })), true)
  })

  it('only matches literals', () => {
    assert.equal(matchesFormat(rdf.namedNode('http://example.org/a'), description, format({ anyDatatype: true })), false)
  })
})

describe('selectFormat', () => {
  const html = DEFAULT_HTML_DATATYPES[0]
  const xml = DEFAULT_XML_DATATYPES[0]

  it('selects the format of the datatype', () => {
    const formats = { Markdown: format(), HTML: format({ datatypes: DEFAULT_HTML_DATATYPES }), XML: format({ datatypes: DEFAULT_XML_DATATYPES }) }
    assert.equal(selectFormat(rdf.literal('a', markdownType), description, formats), 'Markdown')
    assert.equal(selectFormat(rdf.literal('a', html), description, formats), 'HTML')
    assert.equal(selectFormat(rdf.literal('a', xml), description, formats), 'XML')
    assert.equal(selectFormat(rdf.literal('a'), description, formats), undefined)
  })

  it('prefers a format selected by datatype or property over one allowing any datatype', () => {
    const formats = { Markdown: format({ anyDatatype: true }), HTML: format({ datatypes: DEFAULT_HTML_DATATYPES }) }
    assert.equal(selectFormat(rdf.literal('a', html), description, formats), 'HTML')
    assert.equal(selectFormat(rdf.literal('a'), description, formats), 'Markdown')
    const byProperty = { Markdown: format({ anyDatatype: true }), XML: format({ datatypes: [], properties: [description] }) }
    assert.equal(selectFormat(rdf.literal('a'), description, byProperty), 'XML')
  })

  it('ignores disabled formats', () => {
    const formats = { HTML: format({ enabled: false, datatypes: DEFAULT_HTML_DATATYPES }) }
    assert.equal(selectFormat(rdf.literal('a', html), description, formats), undefined)
  })
})
