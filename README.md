# rdf-entity-webcomponent

A web component that displays an RDF dataset as a list of entities, in a simple tabular format.

![screenshot.png](./docs/screenshot.png)

## Installation

```sh
npm install @zazuko/rdf-entity-webcomponent
```

## Usage

Importing the package registers the `<rdf-entity>` element.

### With Turtle

Put the data in a `<script type="text/turtle">` inside the element:

```html
<script type="module">
  import '@zazuko/rdf-entity-webcomponent'
</script>

<rdf-entity term="http://tbbt.ld/john" embed-blank-nodes>
  <script type="text/turtle">
    @prefix schema: <http://schema.org/> .
    <http://tbbt.ld/john> a schema:Person ;
      schema:name "John Doe" ;
      schema:knows [ schema:name "Jane" ] .
  </script>
</rdf-entity>
```

### With a dataset

Set the `dataset` property to any [RDF/JS dataset](https://rdf.js.org/dataset-spec/):

```js
const element = document.querySelector('rdf-entity')
element.dataset = dataset
element.terms = [factory.namedNode('http://tbbt.ld/john')] // optional: entities to display first
```

### Without a bundler

`dist/rdf-entity-webcomponent.js` is a self-contained bundle:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@zazuko/rdf-entity-webcomponent/dist/rdf-entity-webcomponent.js"></script>
```

### Server-side rendering

`EntityList` renders the same content as a Lit template, which can be rendered with [`@lit-labs/ssr`](https://www.npmjs.com/package/@lit-labs/ssr).
See [examples/static.ts](./examples/static.ts) (`node examples/static.ts`).

## Properties

| Property             | Attribute             | Type      | Default                    | Description                                                                                         |
|----------------------|-----------------------|-----------|----------------------------|-----------------------------------------------------------------------------------------------------|
| `dataset`            |                       | `Object`  |                            | An [RDF/JS dataset](https://rdf.js.org/dataset-spec/), used when the element has no Turtle content  |
| `terms`              |                       | `Array`   |                            | [RDF/JS terms](https://rdf.js.org/data-model-spec/#term-interface) of the entities to display first |
| `term`               | `term`                | `String`  |                            | IRI of the entity to display first (ignored if `terms` is set)                                      |
| `technicalCues`      | `technical-cues`      | `Boolean` | `false`                    | Show vocabulary prefixes, languages and datatypes                                                   |
| `compactMode`        | `compact-mode`        | `Boolean` | `false`                    | Group repeated properties and values                                                                |
| `preferredLanguages` | `preferred-languages` | `Array`   | `["en", "fr", "de", "it"]` | Languages of the labels, by priority (JSON array in the attribute)                                  |
| `embedNamedNodes`    | `embed-named-nodes`   | `Boolean` | `false`                    | Display named nodes used as objects inside their subject                                            |
| `embedBlankNodes`    | `embed-blank-nodes`   | `Boolean` | `false`                    | Display blank nodes used as objects inside their subject                                            |
| `embedLists`         | `embed-lists`         | `Boolean` | `false`                    | Display RDF lists as ordered lists                                                                  |
| `maxLevel`           | `max-level`           | `Number`  | `3`                        | Maximum depth of embedded entities                                                                  |
| `showImages`         | `show-images`         | `Boolean` | `false`                    | Display `schema:image` and `foaf:img` values as images                                              |
| `simplifiedMode`     | `simplified-mode`     | `Boolean` | `false`                    | Show the types next to the entity name, and hide `rdf:type` and label rows                          |
| `propertyOrder`      | `property-order`      | `Array`   | `[]`                       | Properties to display first, in this order (see below)                                              |
| `highlightLanguage`  | `highlight-language`  | `Boolean` |                            | Literals that are not in the first preferred language are dimmed. Always on: the attribute has no effect |
| `renderMarkdown`     | `render-markdown`     | `Boolean` | `false`                    | Render some literals as Markdown (see below)                                                        |
| `markdownDatatypes`  | `markdown-datatypes`  | `Array`   | well-known datatypes       | Datatypes of the literals to render as Markdown, `*` for any                                        |
| `markdownProperties` | `markdown-properties` | `Array`   | `[]`                       | Properties whose literal values are rendered as Markdown, whatever their datatype                   |
| `markdownFeatures`   | `markdown-features`   | `Array`   | `strong emphasis link break` | Kinds of Markdown items to render                                                                 |

Labels come from `foaf:name`, `skos:prefLabel`, `schema:name` or `rdfs:label` (in this order), otherwise from the end of the IRI.

### Property order

Properties not listed keep the default order: `rdf:type` first, then the others sorted by IRI.
In the attribute, separate the properties with spaces. You can use full IRIs, or prefixed names with the built-in prefixes: `schema`, `rdf`, `rdfs`, `skos`, `skosxl`, `foaf`, `dash`, `xsd`, `sh` and `vcard`.

```html
<rdf-entity property-order="schema:name schema:description http://example.org/custom"></rdf-entity>
```

### Markdown

With `render-markdown`, literals are rendered as [GitHub flavored Markdown](https://github.github.com/gfm/) when their datatype is in `markdown-datatypes`, or when they are the value of a property in `markdown-properties`.

```html
<rdf-entity render-markdown markdown-properties="schema:description"></rdf-entity>
```

- Default datatypes: `https://www.iana.org/assignments/media-types/text/markdown`, `http://www.w3.org/ns/iana/media-types/text/markdown#Resource` and `http://ns.ontowiki.net/SysOnt/Markdown`.
- `markdown-features` lists the items to render: `strong`, `emphasis`, `link` and `break` by default, and also `strikethrough`, `code`, `codeblock`, `heading`, `list`, `blockquote`, `image`, `table` and `rule`. Other items are displayed as text.
- The content is safe to render: raw HTML is displayed as text, links only use `http`, `https` or `mailto` and open in a new tab (`noopener noreferrer`), and images only use `http` or `https`.

## Styling

Two CSS custom properties can be set on the element:

```css
rdf-entity {
  --border: #d1d1d1;   /* borders between entities and rows */
  --metadata: #4f4f4f; /* technical cues and dimmed literals */
}
```

## Development

```sh
pnpm install
pnpm dev          # serve the examples (see the examples folder)
pnpm test         # lint, type check and tests
pnpm test:update  # update the test snapshots
pnpm build        # browser bundle and compiled package in dist/
pnpm changeset    # describe a change for the next release
```

## License

[Apache 2.0](./LICENSE)
