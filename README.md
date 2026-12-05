# AristaTerra — frontend (landing page + clickable app demo)

Static frontend for **AristaTerra — Every Field, Foreseen**. Visual language adapted from the Figma Community template *Agriculture & Farm Landing*.

**This is a static frontend mockup. There is no backend, database, server API or AI/ML code of any kind.** Everything runs in the browser on demo data. Each screen calls a *mock* tool that returns pre-written demo values with the same name, parameters and output shape a real version would use. The numbers shown on screen are precomputed once and stored as static data (`src/app/data/computed.js`); nothing is calculated, fetched or inferred at run time.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # → dist/ (plain static files, hash routing)
```

- `http://localhost:5173/`: landing page
- `http://localhost:5173/#/app/onboarding`: farmer setup (language → chat intake → draw field → soil → plan)
- `http://localhost:5173/#/app/home`: dashboard (demo date **18 Feb 2027**, mid-Boro season)

## Feature map

| Screen | Route | Feature | Mock tools shown |
|---|---|---|---|
| Onboarding | `/app/onboarding` | intake, soil confirm, crop ranking | geocode_location, convert_units, update_farm_profile, get_soil_profile, recommend_crops, run_climate_risk |
| Home | `/app/home` | dashboard | get_field_health, get_flood_outlook, plan_irrigation, get_outbreaks, get_weather |
| Ask AristaTerra | `/app/chat` | assistant walk-through, knowledge base | per question; the irrigation answer shows the **substitution guard** (model `rain_mm=5` → real `22`) |
| Alerts | `/app/alerts` | background monitoring | "Run monitoring now" plays the daily scheduler and creates 4 alerts |
| Crop health | `/app/field` | F1 Sentinel-2 NDVI | get_field_health |
| Leaf scan & outbreaks | `/app/disease` | F6 | diagnose_leaf (confident + unsure), search_knowledge, get_outbreaks |
| Flood warning | `/app/flood` | F2 GloFAS | get_flood_outlook |
| 30-season risk | `/app/risk` | F3 ERA5 | run_climate_risk |
| Water this week | `/app/water` | F4 FAO-56 + AWD | plan_irrigation (pump cost given by the farmer) |
| Soil | `/app/soil` | F5 SoilGrids | get_soil_profile, update_farm_profile |
| Fertilizer & pests | `/app/fertilizer` | B5, B6 | build_fertilizer_schedule, assess_pest_risk |
| Season plan & crops | `/app/plan` | B2, B3 | recommend_crops, build_season_plan |
| Money & what-if | `/app/finance` | B4, B7 | compute_financials, simulate_scenario |
| Farm risk report | `/app/report` | B2B (lender / insurer / NGO, printable) | run_climate_risk, compute_financials, get_flood_outlook, get_field_health |

**Proof mode** (top bar) opens the demo trace. It lists every step, mock tool call (params, data-source citation, because, result) and substitution, and can be filtered by chat / monitoring / screens / intake. Each "ⓘ Where this came from" link jumps to the call that produced the number.

## Structure

```
src/
  main.jsx, Root.jsx    fonts/styles; hash router (#/app/... → lazy-loaded app)
  App.jsx               landing page
  lib/i18n.js           landing copy, English + Bangla
  components/           landing sections, icons, Veggies.jsx (floating crop illustrations)
  app/
    AppRoot.jsx         provider + shell + route switch
    store.jsx           demo trace log, cache, alerts, monitoring playback, useTool()
    data/computed.js    precomputed demo results (static — no run-time calculation)
    data/demo.js        all demo data + thin accessors that return the values above
    data/tools.js       mock tool registry (names + data-source citations, no live calls)
    lib/format.js       Bangla digits, dates, unit conversion, polygon area
    ui/                 Shell + TracePanel, kit (cards, badges, Because…), charts, maps
    pages/              one file per feature group
    app.css             app styles (container queries, mobile tab bar, print)
  styles/               tokens, base type system, landing layout
```

## Honesty notes

- **All app data is demo data** and is labelled as such on every screen. The only real measurements are SoilGrids pH 5.9 and clay 23.8 % for Mymensingh.
- The on-screen numbers are precomputed and stored statically; the app does no calculation, no network requests, and runs no model.
- The selling price is a seeded reference and is marked **mock**. Pump savings stay blank until the farmer types their own pump cost.
- The intake uses simple keyword matching, not AI, and never invents a number: "small budget" triggers a follow-up question.
- The leaf-scan result is a fixed demo output; its "unsure" path (below 0.6) refers the farmer to an agriculture officer instead of guessing.
- Outbreak reports are seeded (`seeded: true`).
- Voice input is simulated (no speech service is called).
- **Maps** are drawn as original SVG graphics from the demo coordinates — no map tiles and no third-party imagery. The public data sources named in Proof mode (Open-Meteo, SoilGrids, Sentinel-2 / Planetary Computer, GloFAS) are shown as citations only; none of them is contacted. The whole app works fully offline.

## Type system

| Role | Family | Size (360 → 1440 px) | Weight |
|---|---|---|---|
| Display (`.t-display`) | Manrope | 48 → 96 px, tracking −0.045em | 600 |
| Section title (`.t-h2`) | Manrope | 34 → 64 px, tracking −0.035em | 600 |
| App page title (`.ph__title`) | Manrope | 28 → 42 px | 700 |
| Card title (`.t-h3`) | Manrope | 21 → 26 px | 650 |
| Lead / body / small | Manrope | 17–21 / 16 / 15 px | 450 |
| Technical labels (`.t-mono`) | Fragment Mono | 13 px | 400 |
| Bangla script | Anek Bangla (falls through per glyph) | root +6%, no negative tracking | — |

Fonts are self-hosted through `@fontsource`, so the page works offline at the venue.

## Built with

React 18, Vite 5, Recharts, @fontsource (Manrope, Anek Bangla, Fragment Mono). Field maps are hand-written SVG; charts use Recharts.

## AI tools, APIs and libraries (disclosure)

| What | Tool | Used for |
|---|---|---|
| Frontend code and copy | Claude (Anthropic), via Claude Code | Helped write the React components, screen copy and demo data in this repository |
| Pitch video edit | Claude (Anthropic), via Claude Code | Recorded the app demo, built the motion graphics, edited and colour-graded the footage, cleaned and timed the voiceover, mixed the music and wrote the caption file |

No AI-generated images, video or voices appear in the pitch video:

- The app screens are screen recordings of this frontend running locally.
- The titles, charts and the architecture diagram are HTML/CSS graphics rendered frame by frame from code.
- The voiceover is a team member's own voice, with noise reduction applied.
- The team cards were designed by the team.

**Video pipeline libraries:** FFmpeg (encoding, noise reduction, time-stretching with Rubber Band, loudness normalisation), Puppeteer with Google Chrome (screen recording and graphics rendering), Python with NumPy, OpenCV and Pillow (compositing and grading).

**No external APIs are called.** The data sources named in the app (Sentinel-2, GloFAS, ISRIC SoilGrids, FAO-56, BRRI) describe the planned build; the demo runs on precomputed static data.

## Credits

- **UI template:** *Agriculture & Farm Landing*, Figma Community.
- **Stock footage (free licence, Pexels):** clips 13135278, 13780879, 13779953, 15034933, 11429388 and 1124710.
- **Music (royalty-free):** *Agriculture Organic Farming Music* by mfcc (Pixabay), plus separate intro and outro tracks.
- **Fonts:** Manrope, Anek Bangla and Fragment Mono (SIL Open Font License), via @fontsource.

## License

Released under the MIT License. See [LICENSE](LICENSE).
