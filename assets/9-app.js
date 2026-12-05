/* OAuth Ready — shared helpers + library page rendering. No build step, no dependencies. */
(function () {
  "use strict";

  window.OR = {
    fetchJSON: function (path) {
      return fetch(path, { cache: "no-cache" }).then(function (r) {
        if (!r.ok) throw new Error("Failed to load " + path + " (" + r.status + ")");
        return r.json();
      });
    },
    esc: function (s) {
      return String(s == null ? "" : s)
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    },
    tierPill: function (tier, label) {
      return '<span class="pill t' + tier + '"><span class="dot"></span>' +
        "Tier " + tier + " · " + window.OR.esc(label) + "</span>";
    },
    originPill: function (guide) {
      if (guide.origin && guide.origin.type === "ai-generated" && guide.reviewed_by !== "author") {
        return '<span class="pill ai">AI-generated · awaiting review</span>';
      }
      return '<span class="pill gray">Researched + reviewed</span>';
    }
  };

  var grid = document.getElementById("cards");
  if (!grid) return; // not the library page

  var search = document.getElementById("q");
  var chips = document.getElementById("chips");
  var count = document.getElementById("count");
  var state = { q: "", tier: 0, guides: [], tiers: {} };

  function render() {
    var q = state.q.trim().toLowerCase();
    var shown = state.guides.filter(function (g) {
      if (state.tier && g.difficulty.tier !== state.tier) return false;
      if (!q) return true;
      var hay = [g.app_name, g.category, g.summary, g.slug].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    count.textContent = shown.length + (shown.length === 1 ? " guide" : " guides");
    if (!shown.length) {
      grid.innerHTML = '<div class="empty">No guide matches. <a href="request.html">Request one</a> — an agent researches the app and generates the guide in a few minutes.</div>';
      return;
    }
    grid.innerHTML = shown.map(function (g) {
      var t = state.tiers[g.difficulty.tier] || { label: "" };
      return '<a class="card" href="guide.html?g=' + encodeURIComponent(g.slug) + '">' +
        '<div class="top"><h3>' + window.OR.esc(g.app_name) + '</h3><span class="cat">' + window.OR.esc(g.category) + "</span></div>" +
        "<p>" + window.OR.esc(g.summary) + "</p>" +
        '<div class="meta">' + window.OR.tierPill(g.difficulty.tier, t.label) + window.OR.originPill(g) + "</div>" +
        '<div class="time">Hands-on: ' + window.OR.esc(g.time.hands_on) + " · Wait: " + window.OR.esc(g.time.wait) + "</div>" +
        "</a>";
    }).join("");
  }

  Promise.all([window.OR.fetchJSON("data/guides.json"), window.OR.fetchJSON("data/tiers.json")])
    .then(function (res) {
      var guides = res[0].guides.slice().sort(function (a, b) {
        return a.difficulty.tier - b.difficulty.tier || a.app_name.localeCompare(b.app_name);
      });
      var tiers = {};
      res[1].tiers.forEach(function (t) { tiers[t.tier] = t; });
      state.guides = guides;
      state.tiers = tiers;

      var all = [{ tier: 0, label: "All" }].concat(res[1].tiers.map(function (t) {
        return { tier: t.tier, label: "Tier " + t.tier };
      }));
      chips.innerHTML = all.map(function (t) {
        return '<button class="chip' + (t.tier === 0 ? " active" : "") + '" data-tier="' + t.tier + '">' + t.label + "</button>";
      }).join("");
      chips.addEventListener("click", function (e) {
        var b = e.target.closest(".chip");
        if (!b) return;
        state.tier = parseInt(b.getAttribute("data-tier"), 10);
        chips.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("active", c === b); });
        render();
      });
      search.addEventListener("input", function () { state.q = search.value; render(); });
      render();
    })
    .catch(function (err) {
      grid.innerHTML = '<div class="empty">Could not load the guide library: ' + window.OR.esc(err.message) + "</div>";
    });
})();
