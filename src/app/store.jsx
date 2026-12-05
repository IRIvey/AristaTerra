import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { makeFormat } from './lib/format.js'
import { DEMO_TODAY, FARM, FIELD } from './data/demo.js'
import { TOOLS, randLatency } from './data/tools.js'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const INITIAL_ALERTS = [
  {
    id: 'a_old_2',
    kind: 'fertilizer',
    level: 'info',
    created: '2027-02-04',
    read: true,
    title_en: 'Urea dose 1 is due today',
    title_bn: 'আজ ইউরিয়ার প্রথম কিস্তি দেওয়ার দিন',
    body_en: '27 kg on the whole plot, then keep 2–3 cm water.',
    body_bn: 'পুরো জমিতে ২৭ কেজি, তারপর ২–৩ সেমি পানি রাখুন।',
    because: ['Season plan: 15 days after transplanting'],
    source: { data: 'Season plan (demo)' },
    route: '/app/fertilizer',
  },
  {
    id: 'a_old_1',
    kind: 'ndvi',
    level: 'info',
    created: '2027-02-01',
    read: true,
    title_en: 'No clear satellite image today',
    title_bn: 'আজ পরিষ্কার স্যাটেলাইট ছবি নেই',
    body_en: 'Only 41% of your field was cloud-free. We will use the next clear image.',
    body_bn: 'জমির মাত্র ৪১% মেঘমুক্ত ছিল। পরের পরিষ্কার ছবি ব্যবহার করব।',
    because: ['Sentinel-2 scene 2027-02-01: 41% clear pixels (< 60%)'],
    source: { api: 'Sentinel-2 L2A' },
    route: '/app/field',
  },
]

export function AppProvider({ lang, setLang, children }) {
  const fmt = useMemo(() => makeFormat(lang), [lang])
  const [trace, setTrace] = useState([])
  const [traceOpen, setTraceOpen] = useState(false)
  const [highlight, setHighlight] = useState(null)
  const [alerts, setAlerts] = useState(INITIAL_ALERTS)
  const [monitor, setMonitor] = useState({ running: false, lastRun: null, step: null })
  const [pumpCost, setPumpCostState] = useState(null)
  const [soil, setSoil] = useState({ status: 'pending', farmer_class: 'loam' })
  const [profile, setProfile] = useState(FARM)
  const [toast, setToast] = useState(null)

  const pumpRef = useRef(null)
  const cache = useRef(new Map())
  const inflight = useRef(new Map())
  const idRef = useRef(0)

  const setPumpCost = (v) => {
    pumpRef.current = v
    setPumpCostState(v)
    // pump cost changes irrigation savings → drop cached irrigation result
    for (const k of cache.current.keys()) if (k.startsWith('plan_irrigation')) cache.current.delete(k)
  }

  const push = useCallback((step) => {
    const id = ++idRef.current
    setTrace((t) => [...t, { id, ts: Date.now(), ...step }])
    return id
  }, [])
  const patch = useCallback((id, p) => setTrace((t) => t.map((s) => (s.id === id ? { ...s, ...p } : s))), [])

  const thought = useCallback((text_en, text_bn, session = 'chat') => push({ kind: 'thought', text_en, text_bn, session }), [push])

  const callTool = useCallback(
    async (name, params = {}, { session = 'page', fresh = false } = {}) => {
      const tool = TOOLS[name]
      const key = `${name}:${JSON.stringify(params)}`
      const source = tool.source(params)
      if (!fresh && cache.current.has(key)) {
        const out = cache.current.get(key)
        push({ kind: 'tool_call', tool: name, params, session, cached: true, duration_ms: 1, source, result: out.result, because: out.because })
        return out
      }
      if (inflight.current.has(key)) return inflight.current.get(key)
      const p = (async () => {
        const id = push({ kind: 'tool_call', tool: name, params, session, pending: true, source })
        const ms = randLatency(tool.latency)
        await sleep(ms)
        const out = tool.run(params, { pumpCost: pumpRef.current })
        patch(id, { pending: false, duration_ms: ms, result: out.result, because: out.because })
        cache.current.set(key, out)
        inflight.current.delete(key)
        return out
      })()
      inflight.current.set(key, p)
      return p
    },
    [push, patch],
  )

  const substitution = useCallback(
    (tool, field, modelValue, realValue, session = 'chat') =>
      push({ kind: 'substitution', tool, session, params: { field, model_value: modelValue, injected: realValue }, text_en: `Model passed ${field}=${modelValue}. Discarded; injected the real value ${realValue} from get_weather.` }),
    [push],
  )

  const showSource = useCallback((tool) => {
    setHighlight(tool)
    setTraceOpen(true)
  }, [])

  const addAlert = useCallback((a) => setAlerts((list) => [{ read: false, created: DEMO_TODAY, ...a }, ...list.filter((x) => x.id !== a.id)]), [])
  const markAllRead = useCallback(() => setAlerts((l) => l.map((a) => ({ ...a, read: true }))), [])
  const unread = alerts.filter((a) => !a.read).length

  /* §3.5 Background monitoring — the scheduler's daily job, run on demand */
  const runMonitoring = useCallback(async () => {
    if (monitor.running) return
    setMonitor((m) => ({ ...m, running: true, step: 'start' }))
    if (window.matchMedia('(min-width: 1280px)').matches) setTraceOpen(true) // docks beside content only on wide screens
    const S = 'monitor'
    push({ kind: 'thought', session: S, text_en: `Scheduler: daily check for field “${FIELD.name_en}” (${FIELD.id})`, text_bn: `শিডিউলার: “${FIELD.name_bn}” জমির দৈনিক পরীক্ষা` })

    setMonitor((m) => ({ ...m, step: 'satellite' }))
    const ndvi = await callTool('get_field_health', { field_id: FIELD.id, since: '2027-02-11' }, { session: S, fresh: true })
    if (ndvi.result.flagged_zones.length) {
      addAlert({
        id: 'a_ndvi',
        kind: 'ndvi',
        level: 'warning',
        title_en: 'North-west corner is weaker',
        title_bn: 'উত্তর-পশ্চিম কোণ দুর্বল হয়ে পড়ছে',
        body_en: 'Crop greenness there dropped 18% since Feb 11 while neighbouring fields rose 9%. Scan a leaf there.',
        body_bn: '১১ ফেব্রুয়ারির পর ওখানে সবুজভাব ১৮% কমেছে, অথচ আশপাশের জমিতে ৯% বেড়েছে। ওখানকার পাতা স্ক্যান করুন।',
        because: ndvi.because,
        source: { api: 'Sentinel-2 L2A', items: ndvi.result.source.stac_item_ids.slice(-2) },
        route: '/app/field',
      })
    }

    setMonitor((m) => ({ ...m, step: 'weather' }))
    const wx = await callTool('get_weather', { lat: FARM.lat, lon: FARM.lon, days: 16 }, { session: S, fresh: true })
    const heavy = wx.result.daily.find((d) => d.precipitation_sum >= 20)
    await callTool('plan_irrigation', { field_id: FIELD.id, days: 7 }, { session: S, fresh: true })
    if (heavy) {
      addAlert({
        id: 'a_rain',
        kind: 'heavy_rain',
        level: 'warning',
        title_en: 'Heavy rain tomorrow — skip irrigation, delay urea',
        title_bn: 'কাল ভারী বৃষ্টি — সেচ বাদ, ইউরিয়া পিছান',
        body_en: '22 mm forecast for Fri, Feb 19. Do not irrigate tomorrow. Move urea dose 2 to Sun, Feb 21 so it is not washed away.',
        body_bn: 'শুক্রবার, ১৯ ফেব্রুয়ারি ২২ মিমি বৃষ্টির পূর্বাভাস। কাল সেচ দেবেন না। ইউরিয়ার দ্বিতীয় কিস্তি রবিবার, ২১ ফেব্রুয়ারি দিন, যাতে ধুয়ে না যায়।',
        because: ['Open-Meteo: 22 mm on 2027-02-19 (88% chance)', 'AWD tube would reach −15 cm tomorrow — rain covers it', 'KB: no urea within 48 h of heavy rain (BARC FRG-2018)'],
        source: { api: 'Open-Meteo Forecast + FAO-56' },
        route: '/app/water',
      })
    }

    setMonitor((m) => ({ ...m, step: 'flood' }))
    const fl = await callTool('get_flood_outlook', { lat: FARM.lat, lon: FARM.lon, days: 30 }, { session: S, fresh: true })
    if (fl.result.level !== 'normal') {
      addAlert({
        id: 'a_flood',
        kind: 'flood',
        level: 'watch',
        title_en: 'River may rise above normal around Mar 13',
        title_bn: '১৩ মার্চের দিকে নদীর পানি স্বাভাবিকের ওপরে উঠতে পারে',
        body_en: 'Watch level only (above the usual March 75th percentile). Your rice will be at panicle initiation — keep drains clear.',
        body_bn: 'শুধু সতর্ক নজর (মার্চের স্বাভাবিক ৭৫তম পার্সেন্টাইলের ওপরে)। তখন ধানে কাইচ থোড় আসবে — নালা পরিষ্কার রাখুন।',
        because: fl.because,
        source: { api: 'GloFAS via Open-Meteo Flood API' },
        route: '/app/flood',
      })
    }

    setMonitor((m) => ({ ...m, step: 'outbreak' }))
    const ob = await callTool('get_outbreaks', { lat: FARM.lat, lon: FARM.lon, radius_km: 10, days: 14 }, { session: S, fresh: true })
    await callTool('assess_pest_risk', { field_id: FIELD.id, stage: 'tillering' }, { session: S, fresh: true })
    const blast = ob.result.alerts.find((a) => a.disease === 'Rice blast')
    if (blast) {
      addAlert({
        id: 'a_outbreak',
        kind: 'outbreak',
        level: 'warning',
        title_en: `${blast.n} farmers near you reported rice blast`,
        title_bn: `আপনার কাছের ${fmt.num(blast.n)} জন কৃষক ব্লাস্ট রোগের খবর দিয়েছেন`,
        body_en: 'Within 10 km in the last 14 days. Check your rice, especially the north-west corner.',
        body_bn: 'গত ১৪ দিনে ১০ কিমির মধ্যে। আপনার ধান দেখুন, বিশেষ করে উত্তর-পশ্চিম কোণ।',
        because: ob.because.concat([`${blast.n} ≥ 3 reports → alert`]),
        source: { api: 'disease_reports (seeded demo data)' },
        route: '/app/disease',
      })
    }
    push({ kind: 'thought', session: S, text_en: 'Scheduler: done — 4 alerts created', text_bn: 'শিডিউলার: শেষ — ৪টি সতর্কবার্তা তৈরি' })
    setMonitor({ running: false, lastRun: Date.now(), step: null })
    setToast({ en: '4 new alerts from today’s check', bn: 'আজকের পরীক্ষায় ৪টি নতুন সতর্কবার্তা' })
  }, [monitor.running, push, callTool, addAlert, fmt])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4200)
    return () => clearTimeout(t)
  }, [toast])

  const value = {
    lang,
    setLang,
    fmt,
    trace,
    clearTrace: () => setTrace([]),
    traceOpen,
    setTraceOpen,
    highlight,
    setHighlight,
    showSource,
    callTool,
    thought,
    push,
    patch,
    substitution,
    alerts,
    addAlert,
    unread,
    markAllRead,
    monitor,
    runMonitoring,
    pumpCost,
    setPumpCost,
    soil,
    setSoil,
    profile,
    setProfile,
    toast,
    setToast,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** Calls a tool once when the screen opens; re-uses the api_cache after that. */
export function useTool(name, params = {}, deps = []) {
  const { callTool } = useApp()
  const [state, setState] = useState({ data: null, loading: true })
  const key = JSON.stringify(params)
  useEffect(() => {
    let live = true
    setState((s) => ({ ...s, loading: true }))
    callTool(name, params).then((out) => live && setState({ data: out, loading: false }))
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, key, ...deps])
  const refresh = async () => {
    setState((s) => ({ ...s, loading: true }))
    const out = await callTool(name, params, { fresh: true })
    setState({ data: out, loading: false })
  }
  return { ...state, refresh }
}
