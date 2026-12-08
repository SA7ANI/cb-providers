const cheerio = require("cheerio-without-node-native");
const BASE_URL = "https://anikoto.net";
const TMDB_API_KEYS = [
  "1865f43a0549ca50d341dd9ab8b29f49",
  "439c478a771f35c05022f9feabcca01c",
  "8265bd1679663a7ea12ac168da84d2e8"
];
const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Referer": `${BASE_URL}/`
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
const AES_SBOX = [
  99,
  124,
  119,
  123,
  242,
  107,
  111,
  197,
  48,
  1,
  103,
  43,
  254,
  215,
  171,
  118,
  202,
  130,
  201,
  125,
  250,
  89,
  71,
  240,
  173,
  212,
  162,
  175,
  156,
  164,
  114,
  192,
  183,
  253,
  147,
  38,
  54,
  63,
  247,
  204,
  52,
  165,
  229,
  241,
  113,
  216,
  49,
  21,
  4,
  199,
  35,
  195,
  24,
  150,
  5,
  154,
  7,
  18,
  128,
  226,
  235,
  39,
  178,
  117,
  9,
  131,
  44,
  26,
  27,
  110,
  90,
  160,
  82,
  59,
  214,
  179,
  41,
  227,
  47,
  132,
  83,
  209,
  0,
  237,
  32,
  252,
  177,
  91,
  106,
  203,
  190,
  57,
  74,
  76,
  88,
  207,
  208,
  239,
  170,
  251,
  67,
  77,
  51,
  133,
  69,
  249,
  2,
  127,
  80,
  60,
  159,
  168,
  81,
  163,
  64,
  143,
  146,
  157,
  56,
  245,
  188,
  182,
  218,
  33,
  16,
  255,
  243,
  210,
  205,
  12,
  19,
  236,
  95,
  151,
  68,
  23,
  196,
  167,
  126,
  61,
  100,
  93,
  25,
  115,
  96,
  129,
  79,
  220,
  34,
  42,
  144,
  136,
  70,
  238,
  184,
  20,
  222,
  94,
  11,
  219,
  224,
  50,
  58,
  10,
  73,
  6,
  36,
  92,
  194,
  211,
  172,
  98,
  145,
  149,
  228,
  121,
  231,
  200,
  55,
  109,
  141,
  213,
  78,
  169,
  108,
  86,
  244,
  234,
  101,
  122,
  174,
  8,
  186,
  120,
  37,
  46,
  28,
  166,
  180,
  198,
  232,
  221,
  116,
  31,
  75,
  189,
  139,
  138,
  112,
  62,
  181,
  102,
  72,
  3,
  246,
  14,
  97,
  53,
  87,
  185,
  134,
  193,
  29,
  158,
  225,
  248,
  152,
  17,
  105,
  217,
  142,
  148,
  155,
  30,
  135,
  233,
  206,
  85,
  40,
  223,
  140,
  161,
  137,
  13,
  191,
  230,
  66,
  104,
  65,
  153,
  45,
  15,
  176,
  84,
  187,
  22
];
const AES_INV_SBOX = new Uint8Array(256);
for (let i = 0; i < 256; i++)
  AES_INV_SBOX[AES_SBOX[i]] = i;
const AES_RCON = [0, 1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
function aesKeyExpansion(keyBytes) {
  const w = new Uint32Array(60);
  for (let i = 0; i < 8; i++) {
    w[i] = keyBytes[4 * i] << 24 | keyBytes[4 * i + 1] << 16 | keyBytes[4 * i + 2] << 8 | keyBytes[4 * i + 3];
  }
  for (let i = 8; i < 60; i++) {
    let temp = w[i - 1];
    if (i % 8 === 0) {
      temp = temp << 8 | temp >>> 24;
      temp = AES_SBOX[temp >>> 24 & 255] << 24 | AES_SBOX[temp >>> 16 & 255] << 16 | AES_SBOX[temp >>> 8 & 255] << 8 | AES_SBOX[temp & 255];
      temp ^= AES_RCON[i / 8] << 24;
    } else if (i % 8 === 4) {
      temp = AES_SBOX[temp >>> 24 & 255] << 24 | AES_SBOX[temp >>> 16 & 255] << 16 | AES_SBOX[temp >>> 8 & 255] << 8 | AES_SBOX[temp & 255];
    }
    w[i] = w[i - 8] ^ temp;
  }
  return w;
}
function aesMul(a, b) {
  let p = 0;
  for (let i = 0; i < 8; i++) {
    if (b & 1)
      p ^= a;
    const hi = a & 128;
    a = a << 1 & 255;
    if (hi)
      a ^= 27;
    b >>= 1;
  }
  return p;
}
function aesInvMixColumns(s) {
  for (let c = 0; c < 4; c++) {
    const i = c * 4;
    const a = s[i], b = s[i + 1], d = s[i + 2], e = s[i + 3];
    s[i] = aesMul(14, a) ^ aesMul(11, b) ^ aesMul(13, d) ^ aesMul(9, e);
    s[i + 1] = aesMul(9, a) ^ aesMul(14, b) ^ aesMul(11, d) ^ aesMul(13, e);
    s[i + 2] = aesMul(13, a) ^ aesMul(9, b) ^ aesMul(14, d) ^ aesMul(11, e);
    s[i + 3] = aesMul(11, a) ^ aesMul(13, b) ^ aesMul(9, d) ^ aesMul(14, e);
  }
}
function aesDecryptBlock(block, w) {
  const state = new Uint8Array(block);
  const Nr = 14;
  for (let c = 0; c < 4; c++) {
    const rk = w[Nr * 4 + c];
    state[c * 4] ^= rk >>> 24 & 255;
    state[c * 4 + 1] ^= rk >>> 16 & 255;
    state[c * 4 + 2] ^= rk >>> 8 & 255;
    state[c * 4 + 3] ^= rk & 255;
  }
  for (let round = Nr - 1; round >= 1; round--) {
    const t12 = state[13];
    state[13] = state[9];
    state[9] = state[5];
    state[5] = state[1];
    state[1] = t12;
    const t22 = state[2];
    state[2] = state[10];
    state[10] = t22;
    const t62 = state[6];
    state[6] = state[14];
    state[14] = t62;
    const t32 = state[3];
    state[3] = state[7];
    state[7] = state[11];
    state[11] = state[15];
    state[15] = t32;
    for (let i = 0; i < 16; i++)
      state[i] = AES_INV_SBOX[state[i]];
    for (let c = 0; c < 4; c++) {
      const rk = w[round * 4 + c];
      state[c * 4] ^= rk >>> 24 & 255;
      state[c * 4 + 1] ^= rk >>> 16 & 255;
      state[c * 4 + 2] ^= rk >>> 8 & 255;
      state[c * 4 + 3] ^= rk & 255;
    }
    aesInvMixColumns(state);
  }
  const t1 = state[13];
  state[13] = state[9];
  state[9] = state[5];
  state[5] = state[1];
  state[1] = t1;
  const t2 = state[2];
  state[2] = state[10];
  state[10] = t2;
  const t6 = state[6];
  state[6] = state[14];
  state[14] = t6;
  const t3 = state[3];
  state[3] = state[7];
  state[7] = state[11];
  state[11] = state[15];
  state[15] = t3;
  for (let i = 0; i < 16; i++)
    state[i] = AES_INV_SBOX[state[i]];
  for (let c = 0; c < 4; c++) {
    const rk = w[c];
    state[c * 4] ^= rk >>> 24 & 255;
    state[c * 4 + 1] ^= rk >>> 16 & 255;
    state[c * 4 + 2] ^= rk >>> 8 & 255;
    state[c * 4 + 3] ^= rk & 255;
  }
  return state;
}
function decryptMegaPlay(encStr) {
  if (!encStr || typeof encStr !== "string")
    return "";
  try {
    if (typeof crypto !== "undefined" && crypto.createDecipheriv) {
      const key = Buffer.alloc(32);
      Buffer.from("i?LMTAx0Q6,:}50U").copy(key);
      const iv = Buffer.alloc(16);
      Buffer.from("W0;27ToaUpl_P%'c").copy(iv);
      let b64 = encStr.replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4)
        b64 += "=";
      const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
      let decrypted = decipher.update(b64, "base64", "utf8");
      decrypted += decipher.final("utf8");
      return decrypted;
    }
  } catch (_) {
  }
  try {
    const keyStr = "i?LMTAx0Q6,:}50U";
    const ivStr = "W0;27ToaUpl_P%'c";
    const keyBytes = new Uint8Array(32);
    const ivBytes = new Uint8Array(16);
    for (let i = 0; i < Math.min(32, keyStr.length); i++)
      keyBytes[i] = keyStr.charCodeAt(i);
    for (let i = 0; i < Math.min(16, ivStr.length); i++)
      ivBytes[i] = ivStr.charCodeAt(i);
    let b64 = encStr.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4)
      b64 += "=";
    const binStr = typeof atob === "function" ? atob(b64) : Buffer.from(b64, "base64").toString("binary");
    const cipherBytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++)
      cipherBytes[i] = binStr.charCodeAt(i);
    const w = aesKeyExpansion(keyBytes);
    const out = new Uint8Array(cipherBytes.length);
    let prev = ivBytes;
    for (let offset = 0; offset < cipherBytes.length; offset += 16) {
      const block = cipherBytes.subarray(offset, offset + 16);
      const decrypted = aesDecryptBlock(block, w);
      for (let i = 0; i < 16; i++)
        out[offset + i] = decrypted[i] ^ prev[i];
      prev = block;
    }
    const pLen = out[out.length - 1];
    const resBytes = pLen > 0 && pLen <= 16 ? out.subarray(0, out.length - pLen) : out;
    let resStr = "";
    for (let i = 0; i < resBytes.length; i++)
      resStr += String.fromCharCode(resBytes[i]);
    return decodeURIComponent(escape(resStr));
  } catch (_) {
    return "";
  }
}
function normalizeTitle(str) {
  return String(str || "").toLowerCase().replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();
}
async function getMediaMeta(id, mediaType = "tv") {
  const isImdb = typeof id === "string" && id.startsWith("tt");
  const isTv = mediaType === "tv" || mediaType === "series" || mediaType === "anime";
  if (isImdb) {
    try {
      const r = await fetch(`https://v3-cinemeta.strem.io/meta/${isTv ? "series" : "movie"}/${id}.json`, {
        headers: { "User-Agent": HEADERS["User-Agent"] },
        signal: AbortSignal.timeout(6e3)
      });
      if (r.ok) {
        const d = await r.json();
        if (d && d.meta && d.meta.name) {
          return { title: d.meta.name, year: d.meta.year ? String(d.meta.year).split(/[-–]/)[0] : "" };
        }
      }
    } catch (_) {
    }
  }
  const endpoint = isTv ? "tv" : "movie";
  for (const key of TMDB_API_KEYS) {
    try {
      const r = await fetch(`https://api.tmdb.org/3/${endpoint}/${id}?api_key=${key}`, {
        headers: { "User-Agent": HEADERS["User-Agent"] },
        signal: AbortSignal.timeout(6e3)
      });
      if (r.ok) {
        const d = await r.json();
        const title = d.title || d.name || d.original_title || d.original_name || "";
        const year = (d.release_date || d.first_air_date || "").split("-")[0];
        if (title)
          return { title, year };
      }
    } catch (_) {
    }
  }
  return { title: "", year: "" };
}
function formatCholeCard(opt) {
  const res = "1080p FHD";
  const source = "WEB-DL";
  const isDub = (opt.audioType || "").toLowerCase() === "dub";
  const langLabel = isDub ? "\u{1F1EC}\u{1F1E7} English DUB" : "\u{1F1EF}\u{1F1F5} Japanese SUB";
  const titleStr = opt.title || "Anime";
  const yrStr = opt.year ? ` (${opt.year})` : "";
  const seStr = opt.season && opt.episode ? ` \u2022 S${String(opt.season).padStart(2, "0")}E${String(opt.episode).padStart(2, "0")}` : "";
  const baseFile = titleStr.replace(/[^a-zA-Z0-9]+/g, ".");
  const seFile = opt.season && opt.episode ? `.S${String(opt.season).padStart(2, "0")}E${String(opt.episode).padStart(2, "0")}` : "";
  const filename = `${baseFile}${seFile}.1080p.HLS.${isDub ? "DUB" : "SUB"}-Anikoto.m3u8`;
  const line1 = `\u{1F3AC} ${titleStr}${yrStr}${seStr} [${res} \u2022 ${source} \u2022 HLS]`;
  const line2 = `\u{1F4C4} ${filename}`;
  const line3 = `\u{1F310} ${langLabel}`;
  const line4 = `\u{1F3F7}\uFE0F ${opt.server || "Anikoto"} (${isDub ? "DUB" : "SUB"}) \u2022 \u{1F517} Anikoto`;
  const body = [line1, line2, line3, line4].join(" ");
  return {
    name: body,
    description: body,
    title: body,
    quality: "1080p",
    size: "Adaptive HLS",
    provider: "anikoto"
  };
}
async function resolveMegaPlay(embedUrl) {
  try {
    const embRes = await fetch(embedUrl, {
      headers: { "User-Agent": HEADERS["User-Agent"], "Referer": `${BASE_URL}/` },
      signal: AbortSignal.timeout(6e3)
    });
    if (!embRes.ok)
      return null;
    const embHtml = await embRes.text();
    const idMatch = embHtml.match(/data-id=["'](\d+)["']/);
    if (!idMatch)
      return null;
    const origin = new URL(embedUrl).origin;
    const srcRes = await fetch(`${origin}/stream/getSources?id=${idMatch[1]}`, {
      headers: {
        "User-Agent": HEADERS["User-Agent"],
        "X-Requested-With": "XMLHttpRequest",
        "Referer": embedUrl
      },
      signal: AbortSignal.timeout(6e3)
    });
    if (!srcRes.ok)
      return null;
    const srcData = await srcRes.json();
    let streamUrl = "";
    if (srcData && srcData.sources && srcData.sources.file) {
      streamUrl = srcData.sources.file;
    } else if (srcData && srcData.enc) {
      const dec = decryptMegaPlay(srcData.enc);
      if (dec) {
        const parsed = JSON.parse(dec);
        streamUrl = (Array.isArray(parsed) ? parsed[0] && parsed[0].file : parsed && parsed.file) || "";
      }
    }
    if (!streamUrl || !streamUrl.startsWith("http"))
      return null;
    return { url: streamUrl, origin };
  } catch (_) {
    return null;
  }
}
async function getStreams(tmdbId, mediaType = "tv", season = 1, episode = 1) {
  try {
    const isTv = mediaType === "tv" || mediaType === "series" || mediaType === "anime";
    const sNum = parseInt(season, 10) || 1;
    const epNum = parseInt(episode, 10) || 1;
    const meta = await getMediaMeta(tmdbId, isTv ? "tv" : "movie");
    if (!meta || !meta.title)
      return [];
    const searchQuery = isTv && sNum > 1 ? `${meta.title} Season ${sNum}` : meta.title;
    const searchUrl = `${BASE_URL}/filter?keyword=${encodeURIComponent(searchQuery)}`;
    const sRes = await fetch(searchUrl, { headers: HEADERS, signal: AbortSignal.timeout(8e3) });
    if (!sRes.ok)
      return [];
    const sHtml = await sRes.text();
    const $ = cheerio.load(sHtml);
    const normTarget = normalizeTitle(meta.title);
    const candidates = [];
    $("a[href*='/watch/']").each((_, el) => {
      const href = $(el).attr("href");
      const text = $(el).attr("title") || $(el).text().trim();
      if (!href || !text)
        return;
      const fullHref = href.startsWith("http") ? href : `${BASE_URL}${href.startsWith("/") ? "" : "/"}${href}`;
      const normText = normalizeTitle(text);
      let score = 0;
      if (normText === normTarget)
        score += 100;
      else if (normText.includes(normTarget))
        score += 60;
      if (isTv && sNum > 1 && new RegExp(`season\\s*${sNum}|\\bs${sNum}\\b`, "i").test(text))
        score += 30;
      if (isTv && /\bova\b|\bspecial\b|\bmovie\b/i.test(text))
        score -= 40;
      candidates.push({ href: fullHref, text, score });
    });
    if (candidates.length === 0)
      return [];
    candidates.sort((a, b) => b.score - a.score);
    const best = candidates[0];
    const watchRes = await fetch(best.href, { headers: HEADERS, signal: AbortSignal.timeout(8e3) });
    if (!watchRes.ok)
      return [];
    const watchHtml = await watchRes.text();
    const idMatch = watchHtml.match(/data-id=["'](\d+)["']/);
    if (!idMatch)
      return [];
    const animeId = idMatch[1];
    const epListRes = await fetch(`${BASE_URL}/ajax/episode/list/${animeId}`, {
      headers: Object.assign({}, HEADERS, { "X-Requested-With": "XMLHttpRequest", "Referer": best.href }),
      signal: AbortSignal.timeout(8e3)
    });
    if (!epListRes.ok)
      return [];
    const epListData = await epListRes.json();
    if (!epListData || !epListData.result)
      return [];
    const $ep = cheerio.load(epListData.result);
    let epEl = $ep(`a[data-num="${epNum}"]`).first();
    if (!epEl.length)
      epEl = $ep("a[data-ids]").eq(epNum - 1);
    const serverIds = epEl.attr("data-ids");
    if (!serverIds)
      return [];
    const srvListRes = await fetch(`${BASE_URL}/ajax/server/list?servers=${encodeURIComponent(serverIds)}`, {
      headers: Object.assign({}, HEADERS, { "X-Requested-With": "XMLHttpRequest", "Referer": best.href }),
      signal: AbortSignal.timeout(8e3)
    });
    if (!srvListRes.ok)
      return [];
    const srvListData = await srvListRes.json();
    if (!srvListData || !srvListData.result)
      return [];
    const $srv = cheerio.load(srvListData.result);
    const serverEntries = [];
    $srv("li[data-link-id]").each((_, el) => {
      const linkId = $srv(el).attr("data-link-id");
      const name = $srv(el).text().trim() || "Server";
      const audioType = ($srv(el).closest(".type").attr("data-type") || "sub").toLowerCase();
      if (linkId)
        serverEntries.push({ linkId, name, audioType });
    });
    const selected = [
      ...serverEntries.filter((s) => s.audioType === "sub").slice(0, 3),
      ...serverEntries.filter((s) => s.audioType === "dub").slice(0, 3)
    ];
    const resolved = await Promise.all(selected.map(async (srv) => {
      try {
        const sGet = await fetch(`${BASE_URL}/ajax/server?get=${encodeURIComponent(srv.linkId)}`, {
          headers: Object.assign({}, HEADERS, { "X-Requested-With": "XMLHttpRequest", "Referer": best.href }),
          signal: AbortSignal.timeout(6e3)
        });
        if (!sGet.ok)
          return null;
        const sJson = await sGet.json();
        const embedUrl = sJson && sJson.result && sJson.result.url;
        if (!embedUrl || !embedUrl.includes("megaplay"))
          return null;
        const mp = await resolveMegaPlay(embedUrl);
        if (!mp)
          return null;
        const card = formatCholeCard({
          title: meta.title,
          year: meta.year,
          season: isTv ? sNum : null,
          episode: isTv ? epNum : null,
          server: srv.name,
          audioType: srv.audioType
        });
        const streamHeaders = {
          "User-Agent": HEADERS["User-Agent"],
          "Referer": `${mp.origin}/`,
          "Origin": mp.origin
        };
        return Object.assign({}, card, {
          url: mp.url,
          type: "m3u8",
          headers: streamHeaders,
          behaviorHints: { proxyHeaders: { request: streamHeaders } }
        });
      } catch (_) {
        return null;
      }
    }));
    const seen = /* @__PURE__ */ new Set();
    return resolved.filter((s) => {
      if (!s || !s.url || seen.has(s.url))
        return false;
      seen.add(s.url);
      return true;
    });
  } catch (e) {
    console.error("[Anikoto] Error:", e.message);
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
