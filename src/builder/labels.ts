import type { AnyPointer, GraphPointer } from 'clownface'
import type { Term } from '@rdfjs/types'
import type { BuilderOptions, Label } from '../types.ts'
import { splitIfVocab } from './utils.ts'

type LabelOptions = Pick<BuilderOptions, 'labelProperties' | 'preferredLanguages' | 'highlightLanguage' | 'externalLabels'>

/**
 * The languages to look for a label in, by priority: the highlight language,
 * then the preferred languages, and then any language.
 */
function labelLanguages (options: LabelOptions): string[] {
  const languages = [
    ...(options.highlightLanguage ? [options.highlightLanguage] : []),
    ...(options.preferredLanguages ?? [])
  ]
  return [...new Set(languages), '*']
}

function getWithLang (cf: AnyPointer, options: LabelOptions): Label | undefined {
  const language = labelLanguages(options)

  for (const property of options.labelProperties) {
    const terms = cf.out(property, { language }).terms
    if (terms.length) {
      const language = terms[0].termType === 'Literal' ? terms[0].language : undefined
      return {
        property,
        ...(language && { language }),
        value: terms[0].value
      }
    }
  }

  return undefined
}

function getLabel (cf: GraphPointer<Term>, options: LabelOptions): Label {
  const term = cf.term

  if (term.termType === 'Literal') {
    const language = term.language
    const datatype = term.datatype
      ? splitIfVocab(term.datatype.value)
      : undefined
    return {
      ...(language && { language }),
      ...(datatype && { datatype }),
      value: term.value
    }
  }

  const datasetLabel = getWithLang(cf, options)
  if (datasetLabel) {
    return datasetLabel
  }

  if (options.externalLabels) {
    const externalLabel = getWithLang(options.externalLabels.node(term), options)
    if (externalLabel) {
      return externalLabel
    }
  }

  return { ...splitIfVocab(term.value), fallbackLabel: true }
}

export { getLabel }
