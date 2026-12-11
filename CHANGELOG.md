# @zazuko/rdf-entity-webcomponent

## 0.8.2

### Patch Changes

- 2c2ec6e: Only link the IRIs that use `http`, `https` or `mailto`, or are relative, and display the others as text.
  Any scheme is valid in an IRI: a named node such as `<javascript:alert(document.domain)>` gave a link that ran the script when it was clicked.

## 0.8.1

### Patch Changes

- 93f00eb: Follow the order of the preferred languages for the labels: a label that is not in the highlight language is now in the next preferred language that has one, before any other language.
  It was in any language, whatever the preferred languages.

## 0.8.0

### Minor Changes

- 28b56b3: Render literals as HTML (`render-html`) or XML (`render-xml`), disabled by default.
  They are configured like Markdown: `html-datatypes` (`rdf:HTML` and well-known HTML datatypes by default), `html-properties` and `html-features`, and the same for `xml-*` (`rdf:XMLLiteral` by default).
  Scripts, styles, event handlers and unsafe links are removed.
- f50af9e: Render literals as Markdown (disabled by default) with `render-markdown`.
  The literals to render are selected by datatype (`markdown-datatypes`, a few well-known Markdown datatypes by default, or `*` for any) or by property (`markdown-properties`).
  The rendered items are configurable (`markdown-features`): bold, emphasis, links and line breaks by default.
- 1320221: Add the `propertyOrder` option (`property-order` attribute) to display some properties first, in a given order.
  Properties can be given as IRIs, as RDF/JS terms, or as prefixed names using the built-in prefixes (e.g. `schema:name`).
- 89fd530: The package is now written in TypeScript and ships type declarations.
  
  The package entry points now point to the compiled `dist/` folder. Deep imports like `@zazuko/rdf-entity-webcomponent/src/namespaces.js` keep working, resolved to the compiled files through the `exports` map.
  
  The standalone bundle (`dist/rdf-entity-webcomponent.js`) now includes all its dependencies, so it can be loaded directly in a browser.
- 818487d: Upgrade dependencies, including `lit` v3, `n3` v2 and `@tpluscode/rdf-ns-builders` v7

### Patch Changes

- 24f70a2: License the package under the Apache 2.0 license (previously declared as MIT in `package.json`)
- 3c14d2f: Declare `@rdfjs/data-model` as a dependency, as it is imported directly by the package
- 7fb785a: Fix `embed-lists` and duplicate removal when `compact-mode` is not enabled: RDF lists are now rendered as ordered lists, and values appearing in several graphs are only displayed once

## 0.7.7

### Patch Changes

- cc60064: Fix language resolution for labels (closes #4)
- 14a58b6: Upgrade dependencies

## 0.7.6

### Patch Changes

- 6790006: Remove duplicate values
