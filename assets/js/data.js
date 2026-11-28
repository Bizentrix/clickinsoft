/* Clickin Soft demo catalogue.
   All products, prices and specifications are SAMPLE DATA for demonstration only.
   Images: openly licensed placeholders (see IMAGE-CREDITS.md); swap the files for real product photography before go-live. */

const PH = (name) => `assets/img/photos/${name}.jpg`;

window.CS_IMAGES = {
  heroDrone: PH("drone-sky"),
  heroScooter: PH("scooter-1"),
  heroIT: PH("devs-1"),
  divIT: PH("devs-2"),
  divDrone: PH("drone-rice-2"),
  divScooter: PH("traffic-pune"),
  factory: PH("drone-sprinkler"),
  team: PH("devs-1"),
  survey: PH("hexacopter-alma"),
  cityRide: PH("scooter-2"),
  charging: PH("charging"),
  logistics: PH("traffic-pune-2"),
  office: PH("office-hyd"),
};

window.CS_PRODUCTS = [
  /* ---------- Drones ---------- */
  {
    id: "krishi-ag16", division: "drones", name: "Krishi AG-16",
    tagline: "Agricultural spray drone",
    summary: "16 litre spray drone for precision crop protection, with terrain-following radar and an autonomous route planner.",
    price: 495000, booking: 25000,
    img: PH("drone-rice-3"), gallery: [PH("drone-rice-2"), PH("drone-sprinkler"), PH("drone-rice-1")],
    colors: ["Field Green", "Graphite"],
    highlights: [["16 L", "Spray tank"], ["2.4 ha/hr", "Coverage"], ["22 min", "Flight time, loaded"]],
    specs: { "Frame": "Foldable carbon-fibre, 6 arms", "Max take-off weight": "42 kg", "Spray width": "4 to 7 m", "Navigation": "GNSS + RTK ready", "Obstacle sensing": "Front and rear radar", "Certification": "Type certification in progress (DGCA)" },
    tags: ["Agriculture", "Bestseller"],
  },
  {
    id: "survey-sv4", division: "drones", name: "Survey SV-4",
    tagline: "RTK mapping drone",
    summary: "Fixed-camera mapping quadcopter for land records, mining volumetrics and construction progress surveys.",
    price: 320000, booking: 15000,
    img: PH("hexacopter-alma"), gallery: [PH("drone-filming"), PH("aerial-survey"), PH("drone-sky")],
    colors: ["Survey White"],
    highlights: [["45 MP", "Mapping camera"], ["3 cm", "Accuracy with RTK"], ["48 min", "Flight time"]],
    specs: { "Sensor": "Full-frame mechanical shutter", "Positioning": "Built-in RTK module", "Wind resistance": "Up to 12 m/s", "Range": "8 km transmission", "Software": "Clickin FlightDesk included", "Weight": "1.9 kg" },
    tags: ["Survey", "Mining"],
  },
  {
    id: "inspect-ix2", division: "drones", name: "Inspect IX-2",
    tagline: "Thermal inspection drone",
    summary: "Dual thermal and zoom payload for solar farms, power lines, telecom towers and plant inspection.",
    price: 275000, booking: 15000,
    img: PH("solar-1"), gallery: [PH("solar-2"), PH("drone-sky"), PH("hexacopter")],
    colors: ["Signal Orange", "Graphite"],
    highlights: [["640 x 512", "Thermal resolution"], ["30x", "Hybrid zoom"], ["IP45", "Weather rating"]],
    specs: { "Payload": "Radiometric thermal + zoom camera", "Flight time": "38 min", "Night operation": "Strobe and spotlight mounts", "Data": "Encrypted local storage", "Reporting": "Auto-generated defect report", "Weight": "2.6 kg" },
    tags: ["Energy", "Infrastructure"],
  },
  {
    id: "cargo-cx10", division: "drones", name: "Cargo CX-10",
    tagline: "Logistics and delivery drone",
    summary: "Heavy-lift octocopter for medical supplies, last-mile parcels and remote site logistics.",
    price: 640000, booking: 50000,
    img: PH("drone-test-flight"), gallery: [PH("hexacopter"), PH("drone-apat")],
    colors: ["Graphite"],
    highlights: [["10 kg", "Payload"], ["20 km", "Delivery radius"], ["Winch", "Contactless drop"]],
    specs: { "Configuration": "Coaxial octocopter", "Redundancy": "Dual battery, dual flight controller", "Drop system": "15 m tethered winch", "Fleet software": "Clickin FleetOS", "Parachute": "Integrated emergency chute", "Max speed": "54 km/h" },
    tags: ["Logistics", "Healthcare"],
  },

  /* ---------- E-Mobility ---------- */
  {
    id: "volt-city", division: "e-mobility", name: "Volt City",
    tagline: "Everyday electric scooter",
    summary: "A practical city scooter with a removable battery you can charge at home or at the office.",
    price: 84999, booking: 2999,
    img: PH("scooter-1"), gallery: [PH("scooter-2"), PH("traffic-pune"), PH("charging")],
    colors: ["Monsoon Grey", "Deccan Red", "Pearl White"],
    highlights: [["110 km", "Range (IDC)"], ["65 km/h", "Top speed"], ["3.5 hr", "0 to 80% charge"]],
    specs: { "Battery": "2.5 kWh LFP, removable", "Motor": "2.4 kW hub motor", "Brakes": "Front disc, combined braking", "Storage": "28 L under-seat", "Display": "5 inch with navigation", "Warranty": "3 years / 40,000 km" },
    tags: ["Commuter", "Bestseller"],
  },
  {
    id: "volt-pro", division: "e-mobility", name: "Volt Pro",
    tagline: "Performance electric scooter",
    summary: "Longer range, faster charging and connected features for riders who cover real distance every day.",
    price: 119999, booking: 4999,
    img: PH("scooter-2"), gallery: [PH("scooter-1"), PH("traffic-pune"), PH("charging")],
    colors: ["Midnight Blue", "Monsoon Grey"],
    highlights: [["150 km", "Range (IDC)"], ["85 km/h", "Top speed"], ["0-40", "in 3.4 s"]],
    specs: { "Battery": "3.7 kWh NMC, fixed", "Motor": "5.5 kW mid-drive", "Brakes": "Dual disc with single-channel ABS", "Connectivity": "4G, OTA updates, ride stats", "Fast charging": "0 to 80% in 75 minutes", "Warranty": "5 years / 60,000 km on battery" },
    tags: ["Performance", "New"],
  },
  {
    id: "volt-cargo", division: "e-mobility", name: "Volt Cargo",
    tagline: "Delivery fleet scooter",
    summary: "Built for delivery partners and fleets: reinforced frame, swappable battery and a 180 kg payload.",
    price: 99999, booking: 2999,
    img: PH("traffic-pune-2"), gallery: [PH("traffic-pune"), PH("battery"), PH("scooter-1")],
    colors: ["Utility Yellow", "Graphite"],
    highlights: [["180 kg", "Payload"], ["Swap", "Battery in 60 s"], ["120 km", "Range (IDC)"]],
    specs: { "Frame": "Reinforced steel, rear carrier rack", "Battery": "Dual swappable packs", "Fleet tools": "Telematics with Clickin FleetOS", "Tyres": "12 inch puncture resistant", "Lighting": "Full LED, high-visibility panels", "Warranty": "3 years / 50,000 km" },
    tags: ["Fleet", "B2B"],
  },
  {
    id: "volt-lite", division: "e-mobility", name: "Volt Lite",
    tagline: "Low-speed scooter, no licence needed",
    summary: "Light and easy to ride for students and short trips. Low-speed category, no registration required.",
    price: 59999, booking: 1999,
    img: PH("traffic-pune"), gallery: [PH("scooter-1"), PH("charging")],
    colors: ["Mint", "Pearl White", "Deccan Red"],
    highlights: [["80 km", "Range"], ["25 km/h", "Top speed"], ["68 kg", "Kerb weight"]],
    specs: { "Battery": "1.8 kWh LFP, removable", "Motor": "250 W hub motor", "Licence": "Not required (low-speed category)", "Charging": "Standard 5 A home socket", "Storage": "18 L under-seat", "Warranty": "2 years / 25,000 km" },
    tags: ["Students", "Value"],
  },

  /* ---------- Accessories ---------- */
  {
    id: "ag16-battery", division: "accessories", name: "AG-16 Smart Battery",
    tagline: "Spare flight battery",
    summary: "Spare high-discharge battery for the Krishi AG-16 with cell balancing and cycle tracking.",
    price: 38500, img: PH("battery"), colors: [], tags: ["Drones"],
    highlights: [["30,000", "mAh"], ["1,000", "Rated cycles"], ["40 min", "Fast charge"]],
    specs: { "Compatibility": "Krishi AG-16", "Chemistry": "Li-ion, smart BMS", "Weight": "11.2 kg" },
  },
  {
    id: "volt-charger", division: "accessories", name: "Volt Portable Charger",
    tagline: "Compact 650 W charger",
    summary: "Portable charger for Volt City and Volt Lite removable batteries. Plugs into any 5 A socket.",
    price: 9499, img: PH("charging"), colors: [], tags: ["Scooters"],
    highlights: [["650 W", "Output"], ["1.4 kg", "Weight"], ["5 A", "Standard socket"]],
    specs: { "Compatibility": "Volt City, Volt Lite", "Protection": "Over-temperature and surge", "Warranty": "1 year" },
  },
  {
    id: "volt-helmet", division: "accessories", name: "Volt ISI Helmet",
    tagline: "Full-face riding helmet",
    summary: "ISI certified full-face helmet with anti-fog visor and a removable, washable liner.",
    price: 2799, img: PH("helmet"), colors: ["Matte Black", "Pearl White"], tags: ["Scooters"],
    highlights: [["ISI", "Certified"], ["1.3 kg", "Weight"], ["M / L / XL", "Sizes"]],
    specs: { "Shell": "ABS", "Visor": "Anti-fog, scratch resistant", "Liner": "Removable and washable" },
  },

  /* ---------- IT Services (fixed-price packages) ---------- */
  {
    id: "it-web-audit", division: "it", name: "Website & SEO Audit",
    tagline: "Fixed-price engagement, 5 working days",
    summary: "A full technical, speed and SEO review of your website with a prioritised fix list.",
    price: 4999, img: PH("devs-2"), colors: [], tags: ["Digital"],
    highlights: [["5 days", "Turnaround"], ["40+", "Checks"], ["PDF", "Action report"]],
    specs: { "Includes": "Speed, security headers, SEO, accessibility", "Delivery": "Report plus 30 minute walkthrough call", "Format": "Remote" },
  },
  {
    id: "it-cloud-assess", division: "it", name: "Cloud Readiness Assessment",
    tagline: "Fixed-price engagement, 2 weeks",
    summary: "Assessment of your current infrastructure with a migration roadmap and cost estimate for AWS or Azure.",
    price: 14999, img: PH("office-hyd"), colors: [], tags: ["Cloud"],
    highlights: [["2 weeks", "Duration"], ["AWS / Azure", "Platforms"], ["TCO", "Cost model"]],
    specs: { "Includes": "Workload inventory, risk review, roadmap", "Delivery": "Report and leadership presentation", "Format": "Remote or on-site (Hyderabad)" },
  },
  {
    id: "it-discovery", division: "it", name: "Product Discovery Workshop",
    tagline: "Fixed-price engagement, 3 days",
    summary: "A facilitated workshop that turns an idea into scoped requirements, wireframes and an estimate.",
    price: 24999, img: PH("devs-1"), colors: [], tags: ["Product"],
    highlights: [["3 days", "Workshop"], ["Wireframes", "Clickable"], ["Estimate", "Fixed scope"]],
    specs: { "Includes": "Requirements, user flows, wireframes, estimate", "Team": "Business analyst, UX designer, tech lead", "Format": "On-site or remote" },
  },
];

window.CS_DIVISIONS = {
  it: { label: "IT Services", href: "it-services.html" },
  drones: { label: "Drones", href: "drones.html" },
  "e-mobility": { label: "E-Mobility", href: "e-mobility.html" },
  accessories: { label: "Accessories", href: "shop.html?cat=accessories" },
};
