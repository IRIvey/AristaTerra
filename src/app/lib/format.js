// Deterministic formatting helpers (spec §3.4: Bangla digits, unit conversions).

const BN_DIGITS = '০১২৩৪৫৬৭৮৯'

export const toBnDigits = (s) => String(s).replace(/[0-9]/g, (d) => BN_DIGITS[d])
export const toEnDigits = (s) => String(s).replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)))

// Unit conversions — spec §3.4
export const UNIT_TO_ACRE = { bigha: 0.33, katha: 0.0165, decimal: 0.01, ha: 2.4711, acre: 1 }
export const toAcres = (value, unit) => +(value * (UNIT_TO_ACRE[unit] ?? 1)).toFixed(4)
export const SQM_PER_ACRE = 4046.8564

export function makeFormat(lang) {
  const bn = lang === 'bn'
  const loc = bn ? 'bn-BD' : 'en-US'
  const nf = (d) => new Intl.NumberFormat(loc, { maximumFractionDigits: d, minimumFractionDigits: 0 })

  const num = (n, d = 0) => (n == null || Number.isNaN(n) ? '—' : nf(d).format(n))
  const money = (n) => (n == null ? '—' : `৳${num(Math.round(n))}`)
  const signed = (n, d = 0) => (n > 0 ? '+' : n < 0 ? '−' : '') + num(Math.abs(n), d)
  const pct = (x, d = 0) => `${num(x * 100, d)}%`
  const date = (iso, opts = { day: 'numeric', month: 'short' }) =>
    new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', opts).format(new Date(`${iso}T00:00:00`))
  const weekday = (iso) => date(iso, { weekday: 'short' })
  const L = (en, bnText) => (bn ? bnText ?? en : en)
  const D = (s) => (bn ? toBnDigits(s) : s)
  return { lang, bn, num, money, signed, pct, date, weekday, L, D }
}

// ── dates
export const addDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
export const daysBetween = (a, b) => Math.round((new Date(`${b}T00:00:00Z`) - new Date(`${a}T00:00:00Z`)) / 864e5)

// ── geometry (field area from a lat/lon ring; spherical excess is overkill at field scale)
export function polygonAreaSqm(latlngs) {
  if (!latlngs || latlngs.length < 3) return 0
  const R = 6378137
  const lat0 = (latlngs.reduce((s, p) => s + p[0], 0) / latlngs.length) * (Math.PI / 180)
  const pts = latlngs.map(([la, lo]) => [R * lo * (Math.PI / 180) * Math.cos(lat0), R * la * (Math.PI / 180)])
  let a = 0
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i]
    const [x2, y2] = pts[(i + 1) % pts.length]
    a += x1 * y2 - x2 * y1
  }
  return Math.abs(a) / 2
}

export function offsetLatLng([lat, lon], dxM, dyM) {
  const dLat = dyM / 111320
  const dLon = dxM / (111320 * Math.cos((lat * Math.PI) / 180))
  return [+(lat + dLat).toFixed(6), +(lon + dLon).toFixed(6)]
}

export function haversineKm([la1, lo1], [la2, lo2]) {
  const r = (x) => (x * Math.PI) / 180
  const dLa = r(la2 - la1)
  const dLo = r(lo2 - lo1)
  const a = Math.sin(dLa / 2) ** 2 + Math.cos(r(la1)) * Math.cos(r(la2)) * Math.sin(dLo / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(a))
}
