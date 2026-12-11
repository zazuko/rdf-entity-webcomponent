import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { IMAGE_PROTOCOLS, LINK_PROTOCOLS, isSafeLink, safeUrl } from '../src/url.ts'

describe('isSafeLink', () => {
  it('accepts the IRIs with a link scheme', () => {
    for (const iri of ['http://example.org/a', 'HTTPS://example.org/a', 'mailto:alice@example.org']) {
      assert.equal(isSafeLink(iri), true, iri)
    }
  })

  it('accepts relative IRIs, which use the scheme of the page', () => {
    for (const iri of ['a', '/a', '#a', '//example.org/a', 'http:a']) {
      assert.equal(isSafeLink(iri), true, iri)
    }
  })

  it('rejects the other schemes, whatever their case or the characters around them', () => {
    for (const iri of [
      'javascript:alert(1)', 'JavaScript:alert(1)', ' javascript:alert(1)', '\u0000javascript:alert(1)',
      'java\tscript:alert(1)', 'vbscript:x', 'data:text/html,x', 'urn:x:y', 'http://[::1'
    ]) {
      assert.equal(isSafeLink(iri), false, JSON.stringify(iri))
    }
  })
})

describe('safeUrl', () => {
  it('returns the URLs with an allowed scheme', () => {
    assert.equal(safeUrl('http://example.org/a', LINK_PROTOCOLS), 'http://example.org/a')
    assert.equal(safeUrl('HTTPS://example.org/a', LINK_PROTOCOLS), 'https://example.org/a')
    assert.equal(safeUrl('mailto:alice@example.org', LINK_PROTOCOLS), 'mailto:alice@example.org')
    assert.equal(safeUrl('mailto:alice@example.org', IMAGE_PROTOCOLS), undefined)
  })

  it('rejects the other schemes, whatever their case', () => {
    for (const value of ['javascript:alert(1)', 'JavaScript:alert(1)', 'JAVASCRIPT:alert(1)', 'vbscript:x', 'data:text/html,x', 'urn:x:y']) {
      assert.equal(safeUrl(value, LINK_PROTOCOLS), undefined, value)
    }
  })

  it('reads the scheme as a browser does, around spaces and control characters', () => {
    for (const value of [' javascript:alert(1)', '\tjavascript:alert(1)', '\u0000javascript:alert(1)', 'java\tscript:alert(1)', 'java\nscript:alert(1)']) {
      assert.equal(safeUrl(value, LINK_PROTOCOLS), undefined, JSON.stringify(value))
    }
  })

  it('rejects values that are not absolute URLs', () => {
    for (const value of [undefined, '', 'a', '/a', '//example.org/a']) {
      assert.equal(safeUrl(value, LINK_PROTOCOLS), undefined, JSON.stringify(value))
    }
  })
})
