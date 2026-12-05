import { useEffect, useRef } from 'react'

/* Four-point star — the template's signature ornament */
export function Sparkle({ size = 40, className = '', style }) {
  return (
    <svg
      className={`sparkle ${className}`}
      style={style}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
    >
      <path
        d="M20 0c1.1 9.6 3.1 15.4 5.6 17.6C28 19.8 32.6 19.9 40 20c-7.4.1-12 .2-14.4 2.4C23.1 24.6 21.1 30.4 20 40c-1.1-9.6-3.1-15.4-5.6-17.6C12 20.2 7.4 20.1 0 20c7.4-.1 12-.2 14.4-2.4C16.9 15.4 18.9 9.6 20 0Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function Logo({ light = false }) {
  return (
    <span className={`logo ${light ? 'logo--light' : ''}`}>
      <svg className="logo__mark" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <clipPath id="aristaFrame">
            <rect x="2.7" y="2.7" width="26.6" height="26.6" rx="6.8" />
          </clipPath>
        </defs>
        {/* interior */}
        <rect x="2.7" y="2.7" width="26.6" height="26.6" rx="6.8" fill="#eef4e1" />
        <g clipPath="url(#aristaFrame)">
          {/* hills */}
          <path d="M2 20c4-3 7-3 10-1 4 2.5 7 2 10.5-1.2 2.3-2.1 4.6-2.4 7.5-1.2V31H2Z" fill="#aacd6e" />
          <path d="M2 23.5c3-2 6-1.4 9 .7 4 2.6 8 1.6 11.3-1.1 2.8-2.3 5.4-1.9 7.7.4V31H2Z" fill="#6ea23a" />
          {/* barn */}
          <path d="M6 17.6 9 15l3 2.6Z" fill="#7d2f27" />
          <rect x="6.6" y="17.4" width="4.8" height="4.2" fill="#b5473a" />
          <rect x="8.3" y="19" width="1.5" height="2.6" fill="#7d2f27" />
          {/* windmill */}
          <path d="M17.7 22l.5-7.2h1.2l.5 7.2Z" fill="#20351f" />
          <g stroke="#20351f" strokeWidth="1.1" strokeLinecap="round">
            <path d="M18.8 14.4 22.3 12.2" />
            <path d="M18.8 14.4 15.3 16.6" />
            <path d="M18.8 14.4 16.7 10.9" />
            <path d="M18.8 14.4 20.9 17.9" />
          </g>
          <circle cx="18.8" cy="14.4" r="1" fill="#20351f" />
          {/* trees */}
          <path d="M24 21.5 25.7 17l1.7 4.5Z" fill="#3c6b34" />
          <path d="M22.4 22 23.6 19l1.2 3Z" fill="#497d3b" />
          {/* furrows + birds */}
          <path d="M19 27c3-1.2 6-1.2 9 .1" fill="none" stroke="#54842c" strokeWidth="0.8" strokeLinecap="round" />
          <path d="M12 9.2q1-1 2 0 1-1 2 0" fill="none" stroke="#20351f" strokeWidth="0.8" strokeLinecap="round" />
        </g>
        {/* frame */}
        <rect x="2.7" y="2.7" width="26.6" height="26.6" rx="6.8" fill="none" stroke="#1f3a24" strokeWidth="2.3" />
      </svg>
      <span className="logo__word">
        Arista<span>Terra</span>
      </span>
    </span>
  )
}

const paths = {
  home: (
    <>
      <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z" />
      <circle cx="12" cy="13.5" r="2.6" />
    </>
  ),
  arrow: <path d="M4 12h15m-5.5-6 6 6-6 6" />,
  arrowUpRight: <path d="M7 17 17 7M8.5 7H17v8.5" />,
  satellite: (
    <>
      <path d="m7.5 13.5 3 3M5 11l3-3 8 8-3 3-8-8Z" />
      <path d="m13 5 3-3 6 6-3 3M2 16l3 3M14.5 21.5a7 7 0 0 0 7-7" />
    </>
  ),
  wave: (
    <>
      <path d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2" />
      <path d="M2 20c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M12 3v6m-3-3 3 3 3-3" />
    </>
  ),
  drop: <path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3Z" />,
  leaf: (
    <>
      <path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15" />
      <path d="M5 19c3-4 6-7 10-9" />
    </>
  ),
  camera: (
    <>
      <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h3L9 4.5h6L16.5 7h3A1.5 1.5 0 0 1 21 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-10Z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  menu: <path d="M4 8h16M4 16h16" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z" />
    </>
  ),
  chat: <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-5 4V5.5Z" />,
  map: (
    <>
      <path d="m3 6.5 6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5V6.5Z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </>
  ),
  radar: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <path d="M12 12 18.5 5.5" />
    </>
  ),
  spark: <path d="M12 3c.6 4.6 2.6 6.9 7 7.5-4.4.6-6.4 2.9-7 7.5-.6-4.6-2.6-6.9-7-7.5 4.4-.6 6.4-2.9 7-7.5Z" />,
  bell: (
    <>
      <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" />
      <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  chart: <path d="M4 20V10m5.5 10V4m5.5 16v-7m5 7V8" />,
  flask: (
    <>
      <path d="M9.5 3h5M10.5 3v6L5 19a1.4 1.4 0 0 0 1.2 2h11.6A1.4 1.4 0 0 0 19 19l-5.5-10V3" />
      <path d="M7.5 15h9" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  coins: (
    <>
      <ellipse cx="9" cy="7" rx="5.5" ry="2.8" />
      <path d="M3.5 7v4.5c0 1.5 2.5 2.8 5.5 2.8s5.5-1.3 5.5-2.8V7" />
      <path d="M9.5 16.8c.9 1.3 3 2.2 5.5 2.2 3 0 5.5-1.3 5.5-2.8V12c0-1.3-1.8-2.4-4.3-2.7" />
    </>
  ),
  bug: (
    <>
      <rect x="7" y="7" width="10" height="13" rx="5" />
      <path d="M12 7v13M7 12H3.5M20.5 12H17M7.5 16.5 4.5 19M16.5 16.5l3 2.5M8 8.5 5.5 6M16 8.5 18.5 6M9.5 5a2.5 2.5 0 0 1 5 0" />
    </>
  ),
  file: (
    <>
      <path d="M6 3h8l4.5 4.5V20a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
      <path d="M14 3v5h4.5M8.5 13h7M8.5 16.5h5" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  upload: <path d="M12 16V4m-5 5 5-5 5 5M4.5 16v3.5h15V16" />,
  play: <path d="M7 5v14l12-7L7 5Z" />,
  refresh: <path d="M20 11a8 8 0 0 0-14.3-4.8L4 8m0-4v4h4M4 13a8 8 0 0 0 14.3 4.8L20 16m0 4v-4h-4" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.6v.2" />
    </>
  ),
  chevronRight: <path d="m9 6 6 6-6 6" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  chevronLeft: <path d="m15 6-6 6 6 6" />,
  sliders: <path d="M4 7h10m4 0h2M4 17h4m4 0h8M14 4.5v5M8 14.5v5" />,
  alert: (
    <>
      <path d="M12 3.5 2.5 20h19L12 3.5Z" />
      <path d="M12 10v4.5M12 17.4v.2" />
    </>
  ),
  send: <path d="M4 12 20 4l-6 16-2.5-6.5L4 12Z" />,
  printer: (
    <>
      <path d="M7 9V3.5h10V9M7 17H4.5V10.5a1.5 1.5 0 0 1 1.5-1.5h12a1.5 1.5 0 0 1 1.5 1.5V17H17" />
      <rect x="7" y="14" width="10" height="7" rx="1" />
    </>
  ),
  layers: <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </>
  ),
  rain: (
    <>
      <path d="M7 15.5a4.5 4.5 0 1 1 1.3-8.8A6 6 0 0 1 19.5 9a3.3 3.3 0 0 1-.5 6.5H7Z" />
      <path d="M8.5 18.5 7.5 21M12.5 18.5l-1 2.5M16.5 18.5l-1 2.5" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r=".8" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-7-6.3-7-11.5a7 7 0 0 1 14 0C19 14.7 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  undo: <path d="M9 7 4.5 11.5 9 16M5 11.5h9.5a5 5 0 0 1 0 10H12" />,
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  code: <path d="m8.5 7-5 5 5 5m7-10 5 5-5 5" />,
  bolt: <path d="M13 2.5 4.5 13.5H11L10 21.5l8.5-11H12l1-8Z" />,
}

export function Icon({ name, size = 22, className = '', strokeWidth = 1.7 }) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

export function Eyebrow({ children, light = false }) {
  return <p className={`eyebrow ${light ? 'eyebrow--light' : ''}`}>{children}</p>
}

export function ButtonPrimary({ href = '#', children, className = '' }) {
  return (
    <a href={href} className={`btn-primary ${className}`}>
      <span>{children}</span>
      <Icon name="arrow" size={22} strokeWidth={1.8} />
    </a>
  )
}

/* Adds .is-in to every .reveal inside the given root once it scrolls into view */
export function useReveal(deps = []) {
  const ref = useRef(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const els = root.querySelectorAll('.reveal')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return ref
}
