/* OAuth Ready — shareable guide page. Renders data/guides.json[<slug>] client-side. */
(function () {
  "use strict";
  var root = document.getElementById("guide");
  if (!root) return;
  var OR = window.OR;
  var slug = new URLSearchParams(location.search).get("g");
  if (!slug) {
    root.innerHTML = '<div class="empty">No guide specified. <a href="index.html">Back to the library</a>.</div>';
    return;
  }

  function ownerPill(o) {
    var label = o === "agent" ? "Agent" : o === "human" ? "You" : "Either";
    return '<span class="owner ' + OR.esc(o) + '">' + label + "</span>";
  }
  function statusPill(s) {
    var cls = s === "verified" ? "verified" : s === "source-backed" ? "source-backed" : s === "community" ? "community" : "unverified";
    var label = s === "verified" ? "Verified" : s === "source-backed" ? "Source-backed" : s === "community" ? "Community-reported" : "Unverified";
    return '<span class="st ' + cls + '">' + label + "</span>";
  }
  function link(url, text) {
    return url ? ' <a href="' + OR.esc(url) + '" target="_blank" rel="noopener">' + OR.esc(text || "Open") + " ↗</a>" : "";
  }

  Promise.all([OR.fetchJSON("data/guides.json"), OR.fetchJSON("data/tiers.json")])
    .then(function (res) {
      var guide = null;
      res[0].guides.forEach(function (g) { if (g.slug === slug) guide = g; });
      var tiers = {};
      res[1].tiers.forEach(function (t) { tiers[t.tier] = t; });
      if (!guide) {
        root.innerHTML = '<div class="empty">No guide called <b>' + OR.esc(slug) + '</b> yet. <a href="request.html">Request it</a> — an agent will research it and generate the guide.</div>';
        return;
      }
      document.title = guide.app_name + " OAuth setup — OAuth Ready";
      var t = tiers[guide.difficulty.tier] || { label: "" };
      var h = "";

      h += '<div class="crumbs"><a href="index.html">Library</a> / ' + OR.esc(guide.category) + "</div>";
      h += "<h1>" + OR.esc(guide.app_name) + "</h1>";
      h += '<p class="sub">' + OR.esc(guide.summary) + "</p>";
      h += '<div class="meta">' + OR.tierPill(guide.difficulty.tier, t.label) + OR.originPill(guide) +
           '<span class="pill gray">Checked ' + OR.esc(guide.last_checked) + "</span></div>";

      h += '<div class="metrics">' +
        '<div class="metric"><div class="k">Difficulty</div><div class="v">Tier ' + guide.difficulty.tier + " — " + OR.esc(t.label) + '</div></div>' +
        '<div class="metric"><div class="k">Hands-on work</div><div class="v">' + OR.esc(guide.time.hands_on) + '</div></div>' +
        '<div class="metric"><div class="k">Approval wait</div><div class="v">' + OR.esc(guide.time.wait) + '</div></div>' +
        '<div class="metric"><div class="k">Realistic total</div><div class="v">' + OR.esc(guide.time.total) + "</div></div>" +
        "</div>";

      if (guide.composio_managed) {
        h += '<div class="notebox"><b>Using Composio?</b> Composio provides a managed OAuth app for <b>' + OR.esc(guide.app_name) +
          "</b> (" + OR.esc(guide.composio_slug || guide.slug.toUpperCase()) + "), so you may not need your own provider app at all. " +
          "Confirm on the <a href='https://docs.composio.dev/toolkits/managed-auth' target='_blank' rel='noopener'>managed OAuth apps list</a>. " +
          "Read on if you need your own branded consent screen, scopes Composio does not request, or a non-Composio stack.</div>";
      }

      h += '<section class="g"><h2>Why it is this hard</h2><p style="margin:0 0 6px;color:var(--ink-2);font-size:14.5px">' + OR.esc(guide.difficulty.why) + "</p>";
      if (guide.difficulty.by_scenario && guide.difficulty.by_scenario.length) {
        h += '<table class="scen"><tr><th>Scenario</th><th>Tier</th><th>Note</th></tr>' +
          guide.difficulty.by_scenario.map(function (s) {
            return "<tr><td>" + OR.esc(s.scenario) + '</td><td><span class="pill t' + s.tier + '"><span class="dot"></span>' + s.tier + "</span></td><td>" + OR.esc(s.note) + "</td></tr>";
          }).join("") + "</table>";
      }
      h += "</section>";

      h += '<section class="g"><h2>Approval</h2><p style="margin:0;color:var(--ink-2);font-size:14.5px">' + OR.esc(guide.approval.review) + "</p></section>";

      h += '<section class="g"><h2>Before you start</h2><ul class="clean">' +
        guide.prerequisites.map(function (p) {
          return "<li>" + OR.esc(p.text) + (p.blocking ? ' <span class="st unverified">blocking</span>' : ' <span class="st source-backed">optional / later</span>') + "</li>";
        }).join("") + "</ul></section>";

      h += '<section class="g"><h2>Steps</h2><ol class="steps">' +
        guide.steps.map(function (s) {
          return "<li><span class='n'></span><div class='body'><div class='t'>" + OR.esc(s.title) + " " + ownerPill(s.owner) + "</div>" +
            '<div class="d">' + OR.esc(s.detail) + link(s.link, "Open") + "</div></div></li>";
        }).join("") + "</ol></section>";

      h += '<section class="g"><h2>Gotchas</h2><ul class="clean">' +
        guide.gotchas.map(function (g) { return "<li>" + OR.esc(g) + "</li>"; }).join("") + "</ul></section>";

      h += '<section class="g"><h2>What an agent can do vs what needs you</h2><div class="split"><div><h3>An agent can</h3><ul class="clean">' +
        guide.agent_split.agent_can.map(function (x) { return "<li>" + OR.esc(x) + "</li>"; }).join("") +
        '</ul></div><div><h3>You must</h3><ul class="clean">' +
        guide.agent_split.human_must.map(function (x) { return "<li>" + OR.esc(x) + "</li>"; }).join("") +
        "</ul></div></div></section>";

      h += '<section class="g"><h2>Evidence</h2>' +
        '<p style="margin:0 0 10px;color:var(--ink-3);font-size:13px">Every load-bearing claim carries a source and a status. Unverified means we could not confirm it from an official source; treat it as a lead, not a fact.</p>' +
        '<table class="evid"><tr><th>Claim</th><th>Source</th><th>Status</th><th>Checked</th></tr>' +
        guide.evidence.map(function (e) {
          return "<tr><td>" + OR.esc(e.claim) + "</td><td>" + (e.source_url ? '<a href="' + OR.esc(e.source_url) + '" target="_blank" rel="noopener">' + OR.esc((e.source_type || "source")) + " ↗</a>" : OR.esc(e.source_type || "—")) +
            "</td><td>" + statusPill(e.status) + "</td><td class='mono'>" + OR.esc(e.checked_at) + "</td></tr>";
        }).join("") + "</table></section>";

      h += '<div class="gfoot"><span>' + OR.esc(guide.origin.note) + "</span>" +
        '<button class="btn ghost" id="copylink" type="button">Copy link to this guide</button>' +
        '<a class="btn ghost" href="' + OR.esc(guide.console) + '" target="_blank" rel="noopener">Open the ' + OR.esc(guide.app_name) + " console ↗</a></div>";

      root.innerHTML = h;
      var btn = document.getElementById("copylink");
      btn.addEventListener("click", function () {
        navigator.clipboard.writeText(location.href).then(function () {
          btn.textContent = "Copied";
          setTimeout(function () { btn.textContent = "Copy link to this guide"; }, 1600);
        });
      });
    })
    .catch(function (err) {
      root.innerHTML = '<div class="empty">Could not load this guide: ' + OR.esc(err.message) + "</div>";
    });
})();
