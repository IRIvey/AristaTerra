import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '../store.jsx'

const C = {
  ink: '#22282b',
  muted: '#8a8f93',
  grid: 'rgba(34,40,43,0.08)',
  field: '#1f6b34',
  fieldSoft: '#7cc48d',
  sky: '#2a6f97',
  amber: '#c98a1d',
  alert: '#c0392b',
  zones: { NW: '#c0392b', NE: '#1f6b34', SW: '#2a6f97', SE: '#8e6bbf' },
}
const axis = { fontSize: 12, fill: C.muted, fontFamily: 'Manrope Variable, Anek Bangla Variable, sans-serif' }

function Tip({ active, payload, label, render }) {
  if (!active || !payload?.length) return null
  return <div className="chart-tip">{render(payload, label)}</div>
}

export function NdviChart({ scenes }) {
  const { fmt } = useApp()
  const data = scenes.map((s) => ({ date: s.date, mean: s.ndvi_mean, nb: s.neighbours, ...(s.zones ?? {}), clear: s.cloud_free_pct }))
  return (
    <div className="chart" style={{ height: 260 }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -18 }}>
          <CartesianGrid stroke={C.grid} vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d) => fmt.date(d)} tick={axis} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 0.6]} tick={axis} axisLine={false} tickLine={false} tickFormatter={(v) => fmt.num(v, 1)} />
          <Tooltip
            content={
              <Tip
                render={(p, l) => (
                  <>
                    <b>{fmt.date(l)}</b>
                    {p[0].payload.mean == null ? <span>{fmt.L('No clear image', 'পরিষ্কার ছবি নেই')} ({fmt.num(p[0].payload.clear)}%)</span> : p.map((x) => <span key={x.dataKey} style={{ color: x.color }}>{x.name}: {fmt.num(x.value, 2)}</span>)}
                  </>
                )}
              />
            }
          />
          <Line type="monotone" dataKey="nb" name={fmt.L('Neighbours', 'প্রতিবেশী জমি')} stroke={C.muted} strokeDasharray="5 4" strokeWidth={2} dot={false} connectNulls />
          {['NE', 'SW', 'SE'].map((z) => (
            <Line key={z} type="monotone" dataKey={z} name={z} stroke={C.zones[z]} strokeOpacity={0.45} strokeWidth={1.5} dot={false} connectNulls />
          ))}
          <Line type="monotone" dataKey="NW" name="NW" stroke={C.alert} strokeWidth={2.5} dot={{ r: 3 }} connectNulls />
          <Line type="monotone" dataKey="mean" name={fmt.L('Field mean', 'জমির গড়')} stroke={C.field} strokeWidth={3} dot={{ r: 4, fill: C.field }} connectNulls />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function FloodChart({ forecast, percentiles }) {
  const { fmt } = useApp()
  const max = Math.max(percentiles.p98 * 1.05, ...forecast.map((f) => f.discharge))
  return (
    <div className="chart" style={{ height: 280 }}>
      <ResponsiveContainer>
        <ComposedChart data={forecast} margin={{ top: 10, right: 12, bottom: 0, left: -10 }}>
          <CartesianGrid stroke={C.grid} vertical={false} />
          <ReferenceArea y1={0} y2={percentiles.p75} fill="#1f6b34" fillOpacity={0.06} />
          <ReferenceArea y1={percentiles.p75} y2={percentiles.p90} fill="#c98a1d" fillOpacity={0.08} />
          <ReferenceArea y1={percentiles.p90} y2={percentiles.p98} fill="#e07b39" fillOpacity={0.09} />
          <ReferenceArea y1={percentiles.p98} y2={max} fill="#c0392b" fillOpacity={0.08} />
          <XAxis dataKey="date" tickFormatter={(d) => fmt.date(d)} tick={axis} axisLine={false} tickLine={false} interval={4} />
          <YAxis domain={[0, Math.ceil(max / 20) * 20]} tick={axis} axisLine={false} tickLine={false} tickFormatter={(v) => fmt.num(v)} />
          <ReferenceLine y={percentiles.p75} stroke={C.amber} strokeDasharray="4 4" label={{ value: `p75 · ${fmt.L('watch', 'নজর')}`, position: 'insideTopRight', fontSize: 11, fill: C.amber }} />
          <ReferenceLine y={percentiles.p90} stroke="#e07b39" strokeDasharray="4 4" label={{ value: `p90 · ${fmt.L('warning', 'সতর্কতা')}`, position: 'insideTopRight', fontSize: 11, fill: '#e07b39' }} />
          <ReferenceLine y={percentiles.p98} stroke={C.alert} strokeDasharray="4 4" label={{ value: `p98 · ${fmt.L('severe', 'গুরুতর')}`, position: 'insideTopRight', fontSize: 11, fill: C.alert }} />
          <Tooltip content={<Tip render={(p, l) => (<><b>{fmt.date(l)}</b><span>{fmt.num(p[0].value, 1)} m³/s</span></>)} />} />
          <Area type="monotone" dataKey="discharge" stroke={C.sky} strokeWidth={3} fill={C.sky} fillOpacity={0.12} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

export function RiskHistogram({ years }) {
  const { fmt } = useApp()
  return (
    <div className="chart" style={{ height: 240 }}>
      <ResponsiveContainer>
        <BarChart data={years} margin={{ top: 10, right: 8, bottom: 0, left: 6 }}>
          <CartesianGrid stroke={C.grid} vertical={false} />
          <XAxis dataKey="year" tick={axis} axisLine={false} tickLine={false} interval={4} tickFormatter={(y) => fmt.D(y)} />
          <YAxis tick={axis} axisLine={false} tickLine={false} tickFormatter={(v) => `${fmt.num(v / 1000)}k`} />
          <ReferenceLine y={0} stroke={C.ink} />
          <Tooltip
            cursor={{ fill: 'rgba(34,40,43,0.05)' }}
            content={<Tip render={(p) => (<><b>{fmt.D(p[0].payload.year)}</b><span>{fmt.money(p[0].value)}</span>{p[0].payload.events.length > 0 && <span>{p[0].payload.events.join(', ')}</span>}</>)} />}
          />
          <Bar dataKey="profit" radius={[4, 4, 0, 0]}>
            {years.map((y) => (
              <Cell key={y.year} fill={y.profit < 0 ? C.alert : y.events.length ? C.amber : C.fieldSoft} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function DateChart({ options, recommended, current }) {
  const { fmt } = useApp()
  return (
    <div className="chart" style={{ height: 220 }}>
      <ResponsiveContainer>
        <BarChart data={options} margin={{ top: 18, right: 8, bottom: 0, left: -18 }}>
          <CartesianGrid stroke={C.grid} vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d) => fmt.date(d)} tick={axis} axisLine={false} tickLine={false} />
          <YAxis tick={axis} axisLine={false} tickLine={false} tickFormatter={(v) => `${fmt.num(v * 100)}%`} />
          <Tooltip cursor={{ fill: 'rgba(34,40,43,0.05)' }} content={<Tip render={(p, l) => (<><b>{fmt.date(l)}</b><span>{fmt.L('Loss in', 'লোকসান')} {fmt.num(p[0].payload.losses)}/{fmt.num(30)} {fmt.L('seasons', 'মৌসুমে')}</span><span>{fmt.L('Median profit', 'মধ্যমা লাভ')} {fmt.money(p[0].payload.median_profit)}</span></>)} />} />
          <Bar dataKey="p_loss" radius={[6, 6, 0, 0]} label={{ position: 'top', fontSize: 11, fill: C.muted, formatter: (v) => `${fmt.num(Math.round(v * 30))}` }}>
            {options.map((o) => (
              <Cell key={o.date} fill={o.date === recommended ? C.field : o.date === current ? C.ink : '#c9cdd0'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function WaterLevelChart({ days }) {
  const { fmt } = useApp()
  const data = days.map((d) => ({ date: d.date, level: d.level_end_cm, rain: d.rain }))
  return (
    <div className="chart" style={{ height: 220 }}>
      <ResponsiveContainer>
        <ComposedChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -18 }}>
          <CartesianGrid stroke={C.grid} vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d) => fmt.weekday(d)} tick={axis} axisLine={false} tickLine={false} />
          <YAxis yAxisId="l" domain={[-20, 8]} tick={axis} axisLine={false} tickLine={false} tickFormatter={(v) => fmt.num(v)} />
          <YAxis yAxisId="r" orientation="right" hide domain={[0, 60]} />
          <ReferenceLine yAxisId="l" y={-15} stroke={C.alert} strokeDasharray="4 4" label={{ value: fmt.L('re-flood at −15 cm', '−১৫ সেমিতে সেচ'), position: 'insideBottomLeft', fontSize: 11, fill: C.alert }} />
          <ReferenceLine yAxisId="l" y={0} stroke={C.ink} strokeOpacity={0.4} />
          <Tooltip content={<Tip render={(p, l) => (<><b>{fmt.date(l)}</b><span>{fmt.L('Water in tube', 'পাইপে পানি')}: {fmt.num(p.find((x) => x.dataKey === 'level')?.value, 1)} cm</span><span>{fmt.L('Rain', 'বৃষ্টি')}: {fmt.num(p.find((x) => x.dataKey === 'rain')?.value, 1)} mm</span></>)} />} />
          <Bar yAxisId="r" dataKey="rain" fill={C.sky} fillOpacity={0.35} radius={[4, 4, 0, 0]} />
          <Line yAxisId="l" type="monotone" dataKey="level" stroke={C.field} strokeWidth={3} dot={{ r: 4, fill: C.field }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

export function Sparkline({ values, color = C.field, h = 40 }) {
  const data = values.map((v, i) => ({ i, v }))
  return (
    <div style={{ height: h }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 4, right: 2, bottom: 4, left: 2 }}>
          <Line type="monotone" dataKey="v" stroke={color} strokeWidth={2.2} dot={false} connectNulls isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
