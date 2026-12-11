import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { renderToString } from '../support/render.ts'
import { EntityList } from '../../src/components/EntityList.ts'
import { getBuilderOptions } from '../../src/options.ts'
import rdf from '../../src/rdf-ext.ts'
import type { WebComponentOptions } from '../../src/options.ts'

const renderTurtle = (turtle: string, options: WebComponentOptions = {}) =>
  renderToString(EntityList({ dataset: rdf.parse(turtle) }, getBuilderOptions(options)))

describe('EntityList', () => {
  it('links subjects described in the dataset to their anchor', () => {
    const html = renderTurtle(`
      <http://example.org/a> <http://example.org/p> <http://example.org/b> .
      <http://example.org/b> <http://example.org/p> "x" .`)
    assert.match(html, /<div id="http:\/\/example.org\/b" class="entity /)
    assert.match(html, /<a href="#http:\/\/example.org\/b" title="http:\/\/example.org\/b">b<\/a>/)
  })

  it('links other IRIs to themselves', () => {
    const html = renderTurtle('<http://example.org/a> <http://example.org/p> <http://example.org/elsewhere> .')
    assert.match(html, /<a href="http:\/\/example.org\/elsewhere" title="http:\/\/example.org\/elsewhere">elsewhere<\/a>/)
  })

  it('links IRIs with a mailto scheme', () => {
    const html = renderTurtle('<http://example.org/a> <http://example.org/p> <mailto:alice@example.org> .')
    assert.match(html, /<a href="mailto:alice@example.org" title="mailto:alice@example.org">/)
  })

  it('does not link IRIs with an unsafe scheme, whatever their case', () => {
    for (const iri of ['javascript:alert(document.domain)', 'JavaScript:alert(1)', 'data:text/html,x', 'urn:isbn:0451450523']) {
      const html = renderTurtle(`<http://example.org/a> <http://example.org/p> <${iri}> .`)
      assert.doesNotMatch(html, /href="(?!#|http:\/\/example\.org\/)/, iri)
      assert.ok(html.includes(`<span title="${iri}">`), iri)
    }
  })

  it('does not link properties with an unsafe scheme', () => {
    const html = renderTurtle('<http://example.org/a> <javascript:alert(1)> "x" .')
    assert.doesNotMatch(html, /href="(?!#|http:\/\/example\.org\/)/)
    assert.ok(html.includes('<span title="javascript:alert(1)">'))
  })

  it('links subjects with an unsafe scheme to their anchor only', () => {
    const html = renderTurtle(`
      <http://example.org/a> <http://example.org/p> <javascript:alert(1)> .
      <javascript:alert(1)> <http://example.org/p> "x" .`)
    assert.doesNotMatch(html, /href="(?!#|http:\/\/example\.org\/)/)
    assert.ok(html.includes('<a href="#javascript:alert(1)"'))
  })

  it('gives blank nodes generated anchors', () => {
    const html = renderTurtle('_:x <http://example.org/p> "x" .')
    assert.match(html, /<div id="blank-1"/)
  })

  it('does not link literals', () => {
    const html = renderTurtle('<http://example.org/a> <http://example.org/p> "just text" .')
    assert.match(html, /<div>just text<\/div>/)
  })

  it('shows technical cues only when asked to', () => {
    const turtle = '<http://example.org/a> <http://schema.org/name> "Name"@en ; <http://example.org/p> 42 .'
    const withCues = renderTurtle(turtle, { technicalCues: true })
    assert.match(withCues, /<span class="vocab">schema<\/span>/)
    assert.match(withCues, /<span class="language">en<\/span>/)
    assert.match(withCues, /<span class="datatype">xsd :integer<\/span>/)

    const withoutCues = renderTurtle(turtle)
    assert.doesNotMatch(withoutCues, /class="(vocab|language|datatype)"/)
  })

  it('brings down literals that are not in the first preferred language', () => {
    const html = renderTurtle('<http://example.org/a> <http://example.org/p> "Hello"@en, "Hallo"@de .', {
      preferredLanguages: ['en', 'de']
    })
    assert.match(html, /<div>Hello<\/div>/)
    assert.match(html, /<div class="bring-down">Hallo<\/div>/)
  })

  it('renders images when showImages is enabled', () => {
    const turtle = '<http://example.org/a> <http://schema.org/image> <http://example.org/cat.png> .'
    assert.match(renderTurtle(turtle, { showImages: true }),
      /<div class="img-container"><img alt="http:\/\/example.org\/cat.png" src="http:\/\/example.org\/cat.png">/)
    assert.doesNotMatch(renderTurtle(turtle), /<img/)
  })

  for (const compactMode of [false, true]) {
    it(`renders RDF lists as ordered lists (compactMode: ${compactMode})`, () => {
      const turtle = '<http://example.org/a> <http://example.org/p> ( "one" "two" ) .'
      assert.match(renderTurtle(turtle, { embedLists: true, compactMode }),
        /<ol class="value"> <li> <div>one<\/div><\/li> <li> <div>two<\/div><\/li> <\/ol>/)
      assert.doesNotMatch(renderTurtle(turtle, { compactMode }), /<ol/)
    })
  }

  it('shows types in the header in simplified mode', () => {
    const turtle = `
      <http://example.org/a> a <http://schema.org/Person> ; <http://schema.org/name> "Alice" ;
        <http://example.org/age> 42 .`
    const html = renderTurtle(turtle, { simplifiedMode: true })
    assert.doesNotMatch(html, /entity-header/)
    assert.match(html, /Alice.*Person.*age.*42/)
    // types and labels are not repeated as rows
    assert.doesNotMatch(html, />type</)
    assert.doesNotMatch(html, />name</)
  })

  for (const compactMode of [false, true]) {
    it(`removes duplicate values coming from different graphs (compactMode: ${compactMode})`, () => {
      const html = renderTurtle(`
        <http://example.org/g1> { <http://example.org/a> <http://example.org/p> "x" . }
        <http://example.org/g2> { <http://example.org/a> <http://example.org/p> "x" . }`, { compactMode })
      assert.equal(html.match(/<div>x<\/div>/g)?.length, 1)
    })
  }
})
