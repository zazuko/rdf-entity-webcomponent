---
'@zazuko/rdf-entity-webcomponent': patch
---

Only link the IRIs that use `http`, `https` or `mailto`, or are relative, and display the others as text.
Any scheme is valid in an IRI: a named node such as `<javascript:alert(document.domain)>` gave a link that ran the script when it was clicked.
