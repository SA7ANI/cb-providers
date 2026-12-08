/**
 * redflix - Built from src/redflix/
 * Generated: 2026-12-08T18:04:36.828Z
 */

// src/redflix/constants.js
var BASE_URL = "https://redflix.biz";
var TMDB_API_KEYS = [
  "1865f43a0549ca50d341dd9ab8b29f49",
  "439c478a771f35c05022f9feabcca01c",
  "e49339e830e014e414c2b9a71b2d4f82"
];
var TMDB_BASE_URL = "https://api.tmdb.org/3";
var DEFAULT_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Referer": `${BASE_URL}/`
};

// src/redflix/utils.js
function normalizeTitle(str) {
  if (!str)
    return "";
  return str.toLowerCase().replace(/\b(the|a|an)\b/g, "").replace(/[:\-_'"`]/g, " ").replace(/[^\w\s]/g, "").replace(/\s+/g, " ").trim();
}
async function httpGet(url, options = {}) {
  const headers = { ...DEFAULT_HEADERS, ...options.headers };
  const res = await fetch(url, {
    headers,
    ...options
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  const rawText = await res.text();
  let jsonVal = null;
  try {
    jsonVal = JSON.parse(rawText);
  } catch (e) {
  }
  return {
    data: jsonVal || rawText,
    text: rawText,
    json: jsonVal
  };
}
async function getMediaMetadata(id, mediaType, userConfig = {}) {
  if (userConfig && (userConfig.title || userConfig.name)) {
    return {
      title: userConfig.title || userConfig.name,
      year: userConfig.year ? parseInt(userConfig.year, 10) : null,
      imdbId: userConfig.imdbId || userConfig.imdb_id || null,
      tmdbId: userConfig.tmdbId || userConfig.id || null
    };
  }
  if (typeof id === "object" && id !== null) {
    if (id.title || id.name) {
      return {
        title: id.title || id.name,
        year: id.year ? parseInt(id.year, 10) : null,
        imdbId: id.imdbId || id.imdb_id || null,
        tmdbId: id.tmdbId || id.id || null
      };
    }
  }
  const idStr = String(id || "").trim();
  const isImdb = idStr.startsWith("tt");
  const endpoint = mediaType === "tv" ? "tv" : "movie";
  for (const key of TMDB_API_KEYS) {
    try {
      let url;
      if (isImdb) {
        url = `${TMDB_BASE_URL}/find/${idStr}?api_key=${key}&external_source=imdb_id`;
      } else {
        const cleanTmdbId = idStr.replace(/^tmdb:/i, "");
        url = `${TMDB_BASE_URL}/${endpoint}/${cleanTmdbId}?api_key=${key}&append_to_response=external_ids`;
      }
      const res = await fetch(url, {
        headers: { "Accept": "application/json", "User-Agent": "Mozilla/5.0" }
      });
      if (!res.ok)
        continue;
      const data = await res.json();
      if (data) {
        if (isImdb) {
          const results = mediaType === "tv" ? data.tv_results : data.movie_results;
          if (results && results.length > 0) {
            const item = results[0];
            const title = mediaType === "tv" ? item.name : item.title;
            const date = mediaType === "tv" ? item.first_air_date : item.release_date;
            const year = date ? parseInt(date.split("-")[0], 10) : null;
            return { title, year, imdbId: idStr, tmdbId: item.id };
          }
        } else {
          const title = mediaType === "tv" ? data.name : data.title;
          const date = mediaType === "tv" ? data.first_air_date : data.release_date;
          const year = date ? parseInt(date.split("-")[0], 10) : null;
          const imdbId = data.external_ids?.imdb_id || null;
          return { title, year, imdbId, tmdbId: data.id };
        }
      }
    } catch (e) {
    }
  }
  if (isImdb) {
    try {
      const cinemetaType = mediaType === "tv" ? "series" : "movie";
      const cinemetaUrl = `https://v3-cinemeta.strem.io/meta/${cinemetaType}/${idStr}.json`;
      const cRes = await fetch(cinemetaUrl, { headers: { "Accept": "application/json", "User-Agent": "Mozilla/5.0" } });
      const cData = await cRes.json();
      if (cData?.meta?.name) {
        const yearStr = String(cData.meta.year || "").split("\u2013")[0];
        return {
          title: cData.meta.name,
          year: yearStr ? parseInt(yearStr, 10) : null,
          imdbId: idStr,
          tmdbId: null
        };
      }
    } catch (e) {
    }
  }
  return null;
}

// src/redflix/extractor.js
var cheerioLib = null;
try {
  const raw = require("cheerio-without-node-native");
  cheerioLib = raw && raw.default && (typeof raw.default.load === "function" || typeof raw.default === "function") ? raw.default : raw;
} catch (e) {
}
function loadCheerio(html) {
  if (!html)
    return null;
  let ch = cheerioLib;
  if (!ch) {
    try {
      const raw = require("cheerio-without-node-native");
      ch = raw && raw.default && (typeof raw.default.load === "function" || typeof raw.default === "function") ? raw.default : raw;
    } catch (e) {
    }
  }
  if (ch && typeof ch.load === "function")
    return ch.load(html);
  if (typeof ch === "function")
    return ch(html);
  return null;
}
async function searchRedFlix(baseUrl, title, year, mediaType) {
  const searchUrl = `${baseUrl}/search?q=${encodeURIComponent(title)}`;
  const res = await httpGet(searchUrl);
  const html = res.text || (typeof res.data === "string" ? res.data : "");
  const $ = loadCheerio(html);
  const typeFilter = mediaType === "tv" ? "/tv/" : "/movie/";
  const candidates = [];
  $(`a[href*="${typeFilter}"]`).each((i, el) => {
    const href = $(el).attr("href");
    if (!href)
      return;
    const fullHref = href.startsWith("http") ? href : `${baseUrl}${href.startsWith("/") ? "" : "/"}${href}`;
    const text = $(el).text().trim().replace(/\s+/g, " ");
    const yMatch = text.match(/\b(19\d\d|20\d\d)\b/) || fullHref.match(/\b(19\d\d|20\d\d)\b/);
    const itemYear = yMatch ? parseInt(yMatch[1], 10) : null;
    candidates.push({ href: fullHref, text, year: itemYear });
  });
  if (candidates.length === 0)
    return null;
  const normTarget = normalizeTitle(title);
  if (year) {
    const yearMatch = candidates.find((c) => c.year === year && (normalizeTitle(c.text).includes(normTarget) || normTarget.includes(normalizeTitle(c.text))));
    if (yearMatch)
      return yearMatch;
  }
  const titleMatch = candidates.find((c) => {
    const cNorm = normalizeTitle(c.text);
    return cNorm.includes(normTarget) || normTarget.includes(cNorm);
  });
  if (titleMatch)
    return titleMatch;
  return candidates[0];
}
async function extractMovieStreams(pageUrl, mediaInfo) {
  const res = await httpGet(pageUrl);
  const html = res.text || (typeof res.data === "string" ? res.data : "");
  const $ = loadCheerio(html);
  const streams = [];
  const baseOrigin = new URL(pageUrl).origin;
  const rawServers = [];
  $("[data-url]").each((i, el) => {
    const url = $(el).attr("data-url");
    const name = $(el).attr("data-name") || $(el).text().trim() || `Server ${i + 1}`;
    if (url) {
      const fullUrl = url.startsWith("http") ? url : `${baseOrigin}${url.startsWith("/") ? "" : "/"}${url}`;
      rawServers.push({ url: fullUrl, name });
    }
  });
  for (const srv of rawServers) {
    if (srv.url.includes("/embed/rf/")) {
      try {
        const embRes = await httpGet(srv.url, {
          headers: {
            "Referer": pageUrl,
            "Sec-Fetch-Dest": "iframe",
            "Sec-Fetch-Mode": "navigate",
            "Sec-Fetch-Site": "same-origin"
          }
        });
        const embHtml = embRes.text || (typeof embRes.data === "string" ? embRes.data : "");
        const urlMatches = embHtml.match(/https?:\/\/(?:vidcore\.io|www\.vidy\.st|vidy\.st|vsembed\.ru|vidfast\.vc|vidup\.to|vidnext\.pro|vidnest\.fun|vidrock\.to)[^\s"'<>\\]+/gi) || [];
        const uniqueUrls = [...new Set(urlMatches.map((u) => u.replace(/\\u0026/g, "&")))];
        uniqueUrls.forEach((u, idx) => {
          const hostName = new URL(u).hostname.replace(/^www\./, "");
          streams.push({
            name: `RedFlix [${hostName}]`,
            title: `RedFlix - ${mediaInfo.title} (${hostName})`,
            url: u,
            quality: "1080p",
            headers: {
              "Referer": baseOrigin + "/",
              "User-Agent": DEFAULT_HEADERS["User-Agent"]
            },
            provider: "redflix"
          });
        });
      } catch (_) {
      }
    } else if (srv.url.startsWith("http")) {
      streams.push({
        name: `RedFlix [${srv.name}]`,
        title: `RedFlix - ${mediaInfo.title} (${srv.name})`,
        url: srv.url,
        quality: "1080p",
        headers: {
          "Referer": pageUrl,
          "User-Agent": DEFAULT_HEADERS["User-Agent"]
        },
        provider: "redflix"
      });
    }
  }
  return streams;
}
async function extractTVStreams(baseUrl, pageUrl, season, episode, mediaInfo) {
  const slugMatch = pageUrl.match(/\/tv\/([^\/?#]+)/);
  if (!slugMatch)
    return [];
  const slug = slugMatch[1];
  const s = season || 1;
  const e = episode || 1;
  const epApiUrl = `${baseUrl}/tv/${slug}/episode/${s}/${e}`;
  try {
    const res = await httpGet(epApiUrl, {
      headers: {
        "Accept": "application/json",
        "X-Requested-With": "XMLHttpRequest",
        "Referer": pageUrl
      }
    });
    const data = res.json || res.data;
    if (data && data.success && Array.isArray(data.playerSources)) {
      const streams = [];
      data.playerSources.forEach((src, idx) => {
        if (src.url && src.url.startsWith("http")) {
          const serverName = src.name || `Server ${idx + 1}`;
          streams.push({
            name: `RedFlix [${serverName}]`,
            title: `RedFlix - ${mediaInfo.title} S${s}E${e} (${serverName})`,
            url: src.url,
            quality: "1080p",
            headers: {
              "Referer": pageUrl,
              "User-Agent": DEFAULT_HEADERS["User-Agent"]
            },
            provider: "redflix"
          });
        }
      });
      if (streams.length > 0)
        return streams;
    }
  } catch (err) {
    console.warn(`[RedFlix] Episode API error: ${err.message}`);
  }
  return await extractMovieStreams(pageUrl, mediaInfo);
}
async function extractStreams(id, mediaType, season, episode, userConfig = {}) {
  const domainOverride = userConfig.baseUrl || userConfig.domain || BASE_URL;
  const baseUrl = domainOverride.startsWith("http") ? domainOverride.replace(/\/+$/, "") : `https://${domainOverride}`;
  const mediaInfo = await getMediaMetadata(id, mediaType, userConfig);
  if (!mediaInfo || !mediaInfo.title) {
    console.warn(`[RedFlix] Could not resolve metadata for ID: ${id}`);
    return [];
  }
  console.log(`[RedFlix] Scraping "${mediaInfo.title}" (${mediaInfo.year || "N/A"}) - ${mediaType}`);
  const match = await searchRedFlix(baseUrl, mediaInfo.title, mediaInfo.year, mediaType);
  if (!match) {
    console.warn(`[RedFlix] No match found on RedFlix for "${mediaInfo.title}"`);
    return [];
  }
  console.log(`[RedFlix] Found page: ${match.href}`);
  if (mediaType === "tv") {
    return await extractTVStreams(baseUrl, match.href, season, episode, mediaInfo);
  } else {
    return await extractMovieStreams(match.href, mediaInfo);
  }
}

// src/redflix/index.js
async function getStreams(tmdbId, mediaType, season, episode, userConfig = {}) {
  try {
    console.log(`[RedFlix] Request: ${mediaType} ${tmdbId} S:${season || "-"} E:${episode || "-"}`);
    const streams = await extractStreams(tmdbId, mediaType, season, episode, userConfig);
    console.log(`[RedFlix] Found ${streams.length} streams`);
    return streams;
  } catch (error) {
    console.error(`[RedFlix] Error: ${error.message}`);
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
