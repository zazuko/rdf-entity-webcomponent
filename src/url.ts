/** The URL schemes of the links: other schemes, such as `javascript:`, could run a script. */
const LINK_PROTOCOLS = ['http:', 'https:', 'mailto:']

/** The URL schemes of the images. */
const IMAGE_PROTOCOLS = ['http:', 'https:']

/**
 * Returns the URL if it is absolute and uses one of the given protocols.
 *
 * The URL is read by the URL parser, as a browser does, so that the case of the
 * scheme and the spaces and control characters around or inside it are handled
 * the same way.
 */
function safeUrl (value: string | undefined, protocols: string[]): string | undefined {
  if (!value) {
    return undefined
  }
  try {
    const url = new URL(value)
    return protocols.includes(url.protocol) ? url.href : undefined
  } catch {
    return undefined
  }
}

/**
 * Whether an IRI can be the target of a link: it uses one of the link protocols,
 * or it is relative, and then uses the protocol of the page.
 */
function isSafeLink (iri: string): boolean {
  try {
    // The base is only used by relative IRIs, which do not have a scheme of their own
    return LINK_PROTOCOLS.includes(new URL(iri, 'http://localhost/').protocol)
  } catch {
    return false
  }
}

export { IMAGE_PROTOCOLS, LINK_PROTOCOLS, isSafeLink, safeUrl }
