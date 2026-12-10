import { render } from '@lit-labs/ssr/lib/render-with-global-dom-shim.js'

/**
 * Renders a Lit template to an HTML string, without Lit's marker comments
 * and with collapsed whitespace, so that tests can assert on its content.
 */
function renderToString (template: unknown): string {
  return Array.from(render(template)).join('')
    .replace(/<!--[^>]*-->|<\?>/g, '')
    .replace(/\s+/g, ' ')
}

export { renderToString }
