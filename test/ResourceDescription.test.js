import { describe, it } from 'node:test'
import { EntityList } from '../src/components/EntityList.js'
import { battery } from './battery.js'
import { toClownface } from './support/serialization.js'
import {
  render as renderWebComponent
} from '@lit-labs/ssr/lib/render-with-global-dom-shim.js'

describe('ResourceDescription', () => {
  for (const [testName, [turtle, term]] of Object.entries(battery)) {
    it(`HTML ${testName}`, (t) => {
      const cf = toClownface(turtle, term)

      const resourceWebComponent = EntityList(cf, {})
      const stringIterator = renderWebComponent(resourceWebComponent)
      const html = Array.from(stringIterator).join('')
      t.assert.snapshot([turtle, term, html])
    })
  }
})
