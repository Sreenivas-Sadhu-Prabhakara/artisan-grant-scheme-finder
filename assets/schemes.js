/* Artisan Grant & Scheme Finder — THE data file. Every scheme, figure, status, deadline and source the tool uses lives
   here and nowhere else. Money: BigInt minor units (paise for INR, centavos for PHP). Shares: BigInt basis points
   (1% = 100). Change a figure here, with its source and date, when the rules change. Browser global or CommonJS. */
(function (root) {
  "use strict";
  var RUPEE = 100n, LAKH = 10000000n, CRORE = 1000000000n; // in paise
  var PESO = 100n;                                         // centavos in ₱1

  // official: a government page or release read by the builder. secondary: a news report, a listing, or a search-result
  // excerpt of an official page that could not be opened. Secondary sources make a figure "check current rules".
  var SRC = {
    pmvPortal: { title: "PM Vishwakarma portal, Ministry of MSME: benefits, eligibility, 18 trades, key indicators", date: "read 29 Dec 2026", url: "https://pmvishwakarma.gov.in/", kind: "official" },
    pibHc: { title: "PIB, Ministry of Textiles: Schemes to increase handicraft exports (Rajya Sabha reply)", date: "13 Feb 2026", url: "https://pib.gov.in/PressReleasePage.aspx?PRID=2227423", kind: "official" },
    pibHcWeek: { title: "PIB backgrounder, National Handicrafts Week: NHDP, CHCDS, Pehchan", date: "9 Dec 2025", url: "https://pib.gov.in/PressReleasePage.aspx?PRID=2200859", kind: "official" },
    pibHlDay: { title: "PIB backgrounder, National Handloom Day 2026 (Budget 2026-27: a National Handloom and Handicraft Programme to integrate existing schemes)", date: "6 Aug 2026", url: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/aug/doc202686945201.pdf", kind: "official" },
    pibHlNhdp: { title: "PIB, Ministry of Textiles: National Handloom Development Programme", date: "28 Jul 2026", url: "https://pib.gov.in/PressReleasePage.aspx?PRID=2290320", kind: "official" },
    dchPortal: { title: "Indian Handicrafts portal, Office of the Development Commissioner (Handicrafts) (Pehchan; events) — seen as a search excerpt, the page did not load", date: "29 Dec 2026", url: "https://indian.handicrafts.gov.in/en", kind: "secondary" },
    dchInfra: { title: "DC (Handicrafts) notice inviting NHDP infrastructure and technology proposals for 2026-27 — seen as a search excerpt, the file did not load", date: "24 Mar 2026", url: "https://handicrafts.gov.in/cmsUpload/20260324174142Infra%20Advt%202026-27.PDF", kind: "secondary" },
    pehchanForm: { title: "DC (Handicrafts), Pehchan artisan ID card online form", date: "link only, not opened", url: "https://handicrafts.gov.in/ApplyOnline/ArtisanHelp/FrmArtisanIDCard.aspx", kind: "secondary" },
    nabardIr: { title: "NABARD Integrated Report 2023-24: market access for producers (exhibitions, rural haats and marts) — seen as a search excerpt, the site returned an error", date: "2024", url: "https://www.nabard.org/irreport2023-24/bridging-marketing-barriers-nabards-efforts-in-market-access-for-producers.html", kind: "secondary" },
    nabardLs: { title: "Lok Sabha starred question 253: NABARD support to artisans, Off-Farm Producer Organisations from 2016-17 — seen as a search excerpt", date: "3 Aug 2018", url: "https://cms.neva.gov.in/NeVA/LS/FileStructure/AssemblyFiles/16/15/20180803/Starred/253.pdf", kind: "secondary" },
    pibEpm: { title: "PIB backgrounder, Export Promotion Mission (MAS, TRACE, LIFT; MAI is the erstwhile scheme)", date: "24 Feb 2026", url: "https://pib.gov.in/PressReleasePage.aspx?PRID=2232079", kind: "official" },
    epmNov: { title: "Export Promotion Mission widens airfare, certification and freight support (The Policy Edge)", date: "18 Nov 2026", url: "https://www.policyedge.in/p/export-promotion-mission-widens-airfare-certification-and-freight-support-for-exporters", kind: "secondary" },
    epmNov2: { title: "Centre amends rules to enhance support for exporters (IANS, The Hans India)", date: "18 Nov 2026", url: "https://www.thehansindia.com/business/centre-amends-rules-to-enhance-support-for-exporters-1143285", kind: "secondary" },
    tmaClose: { title: "Notification No. 17/2/2021-EP (Agri.IV) foreclosing Transport and Marketing Assistance (reproduced by TaxGuru)", date: "25 Mar 2022", url: "https://taxguru.in/dgft/govt-forecloses-tma-scheme-specified-agriculture-products.html", kind: "secondary" },
    udyam: { title: "Udyam Registration portal (limits under S.O. 1364(E) of 21 Mar 2025, from 1 Apr 2025; registration free)", date: "1 Apr 2025", url: "https://udyamregistration.gov.in/", kind: "official" },
    setupNews: { title: "Getting 'SETUP' by DoST (Daily Tribune), quoting the DOST Secretary on 5 Aug 2026", date: "16 Aug 2026", url: "https://tribune.net.ph/2026/08/16/getting-setup-by-dost", kind: "secondary" },
    setupInq: { title: "Inquirer Business column on SETUP (no unsettled accountabilities with DOST) — seen as a search excerpt, undated", date: "undated", url: "https://business.inquirer.net/419361/i-was-wrong-there-is-zero-percent-interest", kind: "secondary" },
    setupR6: { title: "DOST Region 6: SETUP 4.0 orientation through the Provincial S&T Office", date: "24 Oct 2022", url: "https://region6.dost.gov.ph/?p=2452", kind: "official" },
    ssfCall: { title: "Call for proposals: DTI Caraga Shared Service Facilities, 2025 and 2026 funding (fundsforcompanies listing)", date: "deadline 15 Aug 2025", url: "https://fundsforcompanies.fundsforngos.org/?p=18183", kind: "secondary" },
    gwPcw: { title: "PCW: PH-Canada project concludes with over 800 women microenterprises assisted across 9 regions", date: "2022", url: "https://pcw.gov.ph/ph-canada-project-concludes-with-over-800-women-microenterprises-assisted-across-9-regions/", kind: "secondary" },
    gwMb: { title: "Over 800 entrepreneurs benefit from GREAT Women Project 2 (Manila Bulletin): exit conference 31 May 2022", date: "6 Jun 2022", url: "https://mb.com.ph/2022/06/06/over-800-entrepreneurs-benefit-from-great-women-project-2/", kind: "secondary" }
  };

  // Every figure a benefit line is worked from. unit: "inr" (paise), "php" (centavos), "pct" (bps), "days", "months",
  // "years", "count". verified: false = from a secondary source; the UI marks it "check current rules".
  var PARAMS = [
    { key: "pmvStipend", group: "PM Vishwakarma (India)", label: "Training stipend per day", unit: "inr", value: 500n * RUPEE, src: "pmvPortal", verified: true },
    { key: "pmvBasicMin", group: "PM Vishwakarma (India)", label: "Basic training, fewest days", unit: "days", value: 5n, src: "pmvPortal", verified: true },
    { key: "pmvBasicMax", group: "PM Vishwakarma (India)", label: "Basic training, most days", unit: "days", value: 7n, src: "pmvPortal", verified: true },
    { key: "pmvAdvDays", group: "PM Vishwakarma (India)", label: "Advanced training days (optional)", unit: "days", value: 15n, src: "pmvPortal", verified: true },
    { key: "pmvToolkit", group: "PM Vishwakarma (India)", label: "Toolkit incentive, up to", unit: "inr", value: 15000n * RUPEE, src: "pmvPortal", verified: true },
    { key: "pmvLoan1", group: "PM Vishwakarma (India)", label: "First loan, up to (18 months)", unit: "inr", value: LAKH, src: "pmvPortal", verified: true },
    { key: "pmvLoan2", group: "PM Vishwakarma (India)", label: "Second loan, up to (30 months)", unit: "inr", value: 2n * LAKH, src: "pmvPortal", verified: true },
    { key: "pmvRate", group: "PM Vishwakarma (India)", label: "Interest you pay on the loans", unit: "pct", value: 500n, src: "pmvPortal", verified: true },
    { key: "pmvTxn", group: "PM Vishwakarma (India)", label: "Digital incentive per transaction", unit: "inr", value: RUPEE, src: "pmvPortal", verified: true },
    { key: "pmvTxnCap", group: "PM Vishwakarma (India)", label: "Transactions that earn it, per month", unit: "count", value: 100n, src: "pmvPortal", verified: true },
    { key: "pmvLoanYears", group: "PM Vishwakarma (India)", label: "No PMEGP, PM SVANidhi or Mudra loan in the past", unit: "years", value: 5n, src: "pmvPortal", verified: true },
    { key: "masAirMS", group: "Export support (India)", label: "MAS airfare share, micro and small", unit: "pct", value: 9500n, src: "epmNov", verified: false },
    { key: "masAirOther", group: "Export support (India)", label: "MAS airfare share, others", unit: "pct", value: 8000n, src: "epmNov", verified: false },
    { key: "epcMonthsMin", group: "Export support (India)", label: "Export Promotion Council membership, at least", unit: "months", value: 3n, src: "epmNov", verified: false },
    { key: "setupMax", group: "DOST SETUP (Philippines)", label: "Assistance, up to", unit: "php", value: 5000000n * PESO, src: "setupNews", verified: false },
    { key: "setupYears", group: "DOST SETUP (Philippines)", label: "Repaid over", unit: "years", value: 3n, src: "setupNews", verified: false }
  ];

  // Crafts for India. pmv: a trade from the portal's list of 18, "no" when the craft is plainly none of them, null when
  // only the CSC can say. hc: true = handicraft (DC Handicrafts schemes), false = not a handicraft, null = ask.
  // handloom: true for handloom weaving (Development Commissioner (Handlooms), not covered by this tool's checks).
  var CRAFTS = [
    { id: "wood", label: "Wood carving or carpentry", pmv: "Carpenter (Suthar)", hc: true },
    { id: "boat", label: "Boat making", pmv: "Boat Maker", hc: null },
    { id: "artmetal", label: "Brass, bronze or copper ware, lamps (dias), figurines", pmv: "Iron/metal-based trades (the portal's note: includes bronze, brass, copper, dias, utensils, figurines)", hc: true },
    { id: "smith", label: "Blacksmith (tools, implements)", pmv: "Blacksmith (Lohar)", hc: null },
    { id: "gold", label: "Gold or silver jewellery (goldsmith)", pmv: "Goldsmith (Sunar)", hc: null },
    { id: "pottery", label: "Pottery or terracotta", pmv: "Potter (Kumhaar)", hc: true },
    { id: "stone", label: "Stone carving or sculpture", pmv: "Sculptor (Moortikar, stone carver), Stone Breaker", hc: true },
    { id: "footwear", label: "Footwear (cobbler, shoesmith)", pmv: "Cobbler (Charmakar) / Shoesmith / Footwear Artisan", hc: null },
    { id: "leather", label: "Leather craft other than footwear (bags, puppets)", pmv: null, hc: true },
    { id: "basket", label: "Basket, mat or broom making, coir weaving", pmv: "Basket / Mat / Broom Maker / Coir Weaver", hc: true },
    { id: "bamboo", label: "Bamboo or cane products other than baskets and mats", pmv: null, hc: true },
    { id: "toys", label: "Traditional dolls and toys", pmv: "Doll & Toy Maker (Traditional)", hc: true },
    { id: "embroidery", label: "Embroidery, appliqué, hand block printing", pmv: "no", hc: true },
    { id: "painting", label: "Folk or traditional painting", pmv: "no", hc: true },
    { id: "handloom", label: "Handloom weaving", pmv: "no", hc: false, handloom: true },
    { id: "tailor", label: "Tailoring", pmv: "Tailor (Darzi)", hc: false },
    { id: "mason", label: "Masonry", pmv: "Mason (Raajmistri)", hc: false },
    { id: "lock", label: "Locksmith, armourer, hammer and tool kit maker", pmv: "Locksmith / Armourer / Hammer and Tool Kit Maker", hc: false },
    { id: "garland", label: "Garland making", pmv: "Garland Maker (Malakaar)", hc: false },
    { id: "net", label: "Fishing net making", pmv: "Fishing Net Maker", hc: false },
    { id: "barber", label: "Barber or washerman (dhobi)", pmv: "Barber (Naai) / Washerman (Dhobi)", hc: false },
    { id: "other", label: "Another craft", pmv: null, hc: null }
  ];

  // What a person can ask for. A scheme lists the needs it serves; needs only rank the list, they never hide a scheme.
  var NEEDS = { tools: "Tools or equipment", loan: "A loan or working capital", training: "Training or skills", design: "Design help",
    market: "Selling: fairs, exhibitions, buyers", export: "Exporting" };

  // The day a person last read every source above. Each scheme carries its own date too.
  var CHECKED = "2026-12-29";

  // status: "open" (conditions checked), "info" (a step or a pointer, nothing to claim; infoLabel overrides the badge), "closed" (do not apply).
  // deadline: { type: "rolling" | "none" | "date", date?: ISO, text } — "none" = no closing date published.
  // benefits: { kind, text } — kind is grant | loan | refundable | inkind | training | registration | none.
  var SCHEMES = [
    { id: "pmv", country: "IN", status: "open", checked: CHECKED, srcs: ["pmvPortal"], needs: ["tools", "loan", "training", "market"],
      name: "PM Vishwakarma (Ministry of MSME)",
      what: "For artisans in 18 family-based traditional trades: a certificate and ID, skill training with a stipend, a toolkit grant, two collateral-free loans at a concessional rate, an incentive on digital payments, and marketing help.",
      deadline: { type: "none", text: "No closing date is published, but the portal says its target of 30 lakh registrations (set for 2028) was reached in September 2025. Ask at a CSC whether new registrations are taken before you count on this." },
      apply: ["Go to a Common Service Centre (CSC) with your Aadhaar and the mobile number linked to it; the CSC registers you on pmvishwakarma.gov.in.",
        "After registration there is a three-stage verification before benefits start."],
      link: "https://pmvishwakarma.gov.in/" },
    { id: "pehchan", country: "IN", status: "info", checked: CHECKED, srcs: ["dchPortal", "pibHcWeek", "pehchanForm"], needs: ["tools", "training", "design", "market"],
      name: "Pehchan artisan ID card (Development Commissioner (Handicrafts))",
      what: "A step, not a grant. An Aadhaar-linked identity card for handicraft artisans, issued after field verification by the Development Commissioner (Handicrafts) office. The DC (Handicrafts) portal says registered artisans with a Pehchan card can avail the benefits of NHDP and CHCDS.",
      deadline: { type: "rolling", text: "No closing date found: you can apply at any time." },
      apply: ["Apply online on the Pehchan form of handicrafts.gov.in, or at the nearest Handicrafts Service Centre of the DC (Handicrafts) office.",
        "Keep your Aadhaar ready; a field officer verifies that you practise the craft."],
      link: "https://handicrafts.gov.in/ApplyOnline/ArtisanHelp/FrmArtisanIDCard.aspx" },
    { id: "nhdpMarket", country: "IN", status: "open", checked: CHECKED, srcs: ["pibHc", "pibHcWeek", "pibHlDay"], needs: ["market", "export"],
      name: "NHDP marketing events: crafts bazaars and fairs (DC Handicrafts)",
      what: "Under the Marketing Support and Services part of the National Handicrafts Development Programme, organisations run domestic and international events. For events in India it pays space rent, infrastructure, publicity, travel and daily allowance (TA/DA) and freight for participating artisans; for international events, artisans nominated by the office get boarding and lodging too.",
      deadline: { type: "none", text: "Each event has its own call. No standing deadline: ask the Handicrafts Service Centre which events are open." },
      apply: ["Ask your Handicrafts Service Centre (DC Handicrafts field office) which bazaars and fairs are taking artisans, and how they pick them.",
        "International events take artisans the office nominates (awardees and exporters).",
        "India Handmade (indiahandmade.com) is the Ministry of Textiles' online shop for artisans; the office also helps artisans register on GeM."],
      link: "https://indian.handicrafts.gov.in/en" },
    { id: "nhdpSkill", country: "IN", status: "open", checked: CHECKED, srcs: ["pibHc", "pibHcWeek", "pibHlDay"], needs: ["training", "design", "tools"],
      name: "NHDP training, design workshops and improved toolkits (DC Handicrafts)",
      what: "Guru Shishya Hastshilp Prashikshan Programme, Comprehensive Skill Upgradation Programme and Design and Technology Development Workshops (1 to 6 months, batches of 20 to 30 artisans), and an Improved Toolkit Distribution programme.",
      deadline: { type: "none", text: "Batches are sanctioned through the year. No standing deadline was found." },
      apply: ["Ask your Handicrafts Service Centre which training batches, design workshops or toolkit distributions are planned in your cluster.",
        "Training is run by implementing organisations, so you join a batch rather than apply for money."],
      link: "https://indian.handicrafts.gov.in/en" },
    { id: "chcds", country: "IN", status: "open", checked: CHECKED, srcs: ["pibHcWeek", "pibHlDay", "dchInfra"], needs: ["tools", "design", "market"],
      name: "Comprehensive Handicrafts Cluster Development Scheme (CHCDS)",
      what: "Builds up whole handicraft clusters: common infrastructure, technology, design, raw material banks, marketing and social security, through a professional implementing agency. It works for a cluster, not for one artisan.",
      deadline: { type: "none", text: "No open call was found. DC (Handicrafts) invited NHDP infrastructure proposals for 2026-27 in March 2026 (notice not opened)." },
      apply: ["A cluster takes part through an implementing agency or an artisan producer company. Ask your Handicrafts Service Centre whether your cluster is covered or proposed."],
      link: "https://indian.handicrafts.gov.in/en" },
    { id: "handloom", country: "IN", status: "info", infoLabel: "Pointer: not checked here", checked: CHECKED, srcs: ["pibHlNhdp", "pibHlDay"], needs: ["tools", "loan", "training", "design", "market"],
      name: "Handloom weavers: National Handloom Development Programme (DC Handlooms)",
      what: "A pointer, not checked here. Handloom weaving falls under the Development Commissioner (Handlooms), not DC (Handicrafts). Its programme (upgraded looms, worksheds, lighting units, design, Weaver MUDRA concessional credit, producer companies) continues in 2026-27, PIB says.",
      deadline: { type: "none", text: "No deadline: ask your Weavers' Service Centre." },
      apply: ["Ask the nearest Weavers' Service Centre or your State handloom department what is open for you."],
      link: "https://pib.gov.in/PressReleasePage.aspx?PRID=2290320" },
    { id: "nabard", country: "IN", status: "open", checked: CHECKED, srcs: ["nabardIr", "nabardLs"], needs: ["market", "training"],
      name: "NABARD off-farm support: exhibitions, rural haats and marts, producer organisations",
      what: "NABARD sponsors artisans at exhibitions and melas, supports rural haats and rural marts, and gives grants for Off-Farm Producer Organisations (OFPOs) of artisans. Support usually goes through SHGs, NGOs and producer organisations. No current NABARD guideline was read: what is open this year is unknown.",
      deadline: { type: "none", text: "No deadline found." },
      apply: ["Ask the NABARD District Development Manager (DDM) for your district which exhibitions, haats or producer-organisation support are open this year.",
        "If you are in an SHG, ask your SHG federation or the NGO that promoted it."],
      link: "https://www.nabard.org/" },
    { id: "export", country: "IN", status: "open", checked: CHECKED, srcs: ["pibEpm", "epmNov", "epmNov2", "udyam"], needs: ["export", "market"],
      name: "Exporting crafts: EPCH membership and Market Access Support (MAS)",
      what: "Market Access Support, under the Export Promotion Mission, gives airfare support for approved trade fairs and buyer-seller meets abroad, claimed through your Export Promotion Council (for handicrafts, the Export Promotion Council for Handicrafts, EPCH). TRACE pays part of certification costs and LIFT part of inland freight; for both, file an Intent-to-Claim on trade.gov.in BEFORE you spend.",
      deadline: { type: "none", text: "No standing deadline. For TRACE and LIFT the Intent-to-Claim must be filed before the cost is incurred." },
      apply: ["Join the Export Promotion Council for your product (EPCH for handicrafts) and keep the membership current.",
        "Ask the council which of its events are approved under MAS before you book travel.",
        "Work out the amounts, and check TRACE and LIFT in detail, in the Open MSME Export Scheme & Grant Finder."],
      link: "https://sreenivas-sadhu-prabhakara.github.io/export-scheme-grant-finder/" },
    { id: "udyamStep", country: "IN", status: "info", checked: CHECKED, srcs: ["udyam"], needs: ["loan", "export", "tools"],
      name: "Udyam registration (free)",
      what: "A step, not a grant. Many schemes and banks ask for your Udyam number. Registration costs nothing, and only udyamregistration.gov.in issues it: do not pay an agent. An informal micro unit without PAN or GST can use the Udyam Assist Platform.",
      deadline: { type: "rolling", text: "Any time." },
      apply: ["Register free at udyamregistration.gov.in with your Aadhaar and PAN, or through the Udyam Assist Platform if you have no PAN or GST."],
      link: "https://udyamregistration.gov.in/" },
    { id: "mai", country: "IN", status: "closed", checked: CHECKED, srcs: ["pibEpm"], needs: ["export", "market"],
      name: "Market Access Initiative (MAI)",
      what: "The government now calls it the erstwhile scheme and only clears old arrears. Do not apply under MAI: trade-fair support now comes through Market Access Support (MAS).",
      deadline: { type: "none", text: "Closed." }, replacedBy: "export" },
    { id: "tma", country: "IN", status: "closed", checked: CHECKED, srcs: ["tmaClose"], needs: ["export"],
      name: "Transport and Marketing Assistance (TMA)",
      what: "Foreclosed on 25 March 2022. Nothing current was found under this name; inland freight help now comes through LIFT.",
      deadline: { type: "none", text: "Closed." }, replacedBy: "export" },

    { id: "setup", country: "PH", status: "open", checked: CHECKED, srcs: ["setupNews", "setupInq", "setupR6"], needs: ["tools", "loan", "design"],
      name: "DOST SETUP: Small Enterprise Technology Upgrading Program",
      what: "Money to upgrade equipment and technology, plus help with product standards, testing and technical advice. It is REFUNDABLE: you pay it back, without interest. It is not a grant.",
      deadline: { type: "rolling", text: "No closing date found: proposals go through the provincial office." },
      apply: ["Talk to the DOST Provincial Science and Technology Office (PSTO) in your province; it helps you prepare the project proposal.",
        "Bring your business registration and what equipment you want to upgrade, with quotations if you have them."],
      link: "https://www.dost.gov.ph/" },
    { id: "ssf", country: "PH", status: "open", checked: CHECKED, srcs: ["ssfCall"], needs: ["tools", "design"],
      name: "DTI Shared Service Facilities (SSF)",
      what: "DTI provides machinery, equipment, tools and training to a qualified \"cooperator\" (a cooperative, association, people's organisation, NGO, corporation, one-person corporation, school or local government) that runs the facility for MSMEs to use. An artisan can use a facility near them without being the cooperator.",
      deadline: { type: "date", date: "2025-08-15", text: "No national deadline was found. One regional call (DTI Caraga, for 2025 and 2026 funding) closed on 15 August 2025. Ask your DTI provincial office when the next call opens." },
      apply: ["Ask your DTI provincial office or Negosyo Center which Shared Service Facilities exist near you, and whether a new call for cooperators is open.",
        "A cooperator applies with: a letter of intent; articles of incorporation or cooperation; a board resolution or authority to accept and operate the SSF; a resolution naming the representative who deals with DTI."],
      link: "https://www.dti.gov.ph/" },
    { id: "greatwomen", country: "PH", status: "closed", checked: CHECKED, srcs: ["gwPcw", "gwMb"], needs: ["tools", "training", "market"],
      name: "GREAT Women Project 2 (PCW with DTI and other agencies, funded by Canada)",
      what: "The project for women micro-entrepreneurs has ended: its exit conference was held on 31 May 2022. No successor programme under this name was found. Ask the Philippine Commission on Women or your DTI provincial office what women's enterprise support is running now.",
      deadline: { type: "none", text: "Ended in 2022." } }
  ];

  var api = { SRC: SRC, PARAMS: PARAMS, CRAFTS: CRAFTS, NEEDS: NEEDS, SCHEMES: SCHEMES, CHECKED: CHECKED, RUPEE: RUPEE, LAKH: LAKH, CRORE: CRORE, PESO: PESO };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.SchemeData = api;
})(this);
