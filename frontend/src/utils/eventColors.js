/**
 * Muted event-type palette (shared by Dashboard and Academic Calendar).
 *
 * The previous set was fully saturated, which made the calendar and dashboard
 * read as a rainbow against the otherwise calm teal/slate neutrals. Each hue
 * keeps its semantic identity (holiday stays red, exam stays amber, ...) but is
 * desaturated and darkened enough to clear WCAG AA (>=4.5:1) in both roles the
 * color is used for: white text on the solid color (calendar tooltips) and
 * small chip text on a ~10-12% tint of the color.
 */
export const EVENT_COLORS = {
  holiday: '#b54740',
  class_test: '#9d5b34',
  exam: '#886830',
  sports: '#597529',
  meeting: '#2a795f',
  orientation: '#2c767d',
  conference: '#294e6b',
  event: '#416daa',
  tour: '#6355be',
  deadline: '#814ebc',
  exhibition: '#a343b1',
  welcome_farewell: '#ae3d75',
}
