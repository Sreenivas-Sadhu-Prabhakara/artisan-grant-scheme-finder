/* Artisan Grant & Scheme Finder — pure logic, no DOM, no network. Browser global or CommonJS.
   Money is BigInt minor units (paise / centavos); shares are BigInt basis points. Every amount shown is a product of
   whole figures (rate x days, per-transaction x cap), so it is exact: nothing is rounded. */
(function (root) {
  "use strict";
  var D = (typeof module !== "undefined" && module.exports) ? require("./schemes.js") : root.SchemeData;
  var BPS = 10000n;

  // ---- numbers as typed --------------------------------------------------
  // A comma is accepted only as a well-formed thousands separator: international (100,000) or Indian (1,00,000).
  // Anything else ("1,5", "1,00,00", "80,50") is refused with a message naming what was typed.
  var INTL = /^\d{1,3}(,\d{3})+$/, INDIAN = /^\d{1,2}(,\d{2})*,\d{3}$/;
  function parseAmount(text, dp) {
    if (dp === undefined) dp = 2;
    var t = String(text == null ? "" : text).trim().replace(/\s+/g, "");
    if (t === "") return { ok: true, value: null };
    var m = /^([\d,]+)(?:\.(\d+))?$/.exec(t);
    if (!m) return { ok: false, err: "\"" + text + "\" is not a number. Type digits only, for example 150000 or 1,50,000" + (dp ? " or 1500.50." : ".") };
    var whole = m[1], frac = m[2] || "";
    if (whole.indexOf(",") >= 0 && !INTL.test(whole) && !INDIAN.test(whole)) {
      return { ok: false, err: "\"" + text + "\" has a comma in the wrong place. Write 1,50,000 or 150,000 or 150000; a comma is not a decimal point here." };
    }
    if (frac.length > dp) return { ok: false, err: dp ? "\"" + text + "\" has more than " + dp + " decimal places." : "\"" + text + "\" must be a whole number." };
    return { ok: true, value: BigInt(whole.replace(/,/g, "") + (frac + "0".repeat(dp)).slice(0, dp)) };
  }

  // ---- formatting ----------------------------------------------------------
  function groupIN(s) {
    if (s.length <= 3) return s;
    var head = s.slice(0, -3), out = s.slice(-3);
    while (head.length > 2) { out = head.slice(-2) + "," + out; head = head.slice(0, -2); }
    return head + "," + out;
  }
  function groupIntl(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function money(v, cur) {
    var neg = v < 0n; if (neg) v = -v;
    var whole = (v / 100n).toString(), minor = (v % 100n).toString().padStart(2, "0");
    return (neg ? "−" : "") + (cur === "PHP" ? "₱" + groupIntl(whole) : "₹" + groupIN(whole)) + (minor === "00" ? "" : "." + minor);
  }
  function inr(v) { return money(v, "INR"); }
  function php(v) { return money(v, "PHP"); }
  function pct(bps) { var f = (bps % 100n).toString().padStart(2, "0").replace(/0+$/, ""); return (bps / 100n).toString() + (f ? "." + f : "") + "%"; }
  function longDate(iso) {
    var m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return +iso.slice(8, 10) + " " + m[+iso.slice(5, 7) - 1] + " " + iso.slice(0, 4);
  }

  // ---- parameters ----------------------------------------------------------
  function meta(key) { return D.PARAMS.filter(function (m) { return m.key === key; })[0]; }
  function paramText(m, v) {
    if (m.unit === "inr") return inr(v);
    if (m.unit === "php") return php(v);
    if (m.unit === "pct") return pct(v);
    return v.toString() + " " + m.unit;
  }
  // The string a parameter field edits: rupees/pesos as plain digits, % with decimals, counts as integers.
  function paramInput(m, v) {
    if (m.unit === "pct") return pct(v).replace("%", "");
    if (m.unit === "inr" || m.unit === "php") { var r = (v / 100n).toString(), p = v % 100n; return r + (p ? "." + p.toString().padStart(2, "0") : ""); }
    return v.toString();
  }
  function parseParam(m, text) {
    var r = parseAmount(text, m.unit === "pct" || m.unit === "inr" || m.unit === "php" ? 2 : 0);
    if (r.ok && r.value === null) return { ok: false, err: m.label + ": enter a value." };
    if (r.ok && m.unit === "pct" && r.value > BPS) return { ok: false, err: m.label + " cannot be more than 100%." };
    return r;
  }
  // Defaults merged with the user's overrides. Unknown keys and non-BigInt values are dropped.
  function params(overrides) {
    var P = {}, changed = [];
    D.PARAMS.forEach(function (m) {
      var o = overrides && overrides[m.key];
      if (typeof o === "bigint" && o >= 0n && o !== m.value && !(m.unit === "pct" && o > BPS)) { P[m.key] = o; changed.push(m.key); }
      else P[m.key] = m.value;
    });
    return { P: P, changed: changed };
  }
  function validateParams(P) {
    var e = [];
    if (P.pmvBasicMin > P.pmvBasicMax) e.push("PM Vishwakarma: the fewest basic-training days cannot be more than the most.");
    if (P.pmvLoan1 > P.pmvLoan2) e.push("PM Vishwakarma: the first loan is the smaller one; check the two loan figures.");
    return e;
  }

  // ---- checks ----------------------------------------------------------------
  // A check is { ok: true | false | null, text }. null = the tool cannot see it: the user must confirm it.
  function chk(ok, text) { return { ok: ok, text: text }; }
  function yn(v, yes, no, ask) { return v === "yes" ? chk(true, yes) : v === "no" ? chk(false, no) : chk(null, ask); }
  function statusOf(checks) {
    if (checks.some(function (c) { return c.ok === false; })) return "no";
    if (checks.some(function (c) { return c.ok === null; })) return "confirm";
    return "match";
  }
  function craftOf(id) { return D.CRAFTS.filter(function (c) { return c.id === id; })[0] || null; }
  var INDIV = { indiv: 1, indivReg: 1 }, GROUP = { group: 1, coop: 1, company: 1 };
  var TRADES = "carpenter, boat maker, armourer, blacksmith, hammer and tool kit maker, locksmith, sculptor or stone carver and stone breaker, goldsmith, potter, cobbler or footwear artisan, mason, basket, mat or broom maker and coir weaver, traditional doll and toy maker, barber, garland maker, washerman, tailor, fishing net maker";

  function pmvTradeCheck(p) {
    var c = craftOf(p.craft);
    if (!c) return chk(null, "Choose your craft: PM Vishwakarma covers 18 named trades only.");
    if (c.pmv === "no") return chk(false, c.label + " is not one of the 18 trades on the portal" + (c.handloom ? " (coir weaving is; handloom weaving is not)" : "") + ". The 18 are: " + TRADES + ".");
    if (c.pmv === null) return chk(null, c.label + " is not one of the 18 trades by name. Ask at the CSC whether your work falls under one of them: " + TRADES + ".");
    return chk(true, "Your craft is one of the 18 trades: " + c.pmv + ".");
  }
  function hcCraftCheck(p) {
    var c = craftOf(p.craft);
    if (!c) return chk(null, "Choose your craft: these schemes are for handicraft artisans.");
    if (c.handloom) return chk(false, "Handloom weaving comes under the Development Commissioner (Handlooms), not (Handicrafts): see the handloom card.");
    if (c.hc === false) return chk(false, c.label + " is not a handicraft: DC (Handicrafts) schemes are for handicraft artisans.");
    if (c.hc === null) return chk(null, "Ask the Handicrafts Service Centre whether " + c.label.toLowerCase() + " counts as a handicraft for its schemes.");
    return chk(true, c.label + " is a handicraft.");
  }
  function pehchanCheck(p) {
    if (p.pehchan === "yes") return chk(true, "You hold a Pehchan card.");
    return chk(null, (p.pehchan === "no" ? "No Pehchan card yet. " : "Say whether you hold a Pehchan card. ") +
      "The DC (Handicrafts) portal says cardholders can avail NHDP and CHCDS benefits: apply for the card first (see the Pehchan card).");
  }
  // NHDP and CHCDS were approved to 2025-26; Budget 2026-27 announced a programme to integrate them. No answer settles this.
  var PERIOD = chk(null, "NHDP and CHCDS were approved for 2021-22 to 2025-26. The Union Budget 2026-27 announced a National Handloom and Handicraft Programme to integrate existing schemes, and new terms were not found. Ask your Handicrafts Service Centre what is open now and under what name.");

  function evalPmv(p, P) {
    var c = [pmvTradeCheck(p)];
    if (INDIV[p.applicant]) c.push(p.applicant === "indiv" ? chk(true, "You apply as one artisan, self-employed, as the scheme requires.") :
      chk(null, "The scheme is for artisans in the unorganised sector working on a self-employment basis. A registered one-person business may still qualify: ask at the CSC."));
    else if (GROUP[p.applicant]) c.push(chk(false, "PM Vishwakarma registers individual artisans, not groups, cooperatives or companies. Each member can register on their own, one per family."));
    else c.push(chk(null, "Say who is applying: PM Vishwakarma registers individual artisans."));
    c.push(yn(p.age18, "18 or older.", "The minimum age is 18 on the date of registration.", "Say whether you are 18 or older: the minimum age is 18."));
    c.push(yn(p.familyReg === "yes" ? "no" : p.familyReg === "no" ? "yes" : "", "No one else in your family (husband, wife, unmarried children) is registered.",
      "Only one member of a family (husband, wife, unmarried children) can register, and someone in yours already has.", "Say whether anyone in your family (husband, wife, unmarried children) is already registered: only one can be."));
    c.push(yn(p.govt === "yes" ? "no" : p.govt === "no" ? "yes" : "", "No one in your family is in government service.",
      "A person in government service and their family members are not eligible.", "Say whether you or a family member is in government service: then you are not eligible."));
    if (p.creditLoan === "no") c.push(chk(true, "No PMEGP, PM SVANidhi, Mudra or similar self-employment loan in the past " + P.pmvLoanYears + " years."));
    else if (p.creditLoan === "yes") c.push(chk(null, "The portal says a person who took a loan under a similar Central or State self-employment scheme (PMEGP, PM SVANidhi, Mudra) in the past " + P.pmvLoanYears + " years is not eligible. Some versions of the guidelines are reported to allow borrowers who fully repaid Mudra or PM SVANidhi. Ask at the CSC before you count on it."));
    else c.push(chk(null, "Say whether you took a PMEGP, PM SVANidhi, Mudra or similar loan in the past " + P.pmvLoanYears + " years."));
    c.push(chk(null, "Registration may be closed: the portal says the 30 lakh target was reached in September 2025. Ask at a CSC that new registrations are taken."));
    var lo = P.pmvStipend * P.pmvBasicMin, hi = P.pmvStipend * P.pmvBasicMax;
    var b = [
      { kind: "registration", text: "PM Vishwakarma certificate and ID card." },
      { kind: "grant", text: "Training stipend " + inr(P.pmvStipend) + " a day: " + (lo === hi ? inr(lo) : inr(lo) + " to " + inr(hi)) + " for " + P.pmvBasicMin + " to " + P.pmvBasicMax +
        " days of basic training, and " + inr(P.pmvStipend * P.pmvAdvDays) + " more if you take the optional " + P.pmvAdvDays + "-day advanced training." },
      { kind: "grant", amount: P.pmvToolkit, text: "Toolkit incentive up to " + inr(P.pmvToolkit) + "." },
      { kind: "loan", amount: P.pmvLoan1, text: "First loan up to " + inr(P.pmvLoan1) + ", collateral-free, repaid over 18 months, at " + pct(P.pmvRate) + " interest. A loan: you must repay it." },
      { kind: "loan", amount: P.pmvLoan2, text: "Second loan up to " + inr(P.pmvLoan2) + ", repaid over 30 months, at " + pct(P.pmvRate) + " interest, after the first. A loan: you must repay it." },
      { kind: "grant", amount: P.pmvTxn * P.pmvTxnCap, text: inr(P.pmvTxn) + " per digital transaction, for up to " + P.pmvTxnCap + " transactions a month: at most " + inr(P.pmvTxn * P.pmvTxnCap) + " a month." },
      { kind: "inkind", text: "Marketing support: quality certification, branding, e-commerce linkage, trade-fair publicity." }
    ];
    return { checks: c, benefits: b, uses: ["pmvStipend", "pmvBasicMin", "pmvBasicMax", "pmvAdvDays", "pmvToolkit", "pmvLoan1", "pmvLoan2", "pmvRate", "pmvTxn", "pmvTxnCap", "pmvLoanYears"] };
  }
  function evalPehchan(p) {
    var c = [hcCraftCheck(p)];
    if (p.pehchan === "yes") c.push(chk(true, "You already hold a Pehchan card: nothing more to do here."));
    if (GROUP[p.applicant]) c.push(chk(null, "The card is issued to each artisan, so members apply one by one."));
    return { checks: c, benefits: [{ kind: "registration", text: "An artisan identity card, the key the DC (Handicrafts) portal says NHDP and CHCDS benefits need." }], uses: [] };
  }
  function evalNhdpMarket(p) {
    return { checks: [hcCraftCheck(p), pehchanCheck(p), PERIOD], uses: [],
      benefits: [{ kind: "inkind", text: "At events in India: space rent, infrastructure, publicity, TA/DA and freight for participating artisans. At international events: boarding and lodging too, for artisans the office nominates. No amounts are published in the sources read." }] };
  }
  function evalNhdpSkill(p) {
    return { checks: [hcCraftCheck(p), pehchanCheck(p), PERIOD], uses: [],
      benefits: [{ kind: "training", text: "Training or a design workshop of 1 to 6 months in a batch of 20 to 30 artisans." },
        { kind: "inkind", text: "Improved toolkits under the toolkit distribution programme. The toolkit's value is not published in the sources read." }] };
  }
  function evalChcds(p) {
    var c = [hcCraftCheck(p)];
    if (GROUP[p.applicant]) c.push(chk(true, "You are a group: clusters take part through an implementing agency or an artisan producer company."));
    else if (INDIV[p.applicant]) c.push(chk(null, "CHCDS works for whole clusters. As one artisan you take part through your cluster's implementing agency or producer company, not by applying alone."));
    else c.push(chk(null, "Say who is applying: CHCDS works for clusters, not single artisans."));
    c.push(pehchanCheck(p)); c.push(PERIOD);
    return { checks: c, uses: [], benefits: [{ kind: "inkind", text: "Shared infrastructure, technology, design, raw material banks and marketing for the cluster. Nothing is paid to one artisan." }] };
  }
  function evalHandloom(p) {
    var c = craftOf(p.craft);
    return { checks: [!c ? chk(null, "Choose your craft.") : c.handloom ? chk(true, "You weave on a handloom.") : chk(false, "For handloom weavers only.")], uses: [],
      benefits: [{ kind: "none", text: "Not checked by this tool. Ask the Weavers' Service Centre." }] };
  }
  function evalNabard(p) {
    var c = [];
    c.push(p.area === "rural" ? chk(true, "You work in a rural area.") : p.area === "urban" ? chk(null, "NABARD's off-farm support is aimed at rural areas. Ask the District Development Manager whether a town artisan can take part.") :
      chk(null, "Say whether you work in a rural area or a town."));
    if (GROUP[p.applicant]) c.push(chk(true, "You are a group: NABARD usually supports artisans through SHGs, NGOs and producer organisations."));
    else c.push(chk(null, "NABARD usually supports artisans through SHGs, NGOs and producer organisations, not one by one. Ask the District Development Manager, or your SHG."));
    c.push(chk(null, "No current NABARD guideline was read: ask what is open this year."));
    return { checks: c, uses: [], benefits: [{ kind: "inkind", text: "A sponsored stall at an exhibition or mela, a place in a rural haat or mart, or grant support for a producer organisation. No amounts were found." }] };
  }
  function evalExport(p, P) {
    var c = [];
    c.push(yn(p.iec, "You hold an Importer Exporter Code (IEC).", "MAS is for IEC holders: get an IEC from DGFT first.", "Say whether you hold an IEC: MAS needs one."));
    if (p.epcMonths == null) c.push(chk(null, (p.refused && p.refused.epcMonths ? "The months you typed were not understood. " : "Enter how many months you have been a member of an Export Promotion Council. ") + "At least " + P.epcMonthsMin + " are needed."));
    else c.push(p.epcMonths >= P.epcMonthsMin ? chk(true, p.epcMonths + " months as a council member (at least " + P.epcMonthsMin + " needed).") :
      chk(false, "Only " + p.epcMonths + " months as a council member; at least " + P.epcMonthsMin + " are needed. Join EPCH (or your product's council) and wait out the period."));
    var cls = p.udyamClass, share;
    if (cls === "micro" || cls === "small") { share = P.masAirMS; c.push(chk(true, "Udyam " + cls + ": airfare share up to " + pct(share) + ".")); }
    else if (cls === "medium") { share = P.masAirOther; c.push(chk(true, "Udyam medium: airfare share up to " + pct(share) + " (the share for others).")); }
    else c.push(chk(null, (cls === "none" ? "Not on Udyam: register free at udyamregistration.gov.in. " : "Pick your Udyam class. ") + "It sets the airfare share (" + pct(P.masAirMS) + " micro and small, " + pct(P.masAirOther) + " others); TRACE and LIFT are for MSMEs only."));
    c.push(chk(null, "Ask your council whether the fair or meet is approved under MAS. Only approved events qualify."));
    return { checks: c, uses: ["masAirMS", "masAirOther", "epcMonthsMin"],
      benefits: [{ kind: "grant", text: "Airfare support up to " + pct(share || P.masAirMS) + (share ? "" : " for micro and small (" + pct(P.masAirOther) + " for others)") + " of your airfare to an approved event, and part of certification (TRACE) and inland freight (LIFT) costs. Work out the amounts in the Export Scheme & Grant Finder." }] };
  }
  function evalUdyam(p) {
    var done = p.udyamClass === "micro" || p.udyamClass === "small" || p.udyamClass === "medium";
    return { checks: done ? [chk(true, "You are already registered (" + p.udyamClass + ").")] : [], uses: [],
      benefits: [{ kind: "registration", text: "A Udyam Registration Certificate. Free." }] };
  }
  function evalSetup(p, P) {
    var c = [];
    c.push(p.phReg === "yes" ? chk(true, "Your business is registered (DTI, SEC or CDA).") : chk(null, (p.phReg === "no" ? "Not registered yet. " : "Say whether your business is registered. ") +
      "SETUP is for enterprises: ask the PSTO which registration they need before you apply."));
    c.push(p.dostOwe === "no" ? chk(true, "Nothing unsettled with DOST.") : chk(null, (p.dostOwe === "yes" ? "You have something unsettled with DOST. " : "") +
      "A report says applicants must have no unsettled accountabilities with DOST offices and agencies. Ask the PSTO."));
    c.push(chk(null, "No official SETUP 4.0 guideline was read. DOST's own orientation names priority sectors and application requirements that this tool does not check, and reports differ on ownership, size and years in operation. Ask the PSTO which conditions apply to you."));
    return { checks: c, uses: ["setupMax", "setupYears"],
      benefits: [{ kind: "refundable", amount: P.setupMax, text: "Up to " + php(P.setupMax) + ", paid back over " + P.setupYears + " years without interest, repayments starting after the first year. You must repay it: it is not a grant." },
        { kind: "inkind", text: "Help with product standards, testing and technical advice." }] };
  }
  function evalSsf(p) {
    var c = [];
    if (p.applicant === "coop" || p.applicant === "company") c.push(chk(true, "You can apply as a cooperator (a cooperative, association, corporation or one-person corporation)."));
    else if (p.applicant === "group") c.push(chk(null, "An informal group may first need to register as an association or people's organisation to be a cooperator. Ask your DTI provincial office."));
    else if (INDIV[p.applicant]) c.push(chk(false, "An individual or sole proprietor cannot be the cooperator. You can still use an existing facility near you: ask your DTI provincial office or Negosyo Center."));
    else c.push(chk(null, "Say who is applying: only an organisation can be the cooperator."));
    c.push(chk(null, "No open call was found. Ask your DTI provincial office when the next call for cooperators opens."));
    return { checks: c, uses: [], benefits: [{ kind: "inkind", text: "Machinery, equipment and training placed with the cooperator, for local MSMEs to use. Not cash." }] };
  }

  var EVAL = { pmv: evalPmv, pehchan: evalPehchan, nhdpMarket: evalNhdpMarket, nhdpSkill: evalNhdpSkill, chcds: evalChcds, handloom: evalHandloom,
    nabard: evalNabard, export: evalExport, udyamStep: evalUdyam, setup: evalSetup, ssf: evalSsf };
  var ORDER = { match: 0, confirm: 1, info: 2, no: 3, closed: 4 };

  function dayNum(iso) { return Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86400000; }
  function todayNum(today) { return Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000; }
  function daysBetween(iso, today) { return Math.round(todayNum(today) - dayNum(iso)); }
  var STALE_DAYS = 180;

  // A deadline as of today. A dated one says how many days are left, or that it has passed.
  function deadlineInfo(dl, today) {
    if (dl.type !== "date") return { past: false, text: dl.text };
    var left = Math.round(dayNum(dl.date) - todayNum(today));
    if (left < 0) return { past: true, text: "Passed: " + longDate(dl.date) + ", " + (-left) + " day" + (left === -1 ? "" : "s") + " ago. " + dl.text };
    return { past: false, text: (left === 0 ? "Closes today, " + longDate(dl.date) : "Closes " + longDate(dl.date) + ": " + left + " day" + (left === 1 ? "" : "s") + " left") + ". " + dl.text };
  }

  // profile: see app.js. overrides: { key: BigInt }. today: Date, taken at the moment of the call.
  function evaluate(profile, overrides, today) {
    var pr = params(overrides), P = pr.P, errs = validateParams(P), needs = profile.needs || [];
    var out = D.SCHEMES.filter(function (s) { return s.country === profile.country; }).map(function (s) {
      var age = daysBetween(s.checked, today);
      var r = { id: s.id, scheme: s, age: age, stale: age > STALE_DAYS, checks: [], benefits: [], unverified: [], changed: [], deadline: deadlineInfo(s.deadline, today),
        serves: s.needs.filter(function (n) { return needs.indexOf(n) >= 0; }) };
      r.relevant = !needs.length || r.serves.length > 0;
      r.secondary = s.srcs.some(function (k) { return D.SRC[k].kind === "secondary"; });
      if (s.status === "closed") { r.status = "closed"; return r; }
      var e = EVAL[s.id](profile, P);
      r.checks = e.checks; r.benefits = e.benefits;
      var st = statusOf(e.checks);
      r.status = s.status === "info" ? (st === "no" ? "no" : "info") : st;
      e.uses.forEach(function (k) { if (!meta(k).verified) r.unverified.push(k); if (pr.changed.indexOf(k) >= 0) r.changed.push(k); });
      return r;
    });
    // What you asked for first, then by verdict. Array.prototype.sort is stable.
    out.sort(function (a, b) { return (b.relevant - a.relevant) || (ORDER[a.status] - ORDER[b.status]); });
    return { results: out, errors: errs, changed: pr.changed, P: P, summary: summarise(out, needs.length > 0) };
  }

  // One line that never reads an empty list as "nothing for you".
  function summarise(results, filtered) {
    var n = { match: 0, confirm: 0, no: 0, info: 0, closed: 0 };
    results.forEach(function (r) { n[r.status]++; });
    var open = n.match + n.confirm + n.no;
    var head = n.match + " match · " + n.confirm + " to confirm · " + n.no + " do not match, of " + open + " open schemes in this tool" +
      (n.info ? "; " + n.info + " step" + (n.info > 1 ? "s" : "") + " or pointer" + (n.info > 1 ? "s" : "") : "") + (n.closed ? "; " + n.closed + " closed" : "") + ".";
    var tail = n.match + n.confirm === 0 ? " No scheme in this tool's short list fits your answers yet. That does not mean nothing exists for you: State schemes, district programmes and many others are not in this tool. Ask your District Industries Centre (India) or Negosyo Center (Philippines)." :
      n.match === 0 ? " Nothing is a clean match: every open scheme has a condition only the agency can settle (shown as ?)." : "";
    return { counts: n, text: head + tail, filtered: filtered };
  }

  // The saved answers as read back from storage. Throws on anything that is not the shape the page writes,
  // so a damaged copy is named and kept instead of half-loading.
  function parseSaved(raw) {
    var s = JSON.parse(raw);
    function obj(x) { return x != null && typeof x === "object" && !Array.isArray(x); }
    if (!obj(s) || (s.country !== "IN" && s.country !== "PH") || (s.fields != null && !obj(s.fields)) || (s.params != null && !obj(s.params)) ||
      (s.needs != null && (!Array.isArray(s.needs) || s.needs.some(function (n) { return !D.NEEDS[n]; })))) throw new Error("bad shape");
    return { country: s.country, fields: s.fields || {}, params: s.params || {}, needs: s.needs || [] };
  }

  var api = { parseSaved: parseSaved, parseAmount: parseAmount, inr: inr, php: php, pct: pct, longDate: longDate, params: params, validateParams: validateParams,
    paramText: paramText, paramInput: paramInput, parseParam: parseParam, meta: meta, statusOf: statusOf, evaluate: evaluate, craftOf: craftOf,
    deadlineInfo: deadlineInfo, summarise: summarise, daysBetween: daysBetween, STALE_DAYS: STALE_DAYS, data: D };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Finder = api;
})(this);
