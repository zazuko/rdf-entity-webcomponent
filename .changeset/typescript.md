---
"@zazuko/rdf-entity-webcomponent": minor
---

The package is now written in TypeScript and ships type declarations.

The package entry points now point to the compiled `dist/` folder. Deep imports like `@zazuko/rdf-entity-webcomponent/src/namespaces.js` keep working, resolved to the compiled files through the `exports` map.

The standalone bundle (`dist/rdf-entity-webcomponent.js`) now includes all its dependencies, so it can be loaded directly in a browser.
