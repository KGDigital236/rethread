/* ============================================================================
   data.js — all editable content for the ReThread site.
   Plain arrays and objects. app.js reads these and renders with template
   strings, so anyone can change copy, add a bin or a tutorial here without
   touching the logic. Nothing in this file talks to the network.
   (Student project for a college assignment. Not a real organisation.)
   ============================================================================ */

/* The project name lives here ONCE so it can be renamed in one place.
   Change SITE.name and it updates across the whole page. */
const SITE = {
  name: "ReThread",
  tagline: "Every thread has a second life.",
  purpose: "Connecting people to the waste they produce.",
  activeLine: "Active in all 26 counties",
  disclaimer: "Student project for a college assignment. Not a real organisation."
};

/* ---------------------------------------------------------------------------
   COUNTIES — all 26 in the Republic of Ireland.
   name, province, hub (which regional hub serves it), population (CSO 2022
   rounded), and centre coordinates [lat, lng] used to fly the map.
   --------------------------------------------------------------------------- */
const COUNTIES = [
  { name: "Carlow",     province: "Leinster", hub: "Dublin",      population: 61968,  coords: [52.836, -6.934] },
  { name: "Cavan",      province: "Ulster",   hub: "Letterkenny", population: 81704,  coords: [53.990, -7.360] },
  { name: "Clare",      province: "Munster",  hub: "Cork",        population: 127938, coords: [52.845, -8.986] },
  { name: "Cork",       province: "Munster",  hub: "Cork",        population: 584156, coords: [51.950, -8.600] },
  { name: "Donegal",    province: "Ulster",   hub: "Letterkenny", population: 167084, coords: [54.900, -7.950] },
  { name: "Dublin",     province: "Leinster", hub: "Dublin",      population: 1458154,coords: [53.349, -6.260] },
  { name: "Galway",     province: "Connacht", hub: "Galway",      population: 277737, coords: [53.350, -8.900] },
  { name: "Kerry",      province: "Munster",  hub: "Cork",        population: 156458, coords: [52.155, -9.567] },
  { name: "Kildare",    province: "Leinster", hub: "Dublin",      population: 246977, coords: [53.158, -6.909] },
  { name: "Kilkenny",   province: "Leinster", hub: "Dublin",      population: 104160, coords: [52.654, -7.244] },
  { name: "Laois",      province: "Leinster", hub: "Dublin",      population: 91877,  coords: [52.994, -7.332] },
  { name: "Leitrim",    province: "Connacht", hub: "Galway",      population: 35199,  coords: [54.050, -8.070] },
  { name: "Limerick",   province: "Munster",  hub: "Cork",        population: 209536, coords: [52.520, -8.700] },
  { name: "Longford",   province: "Leinster", hub: "Dublin",      population: 46751,  coords: [53.727, -7.793] },
  { name: "Louth",      province: "Leinster", hub: "Dublin",      population: 139703, coords: [53.919, -6.491] },
  { name: "Mayo",       province: "Connacht", hub: "Galway",      population: 137231, coords: [53.854, -9.299] },
  { name: "Meath",      province: "Leinster", hub: "Dublin",      population: 220826, coords: [53.605, -6.657] },
  { name: "Monaghan",   province: "Ulster",   hub: "Letterkenny", population: 65288,  coords: [54.249, -6.968] },
  { name: "Offaly",     province: "Leinster", hub: "Dublin",      population: 83150,  coords: [53.236, -7.712] },
  { name: "Roscommon",  province: "Connacht", hub: "Galway",      population: 70259,  coords: [53.627, -8.189] },
  { name: "Sligo",      province: "Connacht", hub: "Galway",      population: 70198,  coords: [54.270, -8.476] },
  { name: "Tipperary",  province: "Munster",  hub: "Cork",        population: 167895, coords: [52.680, -7.830] },
  { name: "Waterford",  province: "Munster",  hub: "Cork",        population: 127363, coords: [52.259, -7.110] },
  { name: "Westmeath",  province: "Leinster", hub: "Dublin",      population: 96221,  coords: [53.534, -7.465] },
  { name: "Wexford",    province: "Leinster", hub: "Dublin",      population: 163919, coords: [52.480, -6.580] },
  { name: "Wicklow",    province: "Leinster", hub: "Dublin",      population: 155851, coords: [52.980, -6.300] }
];

/* ---------------------------------------------------------------------------
   HUBS — one regional community hub per province (sample towns).
   town coords [lat, lng], counties served, maker team size, description.
   --------------------------------------------------------------------------- */
const HUBS = [
  {
    name: "Dublin Hub", town: "Dublin", province: "Leinster", coords: [53.349, -6.260],
    makers: 24,
    counties: ["Dublin","Wicklow","Wexford","Carlow","Kildare","Meath","Louth","Longford","Westmeath","Offaly","Laois","Kilkenny"],
    description: "Our largest sorting and making floor, in a former warehouse in the Liberties. Serves the twelve Leinster counties."
  },
  {
    name: "Cork Hub", town: "Cork", province: "Munster", coords: [51.898, -8.476],
    makers: 18,
    counties: ["Cork","Kerry","Limerick","Clare","Tipperary","Waterford"],
    description: "A bright studio on the docklands where Munster textiles are cleaned, graded and reworked by a tight maker team."
  },
  {
    name: "Galway Hub", town: "Galway", province: "Connacht", coords: [53.270, -9.057],
    makers: 14,
    counties: ["Galway","Mayo","Roscommon","Sligo","Leitrim"],
    description: "Connacht's hub by the Corrib, strong on wool and knitwear repair with a rotating bench of visiting designers."
  },
  {
    name: "Letterkenny Hub", town: "Letterkenny", province: "Ulster", coords: [54.956, -7.734],
    makers: 9,
    counties: ["Donegal","Cavan","Monaghan"],
    description: "Serving the three Republic-of-Ireland Ulster counties, with a focus on hard-wearing outdoor and workwear fabrics."
  }
];

/* ---------------------------------------------------------------------------
   BINS — ~30 sample locations at real town coordinates, every province.
   type is one of: 'hub', 'bank', 'centre', 'shop'.
   Sample locations for demonstration only.
   --------------------------------------------------------------------------- */
const BIN_TYPES = {
  hub:    { label: "Community hub",        color: "#D6453D", emoji: "🧵" },
  bank:   { label: "Clothing bank",        color: "#1F2A44", emoji: "♻️" },
  centre: { label: "Donation centre",      color: "#8FA98F", emoji: "📦" },
  shop:   { label: "Partner charity shop", color: "#D6453D", emoji: "🛍️" }
};

const BINS = [
  { id: 1,  name: "Dublin Community Hub",        town: "Dublin",            county: "Dublin",    type: "hub",    hours: "Mon–Sat 9–6",  accepts: "All textiles, bedding, shoes", coords: [53.3498, -6.2603] },
  { id: 2,  name: "Cork Community Hub",          town: "Cork",              county: "Cork",      type: "hub",    hours: "Mon–Sat 9–6",  accepts: "All textiles, bedding, shoes", coords: [51.8985, -8.4756] },
  { id: 3,  name: "Galway Community Hub",        town: "Galway",            county: "Galway",    type: "hub",    hours: "Mon–Sat 9–6",  accepts: "All textiles, knitwear, wool", coords: [53.2707, -9.0568] },
  { id: 4,  name: "Letterkenny Community Hub",   town: "Letterkenny",       county: "Donegal",   type: "hub",    hours: "Mon–Fri 9–5",  accepts: "All textiles, workwear, outdoor", coords: [54.9558, -7.7342] },
  { id: 5,  name: "Arthur's Quay Bank",          town: "Limerick",          county: "Limerick",  type: "bank",   hours: "24 hours",      accepts: "Clean clothing, paired shoes", coords: [52.6680, -8.6305] },
  { id: 6,  name: "Apple Market Bank",           town: "Waterford",         county: "Waterford", type: "bank",   hours: "24 hours",      accepts: "Clean clothing, bedding", coords: [52.2593, -7.1101] },
  { id: 7,  name: "Kilkenny Donation Centre",    town: "Kilkenny",          county: "Kilkenny",  type: "centre", hours: "Tue–Sat 10–5",  accepts: "Clothing, curtains, towels", coords: [52.6541, -7.2448] },
  { id: 8,  name: "Selskar Charity Shop",        town: "Wexford",           county: "Wexford",   type: "shop",   hours: "Mon–Sat 9:30–5", accepts: "Clothing, accessories", coords: [52.3369, -6.4633] },
  { id: 9,  name: "Athlone Bank (Town Centre)",  town: "Athlone",           county: "Westmeath", type: "bank",   hours: "24 hours",      accepts: "Clean clothing, paired shoes", coords: [53.4239, -7.9407] },
  { id: 10, name: "Mullingar Donation Centre",   town: "Mullingar",         county: "Westmeath", type: "centre", hours: "Mon–Sat 10–5",  accepts: "Clothing, bedding, towels", coords: [53.5236, -7.3380] },
  { id: 11, name: "Maynooth Charity Shop",       town: "Maynooth",          county: "Kildare",   type: "shop",   hours: "Mon–Sat 10–5",  accepts: "Clothing, books, accessories", coords: [53.3813, -6.5917] },
  { id: 12, name: "Drogheda Quay Bank",          town: "Drogheda",          county: "Louth",     type: "bank",   hours: "24 hours",      accepts: "Clean clothing, paired shoes", coords: [53.7179, -6.3561] },
  { id: 13, name: "Dundalk Donation Centre",     town: "Dundalk",           county: "Louth",     type: "centre", hours: "Tue–Sat 10–5",  accepts: "Clothing, curtains, bedding", coords: [54.0019, -6.4058] },
  { id: 14, name: "Sligo Quay Bank",             town: "Sligo",             county: "Sligo",     type: "bank",   hours: "24 hours",      accepts: "Clean clothing, knitwear", coords: [54.2766, -8.4761] },
  { id: 15, name: "Castlebar Donation Centre",   town: "Castlebar",         county: "Mayo",      type: "centre", hours: "Mon–Sat 10–5",  accepts: "Clothing, wool, bedding", coords: [53.8540, -9.2985] },
  { id: 16, name: "Ennis Charity Shop",          town: "Ennis",             county: "Clare",     type: "shop",   hours: "Mon–Sat 9:30–5", accepts: "Clothing, accessories", coords: [52.8436, -8.9864] },
  { id: 17, name: "Tralee Bank (Mall)",          town: "Tralee",            county: "Kerry",     type: "bank",   hours: "24 hours",      accepts: "Clean clothing, paired shoes", coords: [52.2713, -9.7016] },
  { id: 18, name: "Killarney Charity Shop",      town: "Killarney",         county: "Kerry",     type: "shop",   hours: "Mon–Sat 10–5:30", accepts: "Clothing, outdoor gear", coords: [52.0599, -9.5044] },
  { id: 19, name: "Clonmel Donation Centre",     town: "Clonmel",           county: "Tipperary", type: "centre", hours: "Tue–Sat 10–5",  accepts: "Clothing, bedding, towels", coords: [52.3558, -7.7034] },
  { id: 20, name: "Carlow Town Bank",            town: "Carlow",            county: "Carlow",    type: "bank",   hours: "24 hours",      accepts: "Clean clothing, paired shoes", coords: [52.8365, -6.9341] },
  { id: 21, name: "Portlaoise Donation Centre",  town: "Portlaoise",        county: "Laois",     type: "centre", hours: "Mon–Sat 10–5",  accepts: "Clothing, curtains, bedding", coords: [53.0344, -7.2994] },
  { id: 22, name: "Tullamore Charity Shop",      town: "Tullamore",         county: "Offaly",    type: "shop",   hours: "Mon–Sat 9:30–5", accepts: "Clothing, accessories", coords: [53.2736, -7.4927] },
  { id: 23, name: "Longford Town Bank",          town: "Longford",          county: "Longford",  type: "bank",   hours: "24 hours",      accepts: "Clean clothing, paired shoes", coords: [53.7276, -7.7935] },
  { id: 24, name: "Cavan Donation Centre",       town: "Cavan",             county: "Cavan",     type: "centre", hours: "Tue–Sat 10–5",  accepts: "Clothing, bedding, towels", coords: [53.9908, -7.3606] },
  { id: 25, name: "Monaghan Charity Shop",       town: "Monaghan",          county: "Monaghan",  type: "shop",   hours: "Mon–Sat 10–5",  accepts: "Clothing, workwear", coords: [54.2492, -6.9683] },
  { id: 26, name: "Navan Town Bank",             town: "Navan",             county: "Meath",     type: "bank",   hours: "24 hours",      accepts: "Clean clothing, paired shoes", coords: [53.6528, -6.6814] },
  { id: 27, name: "Naas Donation Centre",        town: "Naas",              county: "Kildare",   type: "centre", hours: "Mon–Sat 10–5",  accepts: "Clothing, bedding, towels", coords: [53.2158, -6.6669] },
  { id: 28, name: "Wicklow Town Charity Shop",   town: "Wicklow",           county: "Wicklow",   type: "shop",   hours: "Mon–Sat 9:30–5", accepts: "Clothing, accessories", coords: [52.9808, -6.0446] },
  { id: 29, name: "Roscommon Town Bank",         town: "Roscommon",         county: "Roscommon", type: "bank",   hours: "24 hours",      accepts: "Clean clothing, paired shoes", coords: [53.6279, -8.1951] },
  { id: 30, name: "Carrick-on-Shannon Centre",   town: "Carrick-on-Shannon",county: "Leitrim",   type: "centre", hours: "Tue–Sat 10–5",  accepts: "Clothing, wool, bedding", coords: [53.9465, -8.0900] }
];

/* ---------------------------------------------------------------------------
   PROBLEM STATS — the four headline figures, each with a source line.
   Real published figures.
   --------------------------------------------------------------------------- */
const PROBLEM_STATS = [
  { figure: "53 kg",        label: "of new textiles bought per person in Ireland every year", source: "EPA, 2019" },
  { figure: "19 kg",        label: "the EU average per person — Ireland buys nearly three times as much", source: "European Environment Agency, 2022" },
  { figure: "~35%",         label: "of Irish textile waste is collected separately through banks and shops", source: "EPA" },
  { figure: "64,000 t",     label: "of textiles go into household general-waste bins each year", source: "EPA, via mywaste.ie" }
];

/* ---------------------------------------------------------------------------
   HOW IT WORKS — four steps, joined by the stitch line.
   icon is a key app.js maps to an inline SVG.
   --------------------------------------------------------------------------- */
const PROCESS = [
  { icon: "collect",     title: "Collect",        lines: ["Clothing banks, donation centres and partner shops gather textiles.", "In community hot spots in every county."] },
  { icon: "sort",        title: "Sort & clean",   lines: ["Paid staff and volunteers grade, repair and clean each item.", "In a regional hub for your province."] },
  { icon: "upcycle",     title: "Upcycle",        lines: ["Local artists, designers and seamsters rework what can't be reused as-is.", "Into one-off pieces."] },
  { icon: "redistribute",title: "Redistribute",   lines: ["Finished pieces are donated or sold back into the community.", "Nothing wearable goes to landfill."] }
];

/* ---------------------------------------------------------------------------
   TUTORIALS — DIY at home. difficulty, time, materials, numbered steps.
   --------------------------------------------------------------------------- */
const TUTORIALS = [
  {
    title: "Patch a hole with visible mending", difficulty: "Easy", time: "20 min",
    materials: ["Garment with a hole", "Contrast thread", "Needle", "Small scrap of fabric"],
    steps: [
      "Trim any loose threads around the hole.",
      "Tack a fabric scrap behind the hole from the inside.",
      "Work rows of running stitch across the hole in one direction.",
      "Weave back the other way, over and under, to fill the gap.",
      "Finish on the inside and knot off. Wear the mend with pride."
    ]
  },
  {
    title: "T-shirt tote bag (no sewing)", difficulty: "Easy", time: "15 min",
    materials: ["Old t-shirt", "Scissors"],
    steps: [
      "Lay the shirt flat and cut off both sleeves along the seam.",
      "Cut a wider scoop out of the neckline — that's the bag opening.",
      "Cut a row of fringe strips up from the hem, about 8 cm deep.",
      "Tie each front strip to the matching back strip with a double knot.",
      "Turn inside out so the knots hide. Done."
    ]
  },
  {
    title: "Jeans to shorts", difficulty: "Easy", time: "25 min",
    materials: ["Old jeans", "Chalk", "Scissors", "Ruler"],
    steps: [
      "Put the jeans on and mark where you want the hem with chalk.",
      "Add 3 cm below the mark for a roll-up and take them off.",
      "Lay flat and cut straight across both legs at the lower line.",
      "Roll the cut edge up twice and press with an iron.",
      "Optional: rough the raw edge with scissors for a frayed look."
    ]
  },
  {
    title: "Sock to draught excluder", difficulty: "Medium", time: "40 min",
    materials: ["Long sock or tights leg", "Rice or fabric scraps", "Needle and thread"],
    steps: [
      "Fill a long sock firmly with rice or old fabric scraps.",
      "Leave 5 cm empty at the opening.",
      "Fold the opening in and pin it shut.",
      "Whip-stitch the opening closed all the way across.",
      "Lay it along the bottom of a draughty door."
    ]
  },
  {
    title: "Jumper to cushion cover", difficulty: "Medium", time: "50 min",
    materials: ["Old wool jumper", "Cushion pad", "Pins", "Needle and thread or machine"],
    steps: [
      "Turn the jumper inside out and lay the cushion pad on the body.",
      "Draw around the pad with a 2 cm seam allowance and pin.",
      "Sew around three sides through both layers.",
      "Turn right side out, push the pad in through the open side.",
      "Fold the raw edges in and slip-stitch the opening closed."
    ]
  },
  {
    title: "Shirt to apron", difficulty: "Medium", time: "45 min",
    materials: ["Button-up shirt", "Scissors", "Needle and thread"],
    steps: [
      "Button the shirt and lay it flat, front up.",
      "Cut off the sleeves and cut away the back panel, keeping the front.",
      "Keep the collar and shoulders — they become the apron's neck loop.",
      "Hem any raw edges you cut.",
      "Use the two front plackets, tied at the back, as the waist ties."
    ]
  }
];

/* ---------------------------------------------------------------------------
   GALLERY — 8 maker projects across the four regions.
   shape maps to an SVG silhouette in app.js; patterns maps to fabric fills.
   --------------------------------------------------------------------------- */
const GALLERY = [
  { title: "Patchwork Weekender", maker: "Niamh Dalton", region: "Leinster", shape: "bag",
    patterns: ["denim","gingham"], materials: "Denim, cotton shirting, webbing",
    madeFrom: "2 pairs of jeans + 1 flannel shirt",
    before: "Two pairs of worn jeans and a torn flannel, all past wearing.",
    after: "A roomy weekend holdall with a gingham-lined pocket and denim body." },
  { title: "Corduroy Field Jacket", maker: "Tomás Breen", region: "Munster", shape: "jacket",
    patterns: ["corduroy","denim"], materials: "Corduroy, denim cuffs",
    madeFrom: "1 corduroy coat + offcut denim",
    before: "A 1990s corduroy coat with frayed cuffs and a stuck zip.",
    after: "A relined field jacket with new denim cuffs and a button front." },
  { title: "Aran Patch Cushions", maker: "Saoirse Flynn", region: "Connacht", shape: "cushion",
    patterns: ["wool","gingham"], materials: "Aran wool, cotton backing",
    madeFrom: "1 felted wool jumper + cotton scraps",
    before: "A shrunken Aran jumper, far too small to wear.",
    after: "A pair of cushion covers, the cable knit kept as the front panel." },
  { title: "Workwear Tote", maker: "Cathal Doherty", region: "Ulster", shape: "bag",
    patterns: ["denim","corduroy"], materials: "Heavy cotton drill, webbing",
    madeFrom: "1 pair of work trousers + jacket lining",
    before: "Paint-stained work trousers with blown-out knees.",
    after: "A hard-wearing tote with reinforced base and inside lining." },
  { title: "Denim Pinafore", maker: "Aoife Kelly", region: "Leinster", shape: "dress",
    patterns: ["denim","gingham"], materials: "Denim, gingham trim",
    madeFrom: "3 pairs of jeans",
    before: "Three odd pairs of jeans in slightly different washes.",
    after: "A patchwork pinafore that leans into the mix of washes." },
  { title: "Gingham Summer Skirt", maker: "Pádraig Nolan", region: "Munster", shape: "skirt",
    patterns: ["gingham","corduroy"], materials: "Cotton gingham, cord waistband",
    madeFrom: "2 cotton shirts + 1 pair of cords",
    before: "Two outgrown shirts and a pair of faded cords.",
    after: "A gathered summer skirt with a soft corduroy waistband." },
  { title: "Wool Picnic Quilt", maker: "Méabh Ward", region: "Connacht", shape: "quilt",
    patterns: ["wool","gingham","denim"], materials: "Mixed wool, cotton backing",
    madeFrom: "4 jumpers + bedsheet backing",
    before: "Four moth-nibbled jumpers headed for the bin.",
    after: "A warm patchwork quilt backed with an old cotton sheet." },
  { title: "Denim Baker Apron", maker: "Eoin McLoughlin", region: "Ulster", shape: "apron",
    patterns: ["denim","corduroy"], materials: "Denim, cord ties",
    madeFrom: "1 pair of jeans + shirt offcuts",
    before: "A pair of jeans split at the seat.",
    after: "A sturdy cross-back apron with a roomy front pocket." }
];

/* ---------------------------------------------------------------------------
   IMPACT — dashboard figures. All ReThread numbers are PROJECTED first-year
   targets (clearly labelled on the page).
   --------------------------------------------------------------------------- */
const IMPACT = {
  counters: [
    { key: "kg",          value: 412000, label: "kg collected nationally", suffix: " kg" },
    { key: "upcycled",    value: 86500,  label: "items upcycled", suffix: "" },
    { key: "redist",      value: 301200, label: "items redistributed", suffix: "" },
    { key: "volunteers",  value: 1840,   label: "volunteers", suffix: "" },
    { key: "workshops",   value: 312,    label: "repair workshops run", suffix: "" },
    { key: "counties",    value: 26,     label: "counties active", suffix: "" }
  ],
  /* kg collected per month across the projected first year */
  monthly: [
    { month: "Jan", kg: 18000 }, { month: "Feb", kg: 21000 }, { month: "Mar", kg: 27000 },
    { month: "Apr", kg: 31000 }, { month: "May", kg: 35000 }, { month: "Jun", kg: 38000 },
    { month: "Jul", kg: 34000 }, { month: "Aug", kg: 33000 }, { month: "Sep", kg: 40000 },
    { month: "Oct", kg: 44000 }, { month: "Nov", kg: 47000 }, { month: "Dec", kg: 44000 }
  ],
  /* top counties by kg collected per 1,000 people (projected) */
  leaderboard: [
    { county: "Leitrim",   perK: 92 }, { county: "Sligo",    perK: 88 },
    { county: "Clare",     perK: 85 }, { county: "Kilkenny", perK: 83 },
    { county: "Galway",    perK: 80 }, { county: "Mayo",     perK: 78 },
    { county: "Donegal",   perK: 75 }, { county: "Cork",     perK: 72 },
    { county: "Waterford", perK: 70 }, { county: "Kerry",    perK: 68 }
  ],
  /* national reuse target */
  target: { current: 15.5, goal: 20, unit: "kg per person", by: "2030", source: "EPA, 2024" }
};

/* ---------------------------------------------------------------------------
   ROLLOUT — three phases. current:true marks the live phase.
   --------------------------------------------------------------------------- */
const ROLLOUT = [
  { phase: "Phase 1 — Pilot", current: true,
    body: "The four regional hubs are open, with clothing banks in each hub city: Dublin, Cork, Galway and Letterkenny.",
    points: ["4 regional hubs live", "Banks in hub cities", "First maker teams hired"] },
  { phase: "Phase 2 — Regional", current: false,
    body: "A donation centre in every county town, each feeding its nearest regional hub.",
    points: ["Donation centre per county town", "Partner charity shops onboarded", "Monthly repair workshops begin"] },
  { phase: "Phase 3 — National", current: false,
    body: "Clothing banks in community hot spots across all 26 counties, with every local authority partnered.",
    points: ["Banks in all 26 counties", "All 31 local authorities partnered", "No wearable textile to landfill"] }
];

/* Items a donation can be, used by the Trace a donation tracker. */
const TRACE_ITEMS = [
  { id: "jeans",  label: "Denim jeans",  weight: 0.8, newPiece: "a patchwork tote bag" },
  { id: "jumper", label: "Wool jumper",  weight: 0.5, newPiece: "a pair of cushion covers" },
  { id: "sheet",  label: "Bedsheet",     weight: 0.6, newPiece: "a lined market bag" }
];

/* Fictional makers the tracker can name, keyed by province. */
const TRACE_MAKERS = {
  Leinster: "Niamh Dalton",
  Munster:  "Tomás Breen",
  Connacht: "Saoirse Flynn",
  Ulster:   "Cathal Doherty"
};

/* Partners — text only, no logos. */
const PARTNERS = [
  "Department of Climate, Energy and the Environment",
  "Ireland's 31 local authorities",
  "Partner charity shops",
  "Regional community hubs"
];
