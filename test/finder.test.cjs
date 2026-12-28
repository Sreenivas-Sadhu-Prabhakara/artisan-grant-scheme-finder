const test = require("node:test");
const assert = require("node:assert/strict");
const F = require("../assets/finder.js");
const D = F.data;
const TODAY = new Date(2026, 11, 29);

const find = (res, id) => res.results.find((r) => r.id === id);
const run = (p, o, t) => F.evaluate(p, o || {}, t || TODAY);
// A potter answering every PM Vishwakarma question in the eligible way.
const potter = (extra) => Object.assign({ country: "IN", craft: "pottery", area: "rural", applicant: "indiv", age18: "yes", familyReg: "no", govt: "no",
  creditLoan: "no", pehchan: "yes", udyamClass: "micro", iec: "yes", epcMonths: 6n, needs: [] }, extra || {});

// Risk 1: a closed, ended or possibly-closed scheme shown as one you can apply for.
test("MAI, TMA and GREAT Women 2 are closed and sort last; closed schemes carry no benefit", () => {
  const r = run(potter());
  for (const id of ["mai", "tma"]) { assert.equal(find(r, id).status, "closed"); assert.equal(find(r, id).benefits.length, 0); }
  const ids = r.results.map((x) => x.id);
  assert.ok(ids.indexOf("mai") > ids.indexOf("pmv") && ids.indexOf("tma") > ids.indexOf("export"));
  const ph = run({ country: "PH", needs: [] });
  assert.equal(find(ph, "greatwomen").status, "closed");
  assert.match(find(ph, "greatwomen").scheme.what, /ended/);
});

test("PM Vishwakarma is never a clean match while registration may be closed; NHDP/CHCDS never while their period is unsettled", () => {
  const r = run(potter());
  const pmv = find(r, "pmv");
  assert.equal(pmv.status, "confirm");
  assert.equal(pmv.checks.filter((c) => c.ok === null).length, 1, "the enrolment question is the only open one");
  assert.match(pmv.checks.find((c) => c.ok === null).text, /September 2025/);
  for (const id of ["nhdpMarket", "nhdpSkill", "chcds"]) {
    const x = find(run(potter({ applicant: "coop" })), id);
    assert.equal(x.status, "confirm", id);
    assert.ok(x.checks.some((c) => c.ok === null && /2025-26/.test(c.text) && /Budget 2026-27/.test(c.text)), id);
  }
  assert.equal(find(r, "nabard").status === "match", false, "NABARD has no current guideline read");
});

// Review: SETUP read "Matches" on two answers from a news report and an undated column, though DOST names priority
// sectors and other requirements this tool cannot check. Like NABARD, it must stay "Confirm first".
test("DOST SETUP is never a clean match: no official SETUP 4.0 guideline was read", () => {
  const x = find(run({ country: "PH", applicant: "indivReg", phReg: "yes", dostOwe: "no", needs: [] }), "setup");
  assert.equal(x.status, "confirm");
  assert.ok(x.checks.some((c) => c.ok === null && /No official SETUP/.test(c.text) && /priority sector/.test(c.text)));
  assert.match(run({ country: "PH", applicant: "indivReg", phReg: "yes", dostOwe: "no", needs: [] }).summary.text, /^0 match/);
});

// Risk 2: an unanswered condition read as a pass.
test("a blank form gives no match anywhere, in either country", () => {
  for (const country of ["IN", "PH"]) {
    const r = run({ country, needs: [] });
    assert.ok(r.results.every((x) => x.status !== "match"), country);
    assert.match(r.summary.text, /0 match/);
  }
  for (const k of ["age18", "familyReg", "govt", "creditLoan", "applicant", "craft"]) {
    const x = find(run(potter({ [k]: "" })), "pmv");
    assert.ok(x.checks.filter((c) => c.ok === null).length >= 2, k + " left blank must add a question");
    assert.notEqual(x.status, "no", k);
  }
});

test("a failed condition gives 'does not match' even when other answers are missing", () => {
  assert.equal(find(run(potter({ age18: "no", creditLoan: "" })), "pmv").status, "no");
  assert.equal(find(run(potter({ familyReg: "yes" })), "pmv").status, "no");
  assert.equal(find(run(potter({ govt: "yes" })), "pmv").status, "no");
  assert.equal(find(run(potter({ epcMonths: 2n })), "export").status, "no");
  assert.equal(find(run(potter({ iec: "no" })), "export").status, "no");
});

test("a mistyped number is unanswered, never zero: council months '1,0' is refused and asked again", () => {
  const r = F.parseAmount("1,0", 0);
  assert.equal(r.ok, false);
  const x = find(run(potter({ epcMonths: null, refused: { epcMonths: true } })), "export");
  assert.equal(x.status, "confirm");
  assert.match(x.checks[1].text, /not understood/);
});

// Risk 3: a loan or refundable money shown as a grant.
test("every loan and refundable benefit says it must be repaid; grants never say loan", () => {
  const all = run(potter()).results.concat(run({ country: "PH", needs: [] }).results).flatMap((x) => x.benefits);
  const lend = all.filter((b) => b.kind === "loan" || b.kind === "refundable");
  assert.equal(lend.length, 3, "two PM Vishwakarma loans and DOST SETUP");
  for (const b of lend) assert.match(b.text, /repay/i);
  for (const b of all.filter((b) => b.kind === "grant")) assert.doesNotMatch(b.text, /\bloan\b/i);
  const setup = find(run({ country: "PH", needs: [] }), "setup");
  assert.match(setup.scheme.what, /REFUNDABLE/);
  assert.match(setup.scheme.what, /not a grant/);
});

test("PM Vishwakarma figures work out exactly (hand check) and follow an edited figure", () => {
  const b = find(run(potter()), "pmv").benefits;
  assert.match(b[1].text, /₹500 a day: ₹2,500 to ₹3,500 for 5 to 7 days/); // 500 x 5, 500 x 7
  assert.match(b[1].text, /₹7,500 more .* 15-day/);                         // 500 x 15
  assert.equal(b[2].amount, 1500000n);                                       // ₹15,000 in paise
  assert.equal(b[3].amount, 10000000n);                                      // ₹1 lakh
  assert.equal(b[5].amount, 10000n);                                         // ₹1 x 100 = ₹100 a month
  assert.match(b[5].text, /at most ₹100 a month/);
  const ed = run(potter(), { pmvStipend: 60000n, pmvTxnCap: 50n });
  const eb = find(ed, "pmv").benefits;
  assert.match(eb[1].text, /₹600 a day: ₹3,000 to ₹4,200/);
  assert.equal(eb[5].amount, 5000n);
  assert.deepEqual(find(ed, "pmv").changed.sort(), ["pmvStipend", "pmvTxnCap"]);
  assert.deepEqual(ed.changed.sort(), ["pmvStipend", "pmvTxnCap"]);
});

// Risk 4: the wrong craft mapping — a weaver told PM Vishwakarma covers them, or an unlisted craft wrongly excluded.
test("handloom weaving is not a PM Vishwakarma trade and not a DC (Handicrafts) craft; it is pointed to DC (Handlooms)", () => {
  const r = run(potter({ craft: "handloom" }));
  assert.equal(find(r, "pmv").status, "no");
  assert.match(find(r, "pmv").checks[0].text, /coir weaving is; handloom weaving is not/);
  assert.equal(find(r, "nhdpMarket").status, "no");
  assert.equal(find(r, "handloom").status, "info");
  assert.equal(find(run(potter()), "handloom").status, "no");
});

test("a craft the 18 trades do not name is a question, never a refusal; brass ware counts under metal trades", () => {
  for (const id of ["other", "leather", "bamboo"]) {
    const x = find(run(potter({ craft: id })), "pmv");
    assert.equal(x.checks[0].ok, null, id);
    assert.match(x.checks[0].text, /Ask at the CSC/);
  }
  assert.equal(find(run(potter({ craft: "artmetal" })), "pmv").checks[0].ok, true);
  assert.equal(find(run(potter({ craft: "embroidery" })), "pmv").checks[0].ok, false);
  assert.equal(find(run(potter({ craft: "tailor" })), "pmv").checks[0].ok, true);
  assert.equal(find(run(potter({ craft: "tailor" })), "nhdpSkill").status, "no", "tailoring is not a handicraft");
  // every craft carries a decision for both programmes, and every named trade is one of the portal's 18
  for (const c of D.CRAFTS) { assert.ok("pmv" in c && "hc" in c, c.id); }
  assert.ok(D.CRAFTS.filter((c) => typeof c.pmv === "string" && c.pmv !== "no").length >= 15);
});

// Risk 5: the wrong applicant — a group told to register for an individual scheme, or one artisan told to apply for a group one.
test("groups cannot register for PM Vishwakarma; individuals cannot be the SSF cooperator; CHCDS asks a lone artisan to go through the cluster", () => {
  assert.equal(find(run(potter({ applicant: "group" })), "pmv").status, "no");
  assert.equal(find(run(potter({ applicant: "coop" })), "pmv").status, "no");
  const ssfInd = find(run({ country: "PH", applicant: "indiv", needs: [] }), "ssf");
  assert.equal(ssfInd.status, "no");
  assert.match(ssfInd.checks[0].text, /use an existing facility/);
  assert.equal(find(run({ country: "PH", applicant: "coop", needs: [] }), "ssf").checks[0].ok, true);
  assert.equal(find(run({ country: "PH", applicant: "group", needs: [] }), "ssf").checks[0].ok, null);
  const ch = find(run(potter({ applicant: "indiv" })), "chcds");
  assert.ok(ch.checks.some((c) => c.ok === null && /not by applying alone/.test(c.text)));
});

// Risk 6: an empty or filtered list read as "nothing for you", and stale terms or a past deadline read as current.
test("needs rank the list but never hide a scheme; an empty fit says what is not covered", () => {
  const all = run(potter()).results.length;
  const r = run(potter({ needs: ["export"] }));
  assert.equal(r.results.length, all, "no scheme is hidden by the needs");
  const firstOther = r.results.findIndex((x) => !x.relevant);
  assert.ok(firstOther > 0 && r.results.slice(firstOther).every((x) => !x.relevant), "everything serving a ticked need comes first");
  assert.ok(r.results.slice(0, firstOther).some((x) => x.id === "export") && r.results.slice(0, firstOther).some((x) => x.id === "mai"));
  // nothing fits: the line names what the tool does not cover instead of reading as "nothing for you"
  const s0 = F.summarise([{ status: "no" }, { status: "closed" }, { status: "info" }], false);
  assert.match(s0.text, /0 match · 0 to confirm · 1 do not match/);
  assert.match(s0.text, /does not mean nothing exists for you/);
  assert.match(s0.text, /State schemes/);
  assert.match(F.summarise([{ status: "confirm" }], false).text, /Nothing is a clean match/);
  assert.doesNotMatch(F.summarise([{ status: "match" }], false).text, /clean match|nothing exists/);
});

test("deadlines: a passed date says so with the days; a future one counts down; 'today' is the day passed in", () => {
  const dl = { type: "date", date: "2025-08-15", text: "x" };
  assert.deepEqual(F.deadlineInfo(dl, TODAY), { past: true, text: "Passed: 15 Aug 2025, 501 days ago. x" }); // 16 Aug 2025 .. 29 Dec 2026
  assert.equal(F.deadlineInfo({ type: "date", date: "2026-12-31", text: "x" }, TODAY).text, "Closes 31 Dec 2026: 2 days left. x");
  assert.equal(F.deadlineInfo({ type: "date", date: "2026-12-29", text: "x" }, TODAY).text, "Closes today, 29 Dec 2026. x");
  assert.equal(F.deadlineInfo({ type: "date", date: "2026-12-29", text: "x" }, new Date(2026, 11, 30)).past, true);
  assert.equal(find(run({ country: "PH", needs: [] }), "ssf").deadline.past, true);
});

test("terms older than 180 days are flagged stale", () => {
  assert.equal(find(run(potter()), "pmv").stale, false);
  const later = new Date(2027, 6, 1);
  assert.equal(F.daysBetween("2026-12-29", later), 184);
  assert.equal(find(run(potter(), {}, later), "pmv").stale, true);
});

// Sources and unverified figures.
test("every scheme cites a source that exists; secondary-sourced figures are marked unverified on the card", () => {
  for (const s of D.SCHEMES) {
    assert.ok(s.srcs.length, s.id);
    for (const k of s.srcs) assert.ok(D.SRC[k] && /^https:\/\//.test(D.SRC[k].url) && /^(official|secondary)$/.test(D.SRC[k].kind), s.id + " " + k);
    assert.ok(s.deadline && s.deadline.text, s.id + " deadline");
    assert.ok(s.needs.every((n) => D.NEEDS[n]), s.id + " needs");
  }
  for (const m of D.PARAMS) {
    assert.ok(D.SRC[m.src], m.key);
    assert.equal(m.verified, D.SRC[m.src].kind === "official", m.key + ": verified must follow the source kind");
  }
  assert.deepEqual(find(run({ country: "PH", needs: [] }), "setup").unverified.sort(), ["setupMax", "setupYears"]);
  assert.ok(find(run(potter()), "export").unverified.length === 3);
  assert.equal(find(run(potter()), "pmv").unverified.length, 0);
});

// Numbers as typed (trap 25) and saved data.
test("commas: Indian and international grouping accepted; decimal comma and misplaced groups refused", () => {
  assert.equal(F.parseAmount("1,00,000").value, 10000000n);
  assert.equal(F.parseAmount("100,000").value, 10000000n);
  assert.equal(F.parseAmount("1500.5").value, 150050n);
  for (const bad of ["1,5", "1,00,00", "80,50", "12a", "-3"]) assert.equal(F.parseAmount(bad).ok, false, bad);
  assert.match(F.parseAmount("1,00,00").err, /"1,00,00"/);
  assert.equal(F.parseAmount("  ").value, null);
  assert.equal(F.parseAmount("3.5", 0).ok, false);
});

test("parameter edits: a bad figure is refused, over-100% shares refused, inconsistent figures reported", () => {
  const m = F.meta("masAirMS");
  assert.equal(F.parseParam(m, "101").ok, false);
  assert.equal(F.parseParam(m, "").ok, false);
  assert.equal(F.parseParam(m, "95").value, 9500n);
  assert.equal(F.paramInput(F.meta("pmvToolkit"), 1500000n), "15000");
  assert.deepEqual(F.params({ masAirMS: 20000n, nope: 1n, pmvToolkit: "9" }).changed, []);
  assert.equal(run(potter(), { pmvBasicMin: 9n }).errors.length, 1);
});

test("damaged saves are refused, a good one round-trips", () => {
  for (const bad of ["", "{", "[]", "5", '{"country":"US"}', '{"country":"IN","fields":7}', '{"country":"IN","needs":["fly"]}', '{"country":"IN","needs":"tools"}'])
    assert.throws(() => F.parseSaved(bad), undefined, bad);
  const ok = F.parseSaved(JSON.stringify({ country: "PH", fields: { applicant: "coop" }, params: {}, needs: ["tools"] }));
  assert.deepEqual(ok, { country: "PH", fields: { applicant: "coop" }, params: {}, needs: ["tools"] });
});
