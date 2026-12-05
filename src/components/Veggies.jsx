/* Hand-drawn doodle crop illustrations used as floating ornaments.
   Single-weight line art (no fills, no gradients) so they read as quick
   pen sketches rather than glossy icons. Colour comes from `currentColor`,
   set on `.veg` in the stylesheet. */

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 3.1, strokeLinecap: 'round', strokeLinejoin: 'round' }

function Tomato() {
  return (
    <g {...S}>
      <path d="M40 26C25 26 15 35 15 48s11 21 25 21 25-8 25-21S55 26 40 26Z" />
      <path d="M28 24c3.5 3 8 4.5 12 4.5S48.5 27 52 24" />
      <path d="M40 28V18" />
      <path d="M40 24c-4-3.5-9.5-4-14.5-2M40 24c4-3.5 9.5-4 14.5-2" />
      <path d="M25 43c1.8-5 6-8.8 11-10.2" strokeWidth="2.2" />
    </g>
  )
}

function Brinjal() {
  return (
    <g {...S}>
      <path d="M32 31c-8 4-13 14-9 25 4 10.5 16 17 25 12 8-4.4 11-15.5 4-24.5-5-6.4-12-10-16-13-1.5-1.2-3-1.2-4 .5Z" />
      <path d="M30 30c-2-5-1.5-9.5 1.5-13 2.5 3 6 4.5 9.5 4.5" />
      <path d="M41 22c3-4 7.5-6 12-5-1 3.5-1.5 7-4 9.5" />
      <path d="M27 40c-1.5 5.5-.6 11 2.6 16" strokeWidth="2.2" />
    </g>
  )
}

function Chili() {
  return (
    <g {...S}>
      <path d="M20 20c1 15 9 28 27 38 5 3 10 0 8-6-3-13-13-25-26-34-5-3.5-9.5-2-9 2Z" />
      <path d="M16 17c3.5-4.6 9-4.6 12.6 0" />
      <path d="M20 14.5c-.5-5 1.6-9 6-11" />
      <path d="M26 29c4 8 10.5 15 19 21" strokeWidth="2.2" />
    </g>
  )
}

function Potato() {
  return (
    <g {...S}>
      <path d="M17 42c-2-13 10-21 24-21s25 7 24 19-12 19.5-25 18.5S19 54.5 17 42Z" />
      <circle cx="30" cy="37" r="1.5" strokeWidth="2.2" />
      <circle cx="47" cy="33" r="1.5" strokeWidth="2.2" />
      <circle cx="52" cy="48" r="1.5" strokeWidth="2.2" />
      <circle cx="36" cy="51" r="1.5" strokeWidth="2.2" />
      <circle cx="43" cy="42" r="1.3" strokeWidth="2.2" />
    </g>
  )
}

function Carrot() {
  return (
    <g {...S}>
      <path d="M30 31 51 36 28 64c-1.6 2-4.8-.6-3.6-2.8Z" />
      <path d="M35 40l11 3M32 48l10 2.6M29 56l7 2" strokeWidth="2.2" />
      <path d="M43 31c2-7.5 6.5-12 13-13M40 30c0-7.5 2.5-13 7-16.5M38 31c-3.5-6.5-3.5-12.5-1-17" />
    </g>
  )
}

function Corn() {
  return (
    <g {...S}>
      <path d="M40 16c10.5 6 13.5 24.5 6 41-1 2.6-4.5 2.6-5.5 0C32.5 40.5 30.5 22 40 16Z" />
      <path d="M40 24v31" strokeWidth="2.2" />
      <path d="M34 31h12M33 38h14.5M33 45h14M35 52h10" strokeWidth="2.2" />
      <path d="M33 56c-8-6-11-16.5-8-27" />
      <path d="M47 56c8-6 11-16.5 8-27" />
    </g>
  )
}

function Paddy() {
  return (
    <g {...S}>
      <path d="M40 72C40 55 40 42 46 22" />
      <path d="M44 26l-6-3M44 26l6-3M43 33l-6-3M43 33l6-3M42 40l-6-3M42 40l6-3M41.3 47l-6-3M41.3 47l6-3M40.7 54l-6-3M40.7 54l6-3" strokeWidth="2.4" />
      <path d="M40 58c-9 0-15-5-18-14" />
    </g>
  )
}

function Seedling() {
  return (
    <g {...S}>
      <path d="M22 61h36" />
      <path d="M40 61V43" strokeWidth="2.6" />
      <path d="M40 47c-10 0-17-6-19-16 10 0 17 6 19 16Z" />
      <path d="M40 45c5-9 14-12 23-10-3 9-13 13-23 10Z" />
    </g>
  )
}

const KINDS = {
  tomato: Tomato,
  brinjal: Brinjal,
  chili: Chili,
  potato: Potato,
  carrot: Carrot,
  corn: Corn,
  paddy: Paddy,
  seedling: Seedling,
}

/**
 * <Veggie kind="tomato" size={72} float /> — float adds a slow bob + tilt.
 * Pass --dur / --tilt via style to vary the motion.
 */
export function Veggie({ kind = 'tomato', size = 64, float = true, className = '', style }) {
  const Shape = KINDS[kind] ?? Tomato
  return (
    <span className={`veg ${float ? 'veg--float' : ''} ${className}`} style={style} aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 80 80">
        <Shape />
      </svg>
    </span>
  )
}
