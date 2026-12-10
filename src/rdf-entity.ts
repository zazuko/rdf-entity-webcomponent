import { css, html, LitElement } from 'lit'
import type { DatasetCore, Term } from '@rdfjs/types'
import rdf from './rdf-ext.ts'
import { EntityList } from './components/EntityList.ts'
import { DEFAULT_BUILDER_OPTIONS, getBuilderOptions } from './options.ts'

/**
 * Parses an attribute value given either as a JSON array,
 * or as a list of values separated by whitespace.
 */
function parseList (value: string | null): string[] {
  const trimmed = (value ?? '').trim()
  if (trimmed.startsWith('[')) {
    return JSON.parse(trimmed)
  }
  return trimmed.split(/\s+/).filter(Boolean)
}

/**
 * Displays an RDF dataset as a list of entities.
 *
 * The dataset is either given with the `dataset` property,
 * or as Turtle in a `<script type="text/turtle">` child element.
 *
 * @tag rdf-entity
 */
export class RdfEntity extends LitElement {
  /** The IRI of the entity to display first */
  declare term: string | undefined
  /** Display information such as languages or datatypes */
  declare technicalCues: boolean
  /** Group repeated properties or values for a compact visualization */
  declare compactMode: boolean
  /** The languages to use for labels, by priority */
  declare preferredLanguages: string[]
  /** Recursively embeds any named node positioned as an object */
  declare embedNamedNodes: boolean
  /** Recursively embeds any blank node positioned as an object */
  declare embedBlankNodes: boolean
  /** Display RDF lists as ordered lists */
  declare embedLists: boolean
  /** Highlights literals matching the preferred language */
  declare highlightLanguage: boolean
  /** The maximum depth of the trees */
  declare maxLevel: number
  /** Embeds images denoted by schema:image or foaf:img */
  declare showImages: boolean
  /** Hides types and labels from the rows */
  declare simplifiedMode: boolean
  /** Properties to display first, in this order (IRIs, prefixed names or RDF/JS terms) */
  declare propertyOrder: Array<string | Term>
  /** Render some literals as Markdown */
  declare renderMarkdown: boolean
  /** Datatypes of the literals to render as Markdown (`*` for any datatype) */
  declare markdownDatatypes: Array<string | Term> | undefined
  /** Properties whose literal values are rendered as Markdown */
  declare markdownProperties: Array<string | Term> | undefined
  /** Kinds of Markdown items to render */
  declare markdownFeatures: string[] | undefined
  /** Render some literals as HTML */
  declare renderHtml: boolean
  /** Datatypes of the literals to render as HTML (`*` for any datatype) */
  declare htmlDatatypes: Array<string | Term> | undefined
  /** Properties whose literal values are rendered as HTML */
  declare htmlProperties: Array<string | Term> | undefined
  /** Kinds of HTML items to render */
  declare htmlFeatures: string[] | undefined
  /** Render some literals as XML */
  declare renderXml: boolean
  /** Datatypes of the literals to render as XML (`*` for any datatype) */
  declare xmlDatatypes: Array<string | Term> | undefined
  /** Properties whose literal values are rendered as XML */
  declare xmlProperties: Array<string | Term> | undefined
  /** Kinds of XML items to render */
  declare xmlFeatures: string[] | undefined

  private _dataset: DatasetCore | undefined
  private _terms: Term[] | undefined

  static styles = css`
    :host {
      --border: #d1d1d1;
      --metadata: #4f4f4f;
    }

    .entities {
      display: flex;
      flex-direction: column;
      gap: 20px;
      border-right: 1px solid var(--border);
    }

    .entity {
      display: flex;
      flex-direction: column;
      border-left: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
    }

    .entity-header > div {
      margin: 10px;
    }
    
    .rows {
      display: flex;
      flex-direction: column;
    }

    /* Alternate highlighting */
    .rows > :nth-child(1n) {
      border-top: 1px solid var(--border);
    }

    /* Alternate highlighting */
    .rows > :nth-child(2n) {
      border-top: 1px solid var(--border);
      background: rgba(0, 0, 0, 0.01);
    }

    .rows > .row {
      display: flex;
      flex-direction: row;
      justify-content: space-around;
    }
    
    .row > .property {
      align-self: flex-start;
      width: 35%;
      word-break: break-all;
      margin-left: 1%;
      margin-right: 1rem;
      margin-top: 1rem;
      margin-bottom: 1rem;
    }

    /* Values */
    .row > .value {
      wrap-option: wrap;
      width: 65%;
      word-break: break-all;
      margin-left: 1rem;
      margin-right: auto;
      margin-top: 1rem;
      margin-bottom: 1rem;
    }

    ul {
      display: flex;
      flex-direction: column;
      list-style: none;
      gap: 5px;
      justify-content: center;
      padding-left: 5px;
    }

    ol {
      display: flex;
      flex-direction: column;
      gap: 5px;
      justify-content: center;
      padding-left: 5px;
    }

    div .bring-down {
      color: var(--metadata);
    }

    .vocab {
      color: var(--metadata);
      font-size: 0.7rem;
    }

    .vocab::after {
      content: ':';
    }

    .language {
      color: var(--metadata);
      font-size: 0.7rem;
      margin-left: 4px;
    }

    .datatype {
      color: var(--metadata);
      font-size: 0.5rem;
      margin-left: 4px;
    }

    .img-container {
      margin-left: auto;
      margin-right: auto;
    }

    .img-container img {
      max-width: 200px;
    }

    /* Rich literals (Markdown, …) */
    .rich > :first-child {
      margin-top: 0;
    }

    .rich > :last-child {
      margin-bottom: 0;
    }

    .rich p, .rich pre, .rich blockquote, .rich table {
      margin: 0 0 0.5rem;
    }

    .rich ul, .rich ol {
      display: block;
      list-style: revert;
      padding-left: 1.5rem;
    }

    .rich pre {
      white-space: pre-wrap;
    }

    .rich blockquote {
      padding-left: 0.5rem;
      border-left: 3px solid var(--border);
      color: var(--metadata);
    }

    .rich img {
      max-width: 200px;
    }

    .rich table {
      border-collapse: collapse;
    }

    .rich th, .rich td {
      border: 1px solid var(--border);
      padding: 2px 6px;
    }
  `

  constructor () {
    super()
    for (const [key, value] of Object.entries(DEFAULT_BUILDER_OPTIONS)) {
      (this as Record<string, unknown>)[key] = value
    }

    this.attachShadow({ mode: 'open' })
  }

  static get properties () {
    return {
      dataset: { type: Object, attribute: false, required: true },
      terms: { type: Object, attribute: false, required: true },
      term: {
        type: String, attribute: 'term', required: false
      },
      technicalCues: {
        type: Boolean, attribute: 'technical-cues', required: false
      },
      compactMode: {
        type: Boolean, attribute: 'compact-mode', required: false
      },
      preferredLanguages: {
        type: Array, attribute: 'preferred-languages', required: false
      },
      embedNamedNodes: {
        type: Boolean, attribute: 'embed-named-nodes', required: false
      },
      embedBlankNodes: {
        type: Boolean, attribute: 'embed-blank-nodes', required: false
      },
      embedLists: { type: Boolean, attribute: 'embed-lists', required: false },
      highlightLanguage: {
        type: Boolean, attribute: 'highlight-language', required: false
      },
      maxLevel: { type: Number, attribute: 'max-level', required: false },
      showImages: { type: Boolean, attribute: 'show-images', required: false },
      simplifiedMode: {
        type: Boolean,
        attribute: 'simplified-mode',
        required: false
      },
      propertyOrder: {
        type: Array,
        attribute: 'property-order',
        required: false,
        converter: { fromAttribute: parseList }
      },
      renderMarkdown: { type: Boolean, attribute: 'render-markdown', required: false },
      markdownDatatypes: {
        type: Array, attribute: 'markdown-datatypes', required: false, converter: { fromAttribute: parseList }
      },
      markdownProperties: {
        type: Array, attribute: 'markdown-properties', required: false, converter: { fromAttribute: parseList }
      },
      markdownFeatures: {
        type: Array, attribute: 'markdown-features', required: false, converter: { fromAttribute: parseList }
      },
      renderHtml: { type: Boolean, attribute: 'render-html', required: false },
      htmlDatatypes: {
        type: Array, attribute: 'html-datatypes', required: false, converter: { fromAttribute: parseList }
      },
      htmlProperties: {
        type: Array, attribute: 'html-properties', required: false, converter: { fromAttribute: parseList }
      },
      htmlFeatures: {
        type: Array, attribute: 'html-features', required: false, converter: { fromAttribute: parseList }
      },
      renderXml: { type: Boolean, attribute: 'render-xml', required: false },
      xmlDatatypes: {
        type: Array, attribute: 'xml-datatypes', required: false, converter: { fromAttribute: parseList }
      },
      xmlProperties: {
        type: Array, attribute: 'xml-properties', required: false, converter: { fromAttribute: parseList }
      },
      xmlFeatures: {
        type: Array, attribute: 'xml-features', required: false, converter: { fromAttribute: parseList }
      }
    }
  }

  /**
   * An RDF/JS dataset.
   *
   * Note: this shadows `HTMLElement.dataset`, so the getter is typed as `any`
   * to stay compatible with `HTMLElement`; the setter expects a `DatasetCore`.
   */
  get dataset (): any {
    return this._dataset
  }

  set dataset (dataset: DatasetCore | undefined) {
    this._dataset = dataset
    this.requestUpdate()
  }

  /** The terms of the entities to display first */
  get terms (): Term[] | undefined {
    return this._terms
  }

  set terms (terms: Term[] | undefined) {
    this._terms = terms
    this.requestUpdate()
  }

  render () {
    const terms = this._terms
      ? this.terms
      : this.term
        ? [
            rdf.namedNode(this.term)]
        : undefined

    if (this.textContent && this.textContent.trim().length > 0) {
      try {
        const dataset = rdf.parse(this.textContent)
        return EntityList({
          dataset, terms
        }, getBuilderOptions(this))
      } catch (error) {
        return html`${error}`
      }
    } else if (!this._dataset) {
      return html`requires a dataset`
    } else if (!this._dataset.size) {
      return html`No quads`
    } else {
      return EntityList({
        dataset: this._dataset, terms
      }, getBuilderOptions(this))
    }
  }
}

if (typeof window !== 'undefined') {
  window.customElements.define('rdf-entity', RdfEntity)
}

declare global {
  interface HTMLElementTagNameMap {
    'rdf-entity': RdfEntity
  }
}
