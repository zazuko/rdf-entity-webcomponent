import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { renderToString } from './support/render.ts'
import { RdfEntity } from '../src/rdf-entity.ts'
import rdf from '../src/rdf-ext.ts'

const ex = (name: string) => rdf.namedNode(`http://example.org/${name}`)
const turtle = `
  <http://example.org/a> <http://example.org/p> "1" .
  <http://example.org/b> <http://example.org/p> "2" .`

function element (textContent?: string) {
  const el = new RdfEntity()
  if (textContent !== undefined) {
    Object.defineProperty(el, 'textContent', { value: textContent })
  }
  return el
}

const entityIds = (html: string) => [...html.matchAll(/<div id="([^"]+)" class="entity /g)].map(m => m[1])

describe('rdf-entity', () => {
  it('requires a dataset', () => {
    assert.equal(renderToString(element().render()), 'requires a dataset')
  })

  it('tells when the dataset is empty', () => {
    const el = element()
    el.dataset = rdf.dataset()
    assert.equal(renderToString(el.render()), 'No quads')
  })

  it('renders the dataset', () => {
    const el = element()
    el.dataset = rdf.parse(turtle)
    assert.deepEqual(entityIds(renderToString(el.render())), [ex('a').value, ex('b').value])
  })

  it('renders Turtle from its content', () => {
    const el = element(turtle)
    assert.deepEqual(entityIds(renderToString(el.render())), [ex('a').value, ex('b').value])
  })

  it('shows parsing errors', () => {
    assert.match(renderToString(element('not turtle').render()), /^Error: /)
  })

  it('starts with the entity given by the term attribute', () => {
    const el = element(turtle)
    el.term = ex('b').value
    assert.deepEqual(entityIds(renderToString(el.render())), [ex('b').value, ex('a').value])
  })

  it('gives priority to the terms property over the term attribute', () => {
    const el = element()
    el.dataset = rdf.parse(turtle + '<http://example.org/c> <http://example.org/p> "3" .')
    el.term = ex('b').value
    el.terms = [ex('c')]
    assert.deepEqual(entityIds(renderToString(el.render())), [ex('c').value, ex('a').value, ex('b').value])
  })

  it('has the default options', () => {
    const el = element()
    assert.equal(el.maxLevel, 3)
    assert.deepEqual(el.preferredLanguages, ['en', 'fr', 'de', 'it'])
    assert.equal(el.technicalCues, false)
  })

  it('maps attributes to properties', () => {
    const attributes = Object.fromEntries(Object.entries(RdfEntity.properties)
      .map(([name, declaration]) => [name, declaration.attribute]))
    assert.deepEqual(attributes, {
      dataset: false,
      terms: false,
      term: 'term',
      technicalCues: 'technical-cues',
      compactMode: 'compact-mode',
      preferredLanguages: 'preferred-languages',
      embedNamedNodes: 'embed-named-nodes',
      embedBlankNodes: 'embed-blank-nodes',
      embedLists: 'embed-lists',
      highlightLanguage: 'highlight-language',
      maxLevel: 'max-level',
      showImages: 'show-images',
      simplifiedMode: 'simplified-mode',
      propertyOrder: 'property-order',
      renderMarkdown: 'render-markdown',
      markdownDatatypes: 'markdown-datatypes',
      markdownProperties: 'markdown-properties',
      markdownFeatures: 'markdown-features',
      renderHtml: 'render-html',
      htmlDatatypes: 'html-datatypes',
      htmlProperties: 'html-properties',
      htmlFeatures: 'html-features',
      renderXml: 'render-xml',
      xmlDatatypes: 'xml-datatypes',
      xmlProperties: 'xml-properties',
      xmlFeatures: 'xml-features'
    })
  })

  describe('property order', () => {
    const fromAttribute = (value: string) => {
      const converter = RdfEntity.properties.propertyOrder.converter as { fromAttribute: (value: string) => unknown }
      return converter.fromAttribute(value)
    }

    it('reads the attribute as a list separated by whitespace', () => {
      assert.deepEqual(fromAttribute(' schema:name\n  http://example.org/p '), ['schema:name', 'http://example.org/p'])
    })

    it('reads the attribute as a JSON array', () => {
      assert.deepEqual(fromAttribute('["schema:name", "http://example.org/p"]'), ['schema:name', 'http://example.org/p'])
    })

    it('displays the listed properties first', () => {
      const el = element(`
        @prefix schema: <http://schema.org/> .
        <http://example.org/a> schema:name "A" ; schema:description "Desc" ; schema:about "About" .`)
      const rowProperties = () => [...renderToString(el.render()).matchAll(/<a href="http:\/\/schema.org\/(\w+)"/g)].map(m => m[1])
      assert.deepEqual(rowProperties(), ['about', 'description', 'name'])
      el.propertyOrder = ['schema:name', 'http://schema.org/description']
      assert.deepEqual(rowProperties(), ['name', 'description', 'about'])
    })
  })

  describe('Markdown', () => {
    const turtle = `
      @prefix schema: <http://schema.org/> .
      <http://example.org/a>
        schema:description "**typed**"^^<https://www.iana.org/assignments/media-types/text/markdown> ;
        schema:text "**plain**" .`

    it('is not rendered by default', () => {
      const html = renderToString(element(turtle).render())
      assert.match(html, /\*\*typed\*\*/)
      assert.doesNotMatch(html, /<strong>/)
    })

    it('renders literals with a Markdown datatype', () => {
      const el = element(turtle)
      el.renderMarkdown = true
      const html = renderToString(el.render())
      assert.match(html, /<div class="rich markdown"><p><strong>typed<\/strong><\/p><\/div>/)
      assert.match(html, /\*\*plain\*\*/)
    })

    it('renders the literals of the given properties', () => {
      const el = element(turtle)
      el.renderMarkdown = true
      el.markdownProperties = ['schema:text']
      assert.match(renderToString(el.render()), /<strong>plain<\/strong>/)
    })

    it('renders literals of any datatype with *', () => {
      const el = element(turtle)
      el.renderMarkdown = true
      el.markdownDatatypes = ['*']
      const html = renderToString(el.render())
      assert.match(html, /<strong>typed<\/strong>/)
      assert.match(html, /<strong>plain<\/strong>/)
    })

    it('renders only the given features', () => {
      const el = element(turtle)
      el.renderMarkdown = true
      el.markdownFeatures = ['emphasis']
      const html = renderToString(el.render())
      assert.doesNotMatch(html, /<strong>/)
      assert.match(html, /<div class="rich markdown"><p>typed<\/p><\/div>/)
    })

    it('keeps the technical cues', () => {
      const el = element(turtle)
      el.renderMarkdown = true
      el.technicalCues = true
      assert.match(renderToString(el.render()), /<strong>typed<\/strong>.*<span class="datatype">/)
    })
  })

  describe('HTML and XML', () => {
    const turtle = `
      @prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
      @prefix schema: <http://schema.org/> .
      <http://example.org/a>
        schema:description "<b>html</b><script>alert(1)</script>"^^rdf:HTML ;
        schema:text "<x:em xmlns:x='http://www.w3.org/1999/xhtml'>xml</x:em>"^^rdf:XMLLiteral .`

    it('are not rendered by default', () => {
      const html = renderToString(element(turtle).render())
      assert.doesNotMatch(html, /<strong>|<em>/)
      assert.match(html, /&lt;b&gt;html&lt;\/b&gt;/)
    })

    it('render HTML literals', () => {
      const el = element(turtle)
      el.renderHtml = true
      const html = renderToString(el.render())
      assert.match(html, /<div class="rich html"><strong>html<\/strong><\/div>/)
      assert.doesNotMatch(html, /<script/)
    })

    it('render XML literals', () => {
      const el = element(turtle)
      el.renderXml = true
      assert.match(renderToString(el.render()), /<div class="rich xml"><em>xml<\/em><\/div>/)
    })

    it('render only the given features', () => {
      const el = element(turtle)
      el.renderHtml = true
      el.htmlFeatures = ['emphasis']
      assert.match(renderToString(el.render()), /<div class="rich html">html<\/div>/)
    })

    it('render the literals of the given properties', () => {
      const el = element('<http://example.org/a> <http://schema.org/text> "<i>plain</i>" .')
      el.renderHtml = true
      el.htmlProperties = ['schema:text']
      assert.match(renderToString(el.render()), /<em>plain<\/em>/)
    })
  })
})
