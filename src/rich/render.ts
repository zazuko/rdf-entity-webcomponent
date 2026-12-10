import { html, nothing } from 'lit'
import type { TemplateResult } from 'lit'
import { ifDefined } from 'lit/directives/if-defined.js'
import { FEATURE_OF_TAG } from './features.ts'
import type { Feature, RichNode, Tag } from './features.ts'

const LINK_PROTOCOLS = ['http:', 'https:', 'mailto:']
const IMAGE_PROTOCOLS = ['http:', 'https:']

/**
 * Returns the URL if it is absolute and uses one of the given protocols.
 */
function safeUrl (value: string | undefined, protocols: string[]): string | undefined {
  if (!value) {
    return undefined
  }
  try {
    const url = new URL(value)
    return protocols.includes(url.protocol) ? url.href : undefined
  } catch {
    return undefined
  }
}

type Rendered = TemplateResult | string | typeof nothing | Rendered[]

const text = (value: string): RichNode => ({ type: 'text', value })
const paragraph = (children: RichNode[]): RichNode => ({ type: 'element', tag: 'p', children })

/**
 * How an element is rendered when it is not allowed: as its children,
 * as a paragraph (for blocks), as a space (for line breaks), or as its alternative text.
 */
function fallback (node: Extract<RichNode, { type: 'element' }>): RichNode[] {
  switch (node.tag) {
    case 'br':
      return [text(' ')]
    case 'hr':
      return []
    case 'img':
      return node.attributes?.alt ? [text(node.attributes.alt)] : []
    case 'li':
    case 'pre':
    case 'tr':
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6':
      return [paragraph(node.children)]
    case 'th':
    case 'td':
      return [...node.children, text(' ')]
    default:
      return node.children
  }
}

function isAllowed (node: Extract<RichNode, { type: 'element' }>, features: Set<Feature>): boolean {
  const feature = FEATURE_OF_TAG[node.tag]
  if (feature && !features.has(feature)) {
    return false
  }
  if (node.tag === 'a') {
    return safeUrl(node.attributes?.href, LINK_PROTOCOLS) !== undefined
  }
  if (node.tag === 'img') {
    return safeUrl(node.attributes?.src, IMAGE_PROTOCOLS) !== undefined
  }
  return true
}

function renderElement (tag: Tag, node: Extract<RichNode, { type: 'element' }>, children: Rendered): Rendered {
  const title = node.attributes?.title
  switch (tag) {
    case 'p': return html`<p>${children}</p>`
    case 'div': return html`<div>${children}</div>`
    case 'br': return html`<br>`
    case 'strong': return html`<strong>${children}</strong>`
    case 'em': return html`<em>${children}</em>`
    case 'del': return html`<del>${children}</del>`
    case 'a': return html`<a href=${safeUrl(node.attributes?.href, LINK_PROTOCOLS) ?? ''} title=${ifDefined(title)} target="_blank" rel="noopener noreferrer">${children}</a>`
    case 'code': return html`<code>${children}</code>`
    case 'pre': return html`<pre>${children}</pre>`
    case 'h1': return html`<h1>${children}</h1>`
    case 'h2': return html`<h2>${children}</h2>`
    case 'h3': return html`<h3>${children}</h3>`
    case 'h4': return html`<h4>${children}</h4>`
    case 'h5': return html`<h5>${children}</h5>`
    case 'h6': return html`<h6>${children}</h6>`
    case 'ul': return html`<ul>${children}</ul>`
    case 'ol': return html`<ol>${children}</ol>`
    case 'li': return html`<li>${children}</li>`
    case 'blockquote': return html`<blockquote>${children}</blockquote>`
    case 'img': return html`<img src=${safeUrl(node.attributes?.src, IMAGE_PROTOCOLS) ?? ''} alt=${node.attributes?.alt ?? ''} title=${ifDefined(title)}>`
    case 'hr': return html`<hr>`
    case 'table': return html`<table>${children}</table>`
    case 'thead': return html`<thead>${children}</thead>`
    case 'tbody': return html`<tbody>${children}</tbody>`
    case 'tr': return html`<tr>${children}</tr>`
    case 'th': return html`<th>${children}</th>`
    case 'td': return html`<td>${children}</td>`
  }
}

/**
 * Renders a rich tree with Lit templates: text is always escaped,
 * and only the allowed features are rendered as elements.
 */
function renderNodes (nodes: RichNode[], features: Set<Feature>): Rendered {
  return nodes.map(node => {
    if (node.type === 'text') {
      return node.value
    }
    if (!isAllowed(node, features)) {
      return renderNodes(fallback(node), features)
    }
    return renderElement(node.tag, node, renderNodes(node.children, features))
  })
}

function renderRich (nodes: RichNode[], features: Iterable<Feature>): Rendered {
  return renderNodes(nodes, new Set(features))
}

export { renderRich, safeUrl }
