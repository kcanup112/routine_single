/**
 * Hand-inked icon set for the Routine app — original glyphs, not a stock library.
 *
 * The world: a college timetable kept by hand. Every glyph is drawn like ink on
 * paper — one stroke weight (1.7 at 24px), round caps and joins, and a slight
 * wobble in the geometry so lines read as drawn, not machine-perfect. Circles
 * are open pen strokes with a small overshoot; squares lean a degree; dots are
 * filled ink points. All glyphs share a 24x24 viewBox and stroke="currentColor",
 * so they inherit color from their slot and sit quietly beside text.
 *
 * Props mirror MUI's SvgIcon where the codebase already used them:
 * fontSize ('inherit' | 'small' | 'medium' | 'large'), size (px), style,
 * className, sx (fontSize/color are honored), plus any svg attribute.
 */

const FONT_SIZES = { inherit: '1em', small: 20, medium: 24, large: 36 }

function Ink({ fontSize, size, style, className, sx, children, title, ...rest }) {
  let px
  if (size != null) px = size
  else if (fontSize != null) px = FONT_SIZES[fontSize] != null ? FONT_SIZES[fontSize] : fontSize
  else if (sx && sx.fontSize != null) px = sx.fontSize
  const mergedStyle = sx ? { ...sx, ...(style || {}) } : style
  return (
    <svg
      viewBox="0 0 24 24"
      width={px != null ? px : 24}
      height={px != null ? px : 24}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={mergedStyle}
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      focusable="false"
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  )
}

/* A small filled ink point, used for dots, keyholes, and notification marks. */
const Point = ({ cx, cy, r = 1 }) => (
  <circle cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />
)

/* Wobbly hand-drawn circle: an open pen stroke with a slight overshoot. */
const penCircle = (cx, cy, r) => {
  const k = r * 0.5523
  return `M${cx} ${cy - r} C${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy} C${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r} C${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy} C${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx + 0.6} ${cy - r - 0.3}`
}

/* ---- navigation & structure ---- */

export const Menu = (p) => (
  <Ink {...p}>
    <path d="M4.3 7.4c3.9-.4 9.8.5 15.3-.1" />
    <path d="M4.5 12.2c4.6-.5 10.1.6 15.1-.2" />
    <path d="M4.2 16.9c4.4.4 9.9-.6 15.5.2" />
  </Ink>
)

export const Grid = (p) => (
  <Ink {...p}>
    <path d="M5.1 5.3c1.7-.2 3.4-.2 5 0 .2 1.6.2 3.3 0 5-1.6.2-3.3.2-5 0-.2-1.7-.2-3.4 0-5z" />
    <path d="M13.9 5.2c1.7-.1 3.4-.1 5.1.1.1 1.7.1 3.4-.1 5.1-1.7.1-3.4.1-5-.1-.2-1.7-.2-3.4 0-5.1z" />
    <path d="M5.2 13.9c1.6-.1 3.3-.1 4.9.1.2 1.7.2 3.4 0 5.1-1.7.1-3.4.1-5-.1-.2-1.7-.1-3.4.1-5.1z" />
    <path d="M13.9 14c1.7-.2 3.4-.2 5.1 0 .1 1.7.1 3.4-.1 5.1-1.7.1-3.4.1-5-.1-.2-1.7-.2-3.4 0-5z" />
  </Ink>
)

export const Building = (p) => (
  <Ink {...p}>
    <path d="M6.3 19.9c-.2-4.4-.1-8.9.1-13.3 3.8-.4 7.7-.3 11.4.1.3 4.4.3 8.8.1 13.2" />
    <path d="M4.5 20c5-.3 10.1-.3 15.1 0" />
    <path d="M10.5 19.9c0-1.5.1-2.9 0-4.4 1-.3 2.1-.3 3.1 0 .1 1.5 0 2.9 0 4.4" />
    <Point cx={9.2} cy={10.2} r={0.95} />
    <Point cx={14.8} cy={10.1} r={0.95} />
  </Ink>
)

export const Cap = (p) => (
  <Ink {...p}>
    <path d="M12 5.4c2.8 1.2 5.5 2.5 8.1 4-2.7 1.3-5.4 2.5-8.1 3.7-2.7-1.2-5.4-2.4-8-3.8 2.6-1.4 5.3-2.7 8-3.9z" />
    <path d="M7.5 11.3c-.1 1.7 0 3.4.1 5.1 2.9 1.5 6.1 1.5 8.9 0 .2-1.7.2-3.4.1-5.1" />
    <path d="M19.8 9.6c.2 1.6.3 3.2.2 4.8" />
    <Point cx={20} cy={15.6} r={0.95} />
  </Ink>
)

export const Calendar = (p) => (
  <Ink {...p}>
    <path d="M5.3 7.3c4.5-.4 9.1-.4 13.6 0 .3 4.1.3 8.3.1 12.4-4.6.3-9.2.3-13.8 0-.3-4.1-.2-8.3.1-12.4z" />
    <path d="M5.5 10.7c4.4-.3 8.9-.3 13.3 0" />
    <path d="M8.7 4.9c0 1.1.1 2.2 0 3.3" />
    <path d="M15.3 4.9c.1 1.1 0 2.2 0 3.3" />
    <Point cx={9.4} cy={14.6} r={0.95} />
    <Point cx={14.6} cy={14.5} r={0.95} />
  </Ink>
)

export const CalendarToday = (p) => (
  <Ink {...p}>
    <path d="M5.3 7.3c4.5-.4 9.1-.4 13.6 0 .3 4.1.3 8.3.1 12.4-4.6.3-9.2.3-13.8 0-.3-4.1-.2-8.3.1-12.4z" />
    <path d="M5.5 10.7c4.4-.3 8.9-.3 13.3 0" />
    <path d="M8.7 4.9c0 1.1.1 2.2 0 3.3" />
    <path d="M15.3 4.9c.1 1.1 0 2.2 0 3.3" />
    <Point cx={12} cy={15.4} r={1.5} />
  </Ink>
)

export const User = (p) => (
  <Ink {...p}>
    <path d={penCircle(12, 8.6, 3.4)} />
    <path d="M5.3 19.8c.6-3.6 3.1-5.5 6.7-5.6 3.6-.1 6.1 1.8 6.8 5.4" />
  </Ink>
)

export const UserCircle = (p) => (
  <Ink {...p}>
    <path d={penCircle(12, 12, 8.3)} />
    <path d={penCircle(12, 10.1, 2.6)} />
    <path d="M7.4 17.9c.8-2.1 2.5-3.2 4.6-3.2 2.1 0 3.8 1.1 4.6 3.2" />
  </Ink>
)

export const Users = (p) => (
  <Ink {...p}>
    <path d={penCircle(9.6, 8.8, 3)} />
    <path d="M4.4 19.6c.5-3.3 2.5-5.1 5.2-5.2 2.7-.1 4.7 1.7 5.3 5" />
    <path d="M16.2 6.6c1.5.3 2.4 1.4 2.4 2.9-.1 1.5-1 2.6-2.5 2.9" />
    <path d="M17.4 14.6c1.8.6 2.9 2.1 3.2 4.3" />
  </Ink>
)

export const UserPlus = (p) => (
  <Ink {...p}>
    <path d={penCircle(9.4, 8.9, 3.1)} />
    <path d="M4.2 19.7c.5-3.4 2.5-5.2 5.2-5.3 2.7-.1 4.7 1.7 5.3 5" />
    <path d="M18.1 5.6c.1 1.6.1 3.2 0 4.8" />
    <path d="M15.7 8c1.6-.1 3.2-.1 4.8 0" />
  </Ink>
)

export const UserMinus = (p) => (
  <Ink {...p}>
    <path d={penCircle(9.4, 8.9, 3.1)} />
    <path d="M4.2 19.7c.5-3.4 2.5-5.2 5.2-5.3 2.7-.1 4.7 1.7 5.3 5" />
    <path d="M15.9 8.1c1.6-.2 3.2-.1 4.8 0" />
  </Ink>
)
/* ---- books, subjects, labs ---- */

export const BookOpen = (p) => (
  <Ink {...p}>
    <path d="M12 7.1c-2-1.3-4.6-1.7-7.3-1.2-.3 3.7-.3 7.5-.1 11.3 2.6-.5 5.3-.1 7.4 1.2" />
    <path d="M12 7.1c2-1.3 4.6-1.7 7.3-1.2.3 3.7.3 7.5.1 11.3-2.6-.5-5.3-.1-7.4 1.2" />
    <path d="M12 7.3c-.2 3.7-.1 7.4 0 11.1" />
  </Ink>
)

export const Book = (p) => (
  <Ink {...p}>
    <path d="M7.2 5.3c3.4-.3 6.9-.3 10.3.1.2 4.4.2 8.9 0 13.3-3.4.4-6.9.4-10.3.1-.3-4.5-.3-9 0-13.5z" />
    <path d="M9.7 5.5c-.1 4.4-.1 8.9 0 13.3" />
    <path d="M12.4 9.4c1.3-.1 2.6-.1 3.9 0" />
  </Ink>
)

export const Rooms = (p) => (
  <Ink {...p}>
    <path d="M5 5.5c4.6-.4 9.3-.4 13.9 0 .4 4.5.4 9.1.1 13.6-4.6.3-9.3.3-13.9-.1-.4-4.5-.4-9-.1-13.5z" />
    <path d="M12 5.7c-.2 4.5-.2 9 0 13.5" />
    <path d="M5.2 12.2c4.5-.3 9.1-.3 13.6 0" />
  </Ink>
)

export const Flask = (p) => (
  <Ink {...p}>
    <path d="M9.9 4.7c-.1 1.7 0 3.4.1 5.1-1.3 2.2-2.7 4.4-3.9 6.7-.7 1.4-.1 2.6 1.4 2.9 3 .5 6.1.5 9.1 0 1.5-.3 2-1.5 1.3-2.9-1.2-2.3-2.6-4.5-3.9-6.7.1-1.7.2-3.4.1-5.1" />
    <path d="M8.7 4.8c2.2-.2 4.4-.2 6.6 0" />
    <path d="M7.9 14.3c2.7-.4 5.5-.4 8.2 0" />
    <Point cx={12} cy={17.4} r={0.9} />
  </Ink>
)

export const Sun = (p) => (
  <Ink {...p}>
    <path d={penCircle(12, 12, 3.9)} />
    <path d="M12 3.6c0 .7.1 1.4 0 2.1" />
    <path d="M12 18.3c0 .7 0 1.4.1 2.1" />
    <path d="M3.7 12c.7 0 1.4.1 2.1 0" />
    <path d="M18.2 12c.7 0 1.4 0 2.1.1" />
    <path d="M6.2 6.3c.5.5 1 1 1.5 1.5" />
    <path d="M16.4 16.5c.5.5 1 1 1.5 1.4" />
    <path d="M17.8 6.2c-.5.5-1 1-1.5 1.5" />
    <path d="M7.6 16.4c-.5.5-1 1-1.5 1.5" />
  </Ink>
)

export const Clock = (p) => (
  <Ink {...p}>
    <path d={penCircle(12, 12, 8.2)} />
    <path d="M12 12.1c.1-1.7 0-3.4.1-5.1" />
    <path d="M12 12.1c1.4.8 2.7 1.7 4 2.7" />
  </Ink>
)

export const Repeat = (p) => (
  <Ink {...p}>
    <path d="M6.2 9.7c.9-2.6 3.2-4.1 5.9-4.1 2.6 0 4.8 1.4 5.8 3.8" />
    <path d="M17.9 9.4c-.1-1.1 0-2.2-.1-3.3" />
    <path d="M17.9 9.4c1 .1 2 .1 3 .1" />
    <path d="M17.8 14.3c-.9 2.6-3.2 4.1-5.9 4.1-2.6 0-4.8-1.4-5.8-3.8" />
    <path d="M6.1 14.6c.1 1.1 0 2.2.1 3.3" />
    <path d="M6.1 14.6c-1-.1-2-.1-3-.1" />
  </Ink>
)

export const Clipboard = (p) => (
  <Ink {...p}>
    <path d="M6.5 6.3c3.7-.3 7.4-.3 11.1 0 .3 4.5.3 9 .1 13.5-3.8.3-7.6.3-11.4 0-.3-4.5-.2-9 .2-13.5z" />
    <path d="M9.7 6.2c0-.9.1-1.8 0-2.7 1.5-.3 3.1-.3 4.6 0 .1.9.1 1.8.1 2.7" />
    <path d="M9.1 11.3c1.9-.2 3.8-.2 5.7 0" />
    <path d="M9.1 14.5c1.9-.1 3.8-.1 5.7 0" />
    <path d="M9.2 17.6c1.2-.1 2.4-.1 3.6 0" />
  </Ink>
)

export const List = (p) => (
  <Ink {...p}>
    <Point cx={5.9} cy={7.3} r={1} />
    <path d="M9.3 7.3c3.4-.2 6.8-.2 10.2 0" />
    <Point cx={5.9} cy={12.2} r={1} />
    <path d="M9.3 12.1c3.4.2 6.8.2 10.2 0" />
    <Point cx={5.9} cy={17} r={1} />
    <path d="M9.3 17c3.4-.1 6.8-.1 10.2 0" />
  </Ink>
)

export const Table = (p) => (
  <Ink {...p}>
    <path d="M4.9 5.4c4.7-.3 9.5-.3 14.2 0 .3 4.4.3 8.9.1 13.3-4.8.3-9.6.3-14.4 0-.3-4.4-.2-8.9.1-13.3z" />
    <path d="M5.1 9.9c4.6-.2 9.2-.2 13.8 0" />
    <path d="M12 10.1c-.1 2.9-.1 5.8 0 8.7" />
  </Ink>
)

export const Gear = (p) => (
  <Ink {...p}>
    <path d={penCircle(12, 12, 5.9)} />
    <path d="M12 3.4c0 .6 0 1.2.1 1.8" />
    <path d="M12 18.8c0 .6 0 1.2 0 1.8" />
    <path d="M3.5 12c.6 0 1.2 0 1.8.1" />
    <path d="M18.7 12c.6 0 1.2 0 1.8.1" />
    <path d="M6.1 6.2c.4.4.8.9 1.2 1.3" />
    <path d="M16.7 16.6c.4.4.8.8 1.3 1.2" />
    <path d="M17.9 6.1c-.4.5-.9.9-1.3 1.3" />
    <path d="M7.3 16.7c-.4.4-.9.8-1.3 1.3" />
    <path d={penCircle(12, 12, 2.1)} />
  </Ink>
)

/* ---- actions ---- */

export const ChevronUp = (p) => (
  <Ink {...p}>
    <path d="M6.3 14.9c1.9-1.8 3.8-3.5 5.7-5.3 1.9 1.8 3.8 3.6 5.7 5.4" />
  </Ink>
)

export const ChevronDown = (p) => (
  <Ink {...p}>
    <path d="M6.3 9.2c1.9 1.8 3.8 3.5 5.7 5.3 1.9-1.8 3.8-3.6 5.7-5.4" />
  </Ink>
)

export const ChevronLeft = (p) => (
  <Ink {...p}>
    <path d="M14.8 6.2c-1.8 1.9-3.6 3.8-5.4 5.8 1.8 1.9 3.6 3.8 5.5 5.7" />
  </Ink>
)

export const ChevronRight = (p) => (
  <Ink {...p}>
    <path d="M9.2 6.3c1.8 1.9 3.6 3.8 5.4 5.8-1.8 1.9-3.6 3.8-5.5 5.7" />
  </Ink>
)

export const Close = (p) => (
  <Ink {...p}>
    <path d="M6.1 6.3c3.9 3.7 7.7 7.6 11.6 11.5" />
    <path d="M17.8 6.2c-3.8 3.8-7.7 7.6-11.6 11.5" />
  </Ink>
)

export const Plus = (p) => (
  <Ink {...p}>
    <path d="M12.1 5.3c-.2 4.5-.2 9 0 13.5" />
    <path d="M5.4 12.1c4.4-.2 8.9-.2 13.3 0" />
  </Ink>
)

export const Pencil = (p) => (
  <Ink {...p}>
    <path d="M14.9 5.6c1.2-.1 2.3.9 3.4 2.1 1.1 1.2 1.9 2.4 1.7 3.6-3.1 3.3-6.3 6.5-9.6 9.6-1.5.2-3 .3-4.5.1-.3-1.5-.2-3-.1-4.5 3-3.4 6-6.7 9.1-10z" />
    <path d="M13.4 7.3c1.1 1 2.2 2.1 3.1 3.3" />
  </Ink>
)

export const Trash = (p) => (
  <Ink {...p}>
    <path d="M4.9 6.7c4.7-.4 9.5-.4 14.2 0" />
    <path d="M9.5 6.5c0-.9.1-1.7 0-2.6 1.6-.3 3.3-.3 4.9 0 0 .9.1 1.7.1 2.6" />
    <path d="M6.9 6.9c-.1.9 0 1.8.1 2.7.3 3.1.7 6.2 1.2 9.3.1.7.6 1.1 1.3 1.2 1.7.1 3.4.1 5.1 0 .7-.1 1.2-.5 1.3-1.2.5-3.1.9-6.2 1.2-9.3.1-.9.2-1.8.1-2.7" />
    <path d="M10.3 10.4c0 2.1.1 4.2 0 6.3" />
    <path d="M13.7 10.4c0 2.1 0 4.2-.1 6.3" />
  </Ink>
)

export const Search = (p) => (
  <Ink {...p}>
    <path d={penCircle(10.6, 10.5, 5.4)} />
    <path d="M14.6 14.6c1.5 1.5 3 3 4.6 4.5" />
  </Ink>
)

export const Refresh = (p) => (
  <Ink {...p}>
    <path d="M19.3 12.1c0 4-3.3 7.2-7.3 7.2-3.9 0-7.1-3.1-7.2-7-.1-3.9 3-7.1 6.9-7.3 2.7-.1 5 1 6.6 3.1" />
    <path d="M18.4 8.1c.1-1.1.2-2.2.4-3.3" />
    <path d="M18.4 8.1c1.1.1 2.2.3 3.3.5" />
  </Ink>
)

export const Download = (p) => (
  <Ink {...p}>
    <path d="M12.1 4.6c-.1 3.1-.1 6.2 0 9.3" />
    <path d="M8.7 10.9c1.1 1.1 2.2 2.2 3.3 3.4 1.1-1.2 2.2-2.3 3.4-3.4" />
    <path d="M4.9 16.3c.1 1.1.1 2.2.1 3.3 4.7.3 9.4.3 14.1 0 .1-1.1.1-2.2.1-3.3" />
  </Ink>
)

export const Upload = (p) => (
  <Ink {...p}>
    <path d="M7.5 18.6c-1.9.1-3.3-1.1-3.4-2.9-.1-1.7 1.1-3 2.8-3.2.2-2.7 2.4-4.8 5.1-4.8 2.6 0 4.7 1.8 5.1 4.3 1.8.2 3 1.5 2.9 3.2-.1 1.8-1.5 3.1-3.4 3" />
    <path d="M12.1 20.4c-.1-2.3-.1-4.6 0-6.9" />
    <path d="M9.4 16.2c.9-.9 1.8-1.8 2.7-2.8.9 1 1.8 1.9 2.7 2.8" />
  </Ink>
)

export const Save = (p) => (
  <Ink {...p}>
    <path d="M5.5 5.5c4.4-.3 8.9-.3 13.3 0 .2 4.4.2 8.9.1 13.3-4.5.3-9 .3-13.5 0-.3-4.4-.3-8.9.1-13.3z" />
    <path d="M8.7 5.6c0 1.3.1 2.6 0 3.9 2.2.2 4.4.2 6.6 0 .1-1.3 0-2.6 0-3.9" />
    <path d="M8.6 18.7c0-1.7.1-3.4 0-5.1 2.3-.2 4.6-.2 6.9 0 .1 1.7 0 3.4 0 5.1" />
  </Ink>
)

export const Copy = (p) => (
  <Ink {...p}>
    <path d="M9.5 5.4c2.9-.2 5.8-.2 8.7.1.2 2.8.2 5.6 0 8.4-2.9.3-5.8.3-8.7.1-.2-2.9-.2-5.8 0-8.6z" />
    <path d="M6.1 9.7c2.9-.2 5.8-.2 8.7.1.2 2.8.2 5.6 0 8.4-2.9.3-5.8.3-8.7.1-.2-2.9-.2-5.8 0-8.6z" />
  </Ink>
)

export const Send = (p) => (
  <Ink {...p}>
    <path d="M4.6 11.7c4.9-2.3 9.8-4.5 14.8-6.6-1.9 5-3.9 10-6 15-.9-1.8-1.8-3.6-2.8-5.4-2-1.1-4-2.1-6-3.2z" />
    <path d="M10.6 14.6c2.9-3.1 5.9-6.1 8.8-9.3" />
  </Ink>
)

export const Mail = (p) => (
  <Ink {...p}>
    <path d="M4.7 6.7c4.9-.3 9.8-.3 14.7 0 .3 3.6.3 7.2.1 10.8-5 .3-9.9.3-14.9 0-.3-3.6-.2-7.2.1-10.8z" />
    <path d="M5.1 7.4c2.3 1.9 4.6 3.8 6.9 5.8 2.3-2 4.6-3.9 7-5.8" />
  </Ink>
)

export const Key = (p) => (
  <Ink {...p}>
    <path d={penCircle(8.3, 12.1, 3.5)} />
    <path d="M11.7 11.5c2.7-.1 5.4-.1 8.1.1.1.9 0 1.8.1 2.7" />
    <path d="M16.6 11.7c.1 1.1 0 2.2.1 3.3" />
    <path d="M19.1 11.8c0 .8.1 1.6 0 2.4" />
  </Ink>
)

export const Lock = (p) => (
  <Ink {...p}>
    <path d="M6.5 11.5c3.7-.3 7.4-.3 11.1 0 .2 2.8.2 5.6 0 8.4-3.7.3-7.4.3-11.1 0-.3-2.8-.3-5.6 0-8.4z" />
    <path d="M8.9 11.3c-.1-1.5 0-3 0-4.5.1-1.7 1.4-2.9 3.1-2.9 1.7 0 3 1.2 3.1 2.9.1 1.5 0 3 0 4.5" />
    <Point cx={12} cy={15.1} r={1.05} />
    <path d="M12 16.2c0 .7.1 1.4 0 2.1" />
  </Ink>
)

export const Eye = (p) => (
  <Ink {...p}>
    <path d="M3.7 12.2c2.6-3.8 5.3-5.7 8.3-5.7s5.7 1.9 8.3 5.6c-2.6 3.8-5.3 5.7-8.3 5.7s-5.7-1.9-8.3-5.6z" />
    <path d={penCircle(12, 12.1, 2.5)} />
  </Ink>
)

export const EyeOff = (p) => (
  <Ink {...p}>
    <path d="M3.7 12.2c2.6-3.8 5.3-5.7 8.3-5.7s5.7 1.9 8.3 5.6c-2.6 3.8-5.3 5.7-8.3 5.7s-5.7-1.9-8.3-5.6z" />
    <path d={penCircle(12, 12.1, 2.5)} />
    <path d="M5.2 19.4c4.5-4.8 9-9.5 13.6-14.3" />
  </Ink>
)

export const Fullscreen = (p) => (
  <Ink {...p}>
    <path d="M5.2 9.3c-.1-1.4 0-2.8-.1-4.2 1.4.1 2.8 0 4.2.1" />
    <path d="M14.7 5.2c1.4-.1 2.8 0 4.2-.1.1 1.4 0 2.8.1 4.2" />
    <path d="M19 14.7c.1 1.4 0 2.8.1 4.2-1.4-.1-2.8 0-4.2.1" />
    <path d="M9.3 18.9c-1.4.1-2.8 0-4.2.1.1-1.4 0-2.8-.1-4.2" />
  </Ink>
)

export const FullscreenExit = (p) => (
  <Ink {...p}>
    <path d="M8.9 5.3c.1 1.4 0 2.8.1 4.2-1.4-.1-2.8 0-4.2-.1" />
    <path d="M15.1 5.3c-.1 1.4 0 2.8-.1 4.2 1.4-.1 2.8 0 4.2-.1" />
    <path d="M8.9 18.8c.1-1.4 0-2.8.1-4.2-1.4.1-2.8 0-4.2.1" />
    <path d="M15.1 18.8c-.1-1.4 0-2.8-.1-4.2 1.4.1 2.8 0 4.2.1" />
  </Ink>
)

export const Swap = (p) => (
  <Ink {...p}>
    <path d="M4.9 8.7c4.7-.3 9.4-.3 14.1 0" />
    <path d="M15.9 5.7c1.1.9 2.2 1.9 3.3 2.9-1.1 1-2.2 2-3.3 3" />
    <path d="M19.1 15.4c-4.7.3-9.4.3-14.1 0" />
    <path d="M8.1 12.4c-1.1 1-2.2 2-3.3 3 1.1 1 2.2 2 3.3 3" />
  </Ink>
)

/* ---- status, feedback, identity ---- */

export const Warning = (p) => (
  <Ink {...p}>
    <path d="M12 4.9c.5 0 .9.3 1.2.7 2.4 4.1 4.7 8.2 7 12.3.4.8 0 1.7-.9 1.8-4.9.3-9.8.3-14.7 0-.9-.1-1.3-1-.9-1.8 2.3-4.1 4.7-8.2 7.1-12.3.3-.4.7-.7 1.2-.7z" />
    <path d="M12 9.7c0 1.4.1 2.8 0 4.2" />
    <Point cx={12} cy={16.6} r={1} />
  </Ink>
)

export const CheckCircle = (p) => (
  <Ink {...p}>
    <path d={penCircle(12, 12, 8.3)} />
    <path d="M7.9 12.3c1.1 1 2.1 2.1 3.1 3.2 1.9-2.3 3.8-4.5 5.8-6.7" />
  </Ink>
)

export const Info = (p) => (
  <Ink {...p}>
    <path d={penCircle(12, 12, 8.3)} />
    <Point cx={12} cy={8.3} r={1.05} />
    <path d="M12 11.4c0 1.7.1 3.4 0 5.1" />
  </Ink>
)

export const Bell = (p) => (
  <Ink {...p}>
    <path d="M12 4.6c-3 .1-4.7 2.3-4.8 5.3-.1 2.9-.9 5.1-2.1 6.7 4.6.7 9.3.7 13.9 0-1.3-1.6-2.1-3.8-2.1-6.7-.1-3-1.8-5.2-4.9-5.3z" />
    <path d="M12 4.7c0-.6.1-1.2 0-1.8" />
    <path d="M10.1 18.9c.3 1 1 1.5 1.9 1.5.9 0 1.6-.5 1.9-1.5" />
  </Ink>
)

export const BellOff = (p) => (
  <Ink {...p}>
    <path d="M7.4 7.2c.7-1.7 2.2-2.6 4.6-2.6 3 .1 4.7 2.3 4.8 5.3 0 1.6.2 3 .6 4.2" />
    <path d="M6.9 9.9c-.1 2.6-.9 4.7-2.1 6.3 2.4.4 4.8.5 7.2.5" />
    <path d="M10.1 18.9c.3 1 1 1.5 1.9 1.5.9 0 1.6-.5 1.9-1.5" />
    <path d="M5.4 19.6c4.4-4.8 8.9-9.5 13.4-14.3" />
  </Ink>
)

export const Dot = (p) => (
  <Ink {...p}>
    <circle cx="12" cy="12" r="5.2" fill="currentColor" stroke="none" />
  </Ink>
)

export const Shield = (p) => (
  <Ink {...p}>
    <path d="M12 4.3c2.4 1.2 4.9 2 7.5 2.3.2 4-.6 7.9-2.9 11.1-1.2 1.7-2.7 2.8-4.6 3.4-1.9-.6-3.4-1.7-4.6-3.4-2.3-3.2-3.1-7.1-2.9-11.1 2.6-.3 5.1-1.1 7.5-2.3z" />
    <path d="M8.9 12.1c.9.8 1.7 1.7 2.5 2.6 1.4-1.9 2.8-3.7 4.3-5.5" />
  </Ink>
)

export const Home = (p) => (
  <Ink {...p}>
    <path d="M4.5 11.5c2.4-2.2 4.9-4.3 7.5-6.3 2.6 2 5.1 4.1 7.5 6.3" />
    <path d="M6.5 10c-.1 3 0 6 0 9 3.7.3 7.4.3 11.1 0 .1-3 .1-6 0-9" />
    <path d="M10.4 19c0-1.6.1-3.2 0-4.8 1.1-.2 2.2-.2 3.3 0 .1 1.6 0 3.2 0 4.8" />
  </Ink>
)

export const Share = (p) => (
  <Ink {...p}>
    <path d={penCircle(6.7, 12.1, 2.3)} />
    <path d={penCircle(17.6, 6.4, 2.3)} />
    <path d={penCircle(17.6, 17.7, 2.3)} />
    <path d="M8.8 11c2.2-1.5 4.4-2.9 6.6-4.4" />
    <path d="M8.8 13.2c2.2 1.4 4.4 2.8 6.6 4.3" />
  </Ink>
)

export const Megaphone = (p) => (
  <Ink {...p}>
    <path d="M4.9 10.6c3.4-1.3 6.8-2.7 10.2-4.2.3 3.1.3 6.2.1 9.3-3.4-1-6.8-1.9-10.3-2.5-.2-.9-.2-1.8 0-2.6z" />
    <path d="M15.3 6.5c1.6-.6 3.2-1.1 4.8-1.5.3 2.7.3 5.4.1 8.1-1.6-.4-3.2-.9-4.8-1.3" />
    <path d="M7.6 13.6c.2 1.6.3 3.2.9 4.6.2.6.7 1 1.3 1.1.9.1 1.8.1 2.7 0" />
  </Ink>
)

export const Sparkle = (p) => (
  <Ink {...p}>
    <path d="M12 4.4c.6 2.9 1.5 4.9 3 6.1 1.2.9 2.9 1.4 4.8 1.6-2.9.5-4.9 1.4-6.1 2.9-.9 1.2-1.4 2.9-1.6 4.8-.5-2.9-1.4-4.9-2.9-6.1-1.2-.9-2.9-1.4-4.8-1.6 2.9-.5 4.9-1.4 6.1-2.9.9-1.2 1.4-2.9 1.5-4.8z" />
    <path d="M18.9 4.2c.2.9.5 1.5 1 1.9.4.3.9.5 1.5.6-.9.2-1.5.5-1.9 1-.3.4-.5.9-.6 1.5-.2-.9-.5-1.5-1-1.9-.4-.3-.9-.5-1.5-.6.9-.2 1.5-.5 1.9-1 .3-.4.5-.9.6-1.5z" />
  </Ink>
)

export const BookPlus = (p) => (
  <Ink {...p}>
    <path d="M6.4 5.6c2.2-.2 4.4-.2 6.6.1.2 3.9.2 7.8 0 11.7-2.2.3-4.4.3-6.6.1-.2-4-.2-8 0-11.9z" />
    <path d="M8.5 5.7c-.1 3.9-.1 7.8 0 11.7" />
    <path d="M17.6 9.4c.1 1.7.1 3.4 0 5.1" />
    <path d="M15 12c1.7-.1 3.4-.1 5.1 0" />
  </Ink>
)

export const Campaign = (p) => Megaphone(p)

export const Login = (p) => (
  <Ink {...p}>
    <path d="M11.9 5.3c-2.3-.1-4.6 0-6.9.1-.2 4.4-.2 8.8 0 13.2 2.3.2 4.6.1 6.9.1" />
    <path d="M8.5 12.1c3.7-.2 7.4-.2 11.1 0" />
    <path d="M16.2 8.9c1.1 1 2.2 2 3.3 3.1-1.1 1.1-2.2 2.1-3.3 3.2" />
  </Ink>
)

export const Logout = (p) => (
  <Ink {...p}>
    <path d="M12.1 5.3c2.3-.1 4.6 0 6.9.1.2 4.4.2 8.8 0 13.2-2.3.2-4.6.1-6.9.1" />
    <path d="M15.5 12.1c-3.7-.2-7.4-.2-11.1 0" />
    <path d="M7.8 8.9c-1.1 1-2.2 2-3.3 3.1 1.1 1.1 2.2 2.1 3.3 3.2" />
  </Ink>
)

export const Money = (p) => (
  <Ink {...p}>
    <path d="M4.6 7.5c4.9-.3 9.9-.3 14.8 0 .3 3 .3 6 0 9-4.9.3-9.9.3-14.8 0-.3-3-.3-6 0-9z" />
    <path d={penCircle(12, 12, 2.7)} />
    <path d="M7.2 10.1c-.1 1.3-.1 2.6 0 3.9" />
    <path d="M16.8 10.1c.1 1.3.1 2.6 0 3.9" />
  </Ink>
)

export const AccountCircle = (p) => UserCircle(p)
export const ManageAccounts = (p) => Users(p)
export const AdminIcon = (p) => Shield(p)
export const HierarchyIcon = (p) => Share(p)
export const BroadcastIcon = (p) => Megaphone(p)
export const Visibility = (p) => Eye(p)
export const VisibilityOff = (p) => EyeOff(p)
export const Email = (p) => Mail(p)
export const Campaign2 = (p) => Megaphone(p)

export const Science = (p) => Flask(p)
export const School = (p) => Building(p)
export const MenuBook = (p) => Book(p)
export const AutoStories = (p) => Book(p)
export const AutoAwesome = (p) => Sparkle(p)
export const AutoFixHigh = (p) => Sparkle(p)
export const Groups = (p) => Users(p)
export const Person = (p) => User(p)
export const PersonAdd = (p) => UserPlus(p)
export const PersonRemove = (p) => UserMinus(p)
export const LibraryAdd = (p) => BookPlus(p)
export const Class = (p) => Rooms(p)
export const TableChart = (p) => Table(p)
export const EventNote = (p) => Calendar(p)
export const CalendarMonth = (p) => Calendar(p)
export const Event = (p) => Calendar(p)
export const Today = (p) => CalendarToday(p)
export const Schedule = (p) => Clock(p)
export const FileDownload = (p) => Download(p)
export const CloudUpload = (p) => Upload(p)
export const VpnKey = (p) => Key(p)
export const SwapHoriz = (p) => Swap(p)
export const Notifications = (p) => Bell(p)
export const NotificationsNone = (p) => BellOff(p)
export const Circle = (p) => Dot(p)
export const Add = (p) => Plus(p)
export const Edit = (p) => Pencil(p)
export const Delete = (p) => Trash(p)
export const WarningAmber = (p) => Warning(p)
export const CheckCircle2 = (p) => CheckCircle(p)
export const CopyAll = (p) => Copy(p)
export const InfoIcon = (p) => Info(p)
export const RefreshIcon = (p) => Refresh(p)
export const DownloadIcon = (p) => Download(p)
export const SearchIcon = (p) => Search(p)
export const SaveIcon = (p) => Save(p)
export const SendIcon = (p) => Send(p)
export const LockIcon = (p) => Lock(p)
export const CloseIcon = (p) => Close(p)
export const AddIcon = (p) => Plus(p)
export const DeleteIcon = (p) => Trash(p)
export const EditIcon = (p) => Pencil(p)
export const GroupsIcon = (p) => Users(p)
export const SchoolIcon = (p) => Building(p)
export const MenuBookIcon = (p) => Book(p)
export const ScienceIcon = (p) => Flask(p)
export const PersonIcon = (p) => User(p)
export const PersonAddIcon = (p) => UserPlus(p)
export const PersonRemoveIcon = (p) => UserMinus(p)
export const LibraryAddIcon = (p) => BookPlus(p)
export const AutoAwesomeIcon = (p) => Sparkle(p)
export const AutoFixHighIcon = (p) => Sparkle(p)
export const ClassIcon = (p) => Rooms(p)
export const CampaignIcon = (p) => Megaphone(p)
export const EmailIcon = (p) => Mail(p)
export const ResetPasswordIcon = (p) => Key(p)
export const ExportIcon = (p) => Download(p)
export const FullscreenIcon = (p) => Fullscreen(p)
export const FullscreenExitIcon = (p) => FullscreenExit(p)
export const NotificationsIcon = (p) => Bell(p)
export const NotificationsNoneIcon = (p) => BellOff(p)
export const CircleIcon = (p) => Dot(p)

export const ArrowForward = (p) => (
  <Ink {...p}>
    <path d="M4.6 12.1c4.9-.2 9.8-.2 14.7 0" />
    <path d="M15.2 8.2c1.4 1.2 2.8 2.5 4.1 3.9-1.4 1.3-2.8 2.6-4.1 4" />
  </Ink>
)

export const ArrowBack = (p) => (
  <Ink {...p}>
    <path d="M19.4 12.1c-4.9.2-9.8.2-14.7 0" />
    <path d="M8.8 8.2c-1.4 1.2-2.8 2.5-4.1 3.9 1.4 1.3 2.8 2.6 4.1 4" />
  </Ink>
)

export const Subject = (p) => Book(p)

export const AutoStoriesIcon = (p) => Book(p)
export const CheckCircleIcon = (p) => CheckCircle(p)
export const CopyAllIcon = (p) => Copy(p)
export const WarningAmberIcon = (p) => Warning(p)
