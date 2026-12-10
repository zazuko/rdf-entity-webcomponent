import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { DEFAULT_FEATURES, FEATURES } from '../../src/rich/features.ts'
import type { Feature } from '../../src/rich/features.ts'
import { parseHtml, parseXml } from '../../src/rich/html.ts'
import { renderRich } from '../../src/rich/render.ts'
import { renderToString } from '../support/render.ts'

const render = (value: string, features: readonly Feature[] = DEFAULT_FEATURES, parse = parseHtml) =>
  renderToString(renderRich(parse(value), features)).replace(/ >/g, '>').trim()

describe('HTML', () => {
  it('renders the default features', () => {
    assert.equal(render('<p><b>bold</b> <i>it</i><br>next</p>'), '<p><strong>bold</strong> <em>it</em><br>next</p>')
    assert.equal(render('<a href="https://zazuko.com" title="Z">Zazuko</a>'),
      '<a href="https://zazuko.com/" title="Z" target="_blank" rel="noopener noreferrer">Zazuko</a>')
  })

  it('renders the other features only when enabled', () => {
    const value = '<h2>Title</h2><ul><li>a</li></ul><s>old</s>'
    assert.equal(render(value), '<p>Title</p><p>a</p>old')
    assert.equal(render(value, FEATURES), '<h2>Title</h2><ul><li>a</li></ul><del>old</del>')
    assert.equal(render('<img src="https://example.org/a.png" alt="A">', FEATURES), '<img src="https://example.org/a.png" alt="A">')
    assert.equal(render('<img src="https://example.org/a.png" alt="A">'), 'A')
  })

  it('keeps block containers as div, and the content of unknown elements', () => {
    assert.equal(render('<section><span style="color: red">text</span> <font>more</font></section>'), '<div>text more</div>')
  })

  it('decodes character references', () => {
    assert.equal(render('Fish &amp; Chips &lt;3'), 'Fish &amp; Chips &lt;3')
  })

  describe('security', () => {
    it('drops scripts, styles and embedded content', () => {
      assert.equal(render('a<script>alert(1)</script><style>p{}</style><iframe src="https://evil.org"></iframe><svg><script>x</script></svg>b'), 'ab')
    })

    it('drops event handlers and other attributes', () => {
      assert.equal(render('<b onclick="alert(1)" style="x" class="y">bold</b>'), '<strong>bold</strong>')
      assert.equal(render('<img src="x" onerror="alert(1)" alt="A">', FEATURES), 'A')
    })

    it('only links to http, https and mailto URLs', () => {
      assert.equal(render('<a href="javascript:alert(1)">a</a>'), 'a')
      assert.equal(render('<a href=" JaVaScRiPt:alert(1)">a</a>'), 'a')
      assert.equal(render('<a href="data:text/html,x">a</a>'), 'a')
      assert.equal(render('<a href="/relative">a</a>'), 'a')
    })

    it('drops comments', () => {
      assert.equal(render('a<!-- <script>alert(1)</script> -->b'), 'ab')
    })

    it('escapes text that looks like markup', () => {
      assert.equal(render('&lt;script&gt;alert(1)&lt;/script&gt;'), '&lt;script&gt;alert(1)&lt;/script&gt;')
    })
  })
})

describe('XML', () => {
  const parse = parseXml

  it('renders XHTML elements by local name', () => {
    assert.equal(render('<x:p xmlns:x="http://www.w3.org/1999/xhtml">a <x:strong>b</x:strong></x:p>', DEFAULT_FEATURES, parse),
      '<p>a <strong>b</strong></p>')
  })

  it('reduces other elements to their content, including CDATA', () => {
    assert.equal(render('<book><title-of>Alice</title-of> <note><![CDATA[<i>not markup</i>]]></note></book>', DEFAULT_FEATURES, parse),
      'Alice &lt;i&gt;not markup&lt;/i&gt;')
  })

  it('drops processing instructions and scripts', () => {
    assert.equal(render('<?xml version="1.0"?><r>a<script>alert(1)</script></r>', DEFAULT_FEATURES, parse), 'a')
  })
})
