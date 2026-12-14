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

const BASE_URL = "https://media.tung.download";
const TMDB_API_KEYS = [
  "1865f43a0549ca50d341dd9ab8b29f49",
  "439c478a771f35c05022f9feabcca01c",
  "8265bd1679663a7ea12ac168da84d2e8"
];
const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36",
  "Referer": `${BASE_URL}/`,
  "Origin": BASE_URL
};

if (typeof AbortSignal !== "undefined" && !AbortSignal.timeout) {
  AbortSignal.timeout = function (ms) {
    const controller = new AbortController();
    setTimeout(function () {
      try {
        controller.abort();
      } catch (_) {}
    }, ms);
    return controller.signal;
  };
}

function formatSize(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return "";
  if (n >= 1024 * 1024 * 1024) return (n / (1024 * 1024 * 1024)).toFixed(2) + " GB";
  return (n / (1024 * 1024)).toFixed(0) + " MB";
}

function formatCholeCard(opt) {
  const filename = opt.filename || opt.rawTitle || "Stream.mkv";
  const text = `${filename} ${opt.rawTitle || ""}`;

  let res = "1080p FHD";
  let qualitySlug = "1080p";
  if (/\b(?:2160p|4k|uhd)\b/i.test(text)) {
    res = "4K UHD";
    qualitySlug = "4k";
  } else if (/\b(?:1080p|fhd)\b/i.test(text)) {
    res = "1080p FHD";
    qualitySlug = "1080p";
  } else if (/\b(?:720p|hd)\b/i.test(text)) {
    res = "720p HD";
    qualitySlug = "720p";
  } else if (/\b(?:480p|sd)\b/i.test(text)) {
    res = "480p SD";
    qualitySlug = "480p";
  }

  let source = "WEB-DL";
  if (/\bremux\b/i.test(text)) source = "REMUX";
  else if (/\b(?:bluray|bdrip|brrip)\b/i.test(text)) source = "BluRay";
  else if (/\bhdtv\b/i.test(text)) source = "HDTV";

  const codecs = [];
  if (/\b(?:hevc|x265|h\.?265)\b/i.test(text)) codecs.push("HEVC");
  else if (/\b(?:x264|h\.?264|avc)\b/i.test(text)) codecs.push("AVC");

  const hdr = [];
  if (/\b(?:dv|dolby.?vision)\b/i.test(text)) hdr.push("DV");
  if (/\bhdr10\+?\b/i.test(text)) hdr.push("HDR10");

  const audio = [];
  if (/\b(?:atmos)\b/i.test(text)) audio.push("Atmos");
  else if (/\b(?:truehd|dts-?hd)\b/i.test(text)) audio.push("TrueHD");
  else if (/\b(?:ddp|dd\+|eac3)\b/i.test(text)) audio.push("DD+");
  else if (/\b(?:dd5\.1|ac3|dd)\b/i.test(text)) audio.push("DD 5.1");
  else if (/\b(?:aac)\b/i.test(text)) audio.push("AAC");

  const langs = [];
  if (/\b(?:hindi|hin)\b/i.test(text)) langs.push("\u{1F1EE}\u{1F1F3} Hindi");
  if (/\b(?:multi|dual)\b/i.test(text)) langs.push("\u{1F310} Multi-Audio");
  if (langs.length === 0) langs.push("\u{1F1EC}\u{1F1E7} English");

  const seStr = opt.season && opt.episode
    ? ` \u2022 S${String(opt.season).padStart(2, "0")}E${String(opt.episode).padStart(2, "0")}`
    : "";
  const yrStr = opt.year ? ` (${opt.year})` : "";
  const specTags = [res, source, ...codecs, ...hdr].filter(Boolean);
  const line1 = `\u{1F3AC} ${opt.title || "Stream"}${yrStr}${seStr} [${specTags.join(" \u2022 ")}]`;
  const line2 = `\u{1F4C4} ${filename}`;
  const av = [...hdr, ...audio];
  const line3 = av.length ? `\u{1F48E} ${av.join(" \u2022 ")}` : "";
  const line4 = `\u{1F310} ${langs.join(" \u2022 ")}`;
  const meta = [];
  if (opt.sizeStr) meta.push(`\u{1F4E6} ${opt.sizeStr}`);
  meta.push("\u{1F3F7}\uFE0F Cached Direct");
  meta.push("\u{1F517} TungTube");
  const body = [line1, line2, line3, line4, meta.join(" \u2022 ")].filter(Boolean).join(" ");

  return {
    name: body,
    description: body,
    title: body,
    quality: qualitySlug,
    size: opt.sizeStr || ""
  };
}

function resolveTmdb(id, mediaType) {
  return __async(this, null, function* () {
    const isTv = mediaType === "tv" || mediaType === "series";
    const endpoint = isTv ? "tv" : "movie";
    const isImdb = typeof id === "string" && id.startsWith("tt");

    if (!isImdb && /^\d+$/.test(String(id))) {
      for (const key of TMDB_API_KEYS) {
        try {
          const r = yield fetch(`https://api.tmdb.org/3/${endpoint}/${id}?api_key=${key}`, {
            headers: { Accept: "application/json", "User-Agent": HEADERS["User-Agent"] },
            signal: AbortSignal.timeout(4000)
          });
          if (r.ok) {
            const d = yield r.json();
            return {
              tmdbId: String(id),
              title: d.title || d.name || "",
              year: (d.release_date || d.first_air_date || "").split("-")[0]
            };
          }
        } catch (_) {}
      }
      return { tmdbId: String(id), title: "", year: "" };
    }

    if (isImdb) {
      for (const key of TMDB_API_KEYS) {
        try {
          const r = yield fetch(`https://api.tmdb.org/3/find/${id}?api_key=${key}&external_source=imdb_id`, {
            headers: { Accept: "application/json", "User-Agent": HEADERS["User-Agent"] },
            signal: AbortSignal.timeout(4000)
          });
          if (r.ok) {
            const d = yield r.json();
            const arr = isTv ? d.tv_results : d.movie_results;
            if (arr && arr.length > 0) {
              const item = arr[0];
              return {
                tmdbId: String(item.id),
                title: item.title || item.name || "",
                year: (item.release_date || item.first_air_date || "").split("-")[0]
              };
            }
          }
        } catch (_) {}
      }
      try {
        const cr = yield fetch(`https://v3-cinemeta.strem.io/meta/${isTv ? "series" : "movie"}/${id}.json`, {
          signal: AbortSignal.timeout(4000)
        });
        if (cr.ok) {
          const cd = yield cr.json();
          if (cd && cd.meta && cd.meta.moviedb_id) {
            return {
              tmdbId: String(cd.meta.moviedb_id),
              title: cd.meta.name || "",
              year: cd.meta.year ? String(cd.meta.year).split(/[-–]/)[0] : ""
            };
          }
        }
      } catch (_) {}
    }
    return null;
  });
}

function getStreams(tmdbId, mediaType = "movie", season = 1, episode = 1) {
  return __async(this, null, function* () {
    try {
      const isTv = mediaType === "tv" || mediaType === "series";
      const sNum = parseInt(season, 10) || 1;
      const epNum = parseInt(episode, 10) || 1;
      const meta = yield resolveTmdb(tmdbId, isTv ? "tv" : "movie");
      if (!meta || !meta.tmdbId) return [];

      const streamsUrl = isTv
        ? `${BASE_URL}/api/streams/tv/${meta.tmdbId}?season=${sNum}&episode=${epNum}&hevc=1`
        : `${BASE_URL}/api/streams/movie/${meta.tmdbId}?hevc=1`;

      const sRes = yield fetch(streamsUrl, {
        headers: HEADERS,
        signal: AbortSignal.timeout(8000)
      });
      if (!sRes.ok) return [];
      const sData = yield sRes.json();
      const items = Array.isArray(sData && sData.items) ? sData.items : [];
      const cached = items.filter((x) => x && x.cached && x.info_hash && x.magnet);
      if (cached.length === 0) return [];

      // Pick up to 5 cached torrents prioritizing quality diversity (4K, 1080p, 720p)
      const picks = [];
      const seenHashes = new Set();
      const buckets = [
        (t) => /\b(?:2160p|4k|uhd)\b/i.test(t),
        (t) => /\b1080p\b/i.test(t),
        (t) => /\b720p\b/i.test(t),
        () => true
      ];
      for (const pred of buckets) {
        for (const item of cached) {
          if (picks.length >= 5) break;
          if (!seenHashes.has(item.info_hash) && pred(item.title || "")) {
            seenHashes.add(item.info_hash);
            picks.push(item);
            if (picks.length >= 2 && pred !== buckets[3]) break;
          }
        }
      }

      const played = yield Promise.all(
        picks.map((pick) =>
          fetch(`${BASE_URL}/api/play`, {
            method: "POST",
            headers: Object.assign({}, HEADERS, { "Content-Type": "application/json" }),
            body: JSON.stringify({
              info_hash: pick.info_hash,
              magnet: pick.magnet,
              season: isTv ? sNum : undefined,
              episode: isTv ? epNum : undefined,
              label: `${meta.title || meta.tmdbId}${isTv ? ` S${sNum}:E${epNum}` : meta.year ? ` ${meta.year}` : ""}`
            }),
            signal: AbortSignal.timeout(8000)
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((p) => (p && p.state === "ready" && p.url ? { pick, p } : null))
            .catch(() => null)
        )
      );

      const finalStreams = [];
      const seenUrls = new Set();
      for (const entry of played) {
        if (!entry) continue;
        const { pick, p } = entry;
        const fullUrl = p.url.startsWith("http") ? p.url : `${BASE_URL}${p.url}`;
        if (seenUrls.has(fullUrl)) continue;
        seenUrls.add(fullUrl);

        const sizeStr = formatSize(p.size || pick.size);
        const card = formatCholeCard({
          title: meta.title || "Stream",
          year: meta.year,
          season: isTv ? sNum : null,
          episode: isTv ? epNum : null,
          filename: p.file || pick.title,
          rawTitle: pick.title,
          sizeStr
        });

        finalStreams.push({
          name: card.name,
          description: card.description,
          title: card.title,
          url: fullUrl,
          quality: card.quality,
          size: card.size,
          type: fullUrl.includes(".m3u8") ? "m3u8" : "mp4",
          headers: { "User-Agent": HEADERS["User-Agent"] },
          behaviorHints: { proxyHeaders: { request: { "User-Agent": HEADERS["User-Agent"] } } },
          provider: "tungtube"
        });
      }
      return finalStreams;
    } catch (e) {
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
