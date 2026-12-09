// Vite inlines small assets as data: URLs, which this site's font-src 'self' blocks, so every font
// is emitted as a file instead (ADR 0001). Returning false means "emit a file" and undefined means
// "use Vite's default". vite.config.js imports this module; nothing runs it.

const FONT_EXTENSION = /\.(woff2?|ttf|otf|eot)$/i

// Scripts imported as URLs (the live call's audio worklets) are emitted as files for the same
// reason: script-src 'self' blocks a data: URL script.
const SCRIPT_EXTENSION = /\.(m?js)$/i

export function neverInlineFonts(filePath) {
  return FONT_EXTENSION.test(filePath) || SCRIPT_EXTENSION.test(filePath) ? false : undefined
}
