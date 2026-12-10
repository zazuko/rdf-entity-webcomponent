import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { DEFAULT_FEATURES, FEATURES } from '../../src/rich/features.ts'
import type { Feature } from '../../src/rich/features.ts'
import { convertTokens, decodeEntities, parseMarkdown } from '../../src/rich/markdown.ts'
import { renderRich } from '../../src/rich/render.ts'
import { renderToString } from '../support/render.ts'

const render = (markdown: string, features: readonly Feature[] = DEFAULT_FEATURES) =>
  renderToString(renderRich(parseMarkdown(markdown), features)).replace(/ >/g, '>').trim()

describe('Markdown', () => {
  describe('with the default features', () => {
    it('renders bold, emphasis and line breaks', () => {
      assert.equal(render('**bold** and _emphasis_\nnext line'),
        '<p><strong>bold</strong> and <em>emphasis</em><br>next line</p>')
    })

    it('renders paragraphs', () => {
      assert.equal(render('one\n\ntwo'), '<p>one</p><p>two</p>')
    })

    it('opens links in a new tab, without opener nor referrer', () => {
      assert.equal(render('[Zazuko](https://zazuko.com "Title")'),
        '<p><a href="https://zazuko.com/" title="Title" target="_blank" rel="noopener noreferrer">Zazuko</a></p>')
    })

    it('links URLs, as GitHub does', () => {
      assert.match(render('see https://zazuko.com'), /<a href="https:\/\/zazuko.com\/"/)
    })

    it('renders the other items as text', () => {
      assert.equal(render('~~del~~ `code`'), '<p>del code</p>')
      assert.equal(render('# Title'), '<p>Title</p>')
      assert.equal(render('- a\n- b'), '<p>a</p><p>b</p>')
      assert.equal(render('> quote'), '<p>quote</p>')
      assert.equal(render('```\nconst a = 1\n```'), '<p>const a = 1</p>')
      assert.equal(render('![alt text](https://example.org/a.png)'), '<p>alt text</p>')
      assert.equal(render('a\n\n---\n\nb'), '<p>a</p><p>b</p>')
      assert.equal(render('| a | b |\n|---|---|\n| 1 | 2 |'), '<p>a b </p><p>1 2 </p>')
    })
  })

  describe('with all the features', () => {
    it('renders everything', () => {
      assert.equal(render('~~del~~ `code`', FEATURES), '<p><del>del</del> <code>code</code></p>')
      assert.equal(render('## Title', FEATURES), '<h2>Title</h2>')
      assert.equal(render('1. a\n2. b', FEATURES), '<ol><li>a</li><li>b</li></ol>')
      assert.equal(render('> quote', FEATURES), '<blockquote><p>quote</p></blockquote>')
      assert.equal(render('```\n<b>\n```', FEATURES), '<pre>&lt;b&gt;</pre>')
      assert.equal(render('![alt](https://example.org/a.png)', FEATURES),
        '<p><img src="https://example.org/a.png" alt="alt"></p>')
      assert.equal(render('---', FEATURES), '<hr>')
      assert.equal(render('| a |\n|---|\n| 1 |', FEATURES),
        '<table><thead><tr><th>a</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>')
    })

    it('renders task lists', () => {
      assert.equal(render('- [x] done\n- [ ] todo', FEATURES), '<ul><li>☑ done</li><li>☐ todo</li></ul>')
    })
  })

  it('renders only the given features', () => {
    assert.equal(render('**bold** [link](https://zazuko.com)', ['strong']), '<p><strong>bold</strong> link</p>')
    assert.equal(render('a\nb', []), '<p>a b</p>')
  })

  describe('security', () => {
    it('displays raw HTML as text', () => {
      assert.equal(render('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;')
      assert.equal(render('text <b onclick="alert(1)">bold</b>', FEATURES),
        '<p>text &lt;b onclick=&quot;alert(1)&quot;&gt;bold&lt;/b&gt;</p>')
      assert.doesNotMatch(render('<img src=x onerror="alert(1)">', FEATURES), /<img/)
    })

    it('only links to http, https and mailto URLs', () => {
      assert.equal(render('[a](javascript:alert(1))'), '<p>a</p>')
      assert.equal(render('[a](vbscript:alert(1))'), '<p>a</p>')
      assert.equal(render('[a](data:text/html,<script>alert(1)</script>)'), '<p>a</p>')
      assert.equal(render('[a](/relative)'), '<p>a</p>')
      assert.match(render('[a](mailto:hello@example.org)'), /href="mailto:hello@example.org"/)
    })

    it('only displays http and https images', () => {
      assert.equal(render('![alt](data:image/png;base64,AAAA)', FEATURES), '<p>alt</p>')
      assert.equal(render('![alt](javascript:alert(1))', FEATURES), '<p>alt</p>')
    })

    it('escapes attributes', () => {
      assert.match(render('[a](https://example.org/"onmouseover="alert(1) "t\\"itle")'), /href="https:\/\/example.org\/%22onmouseover=%22alert\(1\)"/)
    })
  })

  it('keeps escaped characters', () => {
    assert.equal(render('\\*not emphasis\\*'), '<p>*not emphasis*</p>')
  })

  it('displays links without a URL as text', () => {
    assert.equal(render('[a]()'), '<p>a</p>')
  })

  it('displays unknown tokens as text, or as their content', () => {
    const unknown = { type: 'unknown', raw: 'raw text' }
    const withTokens = { type: 'unknown', raw: '', tokens: [{ type: 'text', raw: 'inner', text: 'inner' }] }
    assert.deepEqual(convertTokens([unknown, withTokens]), [{ type: 'text', value: 'raw text' }, { type: 'text', value: 'inner' }])
  })

  it('decodes character references', () => {
    assert.equal(decodeEntities('&amp; &lt; &#65; &#x42; &unknown; &#0;'), '& < A B &unknown; &#0;')
    assert.equal(render('Fish &amp; Chips'), '<p>Fish &amp; Chips</p>')
  })
})
