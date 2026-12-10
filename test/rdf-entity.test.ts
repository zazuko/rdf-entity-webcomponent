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
      simplifiedMode: 'simplified-mode'
    })
  })
})
