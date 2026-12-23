const BASE_URL = "https://hdplay4u.tv";
const DEFAULT_SEAL_KEY = "pa4u-stream-seal-v1";
const TMDB_API_KEYS = [
  "1865f43a0549ca50d341dd9ab8b29f49",
  "439c478a771f35c05022f9feabcca01c",
  "8265bd1679663a7ea12ac168da84d2e8"
];
const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Referer": `${BASE_URL}/`,
  "Origin": BASE_URL
};
if (typeof AbortSignal !== "undefined" && !AbortSignal.timeout) {
  AbortSignal.timeout = function(ms) {
    const controller = new AbortController();
    setTimeout(function() {
      try {
        controller.abort();
      } catch (_) {
      }
    }, ms);
    return controller.signal;
  };
}
function decodeBase64UrlToBytes(b64url) {
  let b64 = String(b64url || "").replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4 !== 0) {
    b64 += "=";
  }
  if (typeof atob === "function") {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }
  if (typeof Buffer !== "undefined") {
    return new Uint8Array(Buffer.from(b64, "base64"));
  }
  throw new Error("No base64 decoder available");
}
function decodeSealedUrl(rawUrl, sealKey) {
  if (!rawUrl || typeof rawUrl !== "string")
    return "";
  if (!rawUrl.startsWith("pa!~"))
    return rawUrl;
  try {
    const payload = rawUrl.slice(4);
    const key = sealKey || DEFAULT_SEAL_KEY;
    const bytes = decodeBase64UrlToBytes(payload);
    let out = "";
    for (let i = 0; i < bytes.length; i++) {
      out += String.fromCharCode(bytes[i] ^ key.charCodeAt(i % key.length));
    }
    return out;
  } catch (_) {
    return "";
  }
}
async function httpGet(url, options = {}) {
  const headers = options.headers || HEADERS;
  const timeout = options.timeout || 8e3;
  const res = await fetch(url, {
    method: "GET",
    headers,
    signal: AbortSignal.timeout(timeout)
  });
  if (!res.ok)
    return null;
  const text = await res.text();
  if (options.json) {
    try {
      return JSON.parse(text);
    } catch (_) {
      return null;
    }
  }
  return text;
}
async function getMediaMeta(id, mediaType = "movie") {
  const isImdb = typeof id === "string" && id.startsWith("tt");
  const isTv = mediaType === "tv" || mediaType === "series";
  const stremioType = isTv ? "series" : "movie";
  if (isImdb) {
    try {
      const d = await httpGet(`https://v3-cinemeta.strem.io/meta/${stremioType}/${id}.json`, { json: true, headers: { "User-Agent": HEADERS["User-Agent"] } });
      if (d && d.meta && d.meta.name) {
        return {
          imdbId: id,
          title: d.meta.name,
          year: d.meta.year ? String(d.meta.year).split(/[-–]/)[0] : ""
        };
      }
    } catch (_) {
    }
  }
  const endpoint = isTv ? "tv" : "movie";
  for (const key of TMDB_API_KEYS) {
    try {
      const url = `https://api.tmdb.org/3/${endpoint}/${id}?api_key=${key}&append_to_response=external_ids`;
      const data = await httpGet(url, { json: true, headers: { "User-Agent": HEADERS["User-Agent"] } });
      if (data) {
        const imdbId = data.external_ids && data.external_ids.imdb_id || (isImdb ? id : null);
        const title = data.title || data.name || data.original_title || data.original_name || "";
        const year = (data.release_date || data.first_air_date || "").split("-")[0];
        if (imdbId || title) {
          return { imdbId, title, year };
        }
      }
    } catch (_) {
    }
  }
  return { imdbId: isImdb ? id : null, title: "", year: "" };
}
function formatCholeCard(opt) {
  const res = opt.quality || "1080p FHD";
  const source = opt.hasImax ? "IMAX WEB-DL" : "WEB-DL";
  const langs = Array.isArray(opt.languages) && opt.languages.length > 0 ? opt.languages : ["\u{1F310} Multi-Audio"];
  const titleStr = opt.title || "Unknown";
  const yrStr = opt.year ? ` (${opt.year})` : "";
  const seStr = opt.season && opt.episode ? ` \u2022 S${String(opt.season).padStart(2, "0")}E${String(opt.episode).padStart(2, "0")}` : "";
  const baseFile = titleStr.replace(/[^a-zA-Z0-9]+/g, ".");
  const seFile = opt.season && opt.episode ? `.S${String(opt.season).padStart(2, "0")}E${String(opt.episode).padStart(2, "0")}` : "";
  const qFile = res.replace(/\s+/g, ".");
  const filename = `${baseFile}${opt.year ? "." + opt.year : ""}${seFile}.${qFile}.${source}.HLS-HDPlay4u.m3u8`;
  const line1 = `\u{1F3AC} ${titleStr}${yrStr}${seStr} [${res} \u2022 ${source}]`;
  const line2 = `\u{1F4C4} ${filename}`;
  const line3 = `\u{1F310} ${langs.join(" \u2022 ")}`;
  const line4 = `\u{1F3F7}\uFE0F ${opt.server || "HDPlay4u"} \u2022 \u{1F517} HDPlay4u`;
  const body = [line1, line2, line3, line4].join(" ");
  let qualitySlug = "1080p";
  if (/2160|4k/i.test(res))
    qualitySlug = "4k";
  else if (/1080/i.test(res))
    qualitySlug = "1080p";
  else if (/720/i.test(res))
    qualitySlug = "720p";
  else if (/480/i.test(res))
    qualitySlug = "480p";
  return {
    name: body,
    description: body,
    title: body,
    quality: qualitySlug,
    size: "Adaptive HLS",
    provider: "hdplay4u"
  };
}
function mapLanguageLabels(langArr) {
  if (!Array.isArray(langArr) || langArr.length === 0)
    return ["\u{1F310} Multi-Audio"];
  const flagMap = {
    en: "\u{1F1EC}\u{1F1E7} English",
    hi: "\u{1F1EE}\u{1F1F3} Hindi",
    ta: "\u{1F1EE}\u{1F1F3} Tamil",
    te: "\u{1F1EE}\u{1F1F3} Telugu",
    ml: "\u{1F1EE}\u{1F1F3} Malayalam",
    kn: "\u{1F1EE}\u{1F1F3} Kannada",
    bn: "\u{1F1EE}\u{1F1F3} Bengali",
    ja: "\u{1F1EF}\u{1F1F5} Japanese",
    ko: "\u{1F1F0}\u{1F1F7} Korean",
    es: "\u{1F1EA}\u{1F1F8} Spanish",
    fr: "\u{1F1EB}\u{1F1F7} French"
  };
  return langArr.map((l) => {
    const code = (l && l.code || "").toLowerCase();
    const name = l && l.name || "";
    return flagMap[code] || (name ? `\u{1F310} ${name}` : "\u{1F310} Audio");
  });
}
async function searchFallback(title, isTv, season, episode) {
  if (!title)
    return null;
  const searchHtml = await httpGet(`${BASE_URL}/?q=${encodeURIComponent(title)}`);
  if (!searchHtml)
    return null;
  const pattern = isTv ? /href="(\/series\/tt\d+)"/gi : /href="(\/watch\/tt\d+)"/gi;
  const match = pattern.exec(searchHtml);
  if (!match)
    return null;
  if (isTv) {
    const sPad = String(season || 1).padStart(2, "0");
    const ePad = String(episode || 1).padStart(2, "0");
    return `${BASE_URL}${match[1]}/s-${sPad}/ep-${ePad}`;
  }
  return `${BASE_URL}${match[1]}`;
}
async function getStreams(tmdbId, mediaType = "movie", season = 1, episode = 1) {
  try {
    const isTv = mediaType === "tv" || mediaType === "series";
    const sNum = parseInt(season, 10) || 1;
    const epNum = parseInt(episode, 10) || 1;
    const meta = await getMediaMeta(tmdbId, isTv ? "tv" : "movie");
    let targetUrl = "";
    if (meta && meta.imdbId) {
      if (isTv) {
        const sPad = String(sNum).padStart(2, "0");
        const ePad = String(epNum).padStart(2, "0");
        targetUrl = `${BASE_URL}/series/${meta.imdbId}/s-${sPad}/ep-${ePad}`;
      } else {
        targetUrl = `${BASE_URL}/watch/${meta.imdbId}`;
      }
    }
    let html = targetUrl ? await httpGet(targetUrl) : null;
    if (!html && meta && meta.title) {
      const fbUrl = await searchFallback(meta.title, isTv, sNum, epNum);
      if (fbUrl) {
        targetUrl = fbUrl;
        html = await httpGet(targetUrl);
      }
    }
    if (!html)
      return [];
    const keyMatch = html.match(/window\.__PA_SEAL_KEY__\s*=\s*["']([^"']+)["']/);
    const sealKey = keyMatch ? keyMatch[1] : DEFAULT_SEAL_KEY;
    const playMatch = html.match(/window\.__PA_PLAY__\s*=\s*(\{[\s\S]*?\});/);
    if (!playMatch)
      return [];
    let playData = null;
    try {
      playData = JSON.parse(playMatch[1]);
    } catch (_) {
      return [];
    }
    if (!playData || !Array.isArray(playData.streams) || playData.streams.length === 0) {
      return [];
    }
    if (playData.k && !playData.streams.some((s) => s && (s.m3u8_url || s.m3u8_path))) {
      try {
        const scripts = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
        const decScript = scripts.find((sc) => sc.includes("_0x") && sc.length > 5000);
        if (decScript) {
          const idx = decScript.indexOf("function _0x");
          const code = idx !== -1 ? decScript.slice(idx) : decScript;
          const win = {
            __PA_REQUIRE_REFERRER__: false,
            __PA_DEV_OK__: false,
            __PA_SEAL_KEY__: sealKey,
            __PA_PLAY__: playData,
            location: { hostname: new URL(BASE_URL).hostname, origin: BASE_URL, href: targetUrl },
            document: { referrer: `${BASE_URL}/`, querySelector: () => null, documentElement: {} },
          };
          win.window = win;
          win.self = win;
          win.top = win;
          const fn = new Function("window", "self", "top", "location", "document", "navigator", code);
          fn(win, win, win, win.location, win.document, { userAgent: HEADERS["User-Agent"] });
          for (let w = 0; w < 20; w++) {
            if (playData.streams.some((s) => s && (s.m3u8_url || s.m3u8_path))) break;
            await new Promise((r) => setTimeout(r, 25));
          }
          if (typeof win.__PA_UNSEAL__ === "function") {
            for (const s of playData.streams) {
              if (s && s.m3u8_url) {
                try { s.m3u8_url = String(win.__PA_UNSEAL__(s.m3u8_url) || s.m3u8_url); } catch (_) {}
              }
            }
          }
        }
      } catch (_) {}
    }
    const itemMeta = playData.movie || playData.item || {};
    const title = meta.title || itemMeta.show_title || itemMeta.title || "Stream";
    const year = meta.year || (itemMeta.release_date ? String(itemMeta.release_date).split("-")[0] : "");
    const streams = [];
    for (let i = 0; i < playData.streams.length; i++) {
      const s = playData.streams[i];
      if (!s)
        continue;
      const rawM3u8 = s.m3u8_url || s.m3u8_path || "";
      const decodedUrl = decodeSealedUrl(rawM3u8, sealKey);
      if (!decodedUrl || !decodedUrl.startsWith("http"))
        continue;
      const quals = Array.isArray(s.qualities) ? s.qualities.map((q) => q.label || q.slug).filter(Boolean) : [];
      let topQuality = "1080p FHD";
      if (quals.some((q) => /2160|4k/i.test(q)))
        topQuality = "4K UHD";
      else if (quals.some((q) => /1080/i.test(q)))
        topQuality = "1080p FHD";
      else if (quals.some((q) => /720/i.test(q)))
        topQuality = "720p HD";
      else if (quals.some((q) => /480/i.test(q)))
        topQuality = "480p";
      const langs = mapLanguageLabels(s.languages);
      const serverLabel = s.label || s.print_name || (s.has_imax ? "IMAX Server" : `Server ${i + 1}`);
      const card = formatCholeCard({
        title,
        year,
        season: isTv ? sNum : null,
        episode: isTv ? epNum : null,
        quality: topQuality,
        hasImax: !!s.has_imax,
        languages: langs,
        server: serverLabel
      });
      const streamHeaders = {
        "User-Agent": HEADERS["User-Agent"],
        "Referer": `${BASE_URL}/`,
        "Origin": BASE_URL
      };
      streams.push(Object.assign({}, card, {
        url: decodedUrl,
        type: "m3u8",
        headers: streamHeaders,
        behaviorHints: {
          proxyHeaders: {
            request: streamHeaders
          }
        }
      }));
    }
    return streams;
  } catch (e) {
    console.error("[HDPlay4u] Error:", e.message);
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
