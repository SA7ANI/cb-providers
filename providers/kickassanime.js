var KAA_BASE = "https://kaa.al";
var KAA_HLS_BASE = "https://hls.krussdomi.com/manifest";
var TMDB_API_KEY = "1865f43a0549ca50d341dd9ab8b29f49";
var CINEMETA_URL = "https://v3-cinemeta.strem.io/meta";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function formatCholeCard(opt) {
  var raw = [opt.filename || "", opt.rawText || "", opt.server || "", opt.quality || "", opt.size || "", opt.title || ""].join(" ");
  var text = raw.trim();
  var res = "1080p FHD";
  var qCheck = opt.quality ? String(opt.quality).trim() : "";
  if (/\b(?:2160p|4k|uhd)\b/i.test(qCheck) || /\b(?:2160p|4k|uhd)\b/i.test(text)) res = "4K UHD";
  else if (/\b(?:1080p|fhd)\b/i.test(qCheck) || /\b(?:1080p|fhd)\b/i.test(text)) res = "1080p FHD";
  else if (/\b(?:720p|hd)\b/i.test(qCheck) || /\b(?:720p|hd)\b/i.test(text)) res = "720p HD";
  else if (/\b(?:480p|sd)\b/i.test(qCheck) || /\b(?:480p|sd)\b/i.test(text)) res = "480p";

  var isHls = /\bm3u8\b|hls/i.test(text) || opt.type === "m3u8";
  var isDub = /\b(dub|dubbed|english|en-us)\b/i.test(text);
  var lang = isDub ? "English Dub" : "Japanese Sub";
  var srv = opt.server || "KAA";
  var badge = [res, isHls ? "HLS" : "", lang].filter(Boolean).join(" \u2022 ");
  return {
    name: opt.title ? `${opt.title} [${badge}]` : `KickAssAnime (${srv}) [${badge}]`,
    description: `${srv} \u2022 ${badge}`,
    quality: res.split(" ")[0]
  };
}

async function fetchJson(url, options = {}) {
  var headers = Object.assign({
    "User-Agent": UA,
    "Accept": "application/json, text/plain, */*",
    "Accept-Language": "en-US,en;q=0.9"
  }, options.headers || {});
  var opts = Object.assign({}, options, { headers });
  if (!opts.signal && typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function") {
    opts.signal = AbortSignal.timeout(10000);
  }
  var res = await fetch(url, opts);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
  return res.json();
}

function normTitle(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function titleScore(queryTitles, candidateTitles) {
  var best = 0;
  for (var qt of queryTitles) {
    var qn = normTitle(qt);
    if (!qn) continue;
    var qWords = new Set(qn.split(" ").filter(Boolean));
    for (var ct of candidateTitles) {
      var cn = normTitle(ct);
      if (!cn) continue;
      if (qn === cn) return 1.0;
      if (cn.includes(qn) || qn.includes(cn)) {
        var ratio = Math.min(qn.length, cn.length) / Math.max(qn.length, cn.length);
        if (ratio * 0.92 > best) best = ratio * 0.92;
      }
      var cWords = new Set(cn.split(" ").filter(Boolean));
      var inter = 0;
      qWords.forEach(function (w) { if (cWords.has(w)) inter++; });
      var union = qWords.size + cWords.size - inter;
      var jaccard = union > 0 ? inter / union : 0;
      if (jaccard * 0.85 > best) best = jaccard * 0.85;
    }
  }
  return best;
}

async function resolveMetadata(tmdbId, mediaType) {
  var idStr = String(tmdbId || "").trim();
  var endpoint = mediaType === "movie" ? "movie" : "tv";
  var titles = [];
  var year = null;

  if (/^\d+$/.test(idStr)) {
    try {
      var data = await fetchJson(`https://api.tmdb.org/3/${endpoint}/${idStr}?api_key=${TMDB_API_KEY}`);
      if (data.title) titles.push(data.title);
      if (data.name) titles.push(data.name);
      if (data.original_title && !/[\u3000-\u9fff]/.test(data.original_title)) titles.push(data.original_title);
      if (data.original_name && !/[\u3000-\u9fff]/.test(data.original_name)) titles.push(data.original_name);
      var dStr = data.release_date || data.first_air_date || "";
      var ym = dStr.match(/\d{4}/);
      if (ym) year = Number(ym[0]);
    } catch (_) {}
  } else if (idStr.startsWith("tt")) {
    try {
      var cType = mediaType === "movie" ? "movie" : "series";
      var cm = await fetchJson(`${CINEMETA_URL}/${cType}/${idStr}.json`);
      if (cm && cm.meta) {
        if (cm.meta.name) titles.push(cm.meta.name);
        if (cm.meta.year) year = Number(String(cm.meta.year).slice(0, 4));
      }
    } catch (_) {}
  }

  return {
    titles: Array.from(new Set(titles.filter(Boolean))),
    year
  };
}

async function kaaSearch(query) {
  try {
    var data = await fetchJson(`${KAA_BASE}/api/fsearch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page: 1, query })
    });
    return Array.isArray(data && data.result) ? data.result : [];
  } catch (_) {
    return [];
  }
}

async function getStreams(tmdbId, mediaType = "tv", season = 1, episode = 1) {
  try {
    var meta = await resolveMetadata(tmdbId, mediaType);
    if (!meta.titles.length) return [];

    var queries = [];
    for (var t of meta.titles.slice(0, 3)) {
      var clean = t.replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();
      if (clean.length >= 2) queries.push(clean);
      var words = clean.split(" ");
      if (words.length > 3) queries.push(words.slice(0, 3).join(" "));
    }
    queries = Array.from(new Set(queries)).slice(0, 4);

    var candidates = new Map();
    await Promise.all(queries.map(async function (q) {
      var res = await kaaSearch(q);
      for (var r of res) {
        if (r && r.slug && !candidates.has(r.slug)) candidates.set(r.slug, r);
      }
    }));

    if (!candidates.size) return [];

    var best = null;
    var bestScore = 0;
    candidates.forEach(function (c) {
      var s = titleScore(meta.titles, [c.title_en, c.title, c.slug]);
      if (meta.year && c.year) {
        var diff = Math.abs(meta.year - Number(c.year));
        if (diff === 0) s *= 1.15;
        else if (diff > 2) s *= 0.7;
      }
      if (mediaType === "movie" && String(c.type || "").toLowerCase() !== "movie") s *= 0.4;
      if (mediaType !== "movie" && String(c.type || "").toLowerCase() === "movie") s *= 0.4;
      if (s > bestScore) {
        bestScore = s;
        best = c;
      }
    });

    if (!best || bestScore < 0.45) return [];

    var showInfo = await fetchJson(`${KAA_BASE}/api/show/${best.slug}`);
    var targetEp = Number(episode) || 1;
    var epSlug = null;

    if (String(showInfo && showInfo.type || "").toLowerCase() === "movie" || mediaType === "movie") {
      var wm = String(showInfo && showInfo.watch_uri || "").match(/\/(ep-\d+-[a-f0-9]+)$/i);
      if (wm) epSlug = wm[1];
    }

    if (!epSlug) {
      var locales = Array.isArray(showInfo && showInfo.locales) ? showInfo.locales : [];
      var lang = locales.includes("ja-JP") ? "ja-JP" : (locales[0] || "ja-JP");
      var epPage = await fetchJson(`${KAA_BASE}/api/show/${best.slug}/episodes?ep=${targetEp}&lang=${encodeURIComponent(lang)}`);
      var eps = Array.isArray(epPage && epPage.result) ? epPage.result : [];
      var found = eps.find(function (e) { return Number(e.episode_number) === targetEp; });
      if (!found && Array.isArray(epPage && epPage.pages)) {
        for (var pg of epPage.pages) {
          if (Array.isArray(pg.eps) && pg.eps.includes(targetEp)) {
            var p2 = await fetchJson(`${KAA_BASE}/api/show/${best.slug}/episodes?ep=${pg.eps[0]}&lang=${encodeURIComponent(lang)}`);
            found = (p2 && p2.result || []).find(function (e) { return Number(e.episode_number) === targetEp; });
            if (found) break;
          }
        }
      }
      if (found && found.slug) epSlug = `ep-${found.episode_number}-${found.slug}`;
    }

    if (!epSlug) return [];

    var epData = await fetchJson(`${KAA_BASE}/api/show/${best.slug}/episode/${epSlug}`);
    var servers = Array.isArray(epData && epData.servers) ? epData.servers : [];
    if (!servers.length) return [];

    var streams = [];
    var seenUrls = new Set();
    var displayTitle = best.title_en || best.title || meta.titles[0];

    for (var srv of servers) {
      if (!srv || !srv.src) continue;
      if (/[?&]type=dash\b/i.test(String(srv.src))) continue;
      var idMatch = String(srv.src).match(/[?&]id=([^&]+)/);
      if (!idMatch) continue;
      var streamUrl = `${KAA_HLS_BASE}/${idMatch[1]}/master.m3u8`;
      if (seenUrls.has(streamUrl)) continue;
      seenUrls.add(streamUrl);

      var srvName = srv.name || srv.shortName || "KickAssAnime";
      var card = formatCholeCard({
        title: `${displayTitle}${mediaType !== "movie" ? ` S${String(season || 1).padStart(2, "0")}E${String(targetEp).padStart(2, "0")}` : ""}`,
        server: srvName,
        quality: "1080p",
        type: "m3u8",
        rawText: srv.src
      });
      var hdrs = { Referer: "https://krussdomi.com/" };
      streams.push({
        name: card.name,
        description: card.description,
        title: card.name,
        url: streamUrl,
        quality: card.quality,
        type: "m3u8",
        headers: hdrs,
        behaviorHints: {
          notWebReady: false,
          proxyHeaders: { request: hdrs }
        },
        provider: "kickassanime"
      });
    }

    return streams;
  } catch (err) {
    console.error("[KickAssAnime] Error:", err && err.message ? err.message : err);
    return [];
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { getStreams };
}
if (typeof globalThis !== "undefined") {
  globalThis.getStreams = getStreams;
}
if (typeof global !== "undefined") {
  global.getStreams = getStreams;
}
