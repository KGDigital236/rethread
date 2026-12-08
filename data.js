/* ============================================================================
   data.js — all editable content for the ReThread site (County Kildare).
   Plain arrays/objects. The page JS reads these and renders with template
   strings, so copy, a bin or a tutorial can be changed here without touching
   the logic. Nothing in this file talks to the network.
   ============================================================================ */

/* Project name lives here ONCE so it can be renamed in one place. */
const SITE = {
  name: "ReThread",
  tagline: "Kildare's clothes, given a second life.",
  purpose: "Connecting people to the waste they produce.",
  county: "Kildare"
};

/* ---------------------------------------------------------------------------
   KILDARE TOWNS — name + centre coordinates [lat, lng]. Used by the trace
   tracker, the town filter and the leaderboard.
   --------------------------------------------------------------------------- */
const TOWNS = [
  { name: "Naas",          coords: [53.2158, -6.6669] },
  { name: "Newbridge",     coords: [53.1806, -6.8010] },
  { name: "Kildare Town",  coords: [53.1570, -6.9110] },
  { name: "Maynooth",      coords: [53.3813, -6.5917] },
  { name: "Celbridge",     coords: [53.3390, -6.5440] },
  { name: "Leixlip",       coords: [53.3650, -6.4890] },
  { name: "Athy",          coords: [52.9920, -6.9870] },
  { name: "Clane",         coords: [53.2930, -6.6870] },
  { name: "Kilcock",       coords: [53.4010, -6.6690] },
  { name: "Monasterevin",  coords: [53.1410, -7.0590] },
  { name: "Kilcullen",     coords: [53.1300, -6.7470] },
  { name: "Sallins",       coords: [53.2460, -6.6680] },
  { name: "Rathangan",     coords: [53.2200, -6.9960] },
  { name: "Prosperous",    coords: [53.2880, -6.7430] },
  { name: "Castledermot",  coords: [52.9080, -6.8370] },
  { name: "Straffan",      coords: [53.3140, -6.6080] },
  { name: "Johnstown",     coords: [53.2460, -6.6170] },
  { name: "Robertstown",   coords: [53.2820, -6.8010] }
];

/* ---------------------------------------------------------------------------
   THE HUB — one community hub, in Newbridge.
   --------------------------------------------------------------------------- */
const HUB = {
  name: "Newbridge Community Hub",
  town: "Newbridge",
  coords: [53.1806, -6.8010],
  makers: 12,
  description: "Our sorting and making floor for the whole county, in a former mill unit beside the Liffey in Newbridge. Everything collected across Kildare passes through here.",
  roles: [
    "Paid staff who run collections, grading and the front desk",
    "Local volunteers who sort, clean and pair up donations",
    "Local artists and designers who rework what can't be reused as-is",
    "Seamstresses and seamsters who repair, alter and finish each piece"
  ]
};

/* ---------------------------------------------------------------------------
   BIN TYPES — emoji + ring colour per type.
   --------------------------------------------------------------------------- */
const BIN_TYPES = {
  hub:    { label: "Community hub",        color: "#D6453D", emoji: "🧵" },
  bank:   { label: "Clothing bank",        color: "#1F2A44", emoji: "♻️" },
  centre: { label: "Donation centre",      color: "#8FA98F", emoji: "📦" },
  shop:   { label: "Charity shop",         color: "#D6453D", emoji: "🛍️" }
};

/* ---------------------------------------------------------------------------
   BINS — ~20 sample locations across County Kildare. Sample locations only.
   --------------------------------------------------------------------------- */
const BINS = [
  { id: 1,  name: "Newbridge Community Hub",     town: "Newbridge",    type: "hub",    hours: "Mon–Sat 9–6",   accepts: "All textiles, bedding, shoes", coords: [53.1806, -6.8010] },
  { id: 2,  name: "Naas Clothing Bank",          town: "Naas",         type: "bank",   hours: "24 hours",       accepts: "Clean clothing, paired shoes", coords: [53.2158, -6.6669] },
  { id: 3,  name: "Naas Donation Centre",        town: "Naas",         type: "centre", hours: "Tue–Sat 10–5",   accepts: "Clothing, bedding, towels",    coords: [53.2185, -6.6600] },
  { id: 4,  name: "Kildare Town Charity Shop",   town: "Kildare Town", type: "shop",   hours: "Mon–Sat 9:30–5", accepts: "Clothing, accessories",        coords: [53.1570, -6.9110] },
  { id: 5,  name: "Maynooth Charity Shop",       town: "Maynooth",     type: "shop",   hours: "Mon–Sat 10–5",   accepts: "Clothing, books, accessories", coords: [53.3813, -6.5917] },
  { id: 6,  name: "Celbridge Donation Centre",   town: "Celbridge",    type: "centre", hours: "Mon–Sat 10–5",   accepts: "Clothing, curtains, bedding",  coords: [53.3390, -6.5440] },
  { id: 7,  name: "Leixlip Clothing Bank",       town: "Leixlip",      type: "bank",   hours: "24 hours",       accepts: "Clean clothing, paired shoes", coords: [53.3650, -6.4890] },
  { id: 8,  name: "Athy Donation Centre",        town: "Athy",         type: "centre", hours: "Tue–Sat 10–5",   accepts: "Clothing, bedding, towels",    coords: [52.9920, -6.9870] },
  { id: 9,  name: "Athy Charity Shop",           town: "Athy",         type: "shop",   hours: "Mon–Sat 9:30–5", accepts: "Clothing, accessories",        coords: [52.9950, -6.9830] },
  { id: 10, name: "Clane Clothing Bank",         town: "Clane",        type: "bank",   hours: "24 hours",       accepts: "Clean clothing, paired shoes", coords: [53.2930, -6.6870] },
  { id: 11, name: "Kilcock Donation Centre",     town: "Kilcock",      type: "centre", hours: "Mon–Sat 10–5",   accepts: "Clothing, curtains, bedding",  coords: [53.4010, -6.6690] },
  { id: 12, name: "Monasterevin Charity Shop",   town: "Monasterevin", type: "shop",   hours: "Mon–Sat 10–5",   accepts: "Clothing, accessories",        coords: [53.1410, -7.0590] },
  { id: 13, name: "Kilcullen Clothing Bank",     town: "Kilcullen",    type: "bank",   hours: "24 hours",       accepts: "Clean clothing, paired shoes", coords: [53.1300, -6.7470] },
  { id: 14, name: "Sallins Donation Centre",     town: "Sallins",      type: "centre", hours: "Tue–Sat 10–5",   accepts: "Clothing, bedding, towels",    coords: [53.2460, -6.6680] },
  { id: 15, name: "Rathangan Charity Shop",      town: "Rathangan",    type: "shop",   hours: "Mon–Sat 10–5",   accepts: "Clothing, accessories",        coords: [53.2200, -6.9960] },
  { id: 16, name: "Prosperous Clothing Bank",    town: "Prosperous",   type: "bank",   hours: "24 hours",       accepts: "Clean clothing, paired shoes", coords: [53.2880, -6.7430] },
  { id: 17, name: "Castledermot Donation Centre",town: "Castledermot", type: "centre", hours: "Tue–Sat 10–5",   accepts: "Clothing, bedding, towels",    coords: [52.9080, -6.8370] },
  { id: 18, name: "Straffan Charity Shop",       town: "Straffan",     type: "shop",   hours: "Mon–Sat 9:30–5", accepts: "Clothing, accessories",        coords: [53.3140, -6.6080] },
  { id: 19, name: "Johnstown Clothing Bank",     town: "Johnstown",    type: "bank",   hours: "24 hours",       accepts: "Clean clothing, paired shoes", coords: [53.2460, -6.6170] },
  { id: 20, name: "Robertstown Donation Centre", town: "Robertstown",  type: "centre", hours: "Tue–Sat 10–5",   accepts: "Clothing, bedding, towels",    coords: [53.2820, -6.8010] }
];

/* ---------------------------------------------------------------------------
   PROBLEM STATS — four real figures, each with a source.
   --------------------------------------------------------------------------- */
const PROBLEM_STATS = [
  { figure: "53 kg",    label: "of new textiles bought per person in Ireland every year", source: "EPA, 2019" },
  { figure: "19 kg",    label: "the EU average per person — Ireland buys nearly three times as much", source: "European Environment Agency, 2022" },
  { figure: "~35%",     label: "of Irish textile waste is collected separately through banks and shops", source: "EPA" },
  { figure: "64,000 t", label: "of textiles go into household general-waste bins each year", source: "EPA, via mywaste.ie" }
];

/* ---------------------------------------------------------------------------
   HOW IT WORKS — four steps, joined by the stitch line.
   --------------------------------------------------------------------------- */
const PROCESS = [
  { icon: "collect",      title: "Collect",      lines: ["Clothing banks, donation centres and charity shops gather textiles.", "In towns right across Kildare."] },
  { icon: "sort",         title: "Sort & clean", lines: ["Paid staff and volunteers grade, repair and clean each item.", "At the Newbridge community hub."] },
  { icon: "upcycle",      title: "Upcycle",      lines: ["Local artists, designers and seamsters rework what can't be reused.", "Into one-off pieces."] },
  { icon: "redistribute", title: "Redistribute", lines: ["Finished pieces are donated or sold back into the community.", "Nothing wearable goes to landfill."] }
];

/* ---------------------------------------------------------------------------
   TUTORIALS — DIY at home.
   --------------------------------------------------------------------------- */
const TUTORIALS = [
  { title: "Patch a hole with visible mending", difficulty: "Easy", time: "20 min",
    materials: ["Garment with a hole", "Contrast thread", "Needle", "Small scrap of fabric"],
    steps: ["Trim any loose threads around the hole.", "Tack a fabric scrap behind the hole from the inside.", "Work rows of running stitch across the hole in one direction.", "Weave back the other way, over and under, to fill the gap.", "Finish on the inside and knot off. Wear the mend with pride."] },
  { title: "T-shirt tote bag (no sewing)", difficulty: "Easy", time: "15 min",
    materials: ["Old t-shirt", "Scissors"],
    steps: ["Lay the shirt flat and cut off both sleeves along the seam.", "Cut a wider scoop out of the neckline — that's the bag opening.", "Cut a row of fringe strips up from the hem, about 8 cm deep.", "Tie each front strip to the matching back strip with a double knot.", "Turn inside out so the knots hide. Done."] },
  { title: "Jeans to shorts", difficulty: "Easy", time: "25 min",
    materials: ["Old jeans", "Chalk", "Scissors", "Ruler"],
    steps: ["Put the jeans on and mark where you want the hem with chalk.", "Add 3 cm below the mark for a roll-up and take them off.", "Lay flat and cut straight across both legs at the lower line.", "Roll the cut edge up twice and press with an iron.", "Optional: rough the raw edge with scissors for a frayed look."] },
  { title: "Sock to draught excluder", difficulty: "Medium", time: "40 min",
    materials: ["Long sock or tights leg", "Rice or fabric scraps", "Needle and thread"],
    steps: ["Fill a long sock firmly with rice or old fabric scraps.", "Leave 5 cm empty at the opening.", "Fold the opening in and pin it shut.", "Whip-stitch the opening closed all the way across.", "Lay it along the bottom of a draughty door."] },
  { title: "Jumper to cushion cover", difficulty: "Medium", time: "50 min",
    materials: ["Old wool jumper", "Cushion pad", "Pins", "Needle and thread or machine"],
    steps: ["Turn the jumper inside out and lay the cushion pad on the body.", "Draw around the pad with a 2 cm seam allowance and pin.", "Sew around three sides through both layers.", "Turn right side out, push the pad in through the open side.", "Fold the raw edges in and slip-stitch the opening closed."] },
  { title: "Shirt to apron", difficulty: "Medium", time: "45 min",
    materials: ["Button-up shirt", "Scissors", "Needle and thread"],
    steps: ["Button the shirt and lay it flat, front up.", "Cut off the sleeves and cut away the back panel, keeping the front.", "Keep the collar and shoulders — they become the apron's neck loop.", "Hem any raw edges you cut.", "Use the two front plackets, tied at the back, as the waist ties."] }
];

/* ---------------------------------------------------------------------------
   GALLERY — 8 maker projects by Kildare makers (fictional names/towns).
   --------------------------------------------------------------------------- */
const GALLERY = [
  { title: "Patchwork Weekender", maker: "Niamh Dalton", region: "Naas", shape: "bag",
    patterns: ["denim","gingham"], materials: "Denim, cotton shirting, webbing", madeFrom: "2 pairs of jeans + 1 flannel shirt",
    before: "Two pairs of worn jeans and a torn flannel, all past wearing.", after: "A roomy weekend holdall with a gingham-lined pocket and denim body." },
  { title: "Corduroy Field Jacket", maker: "Tomás Breen", region: "Maynooth", shape: "jacket",
    patterns: ["corduroy","denim"], materials: "Corduroy, denim cuffs", madeFrom: "1 corduroy coat + offcut denim",
    before: "A 1990s corduroy coat with frayed cuffs and a stuck zip.", after: "A relined field jacket with new denim cuffs and a button front." },
  { title: "Aran Patch Cushions", maker: "Saoirse Flynn", region: "Athy", shape: "cushion",
    patterns: ["wool","gingham"], materials: "Aran wool, cotton backing", madeFrom: "1 felted wool jumper + cotton scraps",
    before: "A shrunken Aran jumper, far too small to wear.", after: "A pair of cushion covers, the cable knit kept as the front panel." },
  { title: "Workwear Tote", maker: "Cathal Doherty", region: "Celbridge", shape: "bag",
    patterns: ["denim","corduroy"], materials: "Heavy cotton drill, webbing", madeFrom: "1 pair of work trousers + jacket lining",
    before: "Paint-stained work trousers with blown-out knees.", after: "A hard-wearing tote with reinforced base and inside lining." },
  { title: "Denim Pinafore", maker: "Aoife Kelly", region: "Leixlip", shape: "dress",
    patterns: ["denim","gingham"], materials: "Denim, gingham trim", madeFrom: "3 pairs of jeans",
    before: "Three odd pairs of jeans in slightly different washes.", after: "A patchwork pinafore that leans into the mix of washes." },
  { title: "Gingham Summer Skirt", maker: "Pádraig Nolan", region: "Kildare Town", shape: "skirt",
    patterns: ["gingham","corduroy"], materials: "Cotton gingham, cord waistband", madeFrom: "2 cotton shirts + 1 pair of cords",
    before: "Two outgrown shirts and a pair of faded cords.", after: "A gathered summer skirt with a soft corduroy waistband." },
  { title: "Wool Picnic Quilt", maker: "Méabh Ward", region: "Clane", shape: "quilt",
    patterns: ["wool","gingham","denim"], materials: "Mixed wool, cotton backing", madeFrom: "4 jumpers + bedsheet backing",
    before: "Four moth-nibbled jumpers headed for the bin.", after: "A warm patchwork quilt backed with an old cotton sheet." },
  { title: "Denim Baker Apron", maker: "Eoin McLoughlin", region: "Newbridge", shape: "apron",
    patterns: ["denim","corduroy"], materials: "Denim, cord ties", madeFrom: "1 pair of jeans + shirt offcuts",
    before: "A pair of jeans split at the seat.", after: "A sturdy cross-back apron with a roomy front pocket." }
];

/* ---------------------------------------------------------------------------
   IMPACT — Kildare figures. All ReThread numbers are PROJECTED first-year
   targets (labelled on the page). The reuse target is a national EPA figure.
   --------------------------------------------------------------------------- */
const IMPACT = {
  counters: [
    { key: "kg",         value: 48200, label: "kg collected across Kildare", suffix: " kg" },
    { key: "upcycled",   value: 9800,  label: "items upcycled", suffix: "" },
    { key: "redist",     value: 34100, label: "items redistributed", suffix: "" },
    { key: "volunteers", value: 210,   label: "volunteers", suffix: "" },
    { key: "workshops",  value: 36,    label: "repair workshops run", suffix: "" },
    { key: "towns",      value: 18,    label: "towns active", suffix: "" }
  ],
  monthly: [
    { month: "Jan", kg: 2200 }, { month: "Feb", kg: 2600 }, { month: "Mar", kg: 3100 },
    { month: "Apr", kg: 3500 }, { month: "May", kg: 3900 }, { month: "Jun", kg: 4200 },
    { month: "Jul", kg: 3800 }, { month: "Aug", kg: 3700 }, { month: "Sep", kg: 4400 },
    { month: "Oct", kg: 4800 }, { month: "Nov", kg: 5100 }, { month: "Dec", kg: 4900 }
  ],
  /* top Kildare towns by kg collected per 1,000 people (projected) */
  leaderboard: [
    { town: "Naas",         perK: 78 }, { town: "Maynooth",     perK: 74 },
    { town: "Newbridge",    perK: 71 }, { town: "Celbridge",    perK: 69 },
    { town: "Leixlip",      perK: 66 }, { town: "Athy",         perK: 63 },
    { town: "Kildare Town", perK: 61 }, { town: "Clane",        perK: 58 },
    { town: "Kilcock",      perK: 55 }, { town: "Monasterevin", perK: 52 }
  ],
  target: { current: 15.5, goal: 20, unit: "kg per person", by: "2030", source: "EPA, 2024" }
};

/* ---------------------------------------------------------------------------
   ROLLOUT — three phases across Kildare. current:true marks the live phase.
   --------------------------------------------------------------------------- */
const ROLLOUT = [
  { phase: "Phase 1 — Pilot", current: true,
    body: "The Newbridge community hub is open, with clothing banks in Naas, Newbridge and Maynooth.",
    points: ["Newbridge hub live", "Banks in Naas, Newbridge & Maynooth", "First maker team hired"] },
  { phase: "Phase 2 — Town by town", current: false,
    body: "A donation centre in every main Kildare town, each feeding the Newbridge hub.",
    points: ["Donation centre per main town", "Local charity shops partnered", "Monthly repair workshops begin"] },
  { phase: "Phase 3 — County-wide", current: false,
    body: "Clothing banks in community hot spots across the whole county.",
    points: ["Banks in every community hot spot", "County-wide collection routes", "No wearable textile to landfill"] }
];

/* Items a donation can be, for the Trace tracker. */
const TRACE_ITEMS = [
  { id: "jeans",  label: "Denim jeans",  weight: 0.8, newPiece: "a patchwork tote bag" },
  { id: "jumper", label: "Wool jumper",  weight: 0.5, newPiece: "a pair of cushion covers" },
  { id: "sheet",  label: "Bedsheet",     weight: 0.6, newPiece: "a lined market bag" }
];

/* Fictional Kildare makers the tracker can name. */
const TRACE_MAKERS = ["Niamh Dalton", "Tomás Breen", "Saoirse Flynn", "Aoife Kelly", "Eoin McLoughlin"];

/* Partners — worded as an aim, text only, no logos. */
const PARTNERS = [
  "Kildare County Council",
  "Department of Climate, Energy and the Environment",
  "Local charity shops",
  "Community groups"
];
