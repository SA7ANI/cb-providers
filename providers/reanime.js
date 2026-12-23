var __create = Object.create;
var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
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
function formatCholeCard(opt) {
  var raw = [opt.filename || "", opt.rawText || "", opt.server || "", opt.quality || "", opt.size || "", opt.title || ""].join(" ");
  var text = raw.trim();
  var cleanText = text.replace(/4khdhub/gi, "").replace(/hdhub4u/gi, "");
  var res = "";
  var qCheck = opt.quality ? String(opt.quality).trim() : "";
  if (/\b(?:2160p|4k|uhd)\b/i.test(qCheck))
    res = "4K UHD";
  else if (/\b(?:1080p|fhd)\b/i.test(qCheck))
    res = "1080p FHD";
  else if (/\b(?:720p|hd)\b/i.test(qCheck))
    res = "720p HD";
  else if (/\b(?:480p|sd)\b/i.test(qCheck))
    res = "480p";
  else if (/\b(?:2160p|4k|uhd)\b/i.test(cleanText))
    res = "4K UHD";
  else if (/\b(?:1080p|fhd)\b/i.test(cleanText))
    res = "1080p FHD";
  else if (/\b(?:720p|hd)\b/i.test(cleanText))
    res = "720p HD";
  else if (/\b(?:480p|sd)\b/i.test(cleanText))
    res = "480p";
  else
    res = qCheck ? qCheck.toUpperCase() : "1080p FHD";
  var source = "";
  if (/\bremux\b/i.test(text))
    source = "REMUX";
  else if (/\b(?:bluray|bdrip|brrip)\b/i.test(text))
    source = "BluRay";
  else if (/\b(?:web-?dl|webrip|web)\b/i.test(text))
    source = "WEB-DL";
  else if (/\bhdtv\b/i.test(text))
    source = "HDTV";
  var codecs = [];
  if (/\b(?:hevc|x265|h\.?265)\b/i.test(text))
    codecs.push("HEVC");
  else if (/\b(?:x264|h\.?264|avc)\b/i.test(text))
    codecs.push("x264");
  if (/\b10-?bit\b/i.test(text))
    codecs.push("10-bit");
  var hdr = [];
  if (/\b(?:dolby\s*vision|dv)\b/i.test(text))
    hdr.push("Dolby Vision");
  if (/\bhdr10\+\b/i.test(text))
    hdr.push("HDR10+");
  else if (/\b(?:hdr10|hdr)\b/i.test(text))
    hdr.push("HDR");
  var audio = [];
  var hasAtmos = /\b(?:atmos|ddpa)\b/i.test(text);
  var hasTrueHD = /\btruehd\b/i.test(text);
  var hasDTSHD = /\bdts-?hd(?:\s*ma)?\b/i.test(text);
  var hasDTS = /\bdts\b/i.test(text);
  var hasDDP = /\b(?:ddp|dd\+|eac3)\b/i.test(text);
  var hasDD = /\b(?:dd|ac3)\b/i.test(text);
  var has71 = /7\.1/i.test(text);
  var has51 = /5\.1/i.test(text);
  if (hasAtmos)
    audio.push("Dolby Atmos" + (has71 ? " 7.1" : has51 ? " 5.1" : ""));
  else if (hasTrueHD)
    audio.push("TrueHD" + (has71 ? " 7.1" : has51 ? " 5.1" : ""));
  else if (hasDTSHD)
    audio.push("DTS-HD MA" + (has71 ? " 7.1" : has51 ? " 5.1" : ""));
  else if (hasDTS)
    audio.push("DTS" + (has51 ? " 5.1" : ""));
  else if (hasDDP)
    audio.push("DDP 5.1");
  else if (hasDD)
    audio.push("DD 5.1");
  else if (/\baac\b/i.test(text))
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
  if (/\b(?:korean|kor)\b/i.test(text))
    langs.push("\u{1F1F0}\u{1F1F7} Korean");
  if (/\b(?:japanese|jap|jpn)\b/i.test(text))
    langs.push("\u{1F1EF}\u{1F1F5} Japanese");
  if (/\bdual[- ]?audio\b/i.test(text))
    langs.push("\u{1F310} Dual-Audio");
  if (/\bmulti[- ]?audio\b/i.test(text))
    langs.push("\u{1F310} Multi-Audio");
  if (langs.length === 0 && opt.defaultLang) {
    langs.push(opt.defaultLang);
  }
  var uniqueLangs = Array.from(new Set(langs));
  var sizeMatch = text.match(/(?:💾\s*|\[|\b)([0-9.]+\s*[GM]B)(?:\]|\b)/i);
  var rawSize = opt.size || (sizeMatch ? sizeMatch[1] : "");
  var size = rawSize ? rawSize.replace(/([0-9.]+)\s*([GM]B)/i, "$1 $2").toUpperCase() : "";
  var server = opt.server || "";
  if (!server) {
    var grpMatch = text.match(/-([a-zA-Z0-9_]+)(?:\.[a-z]{3})?$/i);
    if (grpMatch && grpMatch[1].length > 2 && grpMatch[1].length < 15)
      server = grpMatch[1];
  }
  var nameParts = [];
  if (opt.latency)
    nameParts.push("\u{1F7E2} FAST (" + opt.latency + "ms)");
  nameParts.push(opt.provider || "Stream");
  if (server)
    nameParts.push("\u{1F3F7}\uFE0F " + server);
  if (res)
    nameParts.push(res);
  if (source)
    nameParts.push(source);
  if (codecs.length)
    nameParts.push(codecs.join(" "));
  if (hdr.length)
    nameParts.push(hdr.join(" "));
  if (audio.length)
    nameParts.push(audio[0]);
  if (uniqueLangs.length) {
    var dualTag = uniqueLangs.find(function(l) {
      return l.indexOf("Dual") !== -1 || l.indexOf("Multi") !== -1;
    });
    if (dualTag)
      nameParts.push(dualTag);
    else
      nameParts.push(uniqueLangs.slice(0, 2).join(" + "));
  }
  if (opt.seeders !== void 0 && opt.seeders !== null && opt.seeders !== "") {
    nameParts.push("\u{1F331} " + opt.seeders);
  }
  var nameLine = nameParts.join(" \u2022 ");
  var filename = (opt.filename || "").trim();
  if (!filename || filename === opt.title) {
    var baseTitle = (opt.title || "Video").replace(/[^a-zA-Z0-9]+/g, ".");
    var yr = opt.year ? "." + opt.year : "";
    var se = opt.season && opt.episode ? ".S" + String(opt.season).padStart(2, "0") + "E" + String(opt.episode).padStart(2, "0") : "";
    var r = res ? "." + res.replace(/\s+/g, ".") : "";
    var s = source ? "." + source : "";
    var c = codecs.length ? "." + codecs.join(".") : "";
    var a = audio.length ? "." + audio[0].replace(/[^a-zA-Z0-9]+/g, ".") : "";
    var g = server ? "-" + server.replace(/[\s\-_]+/g, "") : "-" + (opt.provider || "Release");
    filename = baseTitle + yr + se + r + s + c + a + g + ".mkv";
  }
  var specTags = [res, source].concat(codecs).filter(Boolean);
  var seasonEp = opt.season && opt.episode ? " \u2022 S" + String(opt.season).padStart(2, "0") + "E" + String(opt.episode).padStart(2, "0") : "";
  var line1 = "\u{1F3AC} " + (opt.title || "Unknown") + (opt.year ? " (" + opt.year + ")" : "") + seasonEp + (specTags.length ? " [" + specTags.join(" \u2022 ") + "]" : "");
  var line2 = "\u{1F4C4} " + filename;
  var av = hdr.concat(audio);
  var line3 = av.length ? "\u{1F48E} " + av.join(" \u2022 ") : "";
  var line4 = uniqueLangs.length ? "\u{1F310} " + uniqueLangs.join(" \u2022 ") : "";
  var meta = [];
  if (size)
    meta.push("\u{1F4E6} " + size);
  if (opt.seeders !== void 0 && opt.seeders !== null && opt.seeders !== "")
    meta.push("\u{1F7E2} " + opt.seeders + " Seeders");
  if (server)
    meta.push("\u{1F3F7}\uFE0F " + server);
  meta.push("\u{1F517} " + (opt.provider || "Stream"));
  var line5 = meta.join(" \u2022 ");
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
    size: size || ""
  };
}
var import_cheerio_without_node_native = __toESM(require("cheerio-without-node-native"));
var REANIME_DOMAINS = [
  "https://reanime.cz",
  "https://reanime.to",
  "https://reanime.wtf"
];
var REANIME_BASE = "https://reanime.cz";
var FLIXCLOUD_BASE = "https://flixcloud.cc";
var TMDB_API_KEY = "1865f43a0549ca50d341dd9ab8b29f49";
var ANILIST_URL = "https://graphql.anilist.co";
var ARM_BASE = "https://arm.haglund.dev/api/v2";
var CINEMETA_URL = "https://v3-cinemeta.strem.io/meta";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
var HEADERS = {
  "User-Agent": USER_AGENT,
  "Accept": "application/json, text/plain, */*",
  "Accept-Language": "en-US,en;q=0.9"
};
var FLIX_HEADERS = {
  "User-Agent": USER_AGENT,
  "Accept": "*/*",
  "Origin": FLIXCLOUD_BASE,
  "Referer": `${FLIXCLOUD_BASE}/`
};
var activeBaseUrl = REANIME_BASE;
function absolutize(path, base = activeBaseUrl) {
  if (!path)
    return "";
  if (path.startsWith("http"))
    return path;
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${cleanPath}`;
}
function fetchText(_0) {
  return __async(this, arguments, function* (url, options = {}) {
    const isAbsolute = url.startsWith("http");
    const urlsToTry = isAbsolute ? [url] : REANIME_DOMAINS.map((domain) => absolutize(url, domain));
    let lastError = null;
    for (const tryUrl of urlsToTry) {
      try {
        const response = yield fetch(tryUrl, __spreadProps(__spreadValues({}, options), {
          headers: __spreadValues(__spreadValues({}, HEADERS), options.headers || {})
        }));
        if (response.ok) {
          if (!isAbsolute) {
            const match = tryUrl.match(/^(https?:\/\/[^\/]+)/);
            if (match)
              activeBaseUrl = match[1];
          }
          return yield response.text();
        }
        lastError = new Error(`Reanime HTTP ${response.status}: ${tryUrl}`);
      } catch (e) {
        lastError = e;
      }
    }
    throw lastError || new Error(`Failed to fetch: ${url}`);
  });
}
function fetchJson(_0) {
  return __async(this, arguments, function* (url, options = {}) {
    const text = yield fetchText(url, __spreadProps(__spreadValues({}, options), {
      headers: __spreadValues({
        "Accept": "application/json, text/plain, */*"
      }, options.headers || {})
    }));
    return JSON.parse(text);
  });
}
function getTmdbInfo(tmdbId, mediaType) {
  return __async(this, null, function* () {
    const endpoint = mediaType === "tv" ? "tv" : "movie";
    const url = `https://api.tmdb.org/3/${endpoint}/${tmdbId}?api_key=${TMDB_API_KEY}&append_to_response=external_ids`;
    try {
      const data = yield fetchJson(url);
      return {
        title: data.name || data.title || data.original_name || data.original_title || "",
        year: ((data.first_air_date || data.release_date || "").match(/\d{4}/) || [null])[0],
        imdbId: data.external_ids && data.external_ids.imdb_id
      };
    } catch (_) {
      return { title: "", year: null, imdbId: null };
    }
  });
}
function getAnilistInfo(alId) {
  return __async(this, null, function* () {
    var _a, _b, _c, _d, _e;
    const query = "query($id:Int){Media(id:$id){id title{english romaji native} startDate{year}}}";
    try {
      const json = yield fetchJson(ANILIST_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables: { id: parseInt(alId, 10) } })
      });
      const media = (_a = json.data) == null ? void 0 : _a.Media;
      if (!media)
        return { title: "", year: null };
      return {
        title: ((_b = media.title) == null ? void 0 : _b.english) || ((_c = media.title) == null ? void 0 : _c.romaji) || ((_d = media.title) == null ? void 0 : _d.native) || "",
        year: ((_e = media.startDate) == null ? void 0 : _e.year) || null
      };
    } catch (_) {
      return { title: "", year: null };
    }
  });
}
function getSyncInfo(id, mediaType, season, episode) {
  return __async(this, null, function* () {
    const isImdb = typeof id === "string" && id.indexOf("tt") === 0;
    const getCinemetaInfo = (imdbId2) => __async(this, null, function* () {
      const type = mediaType === "movie" ? "movie" : "series";
      const url = `${CINEMETA_URL}/${type}/${imdbId2}.json`;
      try {
        const data = yield fetchJson(url);
        const meta = data.meta;
        if (!meta)
          throw new Error("No Cinemeta metadata");
        if (mediaType === "movie")
          return { date: meta.released ? meta.released.split("T")[0] : null, title: meta.name, dayIndex: 1 };
        const videos = meta.videos || [];
        const target = videos.find((v) => v.season == season && v.episode == episode);
        if (!target || !target.released)
          return { date: null, title: null, dayIndex: 1 };
        const targetDate = target.released.split("T")[0];
        const dayIndex = videos.filter((v) => v.season == season && v.released && v.released.split("T")[0] === targetDate && parseInt(v.episode) < parseInt(episode)).length + 1;
        return { date: targetDate, title: target.name || null, dayIndex };
      } catch (_) {
        return { date: null, title: null, dayIndex: 1 };
      }
    });
    if (isImdb) {
      const info = yield getCinemetaInfo(id);
      if (info.date)
        return { imdbId: id, releaseDate: info.date, episodeTitle: info.title, dayIndex: info.dayIndex, episode };
      throw new Error("Could not find release date on Cinemeta");
    }
    const tmdbUrl = `https://api.tmdb.org/3/${mediaType === "movie" ? "movie" : "tv"}/${id}?api_key=${TMDB_API_KEY}&append_to_response=external_ids`;
    const details = yield fetchJson(tmdbUrl);
    let imdbId = details.external_ids && details.external_ids.imdb_id || details.imdb_id || null;
    const title = details.name || details.title || null;
    if (!imdbId) {
      try {
        const armData = yield fetchJson(`${ARM_BASE}/themoviedb?id=${id}`);
        imdbId = Array.isArray(armData) && armData.length > 0 ? armData[0].imdb : null;
      } catch (_) {
      }
    }
    if (!imdbId)
      throw new Error(`No IMDb ID found for TMDB ${id}`);
    const cMeta = yield getCinemetaInfo(imdbId);
    let finalDate = cMeta.date;
    if (mediaType === "movie" && details.release_date)
      finalDate = details.release_date;
    if (!finalDate)
      throw new Error(`Could not find release date for ID ${imdbId}`);
    return {
      imdbId,
      tmdbId: id,
      releaseDate: finalDate,
      title,
      episodeTitle: cMeta.title,
      dayIndex: cMeta.dayIndex,
      episode
    };
  });
}
function resolveByDate(releaseDateStr, showTitle, originalEpisode, episodeTitle, dayIndex) {
  return __async(this, null, function* () {
    var _a, _b;
    if (!releaseDateStr || !/^\d{4}-\d{2}-\d{2}/.test(releaseDateStr))
      return null;
    const query = "query($search:String){Page(perPage:20){media(search:$search,type:ANIME){id type format title{romaji english native}startDate{year month day}endDate{year month day}episodes streamingEpisodes{title}}}}";
    try {
      const json = yield fetchJson(ANILIST_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables: { search: showTitle } })
      });
      const candidates = ((_b = (_a = json.data) == null ? void 0 : _a.Page) == null ? void 0 : _b.media) || [];
      if (candidates.length === 0)
        return null;
      const targetDate = new Date(releaseDateStr);
      for (const anime of candidates) {
        const s = anime.startDate;
        const startStr = s.year && s.month && s.day ? `${s.year}-${String(s.month).padStart(2, "0")}-${String(s.day).padStart(2, "0")}` : null;
        if (!startStr)
          continue;
        const startDate = new Date(startStr);
        const diffDays = Math.ceil(Math.abs(targetDate.getTime() - startDate.getTime()) / (1e3 * 60 * 60 * 24));
        let isMatch = false;
        if (anime.format === "MOVIE" || anime.format === "SPECIAL" || anime.episodes === 1) {
          if (diffDays <= 2)
            isMatch = true;
        } else {
          const startLimit = new Date(startDate);
          startLimit.setDate(startLimit.getDate() - 2);
          if (targetDate >= startLimit) {
            if (anime.endDate && anime.endDate.year) {
              const endDate = new Date(anime.endDate.year, (anime.endDate.month || 12) - 1, anime.endDate.day || 31);
              endDate.setDate(endDate.getDate() + 2);
              if (targetDate <= endDate)
                isMatch = true;
            } else {
              isMatch = true;
            }
          }
        }
        if (isMatch) {
          const isTV = anime.format !== "MOVIE" && anime.format !== "SPECIAL" && anime.episodes !== 1;
          let episodeNum = isTV && originalEpisode ? originalEpisode : dayIndex || 1;
          const episodes = anime.streamingEpisodes || [];
          if (episodes.length > 1 && episodeTitle) {
            const cleanTarget = episodeTitle.toLowerCase().replace(/[^a-z0-9]/g, "");
            for (let j = 0; j < episodes.length; j++) {
              const cleanAl = (episodes[j].title || "").toLowerCase().replace(/[^a-z0-9]/g, "");
              if (cleanAl && (cleanAl.indexOf(cleanTarget) !== -1 || cleanTarget.indexOf(cleanAl) !== -1)) {
                episodeNum = j + 1;
                break;
              }
            }
          }
          return { alId: anime.id, episode: episodeNum, title: anime.title.english || anime.title.romaji || anime.title.native };
        }
      }
    } catch (_) {
    }
    return null;
  });
}
function normalizeTitle(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
function scoreCandidate(title, query, year, targetAnilistId, candidateAnilistId) {
  if (targetAnilistId && candidateAnilistId && String(targetAnilistId) === String(candidateAnilistId)) {
    return 1e3;
  }
  const a = normalizeTitle(title);
  const b = normalizeTitle(query);
  if (!a || !b)
    return 0;
  let score = 0;
  if (a === b)
    score += 100;
  if (a.includes(b) || b.includes(a))
    score += 50;
  const words = b.split(/\s+/).filter(Boolean);
  for (const word of words)
    if (a.includes(word))
      score += 4;
  if (year && String(title).includes(String(year)))
    score += 10;
  return score;
}
function extractAnilistId(item) {
  var _a, _b, _c;
  const direct = item && (item.anilist_id || item.anilistId);
  if (direct)
    return String(direct);
  const imageUrls = [
    (_a = item == null ? void 0 : item.cover_image) == null ? void 0 : _a.extra_large,
    (_b = item == null ? void 0 : item.cover_image) == null ? void 0 : _b.large,
    (_c = item == null ? void 0 : item.cover_image) == null ? void 0 : _c.medium,
    item == null ? void 0 : item.banner_image
  ].filter(Boolean);
  for (const url of imageUrls) {
    const match = String(url).match(/\/b?x?(\d+)-|\/(\d+)[-.]/);
    if (match)
      return match[1] || match[2];
  }
  return null;
}
function searchReanimeAnime(query, year, targetAnilistId = null) {
  return __async(this, null, function* () {
    const endpoints = [
      `/api/v1/search?q=${encodeURIComponent(query)}&limit=36`,
      `/api/search?q=${encodeURIComponent(query)}`
    ];
    const candidates = [];
    for (const endpoint of endpoints) {
      try {
        const text = yield fetchText(endpoint);
        if (text.trim().startsWith("{") || text.trim().startsWith("[")) {
          const json = JSON.parse(text);
          const list = json.results || json.data || json.anime || (Array.isArray(json) ? json : null);
          if (Array.isArray(list)) {
            list.forEach((item) => {
              const rawSlug = item.anime_id || item.slug || item.id || item.url;
              if (rawSlug) {
                const cleanSlug = String(rawSlug).replace(/-[a-z0-9]{6}$/, "");
                const titles = [];
                if (typeof item.title === "object" && item.title) {
                  if (item.title.english)
                    titles.push(item.title.english);
                  if (item.title.romaji)
                    titles.push(item.title.romaji);
                  if (item.title.native)
                    titles.push(item.title.native);
                } else if (item.title) {
                  titles.push(item.title);
                }
                if (item.name)
                  titles.push(item.name);
                if (titles.length === 0)
                  titles.push(cleanSlug);
                const alId = extractAnilistId(item);
                let bestScore = 0;
                for (const t of titles) {
                  const sc = scoreCandidate(t, query, year, targetAnilistId, alId);
                  if (sc > bestScore)
                    bestScore = sc;
                }
                candidates.push({
                  slug: String(rawSlug),
                  cleanSlug,
                  title: titles[0],
                  anilistId: alId,
                  score: bestScore
                });
              }
            });
          }
        }
      } catch (_) {
      }
      if (candidates.some((c) => c.score >= 1e3))
        break;
      if (candidates.length > 0 && !targetAnilistId)
        break;
    }
    const unique = [];
    const seen = /* @__PURE__ */ new Set();
    for (const candidate of candidates) {
      if (!candidate.slug || seen.has(candidate.slug))
        continue;
      seen.add(candidate.slug);
      unique.push(candidate);
    }
    unique.sort((a, b) => b.score - a.score);
    return unique.length > 0 && unique[0].score >= 50 ? unique[0] : null;
  });
}
function getFlixEmbeds(slug, episodeNumber, language, anilistId) {
  return __async(this, null, function* () {
    const watchPath = `/watch/${slug || "anime"}?ep=${episodeNumber}`;
    if (anilistId) {
      try {
        const flixUrl = `/api/flix/${anilistId}/${episodeNumber}`;
        const json = yield fetchJson(flixUrl, {
          headers: { "Referer": absolutize(watchPath) }
        });
        if (json.success && Array.isArray(json.servers) && json.servers.length > 0) {
          const filtered = language ? json.servers.filter((s) => s.dataType && s.dataType.toLowerCase() === language.toLowerCase()) : json.servers;
          return {
            watchUrl: absolutize(watchPath),
            servers: filtered,
            embeds: filtered.map((s) => s.dataLink).filter(Boolean)
          };
        }
      } catch (_) {
      }
    }
    if (slug) {
      try {
        const animeApiUrl = `/api/v1/anime/${slug}`;
        const animeData = yield fetchJson(animeApiUrl);
        const alId = animeData == null ? void 0 : animeData.anilist_id;
        if (alId) {
          const flixUrl = `/api/flix/${alId}/${episodeNumber}`;
          const json = yield fetchJson(flixUrl, {
            headers: { "Referer": absolutize(watchPath) }
          });
          if (json.success && Array.isArray(json.servers) && json.servers.length > 0) {
            const filtered = language ? json.servers.filter((s) => s.dataType && s.dataType.toLowerCase() === language.toLowerCase()) : json.servers;
            return {
              watchUrl: absolutize(watchPath),
              servers: filtered,
              embeds: filtered.map((s) => s.dataLink).filter(Boolean)
            };
          }
        }
      } catch (_) {
      }
      try {
        const html = yield fetchText(`/anime/${slug}?_ep=${episodeNumber}`);
        const anilistMatch = html.match(/anilist_id:\s*(\d+)/);
        if (anilistMatch) {
          const alId = anilistMatch[1];
          const flixUrl = `/api/flix/${alId}/${episodeNumber}`;
          const json = yield fetchJson(flixUrl, {
            headers: { "Referer": absolutize(watchPath) }
          });
          if (json.success && Array.isArray(json.servers) && json.servers.length > 0) {
            const filtered = language ? json.servers.filter((s) => s.dataType && s.dataType.toLowerCase() === language.toLowerCase()) : json.servers;
            return {
              watchUrl: absolutize(watchPath),
              servers: filtered,
              embeds: filtered.map((s) => s.dataLink).filter(Boolean)
            };
          }
        }
      } catch (_) {
      }
    }
    return { watchUrl: absolutize(watchPath), servers: [], embeds: [] };
  });
}
function extractFlixCloudDownload(embedUrl) {
  return __async(this, null, function* () {
    try {
      const match = embedUrl.match(/\/e\/([a-z0-9]+)/i);
      const aid = match ? match[1] : null;
      if (!aid)
        return null;
      const nodeCrypto = require("crypto");
      const sha256hex = (s) => nodeCrypto.createHash("sha256").update(s).digest("hex");
      const rt = (b64) => Buffer.from(b64, "base64");
      const dlHeaders = {
        "Accept": "*/*",
        "Referer": `${FLIXCLOUD_BASE}/`,
        "User-Agent": USER_AGENT
      };
      const htmlRes = yield fetch(`${FLIXCLOUD_BASE}/e/${aid}?v=2&autoplay=true`, {
        headers: { "Referer": `${REANIME_BASE}/`, "User-Agent": USER_AGENT }
      });
      if (!htmlRes.ok)
        return null;
      const html = yield htmlRes.text();
      const ssrMatch = html.match(/\{type:"data",data:(\{)/);
      if (!ssrMatch)
        return null;
      let depth = 0;
      const start = html.indexOf("{", ssrMatch.index + ssrMatch[0].length - 1);
      let ssrStr = "";
      for (let i = start; i < html.length; i++) {
        if (html[i] === "{") depth++;
        else if (html[i] === "}" && --depth === 0) {
          ssrStr = html.slice(start, i + 1);
          break;
        }
      }
      if (!ssrStr)
        return null;
      const data = new Function("return (" + ssrStr + ")")();
      const seed = data && data.obfuscation_seed;
      if (!seed)
        return null;
      let e = seed;
      for (let i = 0; i < 3; i++) e = sha256hex(e + i);
      let l = e;
      for (let i = 0; i < 3; i++) l = sha256hex(l + i);
      const keyField = "kf_" + e.substring(8, 16);
      const ivField = "ivf_" + e.substring(16, 24);
      const containerName = "cd_" + e.substring(24, 32);
      const arrayName = "ad_" + e.substring(32, 40);
      const objectName = "od_" + e.substring(40, 48);
      const tokenField = e.substring(48, 64) + "_" + e.substring(56, 64);
      const keyFrag2Field = l.substring(0, 16) + "_" + l.substring(16, 24);
      const obj = data.obfuscated_crypto_data[containerName][arrayName][0][objectName];
      const frag1 = rt(obj[keyField]);
      const iv = rt(obj[ivField]);
      const kf2 = rt(data[keyFrag2Field]);
      const token = data[tokenField];
      if (!token)
        return null;
      const tokRes = yield fetch(`${FLIXCLOUD_BASE}/api/m3u8/${token}`, { headers: dlHeaders });
      if (!tokRes.ok)
        return null;
      const tokData = yield tokRes.json();
      const vidKey = sha256hex(token + "vid").substring(0, 10);
      const keyKey = sha256hex(token + "key").substring(0, 10);
      const v_bytes = rt(tokData[vidKey]);
      const T_bytes = rt(tokData[keyKey]);
      if (!v_bytes.length || !T_bytes.length)
        return null;
      const { instance } = yield WebAssembly.instantiate(rt(data.w_payload));
      const { _s, _r, memory } = instance.exports;
      const h = new Uint8Array(memory.buffer);
      const len = frag1.length;
      const y = 1000, v = 1000 + len, T = 1000 + 2 * len, out = 1000 + 3 * len;
      h.set(frag1, y);
      h.set(kf2, v);
      h.set(T_bytes, T);
      _s(parseInt(seed.substring(0, 8), 16));
      _r(y, v, T, out, len);
      const wasmOut = Buffer.from(h.subarray(out, out + len));
      const pbk = nodeCrypto.pbkdf2Sync(wasmOut, seed, 1000, 32, "sha256");
      const r = Buffer.from(pbk);
      for (let i = 0; i < 32; i++) r[i] ^= seed.charCodeAt(i % seed.length);
      const aesKey = nodeCrypto.createHash("sha256").update(r).digest();
      const decipher = nodeCrypto.createDecipheriv("aes-256-cbc", aesKey, iv);
      const url = Buffer.concat([decipher.update(v_bytes), decipher.final()]).toString("utf8").trim();
      if (!url.startsWith("http"))
        return null;
      return {
        url,
        quality: "1080p",
        size: "Adaptive HLS",
        type: "m3u8",
        headers: dlHeaders,
        ready: true
      };
    } catch (_) {
      return null;
    }
  });
}
function getStreams(tmdbId, mediaType = "tv", season = null, episode = null) {
  return __async(this, null, function* () {
    try {
      if (mediaType !== "tv" && mediaType !== "movie")
        return [];
      let alId = null;
      let episodeNumber = mediaType === "tv" ? Number(episode || 1) : 1;
      let searchTitle = "";
      let searchYear = null;
      if (typeof tmdbId === "string" && tmdbId.indexOf("anilist:") === 0) {
        alId = tmdbId.split(":")[1];
      } else {
        try {
          const syncInfo = yield getSyncInfo(tmdbId, mediaType, season, episodeNumber);
          searchTitle = syncInfo.title;
          if (syncInfo.releaseDate) {
            searchYear = syncInfo.releaseDate.substring(0, 4);
          }
          const syncResult = yield resolveByDate(syncInfo.releaseDate, syncInfo.title, episodeNumber, syncInfo.episodeTitle, syncInfo.dayIndex);
          if (syncResult && syncResult.alId) {
            alId = String(syncResult.alId);
            episodeNumber = syncResult.episode;
            searchTitle = syncResult.title;
          }
        } catch (_) {
        }
        if (!searchTitle || !searchYear) {
          try {
            const tmdb = yield getTmdbInfo(tmdbId, mediaType);
            if (!searchTitle)
              searchTitle = tmdb.title;
            if (!searchYear)
              searchYear = tmdb.year;
          } catch (_) {
          }
        }
      }
      const serversByLang = {};
      let watchUrl = "";
      if (alId) {
        for (const lang of ["sub", "dub"]) {
          try {
            const res = yield getFlixEmbeds(null, episodeNumber, lang, alId);
            if (res.servers && res.servers.length > 0) {
              serversByLang[lang] = res.servers;
              if (res.watchUrl)
                watchUrl = res.watchUrl;
            }
          } catch (_) {
          }
        }
      }
      if (Object.keys(serversByLang).length === 0) {
        if (!searchTitle && alId) {
          const alInfo = yield getAnilistInfo(alId);
          searchTitle = alInfo.title;
          searchYear = alInfo.year;
        }
        if (searchTitle) {
          const anime = yield searchReanimeAnime(searchTitle, searchYear, alId);
          if (anime) {
            const slug = anime.slug;
            const finalAlId = alId || anime.anilistId;
            for (const lang of ["sub", "dub"]) {
              try {
                const res = yield getFlixEmbeds(slug, episodeNumber, lang, finalAlId);
                if (res.servers && res.servers.length > 0) {
                  serversByLang[lang] = res.servers;
                  if (res.watchUrl)
                    watchUrl = res.watchUrl;
                }
              } catch (_) {
              }
            }
          }
        }
      }
      if (Object.keys(serversByLang).length === 0)
        return [];
      const streams = [];
      const seen = /* @__PURE__ */ new Set();
      const tasks = [];
      for (const language of ["sub", "dub"]) {
        const serverList = serversByLang[language] || [];
        for (let i = 0; i < serverList.length; i++) {
          const server = serverList[i];
          const dataLink = server.dataLink;
          if (!dataLink)
            continue;
          const serverName = server.serverName || `HD-${i + 1}`;
          const langUpper = language.toUpperCase();
          const displayTitle = searchTitle || "Anime";
          const streamTitle = mediaType === "movie" ? `${displayTitle} (${langUpper})` : `${displayTitle} - Episode ${episodeNumber} (${langUpper})`;
          tasks.push((() => __async(this, null, function* () {
            try {
              const directDl = yield extractFlixCloudDownload(dataLink);
              if (directDl && directDl.url) {
                const qStr = directDl.quality || "1080p";
                const langLabel = langUpper === "DUB" ? "English Dub" : "Japanese Sub";
                const card = formatCholeCard({
                  provider: "Reanime",
                  title: displayTitle,
                  year: searchYear || "",
                  season: mediaType === "tv" ? season || 1 : null,
                  episode: mediaType === "tv" ? episodeNumber : null,
                  filename: `${displayTitle} ${searchYear ? "(" + searchYear + ") " : ""}E${episodeNumber} [${langLabel}] [${serverName}]`,
                  server: `${serverName} (${langUpper})`,
                  quality: qStr,
                  size: directDl.size !== "Unknown" ? directDl.size : "",
                  url: directDl.url
                });
                return __spreadProps(__spreadValues({}, card), {
                  url: directDl.url,
                  headers: directDl.headers,
                  behaviorHints: directDl.headers ? { proxyHeaders: { request: directDl.headers } } : void 0,
                  provider: "reanime",
                  type: "mkv"
                });
              }
            } catch (_) {
            }
            return null;
          }))());
        }
      }
      const results = yield Promise.all(tasks);
      for (const res of results) {
        if (res && res.url && !seen.has(res.name)) {
          seen.add(res.name);
          streams.push(res);
        }
      }
      const qualityRank = {
        "auto": 4e3,
        "adaptive": 4e3,
        "2160p": 2160,
        "4k": 2160,
        "1080p": 1080,
        "720p": 720,
        "480p": 480,
        "360p": 360,
        "unknown": 0
      };
      streams.sort((a, b) => {
        var _a, _b;
        const qa = qualityRank[(_a = a.quality) == null ? void 0 : _a.toLowerCase()] || 0;
        const qb = qualityRank[(_b = b.quality) == null ? void 0 : _b.toLowerCase()] || 0;
        return qb - qa;
      });
      return streams;
    } catch (error) {
      console.error(`[Reanime] Error: ${error.message}`);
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
