// LS2AllAnimes Scraper for Nuvio / CB Providers
// Multi-Language Anime & Movies (Hindi, Tamil, Telugu, Malayalam, English, Japanese, Bengali)
// Hermes / React Native compatible

var API_BASE = "https://ls2allanimesource-ls2allanimes-api.hf.space";
var TMDB_API_KEY = "1865f43a0549ca50d341dd9ab8b29f49";
var HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36",
  "Accept": "application/json, */*"
};

var LANG_MAP = {
  "hi": "🇮🇳 Hindi",
  "ta": "🇮🇳 Tamil",
  "te": "🇮🇳 Telugu",
  "ml": "🇮🇳 Malayalam",
  "bn": "🇮🇳 Bengali",
  "en": "🇬🇧 English",
  "ja": "🇯🇵 Japanese",
  "Hindi": "🇮🇳 Hindi",
  "Tamil": "🇮🇳 Tamil",
  "Telugu": "🇮🇳 Telugu",
  "Malayalam": "🇮🇳 Malayalam",
  "Bengali": "🇮🇳 Bengali",
  "English": "🇬🇧 English",
  "Japanese": "🇯🇵 Japanese"
};

function fetchJson(url) {
  return Promise.race([
    fetch(url, {
      method: "GET",
      headers: HEADERS,
      signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(8000) : void 0
    }).then(function(res) {
      if (!res || !res.ok) return null;
      return res.json();
    }),
    new Promise(function(resolve) {
      setTimeout(function() { resolve(null); }, 8000);
    })
  ]).catch(function() {
    return null;
  });
}

function formatLangs(langs) {
  if (!Array.isArray(langs) || langs.length === 0) return "🌐 Multi-Audio";
  var out = [];
  for (var i = 0; i < langs.length; i++) {
    var mapped = LANG_MAP[langs[i]] || LANG_MAP[String(langs[i]).toLowerCase()];
    if (mapped && out.indexOf(mapped) === -1) out.push(mapped);
  }
  return out.length > 0 ? out.join(" • ") : "🌐 Multi-Audio";
}

function buildStreamObject(item, mediaTitle, year, seasonNum, episodeNum) {
  if (!item || !item.id) return null;
  var filename = item.name || (mediaTitle + ".mkv");
  var streamUrl = API_BASE + "/stream/" + encodeURIComponent(item.id) + "/" + encodeURIComponent(filename);
  var quality = item.quality || item.label || "1080p";
  var qNorm = /2160|4k/i.test(quality) ? "4K UHD" : (/1080/i.test(quality) ? "1080p FHD" : (/720/i.test(quality) ? "720p HD" : quality));
  var size = item.size || "";
  var langStr = formatLangs(item.languages);
  var epTag = seasonNum && episodeNum ? " • S" + String(seasonNum).padStart(2, "0") + "E" + String(episodeNum).padStart(2, "0") : "";
  var yearTag = year ? " (" + year + ")" : "";

  var nameLine = "LS2AllAnimes • " + qNorm + (Array.isArray(item.languages) && item.languages.length > 1 ? " • 🌐 Multi-Audio" : "");
  var line1 = "🌸 " + mediaTitle + yearTag + epTag + " [" + qNorm + "]";
  var line2 = "📄 " + filename;
  var line3 = "🌐 " + langStr;
  var metaParts = [];
  if (size) metaParts.push("📦 " + size);
  metaParts.push("🔗 LS2AllAnimes");
  var line4 = metaParts.join(" • ");
  var body = [line1, line2, line3, line4].join("\n");

  return {
    name: nameLine,
    title: body,
    description: body,
    url: streamUrl,
    quality: quality,
    size: size,
    type: filename.toLowerCase().indexOf(".mp4") !== -1 ? "mp4" : "mkv",
    provider: "ls2allanimes",
    headers: HEADERS,
    behaviorHints: {
      proxyHeaders: {
        request: HEADERS
      },
      filename: filename
    }
  };
}

function getStreams(tmdbId, mediaType, season, episode) {
  if (!tmdbId) return Promise.resolve([]);
  var cleanId = String(tmdbId).replace(/^tmdb:/i, "").split(":")[0];
  var isTv = mediaType === "tv" || mediaType === "series" || mediaType === "anime";
  var sNum = parseInt(season, 10) || 1;
  var eNum = parseInt(episode, 10) || 1;

  return fetchJson(API_BASE + "/api/id/" + encodeURIComponent(cleanId)).then(function(data) {
    if (data && data.tmdb_id) return data;
    var endpoint = isTv ? "tv" : "movie";
    return fetchJson("https://api.tmdb.org/3/" + endpoint + "/" + encodeURIComponent(cleanId) + "?api_key=" + TMDB_API_KEY).then(function(tmdb) {
      var title = tmdb && (tmdb.name || tmdb.title || tmdb.original_name || tmdb.original_title);
      if (!title) return null;
      return fetchJson(API_BASE + "/api/search/?query=" + encodeURIComponent(title) + "&page=1").then(function(searchRes) {
        var results = searchRes && Array.isArray(searchRes.results) ? searchRes.results : [];
        if (results.length === 0) return null;
        var match = results.find(function(r) {
          return String(r.tmdb_id) === cleanId;
        }) || results[0];
        return fetchJson(API_BASE + "/api/id/" + encodeURIComponent(match.tmdb_id));
      });
    });
  }).then(function(media) {
    if (!media) return [];
    var mediaTitle = media.title || "Anime";
    var year = media.release_year || "";
    var rawItems = [];

    if (Array.isArray(media.seasons) && media.seasons.length > 0) {
      var targetSeason = media.seasons.find(function(s) {
        return Number(s.season_number) === sNum;
      });
      if (targetSeason && Array.isArray(targetSeason.episodes)) {
        var targetEp = targetSeason.episodes.find(function(ep) {
          return Number(ep.episode_number) === eNum;
        });
        if (targetEp && Array.isArray(targetEp.telegram)) {
          rawItems = targetEp.telegram;
        }
      }
    } else if (Array.isArray(media.telegram)) {
      rawItems = media.telegram;
    }

    var streams = [];
    for (var i = 0; i < rawItems.length; i++) {
      var st = buildStreamObject(rawItems[i], mediaTitle, year, isTv ? sNum : null, isTv ? eNum : null);
      if (st) streams.push(st);
    }

    var qOrder = { "4k": 4, "2160p": 4, "1080p": 3, "720p": 2, "480p": 1 };
    streams.sort(function(a, b) {
      var qa = qOrder[String(a.quality || "").toLowerCase()] || 0;
      var qb = qOrder[String(b.quality || "").toLowerCase()] || 0;
      return qb - qa;
    });
    return streams;
  }).catch(function() {
    return [];
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { getStreams: getStreams };
}
if (typeof globalThis !== "undefined") {
  globalThis.getStreams = getStreams;
}
if (typeof global !== "undefined") {
  global.getStreams = getStreams;
}
