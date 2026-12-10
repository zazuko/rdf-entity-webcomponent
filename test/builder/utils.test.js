import { describe, it } from 'node:test'
import { splitIfVocab } from '../../src/builder/utils.js'

const entities = [
  'https://example.org/people/',
  'http://www.w3.org/2001/XMLSchema#string',
  'https://example.org/people']

describe('utils', () => {
  for (const named of entities) {
    it(`splitIfVocab ${named}`, (t) => {
      const result = splitIfVocab(named)
      t.assert.snapshot(result)
    })
  }
})
