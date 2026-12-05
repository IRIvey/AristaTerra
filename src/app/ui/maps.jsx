import { useRef } from 'react'
import { useApp } from '../store.jsx'

/* ──────────────────────────────────────────────────────────────────────
   Original field graphics — drawn as plain SVG from the demo coordinates.
   No map tiles, no Esri/OpenStreetMap, no third-party or network requests.
   lat/lon are projected to local metres around a centre point so that the
   field and the distances between reports keep their real proportions.
   ────────────────────────────────────────────────────────────────────── */
const R_LAT = 110540 // metres per degree latitude
const R_LON = 111320 // metres per degree longitude at the equator

function metric(center) {
  const cl = Math.cos((center[0] * Math.PI) / 180)
  return {
    to: ([lat, lon]) => [(lon - center[1]) * R_LON * cl, (lat - center[0]) * R_LAT], // [east, north] metres
    from: ([e, n]) => [center[0] + n / R_LAT, center[1] + e / (R_LON * cl)],
  }
}

// Fit a set of lat/lon points into a metre-based SVG viewBox (north up).
function fit(center, pts, padM) {
  const m = metric(center)
  const xy = pts.map(m.to)
  let minE = Math.min(...xy.map((p) => p[0]))
  let maxE = Math.max(...xy.map((p) => p[0]))
  let minN = Math.min(...xy.map((p) => p[1]))
  let maxN = Math.max(...xy.map((p) => p[1]))
  if (minE === maxE) { minE -= 1; maxE += 1 }
  if (minN === maxN) { minN -= 1; maxN += 1 }
  minE -= padM; maxE += padM; minN -= padM; maxN += padM
  const W = maxE - minE
  const H = maxN - minN
  const proj = ([lat, lon]) => { const [e, n] = m.to([lat, lon]); return [e - minE, maxN - n] } // y down
  const inv = ([x, y]) => m.from([x + minE, maxN - y])
  const projM = ([e, n]) => [e - minE, maxN - n]
  return { W, H, proj, inv, projM, m }
}

const pts2str = (ps) => ps.map((p) => p.join(',')).join(' ')

// Soft farmland backdrop + faint paddy-plot lines, sized to the viewBox.
function FieldBackground({ W, H, id, tone = 'sat' }) {
  const g = `fieldgrad-${id}`
  const p = `plot-${id}`
  const step = Math.max(W, H) / 7
  const sat = tone === 'sat'
  return (
    <>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={sat ? '#3c5a34' : '#e9efe3'} />
          <stop offset="0.55" stopColor={sat ? '#4a6b3c' : '#dfe8d6'} />
          <stop offset="1" stopColor={sat ? '#5c7d46' : '#d2ddc6'} />
        </linearGradient>
        <pattern id={p} width={step} height={step} patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
          <rect width={step} height={step} fill="none" />
          <path d={`M0 0 H${step}`} stroke={sat ? 'rgba(255,255,255,0.06)' : 'rgba(90,120,70,0.14)'} strokeWidth={Math.max(W, H) / 400} />
          <path d={`M0 0 V${step}`} stroke={sat ? 'rgba(0,0,0,0.05)' : 'rgba(90,120,70,0.08)'} strokeWidth={Math.max(W, H) / 500} />
        </pattern>
      </defs>
      <rect x="0" y="0" width={W} height={H} fill={`url(#${g})`} />
      <rect x="0" y="0" width={W} height={H} fill={`url(#${p})`} />
    </>
  )
}

const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
export function zoneQuads(ring) {
  const [NW, NE, SE, SW] = ring
  const N = mid(NW, NE)
  const E = mid(NE, SE)
  const S = mid(SE, SW)
  const W = mid(SW, NW)
  const Cc = [(NW[0] + NE[0] + SE[0] + SW[0]) / 4, (NW[1] + NE[1] + SE[1] + SW[1]) / 4]
  return { NW: [NW, N, Cc, W], NE: [N, NE, E, Cc], SE: [Cc, E, SE, S], SW: [W, Cc, S, SW] }
}

export function ndviColor(v) {
  if (v == null) return '#9aa0a4'
  const stops = [
    [0.1, [192, 57, 43]],
    [0.3, [233, 185, 73]],
    [0.5, [46, 158, 71]],
  ]
  const x = Math.min(0.5, Math.max(0.1, v))
  const [a, b] = x <= 0.3 ? [stops[0], stops[1]] : [stops[1], stops[2]]
  const t = (x - a[0]) / (b[0] - a[0])
  const c = a[1].map((ch, i) => Math.round(ch + (b[1][i] - ch) * t))
  return `rgb(${c.join(',')})`
}

const centroid = (ps) => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length]

export function FieldMap({ ring, center, zones, flagged = [], showRing = false, height = 340 }) {
  const { fmt } = useApp()
  const quads = zones ? zoneQuads(ring) : null
  // Field extent in metres, so padding and the context ring scale to the plot.
  const m0 = metric(center)
  const exy = ring.map(m0.to)
  const ext = Math.max(Math.max(...exy.map((p) => p[0])) - Math.min(...exy.map((p) => p[0])), Math.max(...exy.map((p) => p[1])) - Math.min(...exy.map((p) => p[1]))) || 50
  const padM = showRing ? ext * 0.6 : ext * 0.14
  const f = fit(center, ring, padM)
  const label = Math.max(f.W, f.H) / 26
  return (
    <div className="map" style={{ height }}>
      <svg viewBox={`0 0 ${f.W} ${f.H}`} preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%', display: 'block' }} role="img" aria-label="Field map">
        <FieldBackground W={f.W} H={f.H} id="fh" tone="sat" />
        {showRing && (() => { const [cx, cy] = f.proj(center); return <circle cx={cx} cy={cy} r={ext * 0.82} fill="none" stroke="#ffffff" strokeWidth={label / 6} strokeDasharray={`${label / 2} ${label / 2}`} opacity="0.75" /> })()}
        {quads ? (
          Object.entries(quads).map(([z, q]) => {
            const poly = q.map(f.proj)
            const [cx, cy] = centroid(poly)
            const hot = flagged.includes(z)
            return (
              <g key={z}>
                <polygon points={pts2str(poly)} fill={ndviColor(zones[z])} fillOpacity="0.62" stroke={hot ? '#ff3b30' : '#ffffff'} strokeWidth={hot ? label / 5 : label / 12} />
                <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fontSize={label} fill="#10140f" style={{ fontWeight: 700, paintOrder: 'stroke', stroke: 'rgba(255,255,255,0.55)', strokeWidth: label / 8 }}>
                  {z} · {fmt.num(zones[z], 2)}
                </text>
              </g>
            )
          })
        ) : (
          <polygon points={pts2str(ring.map(f.proj))} fill="#ffe066" fillOpacity="0.12" stroke="#ffe066" strokeWidth={label / 5} />
        )}
      </svg>
    </div>
  )
}

export function DrawFieldMap({ center, points, onAdd, height = 380 }) {
  const svgRef = useRef(null)
  const half = 70 // metres each side of centre → ~140 m window
  const f = fit(center, [center], half)
  const closed = points.length >= 3
  const r = Math.max(f.W, f.H) / 90

  const handleClick = (e) => {
    const svg = svgRef.current
    if (!svg) return
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const loc = pt.matrixTransform(svg.getScreenCTM().inverse())
    const [lat, lon] = f.inv([loc.x, loc.y])
    onAdd([+lat.toFixed(6), +lon.toFixed(6)])
  }

  const proj = points.map(f.proj)
  return (
    <div className="map map--draw" style={{ height }}>
      <svg ref={svgRef} viewBox={`0 0 ${f.W} ${f.H}`} preserveAspectRatio="xMidYMid meet" onClick={handleClick} style={{ width: '100%', height: '100%', display: 'block', cursor: 'crosshair' }} role="img" aria-label="Draw your field">
        <FieldBackground W={f.W} H={f.H} id="draw" tone="sat" />
        {closed ? (
          <polygon points={pts2str(proj)} fill="#ffe066" fillOpacity="0.18" stroke="#ffe066" strokeWidth={r / 1.3} />
        ) : (
          proj.length > 1 && <polyline points={pts2str(proj)} fill="none" stroke="#ffe066" strokeWidth={r / 1.3} strokeDasharray={`${r} ${r}`} />
        )}
        {proj.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={r} fill="#ffe066" stroke="#22282b" strokeWidth={r / 3} />
        ))}
      </svg>
    </div>
  )
}

const DISEASE_COLOR = { 'Rice blast': '#ff453a', 'Brown spot': '#ff9f0a' }

export function OutbreakMap({ center, ring, reports, radiusKm = 10, height = 380 }) {
  const { fmt } = useApp()
  const f = fit(center, [center], radiusKm * 1000 * 1.08)
  const [cx, cy] = f.proj(center)
  const label = Math.max(f.W, f.H) / 32
  const dot = Math.max(f.W, f.H) / 42
  return (
    <div className="map" style={{ height }}>
      <svg viewBox={`0 0 ${f.W} ${f.H}`} preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%', display: 'block' }} role="img" aria-label="Nearby outbreak map">
        <FieldBackground W={f.W} H={f.H} id="out" tone="osm" />
        <circle cx={cx} cy={cy} r={radiusKm * 1000} fill="#22282b" fillOpacity="0.04" stroke="#22282b" strokeWidth={label / 4} strokeDasharray={`${label} ${label}`} opacity="0.5" />
        {reports.map((r) => {
          const [x, y] = f.proj([r.lat, r.lon])
          return (
            <circle key={r.id} cx={x} cy={y} r={dot} fill={DISEASE_COLOR[r.disease] ?? '#888'} stroke="#fff" strokeWidth={dot / 4} fillOpacity="0.9">
              <title>{`${r.disease} · ${fmt.date(r.date)} · ≈ ${fmt.num(r.km ?? 0, 1)} km · seeded demo report`}</title>
            </circle>
          )
        })}
        <circle cx={cx} cy={cy} r={dot * 1.05} fill="#1f6b34" stroke="#fff" strokeWidth={dot / 2.4} />
        <text x={cx} y={cy - dot * 2} textAnchor="middle" fontSize={label} fill="#10140f" style={{ fontWeight: 700, paintOrder: 'stroke', stroke: 'rgba(255,255,255,0.7)', strokeWidth: label / 7 }}>
          {fmt.L('Your field', 'আপনার জমি')}
        </text>
      </svg>
    </div>
  )
}
