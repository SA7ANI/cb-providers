var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};
const TMDB_API_KEYS = [
  "1865f43a0549ca50d341dd9ab8b29f49",
  "439c478a771f35c05022f9feabcca01c",
  "8265bd1679663a7ea12ac168da84d2e8"
];
if (typeof AbortSignal !== "undefined" && !AbortSignal.timeout) {
  AbortSignal.timeout = function(ms) {
    var controller = new AbortController();
    setTimeout(function() {
      try {
        controller.abort();
      } catch (_) {
      }
    }, ms);
    return controller.signal;
  };
}
const DOMAINS_URL = "https://cdn.jsdelivr.net/gh/phisher98/TVVVV@main/domains.json";
let BASE_URL = "https://toonstream.us";
const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Referer": "https://toonstream.us/"
};
let domainCacheTimestamp = 0;
function fetchAndUpdateDomain() {
  return __async(this, null, function* () {
    const now = Date.now();
    if (now - domainCacheTimestamp < 4 * 60 * 60 * 1e3)
      return;
    try {
      const res = yield fetch(DOMAINS_URL, {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }
      });
      if (res.ok) {
        const data = yield res.json();
        if (data && data.toonstream) {
          BASE_URL = data.toonstream;
          HEADERS["Referer"] = `${BASE_URL}/`;
          domainCacheTimestamp = now;
        }
      }
    } catch (_) {
    }
  });
}
function formatCholeCard(opt) {
  var raw = [opt.filename || "", opt.rawText || "", opt.server || "", opt.quality || "", opt.size || "", opt.title || ""].join(" ");
  var text = raw.trim();
  var res = "";
  var qCheck = opt.quality ? String(opt.quality).trim() : "";
  if (/\b(?:2160p|4k|uhd)\b/i.test(qCheck) || /\b(?:2160p|4k|uhd)\b/i.test(text))
    res = "4K UHD";
  else if (/\b(?:1080p|fhd)\b/i.test(qCheck) || /\b(?:1080p|fhd)\b/i.test(text))
    res = "1080p FHD";
  else if (/\b(?:720p|hd)\b/i.test(qCheck) || /\b(?:720p|hd)\b/i.test(text))
    res = "720p HD";
  else if (/\b(?:480p|sd)\b/i.test(qCheck) || /\b(?:480p|sd)\b/i.test(text))
    res = "480p SD";
  else
    res = "1080p FHD";
  var source = "WEB-DL";
  if (/\bremux\b/i.test(text))
    source = "REMUX";
  else if (/\bbluray|blu-ray\b/i.test(text))
    source = "BluRay";
  else if (/\bweb-?dl|webrip\b/i.test(text))
    source = "WEB-DL";
  else if (/\bhdtv\b/i.test(text))
    source = "HDTV";
  var codecs = [];
  if (/\b(?:hevc|x265|h\.?265)\b/i.test(text))
    codecs.push("HEVC");
  else if (/\b(?:avc|x264|h\.?264)\b/i.test(text))
    codecs.push("AVC");
  else
    codecs.push("AVC");
  var hdr = [];
  if (/\b(?:dolby\s*vision|dv)\b/i.test(text))
    hdr.push("Dolby Vision");
  if (/\bhdr10\+\b/i.test(text))
    hdr.push("HDR10+");
  else if (/\b(?:hdr10|hdr)\b/i.test(text))
    hdr.push("HDR");
  var audio = [];
  if (/\b(?:atmos|ddpa)\b/i.test(text))
    audio.push("Dolby Atmos 5.1");
  else if (/\btruehd\b/i.test(text))
    audio.push("TrueHD 5.1");
  else if (/\bdts-?hd(?:\s*ma)?\b/i.test(text))
    audio.push("DTS-HD MA 5.1");
  else if (/\bdts\b/i.test(text))
    audio.push("DTS 5.1");
  else if (/\b(?:ddp|dd\+|eac3)\b/i.test(text))
    audio.push("DDP 5.1");
  else if (/\b(?:dd|ac3)\b/i.test(text))
    audio.push("DD 5.1");
  else
    audio.push("AAC");
  var langs = [];
  if (/\b(?:hindi|hin)\b/i.test(text))
    langs.push("\u{1F1EE}\u{1F1F3} Hindi");
  if (/\b(?:tamil|tam)\b/i.test(text))
    langs.push("\u{1F1EE}\u{1F1F3} Tamil");
  if (/\b(?:telugu|tel)\b/i.test(text))
    langs.push("\u{1F1EE}\u{1F1F3} Telugu");
  if (/\b(?:english|eng)\b/i.test(text))
    langs.push("\u{1F1EC}\u{1F1E7} English");
  if (/\b(?:japanese|jap|jpn)\b/i.test(text))
    langs.push("\u{1F1EF}\u{1F1F5} Japanese");
  if (/\bdual[- ]?audio\b/i.test(text))
    langs.push("\u{1F310} Dual-Audio");
  if (/\bmulti[- ]?audio\b/i.test(text))
    langs.push("\u{1F310} Multi-Audio");
  if (langs.length === 0)
    langs.push("\u{1F1EE}\u{1F1F3} Hindi");
  var uniqueLangs = Array.from(new Set(langs));
  var sizeMatch = text.match(/(?:💾\s*|\[|\b)([0-9.]+\s*[GM]B)(?:\]|\b)/i);
  var rawSize = opt.size || (sizeMatch ? sizeMatch[1] : "");
  var size = rawSize ? rawSize.replace(/([0-9.]+)\s*([GM]B)/i, "$1 $2").toUpperCase() : "";
  var server = opt.server || "ToonStream";
  var provider = opt.provider || "ToonStream";
  var filename = (opt.filename || "").trim();
  if (!filename || filename === opt.title) {
    var baseTitle = (opt.title || "Video").replace(/[^a-zA-Z0-9]+/g, ".");
    var yr = opt.year ? "." + opt.year : "";
    var se = opt.season && opt.episode ? ".S" + String(opt.season).padStart(2, "0") + "E" + String(opt.episode).padStart(2, "0") : "";
    var r = res ? "." + res.replace(/\s+/g, ".") : "";
    var s = source ? "." + source : "";
    var c = codecs.length ? "." + codecs.join(".") : "";
    var a = audio.length ? "." + audio[0].replace(/[^a-zA-Z0-9]+/g, ".") : "";
    var g = "-" + provider;
    filename = baseTitle + yr + se + r + s + c + a + g + ".mkv";
  }
  var specTags = [res, source].concat(codecs).filter(Boolean);
  var seasonEp = opt.season && opt.episode ? " \u2022 S" + String(opt.season).padStart(2, "0") + "E" + String(opt.episode).padStart(2, "0") : "";
  var line1 = "\u{1F3AC} " + (opt.title || "Unknown") + (opt.year ? " (" + opt.year + ")" : "") + seasonEp + (specTags.length ? " [" + specTags.join(" \u2022 ") + "]" : "");
  var line2 = "\u{1F4C4} " + filename;
  var av = hdr.concat(audio);
  var line3 = av.length ? "\u{1F48E} " + av.join(" \u2022 ") : "";
  var line4 = uniqueLangs.length ? "\u{1F310} " + uniqueLangs.join(" \u2022 ") : "";
  var metaArr = [];
  if (size)
    metaArr.push("\u{1F4E6} " + size);
  if (server)
    metaArr.push("\u{1F3F7}\uFE0F " + server);
  metaArr.push("\u{1F517} " + provider);
  var line5 = metaArr.join(" \u2022 ");
  var body = [line1, line2, line3, line4, line5].filter(Boolean).join(" ");
  var qualitySlug = "1080p";
  if (res.indexOf("4K") !== -1 || res.indexOf("2160") !== -1)
    qualitySlug = "4k";
  else if (res.indexOf("1080") !== -1)
    qualitySlug = "1080p";
  else if (res.indexOf("720") !== -1)
    qualitySlug = "720p";
  else if (res.indexOf("480") !== -1)
    qualitySlug = "480p";
  return {
    name: body,
    description: body,
    title: body,
    quality: qualitySlug,
    size: size || "Direct",
    provider: provider.toLowerCase()
  };
}
function httpGet(_0) {
  return __async(this, arguments, function* (url, options = {}) {
    const headers = options.headers || {};
    const timeout = options.timeout || 8e3;
    if (typeof axios !== "undefined" && axios && axios.get) {
      try {
        const res = yield axios.get(url, { headers, timeout });
        return res.data;
      } catch (_) {
      }
    }
    if (typeof require === "function") {
      try {
        const ax = require("axios");
        if (ax && ax.get) {
          const res = yield ax.get(url, { headers, timeout });
          return res.data;
        }
      } catch (_) {
      }
    }
    if (typeof fetch === "function") {
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), timeout) : null;
      try {
        const res = yield fetch(url, {
          method: "GET",
          headers,
          signal: controller ? controller.signal : void 0
        });
        if (timer)
          clearTimeout(timer);
        const text = yield res.text();
        try {
          return JSON.parse(text);
        } catch (_) {
          return text;
        }
      } catch (e) {
        if (timer)
          clearTimeout(timer);
        throw e;
      }
    }
    throw new Error("No HTTP client available");
  });
}
function unpack(packed) {
  const match = packed.match(/eval\(function\(p,a,c,k,e,[rd]\)\{.*return p\}\('(.*)',(\d+),(\d+),'(.*)'\.split\('\|'\)/s);
  if (!match)
    return null;
  let [, p, a, c, k] = match;
  a = parseInt(a, 10);
  c = parseInt(c, 10);
  k = k.split("|");
  while (c--) {
    if (k[c]) {
      p = p.replace(new RegExp("\\b" + c.toString(a) + "\\b", "g"), k[c]);
    }
  }
  return p;
}
function extractRubyM3u8(rubyEmbedUrl) {
  return __async(this, null, function* () {
    try {
      const codeMatch = rubyEmbedUrl.match(/(?:embed-|\/e\/)([a-zA-Z0-9]+)/);
      if (!codeMatch)
        return null;
      const code = codeMatch[1];
      const res = yield fetch("https://rubystm.com/dl", {
        method: "POST",
        headers: {
          "User-Agent": HEADERS["User-Agent"],
          "Content-Type": "application/x-www-form-urlencoded",
          "Referer": rubyEmbedUrl
        },
        body: new URLSearchParams({
          op: "embed",
          file_code: code,
          auto: "1",
          referer: "https://toonstream.us/"
        }),
        signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(6e3) : void 0
      });
      const html = yield res.text();
      const unpacked = unpack(html);
      const m3u8Match = unpacked ? unpacked.match(/https?:\/\/[^"'\s]+\.m3u8[^"'\s]*/i) : null;
      return m3u8Match ? m3u8Match[0] : null;
    } catch (_) {
      return null;
    }
  });
}
function getMediaMeta(id, mediaType = "tv") {
  return __async(this, null, function* () {
    const isImdb = typeof id === "string" && id.startsWith("tt");
    const stremioType = mediaType === "tv" || mediaType === "series" ? "series" : "movie";
    if (isImdb) {
      try {
        const d = yield httpGet(`https://v3-cinemeta.strem.io/meta/${stremioType}/${id}.json`);
        if (d && d.meta && d.meta.name) {
          return {
            imdbId: id,
            title: d.meta.name,
            year: d.meta.year || ""
          };
        }
      } catch (_) {
      }
    }
    const endpoint = mediaType === "movie" ? "movie" : "tv";
    for (const key of TMDB_API_KEYS) {
      try {
        const url = `https://api.tmdb.org/3/${endpoint}/${id}?api_key=${key}`;
        const data = yield httpGet(url, {
          headers: { "User-Agent": "Mozilla/5.0" },
          timeout: 8e3
        });
        if (data) {
          const title = data.name || data.title || data.original_name || data.original_title || "";
          const year = (data.first_air_date || data.release_date || "").split("-")[0];
          if (title) {
            return { imdbId: isImdb ? id : null, title, year };
          }
        }
      } catch (_) {
      }
    }
    return { imdbId: isImdb ? id : null, title: "", year: "" };
  });
}
let cachedToonCookie = "";
let toonCookieExpires = 0;
function getAccessCookie() {
  return __async(this, null, function* () {
    const now = Date.now();
    if (cachedToonCookie && now < toonCookieExpires)
      return cachedToonCookie;
    try {
      const res = yield fetch(`${BASE_URL}/api/access/ads/verify`, {
        method: "POST",
        headers: {
          "User-Agent": HEADERS["User-Agent"],
          "Content-Type": "application/json",
          "Referer": `${BASE_URL}/home`
        },
        body: JSON.stringify({ returnTo: "/home" })
      });
      if (res.ok) {
        const cookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [res.headers.get("set-cookie")];
        if (cookies && cookies.length) {
          cachedToonCookie = cookies.filter(Boolean).map((c) => c.split(";")[0]).join("; ");
          toonCookieExpires = now + 4 * 60 * 60 * 1e3;
          return cachedToonCookie;
        }
      }
    } catch (_) {
    }
    return "";
  });
}
function getStreams(tmdbId, mediaType = "tv", season = 1, episode = 1) {
  return __async(this, null, function* () {
    try {
      yield fetchAndUpdateDomain();
      const isTv = mediaType === "tv" || mediaType === "series" || mediaType === "anime";
      const sNum = parseInt(season, 10) || 1;
      const epNum = parseInt(episode, 10) || 1;
      const meta = yield getMediaMeta(tmdbId, isTv ? "tv" : "movie");
      if (!meta || !meta.title)
        return [];
      const cookie = yield getAccessCookie();
      const reqHeaders = Object.assign({}, HEADERS, cookie ? { Cookie: cookie } : {});
      let targetUrl = "";
      try {
        const searchJson = yield httpGet(`${BASE_URL}/search/all?q=${encodeURIComponent(meta.title.toLowerCase())}`, { headers: reqHeaders, timeout: 6e3 });
        if (searchJson && Array.isArray(searchJson.data) && searchJson.data.length > 0) {
          const typeMatch = isTv ? searchJson.data.find((d) => d.type === "series") : searchJson.data.find((d) => d.type === "movie");
          const chosen = typeMatch || searchJson.data[0];
          if (chosen && chosen.url) {
            targetUrl = chosen.url.startsWith("http") ? chosen.url : `${BASE_URL}${chosen.url}`;
          }
        }
      } catch (_) {
      }
      if (!targetUrl) {
        const cleanWords = (meta.title || "").replace(/[^a-zA-Z0-9 ]+/g, " ").trim().split(/\s+/);
        if (cleanWords.length > 1) {
          try {
            const searchJson2 = yield httpGet(`${BASE_URL}/search/all?q=${encodeURIComponent(cleanWords.slice(0, 2).join(" ").toLowerCase())}`, { headers: reqHeaders, timeout: 6e3 });
            if (searchJson2 && Array.isArray(searchJson2.data) && searchJson2.data.length > 0) {
              const typeMatch = isTv ? searchJson2.data.find((d) => d.type === "series") : searchJson2.data.find((d) => d.type === "movie");
              const chosen = typeMatch || searchJson2.data[0];
              if (chosen && chosen.url) {
                targetUrl = chosen.url.startsWith("http") ? chosen.url : `${BASE_URL}${chosen.url}`;
              }
            }
          } catch (_) {
          }
        }
      }
      if (isTv && targetUrl) {
        let seriesHtml = "";
        try {
          const contentUrl = targetUrl.replace(/^https?:\/\/[^/]+/, "https://tooniboy.xyz");
          seriesHtml = yield httpGet(contentUrl, { headers: reqHeaders, timeout: 8e3 });
        } catch (_) {
        }
        if (seriesHtml) {
          const epRegex = new RegExp(`href="(\\/episode\\/[^"]+-${sNum}x${epNum}\\/?)"`, "i");
          const epMatch = seriesHtml.match(epRegex);
          if (epMatch) {
            targetUrl = `https://tooniboy.xyz${epMatch[1]}`;
          }
        }
      }
      if (!targetUrl)
        return [];
      const contentTargetUrl = targetUrl.replace(/^https?:\/\/[^/]+/, "https://tooniboy.xyz");
      let pageHtml = "";
      try {
        pageHtml = yield httpGet(contentTargetUrl, { headers: Object.assign({}, reqHeaders, { Referer: `${BASE_URL}/` }), timeout: 8e3 });
      } catch (_) {
        return [];
      }
      if (!pageHtml || typeof pageHtml !== "string")
        return [];
      if (pageHtml.includes("24-Hour Access Redirect System")) {
        cachedToonCookie = "";
        const freshCookie = yield getAccessCookie();
        const retryHeaders = Object.assign({}, HEADERS, freshCookie ? { Cookie: freshCookie } : {});
        try {
          pageHtml = yield httpGet(targetUrl, { headers: retryHeaders, timeout: 8e3 });
        } catch (_) {
        }
      }
      if (!pageHtml || typeof pageHtml !== "string")
        return [];
      const iframeRegex = /<iframe[^>]+(?:src|data-src)="([^"]+)"/gi;
      const iframeMatches = [...pageHtml.matchAll(iframeRegex)];
      const streams = [];
      const seInfo = isTv ? ` \u2022 S${String(sNum).padStart(2, "0")}E${String(epNum).padStart(2, "0")}` : "";
      for (const m of iframeMatches) {
        const rawUrl = m[1].trim();
        if (!rawUrl.startsWith("http") || rawUrl.includes("youtube.com"))
          continue;
        if (rawUrl.includes("ravok.buzz") && rawUrl.includes("/video/")) {
          try {
            const hashMatch = rawUrl.match(/\/video\/([a-zA-Z0-9]+)/);
            if (hashMatch) {
              const hash = hashMatch[1];
              const zRes = yield fetch(`https://ravok.buzz/player/index.php?data=${hash}&do=getVideo`, {
                method: "POST",
                headers: {
                  "User-Agent": HEADERS["User-Agent"],
                  "X-Requested-With": "XMLHttpRequest",
                  "Content-Type": "application/x-www-form-urlencoded",
                  "Referer": rawUrl
                },
                body: `hash=${hash}&r=${encodeURIComponent("https://tooniboy.xyz/")}`,
                signal: AbortSignal.timeout(6e3)
              });
              if (zRes.ok) {
                const zData = yield zRes.json();
                const zUrl = zData && (zData.securedLink || zData.videoSource);
                if (zUrl) {
                  const cardHls = formatCholeCard({
                    title: meta.title,
                    year: meta.year,
                    season: isTv ? sNum : null,
                    episode: isTv ? epNum : null,
                    quality: "1080p",
                    server: "Ravok [Direct HLS]",
                    rawText: `${meta.title} 1080p Ravok Direct HLS Hindi Dubbed Multi-Audio`,
                    provider: "ToonStream"
                  });
                  const streamHeaders = {
                    "User-Agent": HEADERS["User-Agent"],
                    "Referer": "https://ravok.buzz/"
                  };
                  streams.push(Object.assign({}, cardHls, {
                    url: zUrl,
                    headers: streamHeaders,
                    behaviorHints: { proxyHeaders: { request: streamHeaders } }
                  }));
                }
              }
            }
          } catch (_) {
          }
        } else if (rawUrl.includes("abyssplayer.com") || rawUrl.includes("short.icu")) {
          try {
            const cleanUrl = rawUrl.replace("https://short.icu", "https://abyssplayer.com");
            const abRes = yield fetch(cleanUrl, {
              headers: { "User-Agent": HEADERS["User-Agent"], "Origin": "https://playhydrax.com", "Referer": "https://playhydrax.com/" },
              signal: AbortSignal.timeout(6e3)
            });
            if (abRes.ok) {
              const abHtml = yield abRes.text();
              const mDatas = abHtml.match(/const\s+datas\s*=\s*"([^"]*)"/);
              if (mDatas && mDatas[1]) {
                const decRes = yield fetch("https://enc-dec.app/api/dec-abyss", {
                  method: "POST",
                  headers: { "User-Agent": HEADERS["User-Agent"], "Content-Type": "application/json" },
                  body: JSON.stringify({ text: mDatas[1] }),
                  signal: AbortSignal.timeout(6e3)
                });
                if (decRes.ok) {
                  const decData = yield decRes.json();
                  const sources = decData && decData.result && decData.result.sources || [];
                  for (const ds of sources) {
                    if (!ds.url)
                      continue;
                    const cardAb = formatCholeCard({
                      title: meta.title,
                      year: meta.year,
                      season: isTv ? sNum : null,
                      episode: isTv ? epNum : null,
                      quality: ds.type || "1080p",
                      server: "Abyss Player",
                      rawText: `${meta.title} ${ds.type || "1080p"} Abyss Hindi Dubbed Multi-Audio`,
                      provider: "ToonStream"
                    });
                    const streamHeaders = {
                      "User-Agent": HEADERS["User-Agent"],
                      "Referer": "https://playhydrax.com/"
                    };
                    streams.push(Object.assign({}, cardAb, {
                      url: ds.url,
                      headers: streamHeaders,
                      behaviorHints: { proxyHeaders: { request: streamHeaders } }
                    }));
                  }
                }
              }
            }
          } catch (_) {
          }
        } else if (rawUrl.includes("rubystm.com") || rawUrl.includes("streamruby.net")) {
          const m3u8 = yield extractRubyM3u8(rawUrl);
          if (m3u8 && typeof m3u8 === "string" && (m3u8.includes(".m3u8") || m3u8.includes(".mp4"))) {
            const cardHls = formatCholeCard({
              title: meta.title,
              year: meta.year,
              season: isTv ? sNum : null,
              episode: isTv ? epNum : null,
              quality: "1080p",
              server: "Ruby Stream [Direct HLS]",
              rawText: `${meta.title} 1080p Ruby Direct HLS Hindi Dubbed Multi-Audio`,
              provider: "ToonStream"
            });
            const streamHeaders = {
              "User-Agent": HEADERS["User-Agent"],
              "Referer": "https://rubystm.com/"
            };
            streams.push(Object.assign({}, cardHls, {
              url: m3u8,
              headers: streamHeaders,
              behaviorHints: {
                proxyHeaders: {
                  request: streamHeaders
                }
              }
            }));
          }
        }
      }
      return streams;
    } catch (e) {
      console.error("[ToonStream] Error:", e.message);
      return [];
    }
  });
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
