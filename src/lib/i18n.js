// All landing-page copy, English + Bangla.
// Rule from the build spec: no statistic appears here unless it is citable
// (Aethermind 2026 rulebook) or describes our own method.

const en = {
  langName: 'English',
  switchTo: 'বাংলা',
  switchLabel: 'Switch to Bangla',
  nav: {
    home: 'Home',
    features: 'Features',
    how: 'How it works',
    partners: 'Partners',
    signIn: 'Sign In',
    cta: 'Try the demo',
    menu: 'Menu',
    close: 'Close menu',
  },
  hero: {
    eyebrow: "AI climate copilot for Bangladesh's smallholder farmers",
    title: ['Every Field,', 'Foreseen.'],
    lead: 'AristaTerra watches the sky, the river, the soil and your crop from space — then tells you what to do, in Bangla, and why.',
    cta: 'Get Started',
    secondary: 'See how it works',
    imageAlt: 'A sprayer working across rows of green crops',
  },
  stats: {
    items: [
      { value: '≈ ½', label: "of Bangladesh's people work in farming" },
      { value: '≈ 80%', label: 'of farmers are small farmers' },
      { value: '30', label: 'past seasons tested before you sow' },
      { value: '10 m', label: 'satellite view of your field, every ~5 days' },
    ],
    note: 'First two figures: Aethermind 2026 rulebook. Last two describe our method (ERA5 archive, Sentinel-2 L2A).',
  },
  problem: {
    label: 'The problem',
    title: "A family's savings ride on one field.",
    body: [
      'A smallholder decides alone — when to sow, water, spray, harvest — from memory. One flood, one outbreak or one dry spell, and the season is lost.',
      'The data that could prevent it already exists, free: weather and river forecasts, satellite images, soil maps, extension guides. It just never reaches the farmer — in their language, at the moment of decision.',
    ],
    boardTitle: 'Four decisions. Made alone.',
    decisions: [
      { k: 'Sow', risk: 'A dry spell after sowing' },
      { k: 'Water', risk: 'Pump runs the rain would have covered' },
      { k: 'Spray', risk: 'An outbreak spotted too late' },
      { k: 'Harvest', risk: 'A flood just before harvest' },
    ],
  },
  pillars: {
    label: 'What it does',
    title: 'Three shields for one field.',
    intro: "Six features, grouped the way a farmer thinks: what's happening to my crop, what's coming from the sky and the river, and how much to spend.",
    cards: [
      {
        tag: 'Field Watch',
        title: 'See trouble before it spreads.',
        items: [
          'Crop greenness (NDVI) from Sentinel-2, zone by zone',
          'Photo a sick leaf — our own trained model names the disease',
          'Outbreak alerts when nearby farmers report the same disease',
        ],
        alt: 'Long rows of young crops at sunset',
      },
      {
        tag: 'Climate Shield',
        title: 'Know the odds before you sow.',
        items: [
          "River-flow forecast compared with this river's own normal",
          'Your plan replayed over 30 past seasons of real weather',
          'The safest sowing date — with the chance of a loss',
        ],
        alt: 'Green terraced fields under heavy monsoon clouds',
      },
      {
        tag: 'Smart Inputs',
        title: 'Spend less on water and fertilizer.',
        items: [
          'FAO-56 water balance — skip irrigation when rain will do it',
          "Rice follows BRRI's Alternate Wetting and Drying method",
          'Soil pH and texture from soil maps, confirmed by you',
        ],
        alt: 'A vegetable field lined with trees on a clear day',
      },
    ],
  },
  how: {
    label: 'How it works',
    title: 'Talk to it like a neighbour. It answers with data.',
    steps: [
      { n: '01', title: 'Tell it about your field', body: "Speak in Bangla. It asks only for what's missing — location, size, water source, budget." },
      { n: '02', title: 'Draw your plot once', body: 'Outline the field on a map. Soil is pre-filled from SoilGrids — you just confirm it.' },
      { n: '03', title: 'It keeps watch every day', body: 'Satellite, river, weather and irrigation checks run daily — without you having to ask.' },
      { n: '04', title: 'It tells you what, and why', body: 'Short, spoken advice. Every number links back to the data call it came from.' },
    ],
  },
  preview: {
    label: 'Inside the app',
    title: 'Four cards. One glance. Proof on tap.',
    body: 'The home screen answers the four questions a farmer asks every morning. Open Proof mode to see every tool the agent called, what it sent and what came back.',
    points: ['Bangla first, with voice input', 'Works on a 360 px phone', 'Alerts arrive without being asked'],
    phone: {
      title: 'My field',
      sub: 'Mymensingh · Boro rice',
      cards: [
        { key: 'health', title: 'Crop health', text: 'North side looks weaker — scan a leaf there' },
        { key: 'flood', title: 'Flood', text: 'River flow within its normal range' },
        { key: 'water', title: 'Water today', text: 'Skip irrigation — rain is forecast' },
        { key: 'disease', title: 'Disease nearby', text: 'Blast reported near you — check your rice' },
      ],
      input: 'Speak or type…',
    },
    trace: {
      title: 'Agent trace',
      badge: 'Proof mode',
      note: 'Illustrative preview. In the live app, every value on screen comes from calls like these.',
    },
  },
  sources: {
    label: 'Proof, not promises',
    title: 'Every number traces back to a real source.',
    lead: 'AristaTerra is an agent with real data tools and models of its own — not a chatbot that guesses. If the language model tries to invent a forecast, the orchestrator throws it out, injects the real one, and logs the swap.',
    head: ['Fact', 'Source', 'Can the AI make it up?'],
    no: 'Never',
    rows: [
      { fact: 'Weather, rain, ET₀, soil moisture', src: 'Open-Meteo forecast' },
      { fact: 'River discharge', src: 'GloFAS via Open-Meteo' },
      { fact: 'Crop health (NDVI)', src: 'Sentinel-2 L2A · Planetary Computer' },
      { fact: 'Soil pH & texture', src: 'ISRIC SoilGrids' },
      { fact: '30-year climate & risk', src: 'ERA5 archive + our risk model' },
      { fact: 'Leaf disease', src: 'Our trained CNN (ONNX)' },
      { fact: 'All money — cost, profit, savings', src: 'Finance engine, pure arithmetic' },
      { fact: 'Agronomic facts & doses', src: 'BRRI · BARI · BARC FRG-2018 · DAE · FAO-56', ai: 'Only by quoting' },
      { fact: 'Wording, explanation, Bangla', src: 'Language model', ai: 'Yes — only this', yes: true },
    ],
  },
  partners: {
    label: "Who it's for",
    title: 'Free for farmers. Valuable to everyone who backs them.',
    cards: [
      { who: 'Farmers', what: 'Free forever', body: 'Bangla voice advice, alerts and disease scans.' },
      { who: 'Microfinance lenders', what: 'Farm risk reports', body: 'Lend with evidence, not paperwork: loss odds, field-health history, plan quality.' },
      { who: 'Crop insurers', what: 'Field-level risk scores', body: 'Flood and weather risk per field, for pricing and claims checks.' },
      { who: 'NGOs & agri agencies', what: 'Regional dashboards', body: 'Crop health, outbreak maps and alert volumes across a region.' },
    ],
    note: 'Growth path: NGO and MFI field officers already visit farmers — one officer can map many fields. Pricing is an assumption we are still validating.',
  },
  impact: {
    label: 'Impact',
    title: 'Built for SDG 2 — Zero Hunger.',
    items: [
      { n: '2.3', title: 'Smallholder income', body: 'Fewer lost seasons and lower input costs.' },
      { n: '2.4', title: 'Climate-resilient farming', body: 'Early warnings, less wasted water and chemicals.' },
    ],
    measure: 'What we will measure, per farm, per season',
    metrics: ['Irrigations saved', 'Fertilizer saved vs. a fixed schedule', 'Alerts sent and acted on', 'Predicted vs. actual outcome'],
  },
  team: {
    label: 'The team',
    title: 'Team Iota Orionis',
    sub: 'Aethermind 2026 · BRAC University Computer Club · Agriculture track',
    members: [
      { name: 'Sanjida Akter Soma', uni: 'University of Dhaka' },
      { name: 'Noshin Tasfia Muna', uni: 'University of Dhaka' },
      { name: 'Israt Risha Ivey', uni: 'Islamic University of Technology' },
    ],
  },
  cta: {
    title: 'Know before the season decides for you.',
    body: 'Free for every farmer. In Bangla. On the phone already in your pocket.',
    button: 'Get Started',
  },
  footer: {
    tagline: 'Every Field, Foreseen.',
    cols: [
      { title: 'Product', links: [['Field Watch', '#features'], ['Climate Shield', '#features'], ['Smart Inputs', '#features']] },
      { title: 'Project', links: [['How it works', '#how'], ['Partners', '#partners'], ['Team', '#team']] },
      { title: 'Open data', links: [['Open-Meteo', 'https://open-meteo.com'], ['Sentinel-2', 'https://planetarycomputer.microsoft.com'], ['SoilGrids', 'https://soilgrids.org']] },
    ],
    legal: '© 2026 Team Iota Orionis · MIT Licence',
    credit: "Field photography from the Figma Community template 'Agriculture & Farm Landing'.",
  },
}

const bn = {
  langName: 'বাংলা',
  switchTo: 'English',
  switchLabel: 'ইংরেজিতে দেখুন',
  nav: {
    home: 'হোম',
    features: 'ফিচার',
    how: 'যেভাবে কাজ করে',
    partners: 'পার্টনার',
    signIn: 'সাইন ইন',
    cta: 'ডেমো দেখুন',
    menu: 'মেনু',
    close: 'মেনু বন্ধ করুন',
  },
  hero: {
    eyebrow: 'বাংলাদেশের ক্ষুদ্র কৃষকের জন্য এআই জলবায়ু সহকারী',
    title: ['প্রতিটি মাঠের', 'আগাম খবর।'],
    lead: 'আরিস্টাটেরা আকাশ, নদী, মাটি আর মহাকাশ থেকে আপনার ফসলের ওপর নজর রাখে — তারপর বাংলায় বলে দেয় কী করবেন, আর কেন।',
    cta: 'শুরু করুন',
    secondary: 'কীভাবে কাজ করে',
    imageAlt: 'সবুজ ফসলের সারির মাঝে কাজ করছে একটি স্প্রেয়ার',
  },
  stats: {
    items: [
      { value: '≈ ½', label: 'বাংলাদেশের মানুষ কৃষিকাজে যুক্ত' },
      { value: '≈ ৮০%', label: 'কৃষকই ক্ষুদ্র কৃষক' },
      { value: '৩০', label: 'মৌসুমের আবহাওয়ায় যাচাই, তারপর বপন' },
      { value: '১০ মি', label: 'রেজোলিউশনে জমির স্যাটেলাইট ছবি, প্রায় প্রতি ৫ দিনে' },
    ],
    note: 'প্রথম দুটি তথ্য: Aethermind 2026 রুলবুক। শেষ দুটি আমাদের পদ্ধতি (ERA5 আর্কাইভ, Sentinel-2 L2A)।',
  },
  problem: {
    label: 'সমস্যা',
    title: 'একটি পরিবারের সব সঞ্চয় একটি মাত্র জমির ওপর।',
    body: [
      'একজন ক্ষুদ্র কৃষক একাই সিদ্ধান্ত নেন — কখন বুনবেন, সেচ দেবেন, স্প্রে করবেন, ফসল তুলবেন — শুধু অভিজ্ঞতা থেকে। একটা বন্যা, একটা রোগের প্রাদুর্ভাব বা একটা খরা — পুরো মৌসুম শেষ।',
      'যে তথ্য এটা ঠেকাতে পারত, তা বিনামূল্যেই আছে — আবহাওয়া ও নদীর পূর্বাভাস, স্যাটেলাইট ছবি, মাটির মানচিত্র, কৃষি সম্প্রসারণ নির্দেশিকা। কিন্তু তা কৃষকের কাছে পৌঁছায় না — তাঁর ভাষায়, সিদ্ধান্তের মুহূর্তে।',
    ],
    boardTitle: 'চারটি সিদ্ধান্ত। একা।',
    decisions: [
      { k: 'বপন', risk: 'বোনার পরেই খরা' },
      { k: 'সেচ', risk: 'বৃষ্টিই যে পানি দিত, তার জন্য পাম্প খরচ' },
      { k: 'স্প্রে', risk: 'রোগ ধরা পড়ে অনেক দেরিতে' },
      { k: 'ফসল তোলা', risk: 'কাটার ঠিক আগে বন্যা' },
    ],
  },
  pillars: {
    label: 'যা করে',
    title: 'এক জমির জন্য তিনটি ঢাল।',
    intro: 'ছয়টি ফিচার, কৃষকের ভাবনার মতো করে সাজানো: আমার ফসলের কী হচ্ছে, আকাশ আর নদী থেকে কী আসছে, আর কতটা খরচ করব।',
    cards: [
      {
        tag: 'মাঠ পাহারা',
        title: 'ছড়ানোর আগেই সমস্যা দেখুন।',
        items: [
          'Sentinel-2 স্যাটেলাইট থেকে ফসলের সবুজভাব (NDVI), জমির প্রতিটি অংশে',
          'অসুস্থ পাতার ছবি তুলুন — আমাদের নিজস্ব মডেল রোগ শনাক্ত করে',
          'আশপাশের কৃষকরা একই রোগের খবর দিলে প্রাদুর্ভাব সতর্কতা',
        ],
        alt: 'সূর্যাস্তে কচি ফসলের লম্বা সারি',
      },
      {
        tag: 'জলবায়ু ঢাল',
        title: 'বোনার আগেই ঝুঁকি জানুন।',
        items: [
          'নদীর প্রবাহের পূর্বাভাস, সেই নদীর স্বাভাবিক মাত্রার সঙ্গে তুলনা করে',
          'গত ৩০ মৌসুমের আসল আবহাওয়ায় আপনার পরিকল্পনা যাচাই',
          'সবচেয়ে নিরাপদ বপনের তারিখ — লোকসানের সম্ভাবনাসহ',
        ],
        alt: 'বর্ষার ঘন মেঘের নিচে সবুজ ধাপের খেত',
      },
      {
        tag: 'স্মার্ট উপকরণ',
        title: 'পানি আর সারে কম খরচ।',
        items: [
          'FAO-56 পানির হিসাব — বৃষ্টি হলে সেচ বাদ',
          'ধানের জন্য ব্রি-র পর্যায়ক্রমে ভেজানো ও শুকানো (AWD) পদ্ধতি',
          'মাটির মানচিত্র থেকে pH ও বুনট — আপনি নিশ্চিত করবেন',
        ],
        alt: 'রোদেলা দিনে গাছঘেরা সবজির খেত',
      },
    ],
  },
  how: {
    label: 'যেভাবে কাজ করে',
    title: 'প্রতিবেশীর মতো কথা বলুন। উত্তর পাবেন তথ্য দিয়ে।',
    steps: [
      { n: '০১', title: 'জমির কথা বলুন', body: 'বাংলায় বলুন। যা জানা নেই শুধু সেটুকুই জিজ্ঞেস করে — অবস্থান, জমির মাপ, পানির উৎস, বাজেট।' },
      { n: '০২', title: 'একবার জমি আঁকুন', body: 'মানচিত্রে জমির সীমানা আঁকুন। মাটির তথ্য SoilGrids থেকে আগেই পূরণ হয় — আপনি শুধু নিশ্চিত করুন।' },
      { n: '০৩', title: 'প্রতিদিন নজরদারি', body: 'স্যাটেলাইট, নদী, আবহাওয়া আর সেচের হিসাব প্রতিদিন চলে — আপনাকে জিজ্ঞেস করতে হয় না।' },
      { n: '০৪', title: 'কী করবেন, কেন করবেন', body: 'ছোট, মুখে বলা পরামর্শ। প্রতিটি সংখ্যা যে তথ্য থেকে এসেছে, তার সঙ্গে যুক্ত।' },
    ],
  },
  preview: {
    label: 'অ্যাপের ভেতরে',
    title: 'চারটি কার্ড। এক নজরে। প্রমাণ এক ট্যাপে।',
    body: 'হোম স্ক্রিন প্রতিদিন সকালের চারটি প্রশ্নের উত্তর দেয়। প্রুফ মোড খুললে দেখবেন এজেন্ট কোন টুল ডেকেছে, কী পাঠিয়েছে আর কী ফিরে এসেছে।',
    points: ['বাংলা আগে, কণ্ঠে কথা বলার সুবিধা', '৩৬০ পিক্সেলের ফোনেও চলে', 'না চাইতেই সতর্কবার্তা আসে'],
    phone: {
      title: 'আমার জমি',
      sub: 'ময়মনসিংহ · বোরো ধান',
      cards: [
        { key: 'health', title: 'ফসলের স্বাস্থ্য', text: 'উত্তর অংশ দুর্বল — ওখানকার পাতা স্ক্যান করুন' },
        { key: 'flood', title: 'বন্যা', text: 'নদীর প্রবাহ স্বাভাবিক সীমায়' },
        { key: 'water', title: 'আজকের পানি', text: 'আজ সেচ নয় — বৃষ্টির পূর্বাভাস আছে' },
        { key: 'disease', title: 'কাছাকাছি রোগ', text: 'কাছে ব্লাস্ট রোগের খবর — ধান দেখে নিন' },
      ],
      input: 'বলুন বা লিখুন…',
    },
    trace: {
      title: 'এজেন্ট ট্রেস',
      badge: 'প্রুফ মোড',
      note: 'নমুনা প্রিভিউ। আসল অ্যাপে স্ক্রিনের প্রতিটি মান এমন কল থেকেই আসে।',
    },
  },
  sources: {
    label: 'প্রতিশ্রুতি নয়, প্রমাণ',
    title: 'প্রতিটি সংখ্যার পেছনে একটি আসল উৎস।',
    lead: 'আরিস্টাটেরা একটি এজেন্ট — আসল ডেটা টুল আর নিজস্ব মডেল নিয়ে; অনুমাননির্ভর চ্যাটবট নয়। ভাষা মডেল কোনো পূর্বাভাস বানিয়ে বললে অর্কেস্ট্রেটর তা বাদ দিয়ে আসল তথ্য বসায়, আর সেই বদল লগে রাখে।',
    head: ['তথ্য', 'উৎস', 'এআই কি বানাতে পারে?'],
    no: 'কখনো না',
    rows: [
      { fact: 'আবহাওয়া, বৃষ্টি, ET₀, মাটির আর্দ্রতা', src: 'Open-Meteo পূর্বাভাস' },
      { fact: 'নদীর প্রবাহ', src: 'GloFAS · Open-Meteo' },
      { fact: 'ফসলের স্বাস্থ্য (NDVI)', src: 'Sentinel-2 L2A · Planetary Computer' },
      { fact: 'মাটির pH ও বুনট', src: 'ISRIC SoilGrids' },
      { fact: '৩০ বছরের জলবায়ু ও ঝুঁকি', src: 'ERA5 আর্কাইভ + আমাদের ঝুঁকি মডেল' },
      { fact: 'পাতার রোগ', src: 'আমাদের প্রশিক্ষিত CNN মডেল (ONNX)' },
      { fact: 'সব টাকার হিসাব — খরচ, লাভ, সাশ্রয়', src: 'ফিন্যান্স ইঞ্জিন — শুধু গাণিতিক হিসাব' },
      { fact: 'কৃষি তথ্য ও মাত্রা', src: 'BRRI · BARI · BARC FRG-2018 · DAE · FAO-56', ai: 'শুধু উদ্ধৃতি দিয়ে' },
      { fact: 'ভাষা, ব্যাখ্যা, বাংলা অনুবাদ', src: 'ভাষা মডেল', ai: 'হ্যাঁ — শুধু এটুকু', yes: true },
    ],
  },
  partners: {
    label: 'কাদের জন্য',
    title: 'কৃষকের জন্য বিনামূল্যে। যারা কৃষকের পাশে থাকে, তাদের জন্য মূল্যবান।',
    cards: [
      { who: 'কৃষক', what: 'চিরকাল বিনামূল্যে', body: 'বাংলায় কণ্ঠ-পরামর্শ, সতর্কবার্তা আর রোগ স্ক্যান।' },
      { who: 'ক্ষুদ্রঋণ প্রতিষ্ঠান', what: 'খামার ঝুঁকি রিপোর্ট', body: 'কাগজ নয়, প্রমাণ দেখে ঋণ: লোকসানের সম্ভাবনা, জমির স্বাস্থ্যের ইতিহাস, পরিকল্পনার মান।' },
      { who: 'শস্য বিমাকারী', what: 'জমিভিত্তিক ঝুঁকি স্কোর', body: 'প্রতিটি জমির বন্যা ও আবহাওয়া ঝুঁকি — প্রিমিয়াম নির্ধারণ ও দাবি যাচাইয়ে।' },
      { who: 'এনজিও ও কৃষি সংস্থা', what: 'আঞ্চলিক ড্যাশবোর্ড', body: 'পুরো অঞ্চলের ফসলের স্বাস্থ্য, রোগের মানচিত্র আর সতর্কবার্তার হিসাব।' },
    ],
    note: 'প্রসারের পথ: এনজিও ও ক্ষুদ্রঋণ প্রতিষ্ঠানের মাঠকর্মীরা এমনিতেই কৃষকের কাছে যান — একজন কর্মী অনেক জমি ম্যাপ করতে পারেন। মূল্য নির্ধারণ এখনো যাচাইয়ের পর্যায়ে।',
  },
  impact: {
    label: 'প্রভাব',
    title: 'SDG ২ — ক্ষুধামুক্তির জন্য তৈরি।',
    items: [
      { n: '২.৩', title: 'ক্ষুদ্র কৃষকের আয়', body: 'কম মৌসুম নষ্ট, কম উপকরণ খরচ।' },
      { n: '২.৪', title: 'জলবায়ু-সহনশীল কৃষি', body: 'আগাম সতর্কতা, পানি ও রাসায়নিকের কম অপচয়।' },
    ],
    measure: 'প্রতিটি খামারে, প্রতি মৌসুমে যা মাপব',
    metrics: ['কত সেচ বাঁচল', 'নির্দিষ্ট সূচির তুলনায় কত সার বাঁচল', 'কত সতর্কবার্তা গেল, কতগুলোতে সাড়া মিলল', 'পূর্বাভাস বনাম আসল ফলাফল'],
  },
  team: {
    label: 'আমাদের দল',
    title: 'Team Iota Orionis',
    sub: 'Aethermind 2026 · ব্র্যাক ইউনিভার্সিটি কম্পিউটার ক্লাব · কৃষি ট্র্যাক',
    members: [
      { name: 'Sanjida Akter Soma', uni: 'ঢাকা বিশ্ববিদ্যালয়' },
      { name: 'Noshin Tasfia Muna', uni: 'ঢাকা বিশ্ববিদ্যালয়' },
      { name: 'Israt Risha Ivey', uni: 'ইসলামিক ইউনিভার্সিটি অব টেকনোলজি' },
    ],
  },
  cta: {
    title: 'মৌসুম সিদ্ধান্ত নেওয়ার আগেই জেনে নিন।',
    body: 'প্রতিটি কৃষকের জন্য বিনামূল্যে। বাংলায়। আপনার হাতের ফোনেই।',
    button: 'শুরু করুন',
  },
  footer: {
    tagline: 'প্রতিটি মাঠের আগাম খবর।',
    cols: [
      { title: 'প্রোডাক্ট', links: [['মাঠ পাহারা', '#features'], ['জলবায়ু ঢাল', '#features'], ['স্মার্ট উপকরণ', '#features']] },
      { title: 'প্রকল্প', links: [['যেভাবে কাজ করে', '#how'], ['পার্টনার', '#partners'], ['আমাদের দল', '#team']] },
      { title: 'উন্মুক্ত ডেটা', links: [['Open-Meteo', 'https://open-meteo.com'], ['Sentinel-2', 'https://planetarycomputer.microsoft.com'], ['SoilGrids', 'https://soilgrids.org']] },
    ],
    legal: '© ২০২৬ Team Iota Orionis · MIT লাইসেন্স',
    credit: "মাঠের ছবি: Figma Community-র 'Agriculture & Farm Landing' টেমপ্লেট।",
  },
}

export const dictionaries = { en, bn }
