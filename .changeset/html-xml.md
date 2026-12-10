---
"@zazuko/rdf-entity-webcomponent": minor
---

Render literals as HTML (`render-html`) or XML (`render-xml`), disabled by default.
They are configured like Markdown: `html-datatypes` (`rdf:HTML` and well-known HTML datatypes by default), `html-properties` and `html-features`, and the same for `xml-*` (`rdf:XMLLiteral` by default).
Scripts, styles, event handlers and unsafe links are removed.
