/* Mock tool registry — one entry per feature. Each entry names the public
   data source a real version would read and returns { result, because } from
   the static demo data in ./demo.js. Nothing here runs a server, database or
   model: the `source()` lines are provenance labels shown in Proof mode, not
   live requests. The public URLs are shown as citations only; they are never
   fetched. */
import {
  CROP_OPTIONS,
  DIAGNOSES,
  FARM,
  FERTILIZER,
  FIELD,
  KB,
  OUTBREAK_REPORTS,
  OUTBREAK_RULE,
  PEST_RISK,
  PLAN,
  SOIL,
  WEATHER,
  computeFinancials,
  computeFlood,
  computeIrrigation,
  computeNdvi,
  computeRiskReport,
  simulateScenario,
  DEMO_TODAY,
} from './demo.js'
import { daysBetween, haversineKm, toAcres } from '../lib/format.js'

const LL = `latitude=${FARM.lat}&longitude=${FARM.lon}`

export const TOOLS = {
  update_farm_profile: {
    latency: [120, 260],
    source: () => ({ note: 'Saved to the farmer profile (demo, in the browser)' }),
    run: (p) => ({ result: { updated: Object.keys(p), profile: p }, because: ['Values stated by the farmer in this message'] }),
  },
  convert_units: {
    latency: [20, 60],
    source: () => ({ rule: '1 bigha = 0.33 acre' }),
    run: ({ value, unit }) => ({ result: { value, unit, acres: toAcres(value, unit) }, because: [`${value} ${unit} × ${unit === 'bigha' ? 0.33 : 1}`] }),
  },
  geocode_location: {
    latency: [300, 600],
    source: (p) => ({ data: 'Open-Meteo Geocoding (citation only)', url: `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(p.name ?? '')}&country=BD` }),
    run: () => ({ result: { name: 'Mymensingh', admin1: 'Mymensingh Division', lat: 24.7471, lon: 90.4203, country_code: 'BD' }, because: ['Top geocoding match in Bangladesh'] }),
  },
  get_weather: {
    latency: [350, 700],
    source: () => ({
      data: 'Open-Meteo Forecast (citation only)',
      url: `https://api.open-meteo.com/v1/forecast?${LL}&daily=et0_fao_evapotranspiration,precipitation_sum,temperature_2m_max,temperature_2m_min,precipitation_probability_max&hourly=soil_moisture_0_to_1cm,soil_moisture_3_to_9cm&forecast_days=16&timezone=Asia/Dhaka`,
    }),
    run: () => ({ result: WEATHER, because: ['16-day forecast at the field centroid'] }),
  },
  get_flood_outlook: {
    latency: [350, 750],
    source: () => ({ data: 'Open-Meteo Flood / GloFAS (citation only)', url: `https://flood-api.open-meteo.com/v1/flood?${LL}&daily=river_discharge,river_discharge_max&forecast_days=30` }),
    run: () => {
      const r = computeFlood()
      return { result: r, because: r.because }
    },
  },
  get_field_health: {
    latency: [1400, 2200],
    source: () => ({
      data: 'Sentinel-2 L2A · Microsoft Planetary Computer STAC (citation only)',
      url: 'https://planetarycomputer.microsoft.com/api/stac/v1/search',
      query: { collections: ['sentinel-2-l2a'], intersects: 'field polygon', 'eo:cloud_cover': '< 60' },
    }),
    run: () => {
      const r = computeNdvi()
      return { result: r, because: r.because }
    },
  },
  get_soil_profile: {
    latency: [500, 900],
    source: () => ({
      data: 'ISRIC SoilGrids v2 (citation only)',
      url: `https://rest.isric.org/soilgrids/v2.0/properties/query?lon=${FARM.lon}&lat=${FARM.lat}&property=phh2o&property=clay&property=sand&property=silt&property=soc&property=nitrogen&property=cec&depth=0-5cm&depth=5-15cm&value=mean`,
    }),
    run: () => ({ result: SOIL, because: ['Values ÷ d_factor (pH ÷10, clay/sand/silt g/kg ÷10)', 'USDA texture triangle → loam'] }),
  },
  run_climate_risk: {
    latency: [900, 1500],
    source: () => ({ data: 'Open-Meteo Historical / ERA5 (citation only)', url: `https://archive-api.open-meteo.com/v1/archive?${LL}&start_date=1995-01-01&end_date=2024-12-31&daily=precipitation_sum,temperature_2m_max,temperature_2m_min,et0_fao_evapotranspiration&timezone=Asia/Dhaka`, rules: 'demo stress rules' }),
    run: () => {
      const r = computeRiskReport()
      return { result: r, because: r.because }
    },
  },
  plan_irrigation: {
    latency: [80, 200],
    source: () => ({ method: 'FAO-56 water balance', kc: 'FAO-56 Table 12', kb: 'BRRI AWD guide' }),
    run: (p, ctx) => {
      const r = computeIrrigation({ pumpCost: ctx?.pumpCost ?? null })
      return { result: r, because: r.because }
    },
  },
  recommend_crops: {
    latency: [300, 600],
    source: () => ({ method: 'season × soil × water × weather × F3 risk', data: 'crop profiles (demo)' }),
    run: () => ({ result: { options: CROP_OPTIONS }, because: ['Boro season, loam soil, tubewell water, budget ৳30,000'] }),
  },
  build_season_plan: {
    latency: [150, 300],
    source: () => ({ data: 'BRRI dhan29 crop profile (demo)' }),
    run: () => ({ result: { variety: FARM.variety, transplant_date: FARM.transplant_date, events: PLAN }, because: ['Transplant date Jan 20 (lowest 30-season risk)'] }),
  },
  compute_financials: {
    latency: [40, 90],
    source: () => ({ method: 'itemised cost + yield × price', prices: 'reference prices — MOCK' }),
    run: () => ({ result: computeFinancials(), because: ['Itemised costs for 0.66 acre', 'Selling price ৳1,250/maund — seeded reference, not live'] }),
  },
  build_fertilizer_schedule: {
    latency: [120, 260],
    source: () => ({ kb: 'BARC FRG-2018 · Boro rice' }),
    run: () => ({ result: FERTILIZER, because: FERTILIZER.because }),
  },
  assess_pest_risk: {
    latency: [150, 300],
    source: () => ({ method: 'stage window × weather × outbreak reports', kb: 'DAE IPM leaflets' }),
    run: () => ({ result: { risks: PEST_RISK }, because: ['Stage: tillering (29 days after transplanting)', 'Rain + cool nights forecast', '5 nearby blast reports'] }),
  },
  simulate_scenario: {
    latency: [200, 400],
    source: () => ({ method: 're-run finance + the 30-season test with the changed inputs' }),
    run: (p) => ({ result: simulateScenario(p), because: ['Re-ran finance and the 30-season test with the changed inputs'] }),
  },
  search_knowledge: {
    latency: [120, 260],
    source: (p) => ({ kb: KB[p.topic]?.doc, section: KB[p.topic]?.section }),
    run: (p) => ({ result: { chunks: [KB[p.topic]].filter(Boolean) }, because: [`Top match for “${p.query ?? p.topic}”`] }),
  },
  get_outbreaks: {
    latency: [150, 300],
    source: () => ({ data: 'Community disease reports (demo, seeded)', rule: `≥${OUTBREAK_RULE.min_reports} reports within ${OUTBREAK_RULE.radius_km} km in ${OUTBREAK_RULE.days} days` }),
    run: () => {
      const near = OUTBREAK_REPORTS.map((r) => ({ ...r, km: +haversineKm(FIELD.centroid, [r.lat, r.lon]).toFixed(1), age: daysBetween(r.date, DEMO_TODAY) })).filter(
        (r) => r.km <= OUTBREAK_RULE.radius_km && r.age <= OUTBREAK_RULE.days,
      )
      const byDisease = {}
      near.forEach((r) => (byDisease[r.disease] = (byDisease[r.disease] ?? 0) + 1))
      const alerts = Object.entries(byDisease)
        .filter(([, n]) => n >= OUTBREAK_RULE.min_reports)
        .map(([disease, n]) => ({ disease, n }))
      return { result: { reports: near, counts: byDisease, alerts, all_seeded: true }, because: ['Reports rounded to ~1 km for privacy', 'Demo reports are seeded (seeded=true)'] }
    },
  },
  diagnose_leaf: {
    latency: [700, 1100],
    source: () => ({ model: 'leaf classifier (demo output)' }),
    run: (p) => {
      const d = p.mode === 'unsure' ? DIAGNOSES.unsure : DIAGNOSES.confident
      return { result: { ...d, threshold: DIAGNOSES.threshold, confident: d.top3[0].p >= DIAGNOSES.threshold }, because: ['Top-3 classes', `Confidence threshold ${DIAGNOSES.threshold}`] }
    },
  },
}

export const randLatency = ([a, b]) => Math.round(a + Math.random() * (b - a))
