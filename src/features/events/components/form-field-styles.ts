/**
 * One look for every box in the event form: text, time, number, date and
 * select. The shared Input is a filled box with no border, which vanishes
 * when painted white on the form's white cards; these give each control the
 * same outline, radius, height and 16px text instead.
 */
const FIELD_BOX =
  "rounded-xl border border-brand-outline bg-white text-base shadow-none md:text-base"

/** Single-line inputs (text, time, number) and the date button. */
export const FIELD_INPUT = `${FIELD_BOX} h-11 px-3.5`

/** Multi-line text. */
export const FIELD_TEXTAREA = `${FIELD_BOX} min-h-28 px-3.5 py-2.5`

/**
 * Select triggers: the base sets its height through `data-size` and greys
 * every value, so the chosen one is put back in the text colour.
 */
export const FIELD_SELECT = `${FIELD_BOX} h-11 w-full px-3.5 font-normal text-foreground data-placeholder:text-muted-foreground data-[size=default]:h-11`
