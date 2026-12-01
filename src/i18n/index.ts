import { messages, type Locale, type MessageKey } from './messages'

export type { Locale, MessageKey }

/** Language rendered into the static HTML; the client swaps to the visitor's choice on load. */
export const DEFAULT_LOCALE: Locale = 'en'

/** Placeholder values are message keys too, so they follow a language change. */
export type MessageVars = Record<string, MessageKey>

export function format(locale: Locale, key: MessageKey, vars: MessageVars = {}): string {
  return Object.entries(vars).reduce(
    (text, [name, valueKey]) => text.replaceAll(`{${name}}`, messages[locale][valueKey]),
    messages[locale][key],
  )
}

export const t = (key: MessageKey, vars?: MessageVars) => format(DEFAULT_LOCALE, key, vars)

/** Attributes for an element whose text content is translated on the client. */
export const i18n = (key: MessageKey, vars?: MessageVars) => ({
  'data-i18n': key,
  'data-i18n-vars': vars ? JSON.stringify(vars) : undefined,
})

/** Rendered attribute plus the data the client needs to translate it (one per element). */
export const i18nAttr = <A extends string>(attr: A, key: MessageKey, vars?: MessageVars) =>
  ({ [attr]: t(key, vars), 'data-i18n-attr': JSON.stringify([attr, key, vars ?? {}]) }) as Record<A, string> & { 'data-i18n-attr': string }
