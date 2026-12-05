/* ══════════════════════════════════════════════════════════════════════
   DEMO DATA — every value here is a stand-in, shaped like the tool outputs
   described in the product plan. This is a static frontend mockup: there is
   no backend, database, API or model. The engines that would run on a server
   are NOT in the browser; their outputs are precomputed in ./computed.js and
   simply displayed. Only two numbers are real measurements: SoilGrids
   pH 5.9 / clay 23.8 % for Mymensingh (live-checked 2026-12-05).
   ══════════════════════════════════════════════════════════════════════ */
import { addDays, daysBetween, offsetLatLng, polygonAreaSqm, SQM_PER_ACRE } from '../lib/format.js'
import { FINANCIALS, FLOOD_OUTLOOK, IRRIGATION_7D, NDVI_RESULT, RISK_REPORTS, WHATIF_SCENARIOS } from './computed.js'

export const DEMO_TODAY = '2027-02-18' // simulated mid-season date (Boro, ~29 days after transplanting)

// ── Farm & field ────────────────────────────────────────────────────────
export const FIELD_CENTER = [24.7205, 90.3712] // Mymensingh Sadar farmland (demo plot)

export const FIELD_RING = [
  offsetLatLng(FIELD_CENTER, -26, 25),
  offsetLatLng(FIELD_CENTER, 27, 27),
  offsetLatLng(FIELD_CENTER, 25, -26),
  offsetLatLng(FIELD_CENTER, -25, -24),
]

export const FIELD = {
  id: 'fld_demo_01',
  name_en: 'North plot',
  name_bn: 'উত্তরের জমি',
  ring: FIELD_RING,
  area_acres_calc: +(polygonAreaSqm(FIELD_RING) / SQM_PER_ACRE).toFixed(2),
  centroid: FIELD_CENTER,
}

export const FARM = {
  id: 'farm_demo_01',
  farmer_en: 'Demo farmer',
  farmer_bn: 'ডেমো কৃষক',
  location_en: 'Mymensingh Sadar, Mymensingh',
  location_bn: 'ময়মনসিংহ সদর, ময়মনসিংহ',
  district: 'Mymensingh',
  upazila: 'Mymensingh Sadar',
  lat: FIELD_CENTER[0],
  lon: FIELD_CENTER[1],
  size_stated: { value: 2, unit: 'bigha' },
  size_acres: 0.66,
  soil_class: 'loam',
  soil_source: 'soilgrids_confirmed',
  water_source: 'tubewell',
  budget_bdt: 30000,
  pump_cost_bdt: null, // farmer has not told us yet → savings stay null
  season: 'Boro 2026–27',
  crop: 'boro_rice',
  variety: 'BRRI dhan29',
  seedbed_date: '2026-12-12',
  transplant_date: '2027-01-20',
}

export const dat = (iso = DEMO_TODAY) => daysBetween(FARM.transplant_date, iso) // days after transplanting

// ── Season plan ─────────────────────────────────────────────────────────
export const PLAN = [
  { id: 'seedbed', date: '2026-12-12', kind: 'sow', en: 'Seedbed sowing', bn: 'বীজতলায় বীজ বপন' },
  { id: 'prep', date: '2027-01-10', end: '2027-01-18', kind: 'prep', en: 'Land preparation (power tiller, 2 passes)', bn: 'জমি তৈরি (পাওয়ার টিলার, ২ চাষ)' },
  { id: 'basal', date: '2027-01-18', kind: 'fert', en: 'Basal fertilizer — TSP, MoP, gypsum, zinc', bn: 'মূল সার — টিএসপি, এমওপি, জিপসাম, দস্তা' },
  { id: 'transplant', date: '2027-01-20', kind: 'sow', en: 'Transplant 39-day seedlings', bn: '৩৯ দিনের চারা রোপণ' },
  { id: 'awd', date: '2027-01-30', end: '2027-04-01', kind: 'water', en: 'Alternate wetting & drying (AWD)', bn: 'পর্যায়ক্রমে ভেজানো ও শুকানো (AWD)' },
  { id: 'urea1', date: '2027-02-04', kind: 'fert', en: 'Urea top-dress 1 (27 kg)', bn: 'ইউরিয়া উপরি প্রয়োগ ১ (২৭ কেজি)' },
  { id: 'weed1', date: '2027-02-08', kind: 'check', en: 'Weeding 1', bn: 'আগাছা দমন ১' },
  { id: 'urea2', date: '2027-02-21', planned: '2027-02-19', kind: 'fert', en: 'Urea top-dress 2 (27 kg) — moved for rain', bn: 'ইউরিয়া উপরি প্রয়োগ ২ (২৭ কেজি) — বৃষ্টির জন্য পিছানো' },
  { id: 'weed2', date: '2027-02-25', kind: 'check', en: 'Weeding 2 + stem borer check', bn: 'আগাছা দমন ২ + মাজরা পোকা পরীক্ষা' },
  { id: 'urea3', date: '2027-03-06', kind: 'fert', en: 'Urea top-dress 3 (26 kg)', bn: 'ইউরিয়া উপরি প্রয়োগ ৩ (২৬ কেজি)' },
  { id: 'pi', date: '2027-03-08', end: '2027-03-28', kind: 'stage', en: 'Panicle initiation', bn: 'কাইচ থোড় আসা' },
  { id: 'flower', date: '2027-04-05', end: '2027-04-15', kind: 'water', en: 'Flowering — keep 3–5 cm standing water', bn: 'ফুল আসা — ৩–৫ সেমি পানি ধরে রাখুন' },
  { id: 'fill', date: '2027-04-15', end: '2027-05-08', kind: 'stage', en: 'Grain filling', bn: 'দানা পুষ্ট হওয়া' },
  { id: 'harvest', date: '2027-05-12', kind: 'harvest', en: 'Harvest when 80 % of grains are golden', bn: '৮০% দানা সোনালি হলে ফসল কাটা' },
]

export const GROWTH_STAGES = [
  { id: 'tillering', from: 0, to: 45, en: 'Tillering', bn: 'কুশি গজানো' },
  { id: 'pi', from: 46, to: 68, en: 'Panicle initiation', bn: 'কাইচ থোড়' },
  { id: 'flowering', from: 69, to: 85, en: 'Flowering', bn: 'ফুল আসা' },
  { id: 'filling', from: 86, to: 108, en: 'Grain filling', bn: 'দানা পুষ্ট' },
  { id: 'maturity', from: 109, to: 125, en: 'Maturity', bn: 'পাকা' },
]
export const stageOn = (iso) => {
  const d = dat(iso)
  return GROWTH_STAGES.find((s) => d >= s.from && d <= s.to) ?? GROWTH_STAGES[0]
}

// ── Weather (16-day forecast, demo values) ──────────────────────────────
const W = [
  [28.4, 15.6, 0, 10, 3.4],
  [24.1, 17.2, 22.0, 88, 2.1],
  [25.3, 16.8, 9.0, 64, 2.6],
  [27.6, 15.9, 0, 12, 3.3],
  [28.9, 15.2, 0, 5, 3.6],
  [29.6, 15.8, 0, 4, 3.8],
  [30.1, 16.4, 0, 6, 3.9],
  [30.4, 17.0, 0.4, 15, 3.9],
  [29.8, 17.6, 1.2, 22, 3.7],
  [30.6, 17.1, 0, 8, 4.0],
  [31.2, 17.8, 0, 6, 4.1],
  [31.0, 18.6, 4.2, 35, 3.8],
  [30.2, 18.9, 2.0, 30, 3.7],
  [31.4, 18.2, 0, 10, 4.1],
  [32.0, 18.7, 0, 8, 4.3],
  [32.3, 19.4, 0, 12, 4.3],
]
export const WEATHER = {
  location: { lat: FIELD_CENTER[0], lon: FIELD_CENTER[1] },
  daily: W.map(([tmax, tmin, rain, prob, et0], i) => ({
    date: addDays(DEMO_TODAY, i),
    temperature_2m_max: tmax,
    temperature_2m_min: tmin,
    precipitation_sum: rain,
    precipitation_probability_max: prob,
    et0_fao_evapotranspiration: et0,
  })),
  soil_moisture_now: { '0_to_1cm': 0.36, '3_to_9cm': 0.41 },
}

// ── F4 Irrigation (weekly water plan, rice → BRRI AWD) ──────────────────
export const AWD = { reflood_below_cm: 15, pond_cm: 5, kc: 1.1, percolation_mm: 2, start_level_cm: -13.5 }

/** Static demo result. Pump savings appears only once the farmer enters their
 *  own per-irrigation cost (a plain multiplication, just for the display). */
export function computeIrrigation({ pumpCost = null } = {}) {
  const base = IRRIGATION_7D
  return {
    ...base,
    est_savings_bdt: pumpCost ? base.pump_runs_saved * pumpCost : null,
    because: [
      ...base.because.slice(0, 3),
      pumpCost ? `Pump cost ৳${pumpCost} per irrigation (you told us)` : 'Pump cost not given → savings not computed',
    ],
  }
}

// ── F2 Flood outlook ────────────────────────────────────────────────────
export function computeFlood() {
  return FLOOD_OUTLOOK
}

// ── F1 Satellite NDVI (scene list is demo data) ─────────────────────────
export const NDVI = {
  field_id: FIELD.id,
  scenes: [
    { date: '2027-01-22', cloud_free_pct: 96, ndvi_mean: 0.22, zones: { NW: 0.21, NE: 0.22, SW: 0.22, SE: 0.23 }, neighbours: 0.25, item: 'S2A_MSIL2A_20270122_T46QBM' },
    { date: '2027-01-27', cloud_free_pct: 88, ndvi_mean: 0.26, zones: { NW: 0.26, NE: 0.27, SW: 0.25, SE: 0.26 }, neighbours: 0.29, item: 'S2B_MSIL2A_20270127_T46QBM' },
    { date: '2027-02-01', cloud_free_pct: 41, ndvi_mean: null, zones: null, neighbours: null, item: 'S2A_MSIL2A_20270201_T46QBM' },
    { date: '2027-02-06', cloud_free_pct: 92, ndvi_mean: 0.34, zones: { NW: 0.33, NE: 0.35, SW: 0.33, SE: 0.35 }, neighbours: 0.37, item: 'S2B_MSIL2A_20270206_T46QBM' },
    { date: '2027-02-11', cloud_free_pct: 97, ndvi_mean: 0.42, zones: { NW: 0.44, NE: 0.42, SW: 0.4, SE: 0.41 }, neighbours: 0.45, item: 'S2A_MSIL2A_20270211_T46QBM' },
    { date: '2027-02-16', cloud_free_pct: 94, ndvi_mean: 0.45, zones: { NW: 0.36, NE: 0.5, SW: 0.48, SE: 0.47 }, neighbours: 0.49, item: 'S2B_MSIL2A_20270216_T46QBM' },
  ],
  min_clear_pct: 60,
  zone_drop_threshold: 0.1,
}
export function computeNdvi() {
  return NDVI_RESULT
}

// ── F5 Soil (SoilGrids values; pH & clay are real) ──────────────────────
export const SOIL = {
  ph: 5.9, // real
  clay_pct: 23.8, // real
  sand_pct: 31.2,
  silt_pct: 45.0,
  soc_g_kg: 14.2,
  nitrogen_g_kg: 1.31,
  cec: 15.6,
  texture_class: 'Loam',
  farmer_class: 'loam',
  point_used: { lat: FIELD_CENTER[0], lon: FIELD_CENTER[1], note: 'field centroid' },
  depths: ['0-5cm', '5-15cm'],
  confidence_note: 'Estimated from a 250 m soil map — not a lab test.',
}

// ── B4 Finance ──────────────────────────────────────────────────────────
export const COST_ITEMS = [
  { key: 'seed', en: 'Seed & seedbed', bn: 'বীজ ও বীজতলা', bdt: 1800 },
  { key: 'prep', en: 'Land preparation', bn: 'জমি তৈরি', bdt: 3600 },
  { key: 'transplant', en: 'Transplanting labour', bn: 'রোপণ শ্রমিক', bdt: 4800 },
  { key: 'fert', en: 'Fertilizer (see schedule)', bn: 'সার (তালিকা দেখুন)', bdt: 4219 },
  { key: 'irrig', en: 'Irrigation (tubewell, season)', bn: 'সেচ (নলকূপ, মৌসুম)', bdt: 6000 },
  { key: 'ipm', en: 'Pest management (IPM)', bn: 'বালাই ব্যবস্থাপনা (আইপিএম)', bdt: 1200 },
  { key: 'weed', en: 'Weeding labour', bn: 'আগাছা দমন শ্রমিক', bdt: 2400 },
  { key: 'harvest', en: 'Harvest & threshing', bn: 'ফসল কাটা ও মাড়াই', bdt: 4500 },
  { key: 'misc', en: 'Other', bn: 'অন্যান্য', bdt: 800 },
]
export const PRICE = { bdt_per_kg: 31.25, bdt_per_maund: 1250, source: 'seed/market_prices.json', mock: true }
export const EXPECTED_YIELD_KG = 1600

export function computeFinancials() {
  return FINANCIALS
}

// ── F3 Climate risk (display data for the 30-season test) ───────────────
export const RISK_YEARS = Array.from({ length: 30 }, (_, i) => 1995 + i)

export const STRESS_RULES = [
  {
    id: 'cold',
    en: 'Cold spell: min. temperature below 15 °C for 5+ days during the seedling/tillering stage',
    bn: 'শৈত্যপ্রবাহ: চারা/কুশি অবস্থায় টানা ৫+ দিন সর্বনিম্ন তাপমাত্রা ১৫°সে-এর নিচে',
    years: [1996, 2003, 2008, 2013, 2018],
    source: 'kb:brri_boro_cold_injury (demo rule)',
  },
  {
    id: 'heat',
    en: 'Heat at flowering: max. temperature above 35 °C on 3+ days',
    bn: 'ফুল আসার সময় তাপ: ৩+ দিন সর্বোচ্চ তাপমাত্রা ৩৫°সে-এর বেশি',
    years: [2009, 2014, 2021, 2023],
    source: 'kb:irri_heat_sterility (demo rule)',
  },
  {
    id: 'flood',
    en: 'River discharge above p90 while the crop is ripening (flash flood)',
    bn: 'ফসল পাকার সময় নদীর প্রবাহ p90-এর বেশি (আকস্মিক বন্যা)',
    years: [2004, 2010, 2017],
    source: 'GloFAS history + kb:dae_flood (demo rule)',
  },
  {
    id: 'rain',
    en: 'Heavy rain: more than 100 mm in 3 days at harvest',
    bn: 'ভারী বৃষ্টি: ফসল কাটার সময় ৩ দিনে ১০০ মিমির বেশি',
    years: [2000, 2016],
    source: 'kb:brri_harvest_losses (demo rule)',
  },
]

export const CANDIDATE_DATES = ['2026-12-31', '2027-01-05', '2027-01-10', '2027-01-15', '2027-01-20', '2027-01-25', '2027-01-30']

/** Static demo report for a chosen sowing date (one of CANDIDATE_DATES). */
export function computeRiskReport({ date } = {}) {
  return RISK_REPORTS[date] ?? RISK_REPORTS['2027-01-20']
}

// ── B7 What-if (static demo scenarios) ──────────────────────────────────
export function simulateScenario({ rain = 0, budget = 0, price = 0 } = {}) {
  const S = WHATIF_SCENARIOS
  if (rain < 0 && !budget && !price) return S['rain:-0.3']
  if (budget < 0 && !rain && !price) return S['budget:-0.4']
  if (price < 0 && !rain && !budget) return S['price:-0.15']
  return S['base']
}

// ── B5 Fertilizer (BARC FRG-2018 doses, scaled) ─────────────────────────
export const FERTILIZER = {
  per_ha: { urea: 300, tsp: 100, mop: 120, gypsum: 70, zinc: 10 },
  area_ha: 0.267,
  lime: { needed: false, reason_en: 'pH 5.9 is above 5.5 — no lime needed', reason_bn: 'pH ৫.৯, যা ৫.৫-এর বেশি — চুন লাগবে না' },
  applications: [
    { id: 'basal', date: '2027-01-18', status: 'done', items: [['TSP', 27], ['MoP', 32], ['Gypsum', 19], ['Zinc sulphate', 2.7]], en: 'Basal, at final land preparation', bn: 'মূল সার, শেষ চাষে' },
    { id: 'urea1', date: '2027-02-04', status: 'done', items: [['Urea', 27]], en: '15 days after transplanting', bn: 'রোপণের ১৫ দিন পর' },
    { id: 'urea2', date: '2027-02-21', planned: '2027-02-19', status: 'moved', items: [['Urea', 27]], en: '30 days after transplanting', bn: 'রোপণের ৩০ দিন পর' },
    { id: 'urea3', date: '2027-03-06', status: 'upcoming', items: [['Urea', 26]], en: '45 days, before panicle initiation', bn: '৪৫ দিন, কাইচ থোড়ের আগে' },
  ],
  prices: { Urea: 27, TSP: 27, MoP: 20, Gypsum: 15, 'Zinc sulphate': 150 },
  because: ['BARC FRG-2018 Boro rice doses × 0.267 ha', 'SoilGrids pH 5.9, SOC 14.2 g/kg (you confirmed loam)', 'Heavy rain 22 mm forecast Feb 19 → urea delayed 48 h'],
}

// ── B6 Pest & disease risk ──────────────────────────────────────────────
export const PEST_RISK = [
  {
    id: 'blast',
    en: 'Rice blast',
    bn: 'ব্লাস্ট রোগ',
    level: 'high',
    window_en: 'Tillering → heading (you are at tillering)',
    window_bn: 'কুশি → শীষ বের হওয়া (এখন কুশি অবস্থা)',
    weather_en: 'Rain Feb 19–20, cool nights 15–17 °C, leaves stay wet',
    weather_bn: '১৯–২০ ফেব্রু বৃষ্টি, রাত ১৫–১৭°সে, পাতা ভেজা থাকবে',
    reports_en: '5 blast reports within 10 km in 14 days',
    reports_bn: '১৪ দিনে ১০ কিমির মধ্যে ৫টি ব্লাস্ট রিপোর্ট',
    action_en: 'Scan a leaf from the north-west corner. Do not add extra urea.',
    action_bn: 'উত্তর-পশ্চিম কোণের পাতা স্ক্যান করুন। বাড়তি ইউরিয়া দেবেন না।',
  },
  {
    id: 'stemborer',
    en: 'Yellow stem borer',
    bn: 'মাজরা পোকা',
    level: 'medium',
    window_en: 'Tillering is its window',
    window_bn: 'কুশি অবস্থায় আক্রমণের সময়',
    weather_en: 'No weather trigger',
    weather_bn: 'আবহাওয়ার কোনো সংকেত নেই',
    reports_en: 'No reports nearby',
    reports_bn: 'কাছাকাছি রিপোর্ট নেই',
    action_en: 'Check for dead hearts at weeding. Put up perching sticks for birds.',
    action_bn: 'আগাছা দমনের সময় মরা ডিগ খুঁজুন। পাখি বসার ডাল পুঁতুন।',
  },
  {
    id: 'bph',
    en: 'Brown planthopper',
    bn: 'বাদামি গাছফড়িং',
    level: 'low',
    window_en: 'Builds up from booting onward',
    window_bn: 'থোড় অবস্থা থেকে বাড়ে',
    weather_en: 'Too early in the season',
    weather_bn: 'মৌসুমের এখনো আগে',
    reports_en: 'No reports nearby',
    reports_bn: 'কাছাকাছি রিপোর্ট নেই',
    action_en: 'Nothing to do yet.',
    action_bn: 'এখন কিছু করার নেই।',
  },
]

// ── B2 Crop ranking ─────────────────────────────────────────────────────
export const CROP_OPTIONS = [
  { id: 'boro_rice', en: 'Boro rice', bn: 'বোরো ধান', variety: 'BRRI dhan29', score: 0.86, cost: 29319, profit: 20681, p_loss: 1 / 30, water: 'high', fits_budget: true, veg: 'paddy' },
  { id: 'potato', en: 'Potato', bn: 'আলু', variety: 'BARI Alu-7', score: 0.78, cost: 52000, profit: 38000, p_loss: 3 / 30, water: 'medium', fits_budget: false, veg: 'potato' },
  { id: 'mustard', en: 'Mustard', bn: 'সরিষা', variety: 'BARI Sarisha-14', score: 0.72, cost: 9500, profit: 11800, p_loss: 2 / 30, water: 'low', fits_budget: true, veg: 'seedling' },
  { id: 'wheat', en: 'Wheat', bn: 'গম', variety: 'BARI Gom-33', score: 0.61, cost: 14000, profit: 9200, p_loss: 5 / 30, water: 'low', fits_budget: true, veg: 'corn' },
]

// ── F6 Disease model + outbreak network (demo data) ─────────────────────
export const DISEASE_CLASSES = ['Rice blast', 'Brown spot', 'Bacterial leaf blight', 'Sheath blight', 'Tungro', 'Healthy']
export const DIAGNOSES = {
  confident: {
    model: 'arista-rice-leaf v0 (demo output)',
    top3: [
      { label: 'Rice blast', bn: 'ব্লাস্ট রোগ', p: 0.87 },
      { label: 'Brown spot', bn: 'বাদামি দাগ রোগ', p: 0.08 },
      { label: 'Healthy', bn: 'সুস্থ', p: 0.03 },
    ],
  },
  unsure: {
    model: 'arista-rice-leaf v0 (demo output)',
    top3: [
      { label: 'Brown spot', bn: 'বাদামি দাগ রোগ', p: 0.41 },
      { label: 'Rice blast', bn: 'ব্লাস্ট রোগ', p: 0.33 },
      { label: 'Bacterial leaf blight', bn: 'পাতা পোড়া রোগ', p: 0.15 },
    ],
  },
  threshold: 0.6,
}

export const OUTBREAK_REPORTS = [
  { id: 'r1', crop: 'rice', disease: 'Rice blast', lat: 24.73, lon: 90.38, date: '2027-02-16', seeded: true },
  { id: 'r2', crop: 'rice', disease: 'Rice blast', lat: 24.71, lon: 90.36, date: '2027-02-15', seeded: true },
  { id: 'r3', crop: 'rice', disease: 'Rice blast', lat: 24.75, lon: 90.39, date: '2027-02-13', seeded: true },
  { id: 'r4', crop: 'rice', disease: 'Rice blast', lat: 24.69, lon: 90.4, date: '2027-02-11', seeded: true },
  { id: 'r5', crop: 'rice', disease: 'Rice blast', lat: 24.74, lon: 90.33, date: '2027-02-08', seeded: true },
  { id: 'r6', crop: 'rice', disease: 'Brown spot', lat: 24.78, lon: 90.35, date: '2027-02-12', seeded: true },
  { id: 'r7', crop: 'rice', disease: 'Brown spot', lat: 24.66, lon: 90.42, date: '2027-02-09', seeded: true },
  { id: 'r8', crop: 'rice', disease: 'Rice blast', lat: 24.86, lon: 90.3, date: '2027-02-14', seeded: true },
]
export const OUTBREAK_RULE = { radius_km: 10, days: 14, min_reports: 3 }

// ── B8 Knowledge base excerpts (team-written summaries; citation lines) ──
export const KB = {
  awd: {
    doc: 'BRRI — Alternate Wetting and Drying (AWD) guide',
    section: 'When to re-irrigate',
    en: 'Install a perforated tube in the field. Irrigate again when the water inside falls about 15 cm below the soil surface. Keep 3–5 cm standing water from one week before to one week after flowering.',
    bn: 'জমিতে একটি ছিদ্রযুক্ত পাইপ বসান। পাইপের ভেতরে পানি মাটির ১৫ সেমি নিচে নামলে আবার সেচ দিন। ফুল আসার এক সপ্তাহ আগে থেকে এক সপ্তাহ পর পর্যন্ত ৩–৫ সেমি পানি রাখুন।',
  },
  urea_rain: {
    doc: 'BARC Fertilizer Recommendation Guide 2018',
    section: 'Nitrogen management',
    en: 'Do not top-dress urea just before heavy rain: the nitrogen runs off or leaches. Apply when no heavy rain is expected for the next two days.',
    bn: 'ভারী বৃষ্টির ঠিক আগে ইউরিয়া উপরি প্রয়োগ করবেন না: নাইট্রোজেন ধুয়ে যায়। পরের দুই দিন ভারী বৃষ্টির সম্ভাবনা না থাকলে প্রয়োগ করুন।',
  },
  blast: {
    doc: 'BRRI Rice Knowledge Bank / DAE IPM leaflet — Blast',
    section: 'Management',
    en: 'Avoid excess nitrogen, keep water in the field, and remove infected straw after harvest. If blast keeps spreading, ask your Sub-Assistant Agriculture Officer which fungicide to use.',
    bn: 'অতিরিক্ত নাইট্রোজেন দেবেন না, জমিতে পানি রাখুন, ফসল কাটার পর আক্রান্ত খড় সরিয়ে ফেলুন। রোগ ছড়াতে থাকলে উপসহকারী কৃষি কর্মকর্তার কাছে কোন ছত্রাকনাশক দেবেন জেনে নিন।',
  },
  flood_pi: {
    doc: 'DAE — Flood preparedness for Boro',
    section: 'Before harvest',
    en: 'When river levels rise, keep drains and bund outlets open. Near maturity, harvest as soon as 80 % of grains are ripe.',
    bn: 'নদীর পানি বাড়লে নালা ও আইলের মুখ খোলা রাখুন। ফসল পাকার কাছাকাছি হলে ৮০% দানা পাকলেই কেটে ফেলুন।',
  },
  lime: {
    doc: 'BARC Fertilizer Recommendation Guide 2018',
    section: 'Soil acidity',
    en: 'Lime is advised for strongly acidic soils (pH below 5.5).',
    bn: 'তীব্র অম্লীয় মাটিতে (pH ৫.৫-এর নিচে) চুন প্রয়োগের পরামর্শ দেওয়া হয়।',
  },
}
