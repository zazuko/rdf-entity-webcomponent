import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ns } from '../../src/namespaces.ts'
import rdf from '../../src/rdf-ext.ts'
import { DEFAULT_FEATURES } from '../../src/rich/features.ts'
import { DEFAULT_MARKDOWN_DATATYPES, matchesFormat } from '../../src/rich/formats.ts'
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
