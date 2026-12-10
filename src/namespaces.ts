import {
  schema, rdf, rdfs, skos, foaf, dash, xsd, sh, skosxl, vcard
} from '@tpluscode/rdf-ns-builders'

const ns: {
  schema: typeof schema
  rdf: typeof rdf
  rdfs: typeof rdfs
  skos: typeof skos
  foaf: typeof foaf
  dash: typeof dash
  xsd: typeof xsd
  sh: typeof sh
  skosxl: typeof skosxl
  vcard: typeof vcard
} = {
  schema, rdf, rdfs, skos, foaf, dash, xsd, sh, skosxl, vcard
}

export { ns }
