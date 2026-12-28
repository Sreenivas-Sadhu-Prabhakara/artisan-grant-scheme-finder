/* Artisan Grant & Scheme Finder — DOM wiring. Logic is in finder.js, figures and schemes in schemes.js. */
(function () {
  "use strict";
  var F = window.Finder, D = F.data, KEY = "omsme-agsf-v1";
  var COUNT = ["epcMonths"];
  var PICK = ["applicant", "craft", "area", "pehchan", "udyamClass", "age18", "familyReg", "govt", "creditLoan", "iec", "phReg", "dostOwe"];
  var $ = function (id) { return document.getElementById(id); };
  var state = { country: "IN", fields: {}, params: {}, needs: [] }, loadProblem = "";

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  // ---- storage: a damaged copy is kept and named, never silently replaced by an empty form ----
  function load() {
    var raw;
    try { raw = localStorage.getItem(KEY); } catch (e) { loadProblem = "This browser blocks saving, so your answers will not be kept after you close the page."; return; }
    if (raw == null) return;
    try {
      var s = F.parseSaved(raw);
      state.country = s.country; state.fields = s.fields; state.params = s.params; state.needs = s.needs;
    } catch (e) {
      try { localStorage.setItem(KEY + "-damaged", raw); } catch (e2) { /* nothing more we can do */ }
      loadProblem = "Your saved answers could not be read, so the form starts empty. The damaged copy is kept in this browser under \"" + KEY + "-damaged\".";
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); $("saved").textContent = "Saved in this browser."; }
    catch (e) { $("saved").textContent = "Could not save in this browser: your answers will be lost when you close the page."; }
  }

  // ---- read the form ----------------------------------------------------------------------
  function readProfile() {
    var p = { country: state.country, refused: {}, needs: state.needs.slice() }, bad = 0;
    COUNT.forEach(function (id) {
      var r = F.parseAmount($(id).value, 0), err = $("e-" + id);
      err.textContent = r.ok ? "" : r.err;
      $(id).setAttribute("aria-invalid", r.ok ? "false" : "true");
      if (!r.ok) { bad++; p.refused[id] = true; }
      p[id] = r.ok ? r.value : null; // a refused number counts as unanswered, never as zero
    });
    PICK.forEach(function (id) { p[id] = $(id).value; });
    return { p: p, bad: bad };
  }
  function readParams() {
    var o = {}, errs = [];
    D.PARAMS.forEach(function (m) {
      var t = state.params[m.key]; if (t == null) return;
      var r = F.parseParam(m, t);
      if (r.ok) o[m.key] = r.value; else errs.push(r.err + " The sourced figure is used instead.");
    });
    return { o: o, errs: errs };
  }

  // ---- render -------------------------------------------------------------------------------
  var STATUS = { match: ["Matches", "match"], confirm: ["Confirm first", "confirm"], no: ["Does not match", "no"], info: ["Step, not a grant", "info"], closed: ["Closed: do not apply", "closed"] };
  var KIND = { grant: "Grant", loan: "Loan: repay", refundable: "Refundable: repay", inkind: "In kind", training: "Training", registration: "Step", none: "Not checked" };
  function render() {
    var rp = readProfile(), pp = readParams(), now = new Date(); // "today" is taken now, not when the page opened
    var r = F.evaluate(rp.p, pp.o, now);

    var banner = $("banner"); banner.textContent = "";
    var msgs = [];
    if (loadProblem) msgs.push(loadProblem);
    if (rp.bad) msgs.push("A number was not understood (see the red note). It counts as unanswered until you fix it.");
    msgs = msgs.concat(r.errors, pp.errs);
    if (r.changed.length) msgs.push("You changed " + r.changed.length + " sourced figure" + (r.changed.length > 1 ? "s" : "") + ": " + r.changed.map(function (k) { return F.meta(k).label; }).join("; ") + ". Results use your figures.");
    msgs.forEach(function (m) { banner.appendChild(el("p", "warnline", m)); });
    $("summary").textContent = r.summary.text;

    var box = $("results"); box.textContent = "";
    var rank = 0, split = r.summary.filtered && r.results.some(function (x) { return !x.relevant; }), headed = false;
    if (r.summary.filtered) box.appendChild(el("h3", "grouphead", "For what you need"));
    r.results.forEach(function (x) {
      if (split && !x.relevant && !headed) { box.appendChild(el("h3", "grouphead", "Other schemes in this tool")); headed = true; }
      box.appendChild(card(x, x.status === "match" || x.status === "confirm" ? ++rank : null));
    });
  }

  function card(x, rank) {
    var s = x.scheme, a = el("article", "scheme " + STATUS[x.status][1]);
    var h = el("header"); h.appendChild(el("span", "rk", rank ? String(rank) : "·"));
    var t = el("div"); t.appendChild(el("h4", "sname", s.name)); t.appendChild(el("p", "what", s.what)); h.appendChild(t);
    h.appendChild(el("span", "st " + STATUS[x.status][1], x.status === "info" && s.infoLabel ? s.infoLabel : STATUS[x.status][0])); a.appendChild(h);

    var body = el("div", "body");
    if (s.replacedBy) body.appendChild(el("p", "fine", "Use instead: " + D.SCHEMES.filter(function (y) { return y.id === s.replacedBy; })[0].name + "."));
    var dl = el("dl", "facts");
    function row(k, v) { var d = el("div"); d.appendChild(el("dt", null, k)); var dd = el("dd"); if (typeof v === "string") dd.textContent = v; else dd.appendChild(v); d.appendChild(dd); dl.appendChild(d); }
    if (x.benefits.length) {
      var ul = el("ul", "bens");
      x.benefits.forEach(function (b) {
        var li = el("li"); li.appendChild(el("span", "kind k-" + b.kind, KIND[b.kind])); li.appendChild(el("span", null, b.text)); ul.appendChild(li);
      });
      row(x.status === "no" ? "What it gives (you do not match)" : "What it gives", ul);
    }
    var dln = el("span", x.deadline.past ? "past" : null, x.deadline.text); row("Deadline", dln);
    if (x.serves.length) row("Serves", x.serves.map(function (n) { return D.NEEDS[n].toLowerCase(); }).join(", "));
    body.appendChild(dl);
    if (x.checks.length) {
      var cl = el("ul", "conds");
      x.checks.forEach(function (c) {
        var li = el("li", c.ok === true ? "ok" : c.ok === false ? "bad" : "ask");
        li.appendChild(el("span", "mk", c.ok === true ? "✓" : c.ok === false ? "✗" : "?"));
        li.appendChild(el("span", null, c.text)); cl.appendChild(li);
      });
      body.appendChild(cl);
    }
    if (s.apply) {
      body.appendChild(el("h5", null, "How to apply"));
      var ol = el("ol", "apply"); s.apply.forEach(function (st) { ol.appendChild(el("li", null, st)); }); body.appendChild(ol);
    }
    if (s.link) { var p = el("p", "fine"); var ln = el("a", null, "Official or next page: " + s.link.replace(/^https:\/\//, "").replace(/\/$/, "")); ln.href = s.link; ln.rel = "noopener noreferrer"; p.appendChild(ln); body.appendChild(p); }
    var flags = [];
    if (x.unverified.length) flags.push("Uses figures from a news report, not an official notice (" + x.unverified.map(function (k) { return F.meta(k).label.toLowerCase(); }).join(", ") + "): check current rules.");
    else if (x.secondary && s.status !== "closed") flags.push("Part of this card rests on a source that could not be opened or is not official (marked below): check current rules.");
    if (x.changed.length) flags.push("Uses a figure you changed: " + x.changed.map(function (k) { return F.meta(k).label; }).join(", ") + ".");
    if (x.stale) flags.push("These terms were last checked " + x.age + " days ago. Check them again before relying on them.");
    flags.forEach(function (f) { body.appendChild(el("p", "warnline", f)); });

    var src = el("p", "fine src"); src.appendChild(document.createTextNode("Last checked " + F.longDate(s.checked) + ". Sources: "));
    s.srcs.forEach(function (k, i) {
      var q = D.SRC[k], ln = el("a", null, q.title); ln.href = q.url; ln.rel = "noopener noreferrer";
      if (i) src.appendChild(document.createTextNode("; ")); src.appendChild(ln);
      src.appendChild(document.createTextNode(" (" + q.date + (q.kind === "secondary" ? ", not official or not opened" : "") + ")"));
    });
    body.appendChild(src); a.appendChild(body);
    return a;
  }

  // ---- figures panel ------------------------------------------------------------------------------
  function buildParams() {
    var box = $("params"), groups = {};
    box.textContent = "";
    D.PARAMS.forEach(function (m) {
      if (!groups[m.group]) { box.appendChild(el("h3", null, m.group)); groups[m.group] = box.appendChild(el("div", "pgrid")); }
      var f = el("div", "field"), id = "p-" + m.key, lab = el("label", null, m.label + " ");
      lab.htmlFor = id; lab.appendChild(el("span", "hint", { inr: "₹", php: "₱", pct: "%", days: "days", months: "months", years: "years", count: "count" }[m.unit]));
      var inp = el("input"); inp.type = "text"; inp.id = id; inp.inputMode = "decimal"; inp.autocomplete = "off";
      inp.value = state.params[m.key] != null ? state.params[m.key] : F.paramInput(m, m.value);
      var note = el("p", "fine"); note.id = id + "-n"; inp.setAttribute("aria-describedby", note.id);
      function mark() {
        var r = F.parseParam(m, inp.value), changed = r.ok && r.value !== m.value;
        note.textContent = (r.ok ? "= " + F.paramText(m, r.value) + ". " : r.err + " ") + (changed ? "Changed by you; sourced figure " + F.paramText(m, m.value) + ". " : "") +
          (m.verified ? "" : "Check current rules. ") + D.SRC[m.src].title + ", " + D.SRC[m.src].date + ".";
        note.className = "fine" + (!r.ok || changed || !m.verified ? " flag" : "");
      }
      inp.addEventListener("input", function () {
        var r = F.parseParam(m, inp.value);
        if (r.ok && r.value === m.value) delete state.params[m.key]; else state.params[m.key] = inp.value;
        mark(); save(); render();
      });
      mark(); f.appendChild(lab); f.appendChild(inp); f.appendChild(note); groups[m.group].appendChild(f);
    });
  }

  function buildChoices() {
    var sel = $("craft");
    D.CRAFTS.forEach(function (c) { var o = el("option", null, c.label); o.value = c.id; sel.appendChild(o); });
    var box = $("needs");
    Object.keys(D.NEEDS).forEach(function (k) {
      var lab = el("label", "tick"), cb = el("input"); cb.type = "checkbox"; cb.value = k; cb.checked = state.needs.indexOf(k) >= 0;
      cb.addEventListener("change", function () {
        state.needs = Object.keys(D.NEEDS).filter(function (n) { return box.querySelector("input[value=" + n + "]").checked; });
        save(); render();
      });
      lab.appendChild(cb); lab.appendChild(document.createTextNode(" " + D.NEEDS[k])); box.appendChild(lab);
    });
  }

  // ---- country switch: the other country's answers are kept but not used ----------------------
  function setCountry(c) {
    state.country = c;
    document.querySelectorAll("[data-country]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-country") === c)); });
    $("form-IN").hidden = c !== "IN"; $("form-PH").hidden = c !== "PH";
  }

  load();
  buildChoices();
  COUNT.concat(PICK).forEach(function (id) {
    var e = $(id), v = state.fields[id];
    if (typeof v === "string") {
      if (e.tagName === "SELECT" && !Array.prototype.some.call(e.options, function (o) { return o.value === v; })) v = ""; // unknown saved choice: unanswered
      e.value = v;
    }
    e.addEventListener(e.tagName === "SELECT" ? "change" : "input", function () { state.fields[id] = e.value; save(); render(); });
  });
  document.querySelectorAll("[data-country]").forEach(function (b) {
    b.addEventListener("click", function () { setCountry(b.getAttribute("data-country")); save(); render(); });
  });
  $("print").addEventListener("click", function () { window.print(); });
  $("clear").addEventListener("click", function () {
    if (!window.confirm("Clear all your answers on this device? Your changed figures are kept.")) return;
    state.fields = {}; state.needs = [];
    COUNT.concat(PICK).forEach(function (id) { $(id).value = ""; });
    document.querySelectorAll("#needs input").forEach(function (cb) { cb.checked = false; });
    save(); render();
  });
  $("reset-params").addEventListener("click", function () { state.params = {}; buildParams(); save(); render(); });
  $("checked-on").textContent = F.longDate(D.CHECKED);
  setCountry(state.country); buildParams(); render();
})();
