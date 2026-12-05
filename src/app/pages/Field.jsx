import { useMemo, useRef, useState } from 'react'
import { Icon } from '../../components/ui.jsx'
import { FARM, FIELD, NDVI, OUTBREAK_RULE } from '../data/demo.js'
import { useApp, useTool } from '../store.jsx'
import { AboutData, Advice, Badge, Because, Card, DemoNote, KbQuote, PageHeader, Skeleton, SourceLink, Stat } from '../ui/kit.jsx'
import { NdviChart } from '../ui/charts.jsx'
import { FieldMap, OutbreakMap, ndviColor } from '../ui/maps.jsx'

/* ═══ F1 Satellite Field Watch ═══════════════════════════════════════ */
export function FieldHealth() {
  const { fmt } = useApp()
  const L = fmt.L
  const { data, loading, refresh } = useTool('get_field_health', { field_id: FIELD.id })
  const r = data?.result
  const [sel, setSel] = useState(null)
  const scene = r ? r.scenes.find((s) => s.date === (sel ?? r.last_clear)) : null
  const pct = (x) => `${fmt.signed(x * 100)}%`

  return (
    <div className="pg">
      <PageHeader
        icon="satellite"
        eyebrow={L('Field Watch · F1', 'মাঠ পাহারা · F1')}
        title={L('Crop health from space', 'মহাকাশ থেকে ফসলের স্বাস্থ্য')}
        sub={L('Sentinel-2 photographs your field about every 5 days. We measure how green and vigorous the crop is (NDVI), zone by zone.', 'Sentinel-2 প্রায় প্রতি ৫ দিনে আপনার জমির ছবি তোলে। আমরা জমির প্রতিটি অংশে ফসল কতটা সবুজ ও সতেজ (NDVI) তা মাপি।')}
        actions={
          <button type="button" className="btn btn--ghost" onClick={refresh}>
            <Icon name="refresh" size={16} /> {L('Check for a new image', 'নতুন ছবি খুঁজুন')}
          </button>
        }
      />
      {loading || !r ? (
        <Skeleton h={420} label={L('Searching Sentinel-2 scenes…', 'Sentinel-2 ছবি খুঁজছি…')} />
      ) : (
        <>
          <Advice tone={r.flagged_zones.length ? 'warning' : 'ok'} icon="satellite" title={L('North-west corner dropped 18% this week', 'উত্তর-পশ্চিম কোণে এ সপ্তাহে ১৮% কমেছে')} foot={<SourceLink tool="get_field_health" />}>
            {L(
              `Neighbouring fields grew ${fmt.num(r.change_vs_neighbours * 100)}% in the same days, so this is not the weather. Scan a leaf from that corner.`,
              `একই সময়ে আশপাশের জমি ${fmt.num(r.change_vs_neighbours * 100)}% বেড়েছে, তাই এটা আবহাওয়ার কারণে নয়। ওই কোণের একটি পাতা স্ক্যান করুন।`,
            )}{' '}
            <a href="#/app/disease" className="inline-link">
              {L('Scan a leaf →', 'পাতা স্ক্যান করুন →')}
            </a>
          </Advice>

          <div className="grid-2 grid-2--map">
            <Card title={L('Zones on', 'জোন —')} icon="layers" action={<span className="t-mono muted">{scene?.item}</span>} pad={false}>
              <div className="scene-strip">
                {r.scenes.map((s) => {
                  const clear = s.cloud_free_pct >= NDVI.min_clear_pct
                  return (
                    <button key={s.date} type="button" disabled={!clear} className={`scene ${scene?.date === s.date ? 'is-on' : ''} ${clear ? '' : 'is-cloudy'}`} onClick={() => setSel(s.date)} title={clear ? '' : L('No clear image', 'পরিষ্কার ছবি নেই')}>
                      <span>{fmt.date(s.date)}</span>
                      <em>{clear ? `NDVI ${fmt.num(s.ndvi_mean, 2)}` : `☁ ${fmt.num(s.cloud_free_pct)}%`}</em>
                    </button>
                  )
                })}
              </div>
              <FieldMap ring={FIELD.ring} center={FIELD.centroid} zones={scene?.zones} flagged={scene?.date === r.last_clear ? r.flagged_zones : []} showRing height={380} />
              <div className="legend">
                <span>{L('Low', 'কম')}</span>
                <i style={{ background: `linear-gradient(90deg, ${ndviColor(0.1)}, ${ndviColor(0.3)}, ${ndviColor(0.5)})` }} />
                <span>{L('High greenness', 'বেশি সবুজ')}</span>
                <span className="legend__ring">◌ {L('500 m neighbourhood ring', '৫০০ মি প্রতিবেশী বলয়')}</span>
              </div>
            </Card>

            <div className="stack">
              <div className="stats-row">
                <Stat label={L('Field average', 'জমির গড়')} value={fmt.num(r.scenes.at(-1).ndvi_mean, 2)} sub={`${pct(r.change_vs_prev)} ${L('vs last image', 'আগের ছবির তুলনায়')}`} />
                <Stat label={L('North-west zone', 'উত্তর-পশ্চিম')} value={pct(r.zone_change.NW)} tone="severe" sub={L('flagged', 'চিহ্নিত')} />
                <Stat label={L('Neighbours', 'প্রতিবেশী জমি')} value={pct(r.change_vs_neighbours)} tone="ok" sub={L('same scenes', 'একই ছবি')} />
              </div>
              <Card title={L('Greenness over the season', 'মৌসুমজুড়ে সবুজভাব')} icon="chart">
                <NdviChart scenes={r.scenes} />
                <p className="hint">{L('Gap on Feb 1: clouds covered 59% of the field, so no value was computed.', '১ ফেব্রুয়ারিতে ফাঁক: জমির ৫৯% মেঘে ঢাকা ছিল, তাই কোনো মান হিসাব করা হয়নি।')}</p>
              </Card>
              <Because items={r.because} source={`STAC items: ${r.source.stac_item_ids.slice(-2).join(', ')}`} />
            </div>
          </div>

          <AboutData>
            <ul>
              <li>{L('Each Sentinel-2 pixel is 10 m × 10 m — your 0.65 acre plot is about 26 pixels.', 'Sentinel-2-এর প্রতিটি পিক্সেল ১০ মি × ১০ মি — আপনার ০.৬৫ একর জমি প্রায় ২৬ পিক্সেল।')}</li>
              <li>{L('Cloud, cloud-shadow and cirrus pixels are removed with the SCL mask. Under 60% clear → “no clear image”, never a guess.', 'SCL মাস্ক দিয়ে মেঘ, মেঘের ছায়া ও সিরাস পিক্সেল বাদ দেওয়া হয়। ৬০%-এর কম পরিষ্কার হলে “পরিষ্কার ছবি নেই” — কখনো অনুমান নয়।')}</li>
              <li>{L('In the monsoon (Aman) clouds can hide fields for weeks; we then show the date of the last clear image.', 'বর্ষায় (আমন) মেঘ কয়েক সপ্তাহ জমি ঢেকে রাখতে পারে; তখন শেষ পরিষ্কার ছবির তারিখ দেখাই।')}</li>
            </ul>
          </AboutData>
          <DemoNote />
        </>
      )}
    </div>
  )
}

/* ═══ F6 Leaf disease scan + outbreak network ════════════════════════ */
function SampleLeaf() {
  // Illustration of a rice leaf with spindle-shaped blast lesions (demo sample photo)
  return (
    <svg viewBox="0 0 400 260" className="sample-leaf" role="img" aria-label="Sample rice leaf with diamond-shaped lesions">
      <defs>
        <linearGradient id="lf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7bbf4a" />
          <stop offset="1" stopColor="#3f8f30" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill="#d9cfb8" />
      <path d="M-10 190 C 90 120 250 70 420 40 L 420 80 C 260 100 110 160 -10 235 Z" fill="url(#lf)" />
      <path d="M-10 212 C 110 140 260 85 420 60" stroke="#2f6e25" strokeWidth="2" fill="none" opacity=".6" />
      {[
        [110, 175, 26, -24],
        [190, 132, 22, -20],
        [250, 112, 30, -16],
        [318, 84, 18, -13],
        [155, 160, 14, -22],
      ].map(([x, y, w, a], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
          <ellipse rx={w} ry={w / 3.2} fill="#7a4b22" />
          <ellipse rx={w * 0.72} ry={w / 5} fill="#cfc4ad" />
        </g>
      ))}
    </svg>
  )
}

export function Disease() {
  const { fmt, callTool } = useApp()
  const L = fmt.L
  const [img, setImg] = useState(null)
  const [mode, setMode] = useState(null)
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)
  const [kb, setKb] = useState(null)
  const [reported, setReported] = useState(false)
  const fileRef = useRef(null)
  const out = useTool('get_outbreaks', { lat: FARM.lat, lon: FARM.lon, radius_km: 10, days: 14 })

  const run = async (m, image) => {
    setImg(image)
    setMode(m)
    setRes(null)
    setKb(null)
    setReported(false)
    setBusy(true)
    const d = await callTool('diagnose_leaf', { crop: 'rice', image: image === 'sample' ? 'sample_leaf.jpg' : 'upload.jpg', mode: m }, { fresh: true })
    setRes(d.result)
    if (d.result.confident) {
      const k = await callTool('search_knowledge', { topic: 'blast', query: 'rice blast management IPM', crop: 'rice' })
      setKb(k.result.chunks[0])
    }
    setBusy(false)
  }
  const onFile = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    const url = URL.createObjectURL(f)
    run('confident', url)
  }
  const reports = useMemo(() => {
    const base = out.data?.result.reports ?? []
    return reported ? [...base, { id: 'mine', disease: 'Rice blast', lat: 24.72, lon: 90.37, date: '2027-02-18', km: 0.1 }] : base
  }, [out.data, reported])
  const top = res?.top3[0]

  return (
    <div className="pg">
      <PageHeader
        icon="camera"
        eyebrow={L('Field Watch · F6', 'মাঠ পাহারা · F6')}
        title={L('Leaf scan & outbreak alerts', 'পাতা স্ক্যান ও প্রাদুর্ভাব সতর্কতা')}
        sub={L('Photograph a sick leaf. Our own trained model names the disease — and every confirmed scan warns farmers nearby.', 'অসুস্থ পাতার ছবি তুলুন। আমাদের নিজস্ব প্রশিক্ষিত মডেল রোগ শনাক্ত করে — আর প্রতিটি নিশ্চিত স্ক্যান আশপাশের কৃষকদের সতর্ক করে।')}
      />
      <div className="grid-2">
        <Card title={L('Scan a leaf', 'পাতা স্ক্যান')} icon="camera">
          <div className="scan">
            <div className={`scan__frame ${busy ? 'is-busy' : ''}`}>
              {img === 'sample' ? <SampleLeaf /> : img ? <img src={img} alt={L('Your leaf photo', 'আপনার পাতার ছবি')} /> : (
                <button type="button" className="scan__empty" onClick={() => fileRef.current?.click()}>
                  <Icon name="upload" size={30} />
                  <b>{L('Take or upload a photo', 'ছবি তুলুন বা আপলোড করুন')}</b>
                  <span>{L('One leaf, in daylight, filling the frame', 'একটি পাতা, দিনের আলোয়, ফ্রেম ভরে')}</span>
                </button>
              )}
              {busy && <span className="scan__beam" />}
            </div>
            <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
            <div className="scan__actions">
              <button type="button" className="btn btn--dark" onClick={() => fileRef.current?.click()}>
                <Icon name="camera" size={18} /> {L('Photo', 'ছবি')}
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => run('confident', 'sample')}>
                {L('Use sample leaf', 'নমুনা পাতা')}
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => run('unsure', img ?? 'sample')}>
                {L('Try a blurry photo', 'ঝাপসা ছবি চেষ্টা করুন')}
              </button>
            </div>
          </div>

          {res && (
            <div className="diag">
              {res.confident ? (
                <Advice tone="severe" icon="alert" title={L(`This looks like ${top.label.toLowerCase()} (high confidence)`, `এটা সম্ভবত ${top.bn} (উচ্চ আস্থা)`)} foot={<SourceLink tool="diagnose_leaf" />}>
                  {L('Here is what to do — integrated pest management first.', 'কী করবেন — আগে সমন্বিত বালাই ব্যবস্থাপনা।')}
                </Advice>
              ) : (
                <Advice tone="watch" icon="info" title={L('Not sure — please show this leaf to your local agriculture officer', 'নিশ্চিত নই — পাতাটি স্থানীয় কৃষি কর্মকর্তাকে দেখান')} foot={<SourceLink tool="diagnose_leaf" />}>
                  {L(`The top guess is only ${fmt.num(top.p * 100)}% — below our ${fmt.num(res.threshold * 100)}% threshold. We never force a diagnosis. Try a sharper photo in daylight.`, `সবচেয়ে সম্ভাব্য উত্তর মাত্র ${fmt.num(top.p * 100)}% — আমাদের ${fmt.num(res.threshold * 100)}% সীমার নিচে। আমরা কখনো জোর করে রোগ নির্ণয় করি না। দিনের আলোয় পরিষ্কার ছবি তুলুন।`)}
                </Advice>
              )}
              <ul className="probs">
                {res.top3.map((c) => (
                  <li key={c.label}>
                    <span>{L(c.label, c.bn)}</span>
                    <span className="probs__bar">
                      <i style={{ width: `${c.p * 100}%` }} className={c === top && res.confident ? 'is-top' : ''} />
                    </span>
                    <b>{fmt.num(c.p * 100)}%</b>
                  </li>
                ))}
              </ul>
              <p className="t-mono muted">{res.model}</p>
              {kb && <KbQuote kb={kb} />}
              {res.confident && (
                <button type="button" className={`btn ${reported ? 'btn--ok' : 'btn--dark'} btn--block`} onClick={() => setReported(true)} disabled={reported}>
                  <Icon name={reported ? 'check' : 'pin'} size={18} />
                  {reported ? L('Reported — location rounded to ~1 km', 'জানানো হয়েছে — অবস্থান ~১ কিমি পর্যন্ত গোল করা') : L('Warn farmers nearby (anonymous)', 'আশপাশের কৃষকদের সতর্ক করুন (নাম ছাড়া)')}
                </button>
              )}
            </div>
          )}
        </Card>

        <Card title={L('Outbreaks near you', 'আপনার কাছে প্রাদুর্ভাব')} icon="radar" action={<SourceLink tool="get_outbreaks" />} pad={false}>
          {out.loading ? (
            <Skeleton h={380} />
          ) : (
            <>
              <OutbreakMap center={FIELD.centroid} ring={FIELD.ring} reports={reports} radiusKm={OUTBREAK_RULE.radius_km} />
              <div className="card__pad">
                <div className="stats-row">
                  {Object.entries(out.data.result.counts).map(([d, n]) => (
                    <Stat key={d} label={d} value={fmt.num(n + (reported && d === 'Rice blast' ? 1 : 0))} tone={n >= OUTBREAK_RULE.min_reports ? 'severe' : undefined} sub={n >= OUTBREAK_RULE.min_reports ? L('outbreak alert', 'প্রাদুর্ভাব সতর্কতা') : L('below alert level', 'সতর্কসীমার নিচে')} />
                  ))}
                </div>
                <p className="hint">
                  {L(`Rule: ${OUTBREAK_RULE.min_reports}+ reports of the same disease within ${OUTBREAK_RULE.radius_km} km in ${OUTBREAK_RULE.days} days → alert.`, `নিয়ম: ${fmt.num(OUTBREAK_RULE.days)} দিনে ${fmt.num(OUTBREAK_RULE.radius_km)} কিমির মধ্যে একই রোগের ${fmt.num(OUTBREAK_RULE.min_reports)}+ রিপোর্ট → সতর্কতা।`)}{' '}
                  <Badge tone="mock">seeded=true</Badge>
                </p>
              </div>
            </>
          )}
        </Card>
      </div>
      <AboutData>
        <ul>
          <li>{L('Model: a small CNN (MobileNetV3) fine-tuned on Bangladeshi field photos, exported to ONNX and run on our server. Accuracy, per-class F1 and the confusion matrix will be published in ml/README.md.', 'মডেল: বাংলাদেশের মাঠের ছবিতে প্রশিক্ষিত একটি ছোট CNN (MobileNetV3), ONNX-এ রপ্তানি করে আমাদের সার্ভারে চালানো। নির্ভুলতা, প্রতি শ্রেণির F1 ও কনফিউশন ম্যাট্রিক্স ml/README.md-তে প্রকাশ করা হবে।')}</li>
          <li>{L('Below 60% confidence we say “not sure” and point you to an expert.', '৬০%-এর কম আস্থা হলে আমরা “নিশ্চিত নই” বলি এবং বিশেষজ্ঞের কাছে পাঠাই।')}</li>
          <li>{L('Treatment text comes only from the knowledge base (DAE IPM / BRRI), IPM first.', 'চিকিৎসার পরামর্শ শুধু জ্ঞানভান্ডার থেকে আসে (DAE IPM / BRRI), আগে আইপিএম।')}</li>
          <li>{L('Map reports in this demo are seeded and clearly flagged.', 'এই ডেমোর মানচিত্রের রিপোর্টগুলো সাজানো এবং স্পষ্টভাবে চিহ্নিত।')}</li>
        </ul>
      </AboutData>
      <DemoNote />
    </div>
  )
}

