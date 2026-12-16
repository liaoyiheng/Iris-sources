var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/core/log.ts
function bindHost(h) {
  host = h;
}
function getHost() {
  if (!host) {
    throw new Error("irisHost 未注入：bundle 必须在 Irisoptic 宿主内运行");
  }
  return host;
}
function redact(text2) {
  let out = text2;
  for (const k of SECRET_KEYS) {
    const re1 = new RegExp(String.raw`(${k}\s*[=:]\s*)([^&\s"',}]{2,})`, "gi");
    out = out.replace(re1, (_m, pre) => `${pre}***`);
    const re2 = new RegExp(String.raw`("${k}"\s*:\s*")([^"]{2,})(")`, "gi");
    out = out.replace(re2, (_m, pre, _v, post) => `${pre}***${post}`);
  }
  return out;
}
function safeLog(level, msg) {
  try {
    getHost().log(level, redact(msg));
  } catch {
  }
}
var SECRET_KEYS, host, logger;
var init_log = __esm({
  "src/core/log.ts"() {
    "use strict";
    SECRET_KEYS = [
      "cookie",
      "token",
      "authorization",
      "refresh_token",
      "bduss",
      "stoken",
      "set-cookie",
      "__puus",
      "__pus",
      "password",
      "passcode",
      "pwd"
    ];
    host = null;
    logger = {
      debug(msg) {
        safeLog("debug", msg);
      },
      info(msg) {
        safeLog("info", msg);
      },
      warn(msg) {
        safeLog("warn", msg);
      },
      error(msg) {
        safeLog("error", msg);
      }
    };
  }
});

// src/core/util.ts
function clamp(n, lo, hi) {
  return n < lo ? lo : n > hi ? hi : n;
}
function isHttpUrl(s) {
  return /^https?:\/\//i.test(s);
}
function joinUrl(base2, path3) {
  if (!path3) return base2;
  if (isHttpUrl(path3)) return path3;
  if (path3.startsWith("//")) return `https:${path3}`;
  const b = base2.replace(/\/+$/, "");
  if (path3.startsWith("/")) return b + path3;
  return `${b}/${path3.replace(/^\/+/, "")}`;
}
function fillTemplate(tpl, vars, encodeKw = true) {
  return tpl.replace(/\{(\w+)\}/g, (_m, name) => {
    const v = vars[name];
    if (v === void 0) return "";
    const s = String(v);
    return name === "kw" && encodeKw ? encodeURIComponent(s) : s;
  });
}
function parseSelector(s) {
  const i = s.lastIndexOf("@");
  if (i <= 0) return { selector: s, attr: null };
  return { selector: s.slice(0, i).trim(), attr: s.slice(i + 1).trim() };
}
function base64UrlDecode(s) {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  return b64decode(b64);
}
function toBinaryString(s) {
  const g = globalThis;
  if (typeof g.TextEncoder === "function") {
    const bytes = new g.TextEncoder().encode(s);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return bin;
  }
  return manualUtf8Encode(s);
}
function fromBinaryString(bin) {
  const g = globalThis;
  if (typeof g.TextDecoder === "function") {
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i) & 255;
    return new g.TextDecoder().decode(arr);
  }
  return manualUtf8Decode(bin);
}
function b64encode(s) {
  const bin = toBinaryString(s);
  const g = globalThis;
  if (typeof g.btoa === "function") return g.btoa(bin);
  return manualB64Encode(bin);
}
function b64decode(s) {
  const g = globalThis;
  const bin = typeof g.atob === "function" ? g.atob(s) : manualB64Decode(s);
  return fromBinaryString(bin);
}
function manualUtf8Encode(s) {
  let out = "";
  for (let i = 0; i < s.length; i++) {
    let c = s.charCodeAt(i);
    if (c < 128) out += String.fromCharCode(c);
    else if (c < 2048) {
      out += String.fromCharCode(192 | c >> 6, 128 | c & 63);
    } else if (c >= 55296 && c <= 56319 && i + 1 < s.length) {
      const c2 = s.charCodeAt(++i);
      const cp = 65536 + (c - 55296 << 10) + (c2 - 56320);
      out += String.fromCharCode(
        240 | cp >> 18,
        128 | cp >> 12 & 63,
        128 | cp >> 6 & 63,
        128 | cp & 63
      );
    } else {
      out += String.fromCharCode(224 | c >> 12, 128 | c >> 6 & 63, 128 | c & 63);
    }
  }
  return out;
}
function manualUtf8Decode(bin) {
  let out = "";
  for (let i = 0; i < bin.length; i++) {
    const c = bin.charCodeAt(i) & 255;
    if (c < 128) out += String.fromCharCode(c);
    else if (c < 224) out += String.fromCharCode((c & 31) << 6 | bin.charCodeAt(++i) & 63);
    else if (c < 240) {
      const c2 = bin.charCodeAt(++i) & 63;
      const c3 = bin.charCodeAt(++i) & 63;
      out += String.fromCharCode((c & 15) << 12 | c2 << 6 | c3);
    } else {
      const c2 = bin.charCodeAt(++i) & 63;
      const c3 = bin.charCodeAt(++i) & 63;
      const c4 = bin.charCodeAt(++i) & 63;
      const cp = (c & 7) << 18 | c2 << 12 | c3 << 6 | c4;
      const hi = 55296 + (cp - 65536 >> 10);
      const lo = 56320 + (cp - 65536 & 1023);
      out += String.fromCharCode(hi, lo);
    }
  }
  return out;
}
function manualB64Encode(s) {
  let out = "";
  for (let i = 0; i < s.length; i += 3) {
    const c1 = s.charCodeAt(i);
    const c2 = i + 1 < s.length ? s.charCodeAt(i + 1) : NaN;
    const c3 = i + 2 < s.length ? s.charCodeAt(i + 2) : NaN;
    const b1 = c1 & 255;
    const b2 = isNaN(c2) ? 0 : c2 & 255;
    const b3 = isNaN(c3) ? 0 : c3 & 255;
    out += B64[b1 >> 2];
    out += B64[(b1 & 3) << 4 | b2 >> 4];
    out += isNaN(c2) ? "=" : B64[(b2 & 15) << 2 | b3 >> 6];
    out += isNaN(c3) ? "=" : B64[b3 & 63];
  }
  return out;
}
function manualB64Decode(s) {
  let out = "";
  const clean = s.replace(/[^A-Za-z0-9+/]/g, "");
  for (let i = 0; i < clean.length; i += 4) {
    const n = [0, 1, 2, 3].map((k) => {
      const ch = clean[i + k];
      return ch ? B64.indexOf(ch) : -1;
    });
    const b1 = n[0] << 2 | n[1] >> 4;
    out += String.fromCharCode(b1 & 255);
    if (n[2] >= 0) {
      const b2 = (n[1] & 15) << 4 | n[2] >> 2;
      out += String.fromCharCode(b2 & 255);
    }
    if (n[3] >= 0) {
      const b3 = (n[2] & 3) << 6 | n[3];
      out += String.fromCharCode(b3 & 255);
    }
  }
  return out;
}
function sleep(ms) {
  return new Promise((r) => {
    const g = globalThis;
    if (typeof g.setTimeout === "function") g.setTimeout(r, ms);
    else r();
  });
}
var B64;
var init_util = __esm({
  "src/core/util.ts"() {
    "use strict";
    B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  }
});

// src/core/net.ts
function toPlain(r) {
  return {
    ok: r.status >= 200 && r.status < 400,
    status: r.status,
    url: r.url || "",
    body: r.body || "",
    headers: r.headers || {},
    setCookies: r.setCookies || [],
    truncated: Boolean(r.truncated) || r.headers?.["x-iris-truncated"] === "1",
    errorType: r.errorType
  };
}
async function request(url, opt = {}) {
  const host2 = getHost();
  const timeoutMs = clamp(opt.timeoutMs ?? 15e3, 1e3, 3e4);
  const retries = opt.retries ?? 1;
  for (let attempt = 0; ; attempt++) {
    const res = await host2.http({
      url,
      method: opt.method ?? "GET",
      headers: opt.headers,
      body: opt.body,
      timeoutMs,
      followRedirect: opt.followRedirect ?? true,
      responseType: opt.responseType ?? "text",
      charset: opt.charset ?? "utf-8",
      cancelToken: opt.cancelToken
    });
    const plain = toPlain(res);
    const retriable = plain.status === 0 && plain.errorType !== "cancelled" && plain.errorType !== "invalid_url" && plain.errorType !== "dns";
    if (!retriable || attempt >= retries) {
      if (plain.status === 0) {
        logger.warn(`http fail ${url} type=${plain.errorType ?? "unknown"}`);
      }
      return plain;
    }
    await new Promise((r) => {
      const g = globalThis;
      if (typeof g.setTimeout === "function") g.setTimeout(r, 300 * (attempt + 1));
      else r();
    });
  }
}
var DEFAULT_UA;
var init_net = __esm({
  "src/core/net.ts"() {
    "use strict";
    init_log();
    init_util();
    DEFAULT_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36  Edg/158.0.0.0";
  }
});

// src/core/cache.ts
var TtlCache;
var init_cache = __esm({
  "src/core/cache.ts"() {
    "use strict";
    TtlCache = class {
      constructor(maxEntries = 256, maxBytes = 2 * 1024 * 1024) {
        this.maxEntries = maxEntries;
        this.maxBytes = maxBytes;
        this.map = /* @__PURE__ */ new Map();
        this.bytes = 0;
      }
      get(key, now = Date.now()) {
        const e = this.map.get(key);
        if (!e) return void 0;
        if (e.exp <= now) {
          this.delete(key);
          return void 0;
        }
        this.map.delete(key);
        this.map.set(key, e);
        return e.v;
      }
      set(key, v, ttlMs, approx = 256, now = Date.now()) {
        this.delete(key);
        const e = { v, exp: now + ttlMs, approx };
        this.map.set(key, e);
        this.bytes += approx;
        this.evict(now);
      }
      delete(key) {
        const e = this.map.get(key);
        if (e) {
          this.bytes -= e.approx;
          this.map.delete(key);
        }
      }
      clear() {
        this.map.clear();
        this.bytes = 0;
      }
      get size() {
        return this.map.size;
      }
      get approxBytes() {
        return this.bytes;
      }
      evict(now) {
        for (const [k, e] of this.map) {
          if (e.exp > now) break;
          this.map.delete(k);
          this.bytes -= e.approx;
        }
        while (this.map.size > this.maxEntries || this.bytes > this.maxBytes) {
          const first = this.map.keys().next();
          if (first.done) break;
          this.delete(first.value);
        }
      }
    };
  }
});

// src/engine/hosts.ts
function keyOf(siteKey, host2) {
  return `${siteKey}|${host2}`;
}
function candidateHosts(site) {
  const now = Date.now();
  const alive = [];
  const dead = [];
  for (const h of site.hosts) {
    const st = state.get(keyOf(site.key, h), now);
    const learned = st?.learned;
    const target = learned ?? h;
    if (st && st.deadUntil > now) dead.push(target);
    else alive.push(target);
  }
  return [...alive, ...dead];
}
function markFail(siteKey, host2) {
  const st = state.get(keyOf(siteKey, host2)) ?? { fails: 0, deadUntil: 0 };
  st.fails += 1;
  if (st.fails >= 2) st.deadUntil = Date.now() + 5 * 60 * 1e3;
  state.set(keyOf(siteKey, host2), st, 10 * 60 * 1e3, 32);
  logger.debug(`host fail ${siteKey} ${host2} fails=${st.fails}`);
}
function markOk(siteKey, host2, finalUrl) {
  const st = state.get(keyOf(siteKey, host2)) ?? { fails: 0, deadUntil: 0 };
  st.fails = 0;
  st.deadUntil = 0;
  if (finalUrl) {
    const learned = originOf(finalUrl);
    if (learned && learned !== host2) {
      st.learned = learned;
      logger.info(`host learned ${siteKey}: ${host2} -> ${learned}`);
    }
  }
  state.set(keyOf(siteKey, host2), st, 10 * 60 * 1e3, 32);
}
function originOf(url) {
  const m = /^(https?:\/\/[^/]+)/i.exec(url);
  return m ? m[1] : null;
}
var state;
var init_hosts = __esm({
  "src/engine/hosts.ts"() {
    "use strict";
    init_log();
    init_cache();
    state = new TtlCache(256, 64 * 1024);
  }
});

// src/core/errors.ts
function messageOf(e) {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  try {
    return JSON.stringify(e);
  } catch {
    return "unknown error";
  }
}
function siteUnavailable(detail23) {
  return new PanError("SITE_UNAVAILABLE", detail23 || PAN_MSG["SITE_UNAVAILABLE"]);
}
var PanError, PAN_MSG;
var init_errors = __esm({
  "src/core/errors.ts"() {
    "use strict";
    PanError = class extends Error {
      constructor(code, message, pan) {
        super(message);
        this.name = "PanError";
        this.code = code;
        this.pan = pan;
      }
    };
    PAN_MSG = {
      PAN_AUTH_REQUIRED: "网盘凭证未配置，请在 Irisoptic 设置中填写",
      PAN_AUTH_EXPIRED: "网盘凭证已过期，请在 Irisoptic 设置中更新",
      PAN_QUOTA_FULL: "网盘受限（空间不足或当日转存次数已达上限），请清理网盘或稍后重试",
      SHARE_INVALID: "分享链接无效或已过期",
      SHARE_PASSWORD_REQUIRED: "该分享链接需要提取码，请输入后重试",
      SITE_UNAVAILABLE: "源站暂时不可用，请稍后重试或切换其他源"
    };
  }
});

// src/engine/challenge/pow.ts
function rotr32(x, n) {
  return x >>> n | x << 32 - n;
}
function sha256Hex(input) {
  const bin = toBinaryString(input);
  const len = bin.length;
  const total = len + 9 + 63 >> 6 << 6;
  const buf = new Uint8Array(total);
  for (let i = 0; i < len; i++) buf[i] = bin.charCodeAt(i) & 255;
  buf[len] = 128;
  const bits = len * 8;
  const hi = Math.floor(bits / 4294967296);
  const lo = bits >>> 0;
  const tail = total - 8;
  buf[tail] = hi >>> 24 & 255;
  buf[tail + 1] = hi >>> 16 & 255;
  buf[tail + 2] = hi >>> 8 & 255;
  buf[tail + 3] = hi & 255;
  buf[tail + 4] = lo >>> 24 & 255;
  buf[tail + 5] = lo >>> 16 & 255;
  buf[tail + 6] = lo >>> 8 & 255;
  buf[tail + 7] = lo & 255;
  let h0 = SHA256_H0;
  let h1 = SHA256_H1;
  let h2 = SHA256_H2;
  let h3 = SHA256_H3;
  let h4 = SHA256_H4;
  let h5 = SHA256_H5;
  let h6 = SHA256_H6;
  let h7 = SHA256_H7;
  const w = new Int32Array(64);
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) {
      const j = off + i * 4;
      w[i] = buf[j] << 24 | buf[j + 1] << 16 | buf[j + 2] << 8 | buf[j + 3] | 0;
    }
    for (let i = 16; i < 64; i++) {
      const x = w[i - 15];
      const y = w[i - 2];
      const s0 = rotr32(x, 7) ^ rotr32(x, 18) ^ x >>> 3;
      const s1 = rotr32(y, 17) ^ rotr32(y, 19) ^ y >>> 10;
      w[i] = w[i - 16] + s0 + w[i - 7] + s1 | 0;
    }
    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;
    for (let i = 0; i < 64; i++) {
      const s1 = rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25);
      const ch = e & f ^ ~e & g;
      const t1 = h + s1 + ch + SHA256_K[i] + w[i] | 0;
      const s0 = rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22);
      const maj = a & b ^ a & c ^ b & c;
      const t2 = s0 + maj | 0;
      h = g;
      g = f;
      f = e;
      e = d + t1 | 0;
      d = c;
      c = b;
      b = a;
      a = t1 + t2 | 0;
    }
    h0 = h0 + a | 0;
    h1 = h1 + b | 0;
    h2 = h2 + c | 0;
    h3 = h3 + d | 0;
    h4 = h4 + e | 0;
    h5 = h5 + f | 0;
    h6 = h6 + g | 0;
    h7 = h7 + h | 0;
  }
  let out = "";
  for (const v of [h0, h1, h2, h3, h4, h5, h6, h7]) out += (v >>> 0).toString(16).padStart(8, "0");
  return out;
}
function hostHasher() {
  const g = globalThis;
  const crypto2 = g.irisHost?.crypto;
  const fn = crypto2?.sha256;
  if (!crypto2 || typeof fn !== "function") return null;
  const call = fn;
  try {
    const probe = String(call.call(crypto2, "abc")).toLowerCase();
    if (probe !== SHA256_ABC) return null;
  } catch {
    return null;
  }
  return (s) => String(call.call(crypto2, s)).toLowerCase();
}
function defaultHasher() {
  return hostHasher() ?? sha256Hex;
}
function resolveHasher(hashFn) {
  return typeof hashFn === "function" ? hashFn : defaultHasher();
}
function intOr(v, dflt) {
  if (typeof v !== "number" || !Number.isFinite(v)) return dflt;
  return Math.max(0, Math.floor(v));
}
function leadingZeroPredicate(difficulty) {
  const d = Math.min(intOr(difficulty, POW_DEFAULT_DIFFICULTY), SHA256_HEX_LENGTH);
  if (d === 0) return () => true;
  const prefix = "0".repeat(d);
  return (hashHex) => typeof hashHex === "string" && hashHex.startsWith(prefix);
}
function defaultPowInput(seed, nonce) {
  return seed + String(nonce);
}
function normalizeSpec(spec) {
  const s = spec ?? {};
  return {
    predicate: typeof s.predicate === "function" ? s.predicate : leadingZeroPredicate(s.difficulty),
    input: typeof s.input === "function" ? s.input : defaultPowInput,
    maxIterations: intOr(s.maxIterations, POW_DEFAULT_MAX_ITERATIONS),
    budgetMs: intOr(s.budgetMs, POW_DEFAULT_BUDGET_MS)
  };
}
function runRange(seed, from, to, s, hashFn) {
  if (!Number.isFinite(from) || !Number.isFinite(to) || to <= from) return null;
  const t02 = Date.now();
  const hash = resolveHasher(hashFn);
  let iterations = 0;
  for (let nonce = from; nonce < to; nonce++) {
    const hex = hash(s.input(seed, nonce));
    iterations++;
    if (s.predicate(hex, nonce)) {
      return { nonce, hash: hex, iterations, ms: Date.now() - t02 };
    }
    if ((iterations & CLOCK_MASK) === 0 && s.budgetMs > 0 && Date.now() - t02 >= s.budgetMs) break;
  }
  return null;
}
function solvePow(seed, spec = {}, hashFn) {
  const s = normalizeSpec(spec);
  const start = intOr(spec?.start, 0);
  return runRange(String(seed ?? ""), start, start + s.maxIterations, s, hashFn);
}
var POW_DEFAULT_DIFFICULTY, POW_DEFAULT_MAX_ITERATIONS, POW_DEFAULT_BUDGET_MS, SHA256_HEX_LENGTH, CLOCK_MASK, SHA256_K, SHA256_H0, SHA256_H1, SHA256_H2, SHA256_H3, SHA256_H4, SHA256_H5, SHA256_H6, SHA256_H7, SHA256_ABC;
var init_pow = __esm({
  "src/engine/challenge/pow.ts"() {
    "use strict";
    init_util();
    POW_DEFAULT_DIFFICULTY = 4;
    POW_DEFAULT_MAX_ITERATIONS = 2e6;
    POW_DEFAULT_BUDGET_MS = 1e4;
    SHA256_HEX_LENGTH = 64;
    CLOCK_MASK = 1023;
    SHA256_K = [
      1116352408,
      1899447441,
      3049323471,
      3921009573,
      961987163,
      1508970993,
      2453635748,
      2870763221,
      3624381080,
      310598401,
      607225278,
      1426881987,
      1925078388,
      2162078206,
      2614888103,
      3248222580,
      3835390401,
      4022224774,
      264347078,
      604807628,
      770255983,
      1249150122,
      1555081692,
      1996064986,
      2554220882,
      2821834349,
      2952996808,
      3210313671,
      3336571891,
      3584528711,
      113926993,
      338241895,
      666307205,
      773529912,
      1294757372,
      1396182291,
      1695183700,
      1986661051,
      2177026350,
      2456956037,
      2730485921,
      2820302411,
      3259730800,
      3345764771,
      3516065817,
      3600352804,
      4094571909,
      275423344,
      430227734,
      506948616,
      659060556,
      883997877,
      958139571,
      1322822218,
      1537002063,
      1747873779,
      1955562222,
      2024104815,
      2227730452,
      2361852424,
      2428436474,
      2756734187,
      3204031479,
      3329325298
    ];
    SHA256_H0 = 1779033703;
    SHA256_H1 = 3144134277;
    SHA256_H2 = 1013904242;
    SHA256_H3 = 2773480762;
    SHA256_H4 = 1359893119;
    SHA256_H5 = 2600822924;
    SHA256_H6 = 528734635;
    SHA256_H7 = 1541459225;
    SHA256_ABC = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
  }
});

// src/engine/fetch.ts
var fetch_exports = {};
__export(fetch_exports, {
  attr: () => attr,
  detectCaptcha: () => detectCaptcha,
  fetchPage: () => fetchPage,
  fetchPageDirect: () => fetchPageDirect,
  isCaptchaPage: () => isCaptchaPage,
  nodeOne: () => nodeOne,
  nodes: () => nodes,
  selectMany: () => selectMany,
  selectorList: () => selectorList,
  solveCaptcha: () => solveCaptcha,
  takeCaptchaPage: () => takeCaptchaPage,
  value: () => value
});
function transformPrepare(raw, spec) {
  const t = spec.transform ?? "none";
  const host2 = getHost();
  if (t === "none") return raw;
  if (t === "base64") return host2.crypto.base64Encode(raw);
  if (t === "hex") {
    const hexEncode = host2.crypto.hexEncode;
    return hexEncode ? hexEncode(raw) : raw;
  }
  if (t === "md5") return host2.crypto.md5(raw);
  if (t === "sha256") return host2.crypto.sha256(raw);
  if (t === "aes-cbc-hex") {
    const aesEncrypt = host2.crypto.aesEncrypt;
    if (!aesEncrypt) return raw;
    const enc = aesEncrypt({
      data: raw,
      key: spec.key ?? "",
      iv: spec.iv ?? spec.key ?? "",
      mode: "cbc",
      padding: "pkcs7",
      input: "utf8",
      output: "hex"
    });
    return String(enc).toLowerCase();
  }
  return raw;
}
async function ensurePrepare(site, opt) {
  const spec = site.prepare;
  if (!spec) return {};
  const key = `${site.key}:${spec.into.name}`;
  const hit = preparedCache.get(key);
  if (hit && hit.exp > Date.now()) {
    return spec.into.type === "cookie" ? { Cookie: `${spec.into.name}=${hit.value}` } : spec.into.type === "header" ? { [spec.into.name]: hit.value } : {};
  }
  const base2 = candidateHosts(site)[0] ?? "";
  if (!base2) return {};
  try {
    const page = await request(joinUrl(base2, spec.url), {
      headers: { ...site.headers },
      charset: "auto",
      timeoutMs: 8e3,
      cancelToken: opt.cancelToken
    });
    const body = page.body ?? "";
    let m = null;
    try {
      m = new RegExp(spec.extract, "i").exec(body);
    } catch {
      m = null;
    }
    const raw = m ? m[1] ?? m[0] : "";
    if (!raw) {
      logger.warn(`${site.key} prepare 未取到 token（${spec.extract}）`);
      return {};
    }
    const value2 = transformPrepare(raw, spec);
    preparedCache.set(key, { value: value2, exp: Date.now() + (spec.ttlMs ?? 10 * 60 * 1e3) });
    logger.info(`${site.key} prepare 完成（${spec.into.name} 已生成）`);
    return spec.into.type === "cookie" ? { Cookie: `${spec.into.name}=${value2}` } : spec.into.type === "header" ? { [spec.into.name]: value2 } : {};
  } catch (e) {
    logger.warn(`${site.key} prepare 失败：${String(e).slice(0, 60)}`);
    return {};
  }
}
function takeCaptchaPage() {
  const h = cachedCaptchaPage;
  cachedCaptchaPage = "";
  return h;
}
function mergeJar(host2, setCookies) {
  if (!setCookies?.length) return;
  const prev = sessionCookies.get(host2)?.cookie ?? "";
  const pairs = /* @__PURE__ */ new Map();
  for (const part of prev.split("; ").filter(Boolean)) {
    const i = part.indexOf("=");
    if (i > 0) pairs.set(part.slice(0, i), part.slice(i + 1));
  }
  for (const sc of setCookies) {
    const first = sc.split(";")[0]?.trim();
    if (!first) continue;
    const i = first.indexOf("=");
    if (i <= 0) continue;
    pairs.set(first.slice(0, i), first.slice(i + 1));
  }
  const cookie = [...pairs.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
  sessionCookies.set(host2, { cookie, exp: Date.now() + 30 * 60 * 1e3 });
}
function hostOf(url) {
  const m = /^https?:\/\/([^/?#]+)/i.exec(url);
  return m ? m[1].toLowerCase() : url;
}
async function solveChallenge(site, url, opt) {
  const host2 = hostOf(url);
  const cached2 = challengeCookies.get(host2);
  const cookie0 = cached2 && cached2.exp > Date.now() ? cached2.cookie : "";
  const page = await request(url, {
    headers: {
      ...site.headers,
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9",
      ...cookie0 ? { Cookie: cookie0 } : {}
    },
    charset: "auto",
    timeoutMs: 8e3,
    cancelToken: opt.cancelToken
  });
  const body = page.body ?? "";
  if (page.status >= 200 && page.status < 400 && !/browser verification required/i.test(body.slice(0, 200))) {
    return body;
  }
  const ts = /TS["']?\s*[:=]\s*["'](\d+)/i.exec(body)?.[1];
  const sig = /SIG["']?\s*[:=]\s*["']([0-9a-f]+)/i.exec(body)?.[1];
  const diff = /DIFF["']?\s*[:=]\s*["']([0-9a-f]*)/i.exec(body)?.[1];
  const mode = /MODE["']?\s*[:=]\s*["']([a-z_]+)/i.exec(body)?.[1] ?? "auto";
  if (!ts || !sig || !diff) return null;
  const solved = solvePow(sig, { difficulty: diff.length, maxIterations: 4e6, budgetMs: 25e3 });
  if (!solved) return null;
  const powCookie = `__cdn_pow=${ts}_${mode}_${solved.nonce}_${sig}`;
  let jar = powCookie;
  let next = url;
  for (let hop = 0; hop < 3; hop++) {
    const res = await request(next, {
      headers: { ...site.headers, Cookie: jar, Accept: "text/html,application/xhtml+xml,*/*;q=0.8" },
      charset: "auto",
      timeoutMs: 1e4,
      cancelToken: opt.cancelToken
    });
    const sc = (res.setCookies ?? []).map((c) => c.split(";")[0].trim()).filter(Boolean);
    if (sc.length > 0) jar = [jar, ...sc].join("; ");
    if (res.status >= 200 && res.status < 400) {
      challengeCookies.set(host2, { cookie: jar, exp: Date.now() + 25 * 60 * 1e3 });
      logger.info(`${site.key} 已通过 CDN PoW 挑战（nonce=${solved.nonce}，cookie 已缓存）`);
      return res.body;
    }
    const loc = (res.headers ?? {})["location"];
    if (res.status >= 300 && res.status < 400 && loc) {
      next = /^https?:/i.test(loc) ? loc : joinUrl(url, loc);
      continue;
    }
    break;
  }
  return null;
}
async function ensureGate(site, url, opt) {
  const g = site.gate;
  if (!g) return "";
  const host2 = hostOf(url);
  const hit = gateCookies.get(host2);
  if (hit && hit.exp > Date.now()) return hit.cookie;
  const origin = originOf(url) ?? url.replace(/\/[^/]*$/, "");
  const pageUrl = joinUrl(origin, g.url ?? "/");
  const page = await request(pageUrl, {
    headers: { ...site.headers, Accept: "text/html,application/xhtml+xml,*/*;q=0.8" },
    charset: "auto",
    timeoutMs: 8e3,
    cancelToken: opt.cancelToken
  });
  const body = page.body ?? "";
  if (!/csrf_token|human_check|我不是人机|人机验证/i.test(body)) {
    return "";
  }
  const sel = g.tokenSelector ?? `input[name='${g.tokenField}']@value`;
  const m = new RegExp(`name=["']${g.tokenField}["'][^>]*value=["']([^"']+)["']`, "i").exec(body) ?? new RegExp(`value=["']([^"']+)["'][^>]*name=["']${g.tokenField}["']`, "i").exec(body);
  const token = m?.[1] ?? "";
  if (!token) return "";
  const jar0 = (page.setCookies ?? []).map((c) => c.split(";")[0].trim()).filter(Boolean).join("; ");
  const form = Object.entries({ [g.tokenField]: token, ...g.fields ?? { human_check: "1" } }).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join("&");
  const posted = await request(pageUrl, {
    method: "POST",
    body: form,
    headers: {
      ...site.headers,
      "Content-Type": "application/x-www-form-urlencoded",
      Origin: origin,
      Referer: joinUrl(origin, g.referer ?? "/"),
      Accept: "text/html,application/xhtml+xml,*/*;q=0.8",
      ...jar0 ? { Cookie: jar0 } : {}
    },
    charset: "auto",
    timeoutMs: 9e3,
    cancelToken: opt.cancelToken
  });
  const jar = [jar0, ...(posted.setCookies ?? []).map((c) => c.split(";")[0].trim()).filter(Boolean)].filter(Boolean).join("; ");
  if (!jar) return "";
  gateCookies.set(host2, { cookie: jar, exp: Date.now() + (g.ttlSec ?? 3600) * 1e3 });
  logger.info(`${site.key} 已通过人机验证门`);
  return jar;
}
async function fetchPageDirect(site, absoluteUrl3, opt = {}) {
  const host2 = hostOf(absoluteUrl3);
  const jar = [challengeCookies.get(host2)?.cookie, sessionCookies.get(host2)?.cookie].filter(Boolean).join("; ");
  const relay = site.relay;
  const url = relay ? `${relay.url}?u=${encodeURIComponent(absoluteUrl3)}` : absoluteUrl3;
  const res = await request(url, {
    headers: {
      ...site.headers,
      ...jar ? { Cookie: jar } : {},
      ...relay?.token ? { "X-Relay-Token": relay.token } : {}
    },
    charset: opt.charset ?? "auto",
    timeoutMs: opt.timeoutMs ?? site.limits.timeoutMs,
    cancelToken: opt.cancelToken,
    // POST 站点（App99/AppDrama/AppYsV2）必须把方法与 body 透传给宿主
    ...opt.method ? { method: opt.method } : {},
    ...opt.body !== void 0 ? { body: opt.body } : {},
    ...opt.responseType ? { responseType: opt.responseType } : {}
  });
  mergeJar(host2, res.setCookies ?? []);
  if (!res.body) throw siteUnavailable(`${site.key} 定向抓取为空（${res.status}）`);
  const finalUrl = relay ? absoluteUrl3 : res.url || absoluteUrl3;
  return { html: res.body, base: originOf(finalUrl) ?? originOf(absoluteUrl3) ?? absoluteUrl3, finalUrl };
}
async function fetchPage(site, pathTemplate, vars = {}, opt = {}) {
  const hosts = candidateHosts(site).slice(0, opt.maxHosts ?? 3);
  if (hosts.length === 0) throw siteUnavailable(`${site.key} 无可用域名`);
  const budget = opt.timeoutMs ?? site.limits.timeoutMs;
  const deadline = Date.now() + budget;
  const path3 = fillTemplate(pathTemplate, vars);
  let lastErr = "";
  const relay = site.relay;
  const wrap = (u) => relay ? `${relay.url}?u=${encodeURIComponent(u)}` : u;
  const relayHeaders = relay?.token ? { "X-Relay-Token": relay.token } : {};
  const attempt = async (base2) => {
    const remain = deadline - Date.now();
    const perHost = Math.max(1500, Math.min(opt.perHostMs ?? 6e3, Math.max(remain, 1500)));
    const targetUrl = joinUrl(base2, path3);
    const url = wrap(targetUrl);
    const host0 = hostOf(targetUrl);
    let jarCookie = [challengeCookies.get(host0)?.cookie, sessionCookies.get(host0)?.cookie].filter(Boolean).join("; ");
    if (site.gate) {
      const gk = await ensureGate(site, relay ? targetUrl : url, opt).catch(() => "");
      if (gk) jarCookie = [jarCookie, gk].filter(Boolean).join("; ");
    }
    const prepHeaders = site.prepare ? await ensurePrepare(site, opt).catch(() => ({})) : {};
    const res = await request(url, {
      headers: {
        ...site.headers,
        ...prepHeaders,
        ...opt.headers ?? {},
        ...jarCookie ? { Cookie: jarCookie } : {},
        ...relayHeaders
      },
      ...opt.method ? { method: opt.method } : {},
      ...opt.body !== void 0 ? { body: opt.body } : {},
      charset: opt.charset ?? "auto",
      timeoutMs: perHost,
      cancelToken: opt.cancelToken
    });
    mergeJar(host0, res.setCookies ?? []);
    return { base: base2, res, targetUrl };
  };
  const ok = (r) => r.res.status >= 200 && r.res.status < 400 && !!r.res.body;
  const done2 = (r) => {
    const realUrl = relay ? r.targetUrl : r.res.url;
    markOk(site.key, r.base, realUrl);
    if (r.res.truncated) {
      logger.warn(`${site.key} 响应被截断（${r.res.body.length} B），按已有内容解析`);
    }
    return {
      html: r.res.body,
      base: originOf(realUrl) ?? r.base,
      finalUrl: realUrl,
      truncated: Boolean(r.res.truncated)
    };
  };
  if (opt.race && hosts.length > 1) {
    const first = await new Promise((resolve) => {
      let pending = 2;
      let settled = false;
      for (const base2 of hosts.slice(0, 2)) {
        attempt(base2).then((r) => {
          if (settled) return;
          if (ok(r)) {
            settled = true;
            resolve(r);
          } else if (--pending === 0) {
            settled = true;
            resolve(null);
          }
        }).catch(() => {
          if (settled) return;
          if (--pending === 0) {
            settled = true;
            resolve(null);
          }
        });
      }
    });
    if (first) return done2(first);
  }
  for (const base2 of hosts) {
    const remain = deadline - Date.now();
    if (remain < 300) {
      lastErr = lastErr || "budget exhausted";
      break;
    }
    try {
      const r = await attempt(base2);
      if (ok(r)) return done2(r);
      const challengeHeader = (r.res.headers ?? {})["x-cdn-challenge"] ?? "";
      const challengeBody = /browser verification required|正在验证您的浏览器|TS\s*=\s*"\d+/i.test((r.res.body ?? "").slice(0, 4e3));
      if (r.res.status === 403 && (challengeHeader !== "" || challengeBody)) {
        const html = await solveChallenge(site, joinUrl(base2, path3), opt);
        if (html) {
          const realUrl = relay ? joinUrl(base2, path3) : r.res.url;
          markOk(site.key, base2, realUrl);
          return { html, base: originOf(realUrl) ?? base2, finalUrl: realUrl, truncated: false };
        }
      }
      lastErr = `status=${r.res.status}${r.res.errorType ? ` type=${r.res.errorType}` : ""}`;
      markFail(site.key, base2);
    } catch (e) {
      lastErr = e instanceof Error ? e.message : String(e);
      markFail(site.key, base2);
    }
  }
  throw siteUnavailable(`${site.key} 全部域名失败：${lastErr}`);
}
function nodes(html, rawSelector) {
  const { selector } = parseSelector(rawSelector);
  if (!selector) return [];
  try {
    return getHost().html.select(html, selector);
  } catch {
    return [];
  }
}
function selectMany(html, rawSelectors) {
  const parsed = rawSelectors.map((r) => parseSelector(r));
  const plain = parsed.map((x) => x.selector);
  if (plain.every((x) => x)) {
    const host2 = getHost();
    const batch = host2.html.selectBatch;
    if (typeof batch === "function") {
      try {
        return batch.call(host2.html, html, plain);
      } catch {
      }
    }
  }
  return plain.map((sel) => sel ? nodes(html, sel) : []);
}
function nodeOne(html, rawSelector) {
  const { selector } = parseSelector(rawSelector);
  if (!selector) return null;
  try {
    return getHost().html.selectOne(html, selector);
  } catch {
    return null;
  }
}
function selectorList(raw) {
  return String(raw ?? "").split(",").map((part) => part.trim()).filter(Boolean).map((part) => parseSelector(part));
}
function value(node, rawSelector) {
  if (!rawSelector) return node.text.trim();
  for (const { selector, attr: attr3 } of selectorList(rawSelector)) {
    if (!selector) {
      const own = attr3 ? node.attrs[attr3.toLowerCase()] ?? "" : node.text.trim();
      if (own) return own;
      continue;
    }
    const sub = nodes(node.html, selector)[0];
    if (!sub) continue;
    const out = attr3 ? sub.attrs[attr3.toLowerCase()] ?? "" : sub.text.trim();
    if (out) return out;
  }
  return "";
}
function attr(node, name) {
  return node.attrs[name.toLowerCase()] ?? "";
}
function detectCaptcha(html, site) {
  const g = site.gate;
  if (g && (g.type === "captcha" || g.imagePath) && g.imagePath && g.verifyPath) {
    return { imagePath: g.imagePath, verifyPath: g.verifyPath, ranges: g.ranges };
  }
  if (!/安全验证|请输入验证码|ajax\/verify_check|verify\/index\.html/i.test(html)) return null;
  const m = /ajax\/verify_check\?type=([a-z]+)/i.exec(html);
  const type = m?.[1] ?? "search";
  return {
    imagePath: "/index.php/verify/index.html?r=0.{rand}",
    verifyPath: `/index.php/ajax/verify_check?type=${type}&verify={code}`
  };
}
async function ocrViaRelay(site, imageUrl, cookie, ranges, opt) {
  const relay = site.ocrRelay ?? site.relay;
  if (!relay?.url) return [];
  const ocrUrl = relay.url.replace(/\/_relay\/?$/, "/_ocr");
  const q = [`u=${encodeURIComponent(imageUrl)}`];
  if (cookie) q.push(`c=${encodeURIComponent(cookie)}`);
  if (ranges) q.push(`ranges=${encodeURIComponent(ranges)}`);
  try {
    const res = await request(`${ocrUrl}?${q.join("&")}`, {
      headers: relay.token ? { "X-Relay-Token": relay.token } : {},
      charset: "utf-8",
      timeoutMs: 25e3,
      cancelToken: opt.cancelToken
    });
    const j = JSON.parse(res.body);
    const out = [j.text ?? "", ...j.variants ?? []].map((x) => String(x ?? "").trim()).filter(Boolean);
    return [...new Set(out)];
  } catch {
    return [];
  }
}
async function solveCaptcha(site, gate, opt = {}, pageUrl) {
  const base2 = candidateHosts(site)[0];
  if (!base2) return "";
  const origin = originOf(base2) ?? base2;
  const host2 = hostOf(origin);
  const rand = () => `${Math.floor(Math.random() * 9e5) + 1e5}`;
  let jar = [challengeCookies.get(host2)?.cookie, sessionCookies.get(host2)?.cookie].filter(Boolean).join("; ");
  const relayCfg = site.ocrRelay ?? site.relay;
  if (relayCfg?.url && pageUrl) {
    const capUrl = relayCfg.url.replace(/\/_relay\/?$/, "/_captcha");
    const q = [`u=${encodeURIComponent(pageUrl)}`];
    if (gate.ranges) q.push(`ranges=${encodeURIComponent(gate.ranges)}`);
    try {
      const res = await request(`${capUrl}?${q.join("&")}`, {
        headers: relayCfg.token ? { "X-Relay-Token": relayCfg.token } : {},
        charset: "utf-8",
        timeoutMs: 3e4,
        cancelToken: opt.cancelToken
      });
      const j = JSON.parse(res.body);
      if (j.ok && j.html && j.html.length > 500) {
        if (j.cookie) sessionCookies.set(host2, { cookie: j.cookie, exp: Date.now() + 30 * 60 * 1e3 });
        challengeCookies.delete(host2);
        cachedCaptchaPage = j.html;
        logger.info(`${site.key} 已通过图片验证码（中继页面 ${j.html.length}B，码 ${j.code ?? "-"}）`);
        return j.cookie || "__html__";
      }
      if (j.ok && j.cookie) {
        sessionCookies.set(host2, { cookie: j.cookie, exp: Date.now() + 30 * 60 * 1e3 });
        challengeCookies.delete(host2);
        logger.info(`${site.key} 已通过图片验证码（中继，${j.code ?? "-"}）`);
        return j.cookie;
      }
    } catch {
    }
  }
  for (let i = 0; i < (opt.maxTries ?? 3); i += 1) {
    const imgPath = fillTemplate(gate.imagePath, { rand: rand() });
    const imgUrl = joinUrl(origin, imgPath);
    const codes = await ocrViaRelay(site, imgUrl, jar, gate.ranges, opt);
    if (codes.length === 0) continue;
    for (const code of codes.slice(0, 4)) {
      const verifyUrl = joinUrl(origin, fillTemplate(gate.verifyPath, { code: encodeURIComponent(code) }));
      try {
        const res = await request(verifyUrl, {
          method: "POST",
          body: "",
          headers: {
            ...site.headers,
            "X-Requested-With": "XMLHttpRequest",
            Referer: `${origin}/`,
            ...jar ? { Cookie: jar } : {}
          },
          charset: "utf-8",
          timeoutMs: 12e3,
          cancelToken: opt.cancelToken
        });
        const okJson = /"code"\s*:\s*1/.test(res.body ?? "");
        const setCookies = (res.setCookies ?? []).map((c) => c.split(";")[0].trim()).filter(Boolean);
        if (setCookies.length) jar = [jar, ...setCookies].filter(Boolean).join("; ");
        if (okJson) {
          if (jar) {
            sessionCookies.set(host2, { cookie: jar, exp: Date.now() + 30 * 60 * 1e3 });
            challengeCookies.set(host2, { cookie: jar, exp: Date.now() + 30 * 60 * 1e3 });
          }
          logger.info(`${site.key} 已通过图片验证码（${code}）`);
          return jar;
        }
      } catch {
      }
    }
  }
  return "";
}
function isCaptchaPage(html) {
  return /安全验证|请输入验证码/.test(html) && /verify/i.test(html);
}
var preparedCache, challengeCookies, cachedCaptchaPage, sessionCookies, gateCookies;
var init_fetch = __esm({
  "src/engine/fetch.ts"() {
    "use strict";
    init_log();
    init_net();
    init_util();
    init_hosts();
    init_errors();
    init_pow();
    preparedCache = /* @__PURE__ */ new Map();
    challengeCookies = /* @__PURE__ */ new Map();
    cachedCaptchaPage = "";
    sessionCookies = /* @__PURE__ */ new Map();
    gateCookies = /* @__PURE__ */ new Map();
  }
});

// scripts/health-probe.ts
import fs2 from "node:fs";
import path2 from "node:path";
import crypto from "node:crypto";

// src/engine/sites/_base.ts
init_fetch();
init_util();
function base(ctx) {
  return String((ctx.site.hosts ?? [])[0] ?? "").replace(/\/+$/, "");
}

// src/engine/sites/pan4k/cms.ts
init_fetch();
init_hosts();

// src/engine/sites/_bases/pan/contract.ts
var PanError2 = class _PanError extends Error {
  constructor(code, provider, stage, message, detail23 = "") {
    super(_PanError.resolveMessage(code, message));
    this.name = "PanError";
    this.code = code === 0 ? 1 : code;
    this.provider = provider ?? "";
    this.stage = stage;
    this.detail = detail23 ?? "";
  }
  static resolveMessage(code, message) {
    if (message && message.length > 0) return message;
    switch (code) {
      case 1:
        return "未知错误";
      case 2:
        return "不支持的分享链接";
      case 3:
        return "分享链接失效或不存在";
      case 4:
        return "分享链接需要提取码";
      case 5:
        return "未配置网盘 Cookie";
      case 6:
        return "网盘 Cookie 已失效";
      case 7:
        return "网盘空间不足";
      case 8:
        return "临时保存目录创建失败";
      case 9:
        return "转存文件失败";
      case 10:
        return "转存任务超时";
      case 11:
        return "获取播放地址失败";
      case 12:
        return "获取下载地址失败";
      case 13:
        return "临时文件删除失败";
      case 14:
        return "分享中没有可播放的媒体文件";
      case 15:
        return "网盘接口返回异常，可能已变更";
      default:
        return "未知错误";
    }
  }
  format() {
    const provider = this.provider.length > 0 ? "[" + this.provider + "]" : "";
    const stage = this.stage.length > 0 ? "(" + this.stage + ")" : "";
    return provider + stage + " " + this.message;
  }
};

// src/engine/sites/_bases/pan/types.ts
function makeShare(a, b, c, d) {
  return {
    a,
    b,
    c: c === null || c === void 0 ? "" : c,
    d: d === null || d === void 0 ? "" : d
  };
}
function resolveFailed(result) {
  for (const node of result.nodes) {
    if (node.files.length > 0) return false;
  }
  return true;
}
function panError(code, provider, stage, message, detail23 = "") {
  return new PanError2(code, provider, stage, message, detail23);
}

// src/engine/sites/_bases/pan/hub.ts
var PAN_PRIORITY_DEFAULT = "quark,uc,baidu,pan115,pan123,pan189,pan139,guangya,thunder,direct";
var PAN_SHOW_TRANSCODE_DEFAULT = "false";
var PAN_SHARE_TIMEOUT_MS = 15e3;
var PAN_MAX_SHARES_PER_PROVIDER = 3;
var PAN_POOL_SIZE = 6;
var UNSUPPORTED_PROVIDER = "Unsupported provider";
var NO_PAN_RESOURCE = "没有找到可播放的网盘资源";
var RESOLVE_TIMEOUT_SUFFIX = ": resolve timeout";
var KNOWN_PROVIDERS = /* @__PURE__ */ new Set([
  "quark",
  "uc",
  "baidu",
  "pan115",
  "pan123",
  "pan189",
  "pan139",
  "guangya",
  "thunder"
]);
var TAG_UNLIMITED = "原画(无限)";
var TAG_SPEED = "极速";
var TAG_ORIGINAL = "原画";
var MODE_ORIGINAL = "original";
var MODE_UNLIMITED = "unlimited";
var MODE_SPEED = "speed";
function readPanSettings(getSetting) {
  const showRaw = getSetting("pan.show_transcode", PAN_SHOW_TRANSCODE_DEFAULT);
  const priorityRaw = getSetting("pan.priority", PAN_PRIORITY_DEFAULT);
  const showTranscode = String(showRaw ?? "").toLowerCase() !== "false";
  const priority = [];
  const push = (value2) => {
    const trim = value2.trim();
    if (trim.length > 0 && !priority.includes(trim)) priority.push(trim);
  };
  for (const part of String(priorityRaw ?? "").split(",")) push(part);
  for (const part of PAN_PRIORITY_DEFAULT.split(",")) push(part);
  return { showTranscode, priority };
}
function priorityRank(settings, provider) {
  const index = settings.priority.indexOf(provider);
  return index < 0 ? settings.priority.length : index;
}
function sortNodes(nodes2, settings) {
  return nodes2.slice().sort((a, b) => priorityRank(settings, a.provider) - priorityRank(settings, b.provider));
}
function dispatch(registry, url) {
  for (const driver of registry.values()) {
    if (driver.match(url)) return driver;
  }
  return null;
}
var TIMED_OUT = Symbol("pan.resolve.timeout");
async function invokeAllPool(tasks, pool, deadlineMs, onError) {
  const total = tasks.length;
  const results = new Array(total).fill(TIMED_OUT);
  if (total === 0) return results;
  let timer = null;
  const deadline = new Promise((resolve) => {
    timer = setTimeout(() => resolve(null), deadlineMs);
  });
  let cursor = 0;
  const worker = async () => {
    for (; ; ) {
      const index = cursor;
      cursor += 1;
      if (index >= total) return;
      const task = tasks[index];
      if (task === void 0) continue;
      const settled = task().then(
        (value2) => ({ done: true, value: value2 }),
        (error) => ({ done: false, error })
      );
      const winner = await Promise.race([settled, deadline]);
      if (winner === null) return;
      if (winner.done) results[index] = winner.value;
      else results[index] = onError(index, winner.error);
    }
  };
  const width = Math.max(1, Math.min(pool, total));
  const workers = [];
  for (let i = 0; i < width; i += 1) workers.push(worker());
  await Promise.all(workers);
  if (timer !== null) clearTimeout(timer);
  return results;
}
function messageOf2(error) {
  if (error instanceof Error) return error.message.length > 0 ? error.message : "null";
  if (error === null || error === void 0) return "null";
  return String(error);
}
async function resolveShare(registry, list, options = {}) {
  const errors = [];
  if (list === null || list === void 0) return { nodes: [], errors };
  const counts = /* @__PURE__ */ new Map();
  const seen = /* @__PURE__ */ new Set();
  const pairs = [];
  for (const item of list) {
    const url = item === null || item === void 0 ? "" : item.trim();
    if (url.length === 0) continue;
    if (seen.has(url)) continue;
    seen.add(url);
    const driver = dispatch(registry, url);
    if (driver === null) continue;
    const id = driver.id();
    const used = counts.get(id) ?? 0;
    if (used < PAN_MAX_SHARES_PER_PROVIDER) {
      counts.set(id, used + 1);
      pairs.push({ driver, url });
    }
  }
  const tasks = pairs.map((pair) => async () => {
    try {
      const share = pair.driver.share(pair.url);
      const node = await pair.driver.request(share);
      return { node, error: "" };
    } catch (err) {
      if (err instanceof PanError2) {
        return { node: null, error: err.format() };
      }
      return { node: null, error: pair.driver.id() + ": " + messageOf2(err) };
    }
  });
  const results = await invokeAllPool(
    tasks,
    options.pool ?? PAN_POOL_SIZE,
    options.timeoutMs ?? PAN_SHARE_TIMEOUT_MS,
    (index, error) => {
      const pair = pairs[index];
      const id = pair === void 0 ? "" : pair.driver.id();
      return { node: null, error: id + ": " + messageOf2(error) };
    }
  );
  const nodes2 = [];
  for (let index = 0; index < results.length; index += 1) {
    const result = results[index];
    const pair = pairs[index];
    const id = pair === void 0 ? "" : pair.driver.id();
    if (result === void 0 || result === TIMED_OUT) {
      errors.push(id + RESOLVE_TIMEOUT_SUFFIX);
      continue;
    }
    if (result.node !== null) nodes2.push(result.node);
    if (result.error.length > 0) errors.push(result.error);
  }
  return { nodes: nodes2, errors };
}
async function resolvePlay(registry, token) {
  const key = token.a ?? "";
  const driver = registry.get(key);
  if (driver === void 0) throw new PanError2(1, key, "play", UNSUPPORTED_PROVIDER, "");
  return await driver.parse(token);
}
function escapeUrl(input) {
  if (input === null || input === void 0 || input.length === 0) return "";
  return input.replace(/\$/g, "＄").replace(/#/g, "＃").replace(/@/g, "＠").replace(/\|/g, "｜").replace(/:/g, "：").replace(/&/g, "＆").replace(/=/g, "＝").replace(/\?/g, "？");
}
function providerName(key) {
  switch (key) {
    case "quark":
      return "夸克";
    case "uc":
      return "UC";
    case "baidu":
      return "百度";
    case "pan115":
      return "115";
    case "pan123":
      return "123";
    case "pan189":
      return "天翼";
    case "pan139":
      return "移动";
    case "guangya":
      return "光鸭";
    case "thunder":
      return "迅雷";
    default:
      return key;
  }
}
function labelOf(occurrence, name, tag, multi) {
  const base2 = name + tag;
  if (!multi) return base2;
  return base2 + "#" + String(occurrence).padStart(2, "0");
}
function makeToken(provider, file, mode) {
  return { a: provider, b: file.d, c: mode, d: file.b };
}
function makePlayEntry(display, token) {
  return escapeUrl(display) + "$" + b64encode(JSON.stringify(token));
}
function buildPlayLines(vod, nodes2, settings, options = {}) {
  const fromList = [];
  const urlList = [];
  if (options.append === true) {
    if (vod.vod_play_from.length > 0) fromList.push(...vod.vod_play_from.split("$$$"));
    if (vod.vod_play_url.length > 0) urlList.push(...vod.vod_play_url.split("$$$"));
  }
  const sorted = sortNodes(nodes2, settings);
  const totals = /* @__PURE__ */ new Map();
  for (const node of sorted) {
    const key = node.provider;
    totals.set(key, (totals.get(key) ?? 0) + 1);
  }
  const seen = /* @__PURE__ */ new Map();
  for (const node of sorted) {
    const key = node.provider;
    const files = node.files;
    const occurrence = (seen.get(key) ?? 0) + 1;
    seen.set(key, occurrence);
    const multi = (totals.get(key) ?? 0) > 1;
    if (!KNOWN_PROVIDERS.has(key)) {
      const entries = files.map((file) => makePlayEntry(file.b, makeToken(key, file, "")));
      if (entries.length > 0) {
        fromList.push(labelOf(occurrence, key, "", multi));
        urlList.push(entries.join("#"));
      }
      continue;
    }
    if (key === "pan123") {
      const entries = files.map(
        (file) => makePlayEntry(file.b, makeToken("pan123", file, MODE_ORIGINAL))
      );
      if (entries.length > 0) {
        fromList.push(labelOf(occurrence, providerName("pan123"), TAG_ORIGINAL, multi));
        urlList.push(entries.join("#"));
      }
      continue;
    }
    if (key === "baidu") {
      const unlimited = [];
      const original2 = [];
      const speed2 = [];
      for (const file of files) {
        unlimited.push(makePlayEntry(file.b, makeToken("baidu", file, MODE_UNLIMITED)));
        original2.push(makePlayEntry(file.b, makeToken("baidu", file, MODE_ORIGINAL)));
        speed2.push(makePlayEntry(file.b, makeToken("baidu", file, MODE_SPEED)));
      }
      if (original2.length > 0) {
        fromList.push(labelOf(occurrence, providerName("baidu"), TAG_ORIGINAL, multi));
        urlList.push(original2.join("#"));
        if (settings.showTranscode) {
          fromList.push(labelOf(occurrence, providerName("baidu"), TAG_SPEED, multi));
          urlList.push(speed2.join("#"));
        }
      }
      if (unlimited.length > 0) {
        fromList.push(labelOf(occurrence, providerName("baidu"), TAG_UNLIMITED, multi));
        urlList.push(unlimited.join("#"));
      }
      continue;
    }
    if (key === "thunder") {
      const entries = files.map(
        (file) => makePlayEntry(file.b, makeToken("thunder", file, MODE_ORIGINAL))
      );
      if (entries.length > 0) {
        fromList.push(labelOf(occurrence, providerName("thunder"), TAG_ORIGINAL, multi));
        urlList.push(entries.join("#"));
      }
      continue;
    }
    const original = [];
    const speed = [];
    for (const file of files) {
      original.push(makePlayEntry(file.b, makeToken(key, file, MODE_ORIGINAL)));
      speed.push(makePlayEntry(file.b, makeToken(key, file, MODE_SPEED)));
    }
    if (original.length === 0) continue;
    fromList.push(labelOf(occurrence, providerName(key), TAG_ORIGINAL, multi));
    urlList.push(original.join("#"));
    if (key !== "pan115" && settings.showTranscode) {
      fromList.push(labelOf(occurrence, providerName(key), TAG_SPEED, multi));
      urlList.push(speed.join("#"));
    }
    if (key === "uc" && options.ucPanCookieConfigured === true) {
      const unlimited = files.map(
        (file) => makePlayEntry(file.b, makeToken(key, file, MODE_UNLIMITED))
      );
      fromList.push(labelOf(occurrence, providerName(key), TAG_UNLIMITED, multi));
      urlList.push(unlimited.join("#"));
    }
  }
  vod.vod_play_from = fromList.join("$$$");
  vod.vod_play_url = urlList.join("$$$");
}
async function resolveShareToVod(vod, registry, list, options = {}) {
  const result = await resolveShare(registry, list, options);
  if (resolveFailed(result)) {
    const message = result.errors.length === 0 ? NO_PAN_RESOURCE : result.errors[0] ?? NO_PAN_RESOURCE;
    return { ok: false, message };
  }
  const settings = options.settings ?? readPanSettings((_key, fallback) => fallback);
  buildPlayLines(vod, result.nodes, settings, {
    append: false,
    ucPanCookieConfigured: options.ucPanCookieConfigured === true
  });
  return { ok: true, message: "" };
}

// src/engine/sites/_bases/pan/driver.ts
function definePanDriver(driver) {
  return driver;
}

// src/engine/sites/_bases/pan/index.ts
var PAN_REGISTRY_ORDER = [
  "quark",
  "uc",
  "baidu",
  "pan189",
  "pan139",
  "pan115",
  "pan123",
  "guangya",
  "thunder",
  "direct"
];
function createRegistry(drivers) {
  const registry = /* @__PURE__ */ new Map();
  for (const key of PAN_REGISTRY_ORDER) {
    const driver = drivers[key];
    if (driver !== void 0) registry.set(key, driver);
  }
  for (const key of Object.keys(drivers)) {
    const driver = drivers[key];
    if (driver !== void 0 && !registry.has(key)) registry.set(key, driver);
  }
  return registry;
}
function collectCredentialProviders(registry, builtin = []) {
  const out = /* @__PURE__ */ new Map();
  for (const driver of registry.values()) {
    const provider = driver.credential();
    if (provider !== null && provider !== void 0) out.set(provider.key(), provider);
  }
  for (const provider of builtin) out.set(provider.key(), provider);
  return out;
}
function createPanHub(drivers, options = {}) {
  const registry = createRegistry(drivers);
  const getSetting = options.getSetting ?? ((_key, fallback) => fallback);
  const pool = options.pool ?? PAN_POOL_SIZE;
  const timeoutMs = options.timeoutMs ?? PAN_SHARE_TIMEOUT_MS;
  const ucPanCookieConfigured = options.ucPanCookieConfigured === true;
  const log = options.log ?? ((_message) => {
  });
  const settings = () => readPanSettings(getSetting);
  return {
    registry,
    settings,
    log,
    resolveShare: async (list) => resolveShare(registry, list, { pool, timeoutMs }),
    resolvePlay: async (token) => resolvePlay(registry, token),
    buildPlayLines: (vod, nodes2, append = false) => {
      buildPlayLines(vod, nodes2, settings(), { append, ucPanCookieConfigured });
    },
    resolveShareToVod: async (vod, list) => resolveShareToVod(vod, registry, list, {
      pool,
      timeoutMs,
      settings: settings(),
      ucPanCookieConfigured
    }),
    credentialProviders: () => collectCredentialProviders(registry, options.builtinCredentials ?? [])
  };
}

// src/engine/sites/_bases/pan/creds.ts
function credsHost() {
  const h = globalThis.irisHost;
  return h ?? null;
}
function persistPanCreds(panId, fields) {
  const api = credsHost();
  if (!api?.savePanCreds) return false;
  const clean = {};
  for (const [k, v] of Object.entries(fields)) {
    if (typeof v === "string" && v.length > 0) clean[k] = v;
  }
  if (Object.keys(clean).length === 0) return false;
  try {
    api.savePanCreds(panId, clean);
    return true;
  } catch {
    return false;
  }
}
var inflight = /* @__PURE__ */ new Map();
function withSingleFlight(key, fn) {
  const hit = inflight.get(key);
  if (hit) return hit;
  const p = (async () => fn())().finally(() => {
    inflight.delete(key);
  });
  inflight.set(key, p);
  return p;
}

// src/engine/sites/_bases/pan/drivers/pan369.ts
init_net();
init_log();
function toPanResponse(res) {
  return {
    status: res.status,
    body: res.body,
    headers: res.headers,
    setCookie: res.setCookies,
    ok: res.ok,
    finalUrl: res.url
  };
}
async function httpGet(url, headers = {}) {
  const res = await request(url, { method: "GET", headers, followRedirect: true });
  return res.body;
}
async function httpPostJson(url, jsonBody, headers, timeoutMs) {
  return toPanResponse(
    await request(url, {
      method: "POST",
      headers: { "Content-Type": "application/json;charset=UTF-8", ...headers },
      body: jsonBody,
      followRedirect: true,
      timeoutMs
    })
  );
}
var settingGetter = (_k, d) => d;
var settingSetter = null;
function cfg(key, fallback = "") {
  try {
    const v = settingGetter(key, fallback);
    return v === null || v === void 0 ? fallback : String(v);
  } catch {
    return fallback;
  }
}
function setCfg(value2, key) {
  if (settingSetter === null) return;
  try {
    settingSetter(key, value2);
  } catch {
  }
}
function bindPan369Settings(getter, setter) {
  settingGetter = getter;
  settingSetter = setter ?? null;
}
var K_123_LOGIN = "Wex_123_Login";
var K_139_DEVICE = "Wex_new139_device";
var K_THUNDER_CFG = "thunderCfg";
var K_BAIDU_UK = "Wexfnw_baiduuk";
function isEmpty(s) {
  return s === null || s === void 0 || s.length === 0;
}
function urlEncode2(s) {
  return encodeURIComponent(s === null || s === void 0 ? "" : s);
}
function dropLast(s) {
  return s.length <= 1 ? "" : s.slice(0, -1);
}
function hexDigest(algorithm, text2) {
  const crypto2 = getHost().crypto;
  return algorithm === "SHA-1" ? crypto2.sha1(text2) : crypto2.sha256(text2);
}
function uuidHex() {
  let out = "";
  for (let i = 0; i < 32; i++) out += Math.floor(Math.random() * 16).toString(16);
  return out;
}
function b64decode2(text2) {
  try {
    return getHost().crypto.base64Decode(text2);
  } catch {
    return "";
  }
}
function b64encodeText(text2) {
  try {
    return getHost().crypto.base64Encode(text2);
  } catch {
    return "";
  }
}
function parseJson(text2) {
  if (text2 === null || text2 === void 0 || text2.length === 0) return null;
  try {
    const value2 = JSON.parse(text2);
    return value2 !== null && typeof value2 === "object" && !Array.isArray(value2) ? value2 : null;
  } catch {
    return null;
  }
}
function jstr(o, key, def = "") {
  if (o === null) return def;
  const v = o[key];
  if (v === void 0 || v === null) return def;
  return typeof v === "string" ? v : String(v);
}
function jint(o, key, def = 0) {
  if (o === null) return def;
  const v = o[key];
  if (v === void 0 || v === null) return def;
  const n = typeof v === "number" ? v : parseInt(String(v), 10);
  return Number.isFinite(n) ? n : def;
}
function jlong(o, key, def = 0) {
  return jint(o, key, def);
}
function jobj(o, key) {
  if (o === null) return null;
  const v = o[key];
  return v !== null && v !== void 0 && typeof v === "object" && !Array.isArray(v) ? v : null;
}
function jarr(o, key) {
  if (o === null) return null;
  const v = o[key];
  return Array.isArray(v) ? v : null;
}
function at(arr, i) {
  if (arr === null) return null;
  const v = arr[i];
  return v !== null && v !== void 0 && typeof v === "object" && !Array.isArray(v) ? v : null;
}
var C0370m = class {
  static {
    this.f1287a = /pan\.baidu\.com\/s\/([A-Za-z0-9_-]+)(?:\?pwd=([A-Za-z0-9_-]+))?/;
  }
};
var C0499r = class {
  static {
    this.f1713a = /https?:\/\/(?:(?:yun\.|caiyun\.)?139\.com\/(?:shareweb\/#\/w\/i\/|w\/i\/|m\/i\?(?:linkID=)?|(?:w|p)\/i\/)([a-zA-Z0-9_-]+)|share-kd-njs\.yun\.139\.com\/[^\s<>'"\]\[()（）。，；、*]*?(?:linkID=|\/(?:w|p)\/i\/)([a-zA-Z0-9_-]+))/i;
  }
  static {
    this.f1714b = /(?:提取码|访问码|密码|pwd|pass(?:code)?)\s*[:：=]?\s*([a-zA-Z0-9]{4})/i;
  }
  static {
    this.f1715c = /ydyp_([a-f0-9]+)/i;
  }
};
var C0516c = class {
  static {
    this.f1801a = /https?:\/\/(?:[^/]+\.)?(?:115\.com|115cdn\.com|115vod\.com|anxia\.com)(?:\/|$)/i;
  }
  static {
    this.f1802b = /\/s\/([A-Za-z0-9_-]+)/i;
  }
  static {
    this.f1803c = /[?&#](?:password|pwd|passcode|receive_code)=([A-Za-z0-9]+)/i;
  }
};
var C0543f = class {
  static {
    this.f1932a = /https?:\/\/(?:www\.123(?:684|865|912|592|pan)\.(?:com|cn)|123(?:684|865|912|592|pan)\.(?:com|cn)|[A-Za-z0-9]+\.share\.[A-Za-z0-9.-]+)(?::\d+)?\/(?:s|123pan)\/([\w-]+)(?:\.html)?(?:[^\s]*)?/i;
  }
};
var C0619g = class {
  static {
    this.f2108a = /pan\.quark\.cn\/s\/([a-zA-Z0-9]+)/;
  }
};
var C0641g = class {
  static {
    this.f2145a = /(?:pan|www\.pan)\.xunlei\.com\/s\/([A-Za-z0-9_-]+)/i;
  }
  static {
    this.f2146b = /(?:[?&#](?:pwd|password)=)([^&#\s]+)|(?:提取码|访问码|密码)[：:]?\s*([A-Za-z0-9]{4,8})/i;
  }
};
var C0661k = class {
  static {
    this.f2203a = /drive\.uc\.cn\/s\/([A-Za-z0-9]+)/;
  }
};
var AbstractC0372o = class {
  static {
    this.f1288a = { locked: false };
  }
  static {
    this.f1289b = /* @__PURE__ */ new Map();
  }
  static {
    this.f1291d = false;
  }
  static {
    this.f1292e = false;
  }
  static {
    this.f1293f = "";
  }
  /** m1436a L27 */
  static m1436a() {
    this.f1293f = "";
    this.f1292e = false;
  }
  /** m1437b L35 */
  static m1437b() {
    if (!isEmpty(this.f1293f)) this.f1289b.delete(this.f1293f);
    this.f1293f = "";
    this.f1292e = false;
  }
  /** m1438c L50 */
  static m1438c() {
    this.f1291d = false;
  }
  /** m1439d L57 —— uk 是否在 item.txt 的 baiduuk 白名单里 */
  static m1439d(uk) {
    if (isEmpty(uk)) return false;
    const list = cfg(K_BAIDU_UK, "");
    if (isEmpty(list)) return false;
    const target = uk.trim();
    const parts = list.split(/[,，;；|\s]+/);
    for (const part of parts) {
      if (target === (part === null ? "" : part.trim())) return true;
    }
    return false;
  }
  /** m1440e L84 —— 30 分钟过期 + 上限 256 条 */
  static m1440e() {
    const limit = Date.now() - 18e5;
    for (const [key, value2] of [...this.f1289b.entries()]) {
      if (value2 === void 0 || value2 < limit) this.f1289b.delete(key);
    }
    while (this.f1289b.size >= 256) {
      const first = this.f1289b.keys().next();
      if (first.done === true) return;
      this.f1289b.delete(first.value);
    }
  }
  /** m1441f L105 —— 抢「唯一一个」每日转存名额 */
  static m1441f(k) {
    const key = isEmpty(k.f1280d) || isEmpty(k.f1277a) ? "" : k.f1280d.trim() + ":" + k.f1277a.trim();
    if (isEmpty(key)) return false;
    this.m1440e();
    if (this.f1289b.has(key)) return false;
    if (!this.f1292e && !this.f1291d) {
      this.f1292e = true;
      this.f1293f = key;
      this.f1289b.set(key, Date.now());
      return true;
    }
    return false;
  }
};
var C0489h = class _C0489h {
  constructor() {
    this.f1671a = "";
    // brand
    this.f1672b = "";
    // model
    this.f1673c = "";
    // os
    this.f1674d = "";
    // screen
    this.f1675e = "";
    // deviceId
    this.f1676f = "";
    // deviceInfo
    this.f1677g = "";
    // userAgent
    this.f1678h = 0;
  }
  static {
    // createdAt
    /** L12 f1670j —— 16 组合法机型 */
    this.f1670j = [
      ["OPPO", "PMT110", "android 16", "1080X2252"],
      ["OPPO", "PKH110", "android 15", "1240X2772"],
      ["OPPO", "PHZ110", "android 14", "1080X2412"],
      ["vivo", "V2303A", "android 15", "1260X2800"],
      ["vivo", "V2324A", "android 14", "1260X2800"],
      ["iQOO", "V2304A", "android 14", "1260X2800"],
      ["Xiaomi", "2211133C", "android 14", "1220X2712"],
      ["Xiaomi", "23116PN5BC", "android 15", "1440X3200"],
      ["Redmi", "23078RKD5C", "android 14", "1220X2712"],
      ["HONOR", "PGT-AN10", "android 14", "1312X2848"],
      ["HONOR", "BVL-AN16", "android 15", "1280X2800"],
      ["HUAWEI", "BRA-AL00", "android 12", "1260X2800"],
      ["OnePlus", "PJD110", "android 15", "1240X2772"],
      ["realme", "RMX3708", "android 14", "1240X2772"],
      ["Meizu", "M2392", "android 14", "1080X2400"],
      ["ZTE", "A2024P", "android 13", "1116X2480"]
    ];
  }
  /** m1705b L39 —— 从 JSON 还原 */
  static m1705b(text2) {
    if (isEmpty(text2)) return null;
    const o = parseJson(text2);
    if (o === null) return null;
    const d = new _C0489h();
    d.f1671a = jstr(o, "brand");
    d.f1672b = jstr(o, "model");
    d.f1673c = jstr(o, "os");
    d.f1674d = jstr(o, "screen");
    d.f1675e = jstr(o, "deviceId");
    d.f1676f = jstr(o, "deviceInfo");
    d.f1677g = jstr(o, "userAgent");
    d.f1678h = jlong(o, "createdAt");
    return d;
  }
  /** m1706c L61 —— 有缓存就用缓存，否则现造一套 */
  static m1706c() {
    const cached2 = this.m1705b(cfg(K_139_DEVICE, ""));
    if (cached2 !== null && !isEmpty(cached2.f1676f) && !isEmpty(cached2.f1677g)) return cached2;
    return this.m1707e();
  }
  /** m1707e L72 —— 造一套并落盘 */
  static m1707e() {
    const row = this.f1670j[Math.floor(Math.random() * this.f1670j.length)];
    const d = new _C0489h();
    d.f1671a = row?.[0] ?? "OPPO";
    d.f1672b = row?.[1] ?? "PMT110";
    d.f1673c = row?.[2] ?? "android 16";
    d.f1674d = row?.[3] ?? "1080X2252";
    const bytes = new Uint8Array(16);
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
    d.f1675e = [...bytes].map((b) => b.toString(16).padStart(2, "0").toUpperCase()).join("");
    d.f1676f = "1|127.0.0.1|1|13.1.0|" + d.f1671a + "|" + d.f1672b + "|" + d.f1675e + "|02-00-00-00-00-00|" + d.f1673c + "|" + d.f1674d + "|zh||||000|0|";
    d.f1677g = "android|" + d.f1672b + "|" + d.f1673c + "|mCloud13.1.0-000";
    d.f1678h = Date.now();
    setCfg(JSON.stringify(d.m1710f()), K_139_DEVICE);
    return d;
  }
  /** m1708a L111 —— 默认请求头 */
  m1708a() {
    return {
      "x-NationCode": "+86",
      "x-yun-net-type": "1",
      "x-yun-user-agent": this.f1677g,
      Connection: "keep-alive",
      "x-NetType": "1",
      "x-DeviceInfo": this.f1676f,
      "x-yun-client-info": this.f1676f,
      "x-yun-app-channel": "10000023",
      "x-huawei-channelSrc": "10000023",
      "Content-Type": "application/json; charset=utf-8",
      "x-MM-Source": "000",
      "Accept-Language": "zh-CN",
      "x-SvcType": "1"
    };
  }
  /** m1709d L128 —— 上传/播放用的那一套（换 032 通道） */
  m1709d() {
    const headers = this.m1708a();
    const deviceInfo = this.f1676f.replace("|000|0|", "|032|0|");
    const userAgent = this.f1677g.replace("-000", "-032");
    headers["x-DeviceInfo"] = deviceInfo;
    headers["x-yun-client-info"] = deviceInfo;
    headers["x-yun-user-agent"] = userAgent;
    headers["x-MM-Source"] = "032";
    headers["hcy-cool-flag"] = "1";
    headers["User-Agent"] = "okhttp/4.12.0";
    headers["Content-Type"] = "application/json; charset=UTF-8";
    return headers;
  }
  /** m1710f L143 —— 序列化（落盘用） */
  m1710f() {
    return {
      brand: this.f1671a,
      model: this.f1672b,
      os: this.f1673c,
      screen: this.f1674d,
      deviceId: this.f1675e,
      deviceInfo: this.f1676f,
      userAgent: this.f1677g,
      createdAt: this.f1678h
    };
  }
};
var AbstractC0540c = class {
  static {
    this.f1907a = "";
  }
  static {
    // access token
    this.f1908b = "";
  }
  static {
    // os（Android_12…）
    this.f1909c = "";
  }
  static {
    // device model
    this.f1910d = "";
  }
  // loginuuid
  /** m1811A L42 —— token 过期就重新登录（账号密码在 Wex_123_Login） */
  static async m1811A() {
    if (!isEmpty(this.f1907a)) {
      try {
        const parts = this.f1907a.split(".");
        if (parts.length >= 2) {
          const payload = parseJson(b64decode2(parts[1] ?? ""));
          if (jlong(payload, "exp") > Math.floor(Date.now() / 1e3) + 60) return this.f1907a;
        }
      } catch {
      }
    }
    const login = this.m1825d();
    if (isEmpty(login.f1905b) || isEmpty(login.f1906c)) {
      throw panError(5, "pan123", "login", "123网盘账号密码未配置");
    }
    try {
      const res = await httpPostJson(
        "https://login.123pan.com/api/user/sign_in",
        JSON.stringify({ passport: login.f1905b, password: login.f1906c, remember: true }),
        this.m1845z()
      );
      if (isEmpty(res.body)) throw panError(6, "pan123", "login", "123登录响应为空");
      const obj = parseJson(res.body);
      const token = jstr(jobj(obj, "data"), "token");
      if (isEmpty(token)) {
        throw panError(
          6,
          "pan123",
          "login",
          "123登录失败: " + jstr(obj, "message", jstr(obj, "msg"))
        );
      }
      this.f1907a = token;
      this.m1841v();
      return this.f1907a;
    } catch (err) {
      if (err instanceof PanError2) throw err;
      throw panError(
        6,
        "pan123",
        "login",
        "123登录失败: " + (err instanceof Error ? err.message : String(err))
      );
    }
  }
  /** m1812B L82 —— 去尾 '/' */
  static m1812B(text2) {
    let out = text2 === null ? "" : text2.trim();
    while (out.endsWith("/")) out = dropLast(out);
    return out;
  }
  /** m1821K L368 —— 123 分享请求头 */
  static async m1821K() {
    return {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
      Authorization: "Bearer " + await this.m1811A()
    };
  }
  /** m1825d L444 —— 账号密码 */
  static m1825d() {
    const text2 = cfg(K_123_LOGIN, "");
    if (isEmpty(text2)) return { f1905b: "", f1906c: "" };
    const obj = parseJson(text2);
    if (obj === null) return { f1905b: "", f1906c: "" };
    return { f1905b: jstr(obj, "account"), f1906c: jstr(obj, "password") };
  }
  /** m1827f L475 —— 123 下载请求头（客户端指纹） */
  static m1827f() {
    this.m1841v();
    const userAgent = "123pan/2.5.3(" + this.f1908b + ";HUAWEI)";
    return {
      "User-Agent": userAgent,
      Authorization: "Bearer " + this.f1907a,
      "app-version": "76",
      "x-channel": "1007",
      "x-app-version": "2.5.3",
      platform: "android",
      devicetype: this.f1909c,
      devicename: "HUAWEI",
      devicemodel: this.f1909c,
      osversion: this.f1908b,
      loginuuid: this.f1910d
    };
  }
  /** m1841v L699 —— 造/复用客户端指纹 */
  static m1841v() {
    if (!isEmpty(this.f1908b) && !isEmpty(this.f1909c) && !isEmpty(this.f1910d)) return;
    const osList = ["Android_12", "Android_13", "Android_11", "Android_14", "Android_15", "Android_10"];
    const modelList = [
      "Mate-40",
      "Mate-40-Pro",
      "Mate-40-Pro+",
      "Nova-7",
      "Nova-8",
      "Nova-9",
      "Nova-10",
      "Enjoy-20",
      "Mate-50",
      "P50",
      "P60",
      "Mate-X3"
    ];
    this.f1908b = osList[Math.floor(Math.random() * osList.length)] ?? "Android_12";
    this.f1909c = modelList[Math.floor(Math.random() * modelList.length)] ?? "Mate-40";
    this.f1910d = uuidHex();
  }
  /** m1845z L737 —— 登录头（Java 共 4 个，含 User-Agent，见 AbstractC0540c:737-742） */
  static m1845z() {
    return {
      "App-Version": "43",
      "Content-Type": "application/json",
      Referer: "https://login.123pan.com/centerlogin?redirect_url=https%3A%2F%2Fwww.123684.com&source_page=website",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/111.0.0.0 Safari/537.36"
    };
  }
};
var AbstractC0638d = class {
  static {
    /** L9 f2135a —— 签名盐（10 段，逐段 sha1） */
    this.f2135a = [
      "XhvXbDCsIpHOv",
      "+8",
      "S7s6eqNZaaFAfmWw79yKhnctfmtMb3M875rUy4OT",
      "7Hp2AiQpMHhGDO9v89zFCGmf7WMUC7yhZgqVfH6+t0X",
      "zgPPNt1SkGhjYzjKTUsS5QI",
      "b4dYDYcuIU3Q8ve",
      "bA74zKOF",
      "R9vJzmmY3L3CPNxHSErgWyRwQwIhkCi/CxaFmzPb2MPN9y0IrljJQB",
      "k70w",
      "OFurbEp2lN54uNXMUp1xj4DFTtqYNj0Fgnn5xT2ckco/eLvy"
    ];
  }
  /** m2037a L12 —— 带 token 的请求头 */
  static async m2037a(captcha) {
    const headers = {
      "content-type": "application/json",
      "User-Agent": this.m2049m()
    };
    if (!await this.m2052p()) throw new Error("迅雷登录已失效，请重新进行短信登录");
    const accessToken = this.m2061y(this.m2040d(), "accessToken");
    if (isEmpty(accessToken)) throw new Error("迅雷登录已失效，请重新进行短信登录");
    headers["authorization"] = "Bearer " + accessToken;
    headers["x-client-id"] = "Xp6vsxz_7IYVw2BB";
    headers["x-device-id"] = this.m2041e(this.m2040d());
    if (!isEmpty(captcha)) headers["x-captcha-token"] = captcha;
    return headers;
  }
  /** m2038b L32 —— captcha_sign（10 轮 Base64 折叠 + 前缀 "1."） */
  static m2038b(deviceId, timestamp) {
    let text2 = "Xp6vsxz_7IYVw2BB25.0.6.30com.xunlei.downloadprovider" + deviceId + timestamp;
    for (let i = 0; i < 10; i++) text2 = b64encodeText(text2 + this.f2135a[i]);
    return "1." + text2;
  }
  /** m2039c L41 —— 触发 shield/captcha/init 并返回 captcha_token */
  static async m2039c(action) {
    const cfgNode = this.m2040d();
    const body = {
      client_id: "Xp6vsxz_7IYVw2BB",
      action,
      device_id: this.m2041e(cfgNode),
      captcha_token: this.m2061y(cfgNode, "captchaToken"),
      meta: {},
      redirect_uri: "xlaccsdk01://xunlei.com/callback?state=harbor"
    };
    const timestamp = String(Date.now());
    body["meta"] = {
      package_name: "com.xunlei.downloadprovider",
      client_version: "25.0.6.30",
      captcha_sign: this.m2038b(this.m2041e(cfgNode), timestamp),
      timestamp,
      user_id: this.m2061y(cfgNode, "userId")
    };
    const res = await this.m2053q(
      "https://xluser-ssl.xunlei.com/v1/shield/captcha/init",
      body,
      await this.m2037a("")
    );
    const token = this.m2061y(res, "captcha_token");
    if (!isEmpty(token)) {
      this.m2050n(cfgNode, "captchaToken", token);
      setCfg(JSON.stringify(cfgNode), K_THUNDER_CFG);
    }
    return token;
  }
  /** m2040d L66 —— 读配置（thunderCfg） */
  static m2040d() {
    const text2 = cfg(K_THUNDER_CFG, "");
    if (!isEmpty(text2)) {
      const obj = parseJson(text2);
      if (obj !== null) return obj;
    }
    const fresh = {};
    this.m2054r(fresh);
    setCfg(JSON.stringify(fresh), K_THUNDER_CFG);
    return fresh;
  }
  /** m2041e L83 —— deviceId */
  static m2041e(cfgNode) {
    const existing = this.m2061y(cfgNode, "deviceId");
    if (!isEmpty(existing)) return existing;
    const fresh = this.m2051o();
    this.m2050n(cfgNode, "deviceId", fresh);
    this.m2050n(cfgNode, "deviceSign", this.m2042f(fresh));
    setCfg(JSON.stringify(cfgNode), K_THUNDER_CFG);
    return fresh;
  }
  /** m2042f L96 —— deviceSign = "div101." + id + b64(sha1(id + 固定盐)) */
  static m2042f(deviceId) {
    const digest = hexDigest(
      "SHA-1",
      deviceId + "com.xunlei.downloadprovider4034a062aaa22f906fca4fefe9fb3a3021"
    );
    return "div101." + deviceId + b64encodeText(digest);
  }
  /** m2043g L119 —— 迅雷错误 */
  static m2043g(code, stage, message, detail23 = "") {
    return panError(code, "thunder", stage, message, detail23);
  }
  /** m2044h L124 —— 从错误体里取文案 */
  static m2044h(cfgNode) {
    const details = jarr(cfgNode, "error_details");
    if (details !== null) {
      for (const item of details) {
        const message = this.m2061y(item ?? {}, "message");
        if (!isEmpty(message)) return message;
      }
    }
    let text2 = this.m2061y(cfgNode, "error_description");
    if (isEmpty(text2)) text2 = this.m2061y(cfgNode, "errorDesc");
    if (isEmpty(text2)) text2 = this.m2061y(cfgNode, "message");
    if (isEmpty(text2)) text2 = this.m2061y(cfgNode, "error");
    return isEmpty(text2) ? "未知错误" : text2;
  }
  /** m2045i L155 —— 配置是否属于本客户端 */
  static m2045i(cfgNode) {
    return this.m2061y(cfgNode, "authVersion") === "downloadprovider-25.0.6.30" && this.m2061y(cfgNode, "authPackage") === "com.xunlei.downloadprovider" && this.m2061y(cfgNode, "authClientId") === "Xp6vsxz_7IYVw2BB";
  }
  /** m2046j L160 —— 接口错误 → C0239c */
  static m2046j(stage, body) {
    if (isEmpty(body)) return this.m2043g(15, stage, "迅雷接口返回为空", body);
    const obj = parseJson(body);
    const code = jstr(obj, "error", jstr(obj, "code", ""));
    const message = jstr(
      obj,
      "error_description",
      jstr(obj, "message", jstr(obj, "errorDesc", ""))
    );
    const lower = (code + " " + message).toLowerCase();
    if (lower.includes("space") || lower.includes("quota") || message.includes("空间") || message.includes("容量")) {
      return this.m2043g(7, stage, "迅雷网盘空间不足，请清理空间后重试", body);
    }
    if (lower.includes("pass_code") || lower.includes("password") || message.includes("提取码")) {
      return this.m2043g(4, stage, "迅雷分享提取码错误或缺失", body);
    }
    if (lower.includes("share") && (lower.includes("expired") || lower.includes("not_found") || lower.includes("deleted"))) {
      return this.m2043g(3, stage, "迅雷分享链接失效或已取消", body);
    }
    if (!lower.includes("unauthorized") && !lower.includes("token") && !lower.includes("login") && !message.includes("登录")) {
      if (!isEmpty(message)) return this.m2043g(15, stage, "迅雷接口异常：" + message, body);
      return this.m2043g(15, stage, "迅雷接口返回异常", body);
    }
    return this.m2043g(6, stage, "迅雷登录已失效，请重新进行短信登录", body);
  }
  /** m2047k L192 —— 是否已登录 */
  static m2047k() {
    const cfgNode = this.m2040d();
    return !(isEmpty(this.m2061y(cfgNode, "accessToken")) || isEmpty(this.m2061y(cfgNode, "refreshToken")));
  }
  /** m2048l L198 —— 登录公共字段 */
  static m2048l(sequenceNo) {
    const cfgNode = this.m2040d();
    const out = {
      protocolVersion: "301",
      sequenceNo,
      platformVersion: "10",
      isCompressed: "0",
      appid: "40",
      clientVersion: "25.0.6.30"
    };
    let peerId = this.m2061y(cfgNode, "peerId");
    if (isEmpty(peerId)) {
      peerId = uuidHex();
      this.m2050n(cfgNode, "peerId", peerId);
      setCfg(JSON.stringify(cfgNode), K_THUNDER_CFG);
    }
    out["peerID"] = peerId;
    out["appName"] = "ANDROID-com.xunlei.downloadprovider";
    out["sdkVersion"] = "513006";
    out["devicesign"] = this.m2061y(cfgNode, "deviceSign");
    out["netWorkType"] = "WIFI";
    out["providerName"] = "NONE";
    out["deviceModel"] = "Android";
    out["deviceName"] = "Android_Android";
    out["OSVersion"] = "12";
    out["hl"] = "zh-CN";
    out["creditkey"] = "";
    return out;
  }
  /** m2049m L234 —— 迅雷 UA */
  static m2049m() {
    return "ANDROID-com.xunlei.downloadprovider/25.0.6.30 netWorkType/WIFI appid/40 deviceName/Android_Android deviceModel/Android OSVersion/12 protocolVersion/301 platformVersion/10 sdkVersion/513006 Oauth2Client/0.9 (Linux 4_14_186-g844fd19c60e0) (JAVA 0)";
  }
  /** m2050n L239 —— 非 null 才写 */
  static m2050n(cfgNode, key, value2) {
    if (value2 !== null) cfgNode[key] = value2;
  }
  /** m2051o L246 —— 32 位随机 id */
  static m2051o() {
    let text2 = uuidHex();
    while (text2.length < 32) text2 += uuidHex();
    return text2.slice(0, 32).toLowerCase();
  }
  /** m2052p L264 —— token 是否可用（过期前 5 分钟刷新） */
  static async m2052p() {
    const cfgNode = this.m2040d();
    if (!this.m2045i(cfgNode)) return false;
    let expire = 0;
    if (cfgNode["expireTime"] !== void 0) {
      expire = jlong(cfgNode, "expireTime");
      if (expire - 5 * 60 * 1e3 <= Date.now()) return true;
      const refresh = this.m2061y(cfgNode, "refreshToken");
      if (isEmpty(refresh)) return false;
      await withSingleFlight("thunder:refresh", async () => {
        const body = {
          client_id: "Xp6vsxz_7IYVw2BB",
          client_secret: "Xp6vsy4tN9toTVdMSpomVdXpRmES",
          grant_type: "refresh_token",
          refresh_token: refresh
        };
        const res = await this.m2053q("https://xluser-ssl.xunlei.com/v1/auth/token", body, this.m2062z());
        this.m2056t(res);
        persistPanCreds("thunder", {
          accessToken: this.m2061y(res, "access_token"),
          refreshToken: this.m2061y(res, "refresh_token"),
          tokenType: this.m2061y(res, "token_type")
        });
      });
      return true;
    }
    return expire - 5 * 60 * 1e3 <= Date.now();
  }
  /** m2053q L295 —— POST JSON，2xx 才算成功 */
  static async m2053q(url, body, headers) {
    const res = await httpPostJson(url, JSON.stringify(body), headers);
    if (isEmpty(res.body)) throw new Error("接口返回为空");
    const obj = parseJson(res.body);
    if (obj === null) throw new Error("接口返回为空");
    if (res.status < 200 || res.status >= 300) throw new Error(this.m2044h(obj));
    return obj;
  }
  /** m2054r L310 —— 重置登录态字段 */
  static m2054r(cfgNode) {
    for (const key of [
      "accessToken",
      "refreshToken",
      "tokenType",
      "userId",
      "expireTime",
      "captchaToken",
      "smsCreditKey",
      "smsToken",
      "smsDeviceId",
      "smsTime"
    ]) {
      delete cfgNode[key];
    }
    const deviceId = this.m2051o();
    this.m2050n(cfgNode, "deviceId", deviceId);
    this.m2050n(cfgNode, "deviceSign", this.m2042f(deviceId));
    this.m2050n(cfgNode, "peerId", this.m2051o());
    cfgNode["authVersion"] = "downloadprovider-25.0.6.30";
    cfgNode["authPackage"] = "com.xunlei.downloadprovider";
    cfgNode["authClientId"] = "Xp6vsxz_7IYVw2BB";
  }
  /** m2056t L340 —— 写回 token */
  static m2056t(res) {
    if (res["error"] !== void 0) throw new Error(this.m2044h(res));
    const cfgNode = this.m2040d();
    let refresh = this.m2061y(cfgNode, "refreshToken");
    const fresh = this.m2061y(res, "refresh_token");
    this.m2050n(cfgNode, "accessToken", this.m2061y(res, "access_token"));
    if (!isEmpty(fresh)) refresh = fresh;
    this.m2050n(cfgNode, "refreshToken", refresh);
    this.m2050n(cfgNode, "tokenType", this.m2061y(res, "token_type"));
    this.m2050n(cfgNode, "userId", this.m2061y(res, "user_id"));
    let expire = 0;
    if (res["expires_in"] !== void 0) {
      expire = jlong(res, "expires_in");
      if (expire <= 0) expire = 7200;
    }
    this.m2050n(cfgNode, "expireTime", String(expire * 1e3 + Date.now()));
    setCfg(JSON.stringify(cfgNode), K_THUNDER_CFG);
  }
  /** m2058v L419 —— 分享详情用的 captcha token（user_id 为空） */
  static async m2058v() {
    const cfgNode = this.m2040d();
    const timestamp = String(Date.now());
    const body = {
      client_id: "Xp6vsxz_7IYVw2BB",
      action: "GET:/drive/v1/share",
      device_id: this.m2041e(cfgNode),
      captcha_token: this.m2061y(cfgNode, "captchaToken"),
      meta: {
        package_name: "com.xunlei.downloadprovider",
        client_version: "25.0.6.30",
        captcha_sign: this.m2038b(this.m2041e(cfgNode), timestamp),
        timestamp,
        user_id: ""
      },
      redirect_uri: "xlaccsdk01://xunlei.com/callback?state=harbor"
    };
    const res = await this.m2053q(
      "https://xluser-ssl.xunlei.com/v1/shield/captcha/init",
      body,
      await this.m2059w("")
    );
    const token = this.m2061y(res, "captcha_token");
    if (!isEmpty(token)) {
      this.m2050n(cfgNode, "captchaToken", token);
      setCfg(JSON.stringify(cfgNode), K_THUNDER_CFG);
    }
    return token;
  }
  /** m2059w L444 —— 无 token 头 */
  static async m2059w(captcha) {
    const headers = {
      "content-type": "application/json",
      "User-Agent": this.m2049m(),
      "x-client-id": "Xp6vsxz_7IYVw2BB",
      "x-device-id": this.m2041e(this.m2040d())
    };
    if (!isEmpty(captcha)) headers["x-captcha-token"] = captcha;
    return headers;
  }
  /** m2061y L501 —— 取字符串字段 */
  static m2061y(cfgNode, key) {
    if (cfgNode === null || cfgNode[key] === void 0 || cfgNode[key] === null) return "";
    const value2 = cfgNode[key];
    return typeof value2 === "string" ? value2 : String(value2);
  }
  /** m2062z L515 */
  static m2062z() {
    return {
      "Content-Type": "application/json;charset=utf-8",
      "User-Agent": this.m2049m(),
      "x-device-id": this.m2041e(this.m2040d()),
      "x-client-id": "Xp6vsxz_7IYVw2BB"
    };
  }
};
var C0637c = class _C0637c {
  static {
    /** L9 f2132a —— 播放地址缓存（10 分钟） */
    this.f2132a = /* @__PURE__ */ new Map();
  }
  static {
    /** L12 f2133b —— 失败冷却（15 秒） */
    this.f2133b = /* @__PURE__ */ new Map();
  }
  static {
    /** L15 f2134c —— 转存结果 id 缓存 */
    this.f2134c = /* @__PURE__ */ new Map();
  }
  /** m2007A L18 —— 缓存键 `shareId#fileId` */
  static m2007A(shareId, fileId) {
    return (shareId === null ? "" : shareId) + "_" + (fileId === null ? "" : fileId);
  }
  /** m2009C L58 —— 取 JSON 里的字符串字段 */
  static m2009C(node, key) {
    if (node === null) return "";
    return AbstractC0638d.m2061y(node, key);
  }
  /**
   * m2010D L75 —— 在 Wexfnw 里找刚转存的文件 id（15 次 × 300ms）。
   * 形参对照 C0637c:75 `m2010D(c0640f, str, str2, str3)`：
   *   saved = str（m2017g 的返回值，即 restore 出来的 id）、dir = str2（Wexfnw 目录 id）、action = str3。
   */
  static async m2010D(f, saved, dir, action) {
    if (isEmpty(saved) || isEmpty(dir)) return "";
    for (let attempt = 0; attempt < 15; attempt++) {
      const files = [];
      let pageToken = "";
      for (let page = 0; page < 200; page++) {
        const node = await this.m2021k(
          "https://api-pan.xunlei.com/drive/v1/files?parent_id=" + this.m2016f(dir) + "&page_token=" + urlEncode2(pageToken) + "&limit=999&filters=%7B%22trashed%22:%7B%22eq%22:false%7D%7D&with=public_share_tag&with=task&with_audit=true&scene=NORMAL&order=NAME_ASC_V2&thumbnail_size=SIZE_MEDIUM",
          "playFiles",
          await AbstractC0638d.m2037a(action)
        );
        const list = this.m2011a(node, "files");
        for (const item of list) files.push(item);
        const next = this.m2025q(node);
        if (isEmpty(next) || next === pageToken) break;
        pageToken = next;
      }
      let first = "";
      let byName = "";
      let found = "";
      for (const item of files) {
        const id = this.m2009C(item, "id");
        if (isEmpty(first)) first = id;
        if (!dir.includes(id) || true) ;
        if (id !== saved) {
          const sourceFileId = this.m2020j(item, ["source_file_id", "source_id", "original_file_id", "file_id"]);
          const sourceShareId = this.m2020j(item, ["source_share_id", "share_id"]);
          const matched = !isEmpty(sourceShareId) && !isEmpty(sourceFileId) && f.f2140a === sourceShareId && f.f2141b === sourceFileId;
          if (!isEmpty(id) && (sourceFileId === f.f2141b || matched)) found = id;
          if (!isEmpty(id) && isEmpty(byName) && !isEmpty(f.f2143d) && f.f2143d === this.m2009C(item, "name")) {
            byName = id;
          }
        }
      }
      if (!isEmpty(found)) return found;
      if (!isEmpty(byName)) return byName;
      if (files.length === 1 && !isEmpty(first)) return first;
      if (attempt < 14) await sleep2(300);
    }
    return "";
  }
  /** m2011a L137 —— 取 JSON 数组 */
  static m2011a(node, key) {
    const arr = jarr(node, key);
    const out = [];
    if (arr === null) return out;
    for (let i = 0; i < arr.length; i++) {
      const item = at(arr, i);
      if (item !== null) out.push(item);
    }
    return out;
  }
  /** m2012b L148 —— share_status 校验 */
  static m2012b(node, stage) {
    const status = this.m2009C(node, "share_status");
    if (isEmpty(status) || status === "OK") return;
    const text2 = this.m2009C(node, "share_status_text");
    throw AbstractC0638d.m2043g(
      3,
      stage,
      isEmpty(text2) ? "迅雷分享链接失效或已取消" : text2,
      JSON.stringify(node ?? {})
    );
  }
  /** m2013c L162 —— 递归展开（目录深度 < 4） */
  static async m2013c(share, node, parentId, dirName, depth) {
    const list = jarr(node, "files");
    if (list === null) return;
    for (let i = 0; i < list.length; i++) {
      const file = at(list, i);
      if (file === null) continue;
      const name = this.m2009C(file, "name");
      const id = this.m2009C(file, "id");
      const kind = this.m2009C(file, "kind");
      const mime = this.m2009C(file, "mime_type");
      if (kind !== "drive#folder" && (!isEmpty(mime) || isEmpty(id))) {
        if (!isEmpty(name) && /.*\.(mp4|mkv|avi|mov|wmv|flv|ts|m2ts|webm|mpg|mpeg|rmvb|iso)$/i.test(name.toLowerCase())) {
          share.f1517d.push({
            f2127a: id,
            f2128b: name,
            f2129c: dirName,
            f2130d: parentId,
            f2131e: file["size"] === void 0 ? 0 : jlong(file, "size")
          });
        }
      } else if (depth < 4) {
        const folderId = this.m2009C(file, "id");
        const nextDir = isEmpty(dirName) ? name : dirName + "/" + name;
        const token = await AbstractC0638d.m2058v();
        let pageToken = "";
        for (let page = 0; page < 200; page++) {
          const sub = await this.m2021k(
            "https://api-pan.xunlei.com/drive/v1/share/detail?share_id=" + this.m2016f(share.f1514a) + "&parent_id=" + this.m2016f(folderId) + "&pass_code_token=" + this.m2016f(share.f1516c) + "&page_token=" + urlEncode2(pageToken) + "&limit=30&scene=NORMAL&order=NAME_ASC_V2&thumbnail_size=SIZE_MEDIUM",
            "shareFolder",
            await AbstractC0638d.m2059w(token)
          );
          this.m2012b(sub, "shareFolder");
          await this.m2013c(share, sub, this.m2027s(sub), nextDir, depth + 1);
          const next = this.m2025q(sub);
          if (!isEmpty(next) && next !== pageToken) {
            pageToken = next;
          } else {
            break;
          }
        }
      }
    }
  }
  /** m2014d L214 —— batchDelete */
  static async m2014d(ids, action, cacheKey) {
    const token = isEmpty(action) ? await AbstractC0638d.m2039c("POST:/drive/v1/files:batchDelete") : action;
    const body = { ids: [ids === null ? null : ids], space: "" };
    if (!isEmpty(cacheKey)) this.f2134c.delete(cacheKey);
    await this.m2028t(
      "https://api-pan.xunlei.com/drive/v1/files:batchDelete",
      body,
      await AbstractC0638d.m2037a(token),
      "delete"
    );
  }
  /** m2015e L230 —— 下载器 UA */
  static m2015e() {
    return {
      "User-Agent": "AndroidDownloadManager/12 (Linux; U; Android 12; Android Build/unknown)"
    };
  }
  /** m2016f L249 */
  static m2016f(text2) {
    return urlEncode2(text2 === null ? "" : text2);
  }
  /** m2017g L257 —— 安全令牌（带缓存） */
  static async m2017g(f, token, action) {
    const key = this.m2007A(f.f2140a, f.f2141b);
    const cached2 = this.f2134c.get(key);
    if (!isEmpty(cached2)) return cached2;
    const fresh = await this.m2030y(f, token, action);
    if (!isEmpty(fresh)) this.f2134c.set(key, fresh);
    return fresh;
  }
  /** m2018h L272 —— 从任意 JSON 里挖 file id */
  static m2018h(value2) {
    if (value2 === null || value2 === void 0) return "";
    if (typeof value2 === "string") return value2;
    if (Array.isArray(value2)) return value2.length > 0 ? this.m2018h(value2[0]) : "";
    if (typeof value2 !== "object") return "";
    const obj = value2;
    const id = this.m2009C(obj, "id");
    return isEmpty(id) ? this.m2009C(obj, "file_id") : id;
  }
  /** m2019i L302 —— /Wexfnw 目录 id（没有就建） */
  static async m2019i() {
    const action = await AbstractC0638d.m2039c("get:/drive/v1/files");
    let pageToken = "";
    for (let page = 0; page < 200; page++) {
      const node = await this.m2021k(
        "https://api-pan.xunlei.com/drive/v1/files?parent_id=&filters=%7B%22phase%22%3A%7B%22eq%22%3A%22PHASE_TYPE_COMPLETE%22%7D%2C%22trashed%22%3A%7B%22eq%22%3Afalse%7D%7D&with_audit=true&limit=999&page_token=" + urlEncode2(pageToken) + "&scene=NORMAL&order=NAME_ASC_V2&thumbnail_size=SIZE_MEDIUM",
        "saveDir",
        await AbstractC0638d.m2037a(action)
      );
      for (const item of this.m2011a(node, "files")) {
        if (this.m2009C(item, "kind") === "drive#folder" && this.m2009C(item, "name") === "Wexfnw") {
          return this.m2009C(item, "id");
        }
      }
      const next = this.m2025q(node);
      if (isEmpty(next) || next === pageToken) break;
      pageToken = next;
    }
    const createAction = await AbstractC0638d.m2039c("get:/drive/v1/files");
    const created = await this.m2028t(
      "https://api-pan.xunlei.com/drive/v1/files",
      { parent_id: "", name: "Wexfnw", kind: "drive#folder", space: "" },
      await AbstractC0638d.m2037a(createAction),
      "saveDir"
    );
    if (created["error"] !== void 0) throw AbstractC0638d.m2046j("saveDir", JSON.stringify(created));
    const fileNode = jobj(created, "file");
    if (fileNode !== null) {
      const id = this.m2009C(fileNode, "id");
      if (!isEmpty(id)) return id;
      throw new Error("创建 Wexfnw 目录失败");
    }
    return "";
  }
  /** m2020j L353 —— 逐个 key 取第一个非空 */
  static m2020j(node, keys) {
    for (const key of keys) {
      const value2 = this.m2009C(node, key);
      if (!isEmpty(value2)) return value2;
    }
    return "";
  }
  /** m2021k L364 —— GET JSON（带错误判定） */
  static async m2021k(url, stage, headers) {
    try {
      const body = await httpGet(url, headers);
      const node = parseJson(body);
      if (node === null) throw AbstractC0638d.m2046j(stage, body);
      if (node["error"] !== void 0) throw AbstractC0638d.m2046j(stage, body);
      return node;
    } catch (err) {
      if (err instanceof PanError2) throw err;
      throw AbstractC0638d.m2043g(
        15,
        stage,
        "迅雷请求失败：" + (err instanceof Error ? isEmpty(err.message) ? "未知错误" : err.message : String(err))
      );
    }
  }
  /** m2022m L380 —— 文件详情 → 播放直链 */
  static async m2022m(fileId, action) {
    const token = isEmpty(action) ? await AbstractC0638d.m2039c("get:/drive/v1/files") : action;
    let node = await this.m2021k(
      "https://api-pan.xunlei.com/drive/v1/files/" + this.m2016f(fileId) + "?space&usage=PLAY",
      "fileDetail",
      await AbstractC0638d.m2037a(token)
    );
    const file = jobj(node, "file");
    if (file !== null) node = file;
    const link = this.m2009C(node, "web_content_link");
    if (!isEmpty(link)) return link;
    const links = jobj(node, "links");
    if (links === null) return "";
    const octet = jobj(links, "application/octet-stream");
    if (octet === null) return "";
    return this.m2009C(octet, "url");
  }
  /** m2023n L418 —— 分享列表（迅雷） */
  static async m2023n(shareId, passCode) {
    try {
      const token = await AbstractC0638d.m2058v();
      const share = { f1514a: shareId, f1515b: "", f1516c: "", f1517d: [] };
      let pageToken = "";
      for (let page = 0; page < 200; page++) {
        const node = await this.m2021k(
          "https://api-pan.xunlei.com/drive/v1/share?share_id=" + this.m2016f(shareId) + "&pass_code=" + this.m2016f(passCode) + "&limit=999&page_token=" + urlEncode2(pageToken) + "&thumbnail_size=SIZE_SMALL",
          "shareList",
          await AbstractC0638d.m2059w(token)
        );
        this.m2012b(node, "shareList");
        if (isEmpty(share.f1515b)) share.f1515b = this.m2009C(node, "title");
        if (isEmpty(share.f1516c)) share.f1516c = this.m2009C(node, "pass_code_token");
        if (isEmpty(share.f1516c)) throw new Error("迅雷分享令牌获取失败");
        await this.m2013c(share, node, this.m2027s(node), "", 0);
        const next = this.m2025q(node);
        if (isEmpty(next) || next === pageToken) break;
        pageToken = next;
      }
      return share;
    } catch (err) {
      if (err instanceof PanError2) throw err;
      throw AbstractC0638d.m2043g(
        15,
        "shareList",
        "迅雷分享列表读取失败：" + (err instanceof Error ? isEmpty(err.message) ? "未知错误" : err.message : String(err))
      );
    }
  }
  /** m2025q L461 —— next_page_token 回退 page_token */
  static m2025q(node) {
    const next = this.m2009C(node, "next_page_token");
    return isEmpty(next) ? this.m2009C(node, "page_token") : next;
  }
  /** m2027s L479 —— 父目录 id */
  static m2027s(node) {
    const direct = this.m2009C(node, "parent_id");
    if (!isEmpty(direct)) return direct;
    const parent = jobj(node, "parent");
    const nested = this.m2009C(parent, "parent_id");
    return isEmpty(nested) ? this.m2009C(parent, "id") : nested;
  }
  /** m2028t L490 —— POST JSON（2xx 且无 error） */
  static async m2028t(url, body, headers, stage) {
    const res = await httpPostJson(url, JSON.stringify(body), headers);
    if (res.status < 200 || res.status >= 300) throw AbstractC0638d.m2046j(stage, res.body);
    const node = parseJson(res.body);
    if (node === null) throw AbstractC0638d.m2046j(stage, res.body);
    if (node["error"] !== void 0) throw AbstractC0638d.m2046j(stage, res.body);
    return node;
  }
  /** m2029x L505 —— 登录校验 */
  static m2029x() {
    if (!AbstractC0638d.m2047k()) {
      throw AbstractC0638d.m2043g(5, "auth", "还没有登录迅雷，请先去配置中心使用手机号验证码登录");
    }
    const cfgNode = AbstractC0638d.m2040d();
    if (isEmpty(AbstractC0638d.m2061y(cfgNode, "refreshToken"))) {
      throw AbstractC0638d.m2043g(6, "auth", "迅雷登录已失效，请重新进行短信登录");
    }
  }
  /** m2030y L520 —— restore（404/not found 时去掉 ancestor_ids 重试） */
  static async m2030y(f, token, action) {
    try {
      return await this.m2031z(f, token, action, f.f2144e);
    } catch (err) {
      if (!isEmpty(f.f2144e) && err instanceof PanError2) {
        const lower = (err.message + " " + err.detail).toLowerCase();
        if (lower.includes("404") || lower.includes("not") && lower.includes("found") || lower.includes("不可见")) {
          return this.m2031z(f, token, action, "");
        }
      }
      throw err;
    }
  }
  /** m2031z L549 —— share/restore */
  static async m2031z(f, token, action, ancestor) {
    const body = {
      parent_id: token,
      share_id: f.f2140a,
      pass_code_token: f.f2142c
    };
    body["ancestor_ids"] = isEmpty(ancestor) ? [] : [ancestor];
    body["file_ids"] = [f.f2141b];
    body["specify_parent_id"] = true;
    let node = await this.m2028t(
      "https://api-pan.xunlei.com/drive/v1/share/restore",
      body,
      await AbstractC0638d.m2037a(action),
      "restore"
    );
    if (node["error"] !== void 0) throw AbstractC0638d.m2046j("restore", JSON.stringify(node));
    const restoreStatus = this.m2009C(node, "restore_status");
    const shareStatus = this.m2009C(node, "share_status");
    if (!isEmpty(restoreStatus) && restoreStatus.toUpperCase() !== "RESTORE_COMPLETE") {
      throw new Error("转存失败：" + restoreStatus);
    }
    if (!isEmpty(shareStatus) && shareStatus.toUpperCase() !== "OK") {
      throw new Error("转存状态异常：" + shareStatus);
    }
    const trace = jobj(jobj(node, "params"), "trace_file_ids");
    let result = "";
    if (trace !== null) {
      const text2 = this.m2018h(trace).trim();
      if (!isEmpty(text2) && !text2.startsWith("{") && !text2.startsWith("[")) result = text2;
      else if (!isEmpty(text2)) node = jobj(parseJson(text2), "") ?? node;
    }
    if (isEmpty(result)) {
      const ids = this.m2011a(node, "file_ids");
      result = ids.length > 0 ? this.m2018h(ids[0]) : "";
    }
    if (isEmpty(result)) {
      for (let attempt = 0; attempt < 15; attempt++) {
        const files = this.m2011a(
          await this.m2021k(
            "https://api-pan.xunlei.com/drive/v1/files?parent_id=" + this.m2016f(token) + "&filters=%7B%22phase%22:%7B%22eq%22:%22PHASE_TYPE_COMPLETE%22%7D%2C%22trashed%22:%7B%22eq%22:false%7D%7D&with_audit=true&limit=999&scene=NORMAL&order=NAME_ASC_V2&thumbnail_size=SIZE_MEDIUM",
            "driveFiles",
            // C0637c:606 —— 原版实参是 `isEmpty(str2) ? m2039c("get:/drive/v1/files") : str2`，
            // 而 str2 是 m2031z(c0640f, str, str2, str3) 的第 3 参 = action（captcha token），
            // 不是 str（父目录 id，即本函数的 token 形参）。
            await AbstractC0638d.m2037a(
              isEmpty(action) ? await AbstractC0638d.m2039c("get:/drive/v1/files") : action
            )
          ),
          "files"
        );
        let first = "";
        for (const item of files) {
          const id = this.m2009C(item, "id");
          if (isEmpty(first)) first = id;
          const sourceFileId = this.m2020j(item, ["source_file_id", "source_id", "original_file_id", "file_id"]);
          const sourceShareId = this.m2020j(item, ["source_share_id", "share_id"]);
          if (f.f2141b === sourceFileId || !isEmpty(sourceShareId) && !isEmpty(sourceFileId) && f.f2140a === sourceShareId && f.f2141b === sourceFileId) {
            return id;
          }
        }
        if (files.length === 1 && !isEmpty(first)) return first;
        await sleep2(300);
      }
    }
    if (isEmpty(result)) throw new Error("转存完成但未返回文件ID");
    return result;
  }
  /** m2032l L679 —— 播放缓存 */
  m2032l(key) {
    const hit = _C0637c.f2132a.get(key);
    if (hit === void 0) return "";
    if (hit.f2126b <= Date.now()) {
      _C0637c.f2132a.delete(key);
      return "";
    }
    return hit.f2125a;
  }
  /** m2033o L693 —— 失败冷却 15s */
  m2033o(key) {
    if (isEmpty(key)) return;
    _C0637c.f2133b.set(key, Date.now() + 15e3);
  }
  /** m2034u L701 —— 播放缓存（10 分钟） */
  m2034u(key, url) {
    if (!isEmpty(key) && !isEmpty(url)) {
      _C0637c.f2132a.set(key, { f2125a: url, f2126b: Date.now() + 6e5 });
    }
  }
  /** m2035v L708 —— 冷却中 */
  m2035v(key) {
    if (isEmpty(key)) return false;
    const until = _C0637c.f2133b.get(key);
    if (until === void 0) return false;
    if (until > Date.now()) return true;
    _C0637c.f2133b.delete(key);
    return false;
  }
  /** m2036w L725 —— 清缓存 */
  m2036w(f) {
    _C0637c.f2134c.delete(_C0637c.m2007A(f.f2140a, f.f2141b));
  }
};
function sleep2(ms) {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
  });
}

// src/engine/sites/_bases/pan/drivers/quark.ts
init_net();
init_util();
var API = "https://drive-pc.quark.cn/1/clouddrive";
var SHARE_API = "https://drive.quark.cn/1/clouddrive";
var SOCIAL_API = "https://drive-social-api.quark.cn/1/clouddrive";
var PC_QUERY = "pr=ucpro&fr=pc";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) quark-cloud-drive/2.5.20 Chrome/100.0.4896.160 Electron/18.3.5.4-b478491100 Safari/537.36 Channel/pckk_other_ch";
var SHARE_LINK_RE = /pan\.quark\.cn\/s\/([A-Za-z0-9]+)/;
var SHARE_STAGES = ["shareToken", "shareDetail"];
var TEMP_DIR_NAME = "Wexfnw";
var MAX_DEPTH = 10;
var MAX_PAGES = 20;
var LIST_PAGE_SIZE = 100;
var TASK_POLL_LIMIT = 20;
var TASK_POLL_INTERVAL_MS = 500;
var PLAY_TIMEOUT_MS = 3e4;
var PLAY_CACHE_TTL_MS = 10 * 60 * 1e3;
var PLAY_CACHE_LIMIT = 64;
var VIDEO_SUFFIXES = [".mp4", ".mkv", ".mov", ".ts", ".m3u8", ".avi", ".flv", ".iso"];
var SUBTITLE_SUFFIXES = [".srt", ".ass", ".ssa", ".vtt", ".sup", ".sub", ".idx"];
var RESOLUTION_ORDER = ["4k", "2k", "super", "high", "normal", "low"];
function isEmpty2(value2) {
  return value2 === null || value2 === void 0 || value2.length === 0;
}
function parseJson2(text2) {
  if (text2 === null || text2 === void 0 || text2.length === 0) return null;
  try {
    const value2 = JSON.parse(text2);
    return value2 !== null && typeof value2 === "object" && !Array.isArray(value2) ? value2 : null;
  } catch {
    return null;
  }
}
function jstr2(o, key, fallback = "") {
  if (o === null) return fallback;
  const v = o[key];
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  return fallback;
}
function jint2(o, key, fallback = 0) {
  if (o === null) return fallback;
  const v = o[key];
  if (typeof v === "number" && Number.isFinite(v)) return Math.trunc(v);
  if (typeof v === "string" && v.trim().length > 0) {
    const n = parseInt(v, 10);
    if (!Number.isNaN(n)) return n;
  }
  return fallback;
}
function jlong2(o, key, fallback = 0) {
  if (o === null) return fallback;
  const v = o[key];
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim().length > 0) {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}
function jbool(o, key, fallback = false) {
  if (o === null) return fallback;
  const v = o[key];
  if (typeof v === "boolean") return v;
  if (typeof v === "string") {
    const lower = v.toLowerCase();
    if (lower === "true") return true;
    if (lower === "false") return false;
  }
  return fallback;
}
function jobj2(o, key) {
  if (o === null) return null;
  const v = o[key];
  if (v !== null && typeof v === "object" && !Array.isArray(v)) return v;
  return null;
}
function jarr2(o, key) {
  if (o === null) return null;
  const v = o[key];
  return Array.isArray(v) ? v : null;
}
function at2(list, index) {
  if (list === null) return null;
  const v = list[index];
  if (v !== null && typeof v === "object" && !Array.isArray(v)) return v;
  return null;
}
function apiMessage(o) {
  if (o === null) return "";
  const message = jstr2(o, "message", "");
  return message.length > 0 ? message : jstr2(o, "msg", "");
}
function safeDecode(text2) {
  try {
    return decodeURIComponent(text2);
  } catch {
    return text2;
  }
}
function extractSharePassword(url) {
  const decoded = safeDecode(url);
  const query = /[?&#](?:pwd|passcode|password|receive_code)=([^&#\s]+)/i.exec(decoded);
  if (query !== null && query[1] !== void 0) {
    return safeDecode(query[1]).replace(/[^A-Za-z0-9]/g, "");
  }
  const text2 = /(?:提取码|访问码|密码)\s*[:：]?\s*([A-Za-z0-9]{4,8})/i.exec(decoded);
  return text2 !== null && text2[1] !== void 0 ? text2[1] : "";
}
function toSizePrefix(size) {
  if (size <= 0) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value2 = size;
  let unit = 0;
  while (value2 >= 1024 && unit < units.length - 1) {
    value2 /= 1024;
    unit += 1;
  }
  return "[" + value2.toFixed(1) + (units[unit] ?? "B") + "]";
}
function hasSuffix(name, suffixes) {
  const lower = name.toLowerCase();
  return suffixes.some((suffix) => lower.endsWith(suffix));
}
function sanitizeDisplayName(name) {
  return name.replace(/#/g, "-").replace(/\$/g, "-");
}
function randomHex(length) {
  let out = "";
  for (let i = 0; i < length; i += 1) out += Math.floor(Math.random() * 16).toString(16);
  return out;
}
function uuidText() {
  const hex = randomHex(32);
  return hex.slice(0, 8) + "-" + hex.slice(8, 12) + "-" + hex.slice(12, 16) + "-" + hex.slice(16, 20) + "-" + hex.slice(20);
}
function mergeCookie(base2, setCookies) {
  const jar = /* @__PURE__ */ new Map();
  if (base2.length > 0) {
    for (const part of base2.split(";")) {
      const index = part.indexOf("=");
      if (index > 0) jar.set(part.slice(0, index).trim(), part.slice(index + 1).trim());
    }
  }
  for (const raw of setCookies) {
    if (typeof raw !== "string") continue;
    const first = raw.split(";")[0] ?? "";
    const index = first.indexOf("=");
    if (index > 0) jar.set(first.slice(0, index).trim(), first.slice(index + 1).trim());
  }
  const parts = [];
  for (const [key, value2] of jar) {
    if (key.length > 0 && value2.length > 0) parts.push(key + "=" + value2);
  }
  return parts.join("; ");
}
function isShareStage(stage) {
  return SHARE_STAGES.some((name) => name === stage);
}
function toShareEntry(item, pdirFid) {
  const name = jstr2(item, "file_name", "");
  return {
    fid: jstr2(item, "fid", ""),
    shareToken: jstr2(item, "share_fid_token", ""),
    fileName: name,
    displayName: sanitizeDisplayName(name),
    category: jstr2(item, "obj_category", ""),
    formatType: jstr2(item, "format_type", ""),
    size: jlong2(item, "size", 0),
    isFile: jbool(item, "file", true),
    pdirFid
  };
}
function isMediaEntry(entry) {
  if (!entry.isFile) return false;
  return entry.category === "video" || hasSuffix(entry.fileName, VIDEO_SUFFIXES);
}
function isSubtitleEntry(entry) {
  return hasSuffix(entry.fileName, SUBTITLE_SUFFIXES);
}
function hasNextPage(detail23, list, page) {
  if (list.length < LIST_PAGE_SIZE) return false;
  const rawTotal = detail23["total"];
  const total = rawTotal === void 0 || rawTotal === null ? -1 : jint2(detail23, "total", -1);
  return total <= 0 || page * LIST_PAGE_SIZE < total;
}
function decodePlayPayload(text2) {
  const o = parseJson2(text2);
  if (o === null) return null;
  return {
    fid: jstr2(o, "fid", ""),
    shareFidToken: jstr2(o, "shareFidToken", ""),
    pwdId: jstr2(o, "pwdId", ""),
    stoken: jstr2(o, "stoken", ""),
    fileName: jstr2(o, "fileName", ""),
    pdirFid: jstr2(o, "pdirFid", "")
  };
}
function createQuarkDriver(getCookie) {
  let liveCookie = "";
  let saveDirFid = "";
  let memberType = "";
  const playCache = /* @__PURE__ */ new Map();
  function cookie() {
    if (liveCookie.length > 0) return liveCookie;
    try {
      const value2 = getCookie();
      return typeof value2 === "string" ? value2 : "";
    } catch {
      return "";
    }
  }
  function headers() {
    return {
      "User-Agent": USER_AGENT,
      Cookie: cookie(),
      "Content-Type": "application/json;charset=UTF-8",
      Referer: "https://pan.quark.cn/",
      Origin: "https://pan.quark.cn"
    };
  }
  function classifyApiError2(stage, json, raw) {
    const code = jint2(json, "code", jint2(json, "status", 0));
    const message = apiMessage(json);
    const lower = message.toLowerCase();
    if (isShareStage(stage)) {
      return panError(3, "quark", stage, "夸克分享链接失效或已取消", raw);
    }
    if (code === 32003 || message.includes("空间") || message.includes("容量") || lower.includes("quota")) {
      return panError(7, "quark", stage, "夸克网盘空间不足，请清理空间后重试", raw);
    }
    if (code === 401 || code === 403 || lower.includes("cookie") && message.includes("失效") || message.includes("登录")) {
      return panError(6, "quark", stage, "夸克 Cookie 已失效，请重新登录", raw);
    }
    if (message.includes("分享") && (message.includes("失效") || message.includes("不存在") || message.includes("取消") || message.includes("过期"))) {
      return panError(3, "quark", stage, "夸克分享链接失效或已取消", raw);
    }
    if (message.includes("提取码") || lower.includes("passcode")) {
      return panError(4, "quark", stage, "夸克分享链接需要提取码", raw);
    }
    if (code !== 0 && code !== 200 && message.length > 0) {
      return panError(15, "quark", stage, "夸克接口异常：" + message, raw);
    }
    return panError(15, "quark", stage, "夸克接口返回异常", raw);
  }
  function classifyHttpFailure(stage, status, body, errorType) {
    if (isShareStage(stage) && (status === 404 || status === 410)) {
      return panError(3, "quark", stage, "夸克分享链接失效或已取消", body);
    }
    if (body.length > 0) {
      const json = parseJson2(body);
      if (json !== null) {
        const classified = classifyApiError2(stage, json, body);
        if (classified.code === 3 || classified.code === 4 || classified.code === 7) {
          return classified;
        }
      }
    }
    if (status === 401 || status === 403) {
      return panError(6, "quark", stage, "夸克 Cookie 已失效，请重新登录", body);
    }
    const suffix = status === 0 && errorType !== void 0 && errorType.length > 0 ? " (" + errorType + ")" : "";
    return panError(15, "quark", stage, "夸克接口异常：HTTP " + status + suffix, body);
  }
  function isQuotaResponse(json) {
    const code = jint2(json, "code", 0);
    const status = jint2(json, "status", 0);
    const message = apiMessage(json);
    return code === 32003 || status === 32003 || message.includes("空间") || message.includes("容量") || message.toLowerCase().includes("quota");
  }
  function isCookieExpiredResponse(json) {
    const code = jint2(json, "code", 0);
    const status = jint2(json, "status", 0);
    const message = apiMessage(json);
    if (code === 401 || code === 403 || status === 401 || status === 403) return true;
    return message.toLowerCase().includes("cookie") && message.includes("失效");
  }
  function checkResponse(res, stage) {
    const body = typeof res.body === "string" ? res.body : "";
    if (res.status < 200 || res.status >= 300) {
      throw classifyHttpFailure(stage, res.status, body, res.errorType);
    }
    if (body.length === 0) throw panError(15, "quark", stage, "夸克接口返回为空");
    const json = parseJson2(body);
    if (json === null) throw panError(15, "quark", stage, "夸克接口返回不是 JSON", body);
    if (isQuotaResponse(json) || isCookieExpiredResponse(json)) {
      throw classifyApiError2(stage, json, body);
    }
    return body;
  }
  async function postJson4(url, body, stage) {
    const res = await request(url, {
      method: "POST",
      headers: headers(),
      body,
      followRedirect: true
    });
    return checkResponse(res, stage);
  }
  async function getText(url, stage) {
    const res = await request(url, {
      method: "GET",
      headers: headers(),
      followRedirect: true
    });
    return checkResponse(res, stage);
  }
  function requireData(text2, stage) {
    const json = parseJson2(text2);
    const data = json === null ? null : jobj2(json, "data");
    if (data === null) throw panError(15, "quark", stage, "夸克接口返回异常", text2);
    return data;
  }
  async function fetchShareToken(pwdId, passcode) {
    const text2 = await postJson4(
      SHARE_API + "/share/sharepage/token?" + PC_QUERY,
      JSON.stringify({ pwd_id: pwdId, passcode }),
      "shareToken"
    );
    const json = parseJson2(text2);
    const data = json === null ? null : jobj2(json, "data");
    const stoken = data === null ? "" : jstr2(data, "stoken", "");
    if (stoken.length > 0) return stoken;
    const message = apiMessage(json);
    const lower = message.toLowerCase();
    if (message.includes("提取码") || lower.includes("passcode")) {
      throw panError(4, "quark", "shareToken", "夸克分享链接需要提取码", text2);
    }
    if (message.includes("分享") || message.includes("失效") || message.includes("不存在") || message.includes("取消") || message.includes("过期")) {
      throw panError(3, "quark", "shareToken", "夸克分享链接失效或已取消", text2);
    }
    if (message.length > 0) {
      throw panError(15, "quark", "shareToken", "夸克接口异常：" + message, text2);
    }
    throw panError(15, "quark", "shareToken", "夸克接口返回异常", text2);
  }
  async function fetchShareDetail(page, pwdId, stoken, pdirFid) {
    const url = SHARE_API + "/share/sharepage/detail?" + PC_QUERY + "&pwd_id=" + encodeURIComponent(pwdId) + "&stoken=" + encodeURIComponent(stoken) + "&pdir_fid=" + encodeURIComponent(pdirFid) + "&force=0&_page=" + page + "&_size=" + LIST_PAGE_SIZE + "&_fetch_banner=1&_fetch_share=1&_fetch_total=1&_sort=file_type:asc,file_name:asc";
    const text2 = await getText(url, "shareDetail");
    const json = parseJson2(text2);
    if (json === null) throw panError(15, "quark", "shareDetail", "夸克接口返回不是 JSON", text2);
    const data = jobj2(json, "data");
    if (data === null || data["list"] === void 0) {
      throw classifyApiError2("shareDetail", json, text2);
    }
    return data;
  }
  async function collectMedia3(pwdId, stoken, pdirFid, depth, visited) {
    const files = [];
    const dirs = [];
    if (depth > MAX_DEPTH || visited.has(pdirFid)) return files;
    visited.add(pdirFid);
    let firstFid = "";
    for (let page = 1; page <= MAX_PAGES; page += 1) {
      const detail23 = await fetchShareDetail(page, pwdId, stoken, pdirFid);
      if (depth === 0 && page === 1) {
        const share2 = jobj2(detail23, "share");
        firstFid = share2 === null ? "" : jstr2(share2, "first_fid", "");
      }
      const list = jarr2(detail23, "list");
      if (list === null || list.length === 0) break;
      for (let i = 0; i < list.length; i += 1) {
        const item = at2(list, i);
        if (item === null) continue;
        const entry = toShareEntry(item, pdirFid);
        if (isSubtitleEntry(entry)) continue;
        if (!entry.isFile) {
          if (entry.fid.length > 0) dirs.push(entry);
        } else if (isMediaEntry(entry)) {
          files.push(entry);
        }
      }
      if (!hasNextPage(detail23, list, page)) break;
    }
    if (files.length > 0 || depth >= MAX_DEPTH) return files;
    if (dirs.length === 0 && depth === 0 && firstFid.length > 0 && firstFid !== "0") {
      return collectMedia3(pwdId, stoken, firstFid, depth + 1, visited);
    }
    for (const dir of dirs) {
      const found = await collectMedia3(pwdId, stoken, dir.fid, depth + 1, visited);
      if (found.length > 0) return found;
    }
    return files;
  }
  async function requestShare(req) {
    if (isEmpty2(req.c)) {
      throw panError(2, "quark", "parse", "不是有效的夸克分享链接");
    }
    const stoken = await fetchShareToken(req.c, req.d);
    const entries = await collectMedia3(req.c, stoken, "0", 0, /* @__PURE__ */ new Set());
    if (entries.length === 0) {
      throw panError(14, "quark", "resolveShare", "夸克分享中没有可播放的媒体文件", "");
    }
    const files = entries.map((entry) => {
      const payload = {
        fid: entry.fid,
        shareFidToken: entry.shareToken,
        pwdId: req.c,
        stoken,
        fileName: entry.fileName,
        pdirFid: entry.pdirFid
      };
      return {
        a: entry.fid,
        b: toSizePrefix(entry.size) + entry.displayName,
        c: entry.size,
        d: JSON.stringify(payload)
      };
    });
    return { provider: isEmpty2(req.a) ? "quark" : req.a, files };
  }
  async function listOwnDir(dirFid, page) {
    const url = API + "/file/sort?" + PC_QUERY + "&uc_param_str=&pdir_fid=" + encodeURIComponent(dirFid) + "&_page=" + page + "&_size=" + LIST_PAGE_SIZE + "&_fetch_total=1&_fetch_sub_dirs=0&_sort=file_type:asc,updated_at:desc";
    const text2 = await getText(url, "saveDir");
    return requireData(text2, "saveDir");
  }
  async function findTempDir() {
    for (let page = 1; page <= MAX_PAGES; page += 1) {
      const data = await listOwnDir("0", page);
      const list = jarr2(data, "list");
      if (list === null || list.length === 0) break;
      for (let i = 0; i < list.length; i += 1) {
        const item = at2(list, i);
        if (item !== null && jstr2(item, "file_name", "") === TEMP_DIR_NAME) {
          return jstr2(item, "fid", "");
        }
      }
      if (!hasNextPage(data, list, page)) break;
    }
    return "";
  }
  async function ensureSaveDir2() {
    if (saveDirFid.length > 0) return saveDirFid;
    let fid = await findTempDir();
    if (fid.length === 0) {
      const text2 = await postJson4(
        API + "/file?" + PC_QUERY + "&uc_param_str=",
        JSON.stringify({
          pdir_fid: "0",
          file_name: TEMP_DIR_NAME,
          dir_path: "",
          dir_init_lock: false
        }),
        "saveDir"
      );
      fid = jstr2(requireData(text2, "api"), "fid", "");
      if (fid.length === 0) {
        throw panError(8, "quark", "saveDir", "夸克临时目录创建失败", text2);
      }
    }
    saveDirFid = fid;
    return fid;
  }
  async function findExistingFid(dirFid, fileName) {
    if (dirFid.length === 0 || fileName.length === 0) return "";
    try {
      for (let page = 1; page <= 5; page += 1) {
        const data = await listOwnDir(dirFid, page);
        const list = jarr2(data, "list");
        if (list === null || list.length === 0) return "";
        for (let i = 0; i < list.length; i += 1) {
          const item = at2(list, i);
          if (item !== null && jstr2(item, "file_name", "") === fileName) {
            return jstr2(item, "fid", "");
          }
        }
        if (!hasNextPage(data, list, page)) return "";
      }
    } catch {
    }
    return "";
  }
  async function deleteOwnFile(fid) {
    if (fid.length === 0) return false;
    try {
      await postJson4(
        API + "/file/delete?" + PC_QUERY,
        JSON.stringify({ action_type: 2, filelist: [fid], exclude_fids: [] }),
        "fileDelete"
      );
      return true;
    } catch {
      return false;
    }
  }
  async function purgeSaveDir(dirFid) {
    if (dirFid.length === 0) return 0;
    let removed = 0;
    try {
      for (let round = 0; round < MAX_PAGES; round += 1) {
        const data = await listOwnDir(dirFid, 1);
        const list = jarr2(data, "list");
        if (list === null || list.length === 0) break;
        for (let i = 0; i < list.length; i += 1) {
          const item = at2(list, i);
          const fid = item === null ? "" : jstr2(item, "fid", "");
          if (await deleteOwnFile(fid)) removed += 1;
        }
      }
    } catch {
    }
    return removed;
  }
  async function getMemberType() {
    if (memberType.length > 0) return memberType;
    try {
      const text2 = await getText(
        API + "/member?" + PC_QUERY + "&sys=win32&fetch_subscribe=true&fetch_identity=true&_ch=home&ve=3.8.1",
        "member"
      );
      const type = jstr2(requireData(text2, "api"), "member_type", "");
      if (type.length > 0) memberType = type;
    } catch {
    }
    return memberType;
  }
  async function fetchDownloadToken(fid) {
    try {
      const now = Date.now();
      const text2 = await postJson4(
        SOCIAL_API + "/chat/conv/file/acquire_dl_token?pr=ucpro&fr=pc&sys=darwin&ve=3.19",
        JSON.stringify({
          conversation_id: "300000" + now,
          conversation_type: 3,
          msg_id: now + "000"
        }),
        "socialDownload"
      );
      const token = jstr2(requireData(text2, "api"), "token", "");
      if (token.length > 0) return token;
    } catch {
    }
    try {
      const listText = await postJson4(
        SOCIAL_API + "/chat/conv/list?pr=ucpro&fr=pc&sys=win32&ve=3.19.0",
        JSON.stringify({
          order_field: "msg_pos",
          order: "desc",
          size: 100,
          fetch_own_conversation: 1,
          fetch_user_count: 1
        }),
        "socialDownload"
      );
      const conversations = jarr2(requireData(listText, "api"), "conversations");
      const first = conversations === null ? null : at2(conversations, 0);
      const conversationId = first === null ? "" : jstr2(first, "conversation_id", "");
      if (conversationId.length === 0) return "";
      await postJson4(
        SOCIAL_API + "/chat/conv/msg/batch_send?pr=ucpro&fr=pc&sys=win32&ve=3.19.0",
        JSON.stringify({
          conversations: [
            {
              merge_file: 0,
              conversation_id: conversationId,
              conversation_type: 3,
              file_list: [
                {
                  fid,
                  content: "CatVod.mp4",
                  client_extra: {
                    group_id: uuidText(),
                    device_model: "CatVod",
                    local_msg_id: uuidText()
                  }
                }
              ]
            }
          ],
          return_msg_as_list: 1
        }),
        "socialDownload"
      );
      const infoText = await getText(
        SOCIAL_API + "/chat/conv/info?pr=ucpro&fr=pc&fetch_role_cnt=25&fetch_user_cnt=1&ve=3.19.0&conversation_id=" + encodeURIComponent(conversationId),
        "socialDownload"
      );
      const info = requireData(infoText, "api");
      const newMsg = jobj2(jobj2(info, "conversation"), "new_msg");
      const storeMsgId = newMsg === null ? "" : jstr2(newMsg, "store_msg_id", "");
      if (storeMsgId.length === 0) return "";
      const tokenText = await postJson4(
        SOCIAL_API + "/chat/conv/file/acquire_dl_token?pr=ucpro&fr=pc&sys=win32&ve=3.19.0",
        JSON.stringify({
          conversation_id: conversationId,
          conversation_type: 3,
          msg_id: storeMsgId
        }),
        "socialDownload"
      );
      return jstr2(requireData(tokenText, "api"), "token", "");
    } catch {
      return "";
    }
  }
  async function fetchDownloadUrl2(fid) {
    let token = "";
    try {
      const member = await getMemberType();
      if (member !== "SUPER_VIP") token = await fetchDownloadToken(fid);
    } catch {
      token = "";
    }
    if (token.length > 0) {
      try {
        const text3 = await postJson4(
          API + "/file/download?" + PC_QUERY + "&sys=win32&ve=3.19.0",
          JSON.stringify({ fids: [fid], speedup_session: "", token }),
          "socialDownload"
        );
        const json2 = parseJson2(text3);
        const data2 = json2 === null ? null : jarr2(json2, "data");
        const url2 = data2 === null ? "" : jstr2(at2(data2, 0), "download_url", "");
        if (url2.length > 0) return url2;
      } catch (err) {
        if (err instanceof PanError2 && (err.code === 5 || err.code === 6 || err.code === 7)) {
          throw err;
        }
      }
    }
    const text2 = await postJson4(
      API + "/file/download?" + PC_QUERY,
      JSON.stringify({ fids: [fid] }),
      "download"
    );
    const json = parseJson2(text2);
    const data = json === null ? null : jarr2(json, "data");
    if (data === null) throw panError(15, "quark", "api", "夸克接口返回异常", text2);
    if (data.length === 0) throw panError(12, "quark", "download", "夸克下载地址为空", text2);
    const url = jstr2(at2(data, 0), "download_url", "");
    if (url.length === 0) throw panError(12, "quark", "download", "夸克下载地址为空", text2);
    return url;
  }
  async function fetchPlayUrl2(fid) {
    const text2 = await postJson4(
      API + "/file/v2/play?" + PC_QUERY,
      JSON.stringify({
        fid,
        resolutions: "normal,low,high,super,2k,4k",
        supports: "fmp4,m3u8"
      }),
      "play"
    );
    if (text2.includes("not video")) return "";
    const data = requireData(text2, "api");
    const list = jarr2(data, "video_list");
    if (list === null) return "";
    for (const want of RESOLUTION_ORDER) {
      for (let i = 0; i < list.length; i += 1) {
        const item = at2(list, i);
        if (item === null) continue;
        const resolution = jstr2(item, "resolution", "");
        const url = jstr2(jobj2(item, "video_info"), "url", "");
        if (want === resolution.toLowerCase() && url.length > 0) return url;
      }
    }
    for (let i = 0; i < list.length; i += 1) {
      const url = jstr2(jobj2(at2(list, i), "video_info"), "url", "");
      if (url.length > 0) return url;
    }
    return "";
  }
  async function resolveStoredFile(fid) {
    let directUrl = "";
    try {
      directUrl = await fetchDownloadUrl2(fid);
    } catch (err) {
      if (err instanceof PanError2 && (err.code === 5 || err.code === 6 || err.code === 7)) {
        throw err;
      }
    }
    let stream = "";
    try {
      stream = await fetchPlayUrl2(fid);
    } catch (err) {
      if (err instanceof PanError2 && (err.code === 5 || err.code === 6 || err.code === 7)) {
        throw err;
      }
    }
    if (stream.length === 0) stream = directUrl;
    return { stream, directUrl };
  }
  async function saveShareFile2(payload, toDirFid) {
    return postJson4(
      API + "/share/sharepage/save?" + PC_QUERY,
      JSON.stringify({
        fid_list: [payload.fid],
        fid_token_list: [payload.shareFidToken],
        pdir_fid: payload.pdirFid.length > 0 ? payload.pdirFid : "0",
        to_pdir_fid: toDirFid,
        pwd_id: payload.pwdId,
        stoken: payload.stoken
      }),
      "save"
    );
  }
  async function waitSaveTask(taskId) {
    for (let i = 0; i < TASK_POLL_LIMIT; i += 1) {
      const text2 = await getText(
        API + "/task?pr=ucpro&retry_index=" + i + "&task_id=" + encodeURIComponent(taskId) + "&fr=pc",
        "task"
      );
      const data = requireData(text2, "api");
      const saveAs = jobj2(data, "save_as");
      const fids = saveAs === null ? null : jarr2(saveAs, "save_as_top_fids");
      if (fids !== null && fids.length > 0) {
        const first = fids[0];
        if (first !== null && first !== void 0 && String(first).length > 0) {
          return String(first);
        }
      }
      if (i + 1 < TASK_POLL_LIMIT) await sleep(TASK_POLL_INTERVAL_MS);
    }
    throw panError(10, "quark", "task", "夸克转存任务超时，未获得文件 ID");
  }
  async function flushCookie() {
    try {
      const res = await request(
        API + "/auth/pc/flush?" + PC_QUERY + "&sys=win32&ve=3.1.8",
        { method: "GET", headers: headers(), followRedirect: true }
      );
      if (res.setCookies.length === 0) return;
      const merged = mergeCookie(cookie(), res.setCookies);
      if (merged.length === 0) return;
      liveCookie = merged;
      persistPanCreds("quark", { cookie: merged });
    } catch {
    }
  }
  async function resolveFresh(payload) {
    const saveDir = await ensureSaveDir2();
    let stream = "";
    let directUrl = "";
    const existingFid = await findExistingFid(saveDir, payload.fileName);
    if (existingFid.length > 0) {
      const stored = await resolveStoredFile(existingFid);
      stream = stored.stream;
      directUrl = stored.directUrl;
    }
    if (stream.length === 0) {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const saved = await saveShareFile2(payload, saveDir);
          const taskId = jstr2(requireData(saved, "api"), "task_id", "");
          if (taskId.length === 0) {
            throw panError(9, "quark", "save", "夸克转存失败：没有返回 task_id", saved);
          }
          const newFid = await waitSaveTask(taskId);
          const stored = await resolveStoredFile(newFid);
          stream = stored.stream;
          directUrl = stored.directUrl;
          break;
        } catch (err) {
          const quota = err instanceof Error && (err.message.includes("空间不足") || err.message.toLowerCase().includes("capacity"));
          if (attempt === 0 && quota) {
            await purgeSaveDir(saveDir);
            continue;
          }
          throw err;
        }
      }
    }
    if (stream.length === 0) {
      throw panError(11, "quark", "resolvePlay", "夸克播放地址为空", "");
    }
    const playHeaders2 = {
      "User-Agent": USER_AGENT,
      Cookie: cookie(),
      Referer: "https://pan.quark.cn/"
    };
    return {
      play: { url: stream, type: "", headers: playHeaders2 },
      directUrl,
      expiresAt: Date.now() + PLAY_CACHE_TTL_MS
    };
  }
  async function registerProxyStream2(url, streamHeaders) {
    if (url.length === 0) return null;
    const host2 = globalThis.irisHost;
    if (typeof host2?.registerProxyStream !== "function") return null;
    try {
      const local = await host2.registerProxyStream({ url, headers: streamHeaders });
      return typeof local === "string" && local.length > 0 ? local : null;
    } catch {
      return null;
    }
  }
  async function resolvePlay2(token) {
    const payload = decodePlayPayload(token.b);
    if (payload === null || payload.fid.length === 0) {
      throw panError(11, "quark", "resolvePlay", "夸克播放参数无效", "");
    }
    if (cookie().length === 0) {
      throw panError(
        5,
        "quark",
        "auth",
        "还没有配置夸克 Cookie，请先去配置中心登录夸克",
        ""
      );
    }
    await flushCookie();
    const cacheKey = payload.pwdId + ":" + payload.fid;
    let entry = playCache.get(cacheKey);
    if (entry !== void 0 && entry.expiresAt <= Date.now()) {
      playCache.delete(cacheKey);
      entry = void 0;
    }
    if (entry === void 0) {
      entry = await resolveFresh(payload);
      if (playCache.size >= PLAY_CACHE_LIMIT) {
        const oldest = playCache.keys().next().value;
        if (oldest !== void 0) playCache.delete(oldest);
      }
      playCache.set(cacheKey, entry);
    }
    let url = entry.play.url;
    let headers2 = entry.play.headers;
    if (token.c === "original") {
      const origin = entry.directUrl.length > 0 ? entry.directUrl : entry.play.url;
      const local = await registerProxyStream2(origin, entry.play.headers);
      if (local !== null) {
        url = local;
        headers2 = {};
      } else {
        url = origin;
      }
    }
    if (isEmpty2(url)) throw panError(11, "quark", "resolvePlay", "夸克播放地址为空", "");
    const type = payload.fileName.toLowerCase().endsWith(".iso") ? "video/x-iso" : "";
    return { url, type, headers: headers2 };
  }
  async function parseToken6(token) {
    let timer;
    try {
      return await Promise.race([
        resolvePlay2(token),
        new Promise((_resolve, reject) => {
          timer = setTimeout(
            () => reject(panError(10, "quark", "task", "夸克播放超时（转存或取址未完成）", "")),
            PLAY_TIMEOUT_MS
          );
        })
      ]);
    } finally {
      if (timer !== void 0) clearTimeout(timer);
    }
  }
  function match(url) {
    return typeof url === "string" && SHARE_LINK_RE.test(url);
  }
  function share(url) {
    const found = SHARE_LINK_RE.exec(url);
    if (found === null || found[1] === void 0 || found[1].length === 0) {
      throw panError(2, "quark", "parse", "不是有效的夸克分享链接");
    }
    return makeShare("quark", url, found[1], extractSharePassword(url));
  }
  function credential() {
    return null;
  }
  const meta = { key: "quark", name: "夸克" };
  return {
    id: () => "quark",
    match,
    share,
    request: requestShare,
    parse: parseToken6,
    credential,
    meta: () => meta
  };
}

// src/engine/sites/_bases/pan/drivers/uc.ts
init_net();
var PROVIDER = "uc";
var API2 = "https://pc-api.uc.cn/1/clouddrive";
var UA_PC = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) uc-cloud-drive/1.8.5 Chrome/100.0.4896.160 Electron/18.3.5.16-b62cf9c50d Safari/537.36 Channel/ucpan_other_ch";
var UA_DOWNLOAD = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) uc-cloud-drive/2.5.20 Chrome/100.0.4896.160 Electron/18.3.5.4-b478491100 Safari/537.36 Channel/pckk_other_ch";
var SHARE_RE = /(?:[a-z0-9-]+\.)*uc\.cn\/s\/([A-Za-z0-9_-]+)/i;
var MEDIA_EXTS = [
  "mp4",
  "mkv",
  "mov",
  "ts",
  "m3u8",
  "avi",
  "flv",
  "iso",
  "mp3",
  "flac",
  "aac",
  "m4a"
];
var SUB_EXTS = ["srt", "ass", "ssa", "vtt", "sup", "sub", "idx"];
var PAGE_SIZE = 100;
var MAX_PAGES2 = 20;
var MAX_DEPTH2 = 3;
var SAVE_DIR_NAME = "Wexfnw";
var TASK_POLL_LIMIT2 = 20;
var TASK_POLL_INTERVAL_MS2 = 500;
function isRecord(value2) {
  return typeof value2 === "object" && value2 !== null && !Array.isArray(value2);
}
function textOf(value2) {
  if (typeof value2 === "string") return value2;
  if (typeof value2 === "number" || typeof value2 === "boolean") return String(value2);
  return "";
}
function numberOf(value2) {
  if (typeof value2 === "number" && Number.isFinite(value2)) return value2;
  if (typeof value2 === "string" && value2.trim() !== "") {
    const n = Number(value2);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}
function messageOf3(error) {
  return error instanceof Error ? error.message : String(error);
}
function sleep3(ms) {
  return new Promise((resolve) => {
    const timer = globalThis.setTimeout;
    if (typeof timer === "function") timer(resolve, ms);
    else resolve();
  });
}
function extOf(name) {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : "";
}
function sizePrefix(size) {
  if (size <= 0) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value2 = size;
  let index = 0;
  while (value2 >= 1024 && index < units.length - 1) {
    value2 /= 1024;
    index += 1;
  }
  return "[" + value2.toFixed(1) + (units[index] ?? "B") + "]";
}
function apiHeaders(cookie) {
  const headers = {
    "User-Agent": UA_PC,
    "Content-Type": "application/json;charset=UTF-8",
    Referer: "https://drive.uc.cn/",
    Origin: "https://drive.uc.cn"
  };
  if (cookie.length > 0) headers.Cookie = cookie;
  return headers;
}
async function ucFetch(url, options, stage) {
  try {
    return await request(url, {
      method: options.method,
      headers: options.headers,
      body: options.body,
      timeoutMs: options.timeoutMs ?? 15e3,
      followRedirect: true,
      retries: 0
    });
  } catch (error) {
    throw panError(15, PROVIDER, stage, "UC接口请求失败：" + messageOf3(error));
  }
}
function mapApiError(obj, stage, detail23) {
  const code = numberOf(obj.code) ?? numberOf(obj.status) ?? 0;
  const message = textOf(obj.message) || textOf(obj.msg);
  const lower = message.toLowerCase();
  if (/提取码|passcode/i.test(message)) {
    return panError(4, PROVIDER, stage, "UC分享链接需要提取码", detail23);
  }
  if (message.includes("空间") || message.includes("容量") || lower.includes("quota")) {
    return panError(7, PROVIDER, stage, "UC网盘空间不足，请清理空间后重试", detail23);
  }
  if (message.includes("分享") && /失效|不存在|取消|过期/.test(message)) {
    return panError(3, PROVIDER, stage, "UC分享链接失效或已取消", detail23);
  }
  if (code === 401 || code === 403 || lower.includes("cookie") || message.includes("登录") || message.includes("失效")) {
    return panError(6, PROVIDER, stage, "UC Cookie 已失效，请重新登录", detail23);
  }
  if (message.length > 0) {
    return panError(15, PROVIDER, stage, "UC接口异常：" + message, detail23);
  }
  return panError(15, PROVIDER, stage, "UC接口返回异常", detail23);
}
function apiObject(res, stage, shareStage) {
  if (res.status === 0) {
    throw panError(15, PROVIDER, stage, "UC接口请求失败（无响应）");
  }
  const body = res.body ?? "";
  if (res.status === 404 || res.status === 410) {
    if (shareStage) {
      throw panError(3, PROVIDER, stage, "UC分享链接失效或已取消", body);
    }
    if (body.length === 0) {
      throw panError(15, PROVIDER, stage, "UC接口异常：HTTP " + res.status, body);
    }
  }
  if (res.status === 401 || res.status === 403) {
    throw panError(6, PROVIDER, stage, "UC Cookie 已失效，请重新登录", body);
  }
  if (body.length === 0) {
    throw panError(15, PROVIDER, stage, "UC接口返回为空", body);
  }
  let parsed;
  try {
    parsed = JSON.parse(body);
  } catch {
    throw panError(15, PROVIDER, stage, "UC接口返回不是 JSON", body);
  }
  if (!isRecord(parsed)) {
    throw panError(15, PROVIDER, stage, "UC接口返回不是 JSON", body);
  }
  const code = numberOf(parsed.code) ?? numberOf(parsed.status) ?? (res.status >= 200 && res.status < 300 ? 0 : res.status);
  const message = textOf(parsed.message) || textOf(parsed.msg);
  const success = res.status >= 200 && res.status < 300 && (code === 0 || code === 200);
  if (success) return parsed;
  if (shareStage) {
    if (/提取码|passcode/i.test(message)) {
      throw panError(4, PROVIDER, stage, "UC分享链接需要提取码", body);
    }
    throw panError(3, PROVIDER, stage, "UC分享链接失效或已取消", body);
  }
  throw mapApiError(parsed, stage, body);
}
async function postJson(url, payload, cookie, stage, timeoutMs) {
  return ucFetch(
    url,
    {
      method: "POST",
      headers: apiHeaders(cookie),
      body: JSON.stringify(payload),
      timeoutMs
    },
    stage
  );
}
async function getJson(url, cookie, stage) {
  return ucFetch(url, { method: "GET", headers: apiHeaders(cookie) }, stage);
}
function dataObject(obj) {
  return isRecord(obj.data) ? obj.data : null;
}
function decodeUrl(url) {
  try {
    return decodeURIComponent(url);
  } catch {
    return url;
  }
}
function shareIdOf(url) {
  if (typeof url !== "string" || url.length === 0) return null;
  const match = SHARE_RE.exec(decodeUrl(url));
  const id = match?.[1] ?? "";
  return id.length > 0 ? id : null;
}
function passcodeOf(url) {
  const text2 = decodeUrl(url);
  const fromQuery = /[?&#](?:pwd|passcode|password|code)=([A-Za-z0-9]{1,8})/i.exec(text2);
  if (fromQuery?.[1]) return fromQuery[1];
  const fromText = /(?:提取码|访问码|密码)\s*[:：=]?\s*([A-Za-z0-9]{4,8})/i.exec(text2);
  return fromText?.[1] ?? "";
}
function parsePayload(text2) {
  if (!text2) return null;
  try {
    const value2 = JSON.parse(text2);
    if (!isRecord(value2)) return null;
    return {
      fid: textOf(value2.fid),
      fidToken: textOf(value2.fidToken),
      pwdId: textOf(value2.pwdId),
      stoken: textOf(value2.stoken),
      fileName: textOf(value2.fileName)
    };
  } catch {
    return null;
  }
}
function encodePayload(payload) {
  return JSON.stringify({
    fid: payload.fid,
    fidToken: payload.fidToken,
    pwdId: payload.pwdId,
    stoken: payload.stoken,
    fileName: payload.fileName
  });
}
async function fetchStoken(cookie, pwdId, passcode) {
  const res = await postJson(
    API2 + "/share/sharepage/token?pr=UCBrowser&fr=pc",
    { pwd_id: pwdId, passcode },
    cookie,
    "shareToken"
  );
  const obj = apiObject(res, "shareToken", true);
  const data = dataObject(obj);
  const stoken = data ? textOf(data.stoken) : "";
  if (stoken.length === 0) {
    throw panError(3, PROVIDER, "shareToken", "UC分享链接失效或已取消", res.body);
  }
  return stoken;
}
async function fetchDetailPage(cookie, pwdId, stoken, pdirFid, page) {
  const url = API2 + "/share/sharepage/detail?pr=UCBrowser&fr=pc&pwd_id=" + encodeURIComponent(pwdId) + "&stoken=" + encodeURIComponent(stoken) + "&pdir_fid=" + encodeURIComponent(pdirFid) + "&force=0&_page=" + page + "&_size=" + PAGE_SIZE + "&_fetch_banner=1&_fetch_share=1&_fetch_total=1&_sort=file_type:asc,file_name:asc";
  const res = await getJson(url, cookie, "shareDetail");
  const obj = apiObject(res, "shareDetail", true);
  const data = dataObject(obj);
  if (data === null || !Array.isArray(data.list)) {
    throw panError(15, PROVIDER, "shareDetail", "UC分享详情解析失败", res.body);
  }
  return data;
}
async function listFolder(cookie, pwdId, stoken, pdirFid) {
  const items2 = [];
  for (let page = 1; page <= MAX_PAGES2; page += 1) {
    const data = await fetchDetailPage(cookie, pwdId, stoken, pdirFid, page);
    const list = Array.isArray(data.list) ? data.list : [];
    for (const raw of list) {
      if (isRecord(raw)) items2.push(raw);
    }
    if (list.length < PAGE_SIZE) break;
    const total = numberOf(data.total) ?? 0;
    if (total > 0 && page * PAGE_SIZE >= total) break;
  }
  return items2;
}
function toEntry(raw, parentPath) {
  const name = textOf(raw.file_name).replace(/#/g, "-").replace(/\$/g, "-");
  const isDir = raw.dir === true || raw.file === false;
  return {
    fid: textOf(raw.fid),
    fidToken: textOf(raw.share_fid_token),
    name,
    size: numberOf(raw.size) ?? 0,
    category: textOf(raw.obj_category),
    formatType: textOf(raw.format_type),
    isDir,
    parentPath
  };
}
function isMediaEntry2(entry) {
  if (SUB_EXTS.includes(extOf(entry.name))) return false;
  if (entry.category === "video" || entry.category === "audio") return true;
  if (entry.formatType === "application/octet-stream") return true;
  return MEDIA_EXTS.includes(extOf(entry.name));
}
async function collectMedia(cookie, pwdId, stoken) {
  const out = [];
  const visited = /* @__PURE__ */ new Set();
  async function walk(dirFid, parentPath, depth) {
    if (depth > MAX_DEPTH2) return;
    const key = dirFid.length > 0 ? dirFid : "0";
    if (visited.has(key)) return;
    visited.add(key);
    const items2 = await listFolder(cookie, pwdId, stoken, key);
    for (const raw of items2) {
      const entry = toEntry(raw, parentPath);
      if (entry.fid.length === 0) continue;
      if (entry.isDir) {
        const nextPath = parentPath.length > 0 ? parentPath + "/" + entry.name : entry.name;
        await walk(entry.fid, nextPath, depth + 1);
        continue;
      }
      if (isMediaEntry2(entry)) out.push(entry);
    }
  }
  await walk("0", "", 0);
  return out;
}
function mergeCookies(oldCookie, setCookies) {
  const jar = /* @__PURE__ */ new Map();
  for (const part of oldCookie.split(";")) {
    const index = part.indexOf("=");
    if (index > 0) {
      const key = part.slice(0, index).trim();
      const value2 = part.slice(index + 1).trim();
      if (key.length > 0 && value2.length > 0) jar.set(key, value2);
    }
  }
  for (const raw of setCookies) {
    const first = raw.split(";")[0] ?? "";
    const index = first.indexOf("=");
    if (index > 0) {
      const key = first.slice(0, index).trim();
      const value2 = first.slice(index + 1).trim();
      if (key.length > 0 && value2.length > 0) jar.set(key, value2);
    }
  }
  return Array.from(jar, ([key, value2]) => key + "=" + value2).join("; ");
}
async function refreshCookie(cookie, onRefreshed) {
  try {
    const res = await getJson(
      API2 + "/auth/pc/flush?pr=UCBrowser&fr=pc&uc_param_str=",
      cookie,
      "auth"
    );
    const merged = mergeCookies(cookie, res.setCookies ?? []);
    if (merged.length > 0 && merged !== cookie) {
      persistPanCreds("uc", { cookie: merged });
      onRefreshed?.(merged);
    }
    return merged;
  } catch {
    return cookie;
  }
}
async function ensureSaveDir(cookie) {
  for (let page = 1; page <= MAX_PAGES2; page += 1) {
    const res2 = await getJson(
      API2 + "/file/sort?pr=UCBrowser&fr=pc&pdir_fid=0&_page=" + page + "&_size=" + PAGE_SIZE + "&_fetch_total=1&_fetch_sub_dirs=0&_sort=file_type:asc,file_name:asc",
      cookie,
      "saveDir"
    );
    const obj2 = apiObject(res2, "saveDir", false);
    const data2 = dataObject(obj2);
    const list = data2 && Array.isArray(data2.list) ? data2.list : [];
    for (const raw of list) {
      if (isRecord(raw) && textOf(raw.file_name) === SAVE_DIR_NAME) {
        const fid2 = textOf(raw.fid);
        if (fid2.length > 0) return fid2;
      }
    }
    if (list.length < PAGE_SIZE) break;
    const total = data2 ? numberOf(data2.total) ?? 0 : 0;
    if (total > 0 && page * PAGE_SIZE >= total) break;
  }
  const res = await postJson(
    API2 + "/file?pr=UCBrowser&fr=pc",
    { pdir_fid: "0", file_name: SAVE_DIR_NAME, dir_path: "", dir_init_lock: false },
    cookie,
    "saveDir"
  );
  const obj = apiObject(res, "saveDir", false);
  const data = dataObject(obj);
  const fid = data ? textOf(data.fid) : "";
  if (fid.length === 0) {
    throw panError(8, PROVIDER, "saveDir", "UC临时目录创建失败", res.body);
  }
  return fid;
}
async function waitForTask(cookie, taskId) {
  for (let attempt = 0; attempt < TASK_POLL_LIMIT2; attempt += 1) {
    const res = await getJson(
      API2 + "/task?pr=UCBrowser&fr=pc&retry_index=" + attempt + "&task_id=" + encodeURIComponent(taskId),
      cookie,
      "task"
    );
    const obj = apiObject(res, "task", false);
    const data = dataObject(obj);
    const saveAs = data && isRecord(data.save_as) ? data.save_as : null;
    const fids = saveAs && Array.isArray(saveAs.save_as_top_fids) ? saveAs.save_as_top_fids : null;
    const fid = fids && fids.length > 0 ? textOf(fids[0]) : "";
    if (fid.length > 0) return fid;
    await sleep3(TASK_POLL_INTERVAL_MS2);
  }
  throw panError(10, PROVIDER, "task", "UC转存任务超时，未获得文件 ID");
}
async function saveShareFile(cookie, payload, targetDirFid) {
  const res = await postJson(
    API2 + "/share/sharepage/save?pr=UCBrowser&fr=pc",
    {
      fid_list: [payload.fid],
      fid_token_list: [payload.fidToken],
      pdir_fid: "0",
      to_pdir_fid: targetDirFid,
      pwd_id: payload.pwdId,
      stoken: payload.stoken
    },
    cookie,
    "save"
  );
  const obj = apiObject(res, "save", false);
  const data = dataObject(obj);
  const taskId = data ? textOf(data.task_id) : "";
  if (taskId.length === 0) {
    throw panError(9, PROVIDER, "save", "UC转存失败：没有返回 task_id", res.body);
  }
  return waitForTask(cookie, taskId);
}
async function deleteTempFile(cookie, fid) {
  if (fid.length === 0) return;
  try {
    await postJson(
      API2 + "/file/delete?pr=UCBrowser&fr=pc",
      { action_type: 2, filelist: [fid], exclude_fids: [] },
      cookie,
      "cleanup"
    );
  } catch {
  }
}
function memberTypeOf(cookie) {
  return (async () => {
    try {
      const res = await getJson(
        API2 + "/member?pr=UCBrowser&fr=pc&sys=win32&fetch_subscribe=true&_ch=home&ve=1.8.8",
        cookie,
        "member"
      );
      const obj = apiObject(res, "member", false);
      const data = dataObject(obj);
      return data ? textOf(data.member_type) : "";
    } catch {
      return "";
    }
  })();
}
async function fetchPanToken(cookie) {
  try {
    const res = await postJson(
      API2 + "/share/sharepage/token?pr=UCBrowser&fr=pc",
      { pwd_id: "1be63a79734b4", passcode: "" },
      cookie,
      "shareToken"
    );
    for (const raw of res.setCookies ?? []) {
      const first2 = raw.split(";")[0] ?? "";
      const index2 = first2.indexOf("=");
      if (index2 > 0 && first2.slice(0, index2).trim().toLowerCase() === "x-pan-token") {
        return first2.slice(index2 + 1).trim();
      }
    }
    const header = res.headers?.["set-cookie"] ?? res.headers?.["Set-Cookie"] ?? "";
    if (header.length > 0) {
      const first2 = header.split(";")[0] ?? "";
      const index2 = first2.indexOf("=");
      if (index2 > 0 && first2.slice(0, index2).trim().toLowerCase() === "x-pan-token") {
        return first2.slice(index2 + 1).trim();
      }
    }
    const firstSet = res.setCookies?.[0] ?? "";
    const first = firstSet.split(";")[0] ?? "";
    const index = first.indexOf("=");
    return index > 0 ? first.slice(index + 1).trim() : "";
  } catch {
    return "";
  }
}
async function fetchDownloadUrl(fid, cookie, ut) {
  const res = await postJson(
    API2 + "/file/download?pr=UCBrowser&fr=pc&sys=win32&ve=1.8.5&ut=" + encodeURIComponent(ut),
    { fids: [fid] },
    cookie,
    "download"
  );
  const obj = apiObject(res, "download", false);
  const data = obj.data;
  const first = Array.isArray(data) ? data[0] : isRecord(data) ? data : null;
  const url = first && isRecord(first) ? textOf(first.download_url).trim() : "";
  if (url.length === 0) {
    throw panError(12, PROVIDER, "download", "UC下载地址为空", res.body);
  }
  return url;
}
async function fetchPlayUrl(fid, cookie, ut) {
  const res = await postJson(
    API2 + "/file/v2/play?pr=UCBrowser&fr=pc&sys=win32&ve=1.8.5&ut=" + encodeURIComponent(ut),
    { fid, resolutions: "low,normal,high,super,2k,4k", supports: "fmp4,m3u8" },
    cookie,
    "play"
  );
  if ((res.body ?? "").includes("not video")) return "";
  const obj = apiObject(res, "play", false);
  const data = dataObject(obj);
  const list = data && Array.isArray(data.video_list) ? data.video_list : [];
  for (const entry of list) {
    if (!isRecord(entry)) continue;
    const info = isRecord(entry.video_info) ? entry.video_info : null;
    const url = info ? textOf(info.url) : "";
    if (url.length > 0) return url;
  }
  return "";
}
async function registerStream(url, headers) {
  const host2 = globalThis.irisHost;
  if (typeof host2?.registerProxyStream !== "function") return null;
  try {
    const local = await host2.registerProxyStream({ url, headers });
    return typeof local === "string" && local.length > 0 ? local : null;
  } catch {
    return null;
  }
}
function isDeletedFileError(error) {
  if (error === null || error === void 0) return false;
  const message = error instanceof Error ? error.message : String(error);
  const detail23 = error.detail ?? "";
  return /file not found|文件已删除|已经删除|not exist/i.test(message + " " + detail23);
}
async function resolveUnlimited(payload, cookie) {
  if (cookie.length === 0) {
    throw panError(5, PROVIDER, "auth", "还没有配置 UC Cookie，请先去配置中心登录 UC 网盘");
  }
  const headers = {
    "User-Agent": UA_DOWNLOAD,
    Accept: "application/json, text/plain, */*",
    "Content-Type": "application/json;charset=UTF-8",
    Referer: "https://drive.uc.cn",
    Cookie: cookie
  };
  const body = JSON.stringify({
    fids: [payload.fid],
    fids_token: [payload.fidToken],
    pwd_id: payload.pwdId,
    stoken: payload.stoken,
    speedup_session: ""
  });
  for (const platform of ["wechat", "pc"]) {
    const res = await ucFetch(
      API2 + "/file/download?pr=UCBrowser&fr=" + platform,
      { method: "POST", headers, body, timeoutMs: 8e3 },
      "shareDownload"
    );
    if (res.status < 200 || res.status >= 300) continue;
    try {
      const obj = JSON.parse(res.body);
      if (!isRecord(obj)) continue;
      const data = obj.data;
      const first = Array.isArray(data) ? data[0] : isRecord(data) ? data : null;
      const downloadUrl = first && isRecord(first) ? textOf(first.download_url).trim() : "";
      if (!/^https?:\/\//.test(downloadUrl)) continue;
      const playbackHeaders = {
        "User-Agent": UA_DOWNLOAD,
        Referer: downloadUrl + "\\",
        "Accept-Encoding": "identity"
      };
      const local = await registerStream(downloadUrl, playbackHeaders);
      if (local !== null) return { url: local, headers: {} };
      return { url: downloadUrl, headers: playbackHeaders };
    } catch {
    }
  }
  throw panError(
    12,
    PROVIDER,
    "shareDownload",
    "UC 原画(无限)未取得分享下载地址，请重新打开选集或切换线路",
    ""
  );
}
async function collectSavedSources(payload, cookieInput, onRefreshed) {
  if (cookieInput.length === 0) {
    throw panError(5, PROVIDER, "auth", "还没有配置 UC Cookie，请先去配置中心登录 UC 网盘");
  }
  const cookie = await refreshCookie(cookieInput, onRefreshed);
  const memberType = await memberTypeOf(cookie);
  const highMember = memberType.length > 0 && memberType !== "NORMAL" && memberType !== "VIP";
  const saveDirFid = await ensureSaveDir(cookie);
  let playUrl = "";
  let downloadUrl = "";
  for (let attempt = 0; attempt < 2; attempt += 1) {
    playUrl = "";
    downloadUrl = "";
    const savedFid = await saveShareFile(cookie, payload, saveDirFid);
    const ut = await fetchPanToken(cookie);
    let playError2 = null;
    let downloadError = null;
    try {
      playUrl = await fetchPlayUrl(savedFid, cookie, ut);
    } catch (error) {
      playError2 = error;
    }
    try {
      downloadUrl = await fetchDownloadUrl(savedFid, cookie, ut);
    } catch (error) {
      downloadError = error;
    }
    await deleteTempFile(cookie, savedFid);
    if (playUrl.length > 0 || downloadUrl.length > 0) break;
    if (attempt === 0 && (isDeletedFileError(playError2) || isDeletedFileError(downloadError))) {
      await sleep3(1200);
      continue;
    }
    break;
  }
  if (playUrl.length === 0 && downloadUrl.length === 0) {
    throw panError(11, PROVIDER, "resolvePlay", "UC播放地址为空");
  }
  return { playUrl, downloadUrl, cookie, highMember };
}
async function selectSavedStream(sources, mode) {
  const { playUrl, downloadUrl, cookie, highMember } = sources;
  let url = "";
  let fromDownload = false;
  if (mode === "original") {
    if (downloadUrl.length > 0) {
      url = downloadUrl;
      fromDownload = true;
    } else if (playUrl.length > 0) {
      url = playUrl;
    }
  } else if (playUrl.length > 0) {
    url = playUrl;
  } else if (downloadUrl.length > 0) {
    url = downloadUrl;
    fromDownload = true;
  }
  if (fromDownload) {
    const headers = {
      "User-Agent": UA_PC,
      Cookie: cookie,
      Referer: "https://drive.uc.cn/"
    };
    if (mode === "original" && highMember && !url.includes("cdn.yun.cn")) {
      const local = await registerStream(url, headers);
      if (local !== null) return { url: local, headers: {} };
    }
    return { url, headers };
  }
  return { url, headers: { "User-Agent": UA_PC } };
}
var PLAY_CACHE_TTL_MS2 = 10 * 60 * 1e3;
var PLAY_CACHE_LIMIT2 = 200;
function remember(cache, key, value2) {
  if (cache.size >= PLAY_CACHE_LIMIT2) {
    const oldest = cache.keys().next().value;
    if (oldest !== void 0) cache.delete(oldest);
  }
  cache.set(key, { value: value2, at: Date.now() });
}
function createUcDriver(getCookie) {
  let liveCookie = "";
  let lastSeen = "";
  const currentCookie = () => {
    let value2 = "";
    try {
      const raw = getCookie();
      value2 = typeof raw === "string" ? raw : "";
    } catch {
      value2 = "";
    }
    if (value2 !== lastSeen) {
      lastSeen = value2;
      liveCookie = value2;
    }
    return liveCookie;
  };
  const onCookieRefreshed = (merged) => {
    liveCookie = merged;
  };
  const streamCache = /* @__PURE__ */ new Map();
  const sourceCache = /* @__PURE__ */ new Map();
  const driver = {
    id() {
      return PROVIDER;
    },
    match(url) {
      return shareIdOf(url) !== null;
    },
    share(url) {
      const shareId = shareIdOf(url);
      if (shareId === null) {
        throw panError(2, PROVIDER, "parse", "不是有效的 UC 分享链接");
      }
      return makeShare(PROVIDER, url, shareId, passcodeOf(url));
    },
    async request(req) {
      const pwdId = req.c.length > 0 ? req.c : shareIdOf(req.b);
      if (pwdId === null || pwdId.length === 0) {
        throw panError(2, PROVIDER, "parse", "不是有效的 UC 分享链接");
      }
      const cookie = currentCookie();
      const stoken = await fetchStoken(cookie, pwdId, req.d);
      const entries = await collectMedia(cookie, pwdId, stoken);
      if (entries.length === 0) {
        throw panError(14, PROVIDER, "resolveShare", "UC分享中没有可播放的媒体文件", "");
      }
      const files = entries.map((entry) => {
        const payload = {
          fid: entry.fid,
          fidToken: entry.fidToken,
          pwdId,
          stoken,
          fileName: entry.name
        };
        const display = sizePrefix(entry.size) + entry.name + (entry.parentPath.length > 0 ? "【" + entry.parentPath + "】" : "");
        return {
          a: entry.fid,
          b: display,
          c: entry.size,
          d: encodePayload(payload)
        };
      });
      return { provider: req.a.length > 0 ? req.a : PROVIDER, files };
    },
    async parse(token) {
      const payload = parsePayload(token.b ?? "");
      if (payload === null || payload.fid.length === 0) {
        throw panError(11, PROVIDER, "resolvePlay", "UC播放参数无效", "");
      }
      const mode = token.c ?? "";
      const cookie = currentCookie();
      const fileKey = payload.pwdId + ":" + payload.fid;
      let resolved;
      if (mode === "unlimited") {
        const cached2 = streamCache.get(fileKey);
        if (cached2 !== void 0 && Date.now() - cached2.at < PLAY_CACHE_TTL_MS2) {
          resolved = cached2.value;
        } else {
          resolved = await resolveUnlimited(payload, cookie);
          remember(streamCache, fileKey, resolved);
        }
      } else {
        const cached2 = sourceCache.get(fileKey);
        let sources;
        if (cached2 !== void 0 && Date.now() - cached2.at < PLAY_CACHE_TTL_MS2) {
          sources = cached2.value;
        } else {
          sources = await collectSavedSources(payload, cookie, onCookieRefreshed);
          remember(sourceCache, fileKey, sources);
        }
        resolved = await selectSavedStream(sources, mode);
      }
      const name = (payload.fileName.length > 0 ? payload.fileName : token.d ?? "").toLowerCase();
      const play23 = {
        url: resolved.url,
        type: name.includes(".iso") ? "video/x-iso" : "",
        headers: { ...resolved.headers }
      };
      return play23;
    },
    credential() {
      return null;
    },
    meta() {
      return { key: PROVIDER, name: "UC" };
    }
  };
  return definePanDriver(driver);
}

// src/engine/sites/_bases/pan/drivers/baidu.ts
init_net();

// src/core/fingerprint.ts
init_util();
var SHA1_INIT = [1732584193, 4023233417, 2562383102, 271733878, 3285377520];
function rotl32(n, s) {
  return n << s | n >>> 32 - s | 0;
}
function sha1Hex(input) {
  const bin = toBinaryString(input);
  const len = bin.length;
  const bytes = [];
  for (let i = 0; i < len; i++) bytes.push(bin.charCodeAt(i) & 255);
  bytes.push(128);
  while (bytes.length % 64 !== 56) bytes.push(0);
  const bits = len * 8;
  const hi = Math.floor(bits / 4294967296);
  const lo = bits >>> 0;
  bytes.push(hi >>> 24 & 255, hi >>> 16 & 255, hi >>> 8 & 255, hi & 255);
  bytes.push(lo >>> 24 & 255, lo >>> 16 & 255, lo >>> 8 & 255, lo & 255);
  let h0 = SHA1_INIT[0];
  let h1 = SHA1_INIT[1];
  let h2 = SHA1_INIT[2];
  let h3 = SHA1_INIT[3];
  let h4 = SHA1_INIT[4];
  const w = new Array(80).fill(0);
  for (let off = 0; off < bytes.length; off += 64) {
    for (let i = 0; i < 16; i++) {
      const j = off + i * 4;
      w[i] = bytes[j] << 24 | bytes[j + 1] << 16 | bytes[j + 2] << 8 | bytes[j + 3] | 0;
    }
    for (let i = 16; i < 80; i++) w[i] = rotl32(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    for (let i = 0; i < 80; i++) {
      let f;
      let k;
      if (i < 20) {
        f = b & c | ~b & d;
        k = 1518500249;
      } else if (i < 40) {
        f = b ^ c ^ d;
        k = 1859775393;
      } else if (i < 60) {
        f = b & c | b & d | c & d;
        k = 2400959708;
      } else {
        f = b ^ c ^ d;
        k = 3395469782;
      }
      const t = (a << 5 | a >>> 27) + f + e + k + w[i] | 0;
      e = d;
      d = c;
      c = rotl32(b, 30);
      b = a;
      a = t;
    }
    h0 = h0 + a | 0;
    h1 = h1 + b | 0;
    h2 = h2 + c | 0;
    h3 = h3 + d | 0;
    h4 = h4 + e | 0;
  }
  let out = "";
  for (const h of [h0, h1, h2, h3, h4]) out += (h >>> 0).toString(16).padStart(8, "0");
  return out;
}

// src/engine/sites/_bases/pan/drivers/baidu.ts
var PROVIDER2 = "baidu";
var ORIGIN = "https://pan.baidu.com";
var UA_APP = "netdisk;13.35.7;24031PN0DC;android-android;12;JSbridge4.4.0;jointBridge;1.1.0;";
var UA_P2SP = "netdisk;P2SP;2.2.91.136;android-android;";
var UA_MEDIA3 = "com.android.chrome/131.0.6778.200 (Linux;Android 10) AndroidXMedia3/1.5.1";
var UA_WEB = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
var SHARE_LINK_RE2 = /pan\.baidu\.com\/s\/([A-Za-z0-9_-]+)/;
var SHARE_PATH_RE = /\/s\/1?([A-Za-z0-9_-]+)/;
var PAGE_SIZE2 = 100;
var MAX_PAGES3 = 20;
var MAX_DEPTH3 = 3;
var SAVE_DIR = "/Wexfnw";
var UNLIMITED_DEVUID = "73CED981D0F186D12BC18CAE1684FFD5|VSRCQTF6W";
var UNLIMITED_SIGN_PREFIX = "ebrcUYiuxaZv2XGu7KIYKxUrqfnOfpDF";
var UNLIMITED_SIGN_SUFFIX = UNLIMITED_DEVUID + "11.30.2ae5821440fab5e1a61a025f014bd8972";
var MEDIA_EXTS2 = [
  "mp4",
  "mkv",
  "mov",
  "ts",
  "m3u8",
  "avi",
  "flv",
  "iso",
  "mp3",
  "flac",
  "aac",
  "m4a"
];
var SUBTITLE_EXTS = ["srt", "ass", "ssa", "vtt", "sup", "sub", "idx"];
var ALNUM = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function isEmpty3(value2) {
  return value2 === null || value2 === void 0 || value2.length === 0;
}
function errMsg(error) {
  return error instanceof Error ? error.message : String(error);
}
function snippet2(text2) {
  const flat = (text2 ?? "").replace(/\r?\n/g, " ");
  return flat.length > 300 ? flat.slice(0, 300) : flat;
}
function parseJson3(text2) {
  if (text2 === null || text2 === void 0 || text2.length === 0) return null;
  try {
    const value2 = JSON.parse(text2);
    return value2 !== null && typeof value2 === "object" && !Array.isArray(value2) ? value2 : null;
  } catch {
    return null;
  }
}
function jstr3(o, key, fallback = "") {
  if (o === null) return fallback;
  const v = o[key];
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  return fallback;
}
function jint3(o, key, fallback = 0) {
  if (o === null) return fallback;
  const v = o[key];
  if (typeof v === "number" && Number.isFinite(v)) return Math.trunc(v);
  if (typeof v === "string" && v.trim().length > 0) {
    const n = parseInt(v, 10);
    if (!Number.isNaN(n)) return n;
  }
  return fallback;
}
function jlong3(o, key, fallback = 0) {
  if (o === null) return fallback;
  const v = o[key];
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim().length > 0) {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}
function jobj3(o, key) {
  if (o === null) return null;
  const v = o[key];
  return v !== null && typeof v === "object" && !Array.isArray(v) ? v : null;
}
function jarr3(o, key) {
  if (o === null) return null;
  const v = o[key];
  return Array.isArray(v) ? v : null;
}
function at3(list, index) {
  if (list === null) return null;
  const v = list[index];
  return v !== null && typeof v === "object" && !Array.isArray(v) ? v : null;
}
function safeDecode2(text2) {
  try {
    return decodeURIComponent(text2);
  } catch {
    return text2;
  }
}
function encodeValue(text2) {
  try {
    return encodeURIComponent(text2);
  } catch {
    return text2;
  }
}
function formBody(form) {
  const parts = [];
  for (const key of Object.keys(form)) {
    const value2 = form[key] ?? "";
    parts.push(encodeValue(key) + "=" + encodeValue(value2).replace(/%20/g, "+"));
  }
  return parts.join("&");
}
function queryParam(text2, key) {
  if (isEmpty3(text2)) return "";
  const m = new RegExp("[?&]" + key + `=([^&#\\s"'<>]+)`).exec(text2 ?? "");
  return m === null || m[1] === void 0 ? "" : safeDecode2(m[1]);
}
function extractPwd(url) {
  const decoded = safeDecode2(url);
  const query = /[?&](?:pwd|passcode|password|receive_code)=([^&#\s]+)/i.exec(decoded);
  if (query !== null && query[1] !== void 0) {
    return safeDecode2(query[1]).replace(/[^A-Za-z0-9_-]/g, "");
  }
  const text2 = /(?:提取码|访问码|密码|验证码)\s*[:：=]?\s*([A-Za-z0-9_-]{4,12})/i.exec(decoded);
  return text2 !== null && text2[1] !== void 0 ? text2[1] : "";
}
function normalizeSurl(id) {
  const found = SHARE_PATH_RE.exec(id);
  if (found !== null && found[1] !== void 0) return found[1];
  const text2 = id.trim();
  if (text2.length > 1 && text2.startsWith("1")) return text2.slice(1);
  return text2;
}
function cookieValueOf(cookie, key) {
  if (isEmpty3(cookie) || isEmpty3(key)) return "";
  for (const part of cookie.replace(/; /g, ";").split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0 && key === part.slice(0, idx)) return part.slice(idx + 1);
  }
  return "";
}
function withBdclnd(cookie, sekey) {
  if (isEmpty3(sekey)) return cookie;
  if (isEmpty3(cookie)) return "BDCLND=" + sekey;
  const out = [];
  for (const part of cookie.replace(/; /g, ";").split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) {
      const name = part.slice(0, idx);
      const value2 = part.slice(idx + 1);
      if (name !== "BDCLND" && !isEmpty3(value2)) out.push(part);
    }
  }
  out.push("BDCLND=" + sekey);
  return out.join("; ");
}
function stripBdclnd(cookie) {
  return cookie.replace(/BDCLND=[^;]*;?/g, "");
}
function normalizePath(text2) {
  let out = (text2 ?? "").trim();
  while (out.startsWith("/")) out = out.slice(1);
  while (out.endsWith("/")) out = out.slice(0, -1);
  return out.toLowerCase();
}
function extOf2(name) {
  return name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : name.toLowerCase();
}
function isMediaName(name) {
  return MEDIA_EXTS2.includes(extOf2(name));
}
function isSubtitleName(name) {
  return SUBTITLE_EXTS.includes(extOf2(name));
}
function sizePrefix2(size) {
  if (size <= 0) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value2 = size;
  let unit = 0;
  while (value2 >= 1024 && unit < units.length - 1) {
    value2 /= 1024;
    unit += 1;
  }
  return "[" + value2.toFixed(1) + (units[unit] ?? "B") + "]";
}
function naturalCompare(a, b) {
  const numChunk = (s, i2) => {
    const start = i2;
    while (i2 < s.length && s.charAt(i2) >= "0" && s.charAt(i2) <= "9") i2 += 1;
    return s.slice(start, i2);
  };
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    const ca = a.charAt(i);
    const cb = b.charAt(j);
    if (ca >= "0" && ca <= "9" && cb >= "0" && cb <= "9") {
      const da = numChunk(a, i);
      const db = numChunk(b, j);
      i += da.length;
      j += db.length;
      const na = Number(da);
      const nb = Number(db);
      if (na !== nb) return na < nb ? -1 : 1;
      continue;
    }
    if (ca !== cb) return ca < cb ? -1 : 1;
    i += 1;
    j += 1;
  }
  return a.length - b.length;
}
function randomAlnum(length) {
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += ALNUM.charAt(Math.floor(Math.random() * ALNUM.length));
  }
  return out;
}
function findHttpUrl(value2, keyed) {
  if (value2 === null || value2 === void 0) return "";
  if (Array.isArray(value2)) {
    for (const item of value2) {
      const found = findHttpUrl(item, keyed);
      if (!isEmpty3(found)) return found;
    }
    return "";
  }
  if (typeof value2 !== "object") {
    if (keyed || typeof value2 !== "string") return "";
    return value2.startsWith("http://") || value2.startsWith("https://") ? value2 : "";
  }
  const obj = value2;
  for (const key of Object.keys(obj)) {
    const item = obj[key];
    if (typeof item === "string") {
      const lower = key.toLowerCase();
      const preferred2 = lower === "dlink" || lower === "downloadurl" || lower === "download_url" || lower === "url";
      if ((!keyed || preferred2) && !isEmpty3(item) && (item.startsWith("http://") || item.startsWith("https://"))) {
        return item;
      }
    }
    const found = findHttpUrl(item, keyed);
    if (!isEmpty3(found)) return found;
  }
  return "";
}
function errnoOf(json) {
  return jint3(json, "errno", jint3(json, "error_code", 0));
}
function apiError(stage, body) {
  const detail23 = snippet2(body);
  return panError(15, PROVIDER2, stage, "百度接口返回异常：" + detail23, detail23);
}
function classifyShareError(json, body, stage) {
  const errno = errnoOf(json);
  const message = jstr3(json, "show_msg", "") || jstr3(json, "err_msg", "") || jstr3(json, "errmsg", "");
  if (errno === -9 || message.includes("提取码") || message.includes("验证码")) {
    return panError(4, PROVIDER2, stage, "百度分享需要提取码或提取码错误", snippet2(body));
  }
  if (errno === 105 || errno === 115 || message.includes("失效") || message.includes("不存在") || message.includes("过期") || message.includes("取消")) {
    return panError(3, PROVIDER2, stage, "百度分享链接失效或不存在", snippet2(body));
  }
  return apiError(stage, body);
}
function toEntry2(item) {
  return {
    fsId: jstr3(item, "fs_id", ""),
    name: jstr3(item, "server_filename", ""),
    path: jstr3(item, "path", ""),
    category: jstr3(item, "category", ""),
    isDir: jstr3(item, "isdir", "0") === "1",
    size: jlong3(item, "size", 0)
  };
}
function toDir(json) {
  const entries = [];
  const list = jarr3(json, "list");
  if (list !== null) {
    for (let i = 0; i < list.length; i += 1) {
      const item = at3(list, i);
      if (item !== null) entries.push(toEntry2(item));
    }
  }
  return { uk: jstr3(json, "uk", ""), shareId: jstr3(json, "share_id", ""), entries };
}
function decodePlayPayload2(text2) {
  const o = parseJson3(text2);
  if (o === null) return null;
  return {
    fsId: jstr3(o, "fsId", ""),
    fileName: jstr3(o, "fileName", ""),
    uk: jstr3(o, "uk", ""),
    shareId: jstr3(o, "shareId", ""),
    surl: jstr3(o, "surl", ""),
    pwd: jstr3(o, "pwd", ""),
    sekey: jstr3(o, "sekey", "")
  };
}
function createBaiduDriver(getCookie, getUkWhitelist = () => "") {
  let userUidError = "";
  const CLEAN_RECENT_TTL_MS = 30 * 60 * 1e3;
  const CLEAN_RECENT_LIMIT = 256;
  let cleanBusy = false;
  let cleanOwner = "";
  const cleanRecent = /* @__PURE__ */ new Map();
  function whitelistedUk(uk) {
    if (isEmpty3(uk)) return false;
    let list = "";
    try {
      list = getUkWhitelist() ?? "";
    } catch {
      list = "";
    }
    if (isEmpty3(list)) return false;
    const target = uk.trim();
    for (const part of list.split(/[,，;；|\s]+/)) {
      if (part.trim() === target) return true;
    }
    return false;
  }
  function acquireCleanSlot(key) {
    if (isEmpty3(key)) return false;
    const limit = Date.now() - CLEAN_RECENT_TTL_MS;
    for (const [k, v] of [...cleanRecent.entries()]) {
      if (v < limit) cleanRecent.delete(k);
    }
    while (cleanRecent.size >= CLEAN_RECENT_LIMIT) {
      const first = cleanRecent.keys().next();
      if (first.done === true) break;
      cleanRecent.delete(first.value);
    }
    if (cleanRecent.has(key)) return false;
    if (cleanBusy) return false;
    cleanBusy = true;
    cleanOwner = key;
    cleanRecent.set(key, Date.now());
    return true;
  }
  function finishCleanSlot() {
    cleanBusy = false;
    cleanOwner = "";
  }
  function releaseCleanSlot(key) {
    if (cleanOwner === key) {
      cleanBusy = false;
      cleanOwner = "";
    }
    cleanRecent.delete(key);
  }
  function cookie() {
    try {
      const value2 = getCookie();
      return typeof value2 === "string" ? value2 : "";
    } catch {
      return "";
    }
  }
  function baseHeaders3(cookieValue) {
    return {
      "User-Agent": UA_APP,
      Origin: ORIGIN,
      Referer: ORIGIN + "/",
      Cookie: cookieValue
    };
  }
  function formHeaders(cookieValue) {
    return {
      ...baseHeaders3(cookieValue),
      Accept: "application/json, text/plain, */*",
      "Content-Type": "application/x-www-form-urlencoded"
    };
  }
  function parseJsonResponse(res, stage) {
    const body = typeof res.body === "string" ? res.body : "";
    if (res.status < 200 || res.status >= 400) {
      throw panError(15, PROVIDER2, stage, "百度接口异常：HTTP " + res.status, snippet2(body));
    }
    const json = parseJson3(body);
    if (json === null) {
      throw panError(15, PROVIDER2, stage, "百度接口返回不是 JSON", snippet2(body));
    }
    return { json, body };
  }
  async function getJson2(url, cookieValue, stage) {
    const res = await request(url, {
      method: "GET",
      headers: baseHeaders3(cookieValue),
      followRedirect: true
    });
    return parseJsonResponse(res, stage);
  }
  async function postFormJson(url, cookieValue, form, stage) {
    const res = await request(url, {
      method: "POST",
      headers: formHeaders(cookieValue),
      body: formBody(form),
      followRedirect: true
    });
    return parseJsonResponse(res, stage);
  }
  async function verifyShare(surl, pwd, cookieValue) {
    if (isEmpty3(pwd)) return "";
    try {
      const url = ORIGIN + "/share/verify?t=" + String(Date.now() * 1e3) + "&surl=" + encodeValue(surl);
      const { json, body } = await postFormJson(url, cookieValue, { pwd }, "verify");
      if (errnoOf(json) !== 0) throw classifyShareError(json, body, "verify");
      return jstr3(json, "randsk", "");
    } catch (err) {
      if (err instanceof PanError2) throw err;
      throw panError(15, PROVIDER2, "verify", "百度提取码校验失败：" + errMsg(err), "");
    }
  }
  async function resolveShareContext(req, loginCookie) {
    const clean = stripBdclnd(loginCookie);
    let surl = normalizeSurl(req.c);
    let pwd = isEmpty3(req.d) ? extractPwd(req.b) : req.d;
    if (isEmpty3(surl)) {
      try {
        const res = await request(req.b, {
          method: "GET",
          headers: baseHeaders3(clean),
          followRedirect: true
        });
        const body = (res.body ?? "").replace(/&amp;/g, "&");
        surl = queryParam(res.url, "surl") || queryParam(body, "surl") || normalizeSurl(req.b);
        if (isEmpty3(pwd)) {
          pwd = queryParam(res.url, "pwd") || queryParam(body, "pwd") || extractPwd(req.b);
        }
      } catch {
      }
    }
    if (isEmpty3(surl)) throw panError(3, PROVIDER2, "parse", "百度分享 shorturl 解析失败");
    let shareCookie = clean;
    if (!isEmpty3(pwd)) {
      const sekey = await verifyShare(surl, pwd, clean);
      if (isEmpty3(sekey)) {
        throw panError(4, PROVIDER2, "verify", "百度分享提取码错误或已失效");
      }
      shareCookie = withBdclnd(clean, sekey);
    }
    return { surl, pwd, cookie: shareCookie };
  }
  async function listRootOnce(ctx) {
    let acc = null;
    for (let page = 1; page <= MAX_PAGES3; page += 1) {
      const url = ORIGIN + "/share/list?desc=1&showempty=0&page=" + page + "&num=100&order=time&shorturl=" + encodeValue(ctx.surl) + "&root=1";
      const { json, body } = await getJson2(url, ctx.cookie, "shareDetail");
      if (errnoOf(json) !== 0) throw classifyShareError(json, body, "shareDetail");
      const dir = toDir(json);
      if (dir.entries.length === 0) break;
      if (acc === null) {
        acc = dir;
      } else {
        acc.entries.push(...dir.entries);
        if (!isEmpty3(dir.uk)) acc.uk = dir.uk;
        if (!isEmpty3(dir.shareId)) acc.shareId = dir.shareId;
      }
      if (dir.entries.length < PAGE_SIZE2) break;
    }
    if (acc === null) throw panError(15, PROVIDER2, "shareDetail", "百度分享目录解析失败");
    return acc;
  }
  async function listRoot(ctx) {
    try {
      return await listRootOnce(ctx);
    } catch (err) {
      if (err instanceof PanError2 && err.code !== 15) throw err;
      return await listRootOnce(ctx);
    }
  }
  async function listDirPage(ctx, dir, entry, page) {
    try {
      const url = ORIGIN + "/share/list?uk=" + encodeValue(dir.uk) + "&shareid=" + encodeValue(dir.shareId) + "&order=other&desc=1&showempty=0&page=" + page + "&num=100&dir=" + encodeValue(entry.path) + "&t=" + String(Date.now() * 1e3);
      const { json, body } = await getJson2(url, ctx.cookie, "shareDetail");
      if (errnoOf(json) !== 0) throw classifyShareError(json, body, "shareDetail");
      const out = toDir(json);
      out.uk = dir.uk;
      out.shareId = dir.shareId;
      return out.entries.length === 0 ? null : out;
    } catch (err) {
      if (err instanceof PanError2) throw err;
      throw panError(15, PROVIDER2, "shareDetail", "百度子目录解析失败：" + errMsg(err), "");
    }
  }
  async function collectMedia3(ctx, dir, displayPath, out, depth, seen) {
    if (dir === null || depth > MAX_DEPTH3) return;
    if (!seen.add(dir.uk + ":" + dir.shareId + ":" + displayPath)) return;
    for (const entry of dir.entries) {
      if (entry.isDir) {
        if (depth >= MAX_DEPTH3) continue;
        let acc = null;
        for (let page = 1; page <= MAX_PAGES3; page += 1) {
          const sub = await listDirPage(ctx, dir, entry, page);
          if (sub === null) break;
          if (acc === null) acc = sub;
          else acc.entries.push(...sub.entries);
          if (sub.entries.length < PAGE_SIZE2) break;
        }
        const next = isEmpty3(entry.name) ? displayPath : isEmpty3(displayPath) ? entry.name : displayPath + "/" + entry.name;
        await collectMedia3(ctx, acc, next, out, depth + 1, seen);
      } else if (!isSubtitleName(entry.name) && (entry.category === "1" || isMediaName(entry.name))) {
        out.push({ entry, displayPath });
      }
    }
  }
  async function requestShare(req) {
    const ctx = await resolveShareContext(req, cookie());
    const root = await listRoot(ctx);
    const hits = [];
    await collectMedia3(ctx, root, "", hits, 0, /* @__PURE__ */ new Set());
    hits.sort((a, b) => naturalCompare(a.entry.name, b.entry.name));
    if (hits.length === 0) {
      throw panError(14, PROVIDER2, "resolveShare", "百度分享中没有可播放的媒体文件");
    }
    const theKey = cookieValueOf(ctx.cookie, "BDCLND");
    const files = hits.map(({ entry, displayPath }) => {
      const payload = {
        fsId: entry.fsId,
        fileName: entry.name,
        uk: root.uk,
        shareId: root.shareId,
        surl: ctx.surl,
        pwd: ctx.pwd,
        sekey: theKey
      };
      return {
        a: entry.fsId,
        b: sizePrefix2(entry.size) + entry.name + (isEmpty3(displayPath) ? "" : "【" + displayPath + "】"),
        c: entry.size,
        d: JSON.stringify(payload)
      };
    });
    return { provider: isEmpty3(req.a) ? PROVIDER2 : req.a, files };
  }
  async function fetchBdstoken(cookieValue) {
    try {
      const res = await request(
        ORIGIN + "/api/loginStatus?clienttype=1&web=1&channel=web&version=0",
        { method: "GET", headers: baseHeaders3(cookieValue), followRedirect: true }
      );
      const info = jobj3(parseJson3(res.body), "login_info");
      return info === null ? "" : jstr3(info, "bdstoken", "");
    } catch {
      return "";
    }
  }
  async function saveDirExists(cookieValue) {
    for (let page = 1; page <= MAX_PAGES3; page += 1) {
      try {
        const res = await request(
          ORIGIN + "/api/list?clienttype=0&app_id=250528&web=1&order=time&desc=1&num=100&page=" + page,
          { method: "GET", headers: baseHeaders3(cookieValue), followRedirect: true }
        );
        const list = jarr3(parseJson3(res.body), "list");
        if (list === null || list.length === 0) break;
        for (let i = 0; i < list.length; i += 1) {
          const item = at3(list, i);
          if (item === null || jstr3(item, "isdir") !== "1") continue;
          const a = normalizePath(jstr3(item, "path", ""));
          const b = normalizePath(jstr3(item, "server_filename", ""));
          const want = normalizePath(SAVE_DIR);
          if (want === a || want === b) return true;
        }
        if (list.length < PAGE_SIZE2) break;
      } catch {
      }
    }
    return false;
  }
  async function ensureSaveDir2(cookieValue) {
    try {
      const bdstoken = await fetchBdstoken(cookieValue);
      if (isEmpty3(bdstoken)) {
        throw panError(6, PROVIDER2, "saveDir", "百度 bdstoken 获取失败，请检查 Cookie");
      }
      if (await saveDirExists(cookieValue)) return;
      const url = ORIGIN + "/api/create?a=commit&bdstoken=" + encodeValue(bdstoken) + "&clienttype=0&web=1";
      const res = await request(url, {
        method: "POST",
        headers: formHeaders(cookieValue),
        body: formBody({ path: SAVE_DIR, isdir: "1", block_list: "[]" }),
        followRedirect: true
      });
      const body = res.body ?? "";
      if (res.status < 200 || res.status >= 400) {
        throw panError(15, PROVIDER2, "saveDir", "百度接口异常：HTTP " + res.status, snippet2(body));
      }
      if (!isEmpty3(body)) {
        const json = parseJson3(body);
        if (json !== null && errnoOf(json) !== 0) throw apiError("saveDir", body);
      }
    } catch (err) {
      if (err instanceof PanError2) throw err;
      throw panError(8, PROVIDER2, "saveDir", "百度临时目录创建失败：" + errMsg(err), "");
    }
  }
  async function transferShareFile(payload, cookieValue) {
    try {
      const url = ORIGIN + "/share/transfer?shareid=" + encodeValue(payload.shareId) + "&from=" + encodeValue(payload.uk) + "&ondup=newcopy";
      const { json, body } = await postFormJson(
        url,
        cookieValue,
        { fsidlist: "[" + payload.fsId + "]", path: SAVE_DIR },
        "save"
      );
      if (errnoOf(json) !== 0) throw apiError("save", body);
      const extra = jobj3(json, "extra");
      const list = extra === null ? null : jarr3(extra, "list");
      const first = at3(list, 0);
      const to = first === null ? "" : jstr3(first, "to", "");
      if (isEmpty3(to)) {
        throw panError(9, PROVIDER2, "save", "百度转存失败：没有返回文件路径", snippet2(body));
      }
      return to;
    } catch (err) {
      if (err instanceof PanError2) throw err;
      throw panError(9, PROVIDER2, "save", "百度转存失败：" + errMsg(err), "");
    }
  }
  async function deleteTempFile2(savedPath, cookieValue) {
    try {
      const bdstoken = await fetchBdstoken(cookieValue);
      if (isEmpty3(bdstoken)) return;
      const url = ORIGIN + "/api/filemanager?async=2&onnest=fail&opera=delete&bdstoken=" + encodeValue(bdstoken) + "&newVerify=1&clienttype=0&web=1";
      await request(url, {
        method: "POST",
        headers: formHeaders(cookieValue),
        body: formBody({ filelist: JSON.stringify([savedPath]) }),
        followRedirect: true
      });
    } catch {
    }
  }
  async function listSaveDirPaths(cookieValue) {
    const paths = /* @__PURE__ */ new Set();
    for (let page = 1; page <= 20; page += 1) {
      const url = ORIGIN + "/api/list?clienttype=0&app_id=250528&web=1&order=time&desc=1&dir=" + encodeValue(SAVE_DIR) + "&num=100&page=" + String(page);
      const res = await request(url, { method: "GET", headers: baseHeaders3(cookieValue), followRedirect: true });
      const json = parseJson3(res.body);
      if (json === null || errnoOf(json) !== 0) break;
      const list = jarr3(json, "list");
      if (list === null || list.length === 0) break;
      for (let i = 0; i < list.length; i += 1) {
        const path3 = jstr3(at3(list, i), "path", "");
        if (path3.startsWith(SAVE_DIR + "/")) paths.add(path3);
      }
      if (list.length < 100) break;
    }
    return [...paths];
  }
  async function deleteSavePaths(cookieValue, paths) {
    if (paths.length === 0) return;
    const bdstoken = await fetchBdstoken(cookieValue);
    if (isEmpty3(bdstoken)) return;
    const url = ORIGIN + "/api/filemanager?async=2&onnest=fail&opera=delete&bdstoken=" + encodeValue(bdstoken) + "&newVerify=1&clienttype=0&web=1";
    await request(url, {
      method: "POST",
      headers: formHeaders(cookieValue),
      body: formBody({ filelist: JSON.stringify(paths) }),
      followRedirect: true
    });
  }
  async function clearRecycleBin(cookieValue) {
    const bdstoken = await fetchBdstoken(cookieValue);
    if (isEmpty3(bdstoken)) return;
    const url = ORIGIN + "/api/recycle/clear?async=1&channel=chunlei&bdstoken=" + encodeValue(bdstoken) + "&clienttype=0&app_id=250528&web=1";
    await request(url, { method: "GET", headers: formHeaders(cookieValue), followRedirect: true });
  }
  async function cleanSaveDir(cookieValue) {
    try {
      const paths = await listSaveDirPaths(cookieValue);
      if (paths.length === 0) return;
      await deleteSavePaths(cookieValue, paths);
      await clearRecycleBin(cookieValue);
    } catch {
    }
  }
  async function fetchMediaDlink(path3, cookieValue) {
    try {
      const url = ORIGIN + "/api/mediainfo?type=M3U8_FLV_264_480&path=" + encodeValue(path3) + "&origin=dlna&check_blue=1&app_id=250528&devuid=" + (randomAlnum(32) + "|" + randomAlnum(9)) + "&clienttype=80&channel=android_12_V2238A_bd-netdisk_1024266g&network_type=wifi&version=12.11.9";
      const { json, body } = await getJson2(url, cookieValue, "download");
      const info = jobj3(json, "info");
      const dlink = info === null ? "" : jstr3(info, "dlink", "");
      if (isEmpty3(dlink)) {
        throw panError(12, PROVIDER2, "download", "百度下载地址为空", snippet2(body));
      }
      return dlink;
    } catch (err) {
      if (err instanceof PanError2) throw err;
      throw panError(12, PROVIDER2, "download", "百度下载地址获取失败：" + errMsg(err), "");
    }
  }
  async function fetchStreamingUrl(path3, cookieValue) {
    try {
      const { json } = await postFormJson(
        ORIGIN + "/api/filemetas?clienttype=0&app_id=250528&web=1&channel=chunlei",
        cookieValue,
        { target: '["' + path3 + '"]', dlink: "1" },
        "play"
      );
      const info = at3(jarr3(json, "info"), 0);
      const width = jint3(info, "width", 0);
      const type = width <= 1500 || width >= 2e3 ? "M3U8_AUTO_4K" : "M3U8_AUTO_1080";
      return ORIGIN + "/api/streaming?type=" + type + "&path=" + encodeValue(path3) + "&origin=dlna&check_blue=1&app_id=250528&devuid=" + (randomAlnum(32) + "|" + randomAlnum(9)) + "&clienttype=1&channel=android_12_V2238A_bd-netdisk_1024266g&network_type=wifi";
    } catch {
      return "";
    }
  }
  async function fetchUserUid(cookieValue) {
    userUidError = "";
    try {
      const res = await request(
        "https://mbd.baidu.com/userx/v1/info/get?appname=baiduboxapp&fields=%5B%22bg_image%22,%22member%22,%22uid%22,%22avatar%22,%22avatar_member%22%5D&client&clientfrom&lang=zh-cn&tpl&ttt",
        {
          method: "GET",
          headers: {
            "User-Agent": UA_WEB,
            Accept: "application/json, text/plain, */*",
            "Accept-Language": "zh,en-GB;q=0.9,en-US;q=0.8,en;q=0.7,zh-CN;q=0.6",
            Cookie: cookieValue
          },
          followRedirect: true
        }
      );
      const body = res.body ?? "";
      const found = /"uid"\s*:\s*"?([0-9]+)"?/.exec(body);
      const uid = found === null || found[1] === void 0 ? "" : found[1];
      if (isEmpty3(uid)) {
        userUidError = !body.includes("BDUSS失效") ? "请重新配置百度 Cookie" : "百度 Cookie 已失效，请重新配置百度 Cookie";
      }
      return uid;
    } catch {
      userUidError = "请重新配置百度 Cookie";
      return "";
    }
  }
  async function fetchUnlimitedLink(payload, cookieValue, bduss, uid, sekey, time) {
    const rand = sha1Hex(
      sha1Hex(bduss) + uid + UNLIMITED_SIGN_PREFIX + time + UNLIMITED_SIGN_SUFFIX
    );
    const url = ORIGIN + "/share/list?shareid=" + encodeValue(payload.shareId) + "&uk=" + encodeValue(payload.uk) + "&fid=" + encodeValue(payload.fsId) + "&sekey=" + encodeValue(sekey) + "&origin=dlna&devuid=" + encodeValue(UNLIMITED_DEVUID) + "&clienttype=1&channel=android_12_zhao_bd-netdisk_1024266h&version=11.30.2&time=" + encodeValue(time) + "&rand=" + encodeValue(rand);
    const res = await request(url, {
      method: "GET",
      headers: {
        "User-Agent": UA_P2SP,
        Accept: "application/json, text/plain, */*",
        "Accept-Language": "zh,en-GB;q=0.9,en-US;q=0.8,en;q=0.7,zh-CN;q=0.6",
        Cookie: cookieValue
      },
      followRedirect: true
    });
    const body = res.body ?? "";
    if (res.status < 200 || res.status >= 400) {
      throw panError(15, PROVIDER2, "directPlay", "百度接口异常：HTTP " + res.status, snippet2(body));
    }
    const json = parseJson3(body);
    if (json === null) {
      throw panError(15, PROVIDER2, "directPlay", "百度接口返回不是 JSON", snippet2(body));
    }
    if (errnoOf(json) !== 0) throw apiError("directPlay", body);
    const keyed = findHttpUrl(json, true);
    const link = isEmpty3(keyed) ? findHttpUrl(json, false) : keyed;
    if (isEmpty3(link)) {
      throw panError(12, PROVIDER2, "directPlay", "百度原画(无限)返回地址为空", snippet2(body));
    }
    return link;
  }
  async function registerProxyStream2(upstream, streamHeaders) {
    if (isEmpty3(upstream)) return null;
    const host2 = globalThis.irisHost;
    if (typeof host2?.registerProxyStream !== "function") return null;
    try {
      const local = await host2.registerProxyStream({ url: upstream, headers: streamHeaders });
      return typeof local === "string" && local.length > 0 ? local : null;
    } catch {
      return null;
    }
  }
  async function parseToken6(token) {
    const payload = decodePlayPayload2(token.b);
    if (payload === null || isEmpty3(payload.fsId)) {
      throw panError(11, PROVIDER2, "resolvePlay", "百度播放参数无效");
    }
    const mode = token.c ?? "";
    const auth = cookie();
    if (isEmpty3(auth)) {
      throw panError(
        5,
        PROVIDER2,
        "auth",
        "还没有配置百度网盘 Cookie，请先去配置中心登录百度网盘"
      );
    }
    let merged = auth;
    if (!isEmpty3(payload.sekey)) {
      merged = withBdclnd(auth, payload.sekey);
    } else if (!isEmpty3(payload.pwd) && !isEmpty3(payload.surl)) {
      const sekey = await verifyShare(payload.surl, payload.pwd, auth);
      if (!isEmpty3(sekey)) merged = withBdclnd(auth, sekey);
    }
    let targetUrl = "";
    let downloadUrl = "";
    let proxyCookie = "";
    const nodeHeaders = {};
    if (mode === "unlimited") {
      if (isEmpty3(payload.fsId) || isEmpty3(payload.shareId) || isEmpty3(payload.uk)) {
        throw panError(11, PROVIDER2, "directPlay", "百度直链播放参数无效");
      }
      const bduss = cookieValueOf(merged, "BDUSS");
      const sekeyValue = cookieValueOf(merged, "BDCLND");
      if (isEmpty3(bduss)) {
        throw panError(6, PROVIDER2, "directPlay", "百度 Cookie 缺少 BDUSS");
      }
      if (isEmpty3(sekeyValue)) {
        throw panError(4, PROVIDER2, "directPlay", "百度分享 sekey 为空");
      }
      const uid = await fetchUserUid(merged);
      if (isEmpty3(uid)) {
        throw panError(
          6,
          PROVIDER2,
          "directPlay",
          isEmpty3(userUidError) ? "请重新配置百度 Cookie" : userUidError
        );
      }
      targetUrl = await fetchUnlimitedLink(
        payload,
        merged,
        bduss,
        uid,
        sekeyValue,
        String(Date.now())
      );
      downloadUrl = targetUrl;
      nodeHeaders["User-Agent"] = UA_P2SP;
    } else {
      if (isEmpty3(payload.fsId)) {
        throw panError(11, PROVIDER2, "playToken", "百度播放参数无效");
      }
      proxyCookie = merged;
      await ensureSaveDir2(merged);
      const cleanKey = isEmpty3(payload.shareId) || isEmpty3(payload.fsId) ? "" : payload.shareId.trim() + ":" + payload.fsId.trim();
      const takeSlot = whitelistedUk(payload.uk) && acquireCleanSlot(cleanKey);
      if (takeSlot) {
        try {
          await cleanSaveDir(merged);
        } finally {
          finishCleanSlot();
        }
      }
      let saved = "";
      try {
        saved = await transferShareFile(payload, merged);
        downloadUrl = await fetchMediaDlink(saved, merged);
        const streamUrl = await fetchStreamingUrl(saved, merged);
        targetUrl = isEmpty3(streamUrl) ? downloadUrl : streamUrl;
        nodeHeaders["User-Agent"] = UA_MEDIA3;
      } catch (err) {
        if (takeSlot) releaseCleanSlot(cleanKey);
        if (!isEmpty3(saved)) void deleteTempFile2(saved, merged);
        throw err;
      }
      if (takeSlot && isEmpty3(saved)) releaseCleanSlot(cleanKey);
      if (!isEmpty3(saved)) void deleteTempFile2(saved, merged);
    }
    const needProxy = mode === "original" || mode === "unlimited";
    let finalUrl = "";
    let headers = {};
    if (needProxy) {
      const streamHeaders = {
        ...nodeHeaders,
        Referer: ORIGIN + "/"
      };
      if (!isEmpty3(proxyCookie)) streamHeaders.Cookie = proxyCookie;
      const local = await registerProxyStream2(targetUrl, streamHeaders);
      if (local !== null) {
        finalUrl = local;
      } else {
        finalUrl = targetUrl;
        headers = streamHeaders;
      }
    } else {
      finalUrl = downloadUrl;
    }
    if (isEmpty3(finalUrl)) {
      throw panError(11, PROVIDER2, "resolvePlay", "百度播放地址为空");
    }
    const type = payload.fileName.toLowerCase().includes(".iso") ? "video/x-iso" : "";
    return { url: finalUrl, type, headers };
  }
  function match(url) {
    return typeof url === "string" && SHARE_LINK_RE2.test(url);
  }
  function share(url) {
    const input = typeof url === "string" ? url : "";
    const found = SHARE_LINK_RE2.exec(input);
    if (found === null || found[1] === void 0 || found[1].length === 0) {
      throw panError(2, PROVIDER2, "parse", "不是有效的百度网盘分享链接");
    }
    return makeShare(PROVIDER2, input, found[1], extractPwd(input));
  }
  function credential() {
    return null;
  }
  const meta = { key: PROVIDER2, name: "百度" };
  return {
    id: () => PROVIDER2,
    match,
    share,
    request: requestShare,
    parse: parseToken6,
    credential,
    meta: () => meta
  };
}

// src/engine/sites/_bases/pan/drivers/pan123.ts
init_net();
init_util();
var PROVIDER3 = "pan123";
var SHARE_LIST_API = "https://www.123684.com/b/api/share/get";
var SHARE_DOWNLOAD_API = "https://www.123684.com/b/api/share/download/info";
var SIGN_IN_API = "https://login.123pan.com/api/user/sign_in";
var UA_BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
var UA_LOGIN = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/111.0.0.0 Safari/537.36";
var LOGIN_REFERER = "https://login.123pan.com/centerlogin?redirect_url=https%3A%2F%2Fwww.123684.com&source_page=website";
var SHARE_LINK_RE3 = /(?:^|[^A-Za-z0-9.-])(?:https?:\/\/)?(?:(?:www\.)?123(?:684|865|912|592|pan)\.(?:com|cn)|[A-Za-z0-9]+\.share\.[A-Za-z0-9.-]+)(?::\d+)?\/(?:s|123pan)\/([A-Za-z0-9_-]+)(?:\.html)?/i;
var PAGE_SIZE3 = 100;
var MAX_PAGES_PER_DIR = 100;
var MAX_DEPTH4 = 3;
var MAX_DIRECTORIES = 256;
var MAX_MEDIA_FILES = 5e3;
var MEDIA_EXTENSIONS = [
  "mp4",
  "mkv",
  "mov",
  "wav",
  "wma",
  "wmv",
  "flv",
  "avi",
  "iso",
  "mpg",
  "ts",
  "m2ts",
  "mp3",
  "aac",
  "flac",
  "m4a",
  "ape",
  "ogg"
];
var DEVICE_OS_VERSIONS = [
  "Android_12",
  "Android_13",
  "Android_11",
  "Android_14",
  "Android_15",
  "Android_10"
];
var DEVICE_MODELS = [
  "Mate-40",
  "Mate-40-Pro",
  "Mate-40-Pro+",
  "Nova-7",
  "Nova-8",
  "Nova-9",
  "Nova-10",
  "Enjoy-20",
  "Mate-50",
  "P50",
  "P60",
  "Mate-X3"
];
function isRecord2(value2) {
  return typeof value2 === "object" && value2 !== null && !Array.isArray(value2);
}
function parseJson4(text2) {
  if (text2 === null || text2 === void 0 || text2.length === 0) return null;
  try {
    const value2 = JSON.parse(text2);
    return isRecord2(value2) ? value2 : null;
  } catch {
    return null;
  }
}
function textOf2(value2) {
  if (typeof value2 === "string") return value2;
  if (typeof value2 === "number" || typeof value2 === "boolean") return String(value2);
  return "";
}
function numberOf2(value2) {
  if (typeof value2 === "number" && Number.isFinite(value2)) return value2;
  if (typeof value2 === "string" && value2.trim().length > 0) {
    const n = Number(value2);
    if (Number.isFinite(n)) return n;
  }
  return 0;
}
function apiMessage2(json) {
  if (json === null) return "";
  const message = textOf2(json.message);
  return message.length > 0 ? message : textOf2(json.msg);
}
function firstText(json, keys) {
  for (const key of keys) {
    const value2 = textOf2(json[key]);
    if (value2.length > 0) return value2;
  }
  return "";
}
function decodeUrlSafe(text2) {
  try {
    return decodeURIComponent(text2);
  } catch {
    return text2;
  }
}
function joinPath(base2, name) {
  return base2.length > 0 ? base2 + "/" + name : name;
}
function extensionOf(name) {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : "";
}
function isMediaName2(name) {
  return MEDIA_EXTENSIONS.indexOf(extensionOf(name)) >= 0;
}
function formatSize(size) {
  if (!(size > 0)) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value2 = size;
  let index = 0;
  while (value2 >= 1024 && index < units.length - 1) {
    value2 /= 1024;
    index += 1;
  }
  const text2 = value2 >= 100 ? value2.toFixed(0) : value2.toFixed(1).replace(/\.0$/, "");
  return text2 + " " + (units[index] ?? "B");
}
function randomHex2(length) {
  let out = "";
  for (let i = 0; i < length; i += 1) out += Math.floor(Math.random() * 16).toString(16);
  return out;
}
function pickOne(list) {
  const value2 = list[Math.floor(Math.random() * list.length)];
  return value2 ?? "";
}
function shareIdOf2(url) {
  if (typeof url !== "string" || url.length === 0) return null;
  const match = SHARE_LINK_RE3.exec(decodeUrlSafe(url));
  const id = match?.[1] ?? "";
  return id.length > 0 ? id : null;
}
function passcodeOf2(url) {
  const text2 = decodeUrlSafe(url);
  const fromQuery = /[?&#](?:pwd|passcode)=([A-Za-z0-9]+)/i.exec(text2);
  if (fromQuery !== null && fromQuery[1] !== void 0) return fromQuery[1];
  const fromText = /(?:提取码|访问码)\s*[:：=]?\s*([A-Za-z0-9]{4,8})/i.exec(text2);
  return fromText?.[1] ?? "";
}
function normalizeToken(raw) {
  let value2 = raw.trim();
  value2 = value2.replace(/^authorization\s*:\s*/i, "");
  value2 = value2.replace(/^bearer\s+/i, "");
  return value2.trim();
}
function parseCredential(raw) {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return { token: "", login: null };
  if (trimmed.startsWith("{")) {
    const json = parseJson4(trimmed);
    if (json !== null) {
      const data = isRecord2(json.data) ? json.data : null;
      const token = firstText(json, ["token", "access_token", "accessToken", "authorization"]) || (data === null ? "" : firstText(data, ["token", "access_token", "accessToken"]));
      if (token.length > 0) return { token: normalizeToken(token), login: null };
      const account = firstText(json, ["account", "passport", "username"]);
      const password = firstText(json, ["password", "pass", "pwd"]);
      if (account.length > 0 && password.length > 0) {
        return { token: "", login: { account, password } };
      }
      return { token: "", login: null };
    }
  }
  const fromCookie = /(?:^|[;\s,])(?:token|access_token|accessToken|authorization)=([^;\s,]+)/i.exec(
    trimmed
  );
  if (fromCookie !== null && fromCookie[1] !== void 0) {
    return { token: normalizeToken(decodeUrlSafe(fromCookie[1])), login: null };
  }
  return { token: normalizeToken(trimmed), login: null };
}
function tokenExpiry(token) {
  const parts = token.split(".");
  if (parts.length < 3) return null;
  const payload = parts[1] ?? "";
  if (payload.length === 0) return null;
  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - base64.length % 4) % 4);
    const json = parseJson4(base64UrlDecode(padded));
    if (json === null) return null;
    const exp = numberOf2(json.exp);
    return exp > 0 ? exp : null;
  } catch {
    return null;
  }
}
function isExpired(token) {
  const exp = tokenExpiry(token);
  return exp !== null && exp <= Math.floor(Date.now() / 1e3) + 60;
}
function toShareEntry2(raw) {
  if (!isRecord2(raw)) return null;
  const fileId = textOf2(raw.FileId) || textOf2(raw.fileId);
  const name = textOf2(raw.FileName) || textOf2(raw.fileName);
  const s3KeyFlag = textOf2(raw.S3KeyFlag) || textOf2(raw.s3KeyFlag);
  const etag = textOf2(raw.Etag) || textOf2(raw.etag);
  const size = numberOf2(raw.Size ?? raw.size);
  const type = numberOf2(raw.Type ?? raw.type);
  return {
    fileId,
    name,
    s3KeyFlag,
    etag,
    size,
    isDir: type !== 0
  };
}
function encodePlayPayload(payload) {
  return JSON.stringify(payload);
}
function decodePlayPayload3(text2) {
  if (typeof text2 !== "string" || text2.length === 0) return null;
  const json = parseJson4(text2);
  if (json === null) return null;
  return {
    shareKey: textOf2(json.shareKey),
    fileId: textOf2(json.fileId),
    s3KeyFlag: textOf2(json.s3KeyFlag),
    etag: textOf2(json.etag),
    fileName: textOf2(json.fileName),
    size: numberOf2(json.size)
  };
}
function isPasscodeMessage(message) {
  return /提取码|访问码|passcode|密码(?:错误|不正确)/i.test(message);
}
function isAuthMessage(message) {
  return /(?:登录|token|令牌|cookie|凭据).*(?:失效|过期|无效|错误)/i.test(message);
}
function isShareGoneMessage(message) {
  if (message.length === 0) return false;
  if (isAuthMessage(message)) return false;
  return /(?:分享|链接|资源).*(?:失效|过期|不存在|取消|删除)|(?:失效|过期|不存在|取消)/.test(
    message
  );
}
function classifyFailure(code, message, stage, kind, body) {
  if (code === 401 || code === 403 || isAuthMessage(message)) {
    throw panError(6, PROVIDER3, stage, "123 网盘凭据已失效，请重新登录", body);
  }
  if (code === 5103 || code === 5104 || kind === "share" && isShareGoneMessage(message)) {
    throw panError(3, PROVIDER3, stage, "123 分享链接无效或已过期", body);
  }
  if (isPasscodeMessage(message)) {
    throw panError(4, PROVIDER3, stage, "123 分享链接需要提取码", body);
  }
  if (kind === "download") {
    throw panError(
      12,
      PROVIDER3,
      stage,
      message.length > 0 ? "123 获取下载地址失败：" + message : "123 获取下载地址失败",
      body
    );
  }
  throw panError(
    15,
    PROVIDER3,
    stage,
    message.length > 0 ? "123 分享接口异常：" + message : "123 分享接口返回异常",
    body
  );
}
function parseApiResponse(res, stage, kind) {
  const body = typeof res.body === "string" ? res.body : "";
  const json = parseJson4(body);
  const code = json === null ? 0 : numberOf2(json.code);
  const message = apiMessage2(json);
  if (res.status === 401 || res.status === 403 || code === 401 || code === 403) {
    throw panError(6, PROVIDER3, stage, "123 网盘凭据已失效，请重新登录", body);
  }
  if (json !== null && code !== 0 && code !== 200) {
    classifyFailure(code, message, stage, kind, body);
  }
  if (res.status < 200 || res.status >= 300) {
    throw panError(
      kind === "download" ? 12 : 15,
      PROVIDER3,
      stage,
      "123 接口异常：HTTP " + res.status,
      body
    );
  }
  if (body.length === 0) {
    throw panError(15, PROVIDER3, stage, "123 接口返回为空", "");
  }
  if (json === null) {
    throw panError(15, PROVIDER3, stage, "123 接口返回不是 JSON", body);
  }
  return json;
}
async function fetchSharePage(shareKey, sharePwd, parentId, offset, token, stage, headers) {
  const url = SHARE_LIST_API + "?limit=" + PAGE_SIZE3 + "&next=" + offset + "&orderBy=file_name&orderDirection=asc&shareKey=" + encodeURIComponent(shareKey) + "&SharePwd=" + encodeURIComponent(sharePwd) + "&ParentFileId=" + encodeURIComponent(parentId) + "&Page=1";
  const res = await request(url, {
    method: "GET",
    headers,
    followRedirect: true,
    retries: 0
  });
  const json = parseApiResponse(res, stage, "share");
  const data = isRecord2(json.data) ? json.data : null;
  if (data === null) {
    throw panError(15, PROVIDER3, stage, "123 分享接口返回异常", res.body);
  }
  const rawList = Array.isArray(data.InfoList) ? data.InfoList : [];
  const items2 = [];
  for (const raw of rawList) {
    const entry = toShareEntry2(raw);
    if (entry !== null) items2.push(entry);
  }
  return {
    items: items2,
    next: numberOf2(data.Next),
    info: isRecord2(data.Info) ? data.Info : null
  };
}
async function fetchShareInfo(shareKey, sharePwd, token, headers) {
  const firstPage = await fetchSharePage(shareKey, sharePwd, "0", 0, token, "shareInfo", headers);
  return { info: firstPage.info, firstPage };
}
async function listDirectory(shareKey, sharePwd, parentId, token, headers, firstPage) {
  const entries = [];
  let page = firstPage;
  let offset = 0;
  for (let index = 0; index < MAX_PAGES_PER_DIR; index += 1) {
    if (page === void 0) {
      page = await fetchSharePage(shareKey, sharePwd, parentId, offset, token, "listShare", headers);
    }
    for (const entry of page.items) entries.push(entry);
    const count = page.items.length;
    const next = page.next;
    page = void 0;
    if (count < PAGE_SIZE3 || next <= 0 || next === offset) break;
    offset = next;
  }
  return entries;
}
async function collectMedia2(shareKey, sharePwd, token, headers) {
  const shareInfo = await fetchShareInfo(shareKey, sharePwd, token, headers);
  const media = [];
  const queue = [
    { id: "0", path: "", depth: 0, firstPage: shareInfo.firstPage }
  ];
  const visited = /* @__PURE__ */ new Set(["0"]);
  let directories = 0;
  while (queue.length > 0) {
    const task = queue.shift();
    if (task === void 0) break;
    directories += 1;
    if (directories > MAX_DIRECTORIES) break;
    const entries = await listDirectory(
      shareKey,
      sharePwd,
      task.id,
      token,
      headers,
      task.firstPage
    );
    for (const entry of entries) {
      if (entry.isDir) {
        if (task.depth < MAX_DEPTH4 && entry.fileId.length > 0 && !visited.has(entry.fileId)) {
          visited.add(entry.fileId);
          queue.push({
            id: entry.fileId,
            path: joinPath(task.path, entry.name),
            depth: task.depth + 1
          });
        }
        continue;
      }
      if (isMediaName2(entry.name) && media.length < MAX_MEDIA_FILES) {
        media.push({ ...entry, parentPath: task.path });
      }
    }
    if (media.length >= MAX_MEDIA_FILES) break;
  }
  return media;
}
function decodeDownloadUrl(raw) {
  const value2 = raw.trim();
  if (value2.length === 0 || value2.includes("filename")) return value2;
  const queryStart = value2.indexOf("?");
  if (queryStart < 0) return value2;
  let query = value2.slice(queryStart + 1);
  const hashIndex = query.indexOf("#");
  if (hashIndex >= 0) query = query.slice(0, hashIndex);
  const eq = query.indexOf("=");
  if (eq < 0) return value2;
  let encoded = query.slice(eq + 1);
  const amp = encoded.indexOf("&");
  if (amp >= 0) encoded = encoded.slice(0, amp);
  if (encoded.length === 0) return value2;
  const candidates = [encoded, decodeUrlSafe(encoded)];
  for (const candidate of candidates) {
    const normalized = candidate.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
    try {
      const decoded = b64decode(padded);
      if (/^https?:\/\//i.test(decoded)) return decoded;
    } catch {
    }
  }
  return value2;
}
async function registerProxyStream(url, headers) {
  if (url.length === 0) return null;
  const host2 = globalThis.irisHost;
  if (typeof host2?.registerProxyStream !== "function") return null;
  try {
    const local = await host2.registerProxyStream({ url, headers });
    return typeof local === "string" && local.length > 0 ? local : null;
  } catch {
    return null;
  }
}
function createPan123Driver(getCookie) {
  const meta = { key: PROVIDER3, name: "123" };
  const fingerprint = {
    osVersion: pickOne(DEVICE_OS_VERSIONS),
    deviceModel: pickOne(DEVICE_MODELS),
    loginUuid: randomHex2(32)
  };
  let cachedLoginSource = "";
  let cachedLoginToken = "";
  function currentCredential() {
    try {
      const value2 = getCookie();
      return typeof value2 === "string" ? value2 : "";
    } catch {
      return "";
    }
  }
  function apiHeaders2(token) {
    return {
      "User-Agent": UA_BROWSER,
      Authorization: "Bearer " + token
    };
  }
  function downloadHeaders(token) {
    return {
      "Content-Type": "application/json;charset=UTF-8",
      "User-Agent": "123pan/2.5.3(" + fingerprint.osVersion + ";HUAWEI)",
      Authorization: "Bearer " + token,
      "app-version": "76",
      "x-channel": "1007",
      "x-app-version": "2.5.3",
      platform: "android",
      devicetype: fingerprint.deviceModel,
      devicename: "HUAWEI",
      devicemodel: fingerprint.deviceModel,
      osversion: fingerprint.osVersion,
      loginuuid: fingerprint.loginUuid
    };
  }
  async function signIn(login) {
    const res = await request(SIGN_IN_API, {
      method: "POST",
      headers: {
        "App-Version": "43",
        "Content-Type": "application/json",
        Referer: LOGIN_REFERER,
        "User-Agent": UA_LOGIN
      },
      body: JSON.stringify({
        passport: login.account,
        password: login.password,
        remember: true
      }),
      followRedirect: true,
      retries: 0
    });
    if (res.status === 401 || res.status === 403) {
      throw panError(6, PROVIDER3, "login", "123 登录失败：账号或密码无效", "");
    }
    const json = parseJson4(res.body);
    const data = json !== null && isRecord2(json.data) ? json.data : null;
    const token = data === null ? "" : normalizeToken(textOf2(data.token));
    if (token.length === 0) {
      const message = apiMessage2(json);
      throw panError(
        6,
        PROVIDER3,
        "login",
        "123 登录失败" + (message.length > 0 ? "：" + message : ""),
        ""
      );
    }
    return token;
  }
  async function accessToken() {
    const raw = currentCredential().trim();
    if (raw.length === 0) {
      throw panError(
        5,
        PROVIDER3,
        "login",
        "还没有配置 123 网盘凭据，请先去配置中心登录 123 网盘"
      );
    }
    const credential = parseCredential(raw);
    if (credential.token.length > 0) {
      if (isExpired(credential.token)) {
        throw panError(6, PROVIDER3, "login", "123 网盘凭据已过期，请重新登录");
      }
      return credential.token;
    }
    if (credential.login === null) {
      throw panError(5, PROVIDER3, "login", "123 网盘凭据格式不正确，请重新配置");
    }
    if (cachedLoginSource === raw && cachedLoginToken.length > 0 && !isExpired(cachedLoginToken)) {
      return cachedLoginToken;
    }
    const token = await signIn(credential.login);
    cachedLoginSource = raw;
    cachedLoginToken = token;
    return token;
  }
  async function fetchDownloadUrl2(payload, token) {
    const res = await request(SHARE_DOWNLOAD_API, {
      method: "POST",
      headers: downloadHeaders(token),
      body: JSON.stringify({
        ShareKey: payload.shareKey,
        FileID: payload.fileId,
        S3KeyFlag: payload.s3KeyFlag,
        Size: payload.size,
        Etag: payload.etag
      }),
      followRedirect: true,
      retries: 0
    });
    const json = parseApiResponse(res, "download", "download");
    const data = isRecord2(json.data) ? json.data : null;
    const rawUrl = data === null ? "" : textOf2(data.DownloadURL) || textOf2(data.downloadURL) || textOf2(data.downloadUrl);
    if (rawUrl.length === 0) {
      const message = apiMessage2(json);
      throw panError(
        12,
        PROVIDER3,
        "download",
        message.length > 0 ? "123 下载地址为空：" + message : "123 下载地址为空",
        res.body
      );
    }
    const url = decodeDownloadUrl(rawUrl);
    if (url.length === 0) {
      throw panError(12, PROVIDER3, "download", "123 下载地址为空", res.body);
    }
    return url;
  }
  function match(url) {
    return shareIdOf2(url) !== null;
  }
  function share(url) {
    const shareId = shareIdOf2(url);
    if (shareId === null) {
      throw panError(2, PROVIDER3, "parse", "不是有效的 123 网盘分享链接");
    }
    return makeShare(PROVIDER3, url, shareId, passcodeOf2(url));
  }
  async function requestShare(req) {
    const shareKey = (req.c ?? "").trim() || shareIdOf2(req.b ?? "");
    if (shareKey === null || shareKey.length === 0) {
      throw panError(2, PROVIDER3, "parse", "不是有效的 123 网盘分享链接");
    }
    const token = await accessToken();
    const headers = apiHeaders2(token);
    const media = await collectMedia2(shareKey, (req.d ?? "").trim(), token, headers);
    if (media.length === 0) {
      throw panError(14, PROVIDER3, "resolveShare", "123 分享中没有可播放的媒体文件", "");
    }
    const files = media.map((entry) => {
      const payload = {
        shareKey,
        fileId: entry.fileId,
        s3KeyFlag: entry.s3KeyFlag,
        etag: entry.etag,
        fileName: entry.name,
        size: entry.size
      };
      const prefix = entry.size > 0 ? "[" + formatSize(entry.size) + "]" : "";
      const suffix = entry.parentPath.length > 0 ? "【" + entry.parentPath + "】" : "";
      return {
        a: entry.fileId,
        b: prefix + entry.name + suffix,
        c: entry.size,
        d: encodePlayPayload(payload)
      };
    });
    return { provider: req.a.length > 0 ? req.a : PROVIDER3, files };
  }
  async function parse(token) {
    const payload = decodePlayPayload3(token.b ?? "");
    if (payload === null || payload.fileId.length === 0 || payload.shareKey.length === 0) {
      throw panError(11, PROVIDER3, "resolvePlay", "123 播放参数无效", "");
    }
    const access = await accessToken();
    const downloadUrl = await fetchDownloadUrl2(payload, access);
    const streamHeaders = apiHeaders2(access);
    const local = await registerProxyStream(downloadUrl, streamHeaders);
    const fileName = payload.fileName.length > 0 ? payload.fileName : token.d ?? "";
    const type = fileName.toLowerCase().endsWith(".iso") ? "video/x-iso" : "";
    if (local !== null) return { url: local, type, headers: {} };
    return { url: downloadUrl, type, headers: streamHeaders };
  }
  return definePanDriver({
    id: () => PROVIDER3,
    match,
    share,
    request: requestShare,
    parse,
    credential: () => null,
    meta: () => meta
  });
}

// src/engine/sites/_bases/pan/drivers/pan115.ts
init_net();

// src/engine/sites/_bases/pan/drivers/loadnima.ts
init_log();
var KEY_SALT = "woshini8";
var IV_DECODE = "Wexfnwshinidieha";
function dayStamp() {
  const d = /* @__PURE__ */ new Date();
  const y = String(d.getFullYear());
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return y + m + day;
}
function loadNiMaDecode(cipher) {
  const crypto2 = getHost().crypto;
  return crypto2.aesDecrypt({
    data: cipher.trim(),
    key: dayStamp() + KEY_SALT,
    iv: IV_DECODE,
    mode: "cbc",
    padding: "pkcs7",
    input: "base64",
    output: "utf8",
    keyEncoding: "utf8",
    ivEncoding: "utf8"
  });
}

// src/engine/sites/_bases/pan/drivers/pan115.ts
var LIST_API = "https://115cdn.com/webapi/share/snap";
var DOWNURL_API = "https://proapi.115.com/app/share/downurl";
var RELAY_SITE = "http://103.36.222.35:9595/wexfnwshinidie";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/111.0.0.0 Safari/537.36  115Browser/26.0.7.2";
var LINK_RE = /https?:\/\/(?:[^/]+\.)?(?:115\.com|115cdn\.com|115vod\.com|anxia\.com)(?:\/|$)/i;
var CODE_RE = /\/s\/([A-Za-z0-9_-]+)/i;
var PWD_QUERY_RE = /[?&#](?:password|pwd|passcode|receive_code)=([A-Za-z0-9]+)/i;
var PWD_TEXT_RE = /(?:提取码|访问码|密码)\s*[:：]?\s*([A-Za-z0-9]{4,8})/i;
var PAGE_SIZE4 = 40;
var MAX_PAGES4 = 50;
var MAX_DEPTH5 = 3;
var VIDEO_SUFFIXES2 = [
  ".mp4",
  ".mkv",
  ".mov",
  ".ts",
  ".m2ts",
  ".m4v",
  ".avi",
  ".flv",
  ".wmv",
  ".webm",
  ".rmvb",
  ".iso"
];
var META = { key: "pan115", name: "115" };
function isEmpty4(v) {
  return v === null || v === void 0 || v.length === 0;
}
function parseJson5(text2) {
  if (!text2) return null;
  try {
    const v = JSON.parse(text2);
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}
function jstr4(o, key, fallback = "") {
  if (!o) return fallback;
  const v = o[key];
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  return fallback;
}
function jnum(o, key, fallback = 0) {
  if (!o) return fallback;
  const v = o[key];
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim().length > 0) {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}
function jarr4(o, key) {
  if (!o) return [];
  const v = o[key];
  if (!Array.isArray(v)) return [];
  return v.filter((x) => x !== null && typeof x === "object" && !Array.isArray(x));
}
function jobj4(o, key) {
  if (!o) return null;
  const v = o[key];
  return v !== null && typeof v === "object" && !Array.isArray(v) ? v : null;
}
function isVideoName(name) {
  const n = name.toLowerCase();
  return VIDEO_SUFFIXES2.some((s) => n.endsWith(s));
}
function formatSize2(size) {
  if (!Number.isFinite(size) || size <= 0) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let v = size;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v >= 100 ? v.toFixed(0) : v.toFixed(1)}${units[i]}`;
}
function displayName(size, name) {
  const s = formatSize2(size);
  return s ? `[${s}]${name}` : name;
}
function getHeaders(cookie) {
  return {
    "User-Agent": UA,
    Referer: "https://115.com",
    Origin: "https://115.com",
    Cookie: cookie
  };
}
function postHeaders(cookie) {
  return {
    "User-Agent": UA,
    Cookie: cookie,
    "Content-Type": "application/x-www-form-urlencoded"
  };
}
async function clearMyReceive(cookie) {
  try {
    const listRes = await request(
      "https://webapi.115.com/files?aid=1&cid=0&o=user_ptime&asc=0&offset=0&show_dir=1&limit=40&code=&scid=&snap=0&natsort=1&record_open_time=1&count_folders=1&type=&source=&format=json&star=&is_share=&suffix=&custom_order=&fc_mix=&is_q=",
      { headers: getHeaders(cookie) }
    );
    const list = jarr4(parseJson5(listRes.body), "data");
    for (const item of list) {
      if (jstr4(item, "n") !== "我的接收") continue;
      const cid = jstr4(item, "cid");
      if (isEmpty4(cid)) continue;
      const innerRes = await request(
        "https://aps.115.com/natsort/files.php?aid=1&cid=" + encodeURIComponent(cid) + "&o=user_ptime&asc=0&offset=0&show_dir=1&limit=40&code=&scid=&snap=0&natsort=1&record_open_time=1&count_folders=1&type=&source=&format=json&star=&is_share=&suffix=&custom_order=&fc_mix=&is_q=",
        { headers: getHeaders(cookie) }
      );
      const innerList = jarr4(parseJson5(innerRes.body), "data");
      const fids = [];
      for (const row of innerList) {
        const fid = "fid" in row ? jstr4(row, "fid") : jstr4(row, "cid");
        if (!isEmpty4(fid)) fids.push(fid);
      }
      if (fids.length === 0) continue;
      await request("https://webapi.115.com/rb/delete", {
        method: "POST",
        headers: postHeaders(cookie),
        body: "fid[0]=" + encodeURIComponent(fids.join(","))
      });
    }
  } catch {
  }
}
function extractPlayUrl(text2) {
  const j = parseJson5(text2);
  if (!j) return "";
  if ("url" in j) {
    const u = j["url"];
    if (typeof u === "string" && u.length > 0) return u;
    if (u !== null && typeof u === "object" && !Array.isArray(u)) {
      const inner3 = u["url"];
      if (typeof inner3 === "string" && inner3.length > 0) return inner3;
    }
  }
  for (const key of Object.keys(j)) {
    const v = j[key];
    if (v === null || typeof v !== "object" || Array.isArray(v)) continue;
    const inner3 = v["url"];
    if (inner3 === null || typeof inner3 !== "object" || Array.isArray(inner3)) continue;
    const u = inner3["url"];
    if (typeof u === "string" && u.length > 0) return u;
  }
  return "";
}
function playMime(fileName) {
  const n = fileName.toLowerCase();
  if (n.endsWith(".iso")) return "video/x-iso";
  if (n.endsWith(".ts") || n.endsWith(".m2ts")) return "video/mp2t";
  return "";
}
function createPan115Driver(getCookie) {
  function cookieText() {
    return (getCookie() ?? "").trim();
  }
  function id() {
    return "pan115";
  }
  function match(url) {
    return typeof url === "string" && LINK_RE.test(url);
  }
  function share(url) {
    const text2 = typeof url === "string" ? url.trim() : "";
    const code = CODE_RE.exec(text2);
    if (!LINK_RE.test(text2) || code === null) {
      throw panError(2, "pan115", "parse", "115分享链接格式不正确");
    }
    const pwd = PWD_QUERY_RE.exec(text2) ?? PWD_TEXT_RE.exec(text2);
    const pass = pwd !== null ? pwd[1] ?? "" : "";
    return makeShare("pan115", text2, code[1] ?? "", pass);
  }
  async function listShare(req) {
    const shareCode = req.c;
    const receiveCode = req.d;
    if (isEmpty4(shareCode)) {
      throw panError(2, "pan115", "resolveShare", "115 分享码为空");
    }
    const cookie = cookieText();
    if (isEmpty4(cookie)) {
      throw panError(6, "pan115", "resolveShare", "115 Cookie 未配置或已失效");
    }
    const files = [];
    const visited = /* @__PURE__ */ new Set();
    async function walk(cid, depth) {
      if (depth > MAX_DEPTH5) return;
      if (visited.has(cid)) return;
      visited.add(cid);
      for (let page = 0; page < MAX_PAGES4; page++) {
        const url = LIST_API + "?share_code=" + encodeURIComponent(shareCode) + "&offset=" + String(page * PAGE_SIZE4) + "&limit=" + String(PAGE_SIZE4) + "&asc=1&o=file_name&receive_code=" + encodeURIComponent(receiveCode) + "&cid=" + encodeURIComponent(cid);
        const res = await request(url, { headers: getHeaders(cookie) });
        const json = parseJson5(res.body);
        if (json === null) {
          throw panError(15, "pan115", "list", "115 分享列表解析失败", res.body);
        }
        if (json["state"] !== true) {
          const msg = jstr4(json, "error") || jstr4(json, "msg");
          throw panError(3, "pan115", "list", "115 分享列表获取失败: " + msg);
        }
        const list = jarr4(jobj4(json, "data"), "list");
        for (const item of list) {
          const name = jstr4(item, "n");
          if ("fid" in item) {
            const fid = jstr4(item, "fid");
            if (isEmpty4(fid) || isEmpty4(name) || !isVideoName(name)) continue;
            const size = jnum(item, "s");
            files.push({
              a: fid,
              b: displayName(size, name),
              c: size,
              d: JSON.stringify({ shareCode, receiveCode, fileId: fid, fileName: name })
            });
          } else if ("cid" in item) {
            const child = jstr4(item, "cid");
            if (!isEmpty4(child)) await walk(child, depth + 1);
          }
        }
        if (list.length < PAGE_SIZE4) break;
      }
    }
    await walk("0", 0);
    return files;
  }
  async function requestShare(req) {
    try {
      const files = await listShare(req);
      if (files.length === 0) {
        throw panError(14, "pan115", "resolveShare", "115 分享中没有可播放的媒体文件");
      }
      return { provider: req.a, files };
    } catch (err) {
      if (err instanceof PanError2) throw err;
      throw panError(
        15,
        "pan115",
        "resolveShare",
        "115 分享解析失败: " + (err instanceof Error ? err.message : String(err))
      );
    }
  }
  async function parsePlay(token) {
    const payload = parseJson5(token.b);
    const shareCode = jstr4(payload, "shareCode");
    const receiveCode = jstr4(payload, "receiveCode");
    const fileId = jstr4(payload, "fileId");
    const fileName = jstr4(payload, "fileName") || token.d || "";
    if (isEmpty4(shareCode) || isEmpty4(fileId)) {
      throw panError(11, "pan115", "resolvePlay", "115播放参数无效");
    }
    const cookie = cookieText();
    if (isEmpty4(cookie)) {
      throw panError(6, "pan115", "resolvePlay", "115 Cookie 未配置或已失效");
    }
    void clearMyReceive(cookie);
    const jx1Query = JSON.stringify({
      share_code: shareCode,
      receive_code: receiveCode,
      file_id: fileId
    });
    const jx1Res = await request(RELAY_SITE + "/115pan/jx1.php?data=" + encodeURIComponent(jx1Query), {
      headers: getHeaders(cookie)
    });
    const jx1Body = (jx1Res.body ?? "").trim();
    if (isEmpty4(jx1Body)) throw panError(11, "pan115", "jx1", "115 jx1 返回为空");
    let reqData = "";
    try {
      reqData = loadNiMaDecode(jx1Body);
    } catch {
      reqData = "";
    }
    if (isEmpty4(reqData)) throw panError(11, "pan115", "jx1", "115 jx1 解密失败");
    const downRes = await request(DOWNURL_API + "?t=" + String(Math.floor(Date.now() / 1e3)), {
      method: "POST",
      headers: postHeaders(cookie),
      body: "data=" + encodeURIComponent(reqData)
    });
    const downJson = parseJson5(downRes.body);
    if (downJson === null) {
      throw panError(15, "pan115", "downurl", "115 下载信息解析失败", downRes.body);
    }
    if (downJson["state"] !== true) {
      const msg = jstr4(downJson, "error") || jstr4(downJson, "msg");
      throw panError(11, "pan115", "downurl", "115 获取下载信息失败: " + msg);
    }
    const encData = jstr4(downJson, "data");
    if (isEmpty4(encData)) throw panError(11, "pan115", "downurl", "115 下载信息为空");
    const jx2Res = await request(RELAY_SITE + "/115pan/jx2.php", {
      method: "POST",
      headers: postHeaders(cookie),
      body: "data=" + encodeURIComponent(encData)
    });
    const jx2Body = (jx2Res.body ?? "").trim();
    if (isEmpty4(jx2Body)) throw panError(11, "pan115", "jx2", "115 播放地址为空");
    let finalText = "";
    try {
      finalText = loadNiMaDecode(jx2Body);
    } catch {
      finalText = "";
    }
    const url = extractPlayUrl(finalText);
    if (isEmpty4(url)) throw panError(11, "pan115", "jx2", "115 播放地址为空");
    const headers = getHeaders(cookie);
    const setCookies = downRes.setCookies ?? [];
    const firstCookie = setCookies[0] ?? "";
    if (firstCookie.length > 0) {
      const extra = firstCookie.split(";")[0] ?? "";
      if (!isEmpty4(extra)) headers["Cookie"] = cookie + ";" + extra;
    }
    return { url, type: playMime(fileName), headers };
  }
  function credential() {
    return null;
  }
  return {
    id,
    match,
    share,
    request: requestShare,
    parse: parsePlay,
    credential,
    meta: () => META
  };
}

// src/engine/sites/_bases/pan/drivers/pan139.ts
init_net();
init_log();
var PROVIDER4 = "pan139";
var CREDS_ID = "p139";
var SHARE_LIST_URL = "https://share-kd-njs.yun.139.com/yun-share/richlifeApp/devapp/IOutLink/getOutLinkInfoV6";
var CONTENT_INFO_URL = "https://share-kd-njs.yun.139.com/yun-share/richlifeApp/devapp/IOutLink/getContentInfoFromOutLink";
var ORIGINAL_URL = "https://share-kd-njs.yun.139.com/yun-share/richlifeApp/devapp/IOutLink/dlFromOutLinkV3";
var REFRESH_URL = "https://user-njs.yun.139.com/user/auth/refreshToken";
var SHARE_LINK_RE4 = /https?:\/\/(?:(?:yun\.|caiyun\.)?139\.com\/(?:shareweb\/#\/w\/i\/|w\/i\/|m\/i\?(?:linkID=)?|(?:w|p)\/i\/)([a-zA-Z0-9_-]+)|share-kd-njs\.yun\.139\.com\/[^\s<>'"\]\[()（）。，；、*]*?(?:linkID=|\/(?:w|p)\/i\/)([a-zA-Z0-9_-]+))/i;
var PASSWORD_RE = /(?:提取码|访问码|密码|pwd|pass(?:code)?)\s*[:：=]?\s*([a-zA-Z0-9]{4})/i;
var ENCRYPTED_SHARE_RE = /ydyp_([a-f0-9]+)/i;
var VIDEO_NAME_RE = /\.(mp4|mkv|avi|mov|wmv|flv|webm|m4v|ts|m2ts|iso|mpg|mpeg|rmvb)$/;
var LIST_PAGE_SIZE2 = 200;
var MAX_PAGES5 = 50;
var MAX_DEPTH6 = 4;
var EXPIRY_SKEW_MS = 3e5;
var PLAYBACK_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/111.0.0.0 Safari/537.36 115Browser/26.0.7.2";
var PLAYBACK_REFERER = "https://yun.139.com/";
var DEVICE_MODELS2 = [
  ["OPPO", "PMT110", "android 16", "1080X2252"],
  ["OPPO", "PKH110", "android 15", "1240X2772"],
  ["OPPO", "PHZ110", "android 14", "1080X2412"],
  ["vivo", "V2303A", "android 15", "1260X2800"],
  ["vivo", "V2324A", "android 14", "1260X2800"],
  ["iQOO", "V2304A", "android 14", "1260X2800"],
  ["Xiaomi", "2211133C", "android 14", "1220X2712"],
  ["Xiaomi", "23116PN5BC", "android 15", "1440X3200"],
  ["Redmi", "23078RKD5C", "android 14", "1220X2712"],
  ["HONOR", "PGT-AN10", "android 14", "1312X2848"],
  ["HONOR", "BVL-AN16", "android 15", "1280X2800"],
  ["HUAWEI", "BRA-AL00", "android 12", "1260X2800"],
  ["OnePlus", "PJD110", "android 15", "1240X2772"],
  ["realme", "RMX3708", "android 14", "1240X2772"],
  ["Meizu", "M2392", "android 14", "1080X2400"],
  ["ZTE", "A2024P", "android 13", "1116X2480"]
];
function isEmpty5(value2) {
  return value2 === null || value2 === void 0 || value2.length === 0;
}
function parseJson6(text2) {
  if (text2 === null || text2 === void 0 || text2.length === 0) return null;
  try {
    const value2 = JSON.parse(text2);
    return value2 !== null && typeof value2 === "object" && !Array.isArray(value2) ? value2 : null;
  } catch {
    return null;
  }
}
function jstr5(o, key, fallback = "") {
  if (o === null) return fallback;
  const v = o[key];
  if (v === void 0 || v === null) return fallback;
  return typeof v === "string" ? v : String(v);
}
function jlong4(o, key, fallback = 0) {
  if (o === null) return fallback;
  const v = o[key];
  if (typeof v === "number" && Number.isFinite(v)) return Math.trunc(v);
  if (typeof v === "string" && v.trim().length > 0) {
    const n = Number(v);
    if (Number.isFinite(n)) return Math.trunc(n);
  }
  return fallback;
}
function jbool2(o, key, fallback = false) {
  if (o === null) return fallback;
  const v = o[key];
  if (typeof v === "boolean") return v;
  if (typeof v === "string") {
    const lower = v.toLowerCase();
    if (lower === "true") return true;
    if (lower === "false") return false;
  }
  return fallback;
}
function jobj5(o, key) {
  if (o === null) return null;
  const v = o[key];
  return v !== null && v !== void 0 && typeof v === "object" && !Array.isArray(v) ? v : null;
}
function jarr5(o, key) {
  if (o === null) return null;
  const v = o[key];
  return Array.isArray(v) ? v : null;
}
function at4(list, index) {
  if (list === null) return null;
  const v = list[index];
  return v !== null && v !== void 0 && typeof v === "object" && !Array.isArray(v) ? v : null;
}
function cleanValue(o, key) {
  if (o === null || o[key] === void 0 || o[key] === null) return "";
  const text2 = String(o[key]).trim();
  const lower = text2.toLowerCase();
  return lower === "null" || lower === "undefined" ? "" : text2;
}
function firstNonEmpty(o, keys) {
  for (const key of keys) {
    const value2 = cleanValue(o, key);
    if (!isEmpty5(value2)) return value2;
  }
  return "";
}
function errorText(err) {
  if (err instanceof Error) return isEmpty5(err.message) ? err.name : err.message;
  return String(err);
}
function base64EncodeText(text2) {
  try {
    return getHost().crypto.base64Encode(text2);
  } catch {
    return "";
  }
}
function decodeBase64Url(text2) {
  try {
    const normalized = text2.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
    return getHost().crypto.base64Decode(padded);
  } catch {
    return "";
  }
}
function compareNatural(a, b) {
  const s1 = a === null ? "" : a;
  const s2 = b === null ? "" : b;
  let i = 0;
  let j = 0;
  while (i < s1.length && j < s2.length) {
    const c1 = s1.charAt(i);
    const c2 = s2.charAt(j);
    const d1 = c1 >= "0" && c1 <= "9";
    const d2 = c2 >= "0" && c2 <= "9";
    if (d1 && d2) {
      let n1 = 0;
      while (i < s1.length && s1.charAt(i) >= "0" && s1.charAt(i) <= "9") {
        n1 = n1 * 10 + (s1.charCodeAt(i) - 48);
        i += 1;
      }
      let n2 = 0;
      while (j < s2.length && s2.charAt(j) >= "0" && s2.charAt(j) <= "9") {
        n2 = n2 * 10 + (s2.charCodeAt(j) - 48);
        j += 1;
      }
      if (n1 !== n2) return n1 < n2 ? -1 : 1;
      continue;
    }
    const diff = c1.toLowerCase().charCodeAt(0) - c2.toLowerCase().charCodeAt(0);
    if (diff !== 0) return diff;
    i += 1;
    j += 1;
  }
  return s1.length - s2.length;
}
function sizePrefix3(size) {
  if (size <= 0) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value2 = size;
  let unit = 0;
  while (value2 >= 1024 && unit < units.length - 1) {
    value2 /= 1024;
    unit += 1;
  }
  return "[" + value2.toFixed(1) + (units[unit] ?? "B") + "]";
}
function randomHex3(count, upper) {
  let out = "";
  for (let i = 0; i < count; i += 1) {
    const hex = Math.floor(Math.random() * 256).toString(16).padStart(2, "0");
    out += upper ? hex.toUpperCase() : hex;
  }
  return out;
}
function parseDevice(text2) {
  if (isEmpty5(text2)) return null;
  const o = parseJson6(text2);
  if (o === null) return null;
  return {
    brand: jstr5(o, "brand"),
    model: jstr5(o, "model"),
    os: jstr5(o, "os"),
    screen: jstr5(o, "screen"),
    deviceId: jstr5(o, "deviceId"),
    deviceInfo: jstr5(o, "deviceInfo"),
    userAgent: jstr5(o, "userAgent"),
    createdAt: jlong4(o, "createdAt")
  };
}
function isCompleteDevice(device) {
  return device !== null && !isEmpty5(device.deviceInfo) && !isEmpty5(device.userAgent);
}
function generateDevice() {
  const row = DEVICE_MODELS2[Math.floor(Math.random() * DEVICE_MODELS2.length)];
  const brand = row === void 0 ? "OPPO" : row[0];
  const model = row === void 0 ? "PMT110" : row[1];
  const os2 = row === void 0 ? "android 16" : row[2];
  const screen = row === void 0 ? "1080X2252" : row[3];
  const deviceId = randomHex3(16, true);
  const deviceInfo = "1|127.0.0.1|1|13.1.0|" + brand + "|" + model + "|" + deviceId + "|02-00-00-00-00-00|" + os2 + "|" + screen + "|zh||||000|0|";
  const userAgent = "android|" + model + "|" + os2 + "|mCloud13.1.0-000";
  return { brand, model, os: os2, screen, deviceId, deviceInfo, userAgent, createdAt: Date.now() };
}
function parseSession(text2) {
  if (isEmpty5(text2)) return null;
  const o = parseJson6(text2);
  if (o === null) return null;
  return {
    account: jstr5(o, "account"),
    phone: jstr5(o, "phone"),
    userDomainId: jstr5(o, "userDomainId"),
    token: jstr5(o, "token"),
    authorization: jstr5(o, "authorization"),
    savedAt: jlong4(o, "savedAt"),
    refreshedAt: jlong4(o, "refreshedAt"),
    tokenExpireTime: jlong4(o, "tokenExpireTime")
  };
}
function isUsableSession(session) {
  return session !== null && !isEmpty5(session.authorization) && !isEmpty5(session.userDomainId);
}
function serializeSession(session) {
  return JSON.stringify({
    account: session.account,
    phone: session.phone,
    userDomainId: session.userDomainId,
    token: session.token,
    authorization: session.authorization,
    savedAt: session.savedAt,
    refreshedAt: session.refreshedAt,
    tokenExpireTime: session.tokenExpireTime
  });
}
function buildSession(account, phone, token, userDomainId, serviceTicket) {
  const resolvedAccount = isEmpty5(account) ? phone : account;
  const ticket = isEmpty5(serviceTicket) ? resolvedAccount : serviceTicket;
  return {
    account: resolvedAccount,
    phone,
    userDomainId,
    token,
    authorization: "Basic " + base64EncodeText("mobile:" + ticket + ":" + token),
    savedAt: Date.now(),
    refreshedAt: 0,
    tokenExpireTime: 0
  };
}
function tokenExpiry2(token) {
  const pipeParts = token.split("|");
  if (pipeParts.length >= 4) {
    let value2 = Number(pipeParts[3] ?? "0");
    if (!Number.isFinite(value2)) value2 = 0;
    if (value2 < 1e11) value2 *= 1e3;
    return value2;
  }
  const jwtParts = token.split(".");
  if (jwtParts.length >= 2) {
    const payload = parseJson6(decodeBase64Url(jwtParts[1] ?? ""));
    return jlong4(payload, "exp") * 1e3;
  }
  return 0;
}
function isSessionExpired(session) {
  let expiry = session.tokenExpireTime;
  if (expiry <= 0) {
    expiry = tokenExpiry2(session.token);
  } else if (expiry <= 1e9) {
    const base2 = session.refreshedAt > 0 ? session.refreshedAt : session.savedAt;
    expiry = base2 > 0 ? expiry * 1e3 + base2 : tokenExpiry2(session.token);
  } else if (expiry < 1e11) {
    expiry *= 1e3;
  }
  return expiry > 0 && expiry <= Date.now() + EXPIRY_SKEW_MS;
}
function deviceHeaders(device) {
  return {
    "x-NationCode": "+86",
    "x-yun-net-type": "1",
    "x-yun-user-agent": device.userAgent,
    Connection: "keep-alive",
    "x-NetType": "1",
    "x-DeviceInfo": device.deviceInfo,
    "x-yun-client-info": device.deviceInfo,
    "x-yun-app-channel": "10000023",
    "x-huawei-channelSrc": "10000023",
    "Content-Type": "application/json; charset=utf-8",
    "x-MM-Source": "000",
    "Accept-Language": "zh-CN",
    "x-SvcType": "1"
  };
}
function refreshHeaders(device, session) {
  return {
    "Content-Type": "application/json; charset=UTF-8",
    "x-yun-api-version": "v1",
    "x-yun-net-type": "1",
    "x-yun-client-info": device.deviceInfo,
    "x-yun-svc-type": "1",
    "x-yun-module-type": "100",
    "x-yun-device-id": device.deviceInfo,
    "x-yun-user-agent": device.userAgent,
    "x-yun-app-channel": "10000023",
    "Accept-Language": "zh-CN",
    "x-yun-uni": session.userDomainId,
    Authorization: session.authorization
  };
}
function withSession(headers, session) {
  if (!isUsableSession(session)) return headers;
  return {
    ...headers,
    "x-yun-uni": session.userDomainId,
    Authorization: session.authorization
  };
}
function pan139Error(code, stage, message, detail23 = "") {
  return panError(
    code,
    PROVIDER4,
    stage,
    message,
    detail23.length > 300 ? detail23.slice(0, 300) : detail23
  );
}
function ensureBusinessOk(code, stage, json) {
  let key = "resultCode";
  if (json[key] === void 0) {
    key = "code";
    if (json[key] === void 0) key = "status";
  }
  const status = jstr5(json, key);
  if (status === "0" || status === "0000" || status === "200") return;
  const message = firstNonEmpty(json, ["desc", "message", "msg"]);
  throw pan139Error(
    code,
    stage,
    stage + "失败：" + (isEmpty5(status) ? "未知" : status) + "，" + (isEmpty5(message) ? "未知错误" : message),
    JSON.stringify(json)
  );
}
function createPan139Driver(getCreds) {
  let cachedDevice = null;
  let cachedDeviceSource = "";
  let cachedSession = null;
  let cachedSessionSource = "";
  function creds2() {
    try {
      const value2 = getCreds();
      if (value2 !== null && typeof value2 === "object") return value2;
    } catch {
    }
    return {};
  }
  function device() {
    const raw = creds2().device ?? "";
    if (cachedDevice !== null && raw === cachedDeviceSource) return cachedDevice;
    const stored = parseDevice(raw);
    if (isCompleteDevice(stored)) {
      cachedDevice = stored;
      cachedDeviceSource = raw;
      return stored;
    }
    const created = generateDevice();
    persistPanCreds(CREDS_ID, { device: JSON.stringify(created) });
    cachedDevice = created;
    cachedDeviceSource = creds2().device ?? "";
    return created;
  }
  function currentSession() {
    const raw = creds2().session ?? "";
    if (cachedSession !== null && raw === cachedSessionSource) return cachedSession;
    const parsed = parseSession(raw);
    cachedSession = parsed;
    cachedSessionSource = raw;
    return parsed;
  }
  function saveSession(session) {
    persistPanCreds(CREDS_ID, {
      session: serializeSession(session),
      cookie: session.authorization,
      user: session.account
    });
    cachedSession = session;
    cachedSessionSource = creds2().session ?? "";
  }
  async function postJson4(url, body, headers, label) {
    const res = await request(url, {
      method: "POST",
      headers,
      body,
      followRedirect: true
    });
    if (res.status >= 200 && res.status < 300) {
      if (isEmpty5(res.body)) throw new Error(label + "返回为空");
      const parsed = parseJson6(res.body);
      if (parsed === null) throw new Error(label + "返回为空");
      return parsed;
    }
    throw new Error(label + "请求失败：" + res.status);
  }
  async function refreshSession(session) {
    return await withSingleFlight("pan139:refresh", async () => {
      const json = await postJson4(
        REFRESH_URL,
        JSON.stringify({ clientType: "414" }),
        refreshHeaders(device(), session),
        "移动云盘刷新登录"
      );
      const data = jobj5(json, "data");
      const token = data === null ? "" : jstr5(data, "token");
      if (!jbool2(json, "success") || isEmpty5(token)) {
        throw new Error(
          jstr5(json, "message", "移动云盘刷新登录失败：" + jstr5(json, "code", "未知错误"))
        );
      }
      const next = buildSession(
        session.account,
        session.phone,
        token,
        session.userDomainId,
        session.account
      );
      next.refreshedAt = Date.now();
      next.tokenExpireTime = data === null ? 0 : jlong4(data, "expireTime");
      saveSession(next);
      return next;
    });
  }
  async function ensureSession4() {
    const session = currentSession();
    if (!isUsableSession(session)) {
      throw new Error("请先在配置中心登录移动云盘");
    }
    if (!isSessionExpired(session)) return session;
    const again = currentSession();
    if (!isUsableSession(again)) {
      throw new Error("移动云盘登录已失效，请重新登录");
    }
    if (!isSessionExpired(again)) return again;
    return await refreshSession(again);
  }
  async function fetchSharePage2(linkId, passcode, parentPath, offset) {
    try {
      const body = JSON.stringify({
        getOutLinkInfoReq: {
          account: "",
          bNum: 1,
          caSrt: offset,
          coSrt: offset,
          eNum: LIST_PAGE_SIZE2,
          isPasswd: isEmpty5(passcode) ? 0 : 1,
          linkCodeType: 0,
          passwd: passcode,
          linkID: linkId,
          pCaID: isEmpty5(parentPath) ? "root" : parentPath,
          srtDr: 1
        }
      });
      const json = await postJson4(
        SHARE_LIST_URL,
        body,
        deviceHeaders(device()),
        "移动分享列表"
      );
      ensureBusinessOk(3, "移动分享列表", json);
      const data = jobj5(json, "data");
      if (data !== null) return data;
      throw pan139Error(15, "listShare", "移动分享目录数据为空", JSON.stringify(json));
    } catch (err) {
      if (err instanceof PanError2) throw err;
      throw pan139Error(15, "listShare", "移动分享目录读取失败: " + errorText(err), "");
    }
  }
  async function collectMedia3(shareCode, passCode, path3, displayPath, depth, out, seenFiles, seenDirs) {
    if (depth > MAX_DEPTH6) return;
    if (!seenDirs.add(path3)) return;
    const dirs = [];
    const listedDirs = /* @__PURE__ */ new Set();
    for (let page = 0; page < MAX_PAGES5; page += 1) {
      const offset = page * LIST_PAGE_SIZE2;
      const data = await fetchSharePage2(shareCode, passCode, path3, offset);
      const coList = jarr5(data, "coLst");
      const caList = jarr5(data, "caLst");
      for (let i = 0; coList !== null && i < coList.length; i += 1) {
        const item = at4(coList, i);
        if (item === null) continue;
        const name = jstr5(item, "coName");
        if (!VIDEO_NAME_RE.test(name.toLowerCase())) continue;
        const entry = {
          contentId: jstr5(item, "coID"),
          path: jstr5(item, "path"),
          fileName: name,
          displayPath,
          fastUrl: firstNonEmpty(item, [
            "presentUURL",
            "presentHURL",
            "presentURL",
            "presentLURL"
          ]),
          size: jlong4(item, "coSize")
        };
        const key = isEmpty5(entry.path) ? entry.contentId : entry.path;
        if (!isEmpty5(key) && seenFiles.add(key)) out.push(entry);
      }
      for (let i = 0; caList !== null && i < caList.length; i += 1) {
        const item = at4(caList, i);
        if (item === null) continue;
        const dirPath = firstNonEmpty(item, ["path", "caID"]);
        const dirName = jstr5(item, "caName");
        if (!isEmpty5(dirPath) && listedDirs.add(dirPath)) {
          dirs.push({ path: dirPath, name: dirName });
        }
      }
      const total = (caList === null ? 0 : caList.length) + (coList === null ? 0 : coList.length);
      if (total < LIST_PAGE_SIZE2) break;
    }
    if (depth >= MAX_DEPTH6) return;
    for (const dir of dirs) {
      const nextDisplay = isEmpty5(displayPath) ? dir.name : displayPath + "/" + dir.name;
      await collectMedia3(
        shareCode,
        passCode,
        dir.path,
        nextDisplay,
        depth + 1,
        out,
        seenFiles,
        seenDirs
      );
    }
  }
  async function requestShare(req) {
    const entries = [];
    await collectMedia3(
      req.c,
      req.d,
      "root",
      "",
      0,
      entries,
      /* @__PURE__ */ new Set(),
      /* @__PURE__ */ new Set()
    );
    entries.sort((a, b) => {
      const byName = compareNatural(a.fileName, b.fileName);
      return byName !== 0 ? byName : compareNatural(a.displayPath, b.displayPath);
    });
    if (entries.length === 0) {
      throw panError(14, PROVIDER4, "resolveShare", "移动分享中没有可播放的媒体文件");
    }
    const files = entries.map((entry) => {
      const payload = {
        shareCode: req.c,
        passCode: req.d,
        path: entry.path,
        contentId: entry.contentId,
        fileName: entry.fileName,
        fastUrl: entry.fastUrl
      };
      const dirText = isEmpty5(entry.displayPath) ? "" : "【" + entry.displayPath + "】";
      return {
        a: entry.contentId,
        b: sizePrefix3(entry.size) + entry.fileName + dirText,
        c: entry.size,
        d: JSON.stringify(payload)
      };
    });
    return { provider: isEmpty5(req.a) ? PROVIDER4 : req.a, files };
  }
  async function registerProxyStream2(url, streamHeaders) {
    if (url.length === 0) return null;
    const host2 = globalThis.irisHost;
    if (typeof host2?.registerProxyStream !== "function") return null;
    try {
      const local = await host2.registerProxyStream({ url, headers: streamHeaders });
      return typeof local === "string" && local.length > 0 ? local : null;
    } catch {
      return null;
    }
  }
  async function resolveSpeed(payload) {
    if (payload.fastUrl.startsWith("http://") || payload.fastUrl.startsWith("https://")) {
      return payload.fastUrl;
    }
    try {
      const req = {
        contentId: payload.contentId,
        linkID: payload.shareCode,
        account: ""
      };
      if (!isEmpty5(payload.passCode)) req["passwd"] = payload.passCode;
      const json = await postJson4(
        CONTENT_INFO_URL,
        JSON.stringify({
          getContentInfoFromOutLinkReq: req,
          commonAccountInfo: { account: "", accountType: 1 }
        }),
        deviceHeaders(device()),
        "移动极速"
      );
      ensureBusinessOk(11, "移动极速", json);
      const contentInfo = jobj5(jobj5(json, "data"), "contentInfo");
      const link = firstNonEmpty(contentInfo, [
        "presentURL",
        "presentUURL",
        "presentHURL",
        "presentLURL"
      ]);
      if (isEmpty5(link)) {
        throw pan139Error(11, "fast", "移动极速播放地址为空", JSON.stringify(json));
      }
      return link;
    } catch (err) {
      if (err instanceof PanError2) throw err;
      throw pan139Error(
        11,
        "fast",
        "移动极速播放地址获取失败: " + errorText(err),
        ""
      );
    }
  }
  async function resolveOriginal(payload) {
    try {
      const session = await ensureSession4();
      const inner3 = {
        linkID: payload.shareCode,
        account: session.account,
        coIDLst: { item: [payload.path] }
      };
      if (!isEmpty5(payload.passCode)) inner3["passwd"] = payload.passCode;
      const json = await postJson4(
        ORIGINAL_URL,
        JSON.stringify({ dlFromOutLinkReqV3: inner3 }),
        withSession(deviceHeaders(device()), session),
        "移动原画"
      );
      ensureBusinessOk(12, "移动原画", json);
      const data = jobj5(json, "data");
      const url = data === null ? "" : jstr5(data, "redrUrl");
      if (isEmpty5(url)) {
        throw pan139Error(12, "original", "移动原画播放地址为空", JSON.stringify(json));
      }
      return url;
    } catch (err) {
      const text2 = errorText(err);
      const code = text2.includes("登录") || text2.includes("配置中心") ? 6 : 12;
      throw pan139Error(code, "original", text2, "");
    }
  }
  async function parseToken6(token) {
    const o = parseJson6(token.b);
    const payload = {
      shareCode: jstr5(o, "shareCode"),
      passCode: jstr5(o, "passCode"),
      path: jstr5(o, "path"),
      contentId: jstr5(o, "contentId"),
      fileName: jstr5(o, "fileName"),
      fastUrl: jstr5(o, "fastUrl")
    };
    if (isEmpty5(payload.contentId)) {
      throw panError(11, PROVIDER4, "resolvePlay", "移动播放参数无效");
    }
    const speed = token.c === "speed";
    let url = speed ? await resolveSpeed(payload) : await resolveOriginal(payload);
    let headers = {
      "User-Agent": PLAYBACK_UA,
      Referer: PLAYBACK_REFERER
    };
    if (!speed) {
      const local = await registerProxyStream2(url, headers);
      if (local !== null) {
        url = local;
        headers = {};
      }
    }
    if (isEmpty5(url)) {
      throw panError(11, PROVIDER4, "resolvePlay", "移动播放地址为空");
    }
    const name = payload.fileName.toLowerCase();
    let type = "";
    if (name.endsWith(".iso")) type = "video/x-iso";
    else if (name.endsWith(".ts") || name.endsWith(".m2ts")) type = "video/mp2t";
    return { url, type, headers };
  }
  function match(url) {
    return typeof url === "string" && (SHARE_LINK_RE4.test(url) || ENCRYPTED_SHARE_RE.test(url));
  }
  function share(url) {
    let text2 = typeof url === "string" ? url : "";
    const encrypted = ENCRYPTED_SHARE_RE.exec(text2);
    if (encrypted !== null) {
      try {
        const decoded = loadNiMaDecode("xxxx" + (encrypted[1] ?? ""));
        if (isEmpty5(decoded)) throw new Error("empty result");
        text2 = decoded.trim();
      } catch (err) {
        throw panError(
          2,
          PROVIDER4,
          "parseShare",
          "移动云盘加密链接解密失败",
          errorText(err)
        );
      }
    }
    const found = SHARE_LINK_RE4.exec(text2);
    if (found === null) {
      throw panError(2, PROVIDER4, "parseShare", "不支持的移动云盘分享链接");
    }
    const first = found[1];
    const code = first === void 0 || first === null || first.length === 0 ? found[2] ?? "" : first;
    const password = PASSWORD_RE.exec(text2);
    return makeShare(PROVIDER4, text2, code, password !== null ? password[1] ?? "" : "");
  }
  function credential() {
    return null;
  }
  const meta = { key: PROVIDER4, name: "移动" };
  return {
    id: () => PROVIDER4,
    match,
    share,
    request: requestShare,
    parse: parseToken6,
    credential,
    meta: () => meta
  };
}

// src/engine/sites/_bases/pan/drivers/thunder.ts
init_net();
init_util();
init_log();
var PROVIDER5 = "thunder";
var CLIENT_ID = "Xp6vsxz_7IYVw2BB";
var CLIENT_SECRET = "Xp6vsy4tN9toTVdMSpomVdXpRmES";
var CLIENT_VERSION = "25.0.6.30";
var AUTH_PACKAGE = "com.xunlei.downloadprovider";
var AUTH_VERSION = "downloadprovider-" + CLIENT_VERSION;
var DEVICE_SIGN_SALT = "com.xunlei.downloadprovider4034a062aaa22f906fca4fefe9fb3a3021";
var REDIRECT_URI = "xlaccsdk01://xunlei.com/callback?state=harbor";
var CAPTCHA_SALTS = [
  "XhvXbDCsIpHOv",
  "+8",
  "S7s6eqNZaaFAfmWw79yKhnctfmtMb3M875rUy4OT",
  "7Hp2AiQpMHhGDO9v89zFCGmf7WMUC7yhZgqVfH6+t0X",
  "zgPPNt1SkGhjYzjKTUsS5QI",
  "b4dYDYcuIU3Q8ve",
  "bA74zKOF",
  "R9vJzmmY3L3CPNxHSErgWyRwQwIhkCi/CxaFmzPb2MPN9y0IrljJQB",
  "k70w",
  "OFurbEp2lN54uNXMUp1xj4DFTtqYNj0Fgnn5xT2ckco/eLvy"
];
var USER_AGENT2 = "ANDROID-com.xunlei.downloadprovider/25.0.6.30 netWorkType/WIFI appid/40 deviceName/Android_Android deviceModel/Android OSVersion/12 protocolVersion/301 platformVersion/10 sdkVersion/513006 Oauth2Client/0.9 (Linux 4_14_186-g844fd19c60e0) (JAVA 0)";
var DOWNLOAD_UA = "AndroidDownloadManager/12 (Linux; U; Android 12; Android Build/unknown)";
var CAPTCHA_INIT_URL = "https://xluser-ssl.xunlei.com/v1/shield/captcha/init";
var AUTH_TOKEN_URL = "https://xluser-ssl.xunlei.com/v1/auth/token";
var DRIVE_API = "https://api-pan.xunlei.com/drive/v1";
var FILES_URL = DRIVE_API + "/files";
var SHARE_URL = DRIVE_API + "/share";
var SHARE_DETAIL_URL = SHARE_URL + "/detail";
var SHARE_RESTORE_URL = SHARE_URL + "/restore";
var BATCH_DELETE_URL = FILES_URL + ":batchDelete";
var SHARE_LINK_RE5 = /(?:pan|www\.pan)\.xunlei\.com\/s\/([A-Za-z0-9_-]+)/i;
var SHARE_PASSWORD_RE = /(?:[?&#](?:pwd|password)=)([^&#\s]+)|(?:提取码|访问码|密码)[：:]?\s*([A-Za-z0-9]{4,8})/i;
var MEDIA_FILE_RE = /\.(?:mp4|mkv|avi|mov|wmv|flv|ts|m2ts|webm|mpg|mpeg|rmvb|iso)$/i;
var FILES_FILTER_COMPLETE = encodeURIComponent(
  JSON.stringify({ phase: { eq: "PHASE_TYPE_COMPLETE" }, trashed: { eq: false } })
);
var FILES_FILTER_ACTIVE = encodeURIComponent(JSON.stringify({ trashed: { eq: false } }));
var TEMP_DIR_NAME2 = "Wexfnw";
var MAX_PAGES6 = 200;
var MAX_DIR_DEPTH = 4;
var RESTORE_POLL_ATTEMPTS = 15;
var RESTORE_POLL_INTERVAL_MS = 300;
var TOKEN_REFRESH_MARGIN_MS = 5 * 60 * 1e3;
var PLAY_CACHE_TTL_MS3 = 10 * 60 * 1e3;
var FAILURE_COOLDOWN_MS = 15 * 1e3;
var CRED_FIELD = "thunderCfg";
var LEGACY_TOKEN_FIELDS = ["accessToken", "refreshToken", "tokenType"];
function isEmpty6(value2) {
  return value2 === null || value2 === void 0 || value2.length === 0;
}
function asJson(value2) {
  return value2 !== null && typeof value2 === "object" && !Array.isArray(value2) ? value2 : null;
}
function parseJson7(text2) {
  if (typeof text2 !== "string" || text2.length === 0) return null;
  try {
    return asJson(JSON.parse(text2));
  } catch {
    return null;
  }
}
function jstr6(node, key, fallback = "") {
  if (node === null || node === void 0) return fallback;
  const value2 = node[key];
  if (typeof value2 === "string") return value2;
  if (typeof value2 === "number" || typeof value2 === "boolean") return String(value2);
  return fallback;
}
function jlong5(node, key, fallback = 0) {
  if (node === null || node === void 0) return fallback;
  const value2 = node[key];
  if (typeof value2 === "number" && Number.isFinite(value2)) return Math.trunc(value2);
  if (typeof value2 === "string" && value2.trim().length > 0) {
    const parsed = Number(value2);
    if (Number.isFinite(parsed)) return Math.trunc(parsed);
  }
  return fallback;
}
function jobj6(node, key) {
  if (node === null || node === void 0) return null;
  return asJson(node[key]);
}
function jarr6(node, key) {
  if (node === null || node === void 0) return null;
  const value2 = node[key];
  return Array.isArray(value2) ? value2 : null;
}
function jsonObjects(node, key) {
  const list = jarr6(node, key);
  const out = [];
  if (list === null) return out;
  for (const item of list) {
    const obj = asJson(item);
    if (obj !== null) out.push(obj);
  }
  return out;
}
function firstNonEmpty2(node, keys) {
  for (const key of keys) {
    const value2 = jstr6(node, key);
    if (value2.length > 0) return value2;
  }
  return "";
}
function messageOf4(err) {
  if (err instanceof Error) return err.message.length > 0 ? err.message : "未知错误";
  return err === null || err === void 0 ? "未知错误" : String(err);
}
function safeDecode3(text2) {
  try {
    return decodeURIComponent(text2);
  } catch {
    return text2;
  }
}
function encodeValue2(text2) {
  return encodeURIComponent(text2);
}
function randomHexId() {
  let out = "";
  for (let i = 0; i < 32; i += 1) out += Math.floor(Math.random() * 16).toString(16);
  return out;
}
function buildDeviceSign(deviceId) {
  const digest = getHost().crypto.sha1(deviceId + DEVICE_SIGN_SALT);
  return "div101." + deviceId + b64encode(digest);
}
function buildCaptchaSign(deviceId, timestamp) {
  let text2 = CLIENT_ID + CLIENT_VERSION + AUTH_PACKAGE + deviceId + timestamp;
  for (const salt of CAPTCHA_SALTS) text2 = b64encode(text2 + salt);
  return "1." + text2;
}
function sizePrefix4(size) {
  if (size <= 0) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value2 = size;
  let index = 0;
  while (value2 >= 1024 && index < 4) {
    value2 /= 1024;
    index += 1;
  }
  return "[" + value2.toFixed(1) + (units[index] ?? "B") + "]";
}
function displayName2(size, name, dir) {
  return sizePrefix4(size) + name + (isEmpty6(dir) ? "" : "【" + dir + "】");
}
function playTypeOf(fileName) {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".iso")) return "video/x-iso";
  if (lower.endsWith(".ts") || lower.endsWith(".m2ts")) return "video/mp2t";
  return "";
}
function extractSharePassword2(url) {
  const candidates = [url];
  const decoded = safeDecode3(url);
  if (decoded !== url) candidates.push(decoded);
  for (const text2 of candidates) {
    const found = SHARE_PASSWORD_RE.exec(text2);
    if (found === null) continue;
    const raw = found[1] ?? found[2] ?? "";
    if (raw.length > 0) return safeDecode3(raw);
  }
  return "";
}
function isThunderShare(url) {
  return typeof url === "string" && SHARE_LINK_RE5.test(url);
}
function shareOf(url) {
  const found = SHARE_LINK_RE5.exec(url);
  const shareId = found?.[1] ?? "";
  if (shareId.length === 0) {
    throw panError(2, PROVIDER5, "parse", "不是有效的迅雷分享链接");
  }
  return makeShare(PROVIDER5, url, shareId, extractSharePassword2(url));
}
function classifyApiError(stage, body) {
  if (isEmpty6(body)) return panError(15, PROVIDER5, stage, "迅雷接口返回为空", body);
  const json = parseJson7(body);
  const code = jstr6(json, "error", jstr6(json, "code", ""));
  const message = jstr6(
    json,
    "error_description",
    jstr6(json, "message", jstr6(json, "errorDesc", ""))
  );
  const lower = (code + " " + message).toLowerCase();
  if (lower.includes("space") || lower.includes("quota") || message.includes("空间") || message.includes("容量")) {
    return panError(7, PROVIDER5, stage, "迅雷网盘空间不足，请清理空间后重试", body);
  }
  if (lower.includes("pass_code") || lower.includes("password") || message.includes("提取码")) {
    return panError(4, PROVIDER5, stage, "迅雷分享提取码错误或缺失", body);
  }
  if (lower.includes("share") && (lower.includes("expired") || lower.includes("not_found") || lower.includes("deleted"))) {
    return panError(3, PROVIDER5, stage, "迅雷分享链接失效或已取消", body);
  }
  if (!lower.includes("unauthorized") && !lower.includes("token") && !lower.includes("login") && !message.includes("登录")) {
    if (!isEmpty6(message)) return panError(15, PROVIDER5, stage, "迅雷接口异常：" + message, body);
    return panError(15, PROVIDER5, stage, "迅雷接口返回异常", body);
  }
  return panError(6, PROVIDER5, stage, "迅雷登录已失效，请重新进行短信登录", body);
}
function apiErrorMessage(json) {
  const details = json === null ? null : jarr6(json, "error_details");
  if (details !== null) {
    for (const item of details) {
      const obj = asJson(item);
      const message = obj === null ? "" : jstr6(obj, "message");
      if (message.length > 0) return message;
    }
  }
  let text2 = jstr6(json, "error_description");
  if (text2.length === 0) text2 = jstr6(json, "errorDesc");
  if (text2.length === 0) text2 = jstr6(json, "message");
  if (text2.length === 0) text2 = jstr6(json, "error");
  return text2.length === 0 ? "未知错误" : text2;
}
function httpFailure(stage, res) {
  if (res.status === 0) {
    return panError(15, PROVIDER5, stage, "迅雷请求失败：" + (res.errorType ?? "network"), "");
  }
  const body = typeof res.body === "string" ? res.body : "";
  if (body.length > 0) return classifyApiError(stage, body);
  return panError(15, PROVIDER5, stage, "迅雷请求失败：HTTP " + res.status, "");
}
async function getApiJson(url, stage, headers) {
  let res;
  try {
    res = await request(url, { method: "GET", headers, followRedirect: true });
  } catch (err) {
    throw panError(15, PROVIDER5, stage, "迅雷请求失败：" + messageOf4(err), "");
  }
  if (res.status < 200 || res.status >= 300) throw httpFailure(stage, res);
  const json = parseJson7(res.body);
  if (json === null) {
    throw panError(15, PROVIDER5, "parseResponse", "迅雷接口返回格式异常", res.body);
  }
  if (json["error"] !== void 0) throw classifyApiError(stage, res.body);
  return json;
}
async function postApiJson(url, body, headers, stage) {
  let res;
  try {
    res = await request(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      followRedirect: true
    });
  } catch (err) {
    throw panError(15, PROVIDER5, stage, "迅雷请求失败：" + messageOf4(err), "");
  }
  if (res.status < 200 || res.status >= 300) throw httpFailure(stage, res);
  const json = parseJson7(res.body);
  if (json === null) {
    throw panError(15, PROVIDER5, "parseResponse", "迅雷接口返回格式异常", res.body);
  }
  if (json["error"] !== void 0) throw classifyApiError(stage, res.body);
  return json;
}
function decodePlayPayload4(text2) {
  const node = parseJson7(text2);
  if (node === null) return null;
  return {
    shareId: jstr6(node, "shareId"),
    fileId: jstr6(node, "fileId"),
    passCodeToken: jstr6(node, "passCodeToken"),
    fileName: jstr6(node, "fileName"),
    ancestorId: jstr6(node, "ancestorId")
  };
}
function nextPageTokenOf(node) {
  const next = jstr6(node, "next_page_token");
  return next.length > 0 ? next : jstr6(node, "page_token");
}
function parentIdOf(node) {
  const direct = jstr6(node, "parent_id");
  if (direct.length > 0) return direct;
  const parent = jobj6(node, "parent");
  if (parent === null) return "";
  const nested = jstr6(parent, "parent_id");
  return nested.length > 0 ? nested : jstr6(parent, "id");
}
function checkShareStatus(node, stage) {
  const status = jstr6(node, "share_status");
  if (status.length === 0 || status.toUpperCase() === "OK") return;
  const text2 = jstr6(node, "share_status_text");
  throw panError(
    3,
    PROVIDER5,
    stage,
    text2.length > 0 ? text2 : "迅雷分享链接已失效或已取消",
    JSON.stringify(node)
  );
}
function extractFileId(value2) {
  if (value2 === null || value2 === void 0) return "";
  if (typeof value2 === "string") {
    const text2 = value2.trim();
    if (text2.length === 0) return "";
    if (text2.startsWith("{") || text2.startsWith("[")) {
      try {
        return extractFileId(JSON.parse(text2));
      } catch {
        return "";
      }
    }
    return text2;
  }
  if (Array.isArray(value2)) {
    for (const item of value2) {
      const id = extractFileId(item);
      if (id.length > 0) return id;
    }
    return "";
  }
  const node = asJson(value2);
  return node === null ? "" : firstNonEmpty2(node, ["id", "file_id"]);
}
function extractMappedFileId(value2, originalFileId) {
  if (value2 === null || value2 === void 0) return "";
  if (typeof value2 === "string") {
    const text2 = value2.trim();
    if (text2.length === 0) return "";
    if (text2.startsWith("{") || text2.startsWith("[")) {
      try {
        return extractMappedFileId(JSON.parse(text2), originalFileId);
      } catch {
        return "";
      }
    }
    return text2;
  }
  if (Array.isArray(value2)) {
    return value2.length > 0 ? extractFileId(value2[0]) : "";
  }
  const node = asJson(value2);
  if (node === null) return "";
  if (originalFileId.length > 0 && Object.prototype.hasOwnProperty.call(node, originalFileId)) {
    const id = extractFileId(node[originalFileId]);
    if (id.length > 0) return id;
  }
  for (const key of Object.keys(node)) {
    const id = extractFileId(node[key]);
    if (id.length > 0) return id;
  }
  return "";
}
function createThunderDriver(getCreds) {
  let cachedConfig = null;
  let staleAuth = false;
  const playCache = /* @__PURE__ */ new Map();
  const cooldownUntil = /* @__PURE__ */ new Map();
  const restoreCache = /* @__PURE__ */ new Map();
  function hostCreds() {
    try {
      const raw = getCreds();
      if (raw !== null && typeof raw === "object") {
        const out = {};
        for (const [key, value2] of Object.entries(raw)) {
          if (typeof value2 === "string") out[key] = value2;
        }
        return out;
      }
    } catch {
    }
    return {};
  }
  function persistConfig(node) {
    cachedConfig = node;
    try {
      persistPanCreds(PROVIDER5, { [CRED_FIELD]: JSON.stringify(node) });
    } catch {
    }
  }
  function ensureDeviceFields(node) {
    let changed = false;
    let deviceId = jstr6(node, "deviceId");
    if (isEmpty6(deviceId)) {
      deviceId = randomHexId();
      node["deviceId"] = deviceId;
      changed = true;
    }
    if (isEmpty6(jstr6(node, "deviceSign"))) {
      node["deviceSign"] = buildDeviceSign(deviceId);
      changed = true;
    }
    if (isEmpty6(jstr6(node, "peerId"))) {
      node["peerId"] = randomHexId();
      changed = true;
    }
    if (isEmpty6(jstr6(node, "authVersion"))) {
      node["authVersion"] = AUTH_VERSION;
      changed = true;
    }
    if (isEmpty6(jstr6(node, "authPackage"))) {
      node["authPackage"] = AUTH_PACKAGE;
      changed = true;
    }
    if (isEmpty6(jstr6(node, "authClientId"))) {
      node["authClientId"] = CLIENT_ID;
      changed = true;
    }
    return changed;
  }
  function normalizeCreds(raw) {
    const parsed = parseJson7(raw[CRED_FIELD]);
    const node = parsed === null ? {} : { ...parsed };
    let changed = parsed === null;
    for (const key of LEGACY_TOKEN_FIELDS) {
      const value2 = raw[key];
      if (typeof value2 === "string" && value2.length > 0 && isEmpty6(jstr6(node, key))) {
        node[key] = value2;
        changed = true;
      }
    }
    if (ensureDeviceFields(node)) changed = true;
    return { node, changed };
  }
  function initialConfig() {
    const normalized = normalizeCreds(hostCreds());
    cachedConfig = normalized.node;
    if (normalized.changed) persistConfig(normalized.node);
    return normalized.node;
  }
  function currentConfig() {
    if (cachedConfig === null) return initialConfig();
    if (!staleAuth && hasLoginTokens(cachedConfig)) return cachedConfig;
    const normalized = normalizeCreds(hostCreds());
    if (hasLoginTokens(normalized.node)) {
      const same = jstr6(normalized.node, "accessToken") === jstr6(cachedConfig, "accessToken") && jstr6(normalized.node, "refreshToken") === jstr6(cachedConfig, "refreshToken");
      if (!same) {
        cachedConfig = normalized.node;
        staleAuth = false;
        if (normalized.changed) persistConfig(normalized.node);
      }
    }
    return cachedConfig;
  }
  function hasLoginTokens(node) {
    return jstr6(node, "accessToken").length > 0 && jstr6(node, "refreshToken").length > 0;
  }
  function hasCurrentAuth(node) {
    return jstr6(node, "authVersion") === AUTH_VERSION && jstr6(node, "authPackage") === AUTH_PACKAGE && jstr6(node, "authClientId") === CLIENT_ID;
  }
  function accessTokenFresh(node) {
    return jlong5(node, "expireTime", 0) - TOKEN_REFRESH_MARGIN_MS > Date.now();
  }
  function deviceIdOf(node) {
    const existing = jstr6(node, "deviceId");
    if (existing.length > 0) return existing;
    const fresh = randomHexId();
    node["deviceId"] = fresh;
    node["deviceSign"] = buildDeviceSign(fresh);
    persistConfig(node);
    return fresh;
  }
  function authExpiredError() {
    return panError(6, PROVIDER5, "auth", "迅雷登录已失效，请重新进行短信登录", "");
  }
  function requireLogin() {
    if (!hasLoginTokens(currentConfig())) {
      throw panError(
        5,
        PROVIDER5,
        "auth",
        "还没有登录迅雷，请先去配置中心使用手机号验证码登录",
        ""
      );
    }
  }
  async function ensureAccessToken() {
    const cfg2 = currentConfig();
    if (!hasLoginTokens(cfg2)) {
      throw panError(
        5,
        PROVIDER5,
        "auth",
        "还没有登录迅雷，请先去配置中心使用手机号验证码登录",
        ""
      );
    }
    if (!hasCurrentAuth(cfg2)) {
      staleAuth = true;
      throw authExpiredError();
    }
    if (!accessTokenFresh(cfg2)) await refreshAccessToken();
    const token = jstr6(currentConfig(), "accessToken");
    if (token.length === 0) {
      staleAuth = true;
      throw authExpiredError();
    }
    return token;
  }
  async function refreshAccessToken() {
    await withSingleFlight("thunder:refresh", async () => {
      const cfg2 = currentConfig();
      if (!hasCurrentAuth(cfg2)) {
        staleAuth = true;
        throw authExpiredError();
      }
      if (accessTokenFresh(cfg2)) return;
      const refreshToken = jstr6(cfg2, "refreshToken");
      if (refreshToken.length === 0) {
        staleAuth = true;
        throw authExpiredError();
      }
      const payload = {
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: "refresh_token",
        refresh_token: refreshToken
      };
      let res;
      try {
        res = await request(AUTH_TOKEN_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            "User-Agent": USER_AGENT2,
            "x-device-id": deviceIdOf(cfg2),
            "x-client-id": CLIENT_ID
          },
          body: JSON.stringify(payload),
          followRedirect: true
        });
      } catch (err) {
        staleAuth = true;
        throw panError(6, PROVIDER5, "auth", "迅雷刷新登录失败：" + messageOf4(err), "");
      }
      const json = parseJson7(res.body);
      if (res.status < 200 || res.status >= 300 || json === null || json["error"] !== void 0) {
        staleAuth = true;
        let detail23;
        if (json !== null) detail23 = apiErrorMessage(json);
        else if (res.status === 0) detail23 = res.errorType ?? "network";
        else detail23 = "HTTP " + res.status;
        throw panError(6, PROVIDER5, "auth", "迅雷登录已失效，请重新进行短信登录", detail23);
      }
      const accessToken = jstr6(json, "access_token");
      if (accessToken.length === 0) {
        staleAuth = true;
        throw panError(6, PROVIDER5, "auth", "迅雷登录已失效，请重新进行短信登录", res.body);
      }
      cfg2["accessToken"] = accessToken;
      const nextRefresh = jstr6(json, "refresh_token");
      if (nextRefresh.length > 0) cfg2["refreshToken"] = nextRefresh;
      const tokenType = jstr6(json, "token_type");
      if (tokenType.length > 0) cfg2["tokenType"] = tokenType;
      const userId = jstr6(json, "user_id");
      if (userId.length > 0) cfg2["userId"] = userId;
      let expiresIn = jlong5(json, "expires_in", 0);
      if (expiresIn <= 0) expiresIn = 7200;
      cfg2["expireTime"] = String(expiresIn * 1e3 + Date.now());
      staleAuth = false;
      persistConfig(cfg2);
    });
    const latest = currentConfig();
    if (!accessTokenFresh(latest)) {
      const normalized = normalizeCreds(hostCreds());
      if (hasLoginTokens(normalized.node) && accessTokenFresh(normalized.node)) {
        cachedConfig = normalized.node;
        staleAuth = false;
        if (normalized.changed) persistConfig(normalized.node);
      } else {
        staleAuth = true;
        throw authExpiredError();
      }
    }
  }
  function baseHeaders3(cfg2) {
    return {
      "content-type": "application/json",
      "User-Agent": USER_AGENT2,
      "x-client-id": CLIENT_ID,
      "x-device-id": deviceIdOf(cfg2)
    };
  }
  async function authorizedHeaders(captcha) {
    const token = await ensureAccessToken();
    const cfg2 = currentConfig();
    const headers = baseHeaders3(cfg2);
    headers["authorization"] = "Bearer " + token;
    if (captcha.length > 0) headers["x-captcha-token"] = captcha;
    return headers;
  }
  function guestHeaders(captcha) {
    const headers = baseHeaders3(currentConfig());
    if (captcha.length > 0) headers["x-captcha-token"] = captcha;
    return headers;
  }
  function rememberCaptchaToken(cfg2, json) {
    const token = jstr6(json, "captcha_token");
    if (token.length > 0) {
      cfg2["captchaToken"] = token;
      persistConfig(cfg2);
    }
    return token;
  }
  async function captchaTokenForShare() {
    const cfg2 = currentConfig();
    const deviceId = deviceIdOf(cfg2);
    const timestamp = String(Date.now());
    const body = {
      client_id: CLIENT_ID,
      action: "GET:/drive/v1/share",
      device_id: deviceId,
      captcha_token: jstr6(cfg2, "captchaToken"),
      meta: {
        package_name: AUTH_PACKAGE,
        client_version: CLIENT_VERSION,
        captcha_sign: buildCaptchaSign(deviceId, timestamp),
        timestamp,
        user_id: ""
      },
      redirect_uri: REDIRECT_URI
    };
    const json = await postApiJson(CAPTCHA_INIT_URL, body, guestHeaders(""), "captcha");
    return rememberCaptchaToken(cfg2, json);
  }
  async function captchaTokenForApi(action) {
    const headers = await authorizedHeaders("");
    const cfg2 = currentConfig();
    const deviceId = deviceIdOf(cfg2);
    const timestamp = String(Date.now());
    const body = {
      client_id: CLIENT_ID,
      action,
      device_id: deviceId,
      captcha_token: jstr6(cfg2, "captchaToken"),
      meta: {
        package_name: AUTH_PACKAGE,
        client_version: CLIENT_VERSION,
        captcha_sign: buildCaptchaSign(deviceId, timestamp),
        timestamp,
        user_id: jstr6(cfg2, "userId")
      },
      redirect_uri: REDIRECT_URI
    };
    const json = await postApiJson(CAPTCHA_INIT_URL, body, headers, "captcha");
    return rememberCaptchaToken(cfg2, json);
  }
  async function collectShareEntries(node, shareId, passCodeToken, parentId, dirName, depth, out) {
    const list = jarr6(node, "files");
    if (list === null) return;
    for (const raw of list) {
      const file = asJson(raw);
      if (file === null) continue;
      const name = jstr6(file, "name");
      const id = jstr6(file, "id");
      const kind = jstr6(file, "kind");
      const mime = jstr6(file, "mime_type");
      const isFile = kind !== "drive#folder" && (mime.length > 0 || id.length === 0);
      if (isFile) {
        if (name.length > 0 && MEDIA_FILE_RE.test(name)) {
          out.push({
            id,
            name,
            dirName,
            ancestorId: parentId,
            size: jlong5(file, "size", 0)
          });
        }
        continue;
      }
      if (depth >= MAX_DIR_DEPTH) continue;
      const nextDir = dirName.length === 0 ? name : dirName + "/" + name;
      const captcha = await captchaTokenForShare();
      let pageToken = "";
      for (let page = 0; page < MAX_PAGES6; page += 1) {
        const url = SHARE_DETAIL_URL + "?share_id=" + encodeValue2(shareId) + "&parent_id=" + encodeValue2(id) + "&pass_code_token=" + encodeValue2(passCodeToken) + "&page_token=" + encodeValue2(pageToken) + "&limit=30&scene=NORMAL&order=NAME_ASC_V2&thumbnail_size=SIZE_MEDIUM";
        const sub = await getApiJson(url, "shareFolder", guestHeaders(captcha));
        checkShareStatus(sub, "shareFolder");
        await collectShareEntries(
          sub,
          shareId,
          passCodeToken,
          parentIdOf(sub),
          nextDir,
          depth + 1,
          out
        );
        const next = nextPageTokenOf(sub);
        if (next.length === 0 || next === pageToken) break;
        pageToken = next;
      }
    }
  }
  async function listShare(shareId, passCode) {
    const files = [];
    let passCodeToken = "";
    let pageToken = "";
    const captcha = await captchaTokenForShare();
    for (let page = 0; page < MAX_PAGES6; page += 1) {
      const url = SHARE_URL + "?share_id=" + encodeValue2(shareId) + "&pass_code=" + encodeValue2(passCode) + "&limit=999&page_token=" + encodeValue2(pageToken) + "&thumbnail_size=SIZE_SMALL";
      const node = await getApiJson(url, "shareList", guestHeaders(captcha));
      checkShareStatus(node, "shareList");
      if (passCodeToken.length === 0) passCodeToken = jstr6(node, "pass_code_token");
      if (passCodeToken.length === 0) {
        throw panError(
          15,
          PROVIDER5,
          "shareList",
          "迅雷分享列表读取失败：迅雷分享令牌获取失败",
          ""
        );
      }
      await collectShareEntries(
        node,
        shareId,
        passCodeToken,
        parentIdOf(node),
        "",
        0,
        files
      );
      const next = nextPageTokenOf(node);
      if (next.length === 0 || next === pageToken) break;
      pageToken = next;
    }
    return { shareId, passCodeToken, files };
  }
  async function requestShare(req) {
    if (isEmpty6(req.c)) {
      throw panError(2, PROVIDER5, "parse", "不是有效的迅雷分享链接");
    }
    let info;
    try {
      info = await listShare(req.c, req.d);
    } catch (err) {
      if (err instanceof PanError2) throw err;
      throw panError(
        15,
        PROVIDER5,
        "shareList",
        "迅雷分享列表读取失败：" + messageOf4(err),
        ""
      );
    }
    if (info.files.length === 0) {
      throw panError(14, PROVIDER5, "resolveShare", "迅雷分享中没有可播放的媒体文件", "");
    }
    const files = info.files.map((entry) => {
      const payload = {
        shareId: info.shareId,
        fileId: entry.id,
        passCodeToken: info.passCodeToken,
        fileName: entry.name,
        ancestorId: entry.ancestorId
      };
      return {
        a: entry.id,
        b: displayName2(entry.size, entry.name, entry.dirName),
        c: entry.size,
        d: JSON.stringify(payload)
      };
    });
    return { provider: req.a.length > 0 ? req.a : PROVIDER5, files };
  }
  async function ensureSaveDir2() {
    const action = await captchaTokenForApi("get:/drive/v1/files");
    let pageToken = "";
    for (let page = 0; page < MAX_PAGES6; page += 1) {
      const url = FILES_URL + "?parent_id=&filters=" + FILES_FILTER_COMPLETE + "&with_audit=true&limit=999&page_token=" + encodeValue2(pageToken) + "&scene=NORMAL&order=NAME_ASC_V2&thumbnail_size=SIZE_MEDIUM";
      const node = await getApiJson(url, "saveDir", await authorizedHeaders(action));
      for (const item of jsonObjects(node, "files")) {
        if (jstr6(item, "kind") === "drive#folder" && jstr6(item, "name") === TEMP_DIR_NAME2) {
          return jstr6(item, "id");
        }
      }
      const next = nextPageTokenOf(node);
      if (next.length === 0 || next === pageToken) break;
      pageToken = next;
    }
    const createAction = await captchaTokenForApi("get:/drive/v1/files");
    const created = await postApiJson(
      FILES_URL,
      { parent_id: "", name: TEMP_DIR_NAME2, kind: "drive#folder", space: "" },
      await authorizedHeaders(createAction),
      "saveDir"
    );
    const id = jstr6(jobj6(created, "file"), "id");
    if (id.length === 0) {
      throw panError(8, PROVIDER5, "saveDir", "迅雷临时目录创建失败", JSON.stringify(created));
    }
    return id;
  }
  function playKeyOf(payload) {
    return payload.shareId + "#" + payload.fileId;
  }
  function restoreKeyOf(payload) {
    return payload.shareId + "_" + payload.fileId;
  }
  function readPlayCache(key) {
    const hit = playCache.get(key);
    if (hit === void 0) return "";
    if (hit.expiresAt <= Date.now()) {
      playCache.delete(key);
      return "";
    }
    return hit.url;
  }
  function rememberPlayUrl(key, url) {
    if (key.length > 0 && url.length > 0) {
      playCache.set(key, { url, expiresAt: Date.now() + PLAY_CACHE_TTL_MS3 });
    }
  }
  function isCoolingDown(key) {
    const until = cooldownUntil.get(key);
    if (until === void 0) return false;
    if (until > Date.now()) return true;
    cooldownUntil.delete(key);
    return false;
  }
  function markCooldown(key) {
    if (key.length > 0) cooldownUntil.set(key, Date.now() + FAILURE_COOLDOWN_MS);
  }
  async function findRestoredFileBySource(payload, dirId, action) {
    const captcha = action.length > 0 ? action : await captchaTokenForApi("get:/drive/v1/files");
    for (let attempt = 0; attempt < RESTORE_POLL_ATTEMPTS; attempt += 1) {
      const url = FILES_URL + "?parent_id=" + encodeValue2(dirId) + "&filters=" + FILES_FILTER_COMPLETE + "&with_audit=true&limit=999&scene=NORMAL&order=NAME_ASC_V2&thumbnail_size=SIZE_MEDIUM";
      const node = await getApiJson(url, "driveFiles", await authorizedHeaders(captcha));
      const files = jsonObjects(node, "files");
      let first = "";
      for (const item of files) {
        const id = jstr6(item, "id");
        if (first.length === 0) first = id;
        const sourceFileId = firstNonEmpty2(item, [
          "source_file_id",
          "source_id",
          "original_file_id",
          "file_id"
        ]);
        const sourceShareId = firstNonEmpty2(item, ["source_share_id", "share_id"]);
        if (payload.fileId === sourceFileId || sourceShareId.length > 0 && sourceFileId.length > 0 && payload.shareId === sourceShareId && payload.fileId === sourceFileId) {
          return id;
        }
      }
      if (files.length === 1 && first.length > 0) return first;
      if (attempt + 1 < RESTORE_POLL_ATTEMPTS) await sleep(RESTORE_POLL_INTERVAL_MS);
    }
    return "";
  }
  async function postRestore(payload, dirId, action, ancestorId) {
    const body = {
      parent_id: dirId,
      share_id: payload.shareId,
      pass_code_token: payload.passCodeToken,
      ancestor_ids: ancestorId.length > 0 ? [ancestorId] : [],
      file_ids: [payload.fileId],
      specify_parent_id: true
    };
    const node = await postApiJson(
      SHARE_RESTORE_URL,
      body,
      await authorizedHeaders(action),
      "restore"
    );
    const restoreStatus = jstr6(node, "restore_status");
    if (restoreStatus.length > 0 && restoreStatus.toUpperCase() !== "RESTORE_COMPLETE") {
      throw panError(
        9,
        PROVIDER5,
        "restore",
        "迅雷转存失败：" + restoreStatus,
        JSON.stringify(node)
      );
    }
    const shareStatus = jstr6(node, "share_status");
    if (shareStatus.length > 0 && shareStatus.toUpperCase() !== "OK") {
      throw panError(
        9,
        PROVIDER5,
        "restore",
        "迅雷转存状态异常：" + shareStatus,
        JSON.stringify(node)
      );
    }
    const params = jobj6(node, "params");
    const trace = params === null ? void 0 : params["trace_file_ids"];
    let restored = trace === void 0 ? "" : extractMappedFileId(trace, payload.fileId);
    if (restored.length === 0) {
      const ids = jarr6(node, "file_ids");
      if (ids !== null && ids.length > 0) restored = extractFileId(ids[0]);
    }
    if (restored.length === 0) {
      restored = await findRestoredFileBySource(payload, dirId, action);
    }
    if (restored.length === 0) {
      throw panError(
        9,
        PROVIDER5,
        "restore",
        "迅雷转存完成但未返回文件ID",
        JSON.stringify(node)
      );
    }
    return restored;
  }
  async function restoreShareFile(payload, dirId, action) {
    try {
      return await postRestore(payload, dirId, action, payload.ancestorId);
    } catch (err) {
      if (payload.ancestorId.length > 0 && err instanceof PanError2) {
        const lower = (err.message + " " + err.detail).toLowerCase();
        if (lower.includes("404") || lower.includes("not") && lower.includes("found") || lower.includes("不可见")) {
          return postRestore(payload, dirId, action, "");
        }
      }
      throw err;
    }
  }
  async function restoredFileId(payload, dirId, action) {
    const key = restoreKeyOf(payload);
    const cached2 = restoreCache.get(key);
    if (cached2 !== void 0 && cached2.length > 0) return cached2;
    const fresh = await restoreShareFile(payload, dirId, action);
    if (fresh.length > 0) restoreCache.set(key, fresh);
    return fresh;
  }
  async function findRestoredFile(payload, saved, dirId, action) {
    if (saved.length === 0 || dirId.length === 0) return "";
    for (let attempt = 0; attempt < RESTORE_POLL_ATTEMPTS; attempt += 1) {
      const files = [];
      let pageToken = "";
      for (let page = 0; page < MAX_PAGES6; page += 1) {
        const url = FILES_URL + "?parent_id=" + encodeValue2(dirId) + "&page_token=" + encodeValue2(pageToken) + "&limit=999&filters=" + FILES_FILTER_ACTIVE + "&with=public_share_tag&with=task&with_audit=true&scene=NORMAL&order=NAME_ASC_V2&thumbnail_size=SIZE_MEDIUM";
        const node = await getApiJson(url, "playFiles", await authorizedHeaders(action));
        for (const item of jsonObjects(node, "files")) files.push(item);
        const next = nextPageTokenOf(node);
        if (next.length === 0 || next === pageToken) break;
        pageToken = next;
      }
      let first = "";
      let byName = "";
      let found = "";
      for (const item of files) {
        const id = jstr6(item, "id");
        if (first.length === 0) first = id;
        if (id === saved) continue;
        const sourceFileId = firstNonEmpty2(item, [
          "source_file_id",
          "source_id",
          "original_file_id",
          "file_id"
        ]);
        const sourceShareId = firstNonEmpty2(item, ["source_share_id", "share_id"]);
        const matched = sourceShareId.length > 0 && sourceFileId.length > 0 && sourceShareId === payload.shareId && sourceFileId === payload.fileId;
        if (id.length > 0 && (sourceFileId === payload.fileId || matched)) found = id;
        if (id.length > 0 && byName.length === 0 && payload.fileName.length > 0 && jstr6(item, "name") === payload.fileName) {
          byName = id;
        }
      }
      if (found.length > 0) return found;
      if (byName.length > 0) return byName;
      if (files.length === 1 && first.length > 0) return first;
      if (attempt + 1 < RESTORE_POLL_ATTEMPTS) await sleep(RESTORE_POLL_INTERVAL_MS);
    }
    return "";
  }
  async function fetchFilePlayUrl(fileId, action) {
    const node = await getApiJson(
      FILES_URL + "/" + encodeValue2(fileId) + "?space&usage=PLAY",
      "fileDetail",
      await authorizedHeaders(action)
    );
    const source = jobj6(node, "file") ?? node;
    const link = jstr6(source, "web_content_link");
    if (link.length > 0) return link;
    const links = jobj6(source, "links");
    if (links === null) return "";
    const octet = jobj6(links, "application/octet-stream");
    return octet === null ? "" : jstr6(octet, "url");
  }
  async function deleteTempFile2(fileId, action) {
    let captcha = action;
    if (captcha.length === 0) {
      captcha = await captchaTokenForApi("POST:/drive/v1/files:batchDelete");
    }
    const headers = await authorizedHeaders(captcha);
    await postApiJson(BATCH_DELETE_URL, { ids: [fileId], space: "" }, headers, "delete");
  }
  async function registerProxyStream2(url, streamHeaders) {
    if (url.length === 0) return null;
    const host2 = globalThis.irisHost;
    if (typeof host2?.registerProxyStream !== "function") return null;
    try {
      const local = await host2.registerProxyStream({ url, headers: streamHeaders });
      return typeof local === "string" && local.length > 0 ? local : null;
    } catch {
      return null;
    }
  }
  async function wrapStream(upstream, fileName) {
    const upstreamHeaders = { "User-Agent": DOWNLOAD_UA };
    const local = await registerProxyStream2(upstream, upstreamHeaders);
    const type = playTypeOf(fileName);
    if (local !== null) return { url: local, type, headers: {} };
    return { url: upstream, type, headers: upstreamHeaders };
  }
  async function parseToken6(token) {
    const payload = decodePlayPayload4(token.b);
    if (payload === null || payload.fileId.length === 0) {
      throw panError(11, PROVIDER5, "resolvePlay", "迅雷播放参数无效", "");
    }
    const cacheKey = playKeyOf(payload);
    if (isCoolingDown(cacheKey)) {
      throw panError(11, PROVIDER5, "restore", "迅雷上次转存失败，稍后再试", "");
    }
    const cached2 = readPlayCache(cacheKey);
    if (cached2.length > 0) return wrapStream(cached2, payload.fileName);
    try {
      requireLogin();
      const dirId = await ensureSaveDir2();
      const action = await captchaTokenForApi("GET:/drive/v1/privilege/USER_SECURITY_TOKEN");
      const saved = await restoredFileId(payload, dirId, action);
      const restoreId = await findRestoredFile(payload, saved, dirId, action);
      let latest = saved;
      if (restoreId.length === 0) {
        restoreCache.delete(restoreKeyOf(payload));
      } else if (restoreId !== saved) {
        restoreCache.set(restoreKeyOf(payload), restoreId);
        latest = restoreId;
      }
      const playUrl = restoreId.length === 0 ? "" : await fetchFilePlayUrl(restoreId, action);
      if (playUrl.length === 0) {
        throw panError(11, PROVIDER5, "playUrl", "迅雷原画地址为空", "");
      }
      rememberPlayUrl(cacheKey, playUrl);
      const play23 = await wrapStream(playUrl, payload.fileName);
      if (latest.length > 0) {
        try {
          await deleteTempFile2(latest, action);
          restoreCache.delete(restoreKeyOf(payload));
        } catch {
        }
      }
      return play23;
    } catch (err) {
      const authFailure = err instanceof PanError2 && (err.code === 5 || err.code === 6);
      if (!authFailure) markCooldown(cacheKey);
      if (err instanceof PanError2) throw err;
      throw panError(
        11,
        PROVIDER5,
        "resolvePlay",
        "迅雷获取播放地址失败：" + messageOf4(err),
        ""
      );
    }
  }
  function credential() {
    return null;
  }
  function meta() {
    return { key: PROVIDER5, name: "迅雷" };
  }
  return definePanDriver({
    id: () => PROVIDER5,
    match: isThunderShare,
    share: shareOf,
    request: requestShare,
    parse: parseToken6,
    credential,
    meta
  });
}

// src/engine/sites/_bases/pan/drivers/tianyi.ts
init_net();
init_log();
var PROVIDER6 = "pan189";
var UA2 = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/111.0.0.0 Safari/537.36";
var SHARE_INFO_API = "https://cloud.189.cn/api/open/share/getShareInfoByCodeV2.action?noCache=";
var LIST_DIR_API = "https://cloud.189.cn/api/open/share/listShareDir.action?noCache=";
var DOWNLOAD_API = "https://api.cloud.189.cn/open/file/getFileDownloadUrl.action?fileId=";
var SESSION_KEY_API = "https://api.cloud.189.cn/open/oauth2/getAccessTokenBySsKey.action";
var PC_SESSION_API = "https://api.cloud.189.cn/getSessionForPC.action";
var REFRESH_TOKEN_API = "https://open.e.189.cn/api/oauth2/refreshToken.do";
var SHARE_REFERER = "https://cloud.189.cn/web/share?code=";
var SHARE_BROWSER_ID = "3e7c817cbd911a2f917b42518d320fb8";
var OPEN_APP_KEY = "600100422";
var PC_APP_ID = "8025431004";
var PC_CLIENT_SUFFIX = "clientType=TELEPC&version=6.2&channelId=web_cloud.189.cn";
var LIST_PAGE_SIZE3 = 60;
var MAX_LIST_PAGES = 200;
var MAX_DEPTH7 = 4;
var MEDIA_EXTS3 = [
  "mp4",
  "mkv",
  "mov",
  "wav",
  "wma",
  "wmv",
  "flv",
  "avi",
  "iso",
  "mpg",
  "ts",
  "m2ts",
  "mp3",
  "aac",
  "flac",
  "m4a",
  "ape",
  "ogg"
];
var SHARE_HOST_RE = /(cloud\.189\.cn|content\.21cn\.com)/i;
var SHARE_SHORT_RE = /cloud\.189\.cn\/t\/([A-Za-z0-9]+)/i;
var SHARE_WEB_RE = /cloud\.189\.cn\/web\/share\?[^\s#]*?code=([A-Za-z0-9]+)/i;
var SHARE_H5_RE = /cloud\.189\.cn\/share\.html#\/t\/([A-Za-z0-9]+)/i;
var SHARE_QUERY_RE = /[?&#]shareCode=([A-Za-z0-9]+)/i;
var ACCESS_CODE_RE = /(?:访问码|提取码|pwd|accessCode)[:：=\s]*([A-Za-z0-9]+)/i;
function hasKey(o, key) {
  return Object.prototype.hasOwnProperty.call(o, key);
}
function asObject(value2) {
  return value2 !== null && typeof value2 === "object" && !Array.isArray(value2) ? value2 : null;
}
function parseJson8(text2) {
  if (text2 === null || text2 === void 0 || text2.length === 0) return null;
  try {
    return asObject(JSON.parse(text2));
  } catch {
    return null;
  }
}
function optString(o, key, fallback = "") {
  if (o === null) return fallback;
  const v = o[key];
  if (v === null || v === void 0) return fallback;
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  return fallback;
}
function optLongOf(o, key) {
  if (o === null || !hasKey(o, key)) return null;
  const v = o[key];
  if (typeof v === "number") return Number.isFinite(v) ? Math.trunc(v) : null;
  if (typeof v === "string" && /^-?[0-9]+$/.test(v)) {
    const n = Number(v);
    return Number.isFinite(n) ? Math.trunc(n) : null;
  }
  return null;
}
function optLong(o, key, fallback = 0) {
  const n = optLongOf(o, key);
  return n === null ? fallback : n;
}
function optObject(o, key) {
  if (o === null) return null;
  return asObject(o[key]);
}
function optArray(o, key) {
  if (o === null) return null;
  const v = o[key];
  return Array.isArray(v) ? v : null;
}
function isEmpty7(value2) {
  return value2 === null || value2 === void 0 || value2.length === 0;
}
function messageOf5(err) {
  if (err instanceof Error) return err.message.length > 0 ? err.message : "unknown error";
  return String(err);
}
function snippet3(text2) {
  const flat = text2.replace(/[\r\n]+/g, " ");
  return flat.length > 200 ? flat.slice(0, 200) : flat;
}
function safeDecode4(text2) {
  try {
    return decodeURIComponent(text2.replace(/\+/g, " "));
  } catch {
    return text2;
  }
}
function urlEncode3(text2) {
  return encodeURIComponent(text2).replace(/%20/g, "+");
}
function randomUuid() {
  const hex = "0123456789abcdef";
  let out = "";
  for (let i = 0; i < 36; i += 1) {
    if (i === 8 || i === 13 || i === 18 || i === 23) out += "-";
    else if (i === 14) out += "4";
    else if (i === 19) out += hex.charAt(8 + Math.floor(Math.random() * 4));
    else out += hex.charAt(Math.floor(Math.random() * 16));
  }
  return out;
}
function md5Hex(text2) {
  try {
    return getHost().crypto.md5(text2).toLowerCase();
  } catch {
    return "";
  }
}
function extractShareCode(url) {
  if (typeof url !== "string" || url.length === 0) return null;
  const text2 = safeDecode4(url);
  for (const re of [SHARE_SHORT_RE, SHARE_WEB_RE, SHARE_H5_RE, SHARE_QUERY_RE]) {
    const found = re.exec(text2);
    if (found !== null && found[1] !== void 0) return found[1];
  }
  return null;
}
function extractAccessCode(url) {
  const found = ACCESS_CODE_RE.exec(safeDecode4(url));
  return found !== null && found[1] !== void 0 ? found[1] : "";
}
function hasMediaExt(name) {
  const dot = name.lastIndexOf(".");
  const ext = (dot >= 0 ? name.slice(dot + 1) : name).toLowerCase();
  return MEDIA_EXTS3.includes(ext);
}
function sizePrefix5(size) {
  if (size <= 0) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value2 = size;
  let index = 0;
  while (value2 >= 1024 && index < units.length - 1) {
    value2 /= 1024;
    index += 1;
  }
  return "[" + value2.toFixed(1) + (units[index] ?? "B") + "]";
}
function sizeForSort(bytes) {
  if (bytes <= 0) return "";
  const units = ["bytes", "KB", "MB", "GB", "TB"];
  const index = Math.min(4, Math.max(0, Math.trunc(Math.log(bytes) / Math.log(1024))));
  const value2 = bytes / Math.pow(1024, index);
  const rounded = Math.round(value2 * 10) / 10;
  const fixed = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  const parts = fixed.split(".");
  const intPart = parts[0] ?? "0";
  const sign = intPart.startsWith("-") ? "-" : "";
  const digits = sign.length > 0 ? intPart.slice(1) : intPart;
  let grouped = "";
  for (let i = 0; i < digits.length; i += 1) {
    if (i > 0 && (digits.length - i) % 3 === 0) grouped += ",";
    grouped += digits.charAt(i);
  }
  return sign + grouped + (parts.length > 1 ? "." + (parts[1] ?? "") : "") + " " + (units[index] ?? "");
}
function naturalCompare2(a, b) {
  const left = a.replace(/\[.*?\]|【.*?】|\s+/g, "").trim();
  const right = b.replace(/\[.*?\]|【.*?】|\s+/g, "").trim();
  const re = /\d+|\D+/g;
  const la = left.match(re) ?? [];
  const ra = right.match(re) ?? [];
  const n = Math.min(la.length, ra.length);
  for (let i = 0; i < n; i += 1) {
    const x = la[i] ?? "";
    const y = ra[i] ?? "";
    const xNum = /^\d/.test(x);
    const yNum = /^\d/.test(y);
    let cmp;
    if (xNum && yNum) {
      const nx = Number.parseInt(x, 10);
      const ny = Number.parseInt(y, 10);
      cmp = nx === ny ? 0 : nx < ny ? -1 : 1;
    } else {
      cmp = x === y ? 0 : x < y ? -1 : 1;
    }
    if (cmp !== 0) return cmp;
  }
  return left.length === right.length ? 0 : left.length < right.length ? -1 : 1;
}
function sortDisplay(entry) {
  return "[" + sizeForSort(entry.size) + "]" + entry.name + "【" + entry.dirName + "】";
}
function compareEntries(a, b) {
  const byDir = naturalCompare2(a.dirName, b.dirName);
  if (byDir !== 0) return byDir;
  return naturalCompare2(sortDisplay(a), sortDisplay(b));
}
function isSuccessBody(o) {
  const code = optString(o, "res_code", optString(o, "code", ""));
  return isEmpty7(code) || code === "0" || code === "200";
}
function apiErrorFromBody(stage, body) {
  if (isEmpty7(body)) return panError(15, PROVIDER6, stage, "天翼接口返回为空", body);
  let code = "";
  let message = "";
  let codeLabel = "";
  const o = parseJson8(body);
  if (o !== null) {
    code = optString(o, "res_code", optString(o, "errorCode", optString(o, "code", "")));
    message = optString(o, "res_message", optString(o, "message", optString(o, "msg", "")));
    if (message.length === 0) message = optString(o, "errorMsg", "");
    codeLabel = optString(o, "errorCode", optString(o, "res_code", optString(o, "code", "")));
  }
  const lower = message.toLowerCase();
  const codeLower = (code.length > 0 ? code : codeLabel).toLowerCase();
  if (message.includes("访问码") || message.includes("提取码") || lower.includes("accesscode") || codeLower.includes("accesscode")) {
    return panError(4, PROVIDER6, stage, "天翼分享访问码错误或缺失", body);
  }
  if (message.includes("不存在") || message.includes("失效") || message.includes("取消") || message.includes("过期") || lower.includes("not found") || lower.includes("notfound") || lower.includes("expired") || lower.includes("canceled") || codeLower.includes("sharenotfound") || codeLower.includes("shareexpired") || codeLower.includes("sharecanceled")) {
    return panError(3, PROVIDER6, stage, "天翼分享链接失效或已取消", body);
  }
  if (message.includes("登录") || message.includes("Cookie") || message.includes("cookie") || lower.includes("token") || lower.includes("session") || codeLower.includes("token") || codeLower.includes("session")) {
    return panError(6, PROVIDER6, stage, "天翼登录凭据已失效，请重新登录", body);
  }
  const success = message === "成功" || lower === "success" || lower === "ok";
  const codeBad = code.length > 0 && code !== "0" && code !== "200";
  if (codeBad || message.length > 0 && !success) {
    const text2 = message.length > 0 ? "天翼接口异常: " + message : "天翼接口异常: " + code;
    return panError(15, PROVIDER6, stage, text2, body);
  }
  return panError(15, PROVIDER6, stage, "天翼接口返回异常", body);
}
function isTokenFailure(body) {
  const lower = body.toLowerCase();
  return lower.includes("invalidaccesstoken") || lower.includes("accesstokenhasexpired") || lower.includes("invalidopentoken") || lower.includes("userinvalidopentoken") || lower.includes("invalidtoken") || lower.includes("invalidsessionkey") || lower.includes("usessionbo is null") || lower.includes("usersessionbo is null");
}
function shareHeaders(shareCode, accessCode) {
  const label = isEmpty7(accessCode) ? shareCode : shareCode + "（访问码：" + accessCode + "）";
  const headers = {
    "User-Agent": UA2,
    Accept: "application/json;charset=UTF-8",
    Referer: SHARE_REFERER + urlEncode3(label),
    "Sign-Type": "1",
    "browser-id": SHARE_BROWSER_ID
  };
  if (!isEmpty7(accessCode)) headers["Cookie"] = "share_" + shareCode + "=" + accessCode;
  return headers;
}
function baseHeaders(cookie) {
  const headers = {
    "User-Agent": UA2,
    Accept: "application/json;charset=UTF-8"
  };
  if (!isEmpty7(cookie)) headers["Cookie"] = cookie;
  return headers;
}
function firstNonEmpty3(primary, secondary, keys) {
  for (const key of keys) {
    const v = optString(primary, key, "");
    if (!isEmpty7(v)) return v;
  }
  if (secondary !== null) {
    for (const key of keys) {
      const v = optString(secondary, key, "");
      if (!isEmpty7(v)) return v;
    }
  }
  return "";
}
function firstBool(primary, secondary, keys) {
  const s = firstNonEmpty3(primary, secondary, keys);
  if (s === "1") return true;
  if (s !== "0") {
    if (s.toLowerCase() === "true") return true;
    if (s.toLowerCase() !== "false") {
      for (const key of keys) {
        if (hasKey(primary, key)) {
          return primary[key] === true || optString(primary, key).toLowerCase() === "true";
        }
        if (secondary !== null && hasKey(secondary, key)) {
          return secondary[key] === true || optString(secondary, key).toLowerCase() === "true";
        }
      }
    }
  }
  return false;
}
function firstLong(data, fileInfo, keys) {
  for (const key of keys) {
    if (hasKey(data, key)) return optLong(data, key, 0);
    if (fileInfo !== null && hasKey(fileInfo, key)) return optLong(fileInfo, key, 0);
  }
  return 0;
}
function firstObject(root, keys) {
  for (const key of keys) {
    const o = optObject(root, key);
    if (o !== null) return o;
  }
  return null;
}
function htmlTag(html, tag) {
  const re = new RegExp("<" + tag + ">([\\s\\S]*?)</" + tag + ">", "i");
  const m = re.exec(html);
  return m !== null && m[1] !== void 0 ? m[1].trim() : "";
}
function parseShareInfoHtml(html) {
  const folder = htmlTag(html, "isFolder");
  const sizeText = htmlTag(html, "fileSize");
  const sizeNum = sizeText.length > 0 ? Number(sizeText) : 0;
  const resCode = htmlTag(html, "res_code");
  if (!isEmpty7(resCode) && resCode !== "0" && resCode !== "200") {
    throw apiErrorFromBody("shareInfo", html);
  }
  const info = {
    fileName: htmlTag(html, "fileName"),
    fileId: htmlTag(html, "fileId"),
    shareId: htmlTag(html, "shareId"),
    shareMode: htmlTag(html, "shareMode"),
    isFolder: folder.toLowerCase() === "true" || folder === "1",
    size: Number.isFinite(sizeNum) ? Math.trunc(sizeNum) : 0
  };
  if (isEmpty7(info.shareId) || isEmpty7(info.fileId)) {
    throw panError(15, PROVIDER6, "shareInfo", "天翼分享信息缺少 shareId 或 fileId", snippet3(html));
  }
  return info;
}
function parseShareInfo(body) {
  if (body.trim().startsWith("<")) return parseShareInfoHtml(body);
  const root = parseJson8(body);
  if (root === null) {
    throw panError(15, PROVIDER6, "shareInfo", "天翼接口返回不是 JSON", snippet3(body));
  }
  if (!isSuccessBody(root)) throw apiErrorFromBody("shareInfo", body);
  const data = firstObject(root, ["data", "result", "shareInfo"]) ?? root;
  const fileInfo = firstObject(data, ["fileInfo", "file", "fileInfoVO"]);
  const info = {
    fileName: firstNonEmpty3(data, fileInfo, ["fileName", "name"]),
    fileId: firstNonEmpty3(data, fileInfo, ["fileId", "id"]),
    shareId: firstNonEmpty3(data, root, ["shareId", "share_id"]),
    shareMode: firstNonEmpty3(data, root, ["shareMode", "share_mode"]),
    isFolder: firstBool(data, fileInfo, ["isFolder", "folder"]),
    size: firstLong(data, fileInfo, ["size", "fileSize"])
  };
  if (isEmpty7(info.fileId)) {
    throw panError(15, PROVIDER6, "shareInfo", "天翼分享信息缺少 fileId", snippet3(body));
  }
  return info;
}
async function collectDir(info, fileId, dirName, isFolder, shareCode, accessCode, depth, out, visited) {
  if (depth > MAX_DEPTH7) return;
  for (let page = 1; page <= MAX_LIST_PAGES; page += 1) {
    try {
      const url = LIST_DIR_API + String(Math.random()) + "&pageNum=" + page + "&pageSize=" + LIST_PAGE_SIZE3 + "&fileId=" + urlEncode3(fileId) + "&shareDirFileId=" + urlEncode3(fileId) + "&isFolder=" + (isFolder ? "true" : "false") + "&shareId=" + urlEncode3(info.shareId) + "&shareMode=" + urlEncode3(info.shareMode) + "&iconOption=5&orderBy=filename&descending=false&accessCode=" + urlEncode3(accessCode);
      const res = await request(url, {
        method: "GET",
        headers: shareHeaders(shareCode, accessCode),
        followRedirect: true
      });
      const body = res.body ?? "";
      const root = parseJson8(body);
      if (root === null) {
        throw panError(15, PROVIDER6, "listShareDir", "天翼目录读取失败: 返回不是 JSON", snippet3(body));
      }
      if (!hasKey(root, "fileListAO")) throw apiErrorFromBody("listShareDir", body);
      const ao = optObject(root, "fileListAO") ?? {};
      const fileArr = optArray(ao, "fileList") ?? [];
      const folderArr = optArray(ao, "folderList") ?? [];
      for (const raw of fileArr) {
        const item = asObject(raw);
        if (item === null) continue;
        const name = optString(item, "name");
        if (!hasMediaExt(name)) continue;
        out.push({
          id: optString(item, "id"),
          shareId: info.shareId,
          name,
          dirName,
          size: optLongOf(item, "size") ?? optLongOf(item, "fileSize") ?? 0
        });
      }
      if (depth < MAX_DEPTH7) {
        for (const raw of folderArr) {
          const folder = asObject(raw);
          if (folder === null) continue;
          const folderId = optString(folder, "id");
          if (isEmpty7(folderId) || visited.has(folderId)) continue;
          visited.add(folderId);
          await collectDir(
            info,
            folderId,
            optString(folder, "name"),
            true,
            shareCode,
            accessCode,
            depth + 1,
            out,
            visited
          );
        }
      }
      if (fileArr.length + folderArr.length < LIST_PAGE_SIZE3) return;
    } catch (err) {
      if (err instanceof PanError2) throw err;
      throw panError(15, PROVIDER6, "listShareDir", "天翼目录读取失败: " + messageOf5(err), "");
    }
  }
}
function createTianyiDriver(getCreds) {
  let cache = {};
  let refreshFlight = null;
  function readFromHost() {
    try {
      const value2 = getCreds();
      if (value2 !== null && typeof value2 === "object") return value2;
    } catch {
    }
    return {};
  }
  function currentCreds() {
    const out = {};
    for (const [key, value2] of Object.entries(readFromHost())) {
      if (typeof value2 === "string" && value2.length > 0) out[key] = value2;
    }
    for (const [key, value2] of Object.entries(cache)) {
      if (typeof value2 === "string" && value2.length > 0) out[key] = value2;
    }
    return out;
  }
  function remember2(fields) {
    const clean = {};
    for (const [key, value2] of Object.entries(fields)) {
      if (typeof value2 === "string" && value2.length > 0) {
        clean[key] = value2;
        cache[key] = value2;
      }
    }
    if (Object.keys(clean).length > 0) persistPanCreds(PROVIDER6, clean);
  }
  function credsFieldsFromSession(session) {
    return {
      access_token: optString(session, "accessToken", ""),
      refresh_token: optString(session, "refreshToken", ""),
      session_key: optString(session, "sessionKey", ""),
      session_secret: optString(session, "sessionSecret", ""),
      family_session_key: optString(session, "familySessionKey", ""),
      family_session_secret: optString(session, "familySessionSecret", ""),
      cookie: optString(session, "cookie", "")
    };
  }
  async function accessTokenBySessionKey(sessionKey4, cookie) {
    const timestamp = String(Date.now());
    const signature = md5Hex(
      "AppKey=" + OPEN_APP_KEY + "&Timestamp=" + timestamp + "&sessionKey=" + sessionKey4
    );
    const headers = baseHeaders(cookie);
    headers["Signature"] = signature;
    headers["Timestamp"] = timestamp;
    headers["AppKey"] = OPEN_APP_KEY;
    headers["Sign-Type"] = "1";
    const url = SESSION_KEY_API + "?sessionKey=" + urlEncode3(sessionKey4);
    const res = await request(url, { method: "GET", headers, followRedirect: true });
    const body = res.body ?? "";
    const json = parseJson8(body);
    const token = optString(json, "accessToken", "");
    if (isEmpty7(token)) throw apiErrorFromBody("accessToken", body);
    const fields = credsFieldsFromSession(json ?? {});
    fields.access_token = token;
    remember2(fields);
    return token;
  }
  async function sessionByAccessToken(accessToken, cookie) {
    const url = PC_SESSION_API + "?appId=" + PC_APP_ID + "&accessToken=" + urlEncode3(accessToken) + "&" + PC_CLIENT_SUFFIX + "&rand=" + Math.floor(1 + Math.random() * 99999) + "_" + Math.floor(1 + Math.random() * 9999999999);
    const headers = baseHeaders(cookie);
    headers["X-Request-ID"] = randomUuid();
    const res = await request(url, { method: "GET", headers, followRedirect: true });
    const body = res.body ?? "";
    const root = parseJson8(body);
    if (root === null) throw apiErrorFromBody("session", body);
    const code = optString(root, "res_code", optString(root, "errorCode", ""));
    if (!isEmpty7(code) && code !== "0" && code !== "200") {
      throw apiErrorFromBody("session", body);
    }
    const session = optObject(root, "data") ?? root;
    if (isEmpty7(optString(session, "sessionKey"))) {
      throw apiErrorFromBody("session", body);
    }
    remember2(credsFieldsFromSession(session));
    return session;
  }
  async function accessTokenByRefreshToken(refreshToken, cookie) {
    const headers = baseHeaders(cookie);
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    const body = "clientId=" + PC_APP_ID + "&refreshToken=" + urlEncode3(refreshToken) + "&grantType=refresh_token&format=json";
    const res = await request(REFRESH_TOKEN_API, { method: "POST", headers, body });
    const text2 = res.body ?? "";
    const root = parseJson8(text2);
    const token = optString(root, "accessToken", "");
    if (isEmpty7(token)) throw apiErrorFromBody("refreshToken", text2);
    const fields = credsFieldsFromSession(root ?? {});
    fields.access_token = token;
    remember2(fields);
    return token;
  }
  function refreshAccessToken(failedToken) {
    const existing = currentCreds().access_token ?? "";
    if (existing.length > 0 && existing !== failedToken) return Promise.resolve(existing);
    if (refreshFlight !== null) return refreshFlight;
    const run = (async () => {
      const creds2 = currentCreds();
      const cookie = creds2.cookie ?? "";
      const refreshToken = creds2.refresh_token ?? "";
      const accessToken = creds2.access_token ?? "";
      const sessionKey4 = creds2.session_key ?? "";
      let lastError = null;
      if (refreshToken.length > 0) {
        try {
          return await accessTokenByRefreshToken(refreshToken, cookie);
        } catch (err) {
          lastError = err;
        }
      }
      if (accessToken.length > 0) {
        try {
          const session = await sessionByAccessToken(accessToken, cookie);
          const next = optString(session, "accessToken", "");
          if (next.length > 0) return next;
          return accessToken;
        } catch (err) {
          lastError = err;
        }
      }
      if (sessionKey4.length > 0) {
        try {
          return await accessTokenBySessionKey(sessionKey4, cookie);
        } catch (err) {
          lastError = err;
        }
      }
      if (lastError instanceof PanError2) throw lastError;
      if (isEmpty7(accessToken) && isEmpty7(refreshToken) && isEmpty7(sessionKey4)) {
        throw panError(5, PROVIDER6, "auth", "还没有配置天翼云盘登录凭据，请先登录天翼云盘", "");
      }
      throw panError(
        6,
        PROVIDER6,
        "accessToken",
        "天翼 accessToken 获取失败: " + (lastError === null ? "凭据已失效" : messageOf5(lastError)),
        ""
      );
    })();
    refreshFlight = run;
    run.finally(() => {
      if (refreshFlight === run) refreshFlight = null;
    }).catch(() => {
    });
    return run;
  }
  async function ensureAccessToken() {
    const creds2 = currentCreds();
    const token = creds2.access_token ?? "";
    if (token.length > 0) return token;
    return refreshAccessToken("");
  }
  async function fetchShareInfo2(shareCode, accessCode) {
    const label = isEmpty7(accessCode) ? shareCode : shareCode + "（访问码：" + accessCode + "）";
    const url = SHARE_INFO_API + String(Math.random()) + "&shareCode=" + urlEncode3(label);
    const res = await request(url, {
      method: "GET",
      headers: shareHeaders(shareCode, accessCode),
      followRedirect: true
    });
    return parseShareInfo(res.body ?? "");
  }
  async function requestShare(share2) {
    const shareCode = share2.c ?? "";
    const accessCode = share2.d ?? "";
    if (isEmpty7(shareCode)) {
      throw panError(2, PROVIDER6, "parseShare", "不是有效的天翼网盘分享链接", "");
    }
    try {
      const info = await fetchShareInfo2(shareCode, accessCode);
      const entries = [];
      if (info.isFolder) {
        const visited = /* @__PURE__ */ new Set();
        if (!isEmpty7(info.fileId)) visited.add(info.fileId);
        await collectDir(
          info,
          info.fileId,
          info.fileName,
          true,
          shareCode,
          accessCode,
          1,
          entries,
          visited
        );
      } else if (hasMediaExt(info.fileName)) {
        entries.push({
          id: info.fileId,
          shareId: info.shareId,
          name: info.fileName,
          dirName: "",
          size: info.size
        });
      }
      entries.sort(compareEntries);
      if (entries.length === 0) {
        throw panError(14, PROVIDER6, "resolveShare", "天翼分享中没有可播放的媒体文件", "");
      }
      const files = entries.map((entry) => {
        const payload = {
          a: entry.id,
          b: entry.shareId,
          c: entry.name
        };
        let display = sizePrefix5(entry.size) + entry.name;
        if (!isEmpty7(entry.dirName)) display += "【" + entry.dirName + "】";
        return {
          a: entry.id,
          b: display,
          c: entry.size,
          d: JSON.stringify(payload)
        };
      });
      return { provider: isEmpty7(share2.a) ? PROVIDER6 : share2.a, files };
    } catch (err) {
      if (err instanceof PanError2) throw err;
      throw panError(3, PROVIDER6, "shareInfo", "天翼分享信息获取失败: " + messageOf5(err), "");
    }
  }
  function decodePlayPayload6(text2) {
    const o = parseJson8(text2);
    if (o === null) return null;
    return {
      a: optString(o, "a", ""),
      b: optString(o, "b", ""),
      c: optString(o, "c", "")
    };
  }
  function downloadHeaders(accessToken, timestamp, payload) {
    const signature = md5Hex(
      "AccessToken=" + accessToken + "&Timestamp=" + timestamp + "&dt=1&fileId=" + payload.a + "&shareId=" + payload.b
    );
    const headers = baseHeaders(currentCreds().cookie ?? "");
    headers["Signature"] = signature;
    headers["Timestamp"] = timestamp;
    headers["Sign-Type"] = "1";
    headers["accessToken"] = accessToken;
    return headers;
  }
  async function fetchDownloadUrl2(payload, accessToken) {
    const timestamp = String(Date.now());
    const url = DOWNLOAD_API + urlEncode3(payload.a) + "&dt=1&shareId=" + urlEncode3(payload.b);
    const res = await request(url, {
      method: "GET",
      headers: downloadHeaders(accessToken, timestamp, payload),
      followRedirect: true
    });
    const body = res.body ?? "";
    const json = parseJson8(body);
    const downloadUrl = optString(json, "fileDownloadUrl", "").replace(/amp;/g, "");
    if (isEmpty7(downloadUrl)) throw apiErrorFromBody("downloadUrl", body);
    return downloadUrl.startsWith("//") ? "https:" + downloadUrl : downloadUrl;
  }
  async function resolveLocation(url, cookie) {
    try {
      const res = await request(url, {
        method: "GET",
        headers: baseHeaders(cookie),
        followRedirect: false
      });
      for (const key of Object.keys(res.headers)) {
        if (key.toLowerCase() === "location") {
          const loc = res.headers[key];
          if (!isEmpty7(loc)) return loc ?? "";
        }
      }
    } catch {
    }
    return "";
  }
  async function parseToken6(token) {
    const payload = decodePlayPayload6(token.b ?? "");
    if (payload === null || isEmpty7(payload.a)) {
      throw panError(11, PROVIDER6, "resolvePlay", "天翼播放参数无效", "");
    }
    try {
      let accessToken = await ensureAccessToken();
      let downloadUrl = "";
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          downloadUrl = await fetchDownloadUrl2(payload, accessToken);
          break;
        } catch (err) {
          const body = err instanceof PanError2 ? err.detail : "";
          if (attempt === 0 && isTokenFailure(body)) {
            try {
              accessToken = await refreshAccessToken(accessToken);
              continue;
            } catch {
            }
          }
          throw err;
        }
      }
      if (isEmpty7(downloadUrl)) {
        throw panError(12, PROVIDER6, "resolvePlay", "天翼下载链接获取失败: 下载地址为空", "");
      }
      const cookie = currentCreds().cookie ?? "";
      const redirected = await resolveLocation(downloadUrl, cookie);
      if (!isEmpty7(redirected)) downloadUrl = redirected;
      const name = (payload.c ?? "").toLowerCase();
      let type = "";
      if (name.endsWith(".iso")) type = "video/x-iso";
      else if (name.endsWith(".ts") || name.endsWith(".m2ts")) type = "video/mp2t";
      return { url: downloadUrl, type, headers: baseHeaders(cookie) };
    } catch (err) {
      if (err instanceof PanError2) throw err;
      throw panError(12, PROVIDER6, "resolvePlay", "天翼下载链接获取失败: " + messageOf5(err), "");
    }
  }
  function match(url) {
    return typeof url === "string" && url.length > 0 && SHARE_HOST_RE.test(url) && extractShareCode(url) !== null;
  }
  function share(url) {
    const shareCode = extractShareCode(url);
    if (isEmpty7(shareCode)) {
      throw panError(2, PROVIDER6, "parseShare", "不是有效的天翼网盘分享链接", "");
    }
    return makeShare(PROVIDER6, url, shareCode, extractAccessCode(url));
  }
  function credential() {
    return null;
  }
  const meta = { key: PROVIDER6, name: "天翼" };
  return {
    id: () => PROVIDER6,
    match,
    share,
    request: requestShare,
    parse: parseToken6,
    credential,
    meta: () => meta
  };
}

// src/engine/sites/_bases/pan/drivers/panExtra.ts
init_net();
init_util();
var isEmpty8 = (s) => s === null || s === void 0 || s.length === 0;
var DIRECT_EXTS = [".mp4", ".mkv", ".m3u8", ".mov", ".ts", ".webm"];
function createDirect() {
  const driver = {
    /* ── C0415a L68-72 mo1049id ─────────────────────────────────────────── */
    id() {
      return "direct";
    },
    /* ── C0415a L43-60 mo1047d ──────────────────────────────────────────── */
    match(url) {
      if (url === null || url === void 0) return false;
      const lower = url.toLowerCase();
      if (!lower.startsWith("http://") && !lower.startsWith("https://")) return false;
      for (const ext of DIRECT_EXTS) {
        if (lower.includes(ext)) return true;
      }
      return false;
    },
    /* ── C0415a L62-66 mo1048e ──────────────────────────────────────────── */
    share(url) {
      return makeShare("direct", url, url, "");
    },
    /* ── C0415a L20-35 mo1045b ──────────────────────────────────────────── */
    async request(req) {
      const fileId = req.c;
      let name = req.b;
      const query = name.indexOf("?");
      if (query >= 0) name = name.substring(0, query);
      const slash = name.lastIndexOf("/");
      if (slash >= 0 && slash + 1 < name.length) name = name.substring(slash + 1);
      return {
        provider: req.a,
        files: [{ a: fileId, b: name, c: 0, d: req.b }]
      };
    },
    /* ── C0415a L11-18 mo1044a ──────────────────────────────────────────── */
    async parse(token) {
      const url = token.b ?? "";
      if (isEmpty8(url)) {
        throw new PanError2(1, "direct", "play", "Empty direct url");
      }
      return { url, type: "", headers: {} };
    },
    /* ── C0415a L37-41 mo1046c ──────────────────────────────────────────── */
    credential() {
      return null;
    },
    meta() {
      return { key: "direct", name: "direct" };
    }
  };
  return definePanDriver(driver);
}

// src/engine/sites/_bases/pan/drivers/guangya.ts
init_net();
init_util();
var PROVIDER7 = "guangya";
var DISPLAY_NAME = "光鸭";
var UA3 = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36";
var REFERER = "https://www.guangyapan.com/";
var CLIENT_ID2 = "aMe-8VSlkrbQXpUR";
var API3 = "https://api.guangyapan.com/nd.bizuserres.s/v1";
var ACCOUNT_TOKEN = "https://account.guangyapan.com/v1/auth/token";
var ASSETS = "https://api.guangyapan.com/assets/v1/get_assets";
var TEMP_DIR_NAME3 = "Wexfnw";
var SHARE_LINK_RE6 = /https?:\/\/(?:www\.)?guangyapan\.com\/s\/[^\s]+/i;
var SHARE_ID_RE = /\/s\/([^#?\s]+)/;
var SHARE_CODE_RE = /[?&]code=([A-Za-z0-9]{4})/;
var PAGE_SIZE5 = 50;
var MAX_PAGES7 = 20;
var MAX_DEPTH8 = 3;
var TASK_POLL_LIMIT3 = 10;
var TASK_POLL_INTERVAL_MS3 = 500;
var REQUEST_TIMEOUT_MS = 15e3;
var TOKEN_REFRESH_LEEWAY_SECONDS = 300;
var VIP_CACHE_TTL_MS = 6 * 60 * 60 * 1e3;
var CLEANUP_DELAY_MS = 6e4;
var VIDEO_EXTS = [
  "mp4",
  "mkv",
  "mov",
  "wav",
  "wma",
  "wmv",
  "flv",
  "avi",
  "iso",
  "mpg",
  "ts",
  "m2ts",
  "mp3",
  "aac",
  "flac",
  "m4a",
  "ape",
  "ogg"
];
var SUBTITLE_EXTS2 = ["srt", "ass", "ssa", "vtt", "sup", "sub", "idx"];
var CRED_BLOB_KEYS = ["Wex_GuangYa_Cache", "cache", "token"];
function isEmpty9(value2) {
  return value2 === null || value2 === void 0 || value2.length === 0;
}
function messageOf6(error) {
  return error instanceof Error ? error.message : String(error);
}
function isObject(value2) {
  return typeof value2 === "object" && value2 !== null && !Array.isArray(value2);
}
function parseJsonObject(text2) {
  if (isEmpty9(text2)) return null;
  try {
    const value2 = JSON.parse(text2 ?? "");
    return isObject(value2) ? value2 : null;
  } catch {
    return null;
  }
}
function readJsonObject(text2) {
  const value2 = JSON.parse(text2);
  if (!isObject(value2)) throw new Error("接口返回不是 JSON 对象");
  return value2;
}
function jstr7(o, key, fallback = "") {
  if (o === null || o === void 0) return fallback;
  const v = o[key];
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  return fallback;
}
function jint4(o, key, fallback = 0) {
  if (o === null || o === void 0) return fallback;
  const v = o[key];
  if (typeof v === "number" && Number.isFinite(v)) return Math.trunc(v);
  if (typeof v === "string" && v.trim().length > 0) {
    const n = Number(v);
    if (Number.isFinite(n)) return Math.trunc(n);
  }
  return fallback;
}
function objField(o, key) {
  if (o === null || o === void 0) return null;
  const v = o[key];
  return isObject(v) ? v : null;
}
function gyError(code, stage, message, detail23 = "") {
  return panError(code, PROVIDER7, stage, message, detail23);
}
function gyErrorFromBody(stage, text2) {
  if (isEmpty9(text2)) return gyError(15, stage, "光鸭接口返回为空", text2);
  let message = "";
  let lower = "";
  let code = 0;
  const json = parseJsonObject(text2);
  if (json !== null) {
    message = jstr7(json, "msg", jstr7(json, "message", ""));
    lower = message.toLowerCase();
    code = jint4(json, "code", jint4(json, "status", 0));
  }
  const shareGone = (stage === "shareToken" || stage === "shareList") && (code === 404 || code === 410 || message.includes("分享") && (message.includes("失效") || message.includes("不存在") || message.includes("取消") || message.includes("过期")));
  if (shareGone) return gyError(3, stage, "光鸭分享链接失效或已取消", text2);
  if (code === 401 || code === 403 || lower.includes("token") || message.includes("登录")) {
    return gyError(6, stage, "光鸭 Token 已失效，请重新登录", text2);
  }
  if (message.includes("提取码") || lower.includes("code")) {
    return gyError(4, stage, "光鸭分享链接需要或检查提取码", text2);
  }
  if (!isEmpty9(message)) return gyError(15, stage, "光鸭接口异常: " + message, text2);
  return gyError(15, stage, "光鸭接口返回异常", text2);
}
function extOf3(name) {
  const dot = name.lastIndexOf(".");
  return (dot >= 0 ? name.slice(dot + 1) : name).toLowerCase();
}
function isVideoName2(name) {
  return VIDEO_EXTS.includes(extOf3(name));
}
function isSubtitleName2(name) {
  return SUBTITLE_EXTS2.includes(extOf3(name));
}
function roundHalfEven(value2) {
  const floor = Math.floor(value2);
  const fraction = value2 - floor;
  if (Math.abs(fraction - 0.5) < 1e-9) return floor % 2 === 0 ? floor : floor + 1;
  return Math.round(value2);
}
function formatSize3(bytes) {
  if (bytes <= 0) return "";
  const exponent = Math.min(4, Math.max(0, Math.trunc(Math.log10(bytes) / Math.log10(1024))));
  const scaled = bytes / Math.pow(1024, exponent);
  const tenths = roundHalfEven(scaled * 10);
  const integer = String(Math.floor(tenths / 10)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const fraction = tenths % 10;
  const unit = ["bytes", "KB", "MB", "GB", "TB"][exponent] ?? "bytes";
  return (fraction === 0 ? integer : integer + "." + fraction) + " " + unit;
}
function resolutionRank(name) {
  const upper = name.toUpperCase();
  if (upper.includes("8K")) return 8e3;
  if (upper.includes("4K")) return 4e3;
  if (upper.includes("2K")) return 2e3;
  if (upper.includes("1080")) return 1080;
  if (upper.includes("720")) return 720;
  if (upper.includes("480")) return 480;
  if (upper.includes("240")) return 240;
  return 0;
}
function bestResourceIndex(list) {
  const infoOf = (item) => (item === void 0 ? null : objField(item, "info")) ?? {};
  const areaOf = (item) => {
    const resolution = objField(infoOf(item), "resolution");
    if (resolution === null) return 0;
    return jint4(resolution, "width", 0) * jint4(resolution, "height", 0);
  };
  let best = 0;
  for (let i = 1; i < list.length; i += 1) {
    const current = list[i];
    const top = list[best];
    const currentArea = areaOf(current);
    const topArea = areaOf(top);
    if (currentArea !== topArea) {
      if (currentArea > topArea) best = i;
      continue;
    }
    const currentRate = jint4(infoOf(current), "bitRate", 0);
    const topRate = jint4(infoOf(top), "bitRate", 0);
    if (currentRate !== topRate) {
      if (currentRate > topRate) best = i;
      continue;
    }
    if (resolutionRank(jstr7(infoOf(current), "resolutionName")) > resolutionRank(jstr7(infoOf(top), "resolutionName"))) {
      best = i;
    }
  }
  return best;
}
function tokenFromObject(o) {
  const tokenType = jstr7(o, "token_type");
  return {
    access_token: jstr7(o, "access_token"),
    refresh_token: jstr7(o, "refresh_token"),
    token_type: tokenType.length > 0 ? tokenType : "Bearer",
    sub: jstr7(o, "sub"),
    kaiser_folder: jstr7(o, "kaiser_folder")
  };
}
function tokenFromCreds(creds2) {
  const directAccess = typeof creds2["access_token"] === "string" ? creds2["access_token"] : "";
  const directRefresh = typeof creds2["refresh_token"] === "string" ? creds2["refresh_token"] : "";
  let blob = null;
  let blobError = null;
  for (const key of CRED_BLOB_KEYS) {
    if (directAccess.length > 0 && directRefresh.length > 0) break;
    const raw = creds2[key];
    if (typeof raw !== "string") continue;
    const trimmed = raw.trim();
    if (!trimmed.startsWith("{")) continue;
    try {
      const value2 = JSON.parse(trimmed);
      if (isObject(value2)) blob = tokenFromObject(value2);
    } catch (error) {
      blobError = error;
    }
    if (blob !== null) break;
  }
  if (directAccess.length === 0 && directRefresh.length === 0 && blob === null) {
    if (blobError !== null) throw blobError;
    return null;
  }
  const pick = (key, fallback = "") => {
    const direct = creds2[key];
    if (typeof direct === "string" && direct.length > 0) return direct;
    if (blob !== null) {
      const value2 = blob[key];
      if (value2.length > 0) return value2;
    }
    return fallback;
  };
  const tokenType = pick("token_type");
  return {
    access_token: pick("access_token"),
    refresh_token: pick("refresh_token"),
    token_type: tokenType.length > 0 ? tokenType : "Bearer",
    sub: pick("sub"),
    kaiser_folder: pick("kaiser_folder")
  };
}
function tokenNeedsRefresh(accessToken) {
  if (isEmpty9(accessToken)) return true;
  try {
    const parts = accessToken.split(".");
    if (parts.length < 2) return false;
    const payload = readJsonObject(base64UrlDecode(parts[1] ?? ""));
    const exp = jint4(payload, "exp", 0);
    if (exp <= 0) return false;
    if (exp > Math.floor(Date.now() / 1e3) + TOKEN_REFRESH_LEEWAY_SECONDS) return false;
    return true;
  } catch {
    return false;
  }
}
function parseFileList(raw) {
  if (!Array.isArray(raw)) throw new Error("接口返回的文件列表不是数组");
  const out = [];
  for (const item of raw) {
    if (!isObject(item)) continue;
    out.push({
      fileId: jstr7(item, "fileId"),
      fileName: jstr7(item, "fileName"),
      resType: jint4(item, "resType", 0),
      fileType: jint4(item, "fileType", 0),
      fileSize: jint4(item, "fileSize", 0),
      accessToken: jstr7(item, "accessToken"),
      gcid: jstr7(item, "gcid"),
      parentPath: ""
    });
  }
  return out;
}
function decodePlayPayload5(text2) {
  const o = parseJsonObject(text2);
  if (o === null) return null;
  return {
    fileId: jstr7(o, "fileId", jstr7(o, "a", "")),
    fileName: jstr7(o, "fileName", jstr7(o, "b", "")),
    accessToken: jstr7(o, "accessToken", jstr7(o, "c", ""))
  };
}
function createGuangyaDriver(getCreds) {
  let session = null;
  let seenFromCreds = "";
  let vipCache = null;
  let cleanupScheduled = false;
  let authChain = Promise.resolve();
  function readCreds2() {
    try {
      const value2 = getCreds();
      return value2 !== null && typeof value2 === "object" ? value2 : {};
    } catch {
      return {};
    }
  }
  function loadSessionToken() {
    const fresh = tokenFromCreds(readCreds2());
    if (fresh === null) return session;
    if (session === null) {
      session = fresh;
      seenFromCreds = fresh.access_token;
      return session;
    }
    if (fresh.access_token.length === 0) {
      if (session.access_token.length > 0) {
        session.refresh_token = session.refresh_token || fresh.refresh_token;
        return session;
      }
      session = fresh;
      return session;
    }
    if (fresh.access_token === session.access_token) {
      session.refresh_token = fresh.refresh_token || session.refresh_token;
      session.token_type = fresh.token_type || session.token_type;
      session.sub = fresh.sub || session.sub;
      session.kaiser_folder = fresh.kaiser_folder || session.kaiser_folder;
      return session;
    }
    if (fresh.access_token === seenFromCreds) {
      if (session.kaiser_folder.length === 0 && fresh.kaiser_folder.length > 0) {
        session.kaiser_folder = fresh.kaiser_folder;
      }
      return session;
    }
    vipCache = null;
    seenFromCreds = fresh.access_token;
    session = fresh;
    return session;
  }
  function persistToken(token) {
    persistPanCreds(PROVIDER7, {
      access_token: token.access_token,
      refresh_token: token.refresh_token,
      token_type: token.token_type,
      sub: token.sub,
      kaiser_folder: token.kaiser_folder
    });
  }
  function authorization() {
    const token = session;
    if (token === null) return "";
    if (token.token_type.length === 0 || token.access_token.length === 0) return "";
    return token.token_type + " " + token.access_token;
  }
  function withAuthLock(task) {
    const run = authChain.then(task, task);
    authChain = run.then(
      () => void 0,
      () => void 0
    );
    return run;
  }
  async function apiPost(path3, body, contentType = "application/json") {
    const headers = {
      "user-agent": UA3,
      referer: REFERER,
      "content-type": contentType
    };
    const auth = authorization();
    if (auth.length > 0) headers.authorization = auth;
    const res = await request(API3 + path3, {
      method: "POST",
      headers,
      body,
      timeoutMs: REQUEST_TIMEOUT_MS,
      retries: 0
    });
    return typeof res.body === "string" ? res.body : "";
  }
  async function refreshAccessToken() {
    const token = session;
    if (token === null || token.refresh_token.length === 0) return;
    try {
      const res = await request(ACCOUNT_TOKEN, {
        method: "POST",
        headers: {
          "user-agent": UA3,
          referer: REFERER,
          "content-type": "application/json"
        },
        body: JSON.stringify({
          client_id: CLIENT_ID2,
          grant_type: "refresh_token",
          refresh_token: token.refresh_token
        }),
        timeoutMs: REQUEST_TIMEOUT_MS,
        retries: 0
      });
      const text2 = typeof res.body === "string" ? res.body : "";
      const json = readJsonObject(text2);
      const access = jstr7(json, "access_token");
      if (access.length === 0) throw gyErrorFromBody("refreshToken", text2);
      const tokenType = jstr7(json, "token_type");
      const refresh = jstr7(json, "refresh_token");
      const sub = jstr7(json, "sub");
      token.access_token = access;
      if (tokenType.length > 0) token.token_type = tokenType;
      if (refresh.length > 0) token.refresh_token = refresh;
      if (sub.length > 0) token.sub = sub;
      persistToken(token);
    } catch (error) {
      throw gyError(6, "refreshToken", "光鸭 Token 刷新失败: " + messageOf6(error), "");
    }
  }
  async function collectShareFiles(accessToken, parentId, parentPath, depth, out, seen) {
    if (depth > MAX_DEPTH8) return;
    if (!seen.add(parentId)) return;
    for (let page = 0; page < MAX_PAGES7; page += 1) {
      let list;
      try {
        const text2 = await apiPost(
          "/get_share_page_files_list",
          JSON.stringify({
            page,
            pageSize: PAGE_SIZE5,
            accessToken,
            parentId,
            orderBy: 0,
            sortType: 0
          })
        );
        const data = objField(readJsonObject(text2), "data");
        const raw = data === null ? null : data["list"];
        list = raw === null || raw === void 0 ? [] : parseFileList(raw);
        if (list.length === 0) return;
        for (const file of list) {
          if (file.resType === 2) {
            let dirName = file.fileName;
            if (parentPath.length > 0) dirName = parentPath + "/" + dirName;
            await collectShareFiles(accessToken, file.fileId, dirName, depth + 1, out, seen);
          } else if (file.resType !== 2 && !isSubtitleName2(file.fileName) && (file.fileType === 2 || file.fileType === 3 || isVideoName2(file.fileName))) {
            file.accessToken = accessToken;
            file.parentPath = parentPath;
            out.push(file);
          }
        }
        if (list.length < PAGE_SIZE5) return;
      } catch (error) {
        throw gyError(15, "shareList", "光鸭分享列表获取失败: " + messageOf6(error), "");
      }
    }
  }
  async function listSharedFiles(shareUrl) {
    const url = shareUrl ?? "";
    const matched = SHARE_ID_RE.exec(url);
    if (matched === null) throw gyError(3, "parse", "光鸭分享链接格式不正确", "");
    const shareId = matched[1] ?? "";
    const codeMatched = SHARE_CODE_RE.exec(url);
    const code = codeMatched === null ? "" : codeMatched[1] ?? "";
    try {
      const body = code.length === 0 ? JSON.stringify({ shareId }) : JSON.stringify({ code, shareId });
      const text2 = await apiPost("/get_share_access_token", body);
      const data = objField(readJsonObject(text2), "data");
      const accessToken = data === null ? "" : jstr7(data, "accessToken");
      if (accessToken.length === 0) throw gyErrorFromBody("shareToken", text2);
      const out = [];
      await collectShareFiles(accessToken, "", "", 0, out, /* @__PURE__ */ new Set());
      return out;
    } catch (error) {
      if (error instanceof PanError2) throw error;
      throw gyError(3, "shareToken", "光鸭分享 Token 获取失败: " + messageOf6(error), "");
    }
  }
  async function listOwnFiles(parentId) {
    try {
      const text2 = await apiPost(
        "/file/get_file_list",
        JSON.stringify({ parentId, pageSize: PAGE_SIZE5, orderBy: 3, sortType: 1, fileTypes: [] })
      );
      const data = objField(readJsonObject(text2), "data");
      const raw = data === null ? null : data["list"];
      return raw === null || raw === void 0 ? [] : parseFileList(raw);
    } catch (error) {
      throw gyError(15, "fileList", "光鸭文件列表获取失败: " + messageOf6(error), "");
    }
  }
  async function ensureTempFolder() {
    const token = session;
    if (token === null) throw new Error("光鸭 Token 未初始化");
    if (token.kaiser_folder.length > 0) return token.kaiser_folder;
    const list = await listOwnFiles("");
    for (const file of list) {
      if (file.fileName === TEMP_DIR_NAME3) {
        token.kaiser_folder = file.fileId;
        persistToken(token);
        return token.kaiser_folder;
      }
    }
    try {
      const text2 = await apiPost(
        "/file/create_dir",
        JSON.stringify({ parentId: "", dirName: TEMP_DIR_NAME3 })
      );
      const data = objField(readJsonObject(text2), "data");
      const fileId = data === null ? "" : jstr7(data, "fileId");
      if (fileId.length === 0) throw gyErrorFromBody("saveDir", text2);
      token.kaiser_folder = fileId;
      persistToken(token);
      return fileId;
    } catch (error) {
      if (error instanceof PanError2) throw error;
      throw gyError(8, "saveDir", "光鸭临时目录创建失败: " + messageOf6(error), "");
    }
  }
  async function findSavedFile(fileName) {
    const list = await listOwnFiles(await ensureTempFolder());
    for (const file of list) {
      if (file.fileName === fileName) return file;
    }
    if (fileName.length > 0) {
      for (const file of list) {
        if (file.fileName.includes(fileName)) return file;
      }
    }
    return list.length > 0 ? list[0] ?? null : null;
  }
  async function waitTask(taskId) {
    for (let i = 0; i < TASK_POLL_LIMIT3; i += 1) {
      try {
        const text2 = await apiPost("/get_task_status", JSON.stringify({ taskId }));
        const data = objField(parseJsonObject(text2), "data");
        if (data !== null && jint4(data, "status", 0) === 2) return true;
      } catch {
      }
      if (i < TASK_POLL_LIMIT3 - 1) await sleep(TASK_POLL_INTERVAL_MS3);
    }
    return false;
  }
  async function clearTempFolder() {
    try {
      const list = await listOwnFiles(await ensureTempFolder());
      const fileIds = list.map((file) => file.fileId).filter((id) => id.length > 0);
      if (fileIds.length === 0) return true;
      const text2 = await apiPost("/file/delete_file", JSON.stringify({ fileIds }));
      const data = objField(parseJsonObject(text2), "data");
      const taskId = data === null ? "" : jstr7(data, "taskId");
      if (taskId.length === 0) return false;
      if (!await waitTask(taskId)) return false;
      try {
        await apiPost("/file/clear_recycle_bin", "", "text/plain");
        return true;
      } catch {
        return true;
      }
    } catch {
      return false;
    }
  }
  function scheduleCleanup() {
    if (cleanupScheduled) return;
    cleanupScheduled = true;
    const task = async () => {
      try {
        await sleep(CLEANUP_DELAY_MS);
        await clearTempFolder();
      } catch {
      } finally {
        cleanupScheduled = false;
      }
    };
    void task();
  }
  async function restoreShare(payload) {
    try {
      const parentId = await ensureTempFolder();
      const text2 = await apiPost(
        "/restore_share",
        JSON.stringify({
          accessToken: payload.accessToken,
          fileIds: [payload.fileId],
          parentId
        })
      );
      const data = objField(readJsonObject(text2), "data");
      const taskId = data === null ? "" : jstr7(data, "taskId");
      if (taskId.length === 0) return false;
      return await waitTask(taskId);
    } catch (error) {
      throw gyError(9, "save", "光鸭转存失败: " + messageOf6(error), "");
    }
  }
  async function requestSignedUrl(path3, body, stage) {
    try {
      const text2 = await apiPost(path3, body);
      const data = objField(readJsonObject(text2), "data");
      const signed = data === null ? "" : jstr7(data, "signedURL");
      if (signed.length === 0) throw gyErrorFromBody(stage, text2);
      return signed;
    } catch (error) {
      if (error instanceof PanError2) throw error;
      throw gyError(12, stage, "光鸭下载地址获取失败: " + messageOf6(error), "");
    }
  }
  function fetchDownloadUrl2(fileId) {
    return requestSignedUrl(
      "/get_res_download_url",
      JSON.stringify({ fileId }),
      "download"
    );
  }
  async function fetchSpeedUrl(fileId) {
    try {
      const text2 = await apiPost("/file/get_file_detail", JSON.stringify({ fileId }));
      const data = objField(parseJsonObject(text2), "data");
      const raw = data === null ? null : data["videoResource"];
      if (Array.isArray(raw)) {
        const resources = raw.filter((item) => isObject(item));
        const candidates = resources.filter((item) => jstr7(item, "gcid").length > 0);
        while (candidates.length > 0) {
          const index = bestResourceIndex(candidates);
          const picked = candidates.splice(index, 1)[0];
          try {
            return await requestSignedUrl(
              "/file/get_vod_download_url",
              JSON.stringify({ fileId, gcid: jstr7(picked ?? null, "gcid") }),
              "speed"
            );
          } catch {
          }
        }
      }
    } catch {
    }
    return "";
  }
  function playbackHeaders() {
    const headers = { "User-Agent": UA3 };
    const auth = authorization();
    if (auth.length > 0) headers.authorization = auth;
    return headers;
  }
  async function registerProxyStream2(url, headers) {
    if (url.length === 0) return null;
    const host2 = globalThis.irisHost;
    if (typeof host2?.registerProxyStream !== "function") return null;
    try {
      const local = await host2.registerProxyStream({ url, headers });
      return typeof local === "string" && local.length > 0 ? local : null;
    } catch {
      return null;
    }
  }
  async function isVip() {
    const token = session;
    const access = token === null ? "" : token.access_token;
    if (access.length === 0) return false;
    if (vipCache !== null && vipCache.token === access && Date.now() - vipCache.at < VIP_CACHE_TTL_MS) {
      return vipCache.vip;
    }
    try {
      const tokenType = token === null || token.token_type.length === 0 ? "Bearer" : token.token_type;
      const res = await request(ASSETS, {
        method: "POST",
        headers: {
          "user-agent": UA3,
          referer: REFERER,
          "content-type": "application/json",
          authorization: tokenType + " " + access
        },
        body: "",
        timeoutMs: REQUEST_TIMEOUT_MS,
        retries: 0
      });
      const json = parseJsonObject(typeof res.body === "string" ? res.body : "");
      const data = objField(json, "data");
      if (data !== null && "vipStatus" in data) {
        const vip = jint4(data, "vipStatus", 3) !== 3;
        vipCache = { token: access, at: Date.now(), vip };
        return vip;
      }
    } catch {
    }
    return false;
  }
  async function requestShare(req) {
    const list = await listSharedFiles(req.b);
    if (list.length === 0) {
      throw gyError(14, "resolveShare", "光鸭分享中没有可播放的媒体文件", "");
    }
    const files = [];
    for (const file of list) {
      const payload = {
        fileId: file.fileId,
        fileName: file.fileName,
        accessToken: file.accessToken
      };
      let display = "";
      if (file.fileSize > 0) display += "[" + formatSize3(file.fileSize) + "]";
      display += file.fileName.replace(/#/g, "").replace(/\$/g, "");
      if (!isEmpty9(file.parentPath)) display += " [" + file.parentPath + "]";
      files.push({
        a: file.fileId,
        b: display,
        c: file.fileSize,
        d: JSON.stringify(payload)
      });
    }
    return { provider: req.a, files };
  }
  async function parseToken6(token) {
    const payload = decodePlayPayload5(typeof token.b === "string" ? token.b : "");
    if (payload === null || payload.fileId.length === 0) {
      throw gyError(11, "resolvePlay", "光鸭播放参数无效", "");
    }
    await withAuthLock(async () => {
      try {
        const loaded = loadSessionToken();
        if (loaded === null) {
          throw gyError(5, "auth", "还没有配置光鸭 Token，请先去配置中心登录光鸭", "");
        }
        if (loaded.access_token.length === 0) {
          throw gyError(6, "auth", "光鸭 Token 无效，请重新登录光鸭", "");
        }
        if (tokenNeedsRefresh(loaded.access_token)) {
          if (loaded.refresh_token.length === 0) {
            throw gyError(6, "auth", "光鸭 Token 已过期且无法刷新，请重新登录光鸭", "");
          }
          await refreshAccessToken();
        }
        await ensureTempFolder();
      } catch (error) {
        if (error instanceof PanError2) throw error;
        throw gyError(6, "auth", "光鸭 Token 检查失败: " + messageOf6(error), "");
      }
    });
    try {
      let saved = await findSavedFile(payload.fileName);
      let reusable = saved !== null && saved.fileId.length > 0 && payload.fileName.length > 0 && (saved.fileName === payload.fileName || saved.fileName.includes(payload.fileName));
      if (!reusable) {
        let ok = false;
        try {
          ok = await restoreShare(payload);
        } catch (error) {
          if (!/空间|容量|quota|full/i.test(messageOf6(error))) throw error;
          await clearTempFolder();
          ok = await restoreShare(payload);
        }
        if (!ok) throw gyError(9, "save", "光鸭转存失败", "");
        saved = await findSavedFile(payload.fileName);
        reusable = saved !== null && saved.fileId.length > 0 && (payload.fileName.length === 0 || saved.fileName === payload.fileName || saved.fileName.includes(payload.fileName));
      }
      if (!reusable || saved === null || saved.fileId.length === 0) {
        throw gyError(9, "save", "光鸭转存后未找到文件", "");
      }
      const downloadUrl = await fetchDownloadUrl2(saved.fileId);
      let speedUrl = await fetchSpeedUrl(saved.fileId);
      scheduleCleanup();
      if (speedUrl.length === 0) speedUrl = downloadUrl;
      let headers = playbackHeaders();
      const type = payload.fileName.toLowerCase().includes(".iso") ? "video/x-iso" : "";
      const mode = token.c ?? "";
      let url = speedUrl;
      if (mode === "original") {
        if (await isVip()) {
          url = downloadUrl;
        } else {
          const local = await registerProxyStream2(downloadUrl, headers);
          if (local !== null) {
            url = local;
            headers = {};
          } else {
            url = downloadUrl;
          }
        }
      }
      if (url.length > 0) return { url, type, headers };
      throw gyError(11, "resolvePlay", "光鸭播放地址为空", "");
    } catch (error) {
      if (error instanceof PanError2) throw error;
      throw gyError(11, "play", "光鸭播放地址获取失败: " + messageOf6(error), "");
    }
  }
  function match(url) {
    return typeof url === "string" && SHARE_LINK_RE6.test(url);
  }
  function share(url) {
    if (match(url)) return makeShare(PROVIDER7, url, url, "");
    throw gyError(2, "parse", "不是有效的光鸭分享链接", "");
  }
  function credential() {
    return null;
  }
  const meta = { key: PROVIDER7, name: DISPLAY_NAME };
  return {
    id: () => PROVIDER7,
    match,
    share,
    request: requestShare,
    parse: parseToken6,
    credential,
    meta: () => meta
  };
}

// src/engine/sites/_bases/pan/install.ts
var cached = null;
var activeCreds = {};
var KEY_MAP = {
  Wex_baidu_cookie: { pan: "baidu", field: "cookie" },
  Wexfnw_baiduuk: { pan: "baidu", field: "ukWhitelist" },
  Wex_quark_cookie: { pan: "quark", field: "cookie" },
  Wex_pan115_cookie: { pan: "p115", field: "cookie" },
  Wex_ucpan_cookie: { pan: "uc", field: "cookie" },
  Wex_ucpan_token: { pan: "uc", field: "access_token" },
  Wex_ucpan_device_id: { pan: "uc", field: "device_id" },
  Wex_123_Login: { pan: "p123", field: "cookie" },
  Wex_new139_device: { pan: "p139", field: "device" },
  thunderCfg: { pan: "thunder", field: "thunderCfg" },
  Wex_new139_session: { pan: "p139", field: "session" },
  Wex_139_cookie: { pan: "p139", field: "cookie" },
  Wex_139_user: { pan: "p139", field: "user" }
};
function hostApi() {
  const h = globalThis.irisHost;
  return h ?? null;
}
function readCreds(panId) {
  const local = activeCreds[panId];
  if (local && Object.keys(local).length > 0) return local;
  const api = hostApi();
  try {
    const v = api?.getPanCreds?.(panId);
    if (v && typeof v === "object" && Object.keys(v).length > 0) return v;
  } catch {
  }
  return null;
}
function setActiveCreds(creds2) {
  activeCreds = creds2 && typeof creds2 === "object" ? creds2 : {};
}
function buildPanDrivers() {
  return {
    // 本次请求的 creds 优先，其次宿主 getPanCreds（与其它驱动共用 readCreds 语义）
    quark: createQuarkDriver(() => readCreds("quark")?.cookie ?? ""),
    uc: createUcDriver(() => readCreds("uc")?.cookie ?? ""),
    baidu: createBaiduDriver(() => readCreds("baidu")?.cookie ?? "", () => readCreds("baidu")?.ukWhitelist ?? ""),
    pan189: createTianyiDriver(() => readCreds("p189") ?? {}),
    pan139: createPan139Driver(() => readCreds("p139") ?? {}),
    pan115: createPan115Driver(() => readCreds("p115")?.cookie ?? ""),
    pan123: createPan123Driver(() => readCreds("p123")?.cookie ?? ""),
    guangya: createGuangyaDriver(() => readCreds("guangya") ?? {}),
    thunder: createThunderDriver(() => readCreds("thunder") ?? {}),
    direct: createDirect()
  };
}
function getPanHub() {
  if (cached) return cached;
  bindPan369Settings(
    (key, fallback) => {
      const map = KEY_MAP[key];
      if (!map) return fallback;
      const creds2 = readCreds(map.pan);
      if (!creds2) return fallback;
      const v = creds2[map.field];
      return typeof v === "string" && v.length > 0 ? v : fallback;
    },
    (key, value2) => {
      const map = KEY_MAP[key];
      if (!map) return;
      if (typeof value2 !== "string" || value2.length === 0) return;
      persistPanCreds(map.pan, { [map.field]: value2 });
    }
  );
  cached = createPanHub(buildPanDrivers());
  return cached;
}

// src/engine/sites/pan4k/shared.ts
var UA4 = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
var PAN_RULES = [
  { pan: "quark", label: "夸克", host: /(^|\.)pan\.quark\.cn$/i, path: /^\/s\/[A-Za-z0-9]+/i },
  { pan: "uc", label: "UC", host: /(^|\.)(drive\.uc\.cn|fast\.uc\.cn|uc\.cn)$/i, path: /\/s\/[A-Za-z0-9_-]+/i },
  { pan: "baidu", label: "百度", host: /(^|\.)pan\.baidu\.com$/i, path: /^\/s\/[A-Za-z0-9_-]+/i },
  {
    pan: "pan115",
    label: "115",
    host: /(^|\.)(115\.com|115cdn\.com|115vod\.com|anxia\.com)$/i,
    path: /\/s\/[A-Za-z0-9_-]+/i
  },
  {
    pan: "pan123",
    label: "123",
    host: /(^|\.)(123pan\.com|123pan\.cn|123684\.com|123865\.com|123912\.com|123592\.com|123yun\.[a-z.]+|[a-z0-9-]+\.share\.[a-z0-9.-]+)$/i,
    path: /^\/(?:s|123pan)\/[A-Za-z0-9_-]+/i
  },
  { pan: "xunlei", label: "迅雷", host: /(^|\.)pan\.xunlei\.com$/i, path: /^\/s\/[A-Za-z0-9_-]+/i },
  { pan: "aliyun", label: "阿里", host: /(^|\.)(alipan\.com|aliyundrive\.com)$/i },
  { pan: "guangya", label: "光鸭", host: /(^|\.)guangyapan\.com$/i, path: /^\/s\/[^\s]+/i },
  {
    pan: "pan189",
    label: "天翼",
    host: /(^|\.)(cloud\.189\.cn|content\.21cn\.com)$/i,
    path: /\/t\/[A-Za-z0-9]+|\/web\/share\?[^\s#]*?code=|[?&#]shareCode=/i
  },
  {
    pan: "pan139",
    label: "移动",
    host: /(^|\.)139\.com$/i,
    path: /\/shareweb\/#\/w\/i\/|\/(?:w|p|m)\/i\/|[?&](?:linkID|code)=/i
  }
];
var LINK_PRIORITY = [
  "quark",
  "uc",
  "baidu",
  "pan115",
  "pan123",
  "xunlei",
  "guangya",
  "pan189",
  "pan139",
  "aliyun"
];
var TRAILING_JUNK_RE = /[\s"'<>),.;!?\]}，。；：、！？）】》」』”’…—]+$/u;
var LEADING_JUNK_RE = /^[\s"'<(\[（【《「『“‘]+/u;
function hostOf2(url) {
  const m = /^https?:\/\/([^/?#]+)/i.exec(String(url ?? "").trim());
  if (!m) return "";
  return (m[1] ?? "").toLowerCase().replace(/:\d+$/, "");
}
function originOf2(url) {
  const m = /^(https?:\/\/[^/?#]+)/i.exec(String(url ?? "").trim());
  return m ? m[1] ?? "" : "";
}
function unescapeUrl(raw) {
  return String(raw ?? "").replace(/\\\//g, "/").replace(/\\u002[fF]/g, "/").replace(/&#x2F;/gi, "/").replace(/&#47;/g, "/").replace(/&quot;/gi, '"').replace(/&nbsp;/gi, " ").replace(/&#160;/g, " ").replace(/&amp;/gi, "&").trim();
}
function panOfUrl(url) {
  const text2 = unescapeUrl(String(url ?? "").trim());
  const m = /^https?:\/\/([^/?#]+)([^\s]*)/i.exec(text2);
  if (!m) return null;
  const host2 = (m[1] ?? "").toLowerCase().replace(/:\d+$/, "");
  const rest = m[2] ?? "";
  for (const r of PAN_RULES) {
    if (!r.host.test(host2)) continue;
    if (r.path && !r.path.test(rest)) continue;
    return r;
  }
  return null;
}
function isYdypToken(text2) {
  return /^ydyp_[a-f0-9]+$/i.test(String(text2 ?? "").trim());
}
function linkRank(link) {
  if (isYdypToken(link)) {
    const idx2 = LINK_PRIORITY.indexOf("pan139");
    return idx2 >= 0 ? idx2 : LINK_PRIORITY.length;
  }
  const rule = panOfUrl(link);
  if (!rule) return LINK_PRIORITY.length;
  const idx = LINK_PRIORITY.indexOf(rule.pan);
  return idx >= 0 ? idx : LINK_PRIORITY.length;
}
function orderShareLinks(links) {
  const unique = [];
  const seen = /* @__PURE__ */ new Set();
  for (const raw of links) {
    const link = String(raw ?? "").trim();
    if (!link || seen.has(link)) continue;
    seen.add(link);
    unique.push(link);
  }
  return unique.map((link, index) => ({ link, index, rank: linkRank(link) })).sort((a, b) => a.rank === b.rank ? a.index - b.index : a.rank - b.rank).map((x) => x.link);
}
function extractShareLinks(html) {
  const source = String(html ?? "");
  const decodedSource = unescapeUrl(source);
  const seen = /* @__PURE__ */ new Set();
  const push = (raw) => {
    let text2 = unescapeUrl(raw);
    text2 = text2.replace(/[\u200b-\u200d\ufeff]/g, "");
    text2 = text2.replace(LEADING_JUNK_RE, "").replace(TRAILING_JUNK_RE, "");
    if (!text2) return;
    if (isYdypToken(text2)) {
      seen.add(text2);
      return;
    }
    if (!/^https?:\/\//i.test(text2)) return;
    const rule = panOfUrl(text2);
    if (!rule) return;
    if (rule.pan === "pan123" && /(^|\.)123yun\.[a-z.]+$/i.test(hostOf2(text2))) {
      const m = /^https?:\/\/[^/?#]+(\/[^\s]*)?$/i.exec(text2);
      text2 = "https://www.123pan.com" + (m?.[1] ?? "/");
    }
    seen.add(text2);
  };
  const scan = (text2) => {
    for (const m of text2.matchAll(/https?:\/\/[^\s"'<>\\]+/gi)) {
      push(m[0]);
    }
  };
  scan(decodedSource);
  for (const m of decodedSource.matchAll(/https?%(?:25)*3A%(?:25)*2F%(?:25)*2F[^\s"'<>\\]+/gi)) {
    let candidate = m[0];
    for (let depth = 0; depth < 2; depth += 1) {
      try {
        const next = decodeURIComponent(candidate);
        scan(next);
        if (!/https?%(?:25)*3A%(?:25)*2F/i.test(next)) break;
        candidate = next;
      } catch {
        break;
      }
    }
  }
  for (const m of decodedSource.matchAll(/ydyp_[a-f0-9]+/gi)) push(m[0]);
  return orderShareLinks([...seen]);
}
function textOf3(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
}

// src/engine/sites/pan4k/cms.ts
function stripNoise(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
}
function panAuthMessage(msg) {
  if (/未配置|Cookie|凭证|登录|授权/i.test(msg)) return { error_code: "PAN_AUTH_REQUIRED", message: msg };
  return { message: msg };
}
function parseToken(tok) {
  try {
    const raw = JSON.parse(b64decode(tok));
    if (!raw || typeof raw !== "object") return null;
    return { a: String(raw.a ?? ""), b: String(raw.b ?? ""), c: String(raw.c ?? ""), d: String(raw.d ?? "") };
  } catch {
    return null;
  }
}
function parseSuggestPayload(text2) {
  const trimmed = text2.trim();
  if (!(trimmed.startsWith("{") || trimmed.startsWith("["))) return null;
  try {
    const data = JSON.parse(trimmed);
    const rawList = Array.isArray(data) ? data : data && typeof data === "object" ? data.list : void 0;
    if (!Array.isArray(rawList) || rawList.length === 0) return null;
    const items2 = rawList.filter((x) => !!x && typeof x === "object");
    return items2.length > 0 ? items2 : null;
  } catch {
    return null;
  }
}
function createPanCmsSite(cfg2) {
  const suggestPath = cfg2.suggestPath ?? "/index.php/ajax/suggest";
  const detailPath = cfg2.detailPath ?? "/index.php/vod/detail/id/{id}.html";
  const searchPath = cfg2.searchPath ?? "/index.php/vod/search.html?wd={kw}";
  const htmlSearchPaths = [];
  const addSearchPath = (p) => {
    if (p && !htmlSearchPaths.includes(p)) htmlSearchPaths.push(p);
  };
  if (cfg2.key === "duoduo") {
    addSearchPath("/index.php/vod/search.html?wd={kw}");
    addSearchPath(searchPath);
  } else {
    addSearchPath(searchPath);
    addSearchPath("/index.php/vod/search.html?wd={kw}");
  }
  const filterSuggest = cfg2.filterSuggestByKeyword ?? cfg2.key === "huajuan";
  const extraHosts = cfg2.fallbackHosts ?? (cfg2.key === "huajuan" ? ["https://www.guangyashe.top"] : []);
  async function fetchFromHost(ctx, base2, path3, deadline) {
    const remain = deadline - Date.now();
    if (remain < 300) return null;
    const origin = base2.replace(/\/+$/, "");
    try {
      const page = await fetchPage({ ...ctx.site, hosts: [origin] }, path3, {}, {
        maxHosts: 1,
        charset: "utf-8",
        timeoutMs: Math.min(remain, 8e3),
        headers: { "User-Agent": UA4, Referer: origin + "/" },
        cancelToken: ctx.cancelToken
      });
      if (page.html && page.html.trim().length > 0) {
        return { text: page.html, base: page.base || origin };
      }
    } catch {
    }
    return null;
  }
  async function fetchPath(ctx, path3) {
    const merged = [];
    const seen = /* @__PURE__ */ new Set();
    for (const h of [...ctx.site.hosts ?? [], ...extraHosts]) {
      const base2 = String(h ?? "").trim().replace(/\/+$/, "");
      if (!base2 || seen.has(base2)) continue;
      seen.add(base2);
      merged.push(base2);
    }
    if (merged.length === 0) return null;
    const ordered = [];
    const seenOrdered = /* @__PURE__ */ new Set();
    for (const h of candidateHosts({ ...ctx.site, hosts: merged })) {
      const base2 = String(h ?? "").trim().replace(/\/+$/, "");
      if (!base2 || seenOrdered.has(base2)) continue;
      seenOrdered.add(base2);
      ordered.push(base2);
    }
    const deadline = Date.now() + (ctx.site.limits?.timeoutMs ?? 15e3);
    const firstTwo = ordered.slice(0, 2);
    if (firstTwo.length > 0) {
      const winner = await new Promise((resolve) => {
        let pending = firstTwo.length;
        let settled = false;
        for (const base2 of firstTwo) {
          fetchFromHost(ctx, base2, path3, deadline).then((r) => {
            if (settled) return;
            if (r) {
              settled = true;
              resolve(r);
            } else if (--pending === 0) {
              settled = true;
              resolve(null);
            }
          }).catch(() => {
            if (settled) return;
            if (--pending === 0) {
              settled = true;
              resolve(null);
            }
          });
        }
      });
      if (winner) return winner;
    }
    for (const base2 of ordered.slice(2)) {
      if (Date.now() > deadline - 200) break;
      const r = await fetchFromHost(ctx, base2, path3, deadline);
      if (r) return r;
    }
    return null;
  }
  function absUrl4(baseUrl, path3) {
    if (!path3) return "";
    if (/^https?:\/\//i.test(path3)) return path3;
    return path3.startsWith("/") ? baseUrl + path3 : baseUrl + "/" + path3;
  }
  function pageTitle(html) {
    const clean = stripNoise(html);
    const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(clean);
    if (h1) return textOf3(h1[1] ?? "");
    const t = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(clean);
    return t ? textOf3(t[1] ?? "") : "";
  }
  function pagePoster(html) {
    const og = /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i.exec(html) ?? /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i.exec(html);
    if (og) return og[1] ?? "";
    const img = /<img[^>]+(?:data-original|data-src|src)=["']([^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i.exec(html);
    return img ? img[1] ?? "" : "";
  }
  const DEFAULT_DETAIL_HREF_RE = /(?:voddetail\/|\/vod\/detail\/(?:id\/)?|\/detail\/)(\d+)(?:\.html)?/i;
  function parseListHtml2(html, base2) {
    const clean = stripNoise(html);
    const byId = /* @__PURE__ */ new Map();
    for (const m of clean.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      const attrs = m[1] ?? "";
      const href = /\bhref\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1] ?? "";
      const idm = DEFAULT_DETAIL_HREF_RE.exec(href);
      if (!idm) continue;
      const id = idm[1] ?? "";
      if (!id) continue;
      const innerHtml = m[2] ?? "";
      const cls = /\bclass\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1] ?? "";
      const lowPriority = /poster|cover|pic|play|btn|button|download|note|tag/i.test(cls);
      const titleAttr = /\btitle\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1] ?? "";
      const innerTitle = textOf3(innerHtml);
      const imgAlt = /\balt\s*=\s*["']([^"']*)["']/i.exec(innerHtml)?.[1] ?? "";
      const title = lowPriority ? textOf3(imgAlt) || textOf3(titleAttr) || innerTitle : textOf3(titleAttr) || innerTitle || textOf3(imgAlt);
      const score = (lowPriority ? 0 : 1e3) + Math.min(title.length, 300);
      const existing = byId.get(id);
      if (existing) {
        if (title && score > existing.score) {
          existing.item.vod_name = title;
          existing.score = score;
        }
        if (!existing.item.vod_pic) {
          const imgAround = /(?:data-original|data-src|src)=["']([^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i.exec(
            clean.slice(Math.max(0, (m.index ?? 0) - 500), (m.index ?? 0) + innerHtml.length + 250)
          );
          if (imgAround) existing.item.vod_pic = absUrl4(base2, imgAround[1] ?? "");
        }
        continue;
      }
      const imgInAnchor = /(?:data-original|data-src|src)=["']([^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i.exec(innerHtml);
      const imgBefore = imgInAnchor ? null : /(?:data-original|data-src|src)=["']([^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i.exec(
        clean.slice(Math.max(0, (m.index ?? 0) - 500), m.index ?? 0)
      );
      const pic = imgInAnchor?.[1] ?? imgBefore?.[1] ?? "";
      byId.set(id, {
        item: {
          vod_id: id,
          vod_name: title,
          ...pic ? { vod_pic: absUrl4(base2, pic) } : {}
        },
        score
      });
    }
    return [...byId.values()].map((x) => x.item);
  }
  function inferPageCount5(html, itemCount, pg) {
    let max = pg;
    for (const m of html.matchAll(/[?&]page=(\d+)/gi)) {
      const n = Number(m[1] ?? 0);
      if (n > max && n < 1e4) max = n;
    }
    for (const m of html.matchAll(/\/page\/(\d+)(?:\/|\.html|[?#])/gi)) {
      const n = Number(m[1] ?? 0);
      if (n > max && n < 1e4) max = n;
    }
    const total = /当前页\/总页数[^>]*>\s*\d+\s*\/\s*(\d+)/i.exec(html);
    if (total) max = Math.max(max, Number(total[1] ?? 0) || 0);
    if (itemCount >= 15) max = Math.max(max, pg + 1);
    return max;
  }
  function extractDetailId2(raw) {
    const m = DEFAULT_DETAIL_HREF_RE.exec(raw) ?? /(\d+)(?:\.html)?(?:[?#].*)?$/i.exec(raw.trim());
    if (m?.[1]) return m[1];
    return raw.replace(/\D/g, "");
  }
  async function search23(ctx, wd, pg) {
    const pageNo = Math.max(1, Number(pg) || 1);
    if (cfg2.useSuggest !== false) {
      const sep = suggestPath.includes("?") ? "&" : "?";
      const suggestUrl = `${suggestPath}${sep}mid=1&wd=${encodeURIComponent(wd)}&limit=50`;
      const hit = await fetchPath(ctx, suggestUrl);
      if (hit) {
        const items2 = parseSuggestPayload(hit.text);
        if (items2) {
          const needle = wd.trim().toLowerCase();
          const filtered = filterSuggest ? items2.filter((it) => String(it.name ?? "").toLowerCase().includes(needle)) : items2;
          const list = filtered.filter((it) => it && (it.id !== void 0 || it.name)).map((it) => ({
            vod_id: String(it.id ?? ""),
            vod_name: String(it.name ?? ""),
            vod_pic: absUrl4(hit.base, String(it.pic ?? "")),
            ...it.remark ? { vod_remarks: String(it.remark) } : {}
          })).filter((v) => v.vod_id !== "");
          if (list.length > 0) return { page: 1, pagecount: 1, list };
        }
      }
    }
    let emptyPage = null;
    for (const tpl of htmlSearchPaths) {
      const searchUrl = tpl.replace("{kw}", encodeURIComponent(wd)).replace("{pg}", String(pageNo));
      const page = await fetchPath(ctx, searchUrl);
      if (!page) continue;
      const list = parseListHtml2(page.text, page.base);
      if (list.length > 0) {
        return { page: pageNo, pagecount: inferPageCount5(page.text, list.length, pageNo), list };
      }
      if (!emptyPage) emptyPage = page;
    }
    if (emptyPage) {
      return { page: pageNo, pagecount: inferPageCount5(emptyPage.text, 0, pageNo), list: [] };
    }
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "站点没有可用域名" };
  }
  async function detail23(ctx, id) {
    const raw = String(id ?? "").trim();
    if (!raw) return { list: [] };
    if (panOfUrl(raw)) {
      const vod2 = { vod_id: raw, vod_name: cfg2.fallbackName ?? raw, vod_play_from: "", vod_play_url: "" };
      return expand5(vod2, [raw], ctx);
    }
    const digits = extractDetailId2(raw);
    if (!digits) return { list: [] };
    const hit = await fetchPath(ctx, detailPath.replace("{id}", digits));
    if (!hit) return { list: [] };
    const vod = {
      vod_id: raw,
      vod_name: pageTitle(hit.text).replace(/详情介绍.*$/, "").trim() || (cfg2.fallbackName ?? ""),
      vod_play_from: "",
      vod_play_url: ""
    };
    const poster = pagePoster(hit.text);
    if (poster) vod.vod_pic = absUrl4(hit.base, poster);
    const links = extractShareLinks(hit.text);
    if (links.length === 0) return { list: [vod], message: "详情页未找到网盘分享链接" };
    return expand5(vod, links, ctx);
  }
  async function expand5(vod, links, ctx) {
    setActiveCreds(ctx.creds);
    try {
      const hub = getPanHub();
      const r = await hub.resolveShareToVod(vod, links);
      if (r.ok) return { list: [vod] };
      return { list: [], ...panAuthMessage(r.message || "网盘解析失败") };
    } catch (e) {
      return { list: [], ...panAuthMessage(e instanceof Error && e.message ? e.message : "网盘解析失败") };
    }
  }
  async function play23(ctx, tok, _flag) {
    setActiveCreds(ctx.creds);
    const t = parseToken(String(tok ?? ""));
    if (!t) return { parse: 0, url: "", message: "播放参数无效" };
    try {
      const hub = getPanHub();
      const r = await hub.resolvePlay(t);
      if (!r.url) return { parse: 0, url: "", message: "播放失败" };
      const out = { parse: 0, url: r.url };
      if (r.headers && Object.keys(r.headers).length > 0) out.header = r.headers;
      if (r.type) out.format = r.type;
      return out;
    } catch (e) {
      return {
        kind: "error",
        parse: 0,
        url: "",
        error_code: "SITE_UNAVAILABLE",
        message: e instanceof Error && e.message ? e.message : "播放失败"
      };
    }
  }
  return { search: search23, detail: detail23, play: play23 };
}

// src/engine/sites/pan4k/panku.ts
init_log();
var ACCEPT_HTML = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8";
var ACCEPT_JSON = "application/json, text/plain, */*";
var ACCEPT_LANGUAGE = "zh-CN,zh;q=0.9";
var SEARCH_PATH = "/vodsearch/-------------.html";
var DETAIL_PATH = "/voddetail/";
var FETCH_PATH = "/openapi/resources/fetch.php";
var GATE_PATH = "/openapi/resources/turnstile_gate.php";
var OPEN_PATH = "/openapi/resources/open.php";
var DEFAULT_POW_BITS = 14;
var POW_MAX_ATTEMPTS = 5e6;
var POW_BUDGET_MS = 1e4;
var SEARCH_FULL_PAGE = 20;
var OPEN_PER_PROVIDER = 3;
var OPEN_POOL_SIZE = 3;
var TRANSIENT_RETRY_DELAY_MS = 350;
var MAX_REPORTED_OPEN_ERRORS = 5;
var PROVIDER_ORDER = [
  "quark",
  "uc",
  "baidu",
  "pan115",
  "pan123",
  "pan189",
  "pan139",
  "guangya",
  "thunder"
];
var PankuSiteError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "PankuSiteError";
  }
};
var PankuGateError = class extends Error {
  constructor(message) {
    super(message);
    this.code = "PAN_GATE_REQUIRED";
    this.name = "PankuGateError";
  }
};
function isRecord3(value2) {
  return typeof value2 === "object" && value2 !== null && !Array.isArray(value2);
}
function asObject2(value2) {
  return isRecord3(value2) ? value2 : null;
}
function strValue(value2) {
  if (typeof value2 === "string") return value2;
  if (typeof value2 === "number" && Number.isFinite(value2)) return String(value2);
  if (typeof value2 === "boolean") return value2 ? "true" : "false";
  return "";
}
function parseJsonRecord(text2) {
  try {
    const value2 = JSON.parse(text2);
    return isRecord3(value2) ? value2 : null;
  } catch {
    return null;
  }
}
function errorMessage(error, fallback) {
  if (error instanceof Error && error.message.trim().length > 0) return error.message;
  const text2 = strValue(error).trim();
  return text2.length > 0 ? text2 : fallback;
}
function pause(ms) {
  return new Promise((resolve) => {
    const g = globalThis;
    if (typeof g.setTimeout === "function") g.setTimeout(() => resolve(), ms);
    else resolve();
  });
}
function decodeEntities(text2) {
  return text2.replace(/&(#x[0-9a-f]+|#\d+|nbsp|amp|quot|apos|lt|gt);/gi, (whole, entity) => {
    const lower = entity.toLowerCase();
    if (lower === "nbsp") return " ";
    if (lower === "amp") return "&";
    if (lower === "quot") return '"';
    if (lower === "apos") return "'";
    if (lower === "lt") return "<";
    if (lower === "gt") return ">";
    const numeric = lower.startsWith("#x") ? Number.parseInt(lower.slice(2), 16) : lower.startsWith("#") ? Number.parseInt(lower.slice(1), 10) : Number.NaN;
    if (!Number.isFinite(numeric) || numeric <= 0 || numeric > 1114111) return whole;
    try {
      return String.fromCodePoint(numeric);
    } catch {
      return whole;
    }
  });
}
function attrOf(tag, name) {
  const pattern = new RegExp(
    "\\b" + name + `\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>\`]+))`,
    "i"
  );
  const m = pattern.exec(tag);
  if (!m) return "";
  return decodeEntities(m[1] ?? m[2] ?? m[3] ?? "").trim();
}
function absUrl(base2, raw) {
  const value2 = raw.trim();
  if (!value2 || /^(?:data|javascript):/i.test(value2)) return "";
  if (/^https?:\/\//i.test(value2)) return value2;
  if (value2.startsWith("//")) return "https:" + value2;
  return base2 + (value2.startsWith("/") ? value2 : "/" + value2);
}
function normalizedPage(pg) {
  return Number.isFinite(pg) ? Math.max(1, Math.trunc(pg)) : 1;
}
function absoluteOrigin(url) {
  const m = /^(https?:\/\/[^/?#]+)/i.exec(url.trim());
  return m ? (m[1] ?? "").toLowerCase() : "";
}
function normalizeBase(raw) {
  const text2 = String(raw ?? "").trim().replace(/\/+$/, "");
  if (!/^https?:\/\/[^/?#]+/i.test(text2)) return "";
  return text2;
}
function resolveSameOriginUrl(base2, raw) {
  const value2 = raw.trim();
  if (!value2) return null;
  if (/^https?:\/\//i.test(value2)) {
    return absoluteOrigin(value2) === absoluteOrigin(base2) ? value2 : null;
  }
  if (value2.startsWith("//")) return null;
  return base2 + (value2.startsWith("/") ? value2 : "/" + value2);
}
function appendQueryParam(url, key, value2) {
  const encodedKey = encodeURIComponent(key);
  const encodedValue = encodeURIComponent(value2);
  const present = new RegExp("[?&]" + encodedKey + "(?:=|&|#|$)", "i").test(url);
  if (present) return url;
  return url + (url.indexOf("?") >= 0 ? "&" : "?") + encodedKey + "=" + encodedValue;
}
function withJsonFlag(url) {
  if (/[?&]json=1(?:&|#|$)/i.test(url)) return url;
  if (/[?&]json=[^&#]*/i.test(url)) return url.replace(/([?&])json=[^&#]*/i, "$1json=1");
  return appendQueryParam(url, "json", "1");
}
function withProgressFlag(url) {
  if (/[?&]progress=1(?:&|#|$)/i.test(url)) return url;
  if (/[?&]progress=[^&#]*/i.test(url)) {
    return url.replace(/([?&])progress=[^&#]*/i, "$1progress=1");
  }
  return appendQueryParam(url, "progress", "1");
}
var sessions = /* @__PURE__ */ new Map();
var preferredBase = "";
function absorbCookieHeader(jar, header) {
  for (const part of header.split(";")) {
    const piece = part.trim();
    const eq = piece.indexOf("=");
    if (eq <= 0) continue;
    const name = piece.slice(0, eq).trim();
    const value2 = piece.slice(eq + 1).trim();
    if (!name) continue;
    if (value2) jar.set(name, { value: value2, expiresAt: null });
    else jar.delete(name);
  }
}
function absorbSetCookies(session, setCookies) {
  for (const raw of setCookies ?? []) {
    const segments = String(raw ?? "").split(";").map((part) => part.trim()).filter(Boolean);
    const first = segments.shift() ?? "";
    const eq = first.indexOf("=");
    if (eq <= 0) continue;
    const name = first.slice(0, eq).trim();
    const value2 = first.slice(eq + 1).trim();
    if (!name) continue;
    let maxAge = null;
    let expiresAt = null;
    for (const attr3 of segments) {
      if (/^max-age\s*=/i.test(attr3)) {
        const parsed = Number.parseInt(attr3.slice(attr3.indexOf("=") + 1).trim(), 10);
        if (Number.isFinite(parsed)) maxAge = parsed;
      } else if (/^expires\s*=/i.test(attr3)) {
        const parsed = Date.parse(attr3.slice(attr3.indexOf("=") + 1).trim());
        if (Number.isFinite(parsed)) expiresAt = parsed;
      }
    }
    const expired = value2 === "" || maxAge !== null && maxAge <= 0 || maxAge === null && expiresAt !== null && expiresAt <= Date.now();
    if (expired) {
      session.cookies.delete(name);
      continue;
    }
    session.cookies.set(name, {
      value: value2,
      expiresAt: maxAge !== null ? Date.now() + maxAge * 1e3 : expiresAt
    });
  }
}
function cookieHeaderOf(session) {
  const now = Date.now();
  const parts = [];
  for (const [name, cookie] of session.cookies.entries()) {
    if (cookie.expiresAt !== null && cookie.expiresAt <= now) {
      session.cookies.delete(name);
      continue;
    }
    parts.push(name + "=" + cookie.value);
  }
  return parts.join("; ");
}
function headerValueIgnoreCase(headers, name) {
  const wanted = name.toLowerCase();
  for (const [key, value2] of Object.entries(headers ?? {})) {
    if (key.toLowerCase() === wanted) return String(value2 ?? "");
  }
  return "";
}
function getSession(ctx, base2) {
  const key = base2.toLowerCase();
  const existing = sessions.get(key);
  if (existing) return existing;
  const jar = /* @__PURE__ */ new Map();
  const preset = headerValueIgnoreCase(ctx.site.headers, "cookie");
  if (preset) absorbCookieHeader(jar, preset);
  const session = { base: base2, cookies: jar, tail: Promise.resolve() };
  sessions.set(key, session);
  return session;
}
async function withSessionLock(session, task) {
  const previous = session.tail;
  let release;
  session.tail = new Promise((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    return await task();
  } finally {
    release();
  }
}
function orderedBases(ctx) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const host2 of ctx.site.hosts ?? []) {
    const base2 = normalizeBase(host2);
    if (!base2 || seen.has(base2)) continue;
    seen.add(base2);
    out.push(base2);
  }
  if (preferredBase) {
    const idx = out.indexOf(preferredBase);
    if (idx > 0) {
      out.splice(idx, 1);
      out.unshift(preferredBase);
    }
  }
  return out;
}
function requestHeaders(ctx, base2, session, extra = {}) {
  const headers = {};
  for (const [key, value2] of Object.entries(ctx.site.headers ?? {})) {
    if (key.toLowerCase() !== "cookie") headers[key] = String(value2 ?? "");
  }
  headers["User-Agent"] = UA4;
  headers.Accept = ACCEPT_HTML;
  headers["Accept-Language"] = ACCEPT_LANGUAGE;
  headers.Referer = base2 + "/";
  for (const [key, value2] of Object.entries(extra)) {
    deleteHeaderIgnoreCase(headers, key);
    headers[key] = value2;
  }
  deleteHeaderIgnoreCase(headers, "cookie");
  const jar = cookieHeaderOf(session);
  if (jar) headers.Cookie = jar;
  return headers;
}
function deleteHeaderIgnoreCase(headers, name) {
  const wanted = name.toLowerCase();
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === wanted) delete headers[key];
  }
}
function requestTimeout(ctx, minimum = 0) {
  const configured = typeof ctx.site.limits?.timeoutMs === "number" && Number.isFinite(ctx.site.limits.timeoutMs) ? ctx.site.limits.timeoutMs : 15e3;
  return Math.min(3e4, Math.max(1e3, Math.max(configured, minimum)));
}
async function requestSite(ctx, base2, session, pathOrUrl, options = {}) {
  const url = resolveSameOriginUrl(base2, pathOrUrl);
  if (!url) throw new PankuSiteError("盘库请求地址无效或不属于当前域名");
  const headers = requestHeaders(ctx, base2, session, options.headers ?? {});
  const res = await getHost().http({
    url,
    method: options.method ?? "GET",
    headers,
    ...options.body !== void 0 ? { body: options.body } : {},
    timeoutMs: Math.min(
      3e4,
      Math.max(1e3, options.timeoutMs ?? requestTimeout(ctx))
    ),
    followRedirect: true,
    responseType: "text",
    charset: "utf-8",
    ...ctx.cancelToken ? { cancelToken: ctx.cancelToken } : {}
  });
  absorbSetCookies(session, res.setCookies);
  return res;
}
function responseFailure(label, res) {
  const type = res.errorType ? " type=" + res.errorType : "";
  const detail23 = res.errorMessage ? " " + res.errorMessage : "";
  return label + "失败（status=" + String(res.status) + type + detail23 + "）";
}
function isSuccessStatus(status) {
  return status >= 200 && status < 300;
}
function looksCancelled(message) {
  return /cancelled|canceled|已取消|请求取消/i.test(message);
}
function inferPageCount(html, pg, itemCount) {
  let maxPage2 = pg;
  for (const m of html.matchAll(/(?:[?&]|&amp;)page=(\d+)/gi)) {
    const value2 = Number.parseInt(m[1] ?? "", 10);
    if (Number.isFinite(value2) && value2 > maxPage2) maxPage2 = value2;
  }
  for (const m of html.matchAll(/\/vodsearch\/[^"'\s<>]*?(\d+)---\.html/gi)) {
    const value2 = Number.parseInt(m[1] ?? "", 10);
    if (Number.isFinite(value2) && value2 > maxPage2) maxPage2 = value2;
  }
  if (maxPage2 > pg) return Math.min(maxPage2, 9999);
  return itemCount >= SEARCH_FULL_PAGE ? pg + 1 : pg;
}
function parseSearchHtml(html, base2, pg) {
  const validPage = /<div\b[^>]*\bclass=["'][^"']*\bvod-grid\b[^"']*["']/i.test(html) || /<div\b[^>]*\bclass=["'][^"']*\bvod-item\b[^"']*["']/i.test(html) || /搜索[：:]/i.test(textOf3(html).slice(0, 600));
  if (!validPage) return null;
  const starts = [
    ...html.matchAll(
      /<div\b[^>]*\bclass=["'][^"']*\bvod-item\b[^"']*["'][^>]*>/gi
    )
  ];
  const items2 = [];
  const seen = /* @__PURE__ */ new Set();
  for (let index = 0; index < starts.length; index += 1) {
    const marker = starts[index];
    if (!marker || marker.index === void 0) continue;
    const start = marker.index + marker[0].length;
    const next = starts[index + 1];
    const end = next && next.index !== void 0 ? next.index : Math.min(html.length, start + 2e4);
    const chunk = html.slice(start, end);
    const anchor = /<a\b([^>]*)>([\s\S]*?)<\/a>/i.exec(chunk);
    if (!anchor) continue;
    const attrs = anchor[1] ?? "";
    const inner3 = anchor[2] ?? "";
    const href = attrOf(attrs, "href");
    const idMatch = /\/voddetail\/(\d+)(?:\.html)?/i.exec(href);
    const id = idMatch?.[1] ?? "";
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const titleBlock = /<h[1-6]\b[^>]*\bclass=["'][^"']*\btitle\b[^"']*["'][^>]*>([\s\S]*?)<\/h[1-6]>/i.exec(inner3)?.[1] ?? "";
    const title = textOf3(titleBlock) || attrOf(attrs, "title") || "盘库 " + id;
    const imgTag = /<img\b[^>]*>/i.exec(inner3)?.[0] ?? "";
    const rawPic = attrOf(imgTag, "data-original") || attrOf(imgTag, "data-src") || attrOf(imgTag, "src");
    const remarks = /<(?:span|p|div)\b[^>]*\bclass=["'][^"']*\bremarks\b[^"']*["'][^>]*>([\s\S]*?)<\/(?:span|p|div)>/i.exec(
      inner3
    )?.[1] ?? "";
    const pic = absUrl(base2, rawPic);
    const item = { vod_id: id, vod_name: title };
    if (pic) item.vod_pic = pic;
    const remark = textOf3(remarks);
    if (remark) item.vod_remarks = remark;
    items2.push(item);
  }
  return {
    items: items2,
    pagecount: inferPageCount(html, pg, items2.length)
  };
}
async function searchAt(ctx, base2, wd, pg) {
  const session = getSession(ctx, base2);
  const query = "?wd=" + encodeURIComponent(wd) + (pg > 1 ? "&page=" + encodeURIComponent(String(pg)) : "");
  const res = await requestSite(ctx, base2, session, SEARCH_PATH + query);
  if (!isSuccessStatus(res.status)) throw new PankuSiteError(responseFailure("盘库搜索", res));
  const parsed = parseSearchHtml(res.body ?? "", base2, pg);
  if (!parsed) throw new PankuSiteError("盘库搜索页无有效内容（status=" + String(res.status) + "）");
  preferredBase = base2;
  return parsed;
}
async function search(ctx, wd, pg) {
  const page = normalizedPage(pg);
  const bases = orderedBases(ctx);
  if (bases.length === 0) {
    return { page, pagecount: page, list: [], error_code: "SITE_UNAVAILABLE", message: "站点没有可用域名" };
  }
  let lastError = "";
  for (const base2 of bases) {
    try {
      const result = await searchAt(ctx, base2, String(wd ?? ""), page);
      return { page, pagecount: Math.max(page, result.pagecount), list: result.items };
    } catch (error) {
      lastError = errorMessage(error, "搜索失败");
      if (looksCancelled(lastError)) break;
    }
  }
  return {
    page,
    pagecount: page,
    list: [],
    error_code: "SITE_UNAVAILABLE",
    message: "盘库搜索失败：" + lastError
  };
}
function extractVodId(rawId2) {
  const raw = rawId2.trim();
  const pathMatch = /\/voddetail\/(\d+)(?:\.html)?/i.exec(raw);
  if (pathMatch?.[1]) return pathMatch[1];
  if (/^\d+$/.test(raw)) return raw;
  return /(\d+)\s*$/.exec(raw)?.[1] ?? "";
}
function parseDetailHtml(html, base2, id) {
  const titleBlock = /<h1\b[^>]*\bclass=["'][^"']*\bdetail-title\b[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1] ?? "";
  if (!titleBlock && !html.includes(DETAIL_PATH + id + ".html")) return null;
  let title = "";
  if (titleBlock) {
    const stripped = titleBlock.replace(
      /<span\b[^>]*\bclass=["'][^"']*\bdetail-remarks\b[^"']*["'][^>]*>[\s\S]*?<\/span>/gi,
      " "
    );
    title = textOf3(stripped);
  }
  if (!title) {
    const titleTag = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "";
    title = textOf3(titleTag).replace(/详情介绍[\s\S]*$/i, "").replace(/\s*[-_|]\s*片库\s*$/, "").trim();
  }
  if (!title) return null;
  const remarks = /<span\b[^>]*\bclass=["'][^"']*\bdetail-remarks\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i.exec(
    html
  )?.[1] ?? "";
  const posterBlock = /<div\b[^>]*\bclass=["'][^"']*\bdetail-poster\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i.exec(html)?.[1] ?? "";
  const posterImg = /<img\b[^>]*>/i.exec(posterBlock)?.[0] ?? "";
  const ogImage = /<meta\b[^>]*\bproperty=["']og:image["'][^>]*>/i.exec(html)?.[0] ?? /<meta\b[^>]*\bcontent=["'][^"']+["'][^>]*\bproperty=["']og:image["'][^>]*>/i.exec(html)?.[0] ?? "";
  const rawPic = attrOf(posterImg, "data-original") || attrOf(posterImg, "data-src") || attrOf(posterImg, "src") || attrOf(ogImage, "content");
  const pic = absUrl(base2, rawPic);
  const vod = {
    vod_id: id,
    vod_name: title,
    vod_play_from: "",
    vod_play_url: ""
  };
  if (pic) vod.vod_pic = pic;
  const remark = textOf3(remarks);
  if (remark) vod.vod_remarks = remark;
  const pageText = textOf3(html);
  const year = /年份[：:]\s*([^\s]+)/.exec(pageText)?.[1];
  if (year) vod.vod_year = year;
  const area = /地区[：:]\s*([^\s]+)/.exec(pageText)?.[1];
  if (area) vod.vod_area = area;
  const descBlock = /<div\b[^>]*\bclass=["'][^"']*\bdetail-desc\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i.exec(html)?.[1] ?? "";
  const descP = /<p\b[^>]*>([\s\S]*?)<\/p>/i.exec(descBlock)?.[1] ?? "";
  const content = textOf3(descP);
  if (content) vod.vod_content = content;
  return vod;
}
async function fetchDetailPage2(ctx, base2, id) {
  const session = getSession(ctx, base2);
  const res = await requestSite(ctx, base2, session, DETAIL_PATH + encodeURIComponent(id) + ".html");
  if (!isSuccessStatus(res.status)) throw new PankuSiteError(responseFailure("盘库详情页", res));
  const vod = parseDetailHtml(res.body ?? "", base2, id);
  if (!vod) throw new PankuSiteError("盘库详情页无有效内容（status=" + String(res.status) + "）");
  return vod;
}
function isGateMessage(message) {
  return /人机验证|人机校验|安全验证|完成验证|turnstile|localhumangate|\bpow\b/i.test(message);
}
function extractSseDataLines(body) {
  const trimmed = body.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) return [trimmed];
  const payloads = [];
  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trimStart();
    if (!line.startsWith("data:")) continue;
    let payload = line.slice(5);
    if (payload.startsWith(" ")) payload = payload.slice(1);
    payload = payload.trim();
    if (payload) payloads.push(payload);
  }
  return payloads;
}
function resourceFromJson(value2) {
  const obj = asObject2(value2);
  if (!obj) return null;
  const link = strValue(obj.link).trim();
  if (!link) return null;
  return {
    id: strValue(obj.id),
    kind: strValue(obj.kind),
    platform: strValue(obj.platform),
    title: strValue(obj.title),
    password: strValue(obj.password),
    link,
    directoryLink: strValue(obj.directory_link)
  };
}
function parseResourceStream(body) {
  const payloads = extractSseDataLines(body);
  if (payloads.length === 0) {
    return { kind: "error", message: "盘库资源接口返回了无法解析的内容" };
  }
  const items2 = [];
  const errors = [];
  const gateMessages = [];
  let eventCount = 0;
  let parsedCount = 0;
  for (const payload of payloads) {
    if (payload === "[DONE]" || payload.trim() === "[DONE]") continue;
    const event = parseJsonRecord(payload);
    if (!event) continue;
    parsedCount += 1;
    eventCount += 1;
    const type = strValue(event.type).toLowerCase();
    if (type === "item") {
      const item = resourceFromJson(event.item);
      if (item) items2.push(item);
      continue;
    }
    if (type === "error") {
      const message = strValue(event.message).trim() || "盘库资源接口返回错误事件";
      errors.push(message);
      if (isGateMessage(message)) gateMessages.push(message);
    }
  }
  if (parsedCount === 0) {
    return { kind: "error", message: "盘库资源接口没有可解析的 SSE 事件" };
  }
  if (items2.length > 0) {
    const warning = errors.length > 0 ? errors.join("；") : void 0;
    return {
      kind: "ok",
      items: items2,
      eventCount,
      ...warning ? { warning } : {}
    };
  }
  if (gateMessages.length > 0) {
    return { kind: "gate", message: gateMessages[0] ?? "请先完成人机验证" };
  }
  if (errors.length > 0) return { kind: "error", message: errors.join("；") };
  return { kind: "ok", items: [], eventCount };
}
async function fetchResourceStream(ctx, base2, id, session) {
  const res = await requestSite(
    ctx,
    base2,
    session,
    FETCH_PATH + "?vod_id=" + encodeURIComponent(id),
    { timeoutMs: requestTimeout(ctx, 2e4) }
  );
  if (res.status !== 200) {
    return { kind: "error", message: responseFailure("盘库资源接口", res) };
  }
  const stream = parseResourceStream(res.body ?? "");
  if (stream.kind === "ok" && res.truncated && !stream.warning) {
    return { ...stream, warning: "盘库资源流超过宿主 4MB 上限，列表可能不完整" };
  }
  return stream;
}
async function fetchResourceStreamWithRetry(ctx, base2, id, session) {
  let stream = await fetchResourceStream(ctx, base2, id, session);
  if (stream.kind === "error") {
    await pause(TRANSIENT_RETRY_DELAY_MS);
    stream = await fetchResourceStream(ctx, base2, id, session);
  }
  return stream;
}
function solvePow2(salt, bits, startedAt) {
  const host2 = getHost();
  const prefix = salt + ":";
  const shift = 32 - bits;
  for (let nonce = 0; nonce < POW_MAX_ATTEMPTS; nonce += 1) {
    const digest = String(host2.crypto.sha256(prefix + String(nonce))).toLowerCase();
    if (digest.length < 8) throw new PankuSiteError("宿主 SHA-256 返回值格式异常");
    const firstWord = Number.parseInt(digest.slice(0, 8), 16) >>> 0;
    if (firstWord >>> shift === 0) return nonce;
    if ((nonce & 4095) === 4095 && Date.now() - startedAt > POW_BUDGET_MS) {
      throw new PankuSiteError(
        "盘库 PoW 求解超时（bits=" + String(bits) + "，已尝试 " + String(nonce + 1) + " 次）"
      );
    }
  }
  throw new PankuSiteError(
    "盘库 PoW 未在 " + String(POW_MAX_ATTEMPTS) + " 次内找到解（bits=" + String(bits) + "）"
  );
}
async function passGate(ctx, base2, session, forceChallenge) {
  const path3 = GATE_PATH + (forceChallenge ? "?force=1&_=" + String(Date.now()) : "");
  const res = await requestSite(ctx, base2, session, path3, {
    headers: {
      Accept: ACCEPT_JSON,
      "Cache-Control": "no-store"
    }
  });
  if (!isSuccessStatus(res.status)) throw new PankuSiteError(responseFailure("盘库人机验证状态", res));
  const state2 = parseJsonRecord(res.body ?? "");
  if (!state2) throw new PankuSiteError("盘库人机验证返回的不是 JSON");
  const mode = strValue(state2.mode).toLowerCase();
  if (state2.verified === true) return;
  if (mode === "slider") throw new PankuGateError("盘库需要滑块验证");
  if (state2.success !== true) {
    const msg2 = strValue(state2.message).trim() || responseFailure("盘库人机验证状态", res);
    if (isGateMessage(msg2) && /滑块/.test(msg2)) throw new PankuGateError("盘库需要滑块验证");
    throw new PankuSiteError(msg2);
  }
  if (mode !== "pow") {
    throw new PankuGateError("盘库需要滑块验证（未识别的验证模式：" + (mode || "空") + "）");
  }
  const challenge = asObject2(state2.challenge);
  if (!challenge) throw new PankuSiteError("盘库 PoW 挑战缺少 challenge 字段");
  const id = strValue(challenge.id).trim();
  const salt = strValue(challenge.salt);
  const sig = strValue(challenge.sig).trim();
  if (!id || salt === "" || !sig) throw new PankuSiteError("盘库 PoW 挑战字段不完整");
  const bitsRaw = challenge.bits === void 0 || challenge.bits === null || challenge.bits === "" ? DEFAULT_POW_BITS : Number(challenge.bits);
  if (!Number.isInteger(bitsRaw) || bitsRaw < 1 || bitsRaw > 32) {
    throw new PankuSiteError("盘库 PoW 难度值无效：" + String(challenge.bits));
  }
  const bits = bitsRaw;
  const startedAt = Date.now();
  const nonce = solvePow2(salt, bits, startedAt);
  const elapsedMs = Date.now() - startedAt;
  const payload = JSON.stringify({
    mode: "pow",
    id,
    sig,
    nonce,
    elapsed_ms: elapsedMs
  });
  const posted = await requestSite(ctx, base2, session, GATE_PATH, {
    method: "POST",
    headers: {
      Accept: ACCEPT_JSON,
      "Content-Type": "application/json",
      Origin: base2,
      "Cache-Control": "no-store"
    },
    body: payload,
    timeoutMs: requestTimeout(ctx, 15e3)
  });
  if (!isSuccessStatus(posted.status)) {
    throw new PankuSiteError(responseFailure("盘库 PoW 验证提交", posted));
  }
  const verdict = parseJsonRecord(posted.body ?? "");
  if (!verdict) throw new PankuSiteError("盘库 PoW 验证响应不是 JSON");
  if (verdict.success === true && verdict.verified === true) return;
  const verdictMode = strValue(verdict.mode).toLowerCase();
  const msg = strValue(verdict.message).trim();
  if (verdictMode === "slider" || /滑块/.test(msg)) throw new PankuGateError("盘库需要滑块验证");
  throw new PankuSiteError("盘库 PoW 验证未通过：" + (msg || "响应未确认 verified=true"));
}
async function collectResources(ctx, base2, id, session) {
  let stream = await fetchResourceStreamWithRetry(ctx, base2, id, session);
  if (stream.kind === "gate") {
    await passGate(ctx, base2, session, false);
    stream = await fetchResourceStreamWithRetry(ctx, base2, id, session);
  }
  if (stream.kind === "gate") {
    await passGate(ctx, base2, session, true);
    stream = await fetchResourceStreamWithRetry(ctx, base2, id, session);
  }
  if (stream.kind === "gate") {
    throw new PankuGateError("盘库人机验证通过后资源接口仍要求验证");
  }
  if (stream.kind === "error") throw new PankuSiteError(stream.message);
  return { items: stream.items, warning: stream.warning ?? "" };
}
function providerOfPlatform(name) {
  const text2 = String(name ?? "").toLowerCase().replace(/\s+/g, "");
  if (!text2) return null;
  if (text2.includes("磁力") || text2.includes("magnet") || text2.includes("pikpak") || text2.includes("阿里") || text2.includes("aliyun") || text2.includes("alipan")) {
    return null;
  }
  if (text2.includes("夸克") || text2 === "quark") return "quark";
  if (text2.includes("百度") || text2 === "baidu") return "baidu";
  if (text2.includes("uc")) return "uc";
  if (text2.includes("115")) return "pan115";
  if (text2.includes("123")) return "pan123";
  if (text2.includes("天翼") || text2.includes("189") || text2 === "pan189") return "pan189";
  if (text2.includes("移动") || text2.includes("139") || text2 === "pan139") return "pan139";
  if (text2.includes("光鸭") || text2.includes("guangya")) return "guangya";
  if (text2.includes("迅雷") || text2.includes("thunder") || text2.includes("xunlei")) return "thunder";
  return null;
}
function providerRank(provider) {
  const index = PROVIDER_ORDER.indexOf(provider);
  return index < 0 ? PROVIDER_ORDER.length : index;
}
function isNeutralPlatformLabel(name) {
  return name === "" || /^(?:other|unknown|none|null|undefined)$/i.test(name.trim());
}
function selectCandidates(items2) {
  const buckets = /* @__PURE__ */ new Map();
  const seen = /* @__PURE__ */ new Set();
  for (const item of items2) {
    if (item.kind.trim().toLowerCase() === "magnet") continue;
    if (!item.link.includes(OPEN_PATH)) continue;
    const provider = providerOfPlatform(item.platform);
    if (!provider) continue;
    const dedupeKey = item.id || item.link;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    const bucket = buckets.get(provider) ?? [];
    if (bucket.length >= OPEN_PER_PROVIDER) continue;
    bucket.push(item);
    buckets.set(provider, bucket);
  }
  const ordered = [];
  const providers = [...buckets.keys()].sort((a, b) => providerRank(a) - providerRank(b));
  for (const provider of providers) ordered.push(...buckets.get(provider) ?? []);
  return ordered;
}
function passwordParamPresent(url, provider) {
  if (provider === "guangya") return /[?&#]code=[^&#\s]+/i.test(url);
  return /[?&#](?:pwd|password|passcode|receive_code|accessCode)=[^&#\s]+/i.test(url);
}
function addPassword(url, password, provider) {
  if (!password || passwordParamPresent(url, provider)) return url;
  return appendQueryParam(url, provider === "guangya" ? "code" : "pwd", password);
}
async function openResource(ctx, base2, session, item) {
  const selectedProvider = providerOfPlatform(item.platform);
  if (!selectedProvider) throw new PankuSiteError("已过滤的网盘平台：" + item.platform);
  const full = resolveSameOriginUrl(base2, item.link);
  if (!full || full.indexOf(OPEN_PATH) < 0) {
    throw new PankuSiteError("资源链接不是盘库同域 open.php");
  }
  const res = await requestSite(ctx, base2, session, withJsonFlag(full), {
    timeoutMs: requestTimeout(ctx, 15e3)
  });
  const data = parseJsonRecord(res.body ?? "");
  if (isSuccessStatus(res.status) && data && data.success === true) {
    return openedShareFromPayload(data, item, selectedProvider);
  }
  const msg = data ? strValue(data.message).trim() : "";
  if (msg && isGateMessage(msg)) throw new PankuGateError(msg);
  const retryableMessage = /稍后再试|暂未取得|暂时|正在|处理中|超时|timeout|繁忙|稍后/i.test(msg);
  const canFallbackProgress = res.status === 503 || res.status === 200 && data !== null && data.success !== true && retryableMessage;
  if (canFallbackProgress) {
    return await openResourceViaProgress(ctx, base2, session, full, item, selectedProvider);
  }
  if (!isSuccessStatus(res.status)) throw new PankuSiteError(responseFailure("盘库资源打开", res));
  if (!data) throw new PankuSiteError("盘库资源打开响应不是 JSON");
  throw new PankuSiteError(msg || "open.php 未返回 success=true");
}
function openedShareFromPayload(data, item, selectedProvider) {
  const rawUrl = strValue(data.url).trim();
  if (!/^https?:\/\//i.test(rawUrl)) throw new PankuSiteError("open.php 未返回有效分享 URL");
  if (/^magnet:/i.test(rawUrl) || data.is_magnet === true) {
    throw new PankuSiteError("open.php 返回的是磁力链接");
  }
  const responsePlatform = strValue(data.platform).trim();
  let platform = responsePlatform || item.platform;
  let provider = providerOfPlatform(responsePlatform);
  if (!provider && isNeutralPlatformLabel(responsePlatform)) {
    platform = item.platform;
    provider = selectedProvider;
  }
  if (!provider) throw new PankuSiteError("open.php 返回了未支持或已过滤的平台：" + platform);
  const password = strValue(data.password) || item.password;
  return {
    provider,
    platform,
    url: addPassword(rawUrl, password, provider),
    password,
    title: item.title
  };
}
function parseProgressResult(body) {
  let final = null;
  let lastMessage = "";
  for (const rawLine of body.split(/\r?\n/)) {
    let payload = rawLine.trim();
    if (!payload) continue;
    if (payload.startsWith("data:")) payload = payload.slice(5).trim();
    if (!payload.startsWith("{")) continue;
    const event = parseJsonRecord(payload);
    if (!event) continue;
    const type = strValue(event.type).toLowerCase();
    if (type === "captcha") {
      throw new PankuSiteError("盘库换链返回 captcha，需要人工验证码");
    }
    if (type === "result") {
      final = event;
      continue;
    }
    const message = strValue(event.message).trim();
    if (message) lastMessage = message;
  }
  if (final) return final;
  throw new PankuSiteError(lastMessage || "progress=1 没有返回 result 事件");
}
async function openResourceViaProgress(ctx, base2, session, fullLink, item, selectedProvider) {
  const res = await requestSite(ctx, base2, session, withProgressFlag(fullLink), {
    headers: {
      Accept: "text/event-stream",
      "Cache-Control": "no-store"
    },
    timeoutMs: requestTimeout(ctx, 3e4)
  });
  if (!isSuccessStatus(res.status)) throw new PankuSiteError(responseFailure("盘库流式换链", res));
  const data = parseProgressResult(res.body ?? "");
  if (data.success !== true) {
    const msg = strValue(data.message).trim() || "progress=1 result 未返回 success=true";
    if (isGateMessage(msg)) throw new PankuGateError(msg);
    throw new PankuSiteError(msg);
  }
  return openedShareFromPayload(data, item, selectedProvider);
}
async function openCandidates(ctx, base2, session, candidates) {
  const outcomes = new Array(candidates.length);
  let next = 0;
  async function worker() {
    for (; ; ) {
      const index = next;
      next += 1;
      if (index >= candidates.length) return;
      const item = candidates[index];
      if (!item) continue;
      try {
        outcomes[index] = { ok: true, value: await openResource(ctx, base2, session, item) };
      } catch (error) {
        const message = errorMessage(error, "打开失败");
        outcomes[index] = {
          ok: false,
          error: message,
          gate: error instanceof PankuGateError || isGateMessage(message)
        };
      }
    }
  }
  const width = Math.max(1, Math.min(OPEN_POOL_SIZE, candidates.length));
  const workers = [];
  for (let i = 0; i < width; i += 1) workers.push(worker());
  await Promise.all(workers);
  const opened = [];
  const errors = [];
  let gateMessage = "";
  for (const outcome of outcomes) {
    if (!outcome) continue;
    if (outcome.ok) opened.push(outcome.value);
    else {
      errors.push(outcome.error);
      if (outcome.gate && !gateMessage) gateMessage = outcome.error;
    }
  }
  return { opened, errors, gateMessage };
}
function panErrorInfo(message) {
  if (/未配置|未登录|未授权|缺少.{0,12}(?:Cookie|凭证|授权)/i.test(message)) {
    return { message, error_code: "PAN_AUTH_REQUIRED" };
  }
  if (/(?:Cookie|登录|授权|Token|凭据).{0,16}(?:已?失效|过期)|expired/i.test(message)) {
    return { message, error_code: "PAN_AUTH_EXPIRED" };
  }
  if (/Cookie|凭证|登录|授权/i.test(message)) {
    return { message, error_code: "PAN_AUTH_REQUIRED" };
  }
  return { message };
}
function summarizeOpenErrors(errors) {
  const picked = errors.slice(0, MAX_REPORTED_OPEN_ERRORS);
  const suffix = errors.length > picked.length ? "；另有 " + String(errors.length - picked.length) + " 个错误" : "";
  return picked.join("；") + suffix;
}
async function expandShareLinks(vod, links, ctx) {
  if (links.length === 0) {
    return { list: [vod], message: "没有可交给网盘中枢的分享链接", error_code: "SITE_UNAVAILABLE" };
  }
  setActiveCreds(ctx.creds);
  try {
    const hub = getPanHub();
    const result = await hub.resolveShare([...links]);
    const nodes2 = Array.isArray(result.nodes) ? result.nodes.filter((node) => Array.isArray(node.files) && node.files.length > 0) : [];
    const errors = Array.isArray(result.errors) ? result.errors.filter((message) => typeof message === "string" && message.length > 0) : [];
    if (nodes2.length === 0) {
      const message = errors.length > 0 ? errors.join("；") : "没有找到可播放的网盘资源";
      const info = panErrorInfo(message);
      return { list: [vod], message: info.message, error_code: info.error_code ?? "SITE_UNAVAILABLE" };
    }
    hub.buildPlayLines(vod, nodes2);
    if (!vod.vod_play_url) {
      return { list: [vod], message: "网盘解析没有生成可播放线路", error_code: "SITE_UNAVAILABLE" };
    }
    if (errors.length > 0) return { list: [vod], message: errors.join("；") };
    return { list: [vod] };
  } catch (error) {
    const message = errorMessage(error, "网盘解析失败");
    const info = panErrorInfo(message);
    return { list: [vod], message: info.message, error_code: info.error_code ?? "SITE_UNAVAILABLE" };
  }
}
async function detail(ctx, rawId2) {
  const id = extractVodId(String(rawId2 ?? ""));
  if (!id) return { list: [], message: "盘库影片 ID 无效", error_code: "SITE_UNAVAILABLE" };
  const bases = orderedBases(ctx);
  if (bases.length === 0) {
    return { list: [], message: "站点没有可用域名", error_code: "SITE_UNAVAILABLE" };
  }
  let vod = null;
  let base2 = "";
  let lastError = "";
  for (const candidate of bases) {
    try {
      vod = await fetchDetailPage2(ctx, candidate, id);
      base2 = candidate;
      preferredBase = candidate;
      break;
    } catch (error) {
      lastError = errorMessage(error, "详情页失败");
      if (looksCancelled(lastError)) break;
    }
  }
  if (!vod || !base2) {
    return { list: [], message: "盘库详情失败：" + lastError, error_code: "SITE_UNAVAILABLE" };
  }
  const session = getSession(ctx, base2);
  let resources;
  try {
    resources = await withSessionLock(session, () => collectResources(ctx, base2, id, session));
  } catch (error) {
    if (error instanceof PankuGateError) {
      return { list: [vod], message: error.message, error_code: "PAN_GATE_REQUIRED" };
    }
    const message = errorMessage(error, "资源列表获取失败");
    return {
      list: [vod],
      message: "盘库资源列表获取失败：" + message,
      error_code: "SITE_UNAVAILABLE"
    };
  }
  const candidates = selectCandidates(resources.items);
  if (candidates.length === 0) {
    return { list: [vod], message: "盘库资源列表中没有可用的网盘资源" };
  }
  const batch = await openCandidates(ctx, base2, session, candidates);
  if (batch.opened.length === 0) {
    const message = batch.errors.length > 0 ? summarizeOpenErrors(batch.errors) : "没有可用分享链接";
    if (batch.gateMessage) {
      return { list: [vod], message: "盘库资源打开需要人机验证：" + message, error_code: "PAN_GATE_REQUIRED" };
    }
    return { list: [vod], message: "盘库分享链接打开失败：" + message, error_code: "SITE_UNAVAILABLE" };
  }
  const links = [];
  const seenLinks = /* @__PURE__ */ new Set();
  for (const opened of batch.opened) {
    if (seenLinks.has(opened.url)) continue;
    seenLinks.add(opened.url);
    links.push(opened.url);
  }
  const expanded = await expandShareLinks(vod, links, ctx);
  const messages = [];
  if (resources.warning) messages.push(resources.warning);
  if (batch.errors.length > 0) messages.push("部分资源打开失败：" + summarizeOpenErrors(batch.errors));
  if (expanded.message) messages.push(expanded.message);
  if (messages.length > 0) expanded.message = messages.join("；");
  return expanded;
}
function parseToken2(tok) {
  try {
    const raw = JSON.parse(b64decode(tok));
    if (!isRecord3(raw)) return null;
    return {
      a: strValue(raw.a),
      b: strValue(raw.b),
      c: strValue(raw.c),
      d: strValue(raw.d)
    };
  } catch {
    return null;
  }
}
async function play(ctx, tok, _flag) {
  setActiveCreds(ctx.creds);
  const token = parseToken2(String(tok ?? ""));
  if (!token) return { parse: 0, url: "", message: "播放参数无效" };
  try {
    const hub = getPanHub();
    const result = await hub.resolvePlay(token);
    if (!result.url) return { parse: 0, url: "", message: "播放失败：网盘中枢未返回地址" };
    const out = { parse: 0, url: result.url };
    if (result.headers && Object.keys(result.headers).length > 0) out.header = result.headers;
    if (result.type) out.format = result.type;
    return out;
  } catch (error) {
    return {
      kind: "error",
      parse: 0,
      url: "",
      error_code: "SITE_UNAVAILABLE",
      message: errorMessage(error, "播放失败")
    };
  }
}
var pankuModule = { search, detail, play };

// src/engine/sites/pan4k/guanying.ts
init_log();
var FALLBACK_HOSTS = [
  "https://www.xn--10vr61a3xc5x3b.com",
  "https://www.xn--dpqv20e8ug6r8a.com",
  "https://www.xn--kivn76b41nnhi.com"
];
var APP_AUTH_URL = "http://103.36.222.35:9595/wexfnwshinidie/wuming/cookie.php";
var POSTER_BASE = "https://img.1234cdn.com/img";
var REQUEST_TIMEOUT_MS2 = 15e3;
var SESSION_SOFT_TTL_MS = 30 * 60 * 1e3;
var POW_MAX_T = 5e6;
var SiteRequestError = class extends Error {
  constructor(kind, message) {
    super(message);
    this.name = "SiteRequestError";
    this.kind = kind;
  }
};
function errorMessage2(e) {
  if (e instanceof Error && e.message) return e.message;
  return String(e ?? "未知错误");
}
function strOf(v) {
  if (v === void 0 || v === null) return "";
  return String(v);
}
function arrOf(v) {
  return Array.isArray(v) ? v : [];
}
function joinArray(v) {
  if (Array.isArray(v)) {
    return v.map((x) => strOf(x).trim()).filter(Boolean).join(" / ");
  }
  return strOf(v).trim();
}
async function sendHttp(req) {
  try {
    return await getHost().http(req);
  } catch (e) {
    return {
      status: 0,
      url: req.url,
      headers: {},
      setCookies: [],
      body: "",
      errorType: "unknown",
      errorMessage: errorMessage2(e)
    };
  }
}
function updateJar(jar, setCookies) {
  if (!setCookies || setCookies.length === 0) return;
  const now = Date.now();
  for (const raw of setCookies) {
    const first = strOf(raw).split(";", 1)[0]?.trim() ?? "";
    const eq = first.indexOf("=");
    if (eq <= 0) continue;
    const name = first.slice(0, eq).trim();
    const value2 = first.slice(eq + 1).trim();
    let maxAge = null;
    let expiresAt;
    for (const attr3 of strOf(raw).split(";").slice(1)) {
      const attrEq = attr3.indexOf("=");
      if (attrEq < 0) continue;
      const k = attr3.slice(0, attrEq).trim().toLowerCase();
      const v = attr3.slice(attrEq + 1).trim();
      if (k === "max-age") {
        const n = Number(v);
        if (Number.isFinite(n)) maxAge = n;
      } else if (k === "expires") {
        const at5 = Date.parse(v);
        if (Number.isFinite(at5)) expiresAt = at5;
      }
    }
    if (maxAge !== null && maxAge <= 0 || value2 === "" || value2.toLowerCase() === "deleted") {
      jar.delete(name);
      continue;
    }
    const entry = { value: value2 };
    if (maxAge !== null && maxAge > 0) {
      entry.expiresAt = now + maxAge * 1e3;
    } else if (expiresAt !== void 0 && expiresAt > now) {
      entry.expiresAt = expiresAt;
    }
    jar.set(name, entry);
  }
}
function cookieHeader(jar) {
  const now = Date.now();
  const parts = [];
  for (const [name, entry] of jar) {
    if (entry.expiresAt !== void 0 && entry.expiresAt <= now) {
      jar.delete(name);
      continue;
    }
    parts.push(`${name}=${entry.value}`);
  }
  return parts.join("; ");
}
function appAuthFromResponse(res) {
  for (const raw of res.setCookies ?? []) {
    const first = strOf(raw).split(";", 1)[0]?.trim() ?? "";
    if (first.startsWith("app_auth=")) {
      const value2 = first.slice("app_auth=".length).trim();
      if (value2) return value2;
    }
  }
  const body = strOf(res.body).trim();
  const m = /(?:^|[;\s])app_auth=([^;\s\r\n]+)/.exec(body);
  if (m?.[1]) return m[1].trim();
  if (/^[A-Za-z0-9_-]{16,}$/.test(body)) return body;
  return "";
}
async function fetchAppAuth(ctx) {
  const req = {
    url: APP_AUTH_URL,
    method: "GET",
    headers: { "User-Agent": UA4, Accept: "*/*" },
    timeoutMs: REQUEST_TIMEOUT_MS2,
    followRedirect: true,
    responseType: "text",
    charset: "utf-8"
  };
  if (ctx.cancelToken) req.cancelToken = ctx.cancelToken;
  const res = await sendHttp(req);
  if (res.status < 200 || res.status >= 400) return "";
  return appAuthFromResponse(res);
}
async function refreshAppAuth(ctx, session) {
  const value2 = await fetchAppAuth(ctx);
  if (!value2) return false;
  session.jar.set("app_auth", { value: value2 });
  session.appAuthAt = Date.now();
  return true;
}
function balancedJsonSlice(text2, start) {
  if (text2[start] !== "{") return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < text2.length; i += 1) {
    const ch = text2[i] ?? "";
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return text2.slice(start, i + 1);
    }
  }
  return null;
}
function extractAssignedJson(html, marker) {
  const escaped = marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`${escaped}\\s*=\\s*`, "g");
  let match;
  while ((match = re.exec(html)) !== null) {
    let i = match.index + match[0].length;
    while (i < html.length && /\s/.test(html[i] ?? "")) i += 1;
    if (html[i] === "(") {
      i += 1;
      while (i < html.length && /\s/.test(html[i] ?? "")) i += 1;
    }
    if (html[i] !== "{") continue;
    const slice = balancedJsonSlice(html, i);
    if (!slice) continue;
    try {
      return JSON.parse(slice);
    } catch {
    }
  }
  return null;
}
function parsePowChallenge(body) {
  let data;
  try {
    data = JSON.parse(body.trim());
  } catch {
    throw new SiteRequestError("transport", "/res/pow 返回非 JSON");
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new SiteRequestError("transport", "/res/pow 挑战格式错误");
  }
  const o = data;
  const N = typeof o.N === "string" ? o.N.trim() : "";
  const x = typeof o.x === "string" ? o.x.trim() : "";
  const t = Number(o.t);
  if (!/^[0-9a-fA-F]+$/.test(N) || !/^[0-9a-fA-F]+$/.test(x) || !Number.isInteger(t) || t < 0 || t > POW_MAX_T) {
    throw new SiteRequestError("transport", "/res/pow 挑战字段无效");
  }
  return { N, x, t, challenge_id: typeof o.challenge_id === "string" ? o.challenge_id : "" };
}
function solvePowHex(challenge) {
  const modulus = BigInt("0x" + challenge.N);
  if (modulus <= 0n) throw new SiteRequestError("transport", "/res/pow 模数无效");
  let y = BigInt("0x" + challenge.x) % modulus;
  for (let i = 0; i < challenge.t; i += 1) {
    y = y * y % modulus;
  }
  return y.toString(16);
}
var sessions2 = /* @__PURE__ */ new Map();
var sessionsInFlight = /* @__PURE__ */ new Map();
var preferredBase2 = "";
function sessionKey(base2) {
  return (originOf2(base2) || base2).toLowerCase();
}
function baseOrigin(raw) {
  const s = strOf(raw).trim();
  if (!s) return "";
  const withScheme = /^https?:\/\//i.test(s) ? s : "https://" + s;
  return originOf2(withScheme);
}
function candidateBases(ctx) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const raw of [...ctx.site.hosts ?? [], ...FALLBACK_HOSTS]) {
    const origin = baseOrigin(raw);
    if (!origin) continue;
    const key = origin.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(origin);
  }
  return out;
}
async function createSession(ctx, base2) {
  const jar = /* @__PURE__ */ new Map();
  let origin = base2;
  const common = {
    timeoutMs: REQUEST_TIMEOUT_MS2,
    followRedirect: true,
    responseType: "text",
    charset: "utf-8",
    ...ctx.cancelToken ? { cancelToken: ctx.cancelToken } : {}
  };
  const home = await sendHttp({
    url: origin + "/",
    method: "GET",
    headers: { "User-Agent": UA4 },
    ...common
  });
  if (home.status === 0) {
    throw new SiteRequestError("transport", `首页请求失败（${home.errorType ?? "network"}）`);
  }
  const homeOrigin = originOf2(home.url ?? "");
  if (homeOrigin) origin = homeOrigin;
  if (home.status < 200 || home.status >= 400) {
    throw new SiteRequestError("transport", `首页 HTTP ${home.status}`);
  }
  updateJar(jar, home.setCookies ?? []);
  const homeHtml = strOf(home.body);
  const powId = /window\.powChallengeId\s*=\s*["']([^"']+)["']/.exec(homeHtml)?.[1]?.trim() ?? "";
  if (!powId) throw new SiteRequestError("transport", "首页缺少 powChallengeId");
  if (!jar.has("browser_pow")) jar.set("browser_pow", { value: powId });
  const powGet = await sendHttp({
    url: origin + "/res/pow",
    method: "GET",
    headers: {
      "User-Agent": UA4,
      Accept: "application/json, text/plain, */*",
      Referer: origin + "/",
      Cookie: cookieHeader(jar),
      "X-Pow-Id": powId
    },
    ...common
  });
  updateJar(jar, powGet.setCookies ?? []);
  if (powGet.status === 0) {
    throw new SiteRequestError("transport", `获取 PoW 挑战失败（${powGet.errorType ?? "network"}）`);
  }
  if (powGet.status < 200 || powGet.status >= 300) {
    throw new SiteRequestError("transport", `/res/pow HTTP ${powGet.status}`);
  }
  const challenge = parsePowChallenge(strOf(powGet.body));
  const yHex = solvePowHex(challenge);
  const postHeaders2 = {
    "User-Agent": UA4,
    Accept: "application/json, text/plain, */*",
    Referer: origin + "/",
    "Content-Type": "application/x-www-form-urlencoded"
  };
  const prePostCookie = cookieHeader(jar);
  if (prePostCookie) postHeaders2.Cookie = prePostCookie;
  const challengeId = challenge.challenge_id || powId;
  const powPost = await sendHttp({
    url: origin + "/res/pow",
    method: "POST",
    headers: postHeaders2,
    body: `y=${encodeURIComponent(yHex)}&id=${encodeURIComponent(challengeId)}`,
    ...common
  });
  updateJar(jar, powPost.setCookies ?? []);
  if (powPost.status === 0) {
    throw new SiteRequestError("transport", `提交 PoW 失败（${powPost.errorType ?? "network"}）`);
  }
  if (powPost.status < 200 || powPost.status >= 300) {
    throw new SiteRequestError("transport", `/res/pow 提交 HTTP ${powPost.status}`);
  }
  let ack;
  try {
    const parsed = JSON.parse(strOf(powPost.body).trim());
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not object");
    ack = parsed;
  } catch {
    throw new SiteRequestError("transport", "PoW 提交响应不是 JSON");
  }
  if (ack.success !== true) throw new SiteRequestError("transport", "PoW 校验未通过");
  if (!jar.has("browser_verified")) {
    throw new SiteRequestError("transport", "PoW 已通过但未下发 browser_verified");
  }
  const loginHeaders = {
    "User-Agent": UA4,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    Referer: origin + "/"
  };
  const preLoginCookie = cookieHeader(jar);
  if (preLoginCookie) loginHeaders.Cookie = preLoginCookie;
  const login = await sendHttp({
    url: origin + "/user/login",
    method: "GET",
    headers: loginHeaders,
    ...common
  });
  updateJar(jar, login.setCookies ?? []);
  if (login.status === 0) {
    throw new SiteRequestError("transport", `登录会话请求失败（${login.errorType ?? "network"}）`);
  }
  if (login.status < 200 || login.status >= 400) {
    throw new SiteRequestError("transport", `/user/login HTTP ${login.status}`);
  }
  const loginOrigin = originOf2(login.url ?? "");
  if (loginOrigin) origin = loginOrigin;
  let appAuthAt = 0;
  try {
    const appAuth = await fetchAppAuth(ctx);
    if (appAuth) {
      jar.set("app_auth", { value: appAuth });
      appAuthAt = Date.now();
    }
  } catch {
  }
  const now = Date.now();
  let expiresAt = now + SESSION_SOFT_TTL_MS;
  const verifiedExpiry = jar.get("browser_verified")?.expiresAt;
  if (verifiedExpiry !== void 0 && verifiedExpiry < expiresAt) expiresAt = verifiedExpiry;
  return { key: base2.toLowerCase(), origin, jar, expiresAt, appAuthAt };
}
function getSession2(ctx, base2) {
  const key = sessionKey(base2);
  const cached2 = sessions2.get(key);
  if (cached2 && cached2.expiresAt > Date.now() && cached2.jar.has("browser_verified")) {
    cookieHeader(cached2.jar);
    if (cached2.jar.has("browser_verified")) return Promise.resolve(cached2);
  }
  if (cached2) sessions2.delete(key);
  const pending = sessionsInFlight.get(key);
  if (pending) return pending;
  const promise = createSession(ctx, base2).then((session) => {
    sessions2.set(key, session);
    return session;
  }).finally(() => {
    sessionsInFlight.delete(key);
  });
  sessionsInFlight.set(key, promise);
  return promise;
}
function ensurePageOk(res) {
  const body = strOf(res.body);
  if (/window\.powChallengeId\s*=/.test(body) || /<title>\s*浏览器安全验证\s*<\/title>/i.test(body)) {
    throw new SiteRequestError("pow", "PoW 验证未通过或会话已过期");
  }
  if (/未登录[，,：:]?\s*访问受限/.test(body)) {
    throw new SiteRequestError("login", "未登录，访问受限");
  }
  if (res.status === 0) {
    throw new SiteRequestError("transport", `请求失败（${res.errorType ?? "network"}）`);
  }
  if (res.status < 200 || res.status >= 400) {
    throw new SiteRequestError("transport", `HTTP ${res.status}`);
  }
}
async function sessionFetch(ctx, session, pathOrUrl, opts = {}) {
  const url = /^https?:\/\//i.test(pathOrUrl) ? pathOrUrl : session.origin + (pathOrUrl.startsWith("/") ? pathOrUrl : "/" + pathOrUrl);
  const cookie = cookieHeader(session.jar);
  const headers = {
    "User-Agent": UA4,
    Referer: opts.referer ?? session.origin + "/",
    ...cookie ? { Cookie: cookie } : {},
    ...opts.method === "POST" ? { "Content-Type": "application/x-www-form-urlencoded" } : {},
    ...opts.headers ?? {}
  };
  const req = {
    url,
    method: opts.method ?? "GET",
    headers,
    timeoutMs: REQUEST_TIMEOUT_MS2,
    followRedirect: true,
    responseType: "text",
    charset: "utf-8"
  };
  if (opts.body !== void 0) req.body = opts.body;
  if (ctx.cancelToken) req.cancelToken = ctx.cancelToken;
  const res = await sendHttp(req);
  updateJar(session.jar, res.setCookies ?? []);
  const finalOrigin = originOf2(res.url ?? "");
  if (finalOrigin && finalOrigin.toLowerCase() !== session.origin.toLowerCase()) {
    session.origin = finalOrigin;
  }
  return res;
}
async function withSession2(ctx, task) {
  const all = candidateBases(ctx);
  if (all.length === 0) throw new SiteRequestError("transport", "站点没有可用域名");
  const ordered = [...all];
  if (preferredBase2) {
    const index = ordered.findIndex((b) => b.toLowerCase() === preferredBase2.toLowerCase());
    if (index > 0) {
      const [hit] = ordered.splice(index, 1);
      if (hit) ordered.unshift(hit);
    }
  }
  let last = "";
  for (const base2 of ordered) {
    let session;
    try {
      session = await getSession2(ctx, base2);
    } catch (e) {
      last = errorMessage2(e);
      continue;
    }
    let loginRefreshes = 0;
    let freshRetries = 0;
    for (; ; ) {
      try {
        const result = await task(session);
        preferredBase2 = base2;
        return result;
      } catch (e) {
        if (!(e instanceof SiteRequestError)) throw e;
        last = e.message;
        if (e.kind === "login" && loginRefreshes < 1) {
          loginRefreshes += 1;
          if (await refreshAppAuth(ctx, session)) continue;
        }
        if ((e.kind === "login" || e.kind === "pow") && freshRetries < 1) {
          freshRetries += 1;
          const key = sessionKey(base2);
          sessions2.delete(key);
          try {
            session = await getSession2(ctx, base2);
          } catch (e2) {
            last = errorMessage2(e2);
            break;
          }
          loginRefreshes = 0;
          continue;
        }
        break;
      }
    }
  }
  throw new SiteRequestError("transport", last || "站点没有可用域名");
}
function panAuthMessage2(msg) {
  if (/未配置|Cookie|凭证|登录|授权/i.test(msg)) return { error_code: "PAN_AUTH_REQUIRED", message: msg };
  return { message: msg };
}
async function expand(vod, links, ctx) {
  setActiveCreds(ctx.creds);
  try {
    const hub = getPanHub();
    const r = await hub.resolveShareToVod(
      vod,
      links
    );
    if (r.ok) return { list: [vod] };
    return { list: [], ...panAuthMessage2(r.message || "网盘解析失败") };
  } catch (e) {
    return { list: [], ...panAuthMessage2(e instanceof Error && e.message ? e.message : "网盘解析失败") };
  }
}
async function search2(ctx, wd, pg) {
  const pageNum = Number.isFinite(pg) && pg > 0 ? Math.floor(pg) : 1;
  const keyword = strOf(wd).trim();
  const path3 = `/search?q=${encodeURIComponent(keyword)}&type=0&mode=1&page=${pageNum}`;
  try {
    return await withSession2(ctx, async (session) => {
      const res = await sessionFetch(ctx, session, path3);
      ensurePageOk(res);
      const payload = extractAssignedJson(strOf(res.body), "_obj.search");
      if (!payload || typeof payload !== "object") {
        throw new SiteRequestError("transport", "搜索页未找到 _obj.search");
      }
      const l = payload.l ?? {};
      const titles = arrOf(l.title);
      const infos = arrOf(l.info);
      const ids = arrOf(l.i);
      const cates = arrOf(l.d);
      const list = [];
      for (let i = 0; i < titles.length; i += 1) {
        const id = strOf(ids[i]).trim();
        const cate = strOf(cates[i]).trim();
        if (!id || !cate) continue;
        const name = strOf(titles[i]);
        const remark = strOf(infos[i]).trim();
        const item = {
          vod_id: `${id}|${cate}`,
          vod_name: name,
          vod_pic: `${POSTER_BASE}/${encodeURIComponent(cate)}/${encodeURIComponent(id)}/256.webp@Referer=${session.origin}`
        };
        if (remark) item.vod_remarks = remark;
        list.push(item);
      }
      const pageInfo = extractAssignedJson(strOf(res.body), "_obj.page");
      const pages = Number(pageInfo?.pages ?? 0);
      const curr = Number(pageInfo?.curr ?? 0);
      const pagecount = Number.isFinite(pages) && pages > 0 ? Math.floor(pages) : list.length > 0 ? pageNum + 1 : pageNum;
      return {
        page: Number.isFinite(curr) && curr > 0 ? Math.floor(curr) : pageNum,
        pagecount,
        list
      };
    });
  } catch (e) {
    return {
      page: pageNum,
      pagecount: pageNum,
      list: [],
      error_code: "SITE_UNAVAILABLE",
      message: errorMessage2(e)
    };
  }
}
function parseDetailId(raw) {
  const s = raw.trim();
  if (!s) return null;
  const pipe = s.indexOf("|");
  if (pipe >= 0) {
    const id = s.slice(0, pipe).trim();
    const cate = s.slice(pipe + 1).trim();
    if (!id || !cate || /[\s/?#]/.test(id) || /[\s/?#]/.test(cate)) return null;
    return { id, cate };
  }
  const m = /^\/?([A-Za-z0-9_-]+)\/([A-Za-z0-9_-]+)\/?$/.exec(s);
  if (m?.[1] && m[2]) return { cate: m[1], id: m[2] };
  return null;
}
function collectPanLinks(panlist) {
  const candidates = [];
  if (Array.isArray(panlist)) {
    for (const entry of panlist) {
      if (!entry || typeof entry !== "object") continue;
      const o = entry;
      const url = strOf(o.url ?? o.link).trim();
      const pwd = strOf(o.p ?? o.password ?? o.pwd ?? "").trim();
      if (url) candidates.push({ url, pwd });
    }
  } else if (panlist && typeof panlist === "object") {
    const o = panlist;
    const urls = arrOf(o.url);
    const passwords = arrOf(o.p ?? o.password);
    for (let i = 0; i < urls.length; i += 1) {
      const url = strOf(urls[i]).trim();
      const pwd = strOf(passwords[i]).trim();
      if (url) candidates.push({ url, pwd });
    }
  }
  const seen = /* @__PURE__ */ new Set();
  const links = [];
  for (const candidate of candidates) {
    if (!/^https?:\/\//i.test(candidate.url)) continue;
    let url = candidate.url;
    const isBaidu = /pan\.baidu\.com\/s\//i.test(url);
    const isGuangya = /(?:^|\.)guangyapan\.com$/i.test(hostOfUrl(url));
    if (isBaidu) {
      url = url.replace(/([?&]pwd=)([A-Za-z0-9]{4}).*$/i, "$1$2").replace(/\s*提取码[:：]\s*[A-Za-z0-9]+.*$/, "").trim();
    }
    const code = /[A-Za-z0-9]{4}/.exec(candidate.pwd)?.[0] ?? "";
    if (code && !url.includes(code)) {
      if (isBaidu) {
        url += (url.includes("?") ? "&" : "?") + "pwd=" + code;
      } else if (isGuangya) {
        url += (url.includes("?") ? "&" : "?") + "code=" + code;
      } else {
        url += `（访问码：${code}）`;
      }
    }
    if (seen.has(url)) continue;
    seen.add(url);
    links.push(url);
  }
  return links;
}
function hostOfUrl(url) {
  const m = /^https?:\/\/([^/?#]+)/i.exec(url.trim());
  return m?.[1] ? m[1].toLowerCase().replace(/:\d+$/, "") : "";
}
async function detail2(ctx, id) {
  const raw = strOf(id).trim();
  if (!raw) return { list: [] };
  if (panOfUrl(raw)) {
    const vod = { vod_id: raw, vod_name: raw, vod_play_from: "", vod_play_url: "" };
    return expand(vod, [raw], ctx);
  }
  const ref = parseDetailId(raw);
  if (!ref) return { list: [], message: "观影参数无效" };
  try {
    return await withSession2(ctx, async (session) => {
      const detailPath = `/${encodeURIComponent(ref.cate)}/${encodeURIComponent(ref.id)}`;
      const detailUrl = session.origin + detailPath;
      const detailRes = await sessionFetch(ctx, session, detailPath);
      ensurePageOk(detailRes);
      const parsed = extractAssignedJson(strOf(detailRes.body), "_obj.d");
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new SiteRequestError("transport", "详情页未找到 _obj.d");
      }
      const d = parsed;
      const title = strOf(d.title).trim() || ref.id;
      const pic = strOf(d.pic).trim() || `${POSTER_BASE}/${ref.cate}/${ref.id}/256.webp@Referer=${session.origin}`;
      const vod = {
        vod_id: `${ref.id}|${ref.cate}`,
        vod_name: title,
        vod_pic: pic,
        vod_play_from: "",
        vod_play_url: ""
      };
      const year = strOf(d.year).trim();
      if (year) vod.vod_year = year;
      const contentRaw = strOf(d.introduce) || strOf(d.summary) || strOf(d.content);
      if (contentRaw.trim()) vod.vod_content = textOf3(contentRaw);
      const actor = joinArray(d.zhuyan);
      if (actor) vod.vod_actor = actor;
      const director = joinArray(d.daoyan);
      if (director) vod.vod_director = director;
      const area = joinArray(d.diqu);
      if (area) vod.vod_area = area;
      const status = textOf3(strOf(d.status));
      if (status) vod.vod_remarks = status;
      const downPath = `/res/downurl/${encodeURIComponent(ref.cate)}/${encodeURIComponent(ref.id)}`;
      const downRes = await sessionFetch(ctx, session, downPath, { referer: detailUrl });
      ensurePageOk(downRes);
      let payload;
      try {
        const parsedDown = JSON.parse(strOf(downRes.body).trim());
        if (!parsedDown || typeof parsedDown !== "object" || Array.isArray(parsedDown)) {
          throw new Error("not object");
        }
        payload = parsedDown;
      } catch {
        throw new SiteRequestError("transport", "网盘列表返回非 JSON");
      }
      const code = strOf(payload.code).trim();
      if (code && code !== "200") {
        const msg = strOf(payload.msg) || strOf(payload.message) || `code ${code}`;
        throw new SiteRequestError("transport", `网盘列表失败：${msg}`);
      }
      const links = collectPanLinks(payload.panlist);
      if (links.length === 0) return { list: [vod], message: "未找到网盘分享链接" };
      return expand(vod, links, ctx);
    });
  } catch (e) {
    return { list: [], message: errorMessage2(e) };
  }
}
function parseToken3(tok) {
  try {
    const raw = JSON.parse(b64decode(tok));
    if (!raw || typeof raw !== "object") return null;
    return {
      a: strOf(raw.a),
      b: strOf(raw.b),
      c: strOf(raw.c),
      d: strOf(raw.d)
    };
  } catch {
    return null;
  }
}
async function play2(ctx, tok, _flag) {
  setActiveCreds(ctx.creds);
  const t = parseToken3(strOf(tok));
  if (!t) return { parse: 0, url: "", message: "播放参数无效" };
  try {
    const hub = getPanHub();
    const r = await hub.resolvePlay(t);
    if (!r.url) return { parse: 0, url: "", message: "播放失败" };
    const out = { parse: 0, url: r.url };
    if (r.headers && Object.keys(r.headers).length > 0) out.header = r.headers;
    if (r.type) out.format = r.type;
    return out;
  } catch (e) {
    return {
      kind: "error",
      parse: 0,
      url: "",
      error_code: "SITE_UNAVAILABLE",
      message: e instanceof Error && e.message ? e.message : "播放失败"
    };
  }
}
var guanyingModule = { search: search2, detail: detail2, play: play2 };

// src/engine/sites/pan4k/jutou.ts
init_log();
var SESSION_TTL_MS = 25 * 60 * 1e3;
var JUTOU_PAGE_SIZE = 15;
var sessions3 = /* @__PURE__ */ new Map();
var pendingSessions = /* @__PURE__ */ new Map();
function sessionKey2(ctx) {
  return ctx.site.key || "jutou";
}
function mergeCookies2(prev, setCookies) {
  if (!setCookies?.length) return prev;
  const pairs = /* @__PURE__ */ new Map();
  for (const part of prev.split("; ").filter(Boolean)) {
    const i = part.indexOf("=");
    if (i > 0) pairs.set(part.slice(0, i), part.slice(i + 1));
  }
  for (const sc of setCookies) {
    const first = sc.split(";")[0]?.trim() ?? "";
    const i = first.indexOf("=");
    if (i <= 0) continue;
    const name = first.slice(0, i);
    const value2 = first.slice(i + 1);
    if (value2 === "") pairs.delete(name);
    else pairs.set(name, value2);
  }
  return [...pairs.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}
function baseHeaders2(ctx, extra = {}) {
  return {
    ...ctx.site.headers ?? {},
    "User-Agent": UA4,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    ...extra
  };
}
async function warmSession(ctx, origin) {
  const host2 = getHost();
  const base2 = origin.replace(/\/+$/, "");
  if (!base2) return null;
  try {
    const res = await host2.http({
      url: base2 + "/",
      method: "GET",
      headers: baseHeaders2(ctx),
      timeoutMs: ctx.site.limits?.timeoutMs ?? 15e3,
      followRedirect: true,
      responseType: "text",
      charset: "utf-8",
      cancelToken: ctx.cancelToken
    });
    if (res.status < 200 || res.status >= 400 || !res.body?.trim()) return null;
    const jar = mergeCookies2("", res.setCookies);
    const finalOrigin = (originOf2(res.url || base2) || base2).replace(/\/+$/, "");
    return { base: finalOrigin, jar, expiresAt: Date.now() + SESSION_TTL_MS };
  } catch {
    return null;
  }
}
async function warmAny(ctx) {
  const hosts = [];
  const seen = /* @__PURE__ */ new Set();
  for (const h of ctx.site.hosts ?? []) {
    const base2 = String(h ?? "").trim().replace(/\/+$/, "");
    if (!base2 || seen.has(base2)) continue;
    seen.add(base2);
    hosts.push(base2);
  }
  for (const base2 of hosts) {
    const s = await warmSession(ctx, base2);
    if (s) return s;
  }
  throw new Error("剧透站点预热失败：没有可用域名");
}
async function ensureSession(ctx, force = false) {
  const key = sessionKey2(ctx);
  const cached2 = sessions3.get(key);
  if (!force && cached2 && cached2.expiresAt > Date.now() && cached2.base) return cached2;
  const inflight2 = pendingSessions.get(key);
  if (inflight2) return inflight2;
  const task = warmAny(ctx).then((s) => {
    sessions3.set(key, s);
    return s;
  }).finally(() => {
    pendingSessions.delete(key);
  });
  pendingSessions.set(key, task);
  return task;
}
async function jutouGet(ctx, target, session, referer) {
  const host2 = getHost();
  try {
    const res = await host2.http({
      url: target,
      method: "GET",
      headers: baseHeaders2(ctx, {
        Referer: referer,
        ...session.jar ? { Cookie: session.jar } : {}
      }),
      timeoutMs: ctx.site.limits?.timeoutMs ?? 15e3,
      followRedirect: true,
      responseType: "text",
      charset: "utf-8",
      cancelToken: ctx.cancelToken
    });
    session.jar = mergeCookies2(session.jar, res.setCookies);
    const finalUrl = res.url || target;
    const finalOrigin = originOf2(finalUrl);
    if (finalOrigin) {
      const normalized = finalOrigin.replace(/\/+$/, "");
      if (normalized && normalized !== session.base) {
        session.base = normalized;
        session.expiresAt = Date.now() + SESSION_TTL_MS;
      }
    }
    sessions3.set(sessionKey2(ctx), session);
    return { status: res.status, body: res.body ?? "", url: finalUrl };
  } catch {
    return null;
  }
}
function stripScripts(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
}
function attrOf2(attrs, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(["'])([\\s\\S]*?)\\1`, "i");
  return (re.exec(attrs)?.[2] ?? "").replace(/&amp;/gi, "&").trim();
}
function detailPathOf(href) {
  let path3 = String(href ?? "").trim();
  if (!path3) return null;
  if (/^https?:\/\//i.test(path3)) path3 = path3.replace(/^https?:\/\/[^/]+/i, "");
  if (!path3.startsWith("/")) path3 = "/" + path3;
  const m = /^\/([A-Za-z0-9_-]+)\/([A-Za-z0-9_-]+)\.html(?:[?#].*)?$/i.exec(path3);
  if (!m) return null;
  const section = (m[1] ?? "").toLowerCase();
  if (["search", "fl", "user", "login", "about", "vodsearch", "index.php"].includes(section)) return null;
  return path3;
}
function parseSearchHtml2(html) {
  const clean = stripScripts(html);
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const collect = (block) => {
    const anchors = [...block.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map((m) => {
      const attrs = m[1] ?? "";
      return {
        href: attrOf2(attrs, "href"),
        cls: attrOf2(attrs, "class"),
        titleAttr: attrOf2(attrs, "title"),
        text: textOf3(m[2] ?? "")
      };
    }).filter((a) => detailPathOf(a.href) !== null);
    for (const a of anchors) {
      const href = detailPathOf(a.href);
      if (!href) continue;
      const key = href;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        vod_id: href,
        vod_name: a.text || a.titleAttr || ""
      });
    }
  };
  const lists = [...clean.matchAll(/<ul\b[^>]*class=["'][^"']*\berx-list\b[^"']*["'][^>]*>([\s\S]*?)<\/ul>/gi)];
  for (const ul of lists) {
    const inner3 = ul[1] ?? "";
    for (const li of inner3.matchAll(/<li\b[^>]*class=["'][^"']*\bitem\b[^"']*["'][^>]*>([\s\S]*?)<\/li>/gi)) {
      const block = li[1] ?? "";
      const main = /<div\b[^>]*class=["'][^"']*\ba\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i.exec(block);
      collect(main ? main[1] ?? "" : block);
    }
  }
  if (out.length === 0) {
    for (const li of clean.matchAll(/<li\b[^>]*class=["'][^"']*\bitem\b[^"']*["'][^>]*>([\s\S]*?)<\/li>/gi)) {
      collect(li[1] ?? "");
    }
  }
  if (out.length === 0) collect(clean);
  return out;
}
function inferPageCount2(html, itemCount, pg) {
  let max = pg;
  const total = /当前页\/总页数[^>]*>\s*\d+\s*\/\s*(\d+)/i.exec(html);
  if (total) max = Math.max(max, Number(total[1] ?? 0) || 0);
  for (const m of html.matchAll(/[?&]page=(\d+)/gi)) {
    const n = Number(m[1] ?? 0);
    if (n > max && n < 1e4) max = n;
  }
  if (itemCount >= JUTOU_PAGE_SIZE) max = Math.max(max, pg + 1);
  return max;
}
function looksLikeResultPage(html) {
  return /erx-list|erx-main|搜索结果|没有找到|未找到|搜索内容|erx-page-tit/i.test(html);
}
function normalizeDetailPath(raw) {
  let s = String(raw ?? "").trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) s = s.replace(/^https?:\/\/[^/]+/i, "");
  if (/^\d+$/.test(s)) return `/ju/${s}.html`;
  if (/^ju\//i.test(s)) return `/${s}`;
  if (s.startsWith("/")) return s;
  return `/${s}`;
}
function detailTitle(html) {
  const clean = stripScripts(html);
  const inArticle = /<article\b[\s\S]*?<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(clean)?.[1];
  if (inArticle) return textOf3(inArticle);
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(clean)?.[1];
  if (h1) return textOf3(h1);
  const t = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(clean)?.[1] ?? "";
  return textOf3(t).replace(/\s*[-_|－].*$/, "").trim();
}
function detailPoster(html) {
  const og = /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i.exec(html) ?? /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i.exec(html);
  if (og) return og[1] ?? "";
  const img = /<img[^>]+(?:data-original|data-src|src)=["']([^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i.exec(html);
  return img ? img[1] ?? "" : "";
}
function absUrl2(baseUrl, path3) {
  if (!path3) return "";
  if (/^https?:\/\//i.test(path3)) return path3;
  return path3.startsWith("/") ? baseUrl + path3 : baseUrl + "/" + path3;
}
function extractDetailLinks(html) {
  const clean = stripScripts(html);
  const parts = [];
  for (const m of clean.matchAll(/<div\b[^>]*class=["'][^"']*\bdlipp-cont-bd\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi)) {
    parts.push(m[1] ?? "");
  }
  for (const m of clean.matchAll(/<a\b[^>]*class=["'][^"']*\bdlipp-dl-btn\b[^"']*["'][^>]*>[\s\S]*?<\/a>/gi)) {
    parts.push(m[0]);
  }
  if (parts.length > 0) {
    const links = extractShareLinks(parts.join("\n"));
    if (links.length > 0) return links;
  }
  return extractShareLinks(clean);
}
function panAuthMessage3(msg) {
  if (/未配置|Cookie|凭证|登录|授权/i.test(msg)) return { error_code: "PAN_AUTH_REQUIRED", message: msg };
  return { message: msg };
}
function parseToken4(tok) {
  try {
    const raw = JSON.parse(b64decode(tok));
    if (!raw || typeof raw !== "object") return null;
    return { a: String(raw.a ?? ""), b: String(raw.b ?? ""), c: String(raw.c ?? ""), d: String(raw.d ?? "") };
  } catch {
    return null;
  }
}
async function expand2(vod, links, ctx) {
  setActiveCreds(ctx.creds);
  try {
    const hub = getPanHub();
    const r = await hub.resolveShareToVod(vod, links);
    if (r.ok) return { list: [vod] };
    return { list: [], ...panAuthMessage3(r.message || "网盘解析失败") };
  } catch (e) {
    return { list: [], ...panAuthMessage3(e instanceof Error && e.message ? e.message : "网盘解析失败") };
  }
}
async function search3(ctx, wd, pg) {
  const pageNo = Math.max(1, Number(pg) || 1);
  const key = sessionKey2(ctx);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      if (attempt > 0) sessions3.delete(key);
      const session = await ensureSession(ctx, attempt > 0);
      const target = `${session.base}/search/?keyword=${encodeURIComponent(wd)}&page=${pageNo}`;
      const r = await jutouGet(ctx, target, session, session.base);
      if (!r || r.status < 200 || r.status >= 400 || !r.body.trim()) continue;
      const items2 = parseSearchHtml2(r.body);
      if (items2.length === 0 && !looksLikeResultPage(r.body)) continue;
      return { page: pageNo, pagecount: inferPageCount2(r.body, items2.length, pageNo), list: items2 };
    } catch {
    }
  }
  return {
    page: pageNo,
    pagecount: pageNo,
    list: [],
    error_code: "SITE_UNAVAILABLE",
    message: "剧透搜索失败（站点不可用或仅返回验真页）"
  };
}
async function detail3(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  if (panOfUrl(raw)) {
    const direct = { vod_id: raw, vod_name: "剧透 4K", vod_play_from: "", vod_play_url: "" };
    return expand2(direct, [raw], ctx);
  }
  const path3 = normalizeDetailPath(raw);
  if (!path3) return { list: [] };
  const key = sessionKey2(ctx);
  let html = "";
  let sessionBase = "";
  let ok = false;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      if (attempt > 0) sessions3.delete(key);
      const session = await ensureSession(ctx, attempt > 0);
      const r = await jutouGet(ctx, session.base + path3, session, session.base);
      if (!r || r.status < 200 || r.status >= 400 || !r.body.trim()) continue;
      if (!/<article\b|<h1\b|dlipp-cont-bd|pan\.(?:quark|baidu)|drive\.uc\.cn/i.test(r.body)) continue;
      html = r.body;
      sessionBase = session.base;
      ok = true;
      break;
    } catch {
    }
  }
  if (!ok) return { list: [], message: "剧透详情获取失败（站点不可用或仅返回验真页）" };
  const vod = {
    vod_id: raw,
    vod_name: detailTitle(html) || "剧透 4K",
    vod_play_from: "",
    vod_play_url: ""
  };
  const poster = detailPoster(html);
  if (poster) vod.vod_pic = absUrl2(sessionBase, poster);
  const links = extractDetailLinks(html);
  if (links.length === 0) return { list: [vod], message: "详情页未找到网盘分享链接" };
  return expand2(vod, links, ctx);
}
async function play3(ctx, tok, _flag) {
  setActiveCreds(ctx.creds);
  const t = parseToken4(String(tok ?? ""));
  if (!t) return { parse: 0, url: "", message: "播放参数无效" };
  try {
    const hub = getPanHub();
    const r = await hub.resolvePlay(t);
    if (!r.url) return { parse: 0, url: "", message: "播放失败" };
    const out = { parse: 0, url: r.url };
    if (r.headers && Object.keys(r.headers).length > 0) out.header = r.headers;
    if (r.type) out.format = r.type;
    return out;
  } catch (e) {
    return {
      kind: "error",
      parse: 0,
      url: "",
      error_code: "SITE_UNAVAILABLE",
      message: e instanceof Error && e.message ? e.message : "播放失败"
    };
  }
}
var jutouModule = { search: search3, detail: detail3, play: play3 };

// src/engine/sites/pan4k/libvio.ts
init_log();
var VERIFIED_CACHE_MAX_MS = 25 * 60 * 1e3;
var POW_TIME_BUDGET_MS = 2e4;
var POW_COOKIE_TTL_MS = 5 * 60 * 1e3;
var REQUIRED_RETRY_DELAY_MS = 1200;
var MAX_REDIRECTS = 5;
var DEFAULT_MAX_ITER = 4e6;
function normalizeBase2(raw) {
  let s = String(raw ?? "").trim();
  if (!s) return "";
  if (!/^https?:\/\//i.test(s)) s = "https://" + s;
  const m = /^(https?:\/\/[^/?#]+)/i.exec(s);
  return m?.[1] ? m[1].replace(/\/+$/, "").toLowerCase() : "";
}
function originOfUrl(url) {
  return /^(https?:\/\/[^/?#]+)/i.exec(String(url ?? ""))?.[1]?.toLowerCase() ?? "";
}
function resolveUrl(current, location) {
  const loc = String(location ?? "").trim();
  if (!loc) return current;
  if (/^https?:\/\//i.test(loc)) return loc;
  const origin = originOfUrl(current);
  if (!origin) return loc;
  if (loc.startsWith("//")) {
    const scheme = /^(https?:)/i.exec(current)?.[1] ?? "https:";
    return scheme + loc;
  }
  if (loc.startsWith("/")) return origin + loc;
  if (loc.startsWith("?")) return current.split("#")[0]?.split("?")[0] + loc;
  const pathOnly = current.replace(/^(https?:\/\/[^/?#]+)/i, "$1").split(/[?#]/)[0] ?? "/";
  const dir = pathOnly.slice(0, pathOnly.lastIndexOf("/") + 1);
  return origin + (dir || "/") + loc;
}
function absoluteUrl(base2, pathOrUrl) {
  const p = String(pathOrUrl ?? "").trim();
  if (!p) return base2 + "/";
  if (/^https?:\/\//i.test(p)) return p;
  if (p.startsWith("//")) return "https:" + p;
  return base2 + (p.startsWith("/") ? p : "/" + p);
}
function sleep4(ms) {
  return new Promise((resolve) => {
    const g = globalThis;
    if (typeof g.setTimeout === "function") g.setTimeout(resolve, ms);
    else resolve();
  });
}
var sessions4 = /* @__PURE__ */ new Map();
function getSession3(origin) {
  let s = sessions4.get(origin);
  if (!s) {
    s = { origin, jar: /* @__PURE__ */ new Map(), verifiedUntil: 0, inflight: null };
    sessions4.set(origin, s);
  }
  return s;
}
function pruneJar(session, now) {
  for (const [name, entry] of session.jar) {
    if (entry.expiresAt !== void 0 && entry.expiresAt <= now) session.jar.delete(name);
  }
}
function cookieHeader2(session, now) {
  pruneJar(session, now);
  return [...session.jar.entries()].map(([name, entry]) => `${name}=${entry.value}`).join("; ");
}
function absorbSetCookies2(session, setCookies, now) {
  if (!setCookies?.length) return;
  for (const raw of setCookies) {
    const parts = String(raw ?? "").split(";");
    const first = (parts.shift() ?? "").trim();
    const eq = first.indexOf("=");
    if (eq <= 0) continue;
    const name = first.slice(0, eq).trim();
    const value2 = first.slice(eq + 1).trim();
    if (!name) continue;
    let maxAge;
    let expiresAt;
    for (const attr3 of parts) {
      const i = attr3.indexOf("=");
      if (i <= 0) continue;
      const key = attr3.slice(0, i).trim().toLowerCase();
      const val = attr3.slice(i + 1).trim();
      if (key === "max-age") {
        const n = Number(val);
        if (Number.isFinite(n)) maxAge = n;
      } else if (key === "expires") {
        const t = Date.parse(val);
        if (Number.isFinite(t)) expiresAt = t;
      }
    }
    if (maxAge !== void 0) expiresAt = now + maxAge * 1e3;
    if (!value2 || expiresAt !== void 0 && expiresAt <= now) {
      session.jar.delete(name);
      continue;
    }
    session.jar.set(name, { value: value2, ...expiresAt !== void 0 ? { expiresAt } : {} });
  }
}
function setCookie(session, name, value2, expiresAt) {
  session.jar.set(name, { value: value2, expiresAt });
}
function invalidateVerification(session) {
  session.jar.delete("__cdn_verified");
  session.jar.delete("__cdn_pow");
  session.verifiedUntil = 0;
}
function hasFreshVerified(session, now) {
  if (session.verifiedUntil <= now) return false;
  pruneJar(session, now);
  const v = session.jar.get("__cdn_verified");
  const p = session.jar.get("__cdn_pow");
  return Boolean(v && v.value || p && p.value);
}
function markVerifiedIfPossible(session, now) {
  pruneJar(session, now);
  const verified = session.jar.get("__cdn_verified");
  if (verified && verified.value) {
    const until = verified.expiresAt !== void 0 && verified.expiresAt > now ? Math.min(verified.expiresAt, now + VERIFIED_CACHE_MAX_MS) : now + VERIFIED_CACHE_MAX_MS;
    session.verifiedUntil = Math.max(session.verifiedUntil, until);
    return true;
  }
  const pow = session.jar.get("__cdn_pow");
  if (pow && pow.value) {
    const until = pow.expiresAt !== void 0 && pow.expiresAt > now ? Math.min(pow.expiresAt, now + 2 * 60 * 1e3) : now + 2 * 60 * 1e3;
    session.verifiedUntil = Math.max(session.verifiedUntil, until);
    return true;
  }
  return false;
}
function requestTimeoutMs(ctx) {
  const configured = Number(ctx.site.limits?.timeoutMs ?? 15e3);
  if (!Number.isFinite(configured) || configured <= 0) return 12e3;
  return Math.max(3e3, Math.min(12e3, configured));
}
function browserHeaders(cookie, referer) {
  const headers = {
    "User-Agent": UA4,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    "Cache-Control": "no-cache",
    Pragma: "no-cache",
    "Upgrade-Insecure-Requests": "1",
    "Sec-Ch-Ua": '"Chromium";v="140", "Not=A?Brand";v="24", "Google Chrome";v="140"',
    "Sec-Ch-Ua-Mobile": "?0",
    "Sec-Ch-Ua-Platform": '"Windows"',
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "same-origin",
    Referer: referer
  };
  if (cookie) headers.Cookie = cookie;
  return headers;
}
function headerValue(headers, name) {
  if (!headers) return "";
  const lower = name.toLowerCase();
  if (typeof headers[lower] === "string") return headers[lower] ?? "";
  for (const k of Object.keys(headers)) {
    if (k.toLowerCase() === lower) return String(headers[k] ?? "");
  }
  return "";
}
function rawHeadersOf(res) {
  const out = {};
  const src = res.headers ?? {};
  for (const k of Object.keys(src)) out[k.toLowerCase()] = String(src[k] ?? "");
  return out;
}
async function getFollowing(ctx, initialUrl, session, timeoutMs) {
  let current = initialUrl;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const sameOrigin = originOfUrl(current) === session.origin;
    let res = null;
    let lastErrorType = "";
    let lastErrorMessage = "";
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const cookie = sameOrigin ? cookieHeader2(session, Date.now()) : "";
        const req = {
          url: current,
          method: "GET",
          headers: browserHeaders(cookie, session.origin + "/"),
          timeoutMs,
          followRedirect: false,
          responseType: "text",
          charset: "utf-8"
        };
        if (ctx.cancelToken) req.cancelToken = ctx.cancelToken;
        const host2 = getHost();
        res = await host2.http(req);
      } catch (e) {
        lastErrorType = "exception";
        lastErrorMessage = e instanceof Error && e.message ? e.message : String(e);
        res = null;
      }
      if (res && res.status !== 0) break;
      if (res) {
        lastErrorType = res.errorType ?? lastErrorType;
        lastErrorMessage = res.errorMessage ?? lastErrorMessage;
      }
      if (attempt > 0 || lastErrorType === "cancelled" || lastErrorType === "dns" || lastErrorType === "invalid_url") {
        break;
      }
      await sleep4(300);
    }
    if (!res) {
      return {
        status: 0,
        body: "",
        headers: {},
        finalUrl: current,
        ...lastErrorType ? { errorType: lastErrorType } : {},
        ...lastErrorMessage ? { errorMessage: lastErrorMessage } : {}
      };
    }
    const headers = rawHeadersOf(res);
    const now = Date.now();
    if (sameOrigin) absorbSetCookies2(session, res.setCookies, now);
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const location = headerValue(headers, "location");
      if (!location) {
        return {
          status: res.status,
          body: res.body ?? "",
          headers,
          finalUrl: current
        };
      }
      current = resolveUrl(current, location);
      continue;
    }
    return {
      status: res.status,
      body: res.body ?? "",
      headers,
      finalUrl: current
    };
  }
  return {
    status: 0,
    body: "",
    headers: {},
    finalUrl: current,
    errorType: "redirect_loop",
    errorMessage: "too many redirects"
  };
}
function readJsString(html, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(["'])([^"'\\r\\n]*)\\1`);
  const m = re.exec(html);
  return (m?.[2] ?? "").trim();
}
function parseMaxIterations(html) {
  const expect = /\bEXPECT\s*=\s*(\d+)/.exec(html)?.[1];
  const factor = /\bMAX_ITER\s*=\s*EXPECT\s*\*\s*(\d+)/.exec(html)?.[1];
  if (expect && factor) {
    const n = Number(expect) * Number(factor);
    if (Number.isFinite(n) && n > 0) return Math.min(Math.floor(n), 8e6);
  }
  const literal = /\bMAX_ITER\s*=\s*(\d+)/.exec(html)?.[1];
  if (literal) {
    const n = Number(literal);
    if (Number.isFinite(n) && n > 0) return Math.min(Math.floor(n), 8e6);
  }
  return DEFAULT_MAX_ITER;
}
function parseChallenge(res) {
  const html = res.body ?? "";
  if (!html || !/\b(?:TS|SIG|DIFF)\b/.test(html)) return null;
  const ts = readJsString(html, "TS");
  const sig = readJsString(html, "SIG");
  const diff = readJsString(html, "DIFF").toLowerCase();
  if (!ts || !sig || !diff) return null;
  if (!/^[A-Za-z0-9_-]+$/.test(ts) || !/^[A-Za-z0-9_-]+$/.test(sig) || !/^[0-9a-f]+$/.test(diff)) {
    return null;
  }
  const modeRaw = readJsString(html, "MODE") || "auto";
  const powRaw = readJsString(html, "POW") || "__cdn_pow";
  return {
    ts,
    sig,
    diff,
    mode: /^[A-Za-z0-9_-]+$/.test(modeRaw) ? modeRaw : "auto",
    powName: /^[A-Za-z0-9_]+$/.test(powRaw) ? powRaw : "__cdn_pow",
    maxIterations: parseMaxIterations(html)
  };
}
function isVerificationRequired(res) {
  if (res.status !== 403) return false;
  const challengeHeader = headerValue(res.headers, "x-cdn-challenge").toLowerCase();
  return challengeHeader === "required" || /browser verification required/i.test(res.body ?? "");
}
function isWafBlocked(res) {
  return res.status === 403 && /blocked by waf/i.test(res.body ?? "");
}
function solvePow3(challenge) {
  const started = Date.now();
  const host2 = getHost();
  const sig = challenge.sig;
  const diff = challenge.diff.toLowerCase();
  const max = challenge.maxIterations;
  for (let i = 0; i < max; i++) {
    const hash = host2.crypto.sha256(sig + String(i)).toLowerCase();
    if (hash.startsWith(diff)) {
      return { ok: true, nonce: i, hash, solveMs: Date.now() - started, iterations: i + 1, timedOut: false };
    }
    if ((i & 2047) === 2047 && Date.now() - started > POW_TIME_BUDGET_MS) {
      return { ok: false, solveMs: Date.now() - started, iterations: i + 1, timedOut: true };
    }
  }
  return { ok: false, solveMs: Date.now() - started, iterations: max, timedOut: false };
}
function powFields(challenge, attempt) {
  if (!challenge) return {};
  return {
    ts: challenge.ts,
    sig: challenge.sig,
    diff: challenge.diff,
    mode: challenge.mode,
    ...attempt?.nonce !== void 0 ? { nonce: attempt.nonce, hash: attempt.hash } : {},
    ...attempt ? { solveMs: attempt.solveMs, iterations: attempt.iterations } : {}
  };
}
function originFromHosts(hosts) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const raw of hosts ?? []) {
    const base2 = normalizeBase2(raw);
    if (!base2 || seen.has(base2)) continue;
    seen.add(base2);
    out.push(base2);
  }
  return out;
}
async function acquireVerification(ctx, session, forceFresh) {
  const started = Date.now();
  const base2 = session.origin;
  if (forceFresh) invalidateVerification(session);
  if (!forceFresh && hasFreshVerified(session, Date.now())) {
    return {
      ok: true,
      base: base2,
      status: 0,
      cached: true,
      verifiedVia: "cache",
      hasVerifiedCookie: true,
      elapsedMs: 0
    };
  }
  const timeoutMs = requestTimeoutMs(ctx);
  let lastChallenge = null;
  let lastAttempt = null;
  let solvedRounds = 0;
  let lastSolvedKey = "";
  let requiredRetries = 0;
  let rounds = 0;
  for (let step = 0; step < 8; step++) {
    rounds++;
    const res = await getFollowing(ctx, base2 + "/", session, timeoutMs);
    const now = Date.now();
    const challenge = parseChallenge(res);
    if (res.status >= 200 && res.status < 300 && !challenge && !isVerificationRequired(res) && !isWafBlocked(res)) {
      const hasCookie = markVerifiedIfPossible(session, now);
      return {
        ok: true,
        base: base2,
        status: res.status,
        cached: false,
        verifiedVia: solvedRounds > 0 ? "pow" : "direct",
        hasVerifiedCookie: hasCookie || Boolean(session.jar.get("__cdn_verified")?.value),
        elapsedMs: Date.now() - started,
        rounds,
        ...powFields(lastChallenge, lastAttempt)
      };
    }
    if (challenge) {
      if (solvedRounds >= 2) {
        return {
          ok: false,
          base: base2,
          status: res.status,
          cached: false,
          elapsedMs: Date.now() - started,
          rounds,
          ...powFields(lastChallenge, lastAttempt),
          error: "challenge_loop",
          message: "连续挑战未通过"
        };
      }
      const key = challenge.ts + "|" + challenge.sig;
      if (key === lastSolvedKey) {
        return {
          ok: false,
          base: base2,
          status: res.status,
          cached: false,
          elapsedMs: Date.now() - started,
          rounds,
          ...powFields(lastChallenge, lastAttempt),
          error: "same_challenge",
          message: "同一挑战重放后仍未通过"
        };
      }
      invalidateVerification(session);
      const attempt = solvePow3(challenge);
      lastChallenge = challenge;
      lastAttempt = attempt;
      solvedRounds++;
      lastSolvedKey = key;
      if (!attempt.ok) {
        return {
          ok: false,
          base: base2,
          status: res.status,
          cached: false,
          elapsedMs: Date.now() - started,
          rounds,
          ...powFields(lastChallenge, lastAttempt),
          error: "pow_timeout",
          message: attempt.timedOut ? "PoW 求解超过时间预算" : "PoW 求解达到次数上限"
        };
      }
      const nonce = attempt.nonce ?? 0;
      setCookie(
        session,
        challenge.powName,
        `${challenge.ts}_${challenge.mode}_${nonce}_${challenge.sig}`,
        Date.now() + POW_COOKIE_TTL_MS
      );
      continue;
    }
    if (isVerificationRequired(res)) {
      invalidateVerification(session);
      if (requiredRetries < 1) {
        requiredRetries++;
        await sleep4(REQUIRED_RETRY_DELAY_MS);
        continue;
      }
      return {
        ok: false,
        base: base2,
        status: res.status,
        cached: false,
        elapsedMs: Date.now() - started,
        rounds,
        ...powFields(lastChallenge, lastAttempt),
        error: "verification_required",
        message: "browser verification required（CDN 未下发新挑战，可能处于冷却）"
      };
    }
    if (isWafBlocked(res)) {
      return {
        ok: false,
        base: base2,
        status: res.status,
        cached: false,
        elapsedMs: Date.now() - started,
        rounds,
        ...powFields(lastChallenge, lastAttempt),
        error: "waf_blocked",
        message: "站点 WAF 返回 403"
      };
    }
    if (res.status === 0) {
      return {
        ok: false,
        base: base2,
        status: 0,
        cached: false,
        elapsedMs: Date.now() - started,
        rounds,
        ...powFields(lastChallenge, lastAttempt),
        error: "transport",
        message: `网络失败${res.errorType ? `(${res.errorType})` : ""}${res.errorMessage ? `：${res.errorMessage}` : ""}`
      };
    }
    return {
      ok: false,
      base: base2,
      status: res.status,
      cached: false,
      elapsedMs: Date.now() - started,
      rounds,
      ...powFields(lastChallenge, lastAttempt),
      error: `unexpected_http_${res.status}`,
      message: `验证入口返回 HTTP ${res.status}`
    };
  }
  return {
    ok: false,
    base: base2,
    status: 0,
    cached: false,
    elapsedMs: Date.now() - started,
    rounds,
    ...powFields(lastChallenge, lastAttempt),
    error: "verification_rounds_exhausted",
    message: "验证轮次耗尽"
  };
}
async function ensureVerified(ctx, baseRaw, options = {}) {
  const base2 = normalizeBase2(baseRaw);
  if (!base2) {
    return { ok: false, base: "", status: 0, cached: false, elapsedMs: 0, error: "invalid_host", message: "域名无效" };
  }
  const session = getSession3(base2);
  const forceFresh = options.forceFresh === true;
  if (session.inflight) return session.inflight;
  const run = acquireVerification(ctx, session, forceFresh).finally(() => {
    if (session.inflight === run) session.inflight = null;
  });
  session.inflight = run;
  return run;
}
async function fetchVerifiedHtml(ctx, baseRaw, pathOrUrl) {
  const base2 = normalizeBase2(baseRaw);
  if (!base2) {
    return { ok: false, base: "", status: 0, cached: false, elapsedMs: 0, error: "invalid_host", message: "域名无效" };
  }
  const session = getSession3(base2);
  const started = Date.now();
  const timeoutMs = requestTimeoutMs(ctx);
  for (let attempt = 0; attempt < 2; attempt++) {
    const verify = await ensureVerified(ctx, base2, { forceFresh: attempt > 0 });
    if (!verify.ok) return verify;
    const url = absoluteUrl(base2, pathOrUrl);
    const res = await getFollowing(ctx, url, session, timeoutMs);
    const challenge = parseChallenge(res);
    if (res.status >= 200 && res.status < 300 && !challenge && !isVerificationRequired(res)) {
      const hasCookie = markVerifiedIfPossible(session, Date.now());
      return {
        ...verify,
        ok: true,
        status: res.status,
        html: res.body,
        elapsedMs: Date.now() - started,
        hasVerifiedCookie: hasCookie || Boolean(session.jar.get("__cdn_verified")?.value)
      };
    }
    if (challenge || isVerificationRequired(res)) {
      invalidateVerification(session);
      if (attempt === 0) continue;
      return {
        ...verify,
        ok: false,
        status: res.status,
        elapsedMs: Date.now() - started,
        error: challenge ? "challenge_after_verify" : "verification_required",
        message: challenge ? "目标页再次要求 PoW 验证" : "目标页返回 browser verification required",
        ...challenge ? powFields(challenge, null) : {}
      };
    }
    if (isWafBlocked(res)) {
      return {
        ...verify,
        ok: false,
        status: res.status,
        elapsedMs: Date.now() - started,
        error: "waf_blocked",
        message: "目标页被站点 WAF 拦截"
      };
    }
    if (res.status === 0) {
      return {
        ...verify,
        ok: false,
        status: 0,
        elapsedMs: Date.now() - started,
        error: "transport",
        message: `网络失败${res.errorType ? `(${res.errorType})` : ""}${res.errorMessage ? `：${res.errorMessage}` : ""}`
      };
    }
    return {
      ...verify,
      ok: false,
      status: res.status,
      elapsedMs: Date.now() - started,
      error: `unexpected_http_${res.status}`,
      message: `页面返回 HTTP ${res.status}`
    };
  }
  return {
    ok: false,
    base: base2,
    status: 0,
    cached: false,
    elapsedMs: Date.now() - started,
    error: "fetch_retry_exhausted",
    message: "页面获取重试耗尽"
  };
}
function stripNoise2(html) {
  return String(html ?? "").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
}
function decodeAttr(raw) {
  return String(raw ?? "").replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#0*39;/g, "'").replace(/&#x0*27;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&nbsp;/gi, " ").trim();
}
function attrOf3(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(["'])([\\s\\S]*?)\\1`, "i");
  const m = re.exec(tag);
  return m?.[2] ? decodeAttr(m[2]) : "";
}
function metaContent(html, key) {
  const needle = key.toLowerCase();
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0];
    const k = (attrOf3(tag, "property") || attrOf3(tag, "name")).toLowerCase();
    if (k === needle) {
      const c = attrOf3(tag, "content");
      if (c) return c;
    }
  }
  return "";
}
function htmlTitle(html) {
  const clean = stripNoise2(html);
  const h1 = /<h1\b[^>]*class=["'][^"']*\btitle\b[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i.exec(clean)?.[1] ?? /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(clean)?.[1] ?? "";
  if (h1) {
    const t = textOf3(h1);
    if (t) return t;
  }
  const og = metaContent(html, "og:title");
  if (og) return textOf3(og);
  const title = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(clean)?.[1] ?? "";
  return textOf3(title).replace(/\s*[-_|]\s*LIBVIO\b.*$/i, "").trim();
}
function rawDocumentTitle(html) {
  const clean = stripNoise2(html);
  const title = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(clean)?.[1] ?? "";
  return textOf3(title);
}
function isNoticeTitle(title) {
  return /停用|停止|停运|关闭|迁移|公告|通知|失效|跑路|维护/.test(title);
}
var DETAIL_HREF_RE = /(?:https?:\/\/[^/"'\s]+)?\/detail\/([A-Za-z0-9_-]+)\.html/i;
function parseListHtml(html, base2) {
  const clean = stripNoise2(html);
  const byId = /* @__PURE__ */ new Map();
  const anchors = [...clean.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
  for (let idx = 0; idx < anchors.length; idx++) {
    const m = anchors[idx];
    if (!m) continue;
    const attrs = m[1] ?? "";
    const href = attrOf3(attrs, "href");
    const idm = DETAIL_HREF_RE.exec(href);
    const id = idm?.[1] ?? "";
    if (!id) continue;
    const innerHtml = m[2] ?? "";
    const cls = attrOf3(attrs, "class");
    const lowPriority = /thumb|poster|cover|pic|play|btn|button|download|note|tag/i.test(cls);
    const titleAttr = attrOf3(attrs, "title");
    const innerTitle = textOf3(innerHtml);
    const imgAlt = /\balt\s*=\s*(["'])([\s\S]*?)\1/i.exec(innerHtml)?.[2] ?? "";
    const title = lowPriority ? textOf3(imgAlt) || titleAttr || innerTitle : innerTitle || titleAttr || textOf3(imgAlt);
    const score = (lowPriority ? 0 : 1e3) + Math.min(title.length, 300);
    const imgFromAttrs = attrOf3(attrs, "data-original") || attrOf3(attrs, "data-src") || attrOf3(attrs, "data-lazy-src") || attrOf3(attrs, "data-bg");
    let pic = imgFromAttrs && !/^data:image\//i.test(imgFromAttrs) ? imgFromAttrs : "";
    if (!pic) {
      const imgTag = /<img\b[^>]*>/i.exec(innerHtml)?.[0] ?? "";
      if (imgTag) {
        const cand = attrOf3(imgTag, "data-original") || attrOf3(imgTag, "data-src") || attrOf3(imgTag, "data-lazy-src") || attrOf3(imgTag, "src");
        if (cand && !/^data:image\//i.test(cand)) pic = cand;
      }
    }
    if (!pic) {
      const start = m.index ?? 0;
      const nextStart = anchors[idx + 1]?.index ?? clean.length;
      const nearby = clean.slice(start, Math.min(nextStart, start + 1200));
      const imgMatch = /(?:data-original|data-src|data-lazy-src|src)=["']([^"']+\.(?:jpe?g|png|webp|avif)[^"']*)["']/i.exec(
        nearby
      );
      if (imgMatch?.[1]) pic = decodeAttr(imgMatch[1]);
    }
    const existing = byId.get(id);
    if (existing) {
      if (title && score > existing.score) {
        existing.item.vod_name = title;
        existing.score = score;
      }
      if (!existing.item.vod_pic && pic) existing.item.vod_pic = absoluteUrl(base2, pic);
      continue;
    }
    const item = {
      vod_id: id,
      vod_name: title,
      ...pic ? { vod_pic: absoluteUrl(base2, pic) } : {}
    };
    byId.set(id, { item, score });
  }
  return [...byId.values()].map((x) => x.item);
}
function inferPageCount3(html, itemCount, pg) {
  let max = pg;
  const take = (raw, cap = 9999) => {
    const n = Number(raw);
    if (Number.isFinite(n) && n > max && n <= cap) max = n;
  };
  for (const m of html.matchAll(/[?&]page=(\d+)/gi)) take(m[1]);
  for (const m of html.matchAll(/\/search\/[^"'\s<>]*?-{6,}(\d+)-{2,}\.html/gi)) take(m[1]);
  for (const m of html.matchAll(/\/page\/(\d+)(?:\/|\.html|[?#])/gi)) take(m[1]);
  const total = /当前页\/总页数[^>]*>\s*\d+\s*\/\s*(\d+)/i.exec(html);
  if (total) take(total[1]);
  if (max === pg && itemCount >= 20) max = pg + 1;
  return Math.max(1, max);
}
function looksLikeSearchHtml(html) {
  const title = rawDocumentTitle(html);
  if (isNoticeTitle(title) && !/stui-vodlist/i.test(html)) return false;
  return /action\s*=\s*["']\/search\/-------------.html["']/i.test(html) || /stui-vodlist|stui-pannel|stui-page/i.test(html);
}
function looksLikeDetailHtml(html) {
  if (/netdisk-rows|netdisk-row|netdisk-cta|playlist-panel|stui-content|detail-sketch|detail-content|player_aaaa/i.test(html)) {
    return true;
  }
  const title = rawDocumentTitle(html);
  if (isNoticeTitle(title)) return false;
  return /<h1\b/i.test(html) && /LIBVIO|立播/i.test(html);
}
function extractCtaLinks(html) {
  const out = [];
  for (const m of html.matchAll(/<a\b([^>]*)>/gi)) {
    const attrs = m[1] ?? "";
    const cls = attrOf3(attrs, "class");
    if (!/\bnetdisk-cta\b|\bjs-netdisk-link\b/i.test(cls)) continue;
    const href = attrOf3(attrs, "href");
    if (href && panOfUrl(href)) out.push(href);
  }
  return out;
}
function parseDetailHtml2(html, base2, rawId2) {
  const title = htmlTitle(html);
  const poster = metaContent(html, "og:image") || (() => {
    const clean = stripNoise2(html);
    const img = /<img\b[^>]*(?:class=["'][^"']*(?:poster|cover|pic)[^"']*["'])[^>]*(?:data-original|data-src|src)=["']([^"']+)["'][^>]*>/i.exec(
      clean
    ) ?? /<img\b[^>]*(?:data-original|data-src|src)=["']([^"']+\.(?:jpe?g|png|webp|avif)[^"']*)["'][^>]*>/i.exec(clean);
    return img?.[1] ? decodeAttr(img[1]) : "";
  })();
  const descHtml = /<span\b[^>]*class=["'][^"']*\bdetail-content\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i.exec(html)?.[1] ?? /<span\b[^>]*class=["'][^"']*\bdetail-sketch\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i.exec(html)?.[1] ?? "";
  let desc = descHtml ? textOf3(descHtml) : "";
  if (!desc) {
    const metaDesc = metaContent(html, "description");
    desc = metaDesc ? textOf3(metaDesc).replace(/^.*?剧情[:：]\s*/, "") : "";
  }
  if (!desc) {
    const p = /<p\b[^>]*class=["'][^"']*\bvod-desc\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i.exec(html)?.[1] ?? "";
    desc = textOf3(p).replace(/^剧情简介\s*/, "");
  }
  const ctaLinks = extractCtaLinks(html);
  const allLinks = extractShareLinks(html);
  const links = [];
  const seen = /* @__PURE__ */ new Set();
  for (const l of [...ctaLinks, ...allLinks]) {
    if (!l || seen.has(l)) continue;
    seen.add(l);
    links.push(l);
  }
  const vod = {
    vod_id: rawId2,
    vod_name: title || rawId2,
    vod_play_from: "",
    vod_play_url: "",
    ...poster ? { vod_pic: absoluteUrl(base2, poster) } : {},
    ...desc ? { vod_content: desc } : {}
  };
  return { vod, links, ctaLinks };
}
function panAuthMessage4(msg) {
  if (/未配置|Cookie|凭证|登录|授权/i.test(msg)) return { error_code: "PAN_AUTH_REQUIRED", message: msg };
  return { message: msg };
}
async function expand3(vod, links, ctx) {
  setActiveCreds(ctx.creds);
  try {
    const hub = getPanHub();
    const r = await hub.resolveShareToVod(vod, links);
    if (r.ok) return { list: [vod] };
    return { list: [], ...panAuthMessage4(r.message || "网盘解析失败") };
  } catch (e) {
    return {
      list: [],
      ...panAuthMessage4(e instanceof Error && e.message ? e.message : "网盘解析失败")
    };
  }
}
function parseToken5(tok) {
  try {
    const raw = JSON.parse(b64decode(tok));
    if (!raw || typeof raw !== "object") return null;
    return { a: String(raw.a ?? ""), b: String(raw.b ?? ""), c: String(raw.c ?? ""), d: String(raw.d ?? "") };
  } catch {
    return null;
  }
}
function detailIdFrom(raw) {
  const text2 = String(raw ?? "").trim();
  const m = /\/detail\/([A-Za-z0-9_-]+)\.html/i.exec(text2) ?? /^([A-Za-z0-9_-]+)\.html(?:[?#].*)?$/i.exec(text2) ?? /^([A-Za-z0-9_-]+)(?:[?#].*)?$/.exec(text2);
  return m?.[1] ?? text2.replace(/^.*\/detail\//i, "").replace(/\.html.*$/i, "").trim();
}
function searchPathFor(wd, pg) {
  const encoded = encodeURIComponent(wd);
  if (pg <= 1) return `/search/-------------.html?wd=${encoded}`;
  return `/search/${encoded}----------${pg}---.html`;
}
function failureSummary(base2, r) {
  return `${base2}: ${r.error ?? (r.ok ? "empty" : `http_${r.status}`)}${r.message ? `(${r.message})` : ""}`;
}
async function search4(ctx, wd, pg) {
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  const keyword = String(wd ?? "").trim();
  const hosts = originFromHosts(ctx.site.hosts);
  if (hosts.length === 0) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "站点没有可用域名" };
  }
  const failures = [];
  const path3 = searchPathFor(keyword, pageNo);
  for (const base2 of hosts) {
    try {
      const hit = await fetchVerifiedHtml(ctx, base2, path3);
      if (!hit.ok || typeof hit.html !== "string") {
        failures.push(failureSummary(base2, hit));
        continue;
      }
      const list = parseListHtml(hit.html, base2);
      if (list.length === 0 && !looksLikeSearchHtml(hit.html)) {
        const title = rawDocumentTitle(hit.html);
        failures.push(`${base2}: 200 非搜索页${title ? `「${title.slice(0, 40)}」` : ""}`);
        continue;
      }
      const pagecount = inferPageCount3(hit.html, list.length, pageNo);
      return { page: pageNo, pagecount, list };
    } catch (e) {
      failures.push(`${base2}: ${e instanceof Error && e.message ? e.message : String(e)}`);
    }
  }
  return {
    page: pageNo,
    pagecount: pageNo,
    list: [],
    error_code: "SITE_UNAVAILABLE",
    message: `所有候选域名均未返回可用搜索页：${failures.join("; ")}`.slice(0, 900)
  };
}
async function detail4(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  if (panOfUrl(raw)) {
    const vod = { vod_id: raw, vod_name: raw, vod_play_from: "", vod_play_url: "" };
    return expand3(vod, [raw], ctx);
  }
  const detailId = detailIdFrom(raw);
  if (!detailId) return { list: [] };
  const hosts = originFromHosts(ctx.site.hosts);
  if (hosts.length === 0) return { list: [], message: "站点没有可用域名" };
  const failures = [];
  let firstNoLinks = null;
  const path3 = `/detail/${encodeURIComponent(detailId)}.html`;
  for (const base2 of hosts) {
    try {
      const hit = await fetchVerifiedHtml(ctx, base2, path3);
      if (!hit.ok || typeof hit.html !== "string") {
        failures.push(failureSummary(base2, hit));
        continue;
      }
      const parsed = parseDetailHtml2(hit.html, base2, raw);
      if (parsed.links.length === 0) {
        if (!looksLikeDetailHtml(hit.html)) {
          const title = rawDocumentTitle(hit.html);
          failures.push(`${base2}: 200 非详情页${title ? `「${title.slice(0, 40)}」` : ""}`);
          continue;
        }
        if (!firstNoLinks) firstNoLinks = parsed.vod;
        failures.push(`${base2}: 详情页无网盘链接(cta=${parsed.ctaLinks.length})`);
        continue;
      }
      return expand3(parsed.vod, parsed.links, ctx);
    } catch (e) {
      failures.push(`${base2}: ${e instanceof Error && e.message ? e.message : String(e)}`);
    }
  }
  if (firstNoLinks) {
    return { list: [firstNoLinks], message: "详情页未找到网盘分享链接" };
  }
  return {
    list: [],
    message: `所有候选域名均未返回可用详情页：${failures.join("; ")}`.slice(0, 900)
  };
}
async function play4(ctx, tok, _flag) {
  setActiveCreds(ctx.creds);
  const t = parseToken5(String(tok ?? ""));
  if (!t) return { parse: 0, url: "", message: "播放参数无效" };
  try {
    const hub = getPanHub();
    const r = await hub.resolvePlay(t);
    if (!r.url) return { parse: 0, url: "", message: "播放失败" };
    const out = { parse: 0, url: r.url };
    if (r.headers && Object.keys(r.headers).length > 0) out.header = r.headers;
    if (r.type) out.format = r.type;
    return out;
  } catch (e) {
    return {
      kind: "error",
      parse: 0,
      url: "",
      error_code: "SITE_UNAVAILABLE",
      message: e instanceof Error && e.message ? e.message : "播放失败"
    };
  }
}
var libvioModule = { search: search4, detail: detail4, play: play4 };

// src/engine/sites/pan4k/qiwei.ts
init_log();
var FALLBACK_HOSTS2 = [
  "https://www.qmp4.com",
  "https://www.gmp4.com",
  "https://www.75avi.com",
  "https://www.75mkv.com",
  "https://www.75film.com",
  "https://www.75dyw.com"
];
var REQUEST_TIMEOUT_MS3 = 15e3;
var OCR_TIMEOUT_MS = 25e3;
var PAGE_BUDGET_MS = 45e3;
var CAPTCHA_ROUNDS = 3;
var SESSION_TTL_MS2 = 30 * 60 * 1e3;
var OCR_RANGES = "0-9a-z";
var sessions5 = /* @__PURE__ */ new Map();
var preferredOrigins = /* @__PURE__ */ new Map();
function errorMessage3(e) {
  if (e instanceof Error && e.message) return e.message;
  return String(e ?? "未知错误");
}
function preferredKey(ctx) {
  return String(ctx.site.key || "qiwei");
}
function decodeEntities2(raw) {
  return String(raw ?? "").replace(/&#x([0-9a-f]+);/gi, (_m, hex) => String.fromCharCode(Number.parseInt(hex, 16))).replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec))).replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&");
}
function attrOf4(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const m = re.exec(tag);
  return decodeEntities2(m?.[1] ?? m?.[2] ?? m?.[3] ?? "").trim();
}
function stripNoise3(html) {
  return String(html ?? "").replace(/<!--[\s\S]*?-->/g, " ").replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<noscript\b[\s\S]*?<\/noscript>/gi, " ");
}
function headerIgnoreCase(headers, name) {
  if (!headers) return "";
  const want = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === want) return v;
  }
  return "";
}
function absorbCookieHeader2(jar, header) {
  for (const part of String(header ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i <= 0) continue;
    const name = part.slice(0, i).trim();
    const value2 = part.slice(i + 1).trim();
    if (name) jar.set(name, { value: value2 });
  }
}
function absorbSetCookies3(jar, setCookies) {
  if (!setCookies?.length) return;
  const now = Date.now();
  for (const raw of setCookies) {
    const parts = String(raw ?? "").split(";").map((s) => s.trim()).filter(Boolean);
    const first = parts.shift() ?? "";
    const eq = first.indexOf("=");
    if (eq <= 0) continue;
    const name = first.slice(0, eq).trim();
    const value2 = first.slice(eq + 1).trim();
    if (!name) continue;
    let maxAge = null;
    let expiresAt;
    for (const attr3 of parts) {
      const attrEq = attr3.indexOf("=");
      if (attrEq <= 0) continue;
      const k = attr3.slice(0, attrEq).trim().toLowerCase();
      const v = attr3.slice(attrEq + 1).trim();
      if (k === "max-age") {
        const n = Number(v);
        if (Number.isFinite(n)) maxAge = n;
      } else if (k === "expires") {
        const at5 = Date.parse(v);
        if (Number.isFinite(at5)) expiresAt = at5;
      }
    }
    if (maxAge !== null && maxAge <= 0 || value2 === "" || value2.toLowerCase() === "deleted") {
      jar.delete(name);
      continue;
    }
    const entry = { value: value2 };
    if (maxAge !== null && maxAge > 0) {
      entry.expiresAt = now + maxAge * 1e3;
    } else if (expiresAt !== void 0 && expiresAt > now) {
      entry.expiresAt = expiresAt;
    }
    jar.set(name, entry);
  }
}
function formatCookies(jar) {
  const now = Date.now();
  const parts = [];
  for (const [name, entry] of jar) {
    if (entry.expiresAt !== void 0 && entry.expiresAt <= now) {
      jar.delete(name);
      continue;
    }
    parts.push(`${name}=${entry.value}`);
  }
  return parts.join("; ");
}
function getSession4(ctx, origin) {
  const key = origin.toLowerCase();
  const now = Date.now();
  let session = sessions5.get(key);
  if (!session) {
    const jar = /* @__PURE__ */ new Map();
    absorbCookieHeader2(jar, headerIgnoreCase(ctx.site.headers, "cookie"));
    session = { origin, jar, tail: Promise.resolve(), lastUsedAt: now, verifiedAt: 0 };
    sessions5.set(key, session);
    return session;
  }
  if (now - session.lastUsedAt > SESSION_TTL_MS2) {
    session.jar.clear();
    absorbCookieHeader2(session.jar, headerIgnoreCase(ctx.site.headers, "cookie"));
    session.verifiedAt = 0;
  }
  session.lastUsedAt = now;
  return session;
}
async function withLock(session, task) {
  const previous = session.tail;
  let release;
  session.tail = new Promise((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    return await task();
  } finally {
    release();
  }
}
function requestHeaders2(ctx, jar, extra = {}) {
  const headers = {
    "User-Agent": UA4,
    // 该站带 application/json 的 Accept 会把 HTML 包成 JSON 字符串返回；页面请求保持纯 HTML Accept。
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8"
  };
  for (const [k, v] of Object.entries(ctx.site.headers ?? {})) {
    if (k.toLowerCase() !== "cookie") headers[k] = v;
  }
  for (const [k, v] of Object.entries(extra)) headers[k] = v;
  if (jar) headers.Cookie = jar;
  return headers;
}
async function sendHttp2(req) {
  try {
    return await getHost().http(req);
  } catch (e) {
    return {
      status: 0,
      url: req.url,
      headers: {},
      setCookies: [],
      body: "",
      errorType: "unknown",
      errorMessage: errorMessage3(e)
    };
  }
}
async function sessionRequest(ctx, session, url, opt = {}) {
  const extra = { ...opt.headers ?? {} };
  if (opt.referer) extra.Referer = opt.referer;
  const timeout = Math.max(1e3, Math.min(REQUEST_TIMEOUT_MS3, opt.timeoutMs ?? REQUEST_TIMEOUT_MS3));
  const res = await sendHttp2({
    url,
    method: opt.method ?? "GET",
    headers: requestHeaders2(ctx, formatCookies(session.jar), extra),
    ...opt.body !== void 0 ? { body: opt.body } : {},
    timeoutMs: timeout,
    followRedirect: true,
    responseType: "text",
    charset: "utf-8",
    ...ctx.cancelToken ? { cancelToken: ctx.cancelToken } : {}
  });
  const raw = String(res.body ?? "");
  const trimmed = raw.replace(/^\uFEFF/, "").trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed === "string" && /<[a-z!]/i.test(parsed)) res.body = parsed;
    } catch {
    }
  }
  absorbSetCookies3(session.jar, res.setCookies);
  session.lastUsedAt = Date.now();
  return res;
}
function describeResponse(res) {
  const parts = [`status=${res.status}`];
  if (res.errorType) parts.push(`type=${res.errorType}`);
  if (res.errorMessage) parts.push(res.errorMessage);
  return parts.join(" ");
}
function isCaptchaPage2(html) {
  const s = String(html ?? "");
  if (!s) return false;
  if (/<title[^>]*>\s*系统安全验证\s*<\/title>/i.test(s)) return true;
  if (/name\s*=\s*["']verify["']/i.test(s) && /verify_check|mac_verify/i.test(s)) return true;
  return /系统安全验证/.test(s) && /verify_check|verify\/index\.html/i.test(s);
}
function resolveUrl2(pageUrl, refRaw) {
  const ref = decodeEntities2(String(refRaw ?? "")).trim();
  if (!ref) return pageUrl;
  if (/^https?:\/\//i.test(ref)) return ref;
  const origin = originOf2(pageUrl);
  if (ref.startsWith("//")) return (origin.startsWith("http:") ? "http:" : "https:") + ref;
  if (ref.startsWith("/")) return origin + ref;
  if (ref.startsWith("?")) return pageUrl.replace(/[?#].*$/, "") + ref;
  const pathPart = pageUrl.replace(/^https?:\/\/[^/]+/i, "").replace(/[?#].*$/, "") || "/";
  const dir = pathPart.slice(0, pathPart.lastIndexOf("/") + 1) || "/";
  return origin + dir + ref;
}
function parseCaptchaImagePath(html) {
  for (const m of String(html ?? "").matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0] ?? "";
    const src = attrOf4(tag, "src");
    if (src && (/verify|captcha/i.test(tag) || /verify|captcha/i.test(src))) return src;
  }
  const inline = /(['"])([^'"]*(?:verify\/index\.html|verify\/index|captcha)[^'"]*)\1/i.exec(html)?.[2];
  return inline || "/index.php/verify/index.html";
}
function freshImageUrl(url) {
  const nonce = Math.random().toFixed(10);
  const clean = url.endsWith("?") ? url.slice(0, -1) : url;
  if (/[?&]r=/i.test(clean)) return clean.replace(/([?&]r=)[^&]*/i, `$1${nonce}`);
  return `${clean}${clean.includes("?") ? "&" : "?"}r=${nonce}`;
}
function verifyBaseUrl(html, origin) {
  const m = /(['"])([^'"]*verify_check[^'"]*)\1/i.exec(html);
  let raw = decodeEntities2(m?.[2] ?? "/index.php/ajax/verify_check");
  raw = raw.replace(/[?#].*$/, "");
  if (!/^https?:\/\//i.test(raw)) {
    if (!raw.startsWith("/")) raw = "/" + raw;
    raw = origin + raw;
  }
  return `${raw}?type=search&verify=`;
}
function relayEndpoint(ctx) {
  const relay = ctx.site.ocrRelay ?? ctx.site.relay;
  if (!relay?.url) throw new Error("未配置 OCR 中继（ctx.site.ocrRelay / ctx.site.relay）");
  const raw = relay.url.trim().replace(/\/+$/, "");
  const endpoint = /\/_ocr$/i.test(raw) ? raw : /\/_relay$/i.test(raw) ? raw.replace(/\/_relay$/i, "/_ocr") : `${raw}/_ocr`;
  return { endpoint, ...relay.token ? { token: relay.token } : {} };
}
async function ocrViaRelay2(ctx, imageUrl, cookie) {
  const relay = relayEndpoint(ctx);
  const query = [
    `u=${encodeURIComponent(imageUrl)}`,
    `c=${encodeURIComponent(cookie)}`,
    `ranges=${encodeURIComponent(OCR_RANGES)}`
  ].join("&");
  const res = await sendHttp2({
    url: `${relay.endpoint}?${query}`,
    method: "GET",
    headers: {
      Accept: "application/json",
      ...relay.token ? { "X-Relay-Token": relay.token } : {}
    },
    timeoutMs: OCR_TIMEOUT_MS,
    followRedirect: true,
    responseType: "text",
    charset: "utf-8",
    ...ctx.cancelToken ? { cancelToken: ctx.cancelToken } : {}
  });
  if (res.status < 200 || res.status >= 400) {
    throw new Error(`OCR 中继请求失败 ${describeResponse(res)}`);
  }
  let parsed;
  try {
    parsed = JSON.parse(String(res.body ?? "").replace(/^\uFEFF/, ""));
  } catch {
    throw new Error("OCR 中继返回非 JSON");
  }
  const obj = parsed && typeof parsed === "object" ? parsed : {};
  if (typeof obj.error === "string" && obj.error) throw new Error(`OCR 中继错误：${obj.error}`);
  const textValue = typeof obj.text === "string" ? obj.text.trim() : "";
  const variants = Array.isArray(obj.variants) ? obj.variants.filter((v) => typeof v === "string").map((v) => v.trim()).filter(Boolean) : [];
  const candidates = [];
  const pushCandidate = (raw) => {
    const t = String(raw ?? "").trim();
    if (!t) return;
    for (const value2 of [t, t.replace(/[^A-Za-z0-9]/g, "")]) {
      if (value2 && !candidates.includes(value2)) candidates.push(value2);
    }
  };
  pushCandidate(textValue);
  for (const variant of variants) pushCandidate(variant);
  if (candidates.length === 0) throw new Error("OCR 中继返回空识别结果");
  return { text: textValue, variants, candidates: candidates.slice(0, 24) };
}
async function submitVerifyCode(ctx, session, endpointWithCode, code, pageUrl, origin) {
  const res = await sessionRequest(ctx, session, endpointWithCode + encodeURIComponent(code), {
    method: "POST",
    body: "",
    referer: pageUrl,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      "X-Requested-With": "XMLHttpRequest",
      Accept: "application/json, text/javascript, */*; q=0.01",
      Origin: origin
    }
  });
  const body = String(res.body ?? "").replace(/^\uFEFF/, "").trim();
  let ok = false;
  if (res.status >= 200 && res.status < 400) {
    try {
      const obj = JSON.parse(body);
      ok = obj.code === 1 || obj.code === "1" || obj.success === true;
    } catch {
      ok = false;
    }
  }
  return { ok, status: res.status, response: body.replace(/\s+/g, " ").slice(0, 120) };
}
async function solveCaptchaRound(ctx, session, captchaHtml, pageUrl, origin) {
  const imagePath = parseCaptchaImagePath(captchaHtml);
  const imageUrl = freshImageUrl(resolveUrl2(pageUrl, imagePath));
  let ocr;
  try {
    ocr = await ocrViaRelay2(ctx, imageUrl, formatCookies(session.jar));
  } catch (e) {
    return { ok: false, detail: `OCR失败：${errorMessage3(e)}` };
  }
  const verifyEndpoint = verifyBaseUrl(captchaHtml, origin);
  let last = "";
  for (const code of ocr.candidates) {
    try {
      const out = await submitVerifyCode(ctx, session, verifyEndpoint, code, pageUrl, origin);
      if (out.ok) return { ok: true, detail: `verify_check code=1 (${code})` };
      last = `verify_check(${code}) status=${out.status} body=${out.response || "-"}`;
    } catch (e) {
      last = `verify_check(${code}) 异常 ${errorMessage3(e)}`;
    }
  }
  return {
    ok: false,
    detail: `OCR=${ocr.text || "?"} candidates=${ocr.candidates.join("/")}；${last || "无候选"}`
  };
}
async function fetchWithCaptcha(ctx, session, targetUrl, referer, deadline) {
  const getPage2 = async () => {
    const remain = deadline - Date.now();
    if (remain < 800) throw new Error("站点请求超时");
    return await sessionRequest(ctx, session, targetUrl, {
      referer,
      timeoutMs: Math.min(REQUEST_TIMEOUT_MS3, remain)
    });
  };
  let rounds = 0;
  let lastDetail = "";
  let res;
  try {
    res = await getPage2();
  } catch (e) {
    return { res: null, failed: errorMessage3(e), rounds, lastDetail };
  }
  for (; ; ) {
    if (res.status < 200 || res.status >= 400) {
      return { res, failed: describeResponse(res), rounds, lastDetail };
    }
    const html = String(res.body ?? "");
    if (!isCaptchaPage2(html)) return { res, rounds, lastDetail };
    if (rounds >= CAPTCHA_ROUNDS) {
      return {
        res,
        failed: `系统安全验证未通过（已尝试 ${CAPTCHA_ROUNDS} 轮${lastDetail ? `；${lastDetail}` : ""}）`,
        rounds,
        lastDetail
      };
    }
    rounds += 1;
    const pageUrl = res.url || targetUrl;
    const solved = await solveCaptchaRound(ctx, session, html, pageUrl, session.origin);
    if (!solved.ok) {
      lastDetail = solved.detail;
      continue;
    }
    lastDetail = solved.detail;
    try {
      res = await getPage2();
    } catch (e) {
      return { res: null, failed: errorMessage3(e), rounds, lastDetail };
    }
    if (isCaptchaPage2(String(res.body ?? ""))) {
      lastDetail = `${solved.detail} 后页面仍为验证码`;
    } else {
      session.verifiedAt = Date.now();
    }
  }
}
function parseSearchResults(html, baseUrl) {
  const clean = stripNoise3(html);
  const listMarker = /<div\b[^>]*class=["'][^"']*\bsr_lists\b[^"']*["'][^>]*>/i.exec(clean);
  let scope = clean;
  if (listMarker?.index !== void 0) {
    const rest = clean.slice(listMarker.index);
    const endMatch = /<div\b[^>]*class=["'][^"']*\b(?:pages|footer)\b/i.exec(rest.slice(listMarker[0].length));
    scope = endMatch?.index !== void 0 ? rest.slice(0, listMarker[0].length + endMatch.index) : rest;
  }
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const addItem = (id, title, pic, remarks) => {
    if (!id || !title || seen.has(id)) return;
    seen.add(id);
    const item = { vod_id: id, vod_name: title };
    if (pic) item.vod_pic = resolveUrl2(baseUrl, pic);
    if (remarks) item.vod_remarks = remarks;
    out.push(item);
  };
  for (const blockMatch of scope.matchAll(/<dl\b[^>]*>([\s\S]*?)<\/dl>/gi)) {
    const block = blockMatch[1] ?? "";
    const idMatch = /\/mv\/(\d+)\.html/i.exec(block);
    if (!idMatch?.[1]) continue;
    let title = "";
    const strong = /<strong[^>]*>([\s\S]*?)<\/strong>/i.exec(block);
    if (strong?.[1]) title = textOf3(strong[1]);
    if (!title) {
      for (const a of block.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
        const attrs = a[1] ?? "";
        const href = attrOf4(attrs, "href");
        if (!/\/mv\/\d+\.html/i.test(href)) continue;
        const text2 = textOf3(a[2] ?? "");
        if (text2) {
          title = text2;
          break;
        }
        const titleAttr = attrOf4(attrs, "title");
        if (titleAttr) {
          title = titleAttr;
          break;
        }
      }
    }
    let pic = "";
    const img = /<img\b[^>]*>/i.exec(block)?.[0] ?? "";
    if (img) pic = attrOf4(img, "data-original") || attrOf4(img, "data-src") || attrOf4(img, "src");
    const remarkHtml = /<span\b[^>]*class=["'][^"']*\bss1\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i.exec(block)?.[1] ?? "";
    const remarks = textOf3(remarkHtml);
    addItem(idMatch[1], title, pic, remarks);
  }
  if (out.length === 0) {
    for (const m of scope.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      const attrs = m[1] ?? "";
      const href = attrOf4(attrs, "href");
      const idm = /\/mv\/(\d+)\.html/i.exec(href);
      if (!idm?.[1]) continue;
      const text2 = textOf3(m[2] ?? "");
      const titleAttr = attrOf4(attrs, "title");
      addItem(idm[1], text2 || titleAttr, "", "");
    }
  }
  return out;
}
function inferPageCount4(html, itemCount, pg) {
  let max = pg;
  const totalMatch = /为您找到\s*(\d+)\s*条/.exec(html);
  if (totalMatch?.[1] && itemCount > 0) {
    const total = Number(totalMatch[1]);
    if (Number.isFinite(total) && total > 0) max = Math.max(max, Math.ceil(total / itemCount));
  }
  for (const m of html.matchAll(/\/vs\/[^"'<>]*?-(\d+)---\.html/gi)) {
    const n = Number(m[1] ?? 0);
    if (n > max && n < 1e4) max = n;
  }
  for (const m of html.matchAll(/[?&]page=(\d+)/gi)) {
    const n = Number(m[1] ?? 0);
    if (n > max && n < 1e4) max = n;
  }
  if (itemCount >= 10) max = Math.max(max, pg + 1);
  return Math.max(1, Math.min(max, 1e4));
}
function looksLikeSearchPage(html) {
  return /\bsr_lists\b/i.test(html) || /为您找到\s*\d+\s*条/.test(html);
}
function labelValue(html, label) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`<span>\\s*${escaped}：\\s*</span>([\\s\\S]*?)</div>`, "i");
  const m = re.exec(html);
  return m?.[1] ? textOf3(m[1]).trim() : "";
}
function parseDetailMeta(html, pageUrl) {
  const clean = stripNoise3(html);
  const urlSection = /<div\b[^>]*\bid=["']url["']/i.exec(clean);
  const main = urlSection?.index !== void 0 ? clean.slice(0, urlSection.index) : clean;
  const h1Raw = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(main)?.[1] ?? "";
  const yearSpan = /<span[^>]*class=["'][^"']*\byear\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i.exec(h1Raw)?.[1] ?? "";
  const titleRaw = h1Raw.replace(
    /<span[^>]*class=["'][^"']*\byear\b[^"']*["'][^>]*>[\s\S]*?<\/span>/gi,
    " "
  );
  let title = textOf3(titleRaw).replace(/\s*[（(]\d{4}[)）]\s*$/, "").trim();
  if (!title) {
    const docTitle = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(clean)?.[1] ?? "";
    title = textOf3(docTitle).replace(/\s*-\s*七五网.*$/i, "").replace(/\s*在线观看.*$/i, "").trim();
  }
  let pic = "";
  const imgBlock = /<div\b[^>]*class=["'][^"']*\bimg\b[^"']*["'][^>]*>[\s\S]{0,800}?<img\b([^>]*)>/i.exec(main)?.[1] ?? "";
  if (imgBlock) pic = attrOf4(imgBlock, "src") || attrOf4(imgBlock, "data-src") || attrOf4(imgBlock, "data-original");
  if (!pic) {
    const og = /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i.exec(html) ?? /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i.exec(html);
    pic = og?.[1] ?? "";
  }
  if (!pic) {
    const img = /<img\b[^>]+(?:src|data-src|data-original)=["']([^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i.exec(
      main
    );
    pic = img?.[1] ?? "";
  }
  if (pic) pic = resolveUrl2(pageUrl, pic);
  const area = labelValue(main, "地区");
  const actor = labelValue(main, "主演");
  const director = labelValue(main, "导演");
  const release = labelValue(main, "上映");
  let year = /(\d{4})/.exec(textOf3(yearSpan))?.[1] ?? "";
  if (!year) year = /(\d{4})/.exec(release)?.[1] ?? "";
  if (!year) year = /\((19\d{2}|20\d{2})\)/.exec(h1Raw)?.[1] ?? "";
  const synopsisRaw = /<p[^>]*class=["'][^"']*\bsqjj_a\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i.exec(clean)?.[1] ?? /<p[^>]*class=["'][^"']*\bzkjj_a\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i.exec(clean)?.[1] ?? "";
  let content = textOf3(
    synopsisRaw.replace(
      /<span[^>]*class=["'][^"']*\b(?:zk_jj|sq_jj)\b[^"']*["'][^>]*>[\s\S]*?<\/span>/gi,
      " "
    )
  ).replace(/\[(?:展开全部|收起部分)\]/g, "").trim();
  if (!content) {
    const desc = /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i.exec(html)?.[1] ?? /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i.exec(html)?.[1] ?? "";
    content = decodeEntities2(desc).trim();
  }
  const remarkHtml = /<div\b[^>]*class=["'][^"']*\botherbox\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i.exec(main)?.[1] ?? "";
  const remark = /<em[^>]*>([\s\S]*?)<\/em>/i.exec(remarkHtml)?.[1] ?? "";
  const remarks = textOf3(remark);
  return { title, pic, year, area, actor, director, content, remarks };
}
function cleanQiweiShareLinks(html) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const raw of extractShareLinks(html)) {
    let link = String(raw ?? "").trim();
    const dn = link.search(/[?&]dn=/i);
    if (dn >= 0) link = link.slice(0, dn);
    link = link.replace(/[?&]$/, "");
    if (!link || seen.has(link)) continue;
    seen.add(link);
    out.push(link);
  }
  return out;
}
function extractDetailId(raw) {
  const mv = /\/mv\/(\d+)(?:\.html)?/i.exec(raw);
  if (mv?.[1]) return mv[1];
  const plain = /^(\d+)(?:\.html)?$/i.exec(raw.trim());
  if (plain?.[1]) return plain[1];
  const tail = /(\d+)(?:\.html)?(?:[?#].*)?$/i.exec(raw.trim());
  if (tail?.[1]) return tail[1];
  return raw.replace(/\D/g, "");
}
function normalizeOrigin(raw) {
  const s = String(raw ?? "").trim();
  if (!s) return "";
  const origin = originOf2(s);
  return (origin || s.replace(/\/+$/, "")).replace(/\/+$/, "");
}
function candidateOrigins(ctx) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const add = (raw) => {
    const origin = normalizeOrigin(raw);
    if (!origin) return;
    const key = origin.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(origin);
  };
  const preferred2 = preferredOrigins.get(preferredKey(ctx));
  if (preferred2) add(preferred2);
  for (const host2 of FALLBACK_HOSTS2) add(host2);
  for (const host2 of ctx.site.hosts ?? []) add(host2);
  return out;
}
async function expand4(vod, links, ctx) {
  setActiveCreds(ctx.creds);
  try {
    const hub = getPanHub();
    const r = await hub.resolveShareToVod(vod, links);
    if (r.ok) return { list: [vod] };
    return { list: [], ...panAuthMessage(r.message || "网盘解析失败") };
  } catch (e) {
    return { list: [], ...panAuthMessage(e instanceof Error && e.message ? e.message : "网盘解析失败") };
  }
}
async function search5(ctx, wd, pg) {
  const keyword = String(wd ?? "").trim();
  const pageNo = Math.max(1, Number(pg) || 1);
  if (!keyword) return { page: pageNo, pagecount: pageNo, list: [] };
  const searchPath = pageNo <= 1 ? `/vs/-------------.html?wd=${encodeURIComponent(keyword)}` : `/vs/${encodeURIComponent(keyword)}----------${pageNo}---.html`;
  const origins = candidateOrigins(ctx);
  const deadline = Date.now() + PAGE_BUDGET_MS;
  let lastError = "";
  for (const origin of origins) {
    if (Date.now() >= deadline - 1e3) {
      lastError ||= "搜索超时";
      break;
    }
    const session = getSession4(ctx, origin);
    try {
      const outcome = await withLock(
        session,
        () => fetchWithCaptcha(ctx, session, origin + searchPath, `${origin}/`, deadline)
      );
      if (!outcome.res || outcome.failed) {
        const why = outcome.failed || "无响应";
        lastError = `${origin}: ${why}${outcome.lastDetail && !why.includes(outcome.lastDetail) ? `；${outcome.lastDetail}` : ""}`;
        if (/OCR 中继未配置|status=401|status=403/.test(`${why} ${outcome.lastDetail}`)) break;
        continue;
      }
      const html = String(outcome.res.body ?? "");
      if (!looksLikeSearchPage(html)) {
        lastError = `${origin}: 响应不是搜索结果页`;
        continue;
      }
      preferredOrigins.set(preferredKey(ctx), origin);
      const list = parseSearchResults(html, origin);
      return {
        page: pageNo,
        pagecount: inferPageCount4(html, list.length, pageNo),
        list
      };
    } catch (e) {
      lastError = `${origin}: ${errorMessage3(e)}`;
    }
  }
  return {
    page: pageNo,
    pagecount: pageNo,
    list: [],
    error_code: "SITE_UNAVAILABLE",
    message: lastError ? `七味搜索失败：${lastError}` : "七味站点没有可用域名"
  };
}
async function detail5(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  if (panOfUrl(raw)) {
    const vod2 = {
      vod_id: raw,
      vod_name: "七味 4K",
      vod_play_from: "",
      vod_play_url: ""
    };
    return expand4(vod2, [raw], ctx);
  }
  const detailId = extractDetailId(raw);
  if (!detailId) return { list: [] };
  const origins = candidateOrigins(ctx);
  const deadline = Date.now() + PAGE_BUDGET_MS;
  let lastError = "";
  let hit = null;
  for (const origin of origins) {
    if (Date.now() >= deadline - 1e3) {
      lastError ||= "详情页请求超时";
      break;
    }
    const session = getSession4(ctx, origin);
    try {
      const target = `${origin}/mv/${detailId}.html`;
      const outcome = await withLock(
        session,
        () => fetchWithCaptcha(ctx, session, target, `${origin}/`, deadline)
      );
      if (!outcome.res || outcome.failed) {
        const why = outcome.failed || "无响应";
        lastError = `${origin}: ${why}${outcome.lastDetail && !why.includes(outcome.lastDetail) ? `；${outcome.lastDetail}` : ""}`;
        if (/OCR 中继未配置|status=401|status=403/.test(`${why} ${outcome.lastDetail}`)) break;
        continue;
      }
      const html = String(outcome.res.body ?? "");
      if (isCaptchaPage2(html) || !/<h1\b/i.test(html)) {
        lastError = `${origin}: 详情页结构异常`;
        continue;
      }
      hit = { origin, html };
      preferredOrigins.set(preferredKey(ctx), origin);
      break;
    } catch (e) {
      lastError = `${origin}: ${errorMessage3(e)}`;
    }
  }
  if (!hit) {
    return {
      list: [],
      error_code: "SITE_UNAVAILABLE",
      message: lastError ? `七味详情获取失败：${lastError}` : "七味详情页获取失败"
    };
  }
  const pageUrl = `${hit.origin}/mv/${detailId}.html`;
  const meta = parseDetailMeta(hit.html, pageUrl);
  const vod = {
    vod_id: raw,
    vod_name: meta.title || "七味 4K",
    vod_play_from: "",
    vod_play_url: ""
  };
  if (meta.pic) vod.vod_pic = meta.pic;
  if (meta.remarks) vod.vod_remarks = meta.remarks;
  if (meta.year) vod.vod_year = meta.year;
  if (meta.area) vod.vod_area = meta.area;
  if (meta.actor) vod.vod_actor = meta.actor;
  if (meta.director) vod.vod_director = meta.director;
  if (meta.content) vod.vod_content = meta.content;
  const links = cleanQiweiShareLinks(hit.html);
  if (links.length === 0) return { list: [vod], message: "详情页未找到网盘分享链接" };
  return expand4(vod, links, ctx);
}
async function play5(ctx, tok, _flag) {
  setActiveCreds(ctx.creds);
  const t = parseToken(String(tok ?? ""));
  if (!t) return { parse: 0, url: "", message: "播放参数无效" };
  try {
    const hub = getPanHub();
    const r = await hub.resolvePlay(t);
    if (!r.url) return { parse: 0, url: "", message: "播放失败" };
    const out = { parse: 0, url: r.url };
    if (r.headers && Object.keys(r.headers).length > 0) out.header = r.headers;
    if (r.type) out.format = r.type;
    return out;
  } catch (e) {
    return {
      kind: "error",
      parse: 0,
      url: "",
      error_code: "SITE_UNAVAILABLE",
      message: e instanceof Error && e.message ? e.message : "播放失败"
    };
  }
}
var qiweiModule = { search: search5, detail: detail5, play: play5 };

// src/engine/sites/pan4k/sites.ts
var pan4kSites = {
  wogg: createPanCmsSite({
    key: "wogg",
    name: "玩偶 4K",
    useSuggest: false,
    searchPath: "/vodsearch/-------------.html?wd={kw}",
    detailPath: "/voddetail/{id}.html"
  }),
  huajuan: createPanCmsSite({ key: "huajuan", name: "花卷 4K" }),
  muou: createPanCmsSite({ key: "muou", name: "木偶 4K" }),
  guanying: guanyingModule,
  duoduo: createPanCmsSite({
    key: "duoduo",
    name: "多多 4K",
    useSuggest: false,
    searchPath: "/index.php/vod/search.html?wd={kw}",
    detailPath: "/index.php/vod/detail/id/{id}.html"
  }),
  huban: createPanCmsSite({ key: "huban", name: "虎斑 4K" }),
  leijing: createPanCmsSite({ key: "leijing", name: "leijing" }),
  "123pan": createPanCmsSite({ key: "123pan", name: "123 分享" }),
  shayang: createPanCmsSite({ key: "shayang", name: "shayang" }),
  jutou: jutouModule,
  qiwei: qiweiModule,
  libvio: libvioModule,
  panku: pankuModule,
  kuaiying: createPanCmsSite({ key: "kuaiying", name: "快影 4K" }),
  labi: createPanCmsSite({ key: "labi", name: "蜡笔 4K" }),
  shandian: createPanCmsSite({ key: "shandian", name: "shandian" })
};

// src/engine/sites/cms/maccms.ts
init_errors();
init_net();

// src/core/pic.ts
var THUMB_PATTERNS = [
  /[-_]\d{2,4}x\d{2,4}(?=\.[a-z]{2,5}$)/i,
  // xxx_300x400.jpg
  /@\d{2,4}w(?:[_-][0-9a-z]+)*(?=\.[a-z]{2,5}$)/i,
  // xxx@300w_1c.jpg
  /!\d{2,4}x\d{2,4}(?=\.[a-z]{2,5}$)/i,
  // xxx!300x400.jpg
  /[-_]thumb(?=\.[a-z]{2,5}$)/i
  // xxx_thumb.jpg
];
var THUMB_QUERY = /^(?:w|h|width|height|size|resize|quality|q|scale|thumb|thumbnail|imageview2.*|imageMogr2.*|x-oss-.*)$/i;
function normalizePic(url) {
  if (!url) return void 0;
  let u = String(url).trim();
  const gimg = /^https?:\/\/gimg\d*\.baidu\.com\/gimg[/?](.*)$/i.exec(u);
  if (gimg) {
    const src = /(?:^|&)src=([^&]+)/.exec(gimg[1] ?? "");
    if (src) {
      try {
        u = decodeURIComponent(src[1]);
      } catch {
        u = src[1];
      }
      if (!/^https?:\/\//i.test(u)) u = `https://${u.replace(/^\/+/, "")}`;
    }
  }
  if (!u) return void 0;
  if (u.startsWith("//")) u = `https:${u}`;
  if (/^http:\/\//i.test(u)) u = u.replace(/^http:\/\//i, "https://");
  if (!/^https?:\/\//i.test(u)) return void 0;
  return u;
}
function upgradePic(url) {
  const base2 = normalizePic(url);
  if (!base2) return void 0;
  let [path3, query] = base2.split("?");
  let outPath = path3 ?? base2;
  for (const re of THUMB_PATTERNS) {
    if (re.test(outPath)) {
      outPath = outPath.replace(re, "");
      break;
    }
  }
  let outQuery = "";
  if (query) {
    const kept = query.split("&").filter((kv) => {
      const k = kv.split("=")[0] ?? "";
      return !THUMB_QUERY.test(k) && !/^image(Mogr2|View2)$/i.test(k);
    });
    outQuery = kept.join("&");
  }
  return outQuery ? `${outPath}?${outQuery}` : outPath;
}

// src/engine/sites/cms/maccms.ts
init_fetch();

// src/engine/sites/cms/legacyRss.ts
function looksLikeLegacyRss(text2) {
  const head = text2.replace(/^\uFEFF/, "").trimStart().slice(0, 1200);
  return /^(?:<\?xml\b[^>]*>\s*)?<rss\b/i.test(head) && /<list\b/i.test(head);
}
function decodeXml(text2) {
  return text2.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#x([0-9a-f]+);/gi, (_m, hex) => {
    const n = parseInt(hex, 16);
    return Number.isFinite(n) && n >= 0 && n <= 1114111 ? String.fromCodePoint(n) : "";
  }).replace(/&#(\d+);/g, (_m, dec) => {
    const n = parseInt(dec, 10);
    return Number.isFinite(n) && n >= 0 && n <= 1114111 ? String.fromCodePoint(n) : "";
  }).replace(/&amp;/g, "&");
}
function unwrapXml(text2) {
  let out = text2.trim();
  if (out.includes("<![CDATA[")) {
    out = out.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<!\[CDATA\[/g, "").replace(/\]\]>/g, "");
  }
  return decodeXml(out).trim();
}
function attrsOf(text2) {
  const out = {};
  for (const m of text2.matchAll(/([A-Za-z_][\w:.-]*)\s*=\s*(["'])([\s\S]*?)\2/g)) {
    const key = (m[1] ?? "").toLowerCase();
    out[key] = decodeXml(m[3] ?? "").trim();
  }
  return out;
}
function tagText(block, tag) {
  const m = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i").exec(block);
  return m ? unwrapXml(m[1] ?? "") : "";
}
function toNumber(v) {
  if (v === void 0 || v.trim() === "") return void 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : void 0;
}
function normalizeEpisodeLine(raw) {
  const line = raw.replace(/<[^>]*>/g, "").trim();
  if (!line) return "";
  const parts = line.split("$").map((x) => x.trim());
  const urlIndex = parts.findIndex((x) => /^https?:\/\//i.test(x));
  if (urlIndex < 0) return line;
  const url = parts[urlIndex] ?? "";
  const name = parts.slice(0, urlIndex).join("$").trim();
  return `${name || url}$${url}`;
}
function parsePlayLists(block) {
  const dl = /<dl\b[^>]*>([\s\S]*?)<\/dl>/i.exec(block)?.[1] ?? "";
  const froms = [];
  const groups = [];
  for (const m of dl.matchAll(/<dd\b([^>]*)>([\s\S]*?)<\/dd>/gi)) {
    const attrs = attrsOf(m[1] ?? "");
    const content = unwrapXml(m[2] ?? "");
    const episodes = content.split("#").map(normalizeEpisodeLine).filter(Boolean);
    if (episodes.length === 0) continue;
    froms.push(attrs["flag"] || `线路${froms.length + 1}`);
    groups.push(episodes.join("#"));
  }
  return { from: froms.join("$$$"), url: groups.join("$$$") };
}
function parseLegacyRss(text2) {
  const xml = text2.replace(/^\uFEFF/, "").trim();
  const listOpen = /<list\b([^>]*)>/i.exec(xml);
  if (!listOpen || !/<rss\b/i.test(xml)) return null;
  const listAttrs = attrsOf(listOpen[1] ?? "");
  const list = [];
  for (const m of xml.matchAll(/<video\b[^>]*>([\s\S]*?)<\/video>/gi)) {
    const block = m[1] ?? "";
    const plays = parsePlayLists(block);
    list.push({
      vod_id: tagText(block, "id"),
      vod_name: tagText(block, "name"),
      vod_pic: tagText(block, "pic"),
      vod_remarks: tagText(block, "note"),
      vod_year: tagText(block, "year"),
      vod_area: tagText(block, "area"),
      vod_actor: tagText(block, "actor"),
      vod_director: tagText(block, "director"),
      vod_content: tagText(block, "des"),
      vod_play_from: plays.from,
      vod_play_url: plays.url
    });
  }
  return {
    list,
    ...toNumber(listAttrs["page"]) !== void 0 ? { page: toNumber(listAttrs["page"]) } : {},
    ...toNumber(listAttrs["pagecount"]) !== void 0 ? { pagecount: toNumber(listAttrs["pagecount"]) } : {},
    ...toNumber(listAttrs["pagesize"]) !== void 0 ? { limit: toNumber(listAttrs["pagesize"]) } : {},
    ...toNumber(listAttrs["recordcount"]) !== void 0 ? { total: toNumber(listAttrs["recordcount"]) } : {}
  };
}

// src/engine/sites/cms/maccms.ts
var SEARCH_ACTIONS = ["detail", "videolist", "list"];
var DETAIL_ACTIONS = ["detail", "videolist", "list"];
var MEDIA_EXTENSIONS2 = /* @__PURE__ */ new Set([
  "m3u8",
  "m3u",
  "mp4",
  "m4v",
  "flv",
  "mkv",
  "ts",
  "mov",
  "webm",
  "avi",
  "wmv"
]);
function isRecord4(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
function textOf4(v) {
  if (typeof v === "string") return v.trim();
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return "";
}
function firstText2(...values) {
  for (const v of values) {
    const s = textOf4(v);
    if (s) return s;
  }
  return "";
}
function numberOf3(...values) {
  for (const v of values) {
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string" && v.trim() !== "") {
      const n = Number(v);
      if (Number.isFinite(n)) return n;
    }
  }
  return void 0;
}
function positiveInt(v, fallback) {
  const n = numberOf3(v);
  return n !== void 0 && n >= 1 ? Math.floor(n) : fallback;
}
function nonNegativeInt(...values) {
  const n = numberOf3(...values);
  return n !== void 0 && n >= 0 ? Math.floor(n) : void 0;
}
function rawId(v) {
  return firstText2(v.vod_id, v.id);
}
function requestHeaders3(ctx) {
  const existing = ctx.site.headers ?? {};
  const has = (name) => Object.keys(existing).some((k) => k.toLowerCase() === name.toLowerCase());
  const headers = {};
  if (!has("accept")) headers["Accept"] = "application/json, application/xml, text/xml, text/plain, */*";
  if (!has("accept-language")) headers["Accept-Language"] = "zh-CN,zh;q=0.9,en;q=0.5";
  if (!has("user-agent")) headers["User-Agent"] = DEFAULT_UA;
  return headers;
}
function apiBase(ctx) {
  const raw = String(ctx.site.hosts?.[0] ?? "").trim().replace(/\/+$/, "");
  if (!raw) throw siteUnavailable(`${ctx.site.key} 未配置采集 API`);
  if (!/^https?:\/\//i.test(raw)) throw siteUnavailable(`${ctx.site.key} 采集 API 不是 HTTP(S) 地址`);
  return raw;
}
function withQuery(base2, params) {
  const parts = [];
  for (const [key, value2] of params) {
    if (value2 === void 0 || value2 === null || value2 === "") continue;
    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value2))}`);
  }
  if (parts.length === 0) return base2;
  const sep = base2.includes("?") ? /[?&]$/.test(base2) ? "" : "&" : "?";
  return `${base2}${sep}${parts.join("&")}`;
}
function decodeQueryPart(s) {
  try {
    return decodeURIComponent(s.replace(/\+/g, " "));
  } catch {
    return s;
  }
}
function apiUrl(ctx, params) {
  const base2 = apiBase(ctx);
  const q = base2.indexOf("?");
  if (q >= 0) {
    const prefix = base2.slice(0, q + 1);
    const queryParts = base2.slice(q + 1).split("&");
    let wrapped = false;
    for (let i = 0; i < queryParts.length; i += 1) {
      const part = queryParts[i] ?? "";
      const eq = part.indexOf("=");
      if (eq <= 0) continue;
      if (decodeQueryPart(part.slice(0, eq)).toLowerCase() !== "url") continue;
      const target = decodeQueryPart(part.slice(eq + 1)).trim().replace(/\/+$/, "");
      if (!/^https?:\/\//i.test(target)) continue;
      queryParts[i] = `${part.slice(0, eq)}=${encodeURIComponent(withQuery(target, params))}`;
      wrapped = true;
      break;
    }
    if (wrapped) return prefix + queryParts.join("&");
  }
  return withQuery(base2, params);
}
async function fetchBody(ctx, url) {
  const timeoutMs = ctx.site.limits?.timeoutMs ?? 1e4;
  const page = await fetchPage(ctx.site, url, {}, {
    cancelToken: ctx.cancelToken,
    charset: "utf-8",
    race: false,
    maxHosts: 1,
    timeoutMs,
    perHostMs: timeoutMs,
    headers: requestHeaders3(ctx)
  });
  if (!page.html || !page.html.trim()) throw siteUnavailable(`${ctx.site.key} 返回空响应`);
  return page.html;
}
function snippet4(text2, max = 90) {
  return text2.replace(/\s+/g, " ").trim().slice(0, max);
}
function parseJsonText(s) {
  try {
    return { ok: true, value: JSON.parse(s) };
  } catch {
    return { ok: false };
  }
}
function normalizeJson(raw, siteKey) {
  if (Array.isArray(raw)) {
    return { list: raw.filter(isRecord4), explicitEmpty: false };
  }
  if (!isRecord4(raw)) throw siteUnavailable(`${siteKey} 返回 JSON 结构无效`);
  const data = isRecord4(raw.data) ? raw.data : void 0;
  let listValue = raw.list;
  if (!Array.isArray(listValue)) {
    if (Array.isArray(raw.data)) listValue = raw.data;
    else if (data && Array.isArray(data.list)) listValue = data.list;
  }
  if (!Array.isArray(listValue)) {
    const msg2 = firstText2(raw.msg, raw.message, data?.msg, data?.message);
    throw siteUnavailable(`${siteKey} 返回 JSON 缺少 list${msg2 ? `：${msg2}` : ""}`);
  }
  const list = listValue.filter(isRecord4);
  const code = firstText2(raw.code, data?.code);
  const msg = firstText2(raw.msg, raw.message, data?.msg, data?.message);
  if (list.length === 0 && code && code !== "1" && code !== "200") {
    throw siteUnavailable(`${siteKey} 接口返回错误 code=${code}${msg ? `：${msg}` : ""}`);
  }
  const page = numberOf3(data?.page, raw.page);
  const pagecount = numberOf3(data?.pagecount, raw.pagecount);
  const limit = numberOf3(data?.limit, data?.pagesize, raw.limit, raw.pagesize);
  const total = numberOf3(data?.total, data?.recordcount, raw.total, raw.recordcount);
  const explicitEmpty = list.length === 0 && (pagecount === 0 || total === 0);
  return {
    list,
    ...page !== void 0 ? { page } : {},
    ...pagecount !== void 0 ? { pagecount } : {},
    ...limit !== void 0 ? { limit } : {},
    ...total !== void 0 ? { total } : {},
    explicitEmpty
  };
}
function decodePayload(input, siteKey) {
  const body = input.replace(/^\uFEFF/, "").trim();
  if (!body) throw siteUnavailable(`${siteKey} 返回空响应`);
  if (looksLikeLegacyRss(body)) {
    const rss = parseLegacyRss(body);
    if (!rss) throw siteUnavailable(`${siteKey} 返回的 RSS 结构无效`);
    return {
      ...rss,
      explicitEmpty: rss.list.length === 0 && (rss.pagecount === 0 || rss.total === 0)
    };
  }
  let parsed = parseJsonText(body);
  if (!parsed.ok) {
    const jsonp = /^[\w$.]+\s*\(([\s\S]*)\)\s*;?$/.exec(body);
    if (jsonp) parsed = parseJsonText(jsonp[1] ?? "");
  }
  if (!parsed.ok) throw siteUnavailable(`${siteKey} 返回非 JSON（${snippet4(body) || "空内容"}）`);
  return normalizeJson(parsed.value, siteKey);
}
function looksLikeDocumentError(body) {
  const head = body.slice(0, 1600);
  const isDoc = /<!doctype\s+html|<html\b|^\s*<\?xml\b/i.test(head);
  if (!isDoc) return false;
  return !/videolist|ac=|参数错误|接口错误/i.test(body.slice(0, 4e3));
}
function isActionSpecificHttpError(e) {
  return /status=(?:400|404|405|406|415|422)\b/i.test(messageOf(e));
}
function picFields(v) {
  const primaryRaw = firstText2(v.vod_pic, v.pic, v.vod_pic_thumb);
  const pic = normalizePic(primaryRaw);
  const hd = normalizePic(firstText2(v.vod_pic_hd) || upgradePic(primaryRaw) || "");
  const slideRaw = firstText2(v.vod_pic_slide, v.vod_pic_thumb);
  const landscape = normalizePic(upgradePic(slideRaw) || slideRaw);
  return {
    ...pic ? { vod_pic: pic } : {},
    ...hd && hd !== pic ? { vod_pic_hd: hd } : {},
    ...landscape ? { vod_pic_landscape: landscape } : {}
  };
}
function buildVod(v, fallbackId = "", allowIdAsName = false) {
  const id = rawId(v) || fallbackId.trim();
  const name = firstText2(v.vod_name, v.name) || (allowIdAsName ? id : "");
  if (!id || !name) return null;
  const remarks = firstText2(v.vod_remarks, v.remarks, v.note);
  return {
    vod_id: id,
    vod_name: name,
    ...picFields(v),
    ...remarks ? { vod_remarks: remarks } : {}
  };
}
function buildDetail(v, requestedId) {
  const item = buildVod(v, requestedId, true);
  if (!item) return null;
  return {
    ...item,
    vod_year: firstText2(v.vod_year, v.year),
    vod_area: firstText2(v.vod_area, v.area),
    vod_actor: firstText2(v.vod_actor, v.actor),
    vod_director: firstText2(v.vod_director, v.director),
    vod_content: firstText2(v.vod_content, v.des, v.content),
    vod_play_from: firstText2(v.vod_play_from),
    vod_play_url: firstText2(v.vod_play_url)
  };
}
function normalizeKeywordText(s) {
  return s.toLowerCase().replace(/[\s\-_.·:：,，、/\\()（）\[\]【】《》“”"'!?！？]/g, "");
}
function isRelevantTitle(name, keyword) {
  const q = normalizeKeywordText(keyword);
  const n = normalizeKeywordText(name);
  if (!q) return true;
  if (!n) return false;
  if (q.length <= 2) return true;
  if (n.includes(q)) return true;
  return n.includes(q.slice(0, 2)) && n.length <= q.length + 14;
}
function resultFromEnvelope(env, requestedPage, list) {
  const page = positiveInt(env.page, requestedPage);
  const limit = positiveInt(env.limit, 0);
  const total = nonNegativeInt(env.total);
  let pagecount = nonNegativeInt(env.pagecount);
  if (pagecount === void 0 || pagecount === 0 && list.length > 0) {
    pagecount = total !== void 0 && limit > 0 ? Math.ceil(total / limit) : Math.max(1, page);
  }
  return { page, pagecount, list };
}
function normalizePage(pg) {
  return Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
}
async function search6(ctx, wd, pg) {
  const keyword = String(wd ?? "").trim();
  if (!keyword) throw siteUnavailable(`${ctx.site.key} 搜索缺少关键词`);
  const pageNo = normalizePage(pg);
  let lastReason = "";
  let emptyResult = null;
  for (const ac of SEARCH_ACTIONS) {
    const url = apiUrl(ctx, [
      ["ac", ac],
      ["wd", keyword],
      ["pg", pageNo]
    ]);
    let body;
    try {
      body = await fetchBody(ctx, url);
    } catch (e) {
      if (isActionSpecificHttpError(e)) {
        lastReason = messageOf(e);
        continue;
      }
      throw e;
    }
    let env;
    try {
      env = decodePayload(body, ctx.site.key);
    } catch (e) {
      lastReason = messageOf(e);
      if (looksLikeDocumentError(body)) throw e;
      continue;
    }
    if (env.list.length === 0) {
      if (env.explicitEmpty || pageNo > 1) return resultFromEnvelope(env, pageNo, []);
      emptyResult = resultFromEnvelope(env, pageNo, []);
      lastReason = "接口返回空列表";
      continue;
    }
    const items2 = env.list.map((v) => buildVod(v)).filter((v) => v !== null);
    if (items2.length === 0) {
      lastReason = "接口返回的条目缺少 vod_id 或 vod_name";
      continue;
    }
    if (!items2.some((v) => isRelevantTitle(v.vod_name, keyword))) {
      lastReason = `接口忽略关键词（返回 ${items2.length} 条内容，标题均与“${keyword}”无关）`;
      continue;
    }
    return resultFromEnvelope(env, pageNo, items2);
  }
  if (emptyResult) {
    return lastReason === "接口返回空列表" ? { ...emptyResult, message: "未找到匹配内容" } : emptyResult;
  }
  throw siteUnavailable(`${ctx.site.key} 搜索失败：${lastReason || "接口无有效响应"}`);
}
async function detail6(ctx, id) {
  const requestedId = String(id ?? "").trim();
  if (!requestedId) throw siteUnavailable(`${ctx.site.key} 详情缺少 vod_id`);
  let lastReason = "";
  for (const ac of DETAIL_ACTIONS) {
    const url = apiUrl(ctx, [
      ["ac", ac],
      ["ids", requestedId]
    ]);
    let body;
    try {
      body = await fetchBody(ctx, url);
    } catch (e) {
      if (isActionSpecificHttpError(e)) {
        lastReason = messageOf(e);
        continue;
      }
      throw e;
    }
    let env;
    try {
      env = decodePayload(body, ctx.site.key);
    } catch (e) {
      lastReason = messageOf(e);
      if (looksLikeDocumentError(body)) throw e;
      continue;
    }
    if (env.list.length === 0) {
      lastReason = "详情列表为空";
      if (env.explicitEmpty) break;
      continue;
    }
    const items2 = env.list.map((v) => buildDetail(v, requestedId)).filter((v) => v !== null);
    if (items2.length === 0) {
      lastReason = "详情条目缺少有效字段";
      continue;
    }
    const chosen = items2.find((v) => v.vod_id === requestedId) ?? items2[0];
    return { list: [chosen] };
  }
  throw siteUnavailable(`${ctx.site.key} 详情失败：${lastReason || "未找到详情"}`);
}
function mediaFormatOf(url) {
  const noHash = url.split("#", 1)[0] ?? "";
  const noQuery = noHash.split("?", 1)[0] ?? "";
  const m = /\.([A-Za-z0-9]{2,5})$/.exec(noQuery.trim());
  const ext = (m?.[1] ?? "").toLowerCase();
  return ext && MEDIA_EXTENSIONS2.has(ext) ? ext : void 0;
}
function extractUrlFromToken(raw) {
  const t = raw.trim();
  if (!t) return "";
  if (/^https?:\/\//i.test(t)) {
    const dollar = t.indexOf("$");
    if (dollar > 0) {
      const head = t.slice(0, dollar);
      const tail = t.slice(dollar + 1);
      if (!/[?#]/.test(head) && /^[A-Za-z0-9_.-]+$/.test(tail) && mediaFormatOf(head)) return head;
    }
    return t;
  }
  const parts = t.split("$").map((x) => x.trim()).filter(Boolean);
  for (const part of parts) {
    if (!/^https?:\/\//i.test(part)) continue;
    const hash = part.indexOf("#");
    return hash > 0 ? part.slice(0, hash) : part;
  }
  return t;
}
function playError(message) {
  return {
    kind: "error",
    parse: 0,
    url: "",
    error_code: "SITE_UNAVAILABLE",
    message
  };
}
async function play6(ctx, tok, _flag) {
  const raw = String(tok ?? "").trim();
  if (!raw) return playError("缺少播放地址");
  const url = extractUrlFromToken(raw);
  if (!/^https?:\/\//i.test(url)) return playError("播放令牌不是有效的 HTTP(S) 地址");
  const format = mediaFormatOf(url);
  if (format) return { parse: 0, url, format };
  const origin = /^(https?:\/\/[^/?#]+)/i.exec(url)?.[1] ?? "";
  const header = origin ? { Referer: `${origin}/` } : {};
  return {
    parse: 1,
    url,
    ...Object.keys(header).length > 0 ? { header } : {}
  };
}
var maccmsModule = { search: search6, detail: detail6, play: play6 };

// src/engine/sites/cms/index.ts
var cmsSites = {
  "cms-maccms": maccmsModule
};

// src/engine/sites/magnet/shared.ts
init_fetch();
init_net();
init_util();
var MAGNET_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
function originOfUrl2(url) {
  const m = /^(https?:\/\/[^/?#]+)/i.exec(String(url ?? "").trim());
  return m?.[1] ?? "";
}
function baseUrlOf(ctx) {
  return String((ctx.site.hosts ?? [])[0] ?? "").replace(/\/+$/, "");
}
function absoluteUrl2(base2, href) {
  const h = String(href ?? "").trim();
  if (!h) return "";
  if (/^https?:\/\//i.test(h)) return h;
  return joinUrl(base2, h);
}
async function fetchHtml(ctx, pathOrUrl, opt = {}) {
  const headers = {
    "User-Agent": MAGNET_UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.5",
    ...opt.referer ? { Referer: opt.referer } : {},
    ...opt.headers ?? {}
  };
  const timeoutMs = opt.timeoutMs ?? 15e3;
  return fetchPage(ctx.site, pathOrUrl, {}, {
    method: opt.method,
    body: opt.body,
    headers,
    charset: opt.charset ?? "utf-8",
    timeoutMs,
    perHostMs: timeoutMs,
    maxHosts: 1,
    cancelToken: ctx.cancelToken
  });
}
var NAMED_ENTITIES = {
  amp: "&",
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
  nbsp: " ",
  ensp: " ",
  emsp: " ",
  thinsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  laquo: "«",
  raquo: "»",
  middot: "·",
  times: "×",
  copy: "©"
};
function decodeEntities3(s) {
  return String(s ?? "").replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]+);/gi, (whole, body) => {
    if (body[0] === "#") {
      const hex = body[1] === "x" || body[1] === "X";
      const n = Number.parseInt(body.slice(hex ? 2 : 1), hex ? 16 : 10);
      if (!Number.isFinite(n) || n <= 0 || n > 1114111) return whole;
      try {
        return String.fromCodePoint(n);
      } catch {
        return whole;
      }
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? whole;
  });
}
function cleanText(html) {
  const raw = String(html ?? "").replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<\/?(?:em|mark|strong|b|i)\b[^>]*>/gi, "").replace(/<[^>]*>/g, " ");
  return decodeEntities3(raw).replace(/[\u200b-\u200d\ufeff]/g, "").replace(/\s+/g, " ").trim();
}
function tagAttrs(tag) {
  const out = {};
  const body = String(tag ?? "").replace(/^\s*<\s*[^\s/>]+/, "").replace(/\/?>\s*$/, "");
  const re = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while (m = re.exec(body)) {
    const key = (m[1] ?? "").toLowerCase();
    if (!key) continue;
    out[key] = decodeEntities3(m[2] ?? m[3] ?? m[4] ?? "");
  }
  return out;
}
function firstMatch(re, text2) {
  const m = re.exec(text2);
  return m?.[1] ?? "";
}
function metaContent2(html, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const a = new RegExp(`<meta\\b[^>]*(?:property|name)=["']${escaped}["'][^>]*content=["']([^"']*)["'][^>]*>`, "i").exec(html);
  if (a?.[1]) return decodeEntities3(a[1]);
  const b = new RegExp(`<meta\\b[^>]*content=["']([^"']*)["'][^>]*(?:property|name)=["']${escaped}["'][^>]*>`, "i").exec(html);
  return b?.[1] ? decodeEntities3(b[1]) : "";
}
function decodeDn(url) {
  const m = /[?&]dn=([^&#]+)/i.exec(url);
  if (!m?.[1]) return "";
  try {
    return decodeURIComponent(m[1].replace(/\+/g, " "));
  } catch {
    return m[1];
  }
}
function normalizeMagnet(raw) {
  return decodeEntities3(String(raw ?? "")).replace(/\\\//g, "/").replace(/\\u0026/gi, "&").replace(/[\u200b-\u200d\ufeff]/g, "").trim().replace(/[),;]+$/, "");
}
function magnetKey(url) {
  const m = /[?&]xt=urn:btih:([a-z0-9]+)/i.exec(url);
  return m?.[1] ? `btih:${m[1].toLowerCase()}` : "";
}
function extractMagnets(html) {
  const text2 = decodeEntities3(String(html ?? "")).replace(/\\\//g, "/").replace(/\\u0026/gi, "&");
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of text2.matchAll(/magnet:\?[^\s"'<>\\]+/gi)) {
    const url = normalizeMagnet(m[0]);
    if (!/^magnet:\?/i.test(url) || !magnetKey(url)) continue;
    const key = magnetKey(url);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(url);
  }
  return out;
}
function extractMagnetEntries(html) {
  const map = /* @__PURE__ */ new Map();
  const add = (rawUrl, rawLabel) => {
    const url = normalizeMagnet(rawUrl);
    if (!/^magnet:\?/i.test(url)) return;
    const key = magnetKey(url);
    if (!key) return;
    let name = cleanText(rawLabel);
    if (/^magnet:/i.test(name)) name = "";
    name = name.replace(/\s+(?:迅雷|BT)?下载\s*$/i, "").trim();
    if (name.length > 180) name = `${name.slice(0, 177)}...`;
    const prev = map.get(key);
    if (!prev) {
      map.set(key, { name, url });
      return;
    }
    if (!prev.name && name) prev.name = name;
  };
  for (const m of String(html ?? "").matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attrs = tagAttrs(`<a ${m[1] ?? ""}>`);
    const href = (attrs.href ?? "").trim();
    if (/^magnet:/i.test(href)) add(href, m[2] ?? "");
  }
  for (const m of String(html ?? "").matchAll(/<[a-z][^>]*>/gi)) {
    const tag = m[0];
    if (!/\b(?:data-url|data-magnet|data-clipboard-text|href)\s*=/i.test(tag)) continue;
    const attrs = tagAttrs(tag);
    const title = attrs.title ?? attrs["data-title"] ?? "";
    for (const k of ["data-url", "data-magnet", "data-clipboard-text", "href"]) {
      const v = attrs[k];
      if (v && /^\s*magnet:/i.test(v)) add(v, title);
    }
  }
  for (const url of extractMagnets(html)) add(url, decodeDn(url));
  return [...map.values()].map((entry) => ({
    name: entry.name || decodeDn(entry.url) || "",
    url: entry.url
  }));
}
function safeLineName(name, idx) {
  let out = cleanText(name).replace(/[$#]/g, " ").replace(/\s+/g, " ").trim();
  if (!out) out = `磁力资源 ${idx + 1}`;
  if (out.length > 180) out = `${out.slice(0, 177)}...`;
  return out;
}
function makePlaylist(entries) {
  const rows = [];
  for (const e of entries) {
    const url = normalizeMagnet(e.url);
    if (/^magnet:\?/i.test(url) && magnetKey(url)) rows.push({ name: e.name, token: url.replace(/#/g, "%23") });
  }
  return makeTokenPlaylist(rows);
}
function makeTokenPlaylist(entries) {
  const seen = /* @__PURE__ */ new Set();
  const lines = [];
  for (const e of entries) {
    const token = String(e.token ?? "").trim();
    if (!token || token.includes("#")) continue;
    if (seen.has(token)) continue;
    seen.add(token);
    lines.push(`${safeLineName(e.name, lines.length)}$${token}`);
  }
  return lines.join("#");
}
function detailFromEntries(id, title, pic, entries, lineName = "磁力") {
  const vod = {
    vod_id: id,
    vod_name: title.trim() || "磁力资源"
  };
  if (pic) vod.vod_pic = pic;
  if (entries.length > 0) {
    vod.vod_play_from = lineName;
    vod.vod_play_url = makePlaylist(entries);
  }
  return vod;
}
function pickMagnetToken(tok) {
  const raw = String(tok ?? "").trim();
  if (!raw) return "";
  for (const piece of raw.split(/\$\$\$|#/)) {
    let part = piece.trim();
    if (!part) continue;
    if (!/^magnet:/i.test(part)) {
      const at5 = part.toLowerCase().indexOf("magnet:");
      if (at5 >= 0) part = part.slice(at5);
    }
    if (!/^magnet:/i.test(part)) continue;
    const url = normalizeMagnet(part);
    if (/^magnet:\?/i.test(url) && magnetKey(url)) return url;
  }
  return "";
}
function directPlay(tok) {
  const url = pickMagnetToken(tok);
  return url ? { parse: 0, url } : null;
}
function playMissing(message) {
  return { parse: 0, url: "", error_code: "SITE_UNAVAILABLE", message };
}
function errorText2(e) {
  return e instanceof Error ? e.message : String(e);
}
var B64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function base64ToBytes(b64) {
  const clean = String(b64 ?? "").replace(/[^A-Za-z0-9+/=_-]/g, "");
  const out = [];
  let buffer = 0;
  let bits = 0;
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i] ?? "";
    if (ch === "=") break;
    let v = B64_ALPHABET.indexOf(ch);
    if (v < 0) {
      if (ch === "-") v = 62;
      else if (ch === "_") v = 63;
      else continue;
    }
    buffer = buffer << 6 | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push(buffer >> bits & 255);
    }
  }
  return Uint8Array.from(out);
}
async function fetchBinary(ctx, url, headers = {}, timeoutMs = 2e4) {
  const relay = ctx.site.relay;
  const target = relay ? `${relay.url}?u=${encodeURIComponent(url)}` : url;
  const res = await request(target, {
    headers: {
      "User-Agent": MAGNET_UA,
      Accept: "*/*",
      ...headers,
      ...relay?.token ? { "X-Relay-Token": relay.token } : {}
    },
    timeoutMs,
    responseType: "base64",
    cancelToken: ctx.cancelToken,
    retries: 0
  });
  if (res.status < 200 || res.status >= 400 || !res.body) return null;
  const bytes = base64ToBytes(res.body);
  return bytes.length > 0 ? bytes : null;
}
function readAscii(bytes, start, end) {
  let out = "";
  for (let i = start; i < end && i < bytes.length; i += 1) out += String.fromCharCode(bytes[i] ?? 0);
  return out;
}
function bencodeSkip(bytes, start, depth) {
  if (depth > 64 || start >= bytes.length) throw new Error("bad bencode depth");
  const first = bytes[start] ?? 0;
  if (first === 105) {
    let p = start + 1;
    while (p < bytes.length && bytes[p] !== 101) p += 1;
    if (p >= bytes.length) throw new Error("bad bencode integer");
    return p + 1;
  }
  if (first === 108) {
    let p = start + 1;
    while (p < bytes.length && bytes[p] !== 101) p = bencodeSkip(bytes, p, depth + 1);
    if (p >= bytes.length) throw new Error("bad bencode list");
    return p + 1;
  }
  if (first === 100) {
    let p = start + 1;
    while (p < bytes.length && bytes[p] !== 101) {
      p = bencodeSkip(bytes, p, depth + 1);
      p = bencodeSkip(bytes, p, depth + 1);
    }
    if (p >= bytes.length) throw new Error("bad bencode dict");
    return p + 1;
  }
  if (first >= 48 && first <= 57) {
    let p = start;
    while (p < bytes.length && bytes[p] >= 48 && bytes[p] <= 57) p += 1;
    if (bytes[p] !== 58) throw new Error("bad bencode string");
    const len = Number(readAscii(bytes, start, p));
    if (!Number.isSafeInteger(len) || len < 0) throw new Error("bad bencode length");
    const end = p + 1 + len;
    if (end > bytes.length) throw new Error("truncated bencode string");
    return end;
  }
  throw new Error("bad bencode token");
}
function torrentInfoRange(bytes) {
  if (bytes.length < 12 || bytes[0] !== 100) return null;
  let p = 1;
  while (p < bytes.length && bytes[p] !== 101) {
    if ((bytes[p] ?? 0) < 48 || (bytes[p] ?? 0) > 57) return null;
    const keyStart = p;
    let colon = p;
    while (colon < bytes.length && (bytes[colon] ?? 0) >= 48 && (bytes[colon] ?? 0) <= 57) colon += 1;
    if (bytes[colon] !== 58) return null;
    const len = Number(readAscii(bytes, keyStart, colon));
    if (!Number.isSafeInteger(len) || len < 0) return null;
    const key = readAscii(bytes, colon + 1, colon + 1 + len);
    p = colon + 1 + len;
    const valueStart = p;
    const valueEnd = bencodeSkip(bytes, p, 1);
    if (key === "info") {
      return bytes[valueStart] === 100 ? { start: valueStart, end: valueEnd } : null;
    }
    p = valueEnd;
  }
  return null;
}
function rotateLeft(x, n) {
  return (x << n | x >>> 32 - n) >>> 0;
}
function sha1Bytes(bytes) {
  const bitLen = bytes.length * 8;
  const total = (bytes.length + 8 >> 6) + 1 << 6;
  const padded = new Uint8Array(total);
  padded.set(bytes);
  padded[bytes.length] = 128;
  const view = new DataView(padded.buffer, padded.byteOffset, padded.byteLength);
  view.setUint32(total - 8, Math.floor(bitLen / 4294967296), false);
  view.setUint32(total - 4, bitLen >>> 0, false);
  let h0 = 1732584193;
  let h1 = 4023233417;
  let h2 = 2562383102;
  let h3 = 271733878;
  let h4 = 3285377520;
  const w = new Uint32Array(80);
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = view.getUint32(off + i * 4, false);
    for (let i = 16; i < 80; i += 1) {
      w[i] = rotateLeft((w[i - 3] ?? 0) ^ (w[i - 8] ?? 0) ^ (w[i - 14] ?? 0) ^ (w[i - 16] ?? 0), 1);
    }
    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    for (let i = 0; i < 80; i += 1) {
      let f = 0;
      let k = 0;
      if (i < 20) {
        f = b & c | ~b & d;
        k = 1518500249;
      } else if (i < 40) {
        f = b ^ c ^ d;
        k = 1859775393;
      } else if (i < 60) {
        f = b & c | b & d | c & d;
        k = 2400959708;
      } else {
        f = b ^ c ^ d;
        k = 3395469782;
      }
      const temp = rotateLeft(a, 5) + f + e + k + (w[i] ?? 0) >>> 0;
      e = d;
      d = c;
      c = rotateLeft(b, 30);
      b = a;
      a = temp;
    }
    h0 = h0 + a >>> 0;
    h1 = h1 + b >>> 0;
    h2 = h2 + c >>> 0;
    h3 = h3 + d >>> 0;
    h4 = h4 + e >>> 0;
  }
  return [h0, h1, h2, h3, h4].map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
}
function magnetFromTorrent(bytes) {
  const range = torrentInfoRange(bytes);
  if (!range) return "";
  const hash = sha1Bytes(bytes.subarray(range.start, range.end));
  return /^[0-9a-f]{40}$/.test(hash) ? `magnet:?xt=urn:btih:${hash}` : "";
}
async function postText(ctx, path3, body, referer, extraHeaders = {}, timeoutMs = 15e3) {
  return fetchHtml(ctx, path3, {
    method: "POST",
    body,
    referer,
    timeoutMs,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Origin: originOfUrl2(referer),
      ...extraHeaders
    }
  });
}

// src/engine/sites/magnet/gy4k.ts
function parseCards(html, base2) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of html.matchAll(/<article\b[^>]*class=["'][^"']*\bp4k-movie-card\b[^"']*["'][^>]*>([\s\S]*?)<\/article>/gi)) {
    const block = m[1] ?? "";
    if (!block.includes("/movie/")) continue;
    let href = "";
    for (const a of block.matchAll(/<a\b[^>]*>/gi)) {
      const attrs = tagAttrs(a[0]);
      if (/\bp4k-movie-link\b/.test(attrs.class ?? "") && /\/movie\/\d+\.html/i.test(attrs.href ?? "")) {
        href = attrs.href ?? "";
        break;
      }
    }
    if (!href) {
      const a = /<a\b[^>]*href=["']([^"']*\/movie\/\d+\.html)["'][^>]*>/i.exec(block);
      href = a?.[1] ?? "";
    }
    if (!href) continue;
    const id = absoluteUrl2(base2, href);
    if (seen.has(id)) continue;
    const title = cleanText(firstMatch(/<h3\b[^>]*class=["'][^"']*\bp4k-movie-body-title\b[^"']*["'][^>]*>([\s\S]*?)<\/h3>/i, block)) || cleanText(firstMatch(/<h2\b[^>]*class=["'][^"']*\bp4k-movie-title\b[^"']*["'][^>]*>([\s\S]*?)<\/h2>/i, block));
    if (!title) continue;
    const imgTag = /<img\b[^>]*class=["'][^"']*\bp4k-movie-poster-img\b[^"']*["'][^>]*>/i.exec(block)?.[0] ?? "";
    const img = imgTag ? tagAttrs(imgTag).src ?? "" : "";
    const remarks = cleanText(firstMatch(/<span\b[^>]*class=["'][^"']*\bp4k-card-spec\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i, block));
    seen.add(id);
    out.push({
      vod_id: id,
      vod_name: title,
      ...img ? { vod_pic: absoluteUrl2(base2, img) } : {},
      ...remarks ? { vod_remarks: remarks } : {}
    });
  }
  return out;
}
async function search7(ctx, wd, pg) {
  const kw = String(wd ?? "").trim();
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  if (!kw) return { page: pageNo, pagecount: 1, list: [] };
  const rawBase = baseUrlOf(ctx);
  try {
    const path3 = pageNo > 1 ? `/?s=${encodeURIComponent(kw)}&paged=${pageNo}` : `/?s=${encodeURIComponent(kw)}`;
    const page = await fetchHtml(ctx, path3, { referer: `${rawBase}/` });
    const html = page.html;
    const base2 = page.base || originOfUrl2(rawBase);
    if (html.includes("没有找到相关影片")) return { page: pageNo, pagecount: 1, list: [] };
    if (!html.includes("搜索结果")) return { page: pageNo, pagecount: pageNo, list: [], message: "站点未返回搜索结果页" };
    const list = parseCards(html, base2);
    return { page: pageNo, pagecount: pageNo, list };
  } catch (e) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: errorText2(e) };
  }
}
async function detail7(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  const base2 = originOfUrl2(baseUrlOf(ctx)) || baseUrlOf(ctx);
  let url = raw;
  if (/^\d+$/.test(raw)) url = `${base2}/movie/${raw}.html`;
  else if (!/^https?:\/\//i.test(raw)) url = absoluteUrl2(base2, raw);
  try {
    const page = await fetchHtml(ctx, url, { referer: `${originOfUrl2(url)}/` });
    const html = page.html;
    const title = cleanText(firstMatch(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i, html)) || cleanText(firstMatch(/<title[^>]*>([\s\S]*?)<\/title>/i, html)).replace(/\s*[-–—|]\s*4K观影.*$/, "");
    const pic = metaContent2(html, "og:image");
    const entries = extractMagnetEntries(html);
    return { list: [detailFromEntries(raw, title, absoluteUrl2(page.base, pic), entries)] };
  } catch (e) {
    return { list: [], message: errorText2(e) };
  }
}
async function play7(_ctx, tok) {
  return directPlay(tok) ?? playMissing("磁力令牌无效");
}
var gy4k = { search: search7, detail: detail7, play: play7 };

// src/engine/sites/magnet/btshijiewang.ts
function parsePostCards(html, base2) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  let area = html;
  const gridAt = html.search(/<div\b[^>]*class=["'][^"']*\bpost-grid\b/i);
  if (gridAt >= 0) {
    const sideAt = html.search(/<div\b[^>]*id=["']sidebar["']/i);
    area = html.slice(gridAt, sideAt > gridAt ? sideAt : html.length);
  }
  const starts = [...area.matchAll(/<div\b[^>]*id=["']post-\d+["'][^>]*>/gi)];
  for (let i = 0; i < starts.length; i += 1) {
    const start = starts[i]?.index ?? 0;
    const block = area.slice(start, starts[i + 1]?.index ?? area.length);
    const h3 = /<h3\b[^>]*class=["'][^"']*\bentry-title\b[^"']*["'][^>]*>\s*<a\b([^>]*)>([\s\S]*?)<\/a>/i.exec(block);
    if (!h3) continue;
    const attrs = tagAttrs(`<a ${h3[1] ?? ""}>`);
    const href = attrs.href ?? "";
    if (!href) continue;
    const id = absoluteUrl2(base2, href);
    if (seen.has(id)) continue;
    const title = cleanText(h3[2] ?? "") || decodeEntityText(attrs.title ?? "");
    if (!title) continue;
    const imgTag = /<img\b[^>]*>/i.exec(block)?.[0] ?? "";
    const img = imgTag ? tagAttrs(imgTag) : {};
    const pic = img["data-original"] || img["data-src"] || img.src || "";
    const status = cleanText(firstMatch(/<div\b[^>]*class=["'][^"']*\bentry-status\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i, block));
    const year = cleanText(firstMatch(/<span\b[^>]*class=["'][^"']*\bdate\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i, block));
    const remarks = [status, year.replace(/^上映年份[:：]\s*/, "")].filter(Boolean).join(" · ");
    seen.add(id);
    out.push({
      vod_id: id,
      vod_name: title,
      ...pic ? { vod_pic: absoluteUrl2(base2, pic) } : {},
      ...remarks ? { vod_remarks: remarks } : {}
    });
  }
  return out;
}
function decodeEntityText(s) {
  return cleanText(s);
}
async function search8(ctx, wd, pg) {
  const kw = String(wd ?? "").trim();
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  if (!kw) return { page: pageNo, pagecount: 1, list: [] };
  const rawBase = baseUrlOf(ctx);
  try {
    const path3 = pageNo > 1 ? `/?s=${encodeURIComponent(kw)}&paged=${pageNo}` : `/?s=${encodeURIComponent(kw)}`;
    const page = await fetchHtml(ctx, path3, { referer: `${rawBase}/` });
    const list = parsePostCards(page.html, page.base || originOfUrl2(rawBase));
    return { page: pageNo, pagecount: pageNo, list };
  } catch (e) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: errorText2(e) };
  }
}
async function detail8(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  const base2 = originOfUrl2(baseUrlOf(ctx)) || baseUrlOf(ctx);
  const url = /^https?:\/\//i.test(raw) ? raw : absoluteUrl2(base2, raw);
  try {
    const page = await fetchHtml(ctx, url, { referer: `${originOfUrl2(url)}/`, timeoutMs: 18e3 });
    const html = page.html;
    const title = cleanText(firstMatch(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i, html)) || cleanText(firstMatch(/<title[^>]*>([\s\S]*?)<\/title>/i, html)).replace(/_BT世界网.*$/, "");
    const mainPicTag = /<div\b[^>]*id=["']mainpic["'][^>]*>[\s\S]*?(<img\b[^>]*>)/i.exec(html)?.[1] ?? "";
    const pic = mainPicTag ? tagAttrs(mainPicTag).src ?? "" : "";
    const entries = extractMagnetEntries(html);
    return { list: [detailFromEntries(raw, title, absoluteUrl2(page.base || base2, pic), entries)] };
  } catch (e) {
    return { list: [], message: errorText2(e) };
  }
}
async function play8(_ctx, tok) {
  return directPlay(tok) ?? playMissing("磁力令牌无效");
}
var btshijiewang = { search: search8, detail: detail8, play: play8 };

// src/engine/sites/magnet/bt-yingshi.ts
var MAX_DIRECT = 10;
function parseSearchCards(html, base2) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const re = /<div\b[^>]*class=["'][^"']*\bmodule-item-titlebox\b[^"']*["'][^>]*>\s*<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  for (const m of html.matchAll(re)) {
    const attrs = tagAttrs(`<a ${m[1] ?? ""}>`);
    const href = attrs.href ?? "";
    if (!/\/detail\/\d+\.html/i.test(href)) continue;
    const id = absoluteUrl2(base2, href);
    if (seen.has(id)) continue;
    const title = cleanText(m[2] ?? "") || cleanText(attrs.title ?? "");
    if (!title) continue;
    const at5 = m.index ?? 0;
    const itemAt = html.lastIndexOf('<div class="module-item">', at5);
    const before = html.slice(itemAt >= 0 ? itemAt : Math.max(0, at5 - 2200), at5);
    const imgTag = /<img\b[^>]*>/i.exec(before)?.[0] ?? "";
    const img = imgTag ? tagAttrs(imgTag) : {};
    const pic = img["data-src"] || img["data-original"] || img.src || "";
    seen.add(id);
    out.push({
      vod_id: id,
      vod_name: title,
      ...pic ? { vod_pic: absoluteUrl2(base2, pic) } : {}
    });
  }
  return out;
}
async function search9(ctx, wd, pg) {
  const kw = String(wd ?? "").trim();
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  if (!kw) return { page: pageNo, pagecount: 1, list: [] };
  try {
    const path3 = `/search/${encodeURIComponent(kw)}${pageNo > 1 ? `/page/${pageNo}` : ""}`;
    const page = await fetchHtml(ctx, path3, { referer: `${baseUrlOf(ctx)}/` });
    return { page: pageNo, pagecount: pageNo, list: parseSearchCards(page.html, page.base || baseUrlOf(ctx)) };
  } catch (e) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: errorText2(e) };
  }
}
function parseDownloadRows(html) {
  const start = html.indexOf('id="download-list"');
  let area = start >= 0 ? html.slice(start) : html;
  if (start >= 0) {
    const tail = area.search(/<div\b[^>]*class=["'][^"']*\btfiles\b/i);
    if (tail > 0) area = area.slice(0, tail);
  }
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of area.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attrs = tagAttrs(`<a ${m[1] ?? ""}>`);
    const href = (attrs.href ?? "").trim();
    if (!/^\/tdown\/\d+\.html$/i.test(href) || seen.has(href)) continue;
    let name = cleanText(m[2] ?? "");
    name = name.replace(/\s*\[[^\]]+\]\s*$/, "").trim();
    if (!name) name = cleanText(attrs.title ?? "").replace(/^《[^》]+》/, "").replace(/\s*\.?torrent\s*$/i, "").trim();
    if (!name) name = `资源 ${out.length + 1}`;
    seen.add(href);
    out.push({ name, path: href });
  }
  return out;
}
async function resolveTdown(ctx, path3, referer) {
  const page = await fetchHtml(ctx, path3, { referer, timeoutMs: 12e3 });
  return extractMagnets(page.html)[0] ?? "";
}
async function detail9(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  const base2 = originOfUrl2(baseUrlOf(ctx)) || baseUrlOf(ctx);
  const url = /^https?:\/\//i.test(raw) ? raw : absoluteUrl2(base2, raw);
  try {
    const page = await fetchHtml(ctx, url, { referer: `${originOfUrl2(url)}/`, timeoutMs: 18e3 });
    const html = page.html;
    const title = cleanText(firstMatch(/<h1\b[^>]*class=["'][^"']*\bpage-title\b[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i, html)) || cleanText(firstMatch(/<title[^>]*>([\s\S]*?)<\/title>/i, html)).replace(/\s*[-–—|]\s*(?:4k高清BT下载-)?BT影视.*$/i, "");
    const coverTag = /<div\b[^>]*class=["'][^"']*\bvideo-cover\b[^"']*["'][^>]*>[\s\S]*?(<img\b[^>]*>)/i.exec(html)?.[1] ?? "";
    const coverAttrs = coverTag ? tagAttrs(coverTag) : {};
    const pic = absoluteUrl2(page.base || base2, coverAttrs["data-src"] || coverAttrs.src || "");
    const rows = parseDownloadRows(html);
    if (rows.length === 0) return { list: [detailFromEntries(raw, title, pic, [])], message: "详情页未找到下载版本" };
    const head = rows.slice(0, MAX_DIRECT);
    const magnets = await Promise.all(head.map(async (row) => {
      try {
        return await resolveTdown(ctx, row.path, url);
      } catch {
        return "";
      }
    }));
    const directRows = [];
    for (let i = 0; i < head.length; i += 1) {
      const row = head[i];
      const mag = magnets[i];
      if (!row) continue;
      directRows.push({ name: row.name, token: mag || `tdown:${row.path}` });
    }
    const lazyRows = rows.slice(MAX_DIRECT).map((row) => ({ name: row.name, token: `tdown:${row.path}` }));
    const vod = {
      vod_id: raw,
      vod_name: title || "磁力资源",
      ...pic ? { vod_pic: pic } : {},
      vod_play_from: "磁力",
      vod_play_url: makeTokenPlaylist([...directRows, ...lazyRows])
    };
    return { list: [vod] };
  } catch (e) {
    return { list: [], message: errorText2(e) };
  }
}
async function play9(ctx, tok) {
  const direct = directPlay(tok);
  if (direct) return direct;
  const raw = String(tok ?? "").trim().split(/\$\$\$|#/)[0]?.trim() ?? "";
  let path3 = "";
  if (raw.startsWith("tdown:")) path3 = raw.slice(6);
  else if (/^\/tdown\/\d+\.html$/i.test(raw)) path3 = raw;
  if (!/^\/tdown\/\d+\.html$/i.test(path3)) return playMissing("磁力令牌无效");
  try {
    const magnet = await resolveTdown(ctx, path3, `${originOfUrl2(baseUrlOf(ctx))}/`);
    return magnet ? { parse: 0, url: magnet } : playMissing("下载页未找到磁力链接");
  } catch (e) {
    return playMissing(errorText2(e));
  }
}
var btYingshi = { search: search9, detail: detail9, play: play9 };

// src/engine/sites/magnet/dianyinggang.ts
function parseSearchRows(html, base2) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of html.matchAll(/<li\b[^>]*class=["'][^"']*\bitem-list\b[^"']*["'][^>]*>([\s\S]*?)<\/li>/gi)) {
    const block = m[1] ?? "";
    let href = "";
    let title = "";
    for (const a of block.matchAll(/<a\b[^>]*>/gi)) {
      const attrs = tagAttrs(a[0]);
      if (/\bfile-\d+\.html\b/i.test(attrs.href ?? "")) {
        href = attrs.href ?? "";
        title = cleanText(attrs.title ?? "");
        if (title) break;
      }
    }
    if (!href) continue;
    const id = absoluteUrl2(base2, href);
    if (seen.has(id)) continue;
    if (!title) title = cleanText(firstMatch(/<div\b[^>]*class=["'][^"']*\blist-name\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i, block));
    title = title.replace(/\.torrent\s*$/i, "").trim();
    if (!title) continue;
    const imgTag = /<img\b[^>]*>/i.exec(block)?.[0] ?? "";
    const img = imgTag ? tagAttrs(imgTag) : {};
    const pic = img["data-original"] || img["data-src"] || img.src || "";
    const size = cleanText(firstMatch(/<span\b[^>]*class=["'][^"']*\blight-blue\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i, block));
    const time = cleanText(firstMatch(/<div\b[^>]*class=["'][^"']*\blist-time\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i, block));
    const remarks = [size, time].filter(Boolean).join(" · ");
    seen.add(id);
    out.push({
      vod_id: id,
      vod_name: title,
      ...pic ? { vod_pic: absoluteUrl2(base2, pic) } : {},
      ...remarks ? { vod_remarks: remarks } : {}
    });
  }
  return out;
}
async function search10(ctx, wd, pg) {
  const kw = String(wd ?? "").trim();
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  if (!kw) return { page: pageNo, pagecount: 1, list: [] };
  try {
    const suffix = pageNo > 1 ? `&page=${pageNo}` : "";
    const page = await fetchHtml(ctx, `/search.php?s=${encodeURIComponent(kw)}${suffix}`, {
      referer: `${baseUrlOf(ctx)}/`,
      timeoutMs: 18e3
    });
    return { page: pageNo, pagecount: pageNo, list: parseSearchRows(page.html, page.base || baseUrlOf(ctx)) };
  } catch (e) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: errorText2(e) };
  }
}
async function resolveDownload(ctx, detailUrl, html) {
  const call = /bd_m\s*\(\s*["'](\d+)["']\s*,\s*["']([^"']*)["']\s*,\s*["']([^"']+)["']/i.exec(html);
  if (!call) return { magnet: "", message: "详情页未找到下载参数" };
  const fileId = call[1] ?? "";
  const uid = call[2] ?? "0";
  const formhash = call[3] ?? "";
  const origin = originOfUrl2(detailUrl);
  const body = [
    "action=load_down",
    "task=down",
    `file_id=${encodeURIComponent(fileId)}`,
    `uid=${encodeURIComponent(uid)}`,
    `formhash=${encodeURIComponent(formhash)}`,
    `t=${Math.random()}`
  ].join("&");
  const res = await postText(ctx, `${origin}/ajax.php`, body, detailUrl, { "X-Requested-With": "XMLHttpRequest" }, 16e3);
  const text2 = res.html.trim();
  const sep = text2.indexOf("|");
  const status = sep >= 0 ? text2.slice(0, sep).trim().toLowerCase() : "";
  if (sep < 0 || !["true", "1", "ok"].includes(status)) {
    return { magnet: "", message: `下载接口返回异常：${text2.slice(0, 60)}` };
  }
  const rest = text2.slice(sep + 1).trim();
  let dlUrl = rest.split(/\s+/)[0] ?? "";
  dlUrl = dlUrl.replace(/^["']|["']$/g, "");
  if (!dlUrl) return { magnet: "", message: "下载接口未返回种子地址" };
  if (!/^https?:\/\//i.test(dlUrl)) dlUrl = absoluteUrl2(origin, dlUrl);
  const bytes = await fetchBinary(ctx, dlUrl, {
    Referer: detailUrl,
    Accept: "application/octet-stream,application/x-bittorrent,*/*"
  }, 2e4);
  if (!bytes) return { magnet: "", message: "种子文件下载失败" };
  const magnet = magnetFromTorrent(bytes);
  return magnet ? { magnet } : { magnet: "", message: "种子文件中未找到有效 info 字典" };
}
async function detail10(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  const base2 = originOfUrl2(baseUrlOf(ctx)) || baseUrlOf(ctx);
  const url = /^https?:\/\//i.test(raw) ? raw : absoluteUrl2(base2, raw);
  try {
    const page = await fetchHtml(ctx, url, { referer: `${originOfUrl2(url)}/`, timeoutMs: 18e3 });
    const html = page.html;
    let title = cleanText(firstMatch(/<h1\b[^>]*class=["'][^"']*\btitle\b[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i, html));
    if (!title) title = cleanText(firstMatch(/<title[^>]*>([\s\S]*?)<\/title>/i, html)).replace(/\s*[-–—|]\s*电影港网.*$/i, "");
    title = title.replace(/_BT种子下载\s*$/i, "").replace(/\.torrent\s*$/i, "").trim();
    const imgTag = /<div\b[^>]*class=["'][^"']*\bmainpic\b[^"']*["'][^>]*>[\s\S]*?(<img\b[^>]*>)/i.exec(html)?.[1] ?? "";
    const pic = absoluteUrl2(page.base || base2, imgTag ? tagAttrs(imgTag).src ?? "" : "");
    const info = await resolveDownload(ctx, url, html);
    const entries = info.magnet ? [{ name: `${title || "电影港"}.torrent`, url: info.magnet }] : [];
    const vod = detailFromEntries(raw, title, pic, entries);
    return { list: [vod], ...info.message ? { message: info.message } : {} };
  } catch (e) {
    return { list: [], message: errorText2(e) };
  }
}
async function play10(_ctx, tok) {
  return directPlay(tok) ?? playMissing("磁力令牌无效");
}
var dianyinggang = { search: search10, detail: detail10, play: play10 };

// src/engine/sites/magnet/cilixiong.ts
function parseSearchCards2(html, base2) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attrs = tagAttrs(`<a ${m[1] ?? ""}>`);
    const href = (attrs.href ?? "").trim();
    if (!/^\/(?:movie|drama)\/\d+\.html$/i.test(href)) continue;
    const id = absoluteUrl2(base2, href);
    if (seen.has(id)) continue;
    const inner3 = m[2] ?? "";
    const title = cleanText(firstMatch(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i, inner3)) || cleanText(attrs.title ?? "");
    if (!title) continue;
    const bg = firstMatch(/background-image\s*:\s*url\(\s*['"]?([^'")]+)/i, inner3) || firstMatch(/background-image\s*:\s*url\(\s*['"]?([^'")]+)/i, m[1] ?? "");
    const rank = cleanText(firstMatch(/<span\b[^>]*class=["'][^"']*\brank\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i, inner3));
    seen.add(id);
    out.push({
      vod_id: id,
      vod_name: title,
      ...bg ? { vod_pic: absoluteUrl2(base2, bg.trim()) } : {},
      ...rank ? { vod_remarks: `豆瓣 ${rank}` } : {}
    });
  }
  return out;
}
async function search11(ctx, wd, pg) {
  const kw = String(wd ?? "").trim();
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  if (!kw) return { page: pageNo, pagecount: 1, list: [] };
  const origin = originOfUrl2(ctx.site.hosts?.[0] ?? "") || String(ctx.site.hosts?.[0] ?? "").replace(/\/+$/, "");
  try {
    const body = `classid=${encodeURIComponent("1,2")}&show=title&tempid=1&keyboard=${encodeURIComponent(kw)}`;
    const page = await postText(ctx, `${origin}/e/search/index.php`, body, `${origin}/`, {}, 25e3);
    const list = parseSearchCards2(page.html, page.base || origin);
    return { page: pageNo, pagecount: pageNo, list };
  } catch (e) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: errorText2(e) };
  }
}
async function detail11(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  const base2 = originOfUrl2(ctx.site.hosts?.[0] ?? "") || String(ctx.site.hosts?.[0] ?? "").replace(/\/+$/, "");
  let url = raw;
  if (/^\d+$/.test(raw)) url = `${base2}/movie/${raw}.html`;
  else if (!/^https?:\/\//i.test(raw)) url = absoluteUrl2(base2, raw);
  try {
    const page = await fetchHtml(ctx, url, { referer: `${originOfUrl2(url)}/`, timeoutMs: 28e3 });
    const html = page.html;
    const title = cleanText(firstMatch(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i, html)) || cleanText(firstMatch(/<title[^>]*>([\s\S]*?)<\/title>/i, html)).replace(/\s*[-–—|]\s*磁力熊.*$/i, "");
    let pic = metaContent2(html, "og:image");
    if (!pic) {
      const imgTag = /<img\b[^>]*class=["'][^"']*\brounded-2\b[^"']*["'][^>]*>/i.exec(html)?.[0] ?? "";
      pic = imgTag ? tagAttrs(imgTag).src ?? "" : "";
    }
    const entries = extractMagnetEntries(html);
    return { list: [detailFromEntries(raw, title, absoluteUrl2(page.base || base2, pic), entries)] };
  } catch (e) {
    return { list: [], message: errorText2(e) };
  }
}
async function play11(_ctx, tok) {
  return directPlay(tok) ?? playMissing("磁力令牌无效");
}
var cilixiong = { search: search11, detail: detail11, play: play11 };

// src/engine/sites/magnet/ciligou.ts
var originCache = /* @__PURE__ */ new Map();
var ORIGIN_TTL = 30 * 60 * 1e3;
function decodeJump(html) {
  const token = /window\.atob\s*\(\s*["']([^"']+)["']\s*\)/i.exec(html)?.[1] ?? "";
  if (!token) return "";
  let decoded = "";
  try {
    decoded = decodeURIComponent(b64decode(token));
  } catch {
    return "";
  }
  const target = /location\.href\s*=\s*['"](https?:\/\/[^'"]+)['"]/i.exec(decoded)?.[1] ?? /location\.(?:replace|assign)\s*\(\s*['"](https?:\/\/[^'"]+)['"]/i.exec(decoded)?.[1] ?? "";
  return originOfUrl2(target);
}
async function resolveOrigin(ctx) {
  const seed = baseUrlOf(ctx);
  if (!seed) throw new Error("磁力狗缺少入口域名");
  const hit = originCache.get(seed);
  if (hit && hit.exp > Date.now()) return hit.origin;
  const page = await fetchHtml(ctx, `${seed}/`, { timeoutMs: 18e3 });
  let origin = page.base || originOfUrl2(seed);
  if (/document\.write\s*\(\s*decodeURIComponent\s*\(\s*window\.atob/i.test(page.html)) {
    const jumped = decodeJump(page.html);
    if (jumped) origin = jumped;
  }
  if (!origin) throw new Error("磁力狗入口地址解析失败");
  originCache.set(seed, { origin, exp: Date.now() + ORIGIN_TTL });
  return origin;
}
function parseSearch(html, origin) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const start = html.indexOf('id="Search_list_wrapper"');
  if (start < 0) return { list: [], pagecount: 1 };
  let area = html.slice(start);
  const end = area.indexOf("</ul>");
  if (end > 0) area = area.slice(0, end);
  for (const m of area.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attrs = tagAttrs(`<a ${m[1] ?? ""}>`);
    const href = (attrs.href ?? "").trim();
    if (!/^\/information\/[a-z0-9]+/i.test(href)) continue;
    const id = absoluteUrl2(origin, href);
    if (seen.has(id)) continue;
    const title = cleanText(m[2] ?? "") || cleanText(attrs.title ?? "");
    if (!title) continue;
    const at5 = m.index ?? 0;
    const tail = area.slice(at5, Math.min(area.length, at5 + 2400));
    const nextItem = tail.indexOf("<li", 4);
    const itemText = nextItem > 0 ? tail.slice(0, nextItem) : tail;
    const size = cleanText(firstMatch(/文件大小[:：]?\s*(?:<\/em>)?\s*([^<]+)/i, itemText));
    seen.add(id);
    out.push({
      vod_id: id,
      vod_name: title,
      ...size ? { vod_remarks: size.trim() } : {}
    });
  }
  const total = Number(firstMatch(/相关结果\s*(\d+)\s*个/i, html) || "0");
  const perPage = out.length || 12;
  const pagecount = total > 0 ? Math.max(1, Math.ceil(total / perPage)) : 1;
  return { list: out, pagecount };
}
async function search12(ctx, wd, pg) {
  const kw = String(wd ?? "").trim();
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  if (!kw) return { page: pageNo, pagecount: 1, list: [] };
  try {
    const origin = await resolveOrigin(ctx);
    const word = b64encode(kw).replace(/=+$/, "");
    const path3 = `${origin}/search?word=${encodeURIComponent(word)}&sort=time${pageNo > 1 ? `&p=${pageNo}` : ""}`;
    const page = await fetchHtml(ctx, path3, { referer: `${origin}/`, timeoutMs: 16e3 });
    const parsed = parseSearch(page.html, origin);
    return { page: pageNo, pagecount: parsed.pagecount, list: parsed.list };
  } catch (e) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: errorText2(e) };
  }
}
async function detail12(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  try {
    const origin = await resolveOrigin(ctx);
    let url = raw;
    if (/^[a-z0-9]{12,}$/i.test(raw)) url = `${origin}/information/${raw}`;
    else if (!/^https?:\/\//i.test(raw)) url = absoluteUrl2(origin, raw);
    const page = await fetchHtml(ctx, url, { referer: `${origin}/`, timeoutMs: 18e3 });
    const html = page.html;
    const title = cleanText(firstMatch(/<h1\b[^>]*class=["'][^"']*\bInformation_title\b[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i, html)) || cleanText(firstMatch(/<title[^>]*>([\s\S]*?)<\/title>/i, html)).replace(/\s*[-–—|]\s*磁力狗.*$/i, "");
    const magnets = extractMagnets(html);
    const entries = magnets.map((m, i) => ({
      name: title ? magnets.length > 1 ? `${title} ${i + 1}` : title : `磁力 ${i + 1}`,
      url: m
    }));
    return { list: [detailFromEntries(raw, title, "", entries)] };
  } catch (e) {
    return { list: [], message: errorText2(e) };
  }
}
async function play12(_ctx, tok) {
  return directPlay(tok) ?? playMissing("磁力令牌无效");
}
var ciligou = { search: search12, detail: detail12, play: play12 };

// src/engine/sites/magnet/meijufen.ts
var MAX_BT = 10;
function parseSearch2(html, base2) {
  let area = html;
  const mainAt = html.search(/<main\b[^>]*id=["']main["']/i);
  if (mainAt >= 0) {
    const endAt = html.indexOf("</main>", mainAt);
    area = html.slice(mainAt, endAt > mainAt ? endAt : html.length);
  }
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of area.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attrs = tagAttrs(`<a ${m[1] ?? ""}>`);
    const href = (attrs.href ?? "").trim();
    const hit = /(?:^|\/)jianjie\/(\d+)\.html(?:[?#].*)?$/i.exec(href);
    if (!hit?.[1]) continue;
    const num = hit[1];
    if (seen.has(num)) continue;
    const title = cleanText(m[2] ?? "").replace(/^-+|-+$/g, "").trim() || cleanText(attrs.title ?? "");
    if (!title) continue;
    seen.add(num);
    out.push({ vod_id: absoluteUrl2(base2, href), vod_name: title });
  }
  return out;
}
async function search13(ctx, wd, pg) {
  const kw = String(wd ?? "").trim();
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  if (!kw) return { page: pageNo, pagecount: 1, list: [] };
  const base2 = originOfUrl2(baseUrlOf(ctx)) || baseUrlOf(ctx);
  try {
    const suffix = pageNo > 1 ? `&paged=${pageNo}` : "";
    const page = await fetchHtml(ctx, `/ss/?s=${encodeURIComponent(kw)}${suffix}`, {
      referer: `${base2}/`,
      timeoutMs: 14e3
    });
    return { page: pageNo, pagecount: pageNo, list: parseSearch2(page.html, page.base || base2) };
  } catch (e) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: errorText2(e) };
  }
}
function parseBtRows(html) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attrs = tagAttrs(`<a ${m[1] ?? ""}>`);
    const href = (attrs.href ?? "").trim();
    if (!/^\/bt\/\d+\.html$/i.test(href) || seen.has(href)) continue;
    const label = cleanText(m[2] ?? "") || cleanText(attrs.title ?? "") || `资源 ${out.length + 1}`;
    seen.add(href);
    out.push({ label, path: href });
  }
  return out;
}
async function resolveBt(ctx, base2, path3) {
  const url = absoluteUrl2(base2, path3);
  const page = await fetchHtml(ctx, url, { referer: `${base2}/`, timeoutMs: 14e3 });
  const magnet = extractMagnets(page.html)[0] ?? "";
  const rawTitle = cleanText(firstMatch(/<title[^>]*>([\s\S]*?)<\/title>/i, page.html));
  const title = rawTitle.replace(/\s*[-–—|]\s*磁力下载\s*[-–—|]\s*美剧粉\s*$/i, "").trim();
  return { magnet, title };
}
function numericId(raw) {
  const m = /(?:^|\/)jianjie\/(\d+)\.html/i.exec(raw);
  if (m?.[1]) return m[1];
  if (/^\d+$/.test(raw)) return raw;
  const generic = /(?:^|\/)(\d+)\.html(?:[?#].*)?$/i.exec(raw);
  return generic?.[1] ?? "";
}
async function detail13(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  const base2 = originOfUrl2(raw) || originOfUrl2(baseUrlOf(ctx)) || baseUrlOf(ctx);
  const num = numericId(raw);
  if (!num) return { list: [], message: "无效的美剧粉条目" };
  try {
    let page = await fetchHtml(ctx, `${base2}/1080/${num}.html`, { referer: `${base2}/`, timeoutMs: 18e3 });
    let rows = parseBtRows(page.html);
    if (rows.length === 0) {
      const alt = await fetchHtml(ctx, absoluteUrl2(base2, raw), { referer: `${base2}/`, timeoutMs: 18e3 });
      const altRows = parseBtRows(alt.html);
      if (altRows.length > 0) {
        page = alt;
        rows = altRows;
      }
    }
    const html = page.html;
    let title = cleanText(firstMatch(/<h1\b[^>]*class=["'][^"']*\bentry-title\b[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i, html));
    if (!title) {
      title = cleanText(firstMatch(/<title[^>]*>([\s\S]*?)<\/title>/i, html)).replace(/\s*[-–—|]\s*美剧粉\s*$/i, "").replace(/\([^)]*\)\s*[-–—|].*$/, "").trim();
    }
    const pic = absoluteUrl2(page.base || base2, metaContent2(html, "og:image"));
    const vod = { vod_id: raw, vod_name: title || `美剧 ${num}` };
    if (pic) vod.vod_pic = pic;
    if (rows.length === 0) return { list: [vod], message: "该条目下未找到磁力资源入口" };
    const head = rows.slice(0, MAX_BT);
    const resolved = await Promise.all(head.map(async (row) => {
      try {
        const r = await resolveBt(ctx, base2, row.path);
        return { name: r.title || row.label, token: r.magnet || `bt:${row.path}` };
      } catch {
        return { name: row.label, token: `bt:${row.path}` };
      }
    }));
    const playlist = makeTokenPlaylist(resolved);
    if (playlist) {
      vod.vod_play_from = "磁力";
      vod.vod_play_url = playlist;
    }
    return { list: [vod] };
  } catch (e) {
    return { list: [], message: errorText2(e) };
  }
}
async function play13(ctx, tok) {
  const direct = directPlay(tok);
  if (direct) return direct;
  const raw = String(tok ?? "").trim().split(/\$\$\$|#/)[0]?.trim() ?? "";
  let path3 = "";
  if (raw.startsWith("bt:")) path3 = raw.slice(3);
  else if (/^\/bt\/\d+\.html$/i.test(raw)) path3 = raw;
  if (!/^\/bt\/\d+\.html$/i.test(path3)) return playMissing("磁力令牌无效");
  const base2 = originOfUrl2(baseUrlOf(ctx)) || baseUrlOf(ctx);
  try {
    const r = await resolveBt(ctx, base2, path3);
    return r.magnet ? { parse: 0, url: r.magnet } : playMissing("资源页未找到磁力链接");
  } catch (e) {
    return playMissing(errorText2(e));
  }
}
var meijufen = { search: search13, detail: detail13, play: play13 };

// src/engine/sites/magnet/acg.ts
function parseSearch3(html, base2) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attrs = tagAttrs(`<a ${m[1] ?? ""}>`);
    const href = (attrs.href ?? "").trim();
    const hit = /^\/t\/(\d+)\/?$/i.exec(href);
    if (!hit?.[1] || seen.has(hit[1])) continue;
    const title = cleanText(m[2] ?? "") || cleanText(attrs.title ?? "");
    if (!title) continue;
    const at5 = m.index ?? 0;
    const rowEnd = html.indexOf("</tr>", at5);
    const row = html.slice(at5, rowEnd > at5 ? rowEnd : Math.min(html.length, at5 + 2500));
    const size = cleanText(firstMatch(/<td\b[^>]*class=["'][^"']*\bsize\b[^"']*["'][^>]*>([\s\S]*?)<\/td>/i, row));
    seen.add(hit[1]);
    out.push({
      vod_id: absoluteUrl2(base2, href),
      vod_name: title,
      ...size ? { vod_remarks: size } : {}
    });
  }
  return out;
}
async function search14(ctx, wd, pg) {
  const kw = String(wd ?? "").trim();
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  if (!kw) return { page: pageNo, pagecount: 1, list: [] };
  const base2 = baseUrlOf(ctx);
  try {
    const path3 = `/?term=${encodeURIComponent(kw)}${pageNo > 1 ? `&page=${pageNo}` : ""}`;
    const page = await fetchHtml(ctx, path3, { referer: `${base2}/`, timeoutMs: 16e3 });
    return { page: pageNo, pagecount: pageNo, list: parseSearch3(page.html, page.base || base2) };
  } catch (e) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: errorText2(e) };
  }
}
async function detail14(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  const fallbackBase = originOfUrl2(baseUrlOf(ctx)) || baseUrlOf(ctx);
  let url = raw;
  let numeric = "";
  const rawHit = /^\/t\/(\d+)\/?$/.exec(raw) ?? /^(\d+)$/.exec(raw);
  if (rawHit?.[1]) {
    numeric = rawHit[1];
    url = `${fallbackBase}/t/${numeric}`;
  }
  if (!/^https?:\/\//i.test(url)) url = absoluteUrl2(fallbackBase, url);
  const origin = originOfUrl2(url);
  if (!numeric) numeric = /\/t\/(\d+)\b/i.exec(url)?.[1] ?? "";
  try {
    const page = await fetchHtml(ctx, url, { referer: `${origin}/`, timeoutMs: 18e3 });
    const html = page.html;
    const panelTitle = firstMatch(
      /<div\b[^>]*class=["'][^"']*\bpost-show-content\b[^"']*["'][^>]*>[\s\S]*?<div\b[^>]*class=["'][^"']*\bpanel-heading\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i,
      html
    );
    const title = cleanText(panelTitle) || cleanText(firstMatch(/<title[^>]*>([\s\S]*?)<\/title>/i, html)).replace(/\s*[-–—|]\s*ACG\.RIP\s*$/i, "");
    const torrentHref = firstMatch(/<a\b[^>]*href=["']([^"']+\.torrent(?:\?[^"']*)?)["'][^>]*>/i, html);
    const torrentUrl = torrentHref ? absoluteUrl2(origin, torrentHref) : numeric ? `${origin}/t/${numeric}.torrent` : "";
    if (!torrentUrl) return { list: [detailFromEntries(raw, title, "", [])], message: "详情页未找到种子下载地址" };
    const bytes = await fetchBinary(ctx, torrentUrl, {
      Referer: url,
      Accept: "application/x-bittorrent,application/octet-stream,*/*"
    }, 2e4);
    if (!bytes) return { list: [detailFromEntries(raw, title, "", [])], message: "种子文件下载失败" };
    const magnet = magnetFromTorrent(bytes);
    const entries = magnet ? [{ name: title || "磁力资源", url: magnet }] : [];
    return {
      list: [detailFromEntries(raw, title, "", entries)],
      ...magnet ? {} : { message: "种子文件中未找到有效 info 字典" }
    };
  } catch (e) {
    return { list: [], message: errorText2(e) };
  }
}
async function play14(_ctx, tok) {
  return directPlay(tok) ?? playMissing("磁力令牌无效");
}
var acgRip = { search: search14, detail: detail14, play: play14 };

// src/engine/sites/magnet/juhebd.ts
function stripScripts2(html) {
  return String(html ?? "").replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ");
}
function parseSearch4(html, base2) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of stripScripts2(html).matchAll(/<li\b[^>]*class=["'][^"']*\blist-item\b[^"']*["'][^>]*>([\s\S]*?)<\/li>/gi)) {
    const block = m[1] ?? "";
    let href = "";
    let title = "";
    for (const a of block.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      const attrs = tagAttrs(`<a ${a[1] ?? ""}>`);
      const h = (attrs.href ?? "").trim();
      if (!/^\/(?:mv|tv|acg)\/[A-Za-z0-9]+\/?(?:[?#].*)?$/i.test(h) && !/^https?:\/\/[^/]+\/(?:mv|tv|acg)\/[A-Za-z0-9]+\/?/i.test(h)) continue;
      href = h;
      title = cleanText(attrs.title ?? "") || cleanText(a[2] ?? "");
      if (title) break;
    }
    if (!href || !title) continue;
    const id = absoluteUrl2(base2, href);
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({ vod_id: id, vod_name: title });
  }
  return out;
}
function maxPage(html, pattern, fallback) {
  let max = fallback;
  for (const m of html.matchAll(pattern)) {
    const n = Number(m[1]);
    if (Number.isFinite(n) && n > max) max = n;
  }
  return max;
}
async function search15(ctx, wd, pg) {
  const kw = String(wd ?? "").trim();
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  if (!kw) return { page: pageNo, pagecount: 1, list: [] };
  const base2 = baseUrlOf(ctx);
  try {
    const path3 = pageNo > 1 ? `/q/index-----${pageNo}?k=${encodeURIComponent(kw)}` : `/q/?k=${encodeURIComponent(kw)}`;
    const page = await fetchHtml(ctx, path3, { referer: `${base2}/`, timeoutMs: 2e4 });
    const list = parseSearch4(page.html, page.base || originOfUrl2(base2) || base2);
    const pagecount = maxPage(page.html, /\/q\/index-----(\d+)/g, pageNo);
    return { page: pageNo, pagecount, list };
  } catch (e) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: errorText2(e) };
  }
}
async function detail15(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  const origin = originOfUrl2(baseUrlOf(ctx)) || baseUrlOf(ctx);
  let url = raw;
  if (/^https?:\/\//i.test(raw)) {
  } else if (raw.startsWith("/")) {
    url = absoluteUrl2(origin, raw);
  } else if (/^[A-Za-z0-9]+$/.test(raw)) {
    url = `${origin}/mv/${raw}`;
  } else {
    url = absoluteUrl2(origin, raw);
  }
  try {
    const page = await fetchHtml(ctx, url, { referer: `${origin}/`, timeoutMs: 2e4 });
    const html = page.html;
    const pageOrigin = originOfUrl2(page.finalUrl || url) || origin;
    const title = cleanText(firstMatch(/<title[^>]*>([\s\S]*?)<\/title>/i, html)).replace(/\s*[-–—|]\s*BD影视(?:分享|聚合).*$/i, "").trim();
    const picTag = firstMatch(/<a\b[^>]*class=["'][^"']*\bvideopic\b[^"']*["'][^>]*>[\s\S]*?(<img\b[^>]*>)/i, html);
    const picRaw = (picTag ? tagAttrs(picTag).src : "") || metaContent2(html, "og:image");
    const pic = picRaw ? absoluteUrl2(page.base || pageOrigin, picRaw) : "";
    let resUrl = firstMatch(/querySelector\(\s*["']#res["']\s*\)\.href\s*=\s*["']([^"']+)["']/i, html);
    if (!resUrl) {
      const resTag = firstMatch(/(<a\b[^>]*\bid=["']res["'][^>]*>)/i, html);
      resUrl = resTag ? tagAttrs(resTag).href ?? "" : "";
    }
    resUrl = resUrl ? absoluteUrl2(page.base || pageOrigin, resUrl) : "";
    const token = firstMatch(/\/r\?([A-Za-z0-9]+)(?:[=&#]|$)/i, resUrl) || firstMatch(/\/(?:mv|tv|acg)\/([A-Za-z0-9]+)/i, url);
    if (!token) return { list: [detailFromEntries(raw, title, pic, [])], message: "详情页未找到资源令牌" };
    const apiOrigin = originOfUrl2(resUrl) || "https://res.juhebd.com";
    const api = await fetchHtml(ctx, `${apiOrigin}/api/rl?id=${encodeURIComponent(token)}`, {
      referer: resUrl || `${origin}/`,
      headers: { Accept: "application/json, text/plain, */*" },
      timeoutMs: 2e4
    });
    let payload;
    try {
      payload = JSON.parse(api.html);
    } catch {
      return { list: [detailFromEntries(raw, title, pic, [])], message: "资源接口返回非 JSON" };
    }
    if (payload.code !== 200 || typeof payload.data !== "string" || !payload.data) {
      return { list: [detailFromEntries(raw, title, pic, [])], message: `资源接口：${String(payload.msg ?? payload.code ?? "无数据")}` };
    }
    let rows = [];
    try {
      const parsed = JSON.parse(b64decode(payload.data));
      if (Array.isArray(parsed)) rows = parsed;
    } catch {
      return { list: [detailFromEntries(raw, title, pic, [])], message: "资源列表解码失败" };
    }
    const entries = [];
    const seen = /* @__PURE__ */ new Set();
    for (const row of rows) {
      if (String(row?.type ?? "").toLowerCase() !== "magnet") continue;
      const magnet = normalizeMagnet(String(row?.url ?? ""));
      const key = magnetKey(magnet);
      if (!/^magnet:\?/i.test(magnet) || !key || seen.has(key)) continue;
      seen.add(key);
      const fname = cleanText(String(row?.filename ?? ""));
      const ver = cleanText(String(row?.version ?? ""));
      entries.push({ name: [fname, ver ? `[${ver}]` : ""].filter(Boolean).join(" ") || "磁力资源", url: magnet });
    }
    const vod = detailFromEntries(raw, title, pic, entries);
    return { list: [vod], ...entries.length ? {} : { message: "资源列表无磁力条目" } };
  } catch (e) {
    return { list: [], message: errorText2(e) };
  }
}
async function play15(_ctx, tok) {
  return directPlay(tok) ?? playMissing("磁力令牌无效");
}
var juhebd = { search: search15, detail: detail15, play: play15 };

// src/engine/sites/magnet/ainunu.ts
init_net();

// src/engine/sites/magnet/gbk.ts
var SLOTS = 126 * 191;
var TABLE_B64 = "Ak4ETgVOBk4PThJOF04fTiBOIU4jTiZOKU4uTi9OMU4zTjVON048TkBOQU5CTkRORk5KTlFOVU5XTlpOW05iTmNOZE5lTmdOaE5qTmtObE5tTm5Ob05yTnROdU52TndOeE55TnpOe058Tn1Of06AToFOgk6DToROhU6HTopOkE6WTpdOmU6cTp1Onk6jTqpOr06wTrFOtE62TrdOuE65TrxOvU6+TshOzE7PTtBO0k7aTttO3E7gTuJO5k7nTulO7U7uTu9O8U70TvhO+U76TvxO/k4ATwJPA08ETwVPBk8HTwhPC08MTxJPE08UTxVPFk8cTx1PIU8jTyhPKU8sTy1PLk8xTzNPNU83TzlPO08+Tz9PQE9BT0JPRE9FT0dPSE9JT0pPS09MT1JPVE9WT2FPYk9mT2hPak9rT21Pbk9xT3JPdU93T3hPeU96T31PgE+BT4JPhU+GT4dPik+MT45PkE+ST5NPlU+WT5hPmU+aT5xPnk+fT6FPok8AAKRPq0+tT7BPsU+yT7NPtE+2T7dPuE+5T7pPu0+8T71Pvk/AT8FPwk/GT8dPyE/JT8tPzE/NT9JP00/UT9VP1k/ZT9tP4E/iT+RP5U/nT+tP7E/wT/JP9E/1T/ZP90/5T/tP/E/9T/9PAFABUAJQA1AEUAVQBlAHUAhQCVAKUAtQDlAQUBFQE1AVUBZQF1AbUB1QHlAgUCJQI1AkUCdQK1AvUDBQMVAyUDNQNFA1UDZQN1A4UDlQO1A9UD9QQFBBUEJQRFBFUEZQSVBKUEtQTVBQUFFQUlBTUFRQVlBXUFhQWVBbUF1QXlBfUGBQYVBiUGNQZFBmUGdQaFBpUGpQa1BtUG5Qb1BwUHFQclBzUHRQdVB4UHlQelB8UH1QgVCCUINQhFCGUIdQiVCKUItQjFCOUI9QkFCRUJJQk1CUUJVQllCXUJhQmVCaUJtQnFCdUJ5Qn1CgUKFQolCkUKZQqlCrUK1QrlCvULBQsVCzULRQtVC2ULdQuFC5ULxQAAC9UL5Qv1DAUMFQwlDDUMRQxVDGUMdQyFDJUMpQy1DMUM1QzlDQUNFQ0lDTUNRQ1VDXUNhQ2VDbUNxQ3VDeUN9Q4FDhUOJQ41DkUOVQ6FDpUOpQ61DvUPBQ8VDyUPRQ9lD3UPhQ+VD6UPxQ/VD+UP9QAFEBUQJRA1EEUQVRCFEJUQpRDFENUQ5RD1EQURFRE1EUURVRFlEXURhRGVEaURtRHFEdUR5RH1EgUSJRI1EkUSVRJlEnUShRKVEqUStRLFEtUS5RL1EwUTFRMlEzUTRRNVE2UTdROFE5UTpRO1E8UT1RPlFCUUdRSlFMUU5RT1FQUVJRU1FXUVhRWVFbUV1RXlFfUWBRYVFjUWRRZlFnUWlRalFvUXJRelF+UX9Rg1GEUYZRh1GKUYtRjlGPUZBRkVGTUZRRmFGaUZ1RnlGfUaFRo1GmUadRqFGpUapRrVGuUbRRuFG5UbpRvlG/UcFRwlHDUcVRyFHKUc1RzlHQUdJR01HUUdVR1lHXUQAA2FHZUdpR3FHeUd9R4lHjUeVR5lHnUehR6VHqUexR7lHxUfJR9FH3Uf5RBFIFUglSC1IMUg9SEFITUhRSFVIcUh5SH1IhUiJSI1IlUiZSJ1IqUixSL1IxUjJSNFI1UjxSPlJEUkVSRlJHUkhSSVJLUk5ST1JSUlNSVVJXUlhSWVJaUltSXVJfUmBSYlJjUmRSZlJoUmtSbFJtUm5ScFJxUnNSdFJ1UnZSd1J4UnlSelJ7UnxSflKAUoNShFKFUoZSh1KJUopSi1KMUo1SjlKPUpFSklKUUpVSllKXUphSmVKaUpxSpFKlUqZSp1KuUq9SsFK0UrVStlK3UrhSuVK6UrtSvFK9UsBSwVLCUsRSxVLGUshSylLMUs1SzlLPUtFS01LUUtVS11LZUtpS21LcUt1S3lLgUuFS4lLjUuVS5lLnUuhS6VLqUutS7FLtUu5S71LxUvJS81L0UvVS9lL3UvhS+1L8Uv1SAVMCUwNTBFMHUwlTClMLUwxTDlMAABFTElMTUxRTGFMbUxxTHlMfUyJTJFMlUydTKFMpUytTLFMtUy9TMFMxUzJTM1M0UzVTNlM3UzhTPFM9U0BTQlNEU0ZTS1NMU01TUFNUU1hTWVNbU11TZVNoU2pTbFNtU3JTdlN5U3tTfFN9U35TgFOBU4NTh1OIU4pTjlOPU5BTkVOSU5NTlFOWU5dTmVObU5xTnlOgU6FTpFOnU6pTq1OsU61Tr1OwU7FTslOzU7RTtVO3U7hTuVO6U7xTvVO+U8BTw1PEU8VTxlPHU85Tz1PQU9JT01PVU9pT3FPdU95T4VPiU+dT9FP6U/5T/1MAVAJUBVQHVAtUFFQYVBlUGlQcVCJUJFQlVCpUMFQzVDZUN1Q6VD1UP1RBVEJURFRFVEdUSVRMVE1UTlRPVFFUWlRdVF5UX1RgVGFUY1RlVGdUaVRqVGtUbFRtVG5Ub1RwVHRUeVR6VH5Uf1SBVINUhVSHVIhUiVSKVI1UkVSTVJdUmFScVJ5Un1SgVKFUAACiVKVUrlSwVLJUtVS2VLdUuVS6VLxUvlTDVMVUylTLVNZU2FTbVOBU4VTiVONU5FTrVOxU71TwVPFU9FT1VPZU91T4VPlU+1T+VABVAlUDVQRVBVUIVQpVC1UMVQ1VDlUSVRNVFVUWVRdVGFUZVRpVHFUdVR5VH1UhVSVVJlUoVSlVK1UtVTJVNFU1VTZVOFU5VTpVO1U9VUBVQlVFVUdVSFVLVUxVTVVOVU9VUVVSVVNVVFVXVVhVWVVaVVtVXVVeVV9VYFViVWNVaFVpVWtVb1VwVXFVclVzVXRVeVV6VX1Vf1WFVYZVjFWNVY5VkFWSVZNVlVWWVZdVmlWbVZ5VoFWhVaJVo1WkVaVVplWoValVqlWrVaxVrVWuVa9VsFWyVbRVtlW4VbpVvFW/VcBVwVXCVcNVxlXHVchVylXLVc5Vz1XQVdVV11XYVdlV2lXbVd5V4FXiVedV6VXtVe5V8FXxVfRV9lX4VflV+lX7VfxV/1UCVgNWBFYFVgAABlYHVgpWC1YNVhBWEVYSVhNWFFYVVhZWF1YZVhpWHFYdViBWIVYiViVWJlYoVilWKlYrVi5WL1YwVjNWNVY3VjhWOlY8Vj1WPlZAVkFWQlZDVkRWRVZGVkdWSFZJVkpWS1ZPVlBWUVZSVlNWVVZWVlpWW1ZdVl5WX1ZgVmFWY1ZlVmZWZ1ZtVm5Wb1ZwVnJWc1Z0VnVWd1Z4VnlWelZ9Vn5Wf1aAVoFWglaDVoRWh1aIVolWilaLVoxWjVaQVpFWklaUVpVWllaXVphWmVaaVptWnFadVp5Wn1agVqFWolakVqVWplanVqhWqVaqVqtWrFatVq5WsFaxVrJWs1a0VrVWtla4VrlWula7Vr1Wvla/VsBWwVbCVsNWxFbFVsZWx1bIVslWy1bMVs1WzlbPVtBW0VbSVtNW1VbWVthW2VbcVuNW5VbmVudW6FbpVupW7FbuVu9W8lbzVvZW91b4VvtW/FYAVwFXAlcFVwdXC1cMVw1XDlcPVxBXEVcAABJXE1cUVxVXFlcXVxhXGVcaVxtXHVceVyBXIVciVyRXJVcmVydXK1cxVzJXNFc1VzZXN1c4VzxXPVc/V0FXQ1dEV0VXRldIV0lXS1dSV1NXVFdVV1ZXWFdZV2JXY1dlV2dXbFduV3BXcVdyV3RXdVd4V3lXeld9V35Xf1eAV4FXh1eIV4lXileNV45Xj1eQV5FXlFeVV5ZXl1eYV5lXmlecV51XnlefV6VXqFeqV6xXr1ewV7FXs1e1V7ZXt1e5V7pXu1e8V71Xvle/V8BXwVfEV8VXxlfHV8hXyVfKV8xXzVfQV9FX01fWV9dX21fcV95X4VfiV+NX5VfmV+dX6FfpV+pX61fsV+5X8FfxV/JX81f1V/ZX91f7V/xX/lf/VwFYA1gEWAVYCFgJWApYDFgOWA9YEFgSWBNYFFgWWBdYGFgaWBtYHFgdWB9YIlgjWCVYJlgnWChYKVgrWCxYLVguWC9YMVgyWDNYNFg2WDdYOFg5WDpYO1g8WD1YAAA+WD9YQFhBWEJYQ1hFWEZYR1hIWElYSlhLWE5YT1hQWFJYU1hVWFZYV1hZWFpYW1hcWF1YX1hgWGFYYlhjWGRYZlhnWGhYaVhqWG1YblhvWHBYcVhyWHNYdFh1WHZYd1h4WHlYelh7WHxYfVh/WIJYhFiGWIdYiFiKWItYjFiNWI5Yj1iQWJFYlFiVWJZYl1iYWJtYnFidWKBYoViiWKNYpFilWKZYp1iqWKtYrFitWK5Yr1iwWLFYslizWLRYtVi2WLdYuFi5WLpYu1i9WL5Yv1jAWMJYw1jEWMZYx1jIWMlYyljLWMxYzVjOWM9Y0FjSWNNY1FjWWNdY2FjZWNpY21jcWN1Y3ljfWOBY4VjiWONY5VjmWOdY6FjpWOpY7VjvWPFY8lj0WPVY91j4WPpY+1j8WP1Y/lj/WABZAVkDWQVZBlkIWQlZClkLWQxZDlkQWRFZElkTWRdZGFkbWR1ZHlkgWSFZIlkjWSZZKFksWTBZMlkzWTVZNlk7WQAAPVk+WT9ZQFlDWUVZRllKWUxZTVlQWVJZU1lZWVtZXFldWV5ZX1lhWWNZZFlmWWdZaFlpWWpZa1lsWW1ZbllvWXBZcVlyWXVZd1l6WXtZfFl+WX9ZgFmFWYlZi1mMWY5Zj1mQWZFZlFmVWZhZmlmbWZxZnVmfWaBZoVmiWaZZp1msWa1ZsFmxWbNZtFm1WbZZt1m4WbpZvFm9Wb9ZwFnBWcJZw1nEWcVZx1nIWclZzFnNWc5Zz1nVWdZZ2VnbWd5Z31ngWeFZ4lnkWeZZ51npWepZ61ntWe5Z71nwWfFZ8lnzWfRZ9Vn2WfdZ+Fn6WfxZ/Vn+WQBaAloKWgtaDVoOWg9aEFoSWhRaFVoWWhdaGVoaWhtaHVoeWiFaIlokWiZaJ1ooWipaK1osWi1aLlovWjBaM1o1WjdaOFo5WjpaO1o9Wj5aP1pBWkJaQ1pEWkVaR1pIWktaTFpNWk5aT1pQWlFaUlpTWlRaVlpXWlhaWVpbWlxaXVpeWl9aYFoAAGFaY1pkWmVaZlpoWmlaa1psWm1ablpvWnBacVpyWnNaeFp5WntafFp9Wn5agFqBWoJag1qEWoVahlqHWohaiVqKWotajFqNWo5aj1qQWpFak1qUWpVallqXWphamVqcWp1anlqfWqBaoVqiWqNapFqlWqZap1qoWqlaq1qsWq1arlqvWrBasVq0WrZat1q5Wrpau1q8Wr1av1rAWsNaxFrFWsZax1rIWspay1rNWs5az1rQWtFa01rVWtda2VraWtta3VreWt9a4lrkWuVa51roWupa7FrtWu5a71rwWvJa81r0WvVa9lr3Wvha+Vr6Wvta/Fr9Wv5a/1oAWwFbAlsDWwRbBVsGWwdbCFsKWwtbDFsNWw5bD1sQWxFbElsTWxRbFVsYWxlbGlsbWxxbHVseWx9bIFshWyJbI1skWyVbJlsnWyhbKVsqWytbLFstWy5bL1swWzFbM1s1WzZbOFs5WzpbO1s8Wz1bPls/W0FbQltDW0RbRVtGW0dbAABIW0lbSltLW0xbTVtOW09bUltWW15bYFthW2dbaFtrW21bbltvW3JbdFt2W3dbeFt5W3tbfFt+W39bgluGW4pbjVuOW5BbkVuSW5RbllufW6dbqFupW6xbrVuuW69bsVuyW7dbulu7W7xbwFvBW8NbyFvJW8pby1vNW85bz1vRW9Rb1VvWW9db2FvZW9pb21vcW+Bb4lvjW+Zb51vpW+pb61vsW+1b71vxW/Jb81v0W/Vb9lv3W/1b/lsAXAJcA1wFXAdcCFwLXAxcDVwOXBBcElwTXBdcGVwbXB5cH1wgXCFcI1wmXChcKVwqXCtcLVwuXC9cMFwyXDNcNVw2XDdcQ1xEXEZcR1xMXE1cUlxTXFRcVlxXXFhcWlxbXFxcXVxfXGJcZFxnXGhcaVxqXGtcbFxtXHBcclxzXHRcdVx2XHdceFx7XHxcfVx+XIBcg1yEXIVchlyHXIlcilyLXI5cj1ySXJNclVydXJ5cn1ygXKFcpFylXKZcp1yoXAAAqlyuXK9csFyyXLRctly5XLpcu1y8XL5cwFzCXMNcxVzGXMdcyFzJXMpczFzNXM5cz1zQXNFc01zUXNVc1lzXXNhc2lzbXNxc3VzeXN9c4FziXONc51zpXOtc7FzuXO9c8VzyXPNc9Fz1XPZc91z4XPlc+lz8XP1c/lz/XABdAV0EXQVdCF0JXQpdC10MXQ1dD10QXRFdEl0TXRVdF10YXRldGl0cXR1dH10gXSFdIl0jXSVdKF0qXStdLF0vXTBdMV0yXTNdNV02XTddOF05XTpdO108XT9dQF1BXUJdQ11EXUVdRl1IXUldTV1OXU9dUF1RXVJdU11UXVVdVl1XXVldWl1cXV5dX11gXWFdYl1jXWRdZV1mXWddaF1qXW1dbl1wXXFdcl1zXXVddl13XXhdeV16XXtdfF19XX5df12AXYFdg12EXYVdhl2HXYhdiV2KXYtdjF2NXY5dj12QXZFdkl2TXZRdlV2WXZddmF2aXZtdnF2eXZ9doF0AAKFdol2jXaRdpV2mXaddqF2pXapdq12sXa1drl2vXbBdsV2yXbNdtF21XbZduF25Xbpdu128Xb1dvl2/XcBdwV3CXcNdxF3GXcddyF3JXcpdy13MXc5dz13QXdFd0l3TXdRd1V3WXddd2F3ZXdpd3F3fXeBd413kXepd7F3tXfBd9V32Xfhd+V36Xftd/F3/XQBeBF4HXgleCl4LXg1eDl4SXhNeF14eXh9eIF4hXiJeI14kXiVeKF4pXipeK14sXi9eMF4yXjNeNF41XjZeOV46Xj5eP15AXkFeQ15GXkdeSF5JXkpeS15NXk5eT15QXlFeUl5TXlZeV15YXlleWl5cXl1eX15gXmNeZF5lXmZeZ15oXmleal5rXmxebV5uXm9ecF5xXnVed155Xn5egV6CXoNehV6IXolejF6NXo5ekl6YXptenV6hXqJeo16kXqheqV6qXqterF6uXq9esF6xXrJetF66XrtevF69Xr9ewF7BXsJew17EXsVeAADGXsdeyF7LXsxezV7OXs9e0F7UXtVe117YXtle2l7cXt1e3l7fXuBe4V7iXuNe5F7lXuZe517pXute7F7tXu5e717wXvFe8l7zXvVe+F75Xvte/F79XgVfBl8HXwlfDF8NXw5fEF8SXxRfFl8ZXxpfHF8dXx5fIV8iXyNfJF8oXytfLF8uXzBfMl8zXzRfNV82XzdfOF87Xz1fPl8/X0FfQl9DX0RfRV9GX0dfSF9JX0pfS19MX01fTl9PX1FfVF9ZX1pfW19cX15fX19gX2NfZV9nX2hfa19uX29fcl90X3Vfdl94X3pffV9+X39fg1+GX41fjl+PX5Ffk1+UX5Zfml+bX51fnl+fX6Bfol+jX6RfpV+mX6dfqV+rX6xfr1+wX7Ffsl+zX7Rftl+4X7lful+7X75fv1/AX8Ffwl/HX8hfyl/LX85f01/UX9Vf2l/bX9xf3l/fX+Jf41/lX+Zf6F/pX+xf71/wX/Jf81/0X/Zf91/5X/pf/F8HYAAACGAJYAtgDGAQYBFgE2AXYBhgGmAeYB9gImAjYCRgLGAtYC5gMGAxYDJgM2A0YDZgN2A4YDlgOmA9YD5gQGBEYEVgRmBHYEhgSWBKYExgTmBPYFFgU2BUYFZgV2BYYFtgXGBeYF9gYGBhYGVgZmBuYHFgcmB0YHVgd2B+YIBggWCCYIVghmCHYIhgimCLYI5gj2CQYJFgk2CVYJdgmGCZYJxgnmChYKJgpGClYKdgqWCqYK5gsGCzYLVgtmC3YLlgumC9YL5gv2DAYMFgwmDDYMRgx2DIYMlgzGDNYM5gz2DQYNJg02DUYNZg12DZYNtg3mDhYOJg42DkYOVg6mDxYPJg9WD3YPhg+2D8YP1g/mD/YAJhA2EEYQVhB2EKYQthDGEQYRFhEmETYRRhFmEXYRhhGWEbYRxhHWEeYSFhImElYShhKWEqYSxhLWEuYS9hMGExYTJhM2E0YTVhNmE3YThhOWE6YTthPGE9YT5hQGFBYUJhQ2FEYUVhRmEAAEdhSWFLYU1hT2FQYVJhU2FUYVZhV2FYYVlhWmFbYVxhXmFfYWBhYWFjYWRhZWFmYWlhamFrYWxhbWFuYW9hcWFyYXNhdGF2YXhheWF6YXthfGF9YX5hf2GAYYFhgmGDYYRhhWGGYYdhiGGJYYphjGGNYY9hkGGRYZJhk2GVYZZhl2GYYZlhmmGbYZxhnmGfYaBhoWGiYaNhpGGlYaZhqmGrYa1hrmGvYbBhsWGyYbNhtGG1YbZhuGG5Ybphu2G8Yb1hv2HAYcFhw2HEYcVhxmHHYclhzGHNYc5hz2HQYdNh1WHWYddh2GHZYdph22HcYd1h3mHfYeBh4WHiYeNh5GHlYedh6GHpYeph62HsYe1h7mHvYfBh8WHyYfNh9GH2Yfdh+GH5Yfph+2H8Yf1h/mEAYgFiAmIDYgRiBWIHYgliE2IUYhliHGIdYh5iIGIjYiZiJ2IoYiliK2ItYi9iMGIxYjJiNWI2YjhiOWI6YjtiPGJCYkRiRWJGYkpiAABPYlBiVWJWYldiWWJaYlxiXWJeYl9iYGJhYmJiZGJlYmhicWJyYnRidWJ3YnhiemJ7Yn1igWKCYoNihWKGYodiiGKLYoxijWKOYo9ikGKUYplinGKdYp5io2KmYqdiqWKqYq1irmKvYrBismKzYrRitmK3YrhiumK+YsBiwWLDYstiz2LRYtVi3WLeYuBi4WLkYupi62LwYvJi9WL4Yvli+mL7YgBjA2MEYwVjBmMKYwtjDGMNYw9jEGMSYxNjFGMVYxdjGGMZYxxjJmMnYyljLGMtYy5jMGMxYzNjNGM1YzZjN2M4YztjPGM+Yz9jQGNBY0RjR2NIY0pjUWNSY1NjVGNWY1djWGNZY1pjW2NcY11jYGNkY2VjZmNoY2pja2NsY29jcGNyY3NjdGN1Y3hjeWN8Y31jfmN/Y4Fjg2OEY4VjhmOLY41jkWOTY5RjlWOXY5ljmmObY5xjnWOeY59joWOkY6Zjq2OvY7FjsmO1Y7ZjuWO7Y71jv2PAYwAAwWPCY8NjxWPHY8hjymPLY8xj0WPTY9Rj1WPXY9hj2WPaY9tj3GPdY99j4mPkY+Vj5mPnY+hj62PsY+5j72PwY/Fj82P1Y/dj+WP6Y/tj/GP+YwNkBGQGZAdkCGQJZApkDWQOZBFkEmQVZBZkF2QYZBlkGmQdZB9kImQjZCRkJWQnZChkKWQrZC5kL2QwZDFkMmQzZDVkNmQ3ZDhkOWQ7ZDxkPmRAZEJkQ2RJZEtkTGRNZE5kT2RQZFFkU2RVZFZkV2RZZFpkW2RcZF1kX2RgZGFkYmRjZGRkZWRmZGhkamRrZGxkbmRvZHBkcWRyZHNkdGR1ZHZkd2R7ZHxkfWR+ZH9kgGSBZINkhmSIZIlkimSLZIxkjWSOZI9kkGSTZJRkl2SYZJpkm2ScZJ1kn2SgZKFkomSjZKVkpmSnZKhkqmSrZK9ksWSyZLNktGS2ZLlku2S9ZL5kv2TBZMNkxGTGZMdkyGTJZMpky2TMZM9k0WTTZNRk1WTWZNlk2mQAANtk3GTdZN9k4GThZONk5WTnZOhk6WTqZOtk7GTtZO5k72TwZPFk8mTzZPRk9WT2ZPdk+GT5ZPpk+2T8ZP1k/mT/ZAFlAmUDZQRlBWUGZQdlCGUKZQtlDGUNZQ5lD2UQZRFlE2UUZRVlFmUXZRllGmUbZRxlHWUeZR9lIGUhZSJlI2UkZSZlJ2UoZSllKmUsZS1lMGUxZTJlM2U3ZTplPGU9ZUBlQWVCZUNlRGVGZUdlSmVLZU1lTmVQZVJlU2VUZVdlWGVaZVxlX2VgZWFlZGVlZWdlaGVpZWplbWVuZW9lcWVzZXVldmV4ZXllemV7ZXxlfWV+ZX9lgGWBZYJlg2WEZYVlhmWIZYllimWNZY5lj2WSZZRllWWWZZhlmmWdZZ5loGWiZaNlpmWoZaplrGWuZbFlsmWzZbRltWW2ZbdluGW6ZbtlvmW/ZcBlwmXHZchlyWXKZc1l0GXRZdNl1GXVZdhl2WXaZdtl3GXdZd5l32XhZeNl5GXqZetlAADyZfNl9GX1Zfhl+WX7Zfxl/WX+Zf9lAWYEZgVmB2YIZglmC2YNZhBmEWYSZhZmF2YYZhpmG2YcZh5mIWYiZiNmJGYmZilmKmYrZixmLmYwZjJmM2Y3ZjhmOWY6ZjtmPWY/ZkBmQmZEZkVmRmZHZkhmSWZKZk1mTmZQZlFmWGZZZltmXGZdZl5mYGZiZmNmZWZnZmlmamZrZmxmbWZxZnJmc2Z1ZnhmeWZ7ZnxmfWZ/ZoBmgWaDZoVmhmaIZolmimaLZo1mjmaPZpBmkmaTZpRmlWaYZplmmmabZpxmnmafZqBmoWaiZqNmpGalZqZmqWaqZqtmrGatZq9msGaxZrJms2a1ZrZmt2a4Zrpmu2a8Zr1mv2bAZsFmwmbDZsRmxWbGZsdmyGbJZspmy2bMZs1mzmbPZtBm0WbSZtNm1GbVZtZm12bYZtpm3mbfZuBm4WbiZuNm5GblZudm6GbqZutm7GbtZu5m72bxZvVm9mb4Zvpm+2b9ZgFnAmcDZwAABGcFZwZnB2cMZw5nD2cRZxJnE2cWZxhnGWcaZxxnHmcgZyFnImcjZyRnJWcnZylnLmcwZzJnM2c2ZzdnOGc5ZztnPGc+Zz9nQWdEZ0VnR2dKZ0tnTWdSZ1RnVWdXZ1hnWWdaZ1tnXWdiZ2NnZGdmZ2dna2dsZ25ncWd0Z3ZneGd5Z3pne2d9Z4BngmeDZ4VnhmeIZ4pnjGeNZ45nj2eRZ5Jnk2eUZ5ZnmWebZ59noGehZ6RnpmepZ6xnrmexZ7JntGe5Z7pnu2e8Z71nvme/Z8BnwmfFZ8Znx2fIZ8lnymfLZ8xnzWfOZ9Vn1mfXZ9tn32fhZ+Nn5GfmZ+dn6GfqZ+tn7WfuZ/Jn9Wf2Z/dn+Gf5Z/pn+2f8Z/5nAWgCaANoBGgGaA1oEGgSaBRoFWgYaBloGmgbaBxoHmgfaCBoImgjaCRoJWgmaCdoKGgraCxoLWguaC9oMGgxaDRoNWg2aDpoO2g/aEdoS2hNaE9oUmhWaFdoWGhZaFpoW2gAAFxoXWheaF9oamhsaG1obmhvaHBocWhyaHNodWh4aHloemh7aHxofWh+aH9ogGiCaIRoh2iIaIloimiLaIxojWiOaJBokWiSaJRolWiWaJhomWiaaJtonGidaJ5on2igaKFoo2ikaKVoqWiqaKtorGiuaLFosmi0aLZot2i4aLloumi7aLxovWi+aL9owWjDaMRoxWjGaMdoyGjKaMxozmjPaNBo0WjTaNRo1mjXaNlo22jcaN1o3mjfaOFo4mjkaOVo5mjnaOho6WjqaOto7GjtaO9o8mjzaPRo9mj3aPho+2j9aP5o/2gAaQJpA2kEaQZpB2kIaQlpCmkMaQ9pEWkTaRRpFWkWaRdpGGkZaRppG2kcaR1pHmkhaSJpI2klaSZpJ2koaSlpKmkraSxpLmkvaTFpMmkzaTVpNmk3aThpOmk7aTxpPmlAaUFpQ2lEaUVpRmlHaUhpSWlKaUtpTGlNaU5pT2lQaVFpUmlTaVVpVmlYaVlpW2lcaV9pAABhaWJpZGllaWdpaGlpaWppbGltaW9pcGlyaXNpdGl1aXZpeml7aX1pfml/aYFpg2mFaYppi2mMaY5pj2mQaZFpkmmTaZZpl2mZaZppnWmeaZ9poGmhaaJpo2mkaaVppmmpaapprGmuaa9psGmyabNptWm2abhpuWm6abxpvWm+ab9pwGnCacNpxGnFacZpx2nIaclpy2nNac9p0WnSadNp1WnWaddp2GnZadpp3Gndad5p4WniaeNp5GnlaeZp52noaelp6mnraexp7mnvafBp8WnzafRp9Wn2afdp+Gn5afpp+2n8af5pAGoBagJqA2oEagVqBmoHaghqCWoLagxqDWoOag9qEGoRahJqE2oUahVqFmoZahpqG2ocah1qHmogaiJqI2okaiVqJmonailqK2osai1qLmowajJqM2o0ajZqN2o4ajlqOmo7ajxqP2pAakFqQmpDakVqRmpIaklqSmpLakxqTWpOak9qUWpSalNqVGpValZqV2paagAAXGpdal5qX2pgamJqY2pkamZqZ2poamlqampramxqbWpuam9qcGpyanNqdGp1anZqd2p4anpqe2p9an5qf2qBaoJqg2qFaoZqh2qIaolqimqLaoxqjWqPapJqk2qUapVqlmqYaplqmmqbapxqnWqeap9qoWqiaqNqpGqlaqZqp2qoaqpqrWquaq9qsGqxarJqs2q0arVqtmq3arhquWq6artqvGq9ar5qv2rAasFqwmrDasRqxWrGasdqyGrJaspqy2rMas1qzmrPatBq0WrSatNq1GrVatZq12rYatlq2mrbatxq3Wreat9q4GrhauJq42rkauVq5mrnauhq6Wrqautq7Grtau5q72rwavFq8mrzavRq9Wr2avdq+Gr5avpq+2r8av1q/mr/agBrAWsCawNrBGsFawZrB2sIawlrCmsLawxrDWsOaw9rEGsRaxJrE2sUaxVrFmsXaxhrGWsaaxtrHGsdax5rH2slayZrKGspayprK2ssay1rLmsAAC9rMGsxazNrNGs1azZrOGs7azxrPWs/a0BrQWtCa0RrRWtIa0prS2tNa05rT2tQa1FrUmtTa1RrVWtWa1drWGtaa1trXGtda15rX2tga2FraGtpa2trbGtta25rb2twa3Frcmtza3RrdWt2a3dreGt6a31rfmt/a4BrhWuIa4xrjmuPa5BrkWuUa5Vrl2uYa5lrnGuda55rn2uga6Jro2uka6Vrpmuna6hrqWura6xrrWuua69rsGuxa7Jrtmu4a7lrumu7a7xrvWu+a8Brw2vEa8Zrx2vIa8lrymvMa85r0GvRa9hr2mvca91r3mvfa+Br4mvja+Rr5Wvma+dr6Gvpa+xr7Wvua/Br8Wvya/Rr9mv3a/hr+mv7a/xr/mv/awBsAWwCbANsBGwIbAlsCmwLbAxsDmwSbBdsHGwdbB5sIGwjbCVsK2wsbC1sMWwzbDZsN2w5bDpsO2w8bD5sP2xDbERsRWxIbEtsTGxNbE5sT2xRbFJsU2xWbFhsAABZbFpsYmxjbGVsZmxnbGtsbGxtbG5sb2xxbHNsdWx3bHhsemx7bHxsf2yAbIRsh2yKbItsjWyObJFskmyVbJZsl2yYbJpsnGydbJ5soGyibKhsrGyvbLBstGy1bLZst2y6bMBswWzCbMNsxmzHbMhsy2zNbM5sz2zRbNJs2GzZbNps3GzdbN9s5GzmbOds6WzsbO1s8mz0bPls/2wAbQJtA20FbQZtCG0JbQptDW0PbRBtEW0TbRRtFW0WbRhtHG0dbR9tIG0hbSJtI20kbSZtKG0pbSxtLW0vbTBtNG02bTdtOG06bT9tQG1CbURtSW1MbVBtVW1WbVdtWG1bbV1tX21hbWJtZG1lbWdtaG1rbWxtbW1wbXFtcm1zbXVtdm15bXpte219bX5tf22AbYFtg22EbYZth22KbYttjW2PbZBtkm2WbZdtmG2ZbZptnG2ibaVtrG2tbbBtsW2zbbRttm23bbltum27bbxtvW2+bcFtwm3DbchtyW3KbQAAzW3Obc9t0G3SbdNt1G3Vbddt2m3bbdxt323ibeNt5W3nbeht6W3qbe1t723wbfJt9G31bfZt+G36bf1t/m3/bQBuAW4CbgNuBG4GbgduCG4JbgtuD24SbhNuFW4YbhluG24cbh5uH24ibiZuJ24obipuLG4ubjBuMW4zbjVuNm43bjluO248bj1uPm4/bkBuQW5CbkVuRm5HbkhuSW5KbktuTG5PblBuUW5SblVuV25ZblpuXG5dbl5uYG5hbmJuY25kbmVuZm5nbmhuaW5qbmxubW5vbnBucW5ybnNudG51bnZud254bnluem57bnxufW6AboFugm6EboduiG6KbotujG6Nbo5ukW6SbpNulG6VbpZul26Zbppum26dbp5uoG6hbqNupG6mbqhuqW6rbqxurW6ubrBus261brhuuW68br5uv27AbsNuxG7FbsZuyG7JbspuzG7Nbs5u0G7SbtZu2G7Zbttu3G7dbuNu527qbutu7G7tbu5u724AAPBu8W7ybvNu9W72bvdu+G76bvtu/G79bv5u/24AbwFvA28EbwVvB28IbwpvC28Mbw1vDm8QbxFvEm8WbxdvGG8ZbxpvG28cbx1vHm8fbyFvIm8jbyVvJm8nbyhvLG8ubzBvMm80bzVvN284bzlvOm87bzxvPW8/b0BvQW9Cb0NvRG9Fb0hvSW9Kb0xvTm9Pb1BvUW9Sb1NvVG9Vb1ZvV29Zb1pvW29db19vYG9hb2NvZG9lb2dvaG9pb2pva29sb29vcG9xb3NvdW92b3dveW97b31vfm9/b4BvgW+Cb4NvhW+Gb4dvim+Lb49vkG+Rb5Jvk2+Ub5Vvlm+Xb5hvmW+ab5tvnW+eb59voG+ib6NvpG+lb6ZvqG+pb6pvq2+sb61vrm+vb7BvsW+yb7RvtW+3b7hvum+7b7xvvW++b79vwW/Db8RvxW/Gb8dvyG/Kb8tvzG/Nb85vz2/Qb9Nv1G/Vb9Zv12/Yb9lv2m/bb9xv3W/fb+Jv42/kb+VvAADmb+dv6G/pb+pv62/sb+1v8G/xb/Jv82/0b/Vv9m/3b/hv+W/6b/tv/G/9b/5v/28AcAFwAnADcARwBXAGcAdwCHAJcApwC3AMcA1wDnAPcBBwEnATcBRwFXAWcBdwGHAZcBxwHXAecB9wIHAhcCJwJHAlcCZwJ3AocClwKnArcCxwLXAucC9wMHAxcDJwM3A0cDZwN3A4cDpwO3A8cD1wPnA/cEBwQXBCcENwRHBFcEZwR3BIcElwSnBLcE1wTnBQcFFwUnBTcFRwVXBWcFdwWHBZcFpwW3BccF1wX3BgcGFwYnBjcGRwZXBmcGdwaHBpcGpwbnBxcHJwc3B0cHdweXB6cHtwfXCBcIJwg3CEcIZwh3CIcItwjHCNcI9wkHCRcJNwl3CYcJpwm3CecJ9woHChcKJwo3CkcKVwpnCncKhwqXCqcLBwsnC0cLVwtnC6cL5wv3DEcMVwxnDHcMlwy3DMcM1wznDPcNBw0XDScNNw1HDVcNZw13DacAAA3HDdcN5w4HDhcOJw43DlcOpw7nDwcPFw8nDzcPRw9XD2cPhw+nD7cPxw/nD/cABxAXECcQNxBHEFcQZxB3EIcQtxDHENcQ5xD3ERcRJxFHEXcRtxHHEdcR5xH3EgcSFxInEjcSRxJXEncShxKXEqcStxLHEtcS5xMnEzcTRxNXE3cThxOXE6cTtxPHE9cT5xP3FAcUFxQnFDcURxRnFHcUhxSXFLcU1xT3FQcVFxUnFTcVRxVXFWcVdxWHFZcVpxW3FdcV9xYHFhcWJxY3FlcWlxanFrcWxxbXFvcXBxcXF0cXVxdnF3cXlxe3F8cX5xf3GAcYFxgnGDcYVxhnGHcYhxiXGLcYxxjXGOcZBxkXGScZNxlXGWcZdxmnGbcZxxnXGecaFxonGjcaRxpXGmcadxqXGqcatxrXGuca9xsHGxcbJxtHG2cbdxuHG6cbtxvHG9cb5xv3HAccFxwnHEccVxxnHHcchxyXHKcctxzHHNcc9x0HHRcdJx03EAANZx13HYcdlx2nHbcdxx3XHecd9x4XHiceNx5HHmcehx6XHqcetx7HHtce9x8HHxcfJx83H0cfVx9nH3cfhx+nH7cfxx/XH+cf9xAHIBcgJyA3IEcgVyB3IIcglyCnILcgxyDXIOcg9yEHIRchJyE3IUchVyFnIXchhyGXIachtyHHIech9yIHIhciJyI3IkciVyJnIncilyK3Itci5yL3IycjNyNHI6cjxyPnJAckFyQnJDckRyRXJGcklySnJLck5yT3JQclFyU3JUclVyV3JYclpyXHJecmByY3JkcmVyaHJqcmtybHJtcnBycXJzcnRydnJ3cnhye3J8cn1ygnKDcoVyhnKHcohyiXKMco5ykHKRcpNylHKVcpZyl3KYcplymnKbcpxynXKecqByoXKicqNypHKlcqZyp3KocqlyqnKrcq5ysXKycrNytXK6crtyvHK9cr5yv3LAcsVyxnLHcslyynLLcsxyz3LRctNy1HLVctZy2HLacttyAADG5MfkyOTJ5Mrky+TM5M3kzuTP5NDk0eTS5NPk1OTV5Nbk1+TY5Nnk2uTb5Nzk3eTe5N/k4OTh5OLk4+Tk5OXk5uTn5Ojk6eTq5Ovk7OTt5O7k7+Tw5PHk8uTz5PTk9eT25Pfk+OT55Prk++T85P3k/uT/5ADlAeUC5QPlBOUF5QblB+UI5QnlCuUL5QzlDeUO5Q/lEOUR5RLlE+UU5RXlFuUX5RjlGeUa5RvlHOUd5R7lH+Ug5SHlIuUj5STlJeUAMAEwAjC3AMkCxwKoAAMwBTAUIF7/FiAmIBggGSAcIB0gFDAVMAgwCTAKMAswDDANMA4wDzAWMBcwEDARMLEA1wD3ADYiJyIoIhEiDyIqIikiCCI3IhoipSIlIiAiEiOZIisiLiJhIkwiSCI9Ih0iYCJuIm8iZCJlIh4iNSI0IkImQCawADIgMyADIQT/pADg/+H/MCCnABYhBiYFJsslzyXOJcclxiWhJaAlsyWyJTsgkiGQIZEhkyETMAAAJuUn5SjlKeUq5SvlLOUt5S7lL+Uw5THlMuUz5TTlNeU25TflOOU55TrlO+U85T3lPuU/5UDlQeVC5UPlROVF5UblR+VI5UnlSuVL5UzlTeVO5U/lUOVR5VLlU+VU5VXlVuVX5VjlWeVa5VvlXOVd5V7lX+Vg5WHlYuVj5WTlZeVm5WflaOVp5Wrla+Vs5W3lbuVv5XDlceVy5XPldOV15Xbld+V45XnleuV75XzlfeV+5X/lgOWB5YLlg+WE5YXlcCFxIXIhcyF0IXUhdiF3IXgheSFm52fnaOdp52rna+eIJIkkiiSLJIwkjSSOJI8kkCSRJJIkkySUJJUkliSXJJgkmSSaJJskdCR1JHYkdyR4JHkkeiR7JHwkfSR+JH8kgCSBJIIkgySEJIUkhiSHJGAkYSRiJGMkZCRlJGYkZyRoJGkkrCBt5yAyITIiMiMyJDIlMiYyJzIoMikybudv52AhYSFiIWMhZCFlIWYhZyFoIWkhaiFrIXDncecAAIblh+WI5YnliuWL5YzljeWO5Y/lkOWR5ZLlk+WU5ZXlluWX5ZjlmeWa5ZvlnOWd5Z7ln+Wg5aHlouWj5aTlpeWm5aflqOWp5arlq+Ws5a3lruWv5bDlseWy5bPltOW15bblt+W45bnluuW75bzlveW+5b/lwOXB5cLlw+XE5cXlxuXH5cjlyeXK5cvlzOXN5c7lz+XQ5dHl0uXT5dTl1eXW5dfl2OXZ5drl2+Xc5d3l3uXf5eDl4eXi5ePl5OUAMAH/Av8D/+X/Bf8G/wf/CP8J/wr/C/8M/w3/Dv8P/xD/Ef8S/xP/FP8V/xb/F/8Y/xn/Gv8b/xz/Hf8e/x//IP8h/yL/I/8k/yX/Jv8n/yj/Kf8q/yv/LP8t/y7/L/8w/zH/Mv8z/zT/Nf82/zf/OP85/zr/O/88/z3/Pv8//0D/Qf9C/0P/RP9F/0b/R/9I/0n/Sv9L/0z/Tf9O/0//UP9R/1L/U/9U/1X/Vv9X/1j/Wf9a/1v/XP9d/+P/AADm5efl6OXp5erl6+Xs5e3l7uXv5fDl8eXy5fPl9OX15fbl9+X45fnl+uX75fzl/eX+5f/lAOYB5gLmA+YE5gXmBuYH5gjmCeYK5gvmDOYN5g7mD+YQ5hHmEuYT5hTmFeYW5hfmGOYZ5hrmG+Yc5h3mHuYf5iDmIeYi5iPmJOYl5ibmJ+Yo5inmKuYr5izmLeYu5i/mMOYx5jLmM+Y05jXmNuY35jjmOeY65jvmPOY95j7mP+ZA5kHmQuZD5kTmReZBMEIwQzBEMEUwRjBHMEgwSTBKMEswTDBNME4wTzBQMFEwUjBTMFQwVTBWMFcwWDBZMFowWzBcMF0wXjBfMGAwYTBiMGMwZDBlMGYwZzBoMGkwajBrMGwwbTBuMG8wcDBxMHIwczB0MHUwdjB3MHgweTB6MHswfDB9MH4wfzCAMIEwgjCDMIQwhTCGMIcwiDCJMIowizCMMI0wjjCPMJAwkTCSMJMwcudz53Tnded253fneOd553rne+d85wAARuZH5kjmSeZK5kvmTOZN5k7mT+ZQ5lHmUuZT5lTmVeZW5lfmWOZZ5lrmW+Zc5l3mXuZf5mDmYeZi5mPmZOZl5mbmZ+Zo5mnmauZr5mzmbeZu5m/mcOZx5nLmc+Z05nXmduZ35njmeeZ65nvmfOZ95n7mf+aA5oHmguaD5oTmheaG5ofmiOaJ5ormi+aM5o3mjuaP5pDmkeaS5pPmlOaV5pbml+aY5pnmmuab5pzmneae5p/moOah5qLmo+ak5qXmoTCiMKMwpDClMKYwpzCoMKkwqjCrMKwwrTCuMK8wsDCxMLIwszC0MLUwtjC3MLgwuTC6MLswvDC9ML4wvzDAMMEwwjDDMMQwxTDGMMcwyDDJMMowyzDMMM0wzjDPMNAw0TDSMNMw1DDVMNYw1zDYMNkw2jDbMNww3TDeMN8w4DDhMOIw4zDkMOUw5jDnMOgw6TDqMOsw7DDtMO4w7zDwMPEw8jDzMPQw9TD2MH3nfud/54DngeeC54PnhOcAAKbmp+ao5qnmquar5qzmreau5q/msOax5rLms+a05rXmtua35rjmuea65rvmvOa95r7mv+bA5sHmwubD5sTmxebG5sfmyObJ5srmy+bM5s3mzubP5tDm0ebS5tPm1ObV5tbm1+bY5tnm2ubb5tzm3ebe5t/m4Obh5uLm4+bk5uXm5ubn5ujm6ebq5uvm7Obt5u7m7+bw5vHm8ubz5vTm9eb25vfm+Ob55vrm++b85v3m/ub/5gDnAecC5wPnBOcF55EDkgOTA5QDlQOWA5cDmAOZA5oDmwOcA50DngOfA6ADoQOjA6QDpQOmA6cDqAOpA4XnhueH54jnieeK54vnjOexA7IDswO0A7UDtgO3A7gDuQO6A7sDvAO9A74DvwPAA8EDwwPEA8UDxgPHA8gDyQMQ/hL+Ef4T/hT+Ff4W/jX+Nv45/jr+P/5A/j3+Pv5B/kL+Q/5E/hf+GP47/jz+N/44/jH+Gf4z/jT+l+eY55nnmueb55znneee55/nAAAG5wfnCOcJ5wrnC+cM5w3nDucP5xDnEecS5xPnFOcV5xbnF+cY5xnnGucb5xznHece5x/nIOch5yLnI+ck5yXnJucn5yjnKecq5yvnLOct5y7nL+cw5zHnMucz5zTnNec25zfnOOc55zrnO+c85z3nPuc/50DnQedC50PnROdF50bnR+dI50nnSudL50znTedO50/nUOdR51LnU+dU51XnVudX51jnWeda51vnXOdd517nX+dg52HnYudj52TnZecQBBEEEgQTBBQEFQQBBBYEFwQYBBkEGgQbBBwEHQQeBB8EIAQhBCIEIwQkBCUEJgQnBCgEKQQqBCsELAQtBC4ELwSg56Hnouej56Tnpeem56fnqOep56rnq+es563nrucwBDEEMgQzBDQENQRRBDYENwQ4BDkEOgQ7BDwEPQQ+BD8EQARBBEIEQwREBEUERgRHBEgESQRKBEsETARNBE4ETwSv57Dnseey57PntOe157bnt+e457nnuue75wAAygLLAtkCEyAVICUgNSAFIQkhliGXIZghmSEVIh8iIyJSImYiZyK/IlAlUSVSJVMlVCVVJVYlVyVYJVklWiVbJVwlXSVeJV8lYCVhJWIlYyVkJWUlZiVnJWglaSVqJWslbCVtJW4lbyVwJXElciVzJYElgiWDJYQlhSWGJYcliCWJJYoliyWMJY0ljiWPJZMllCWVJbwlvSXiJeMl5CXlJQkmlSISMB0wHjC8573nvue/58DnwefC58PnxOfF58bnAQHhAM4B4AATAekAGwHoACsB7QDQAewATQHzANIB8gBrAfoA1AH5ANYB2AHaAdwB/ADqAFECPx5EAUgB+QFhAsnnyufL58znBTEGMQcxCDEJMQoxCzEMMQ0xDjEPMRAxETESMRMxFDEVMRYxFzEYMRkxGjEbMRwxHTEeMR8xIDEhMSIxIzEkMSUxJjEnMSgxKTHN587nz+fQ59Hn0ufT59Tn1efW59fn2OfZ59rn2+fc593n3uff5+Dn4ecAACEwIjAjMCQwJTAmMCcwKDApMKMyjjOPM5wznTOeM6EzxDPOM9Ez0jPVMzD+4v/k/+LnISExMuPnECDk5+Xn5uf8MJswnDD9MP4wBjCdMJ4wSf5K/kv+TP5N/k7+T/5Q/lH+Uv5U/lX+Vv5X/ln+Wv5b/lz+Xf5e/l/+YP5h/mL+Y/5k/mX+Zv5o/mn+av5r/j4w8C/xL/Iv8y/0L/Uv9i/3L/gv+S/6L/svBzD05/Xn9uf35/jn+ef65/vn/Of95/7n/+cA6AAlASUCJQMlBCUFJQYlByUIJQklCiULJQwlDSUOJQ8lECURJRIlEyUUJRUlFiUXJRglGSUaJRslHCUdJR4lHyUgJSElIiUjJSQlJSUmJSclKCUpJSolKyUsJS0lLiUvJTAlMSUyJTMlNCU1JTYlNyU4JTklOiU7JTwlPSU+JT8lQCVBJUIlQyVEJUUlRiVHJUglSSVKJUslAegC6APoBOgF6AboB+gI6AnoCugL6AzoDegO6A/oAADcct1y33LicuNy5HLlcuZy53Lqcuty9XL2cvly/XL+cv9yAHMCcwRzBXMGcwdzCHMJcwtzDHMNcw9zEHMRcxJzFHMYcxlzGnMfcyBzI3MkcyZzJ3Mocy1zL3MwczJzM3M1czZzOnM7czxzPXNAc0FzQnNDc0RzRXNGc0dzSHNJc0pzS3NMc05zT3NRc1NzVHNVc1ZzWHNZc1pzW3Ncc11zXnNfc2FzYnNjc2RzZXNmc2dzaHNpc2pza3Nuc3BzcXMA4AHgAuAD4ATgBeAG4AfgCOAJ4ArgC+AM4A3gDuAP4BDgEeAS4BPgFOAV4BbgF+AY4BngGuAb4BzgHeAe4B/gIOAh4CLgI+Ak4CXgJuAn4CjgKeAq4CvgLOAt4C7gL+Aw4DHgMuAz4DTgNeA24DfgOOA54DrgO+A84D3gPuA/4EDgQeBC4EPgROBF4EbgR+BI4EngSuBL4EzgTeBO4E/gUOBR4FLgU+BU4FXgVuBX4FjgWeBa4FvgXOBd4AAAcnNzc3RzdXN2c3dzeHN5c3pze3N8c31zf3OAc4FzgnODc4VzhnOIc4pzjHONc49zkHOSc5NzlHOVc5dzmHOZc5pznHOdc55zoHOhc6NzpHOlc6Zzp3Ooc6pzrHOtc7FztHO1c7ZzuHO5c7xzvXO+c79zwXPDc8RzxXPGc8dzy3PMc85z0nPTc9Rz1XPWc9dz2HPac9tz3HPdc99z4XPic+Nz5HPmc+hz6nPrc+xz7nPvc/Bz8XPzc/Rz9XP2c/dzXuBf4GDgYeBi4GPgZOBl4GbgZ+Bo4GngauBr4GzgbeBu4G/gcOBx4HLgc+B04HXgduB34HjgeeB64HvgfOB94H7gf+CA4IHgguCD4ITgheCG4IfgiOCJ4Irgi+CM4I3gjuCP4JDgkeCS4JPglOCV4Jbgl+CY4JngmuCb4JzgneCe4J/goOCh4KLgo+Ck4KXgpuCn4KjgqeCq4KvgrOCt4K7gr+Cw4LHgsuCz4LTgteC24LfguOC54Lrgu+AAAPhz+XP6c/tz/HP9c/5z/3MAdAF0AnQEdAd0CHQLdAx0DXQOdBF0EnQTdBR0FXQWdBd0GHQZdBx0HXQedB90IHQhdCN0JHQndCl0K3QtdC90MXQydDd0OHQ5dDp0O3Q9dD50P3RAdEJ0Q3REdEV0RnRHdEh0SXRKdEt0THRNdE50T3RQdFF0UnRTdFR0VnRYdF10YHRhdGJ0Y3RkdGV0ZnRndGh0aXRqdGt0bHRudG90cXRydHN0dHR1dHh0eXR6dLzgveC+4L/gwODB4MLgw+DE4MXgxuDH4MjgyeDK4MvgzODN4M7gz+DQ4NHg0uDT4NTg1eDW4Nfg2ODZ4Nrg2+Dc4N3g3uDf4ODg4eDi4OPg5ODl4Obg5+Do4Ong6uDr4Ozg7eDu4O/g8ODx4PLg8+D04PXg9uD34Pjg+eD64Pvg/OD94P7g/+AA4QHhAuED4QThBeEG4QfhCOEJ4QrhC+EM4Q3hDuEP4RDhEeES4RPhFOEV4RbhF+EY4RnhAAB7dHx0fXR/dIJ0hHSFdIZ0iHSJdIp0jHSNdI90kXSSdJN0lHSVdJZ0l3SYdJl0mnSbdJ10n3SgdKF0onSjdKR0pXSmdKp0q3SsdK10rnSvdLB0sXSydLN0tHS1dLZ0t3S4dLl0u3S8dL10vnS/dMB0wXTCdMN0xHTFdMZ0x3TIdMl0ynTLdMx0zXTOdM900HTRdNN01HTVdNZ013TYdNl02nTbdN1033ThdOV053TodOl06nTrdOx07XTwdPF08nQa4RvhHOEd4R7hH+Eg4SHhIuEj4SThJeEm4SfhKOEp4SrhK+Es4S3hLuEv4TDhMeEy4TPhNOE14TbhN+E44TnhOuE74TzhPeE+4T/hQOFB4ULhQ+FE4UXhRuFH4UjhSeFK4UvhTOFN4U7hT+FQ4VHhUuFT4VThVeFW4VfhWOFZ4VrhW+Fc4V3hXuFf4WDhYeFi4WPhZOFl4WbhZ+Fo4WnhauFr4WzhbeFu4W/hcOFx4XLhc+F04XXhduF34QAA83T1dPh0+XT6dPt0/HT9dP50AHUBdQJ1A3UFdQZ1B3UIdQl1CnULdQx1DnUQdRJ1FHUVdRZ1F3UbdR11HnUgdSF1InUjdSR1JnUndSp1LnU0dTZ1OXU8dT11P3VBdUJ1Q3VEdUZ1R3VJdUp1TXVQdVF1UnVTdVV1VnVXdVh1XXVedV91YHVhdWJ1Y3VkdWd1aHVpdWt1bHVtdW51b3VwdXF1c3V1dXZ1d3V6dXt1fHV9dX51gHWBdYJ1hHWFdYd1eOF54Xrhe+F84X3hfuF/4YDhgeGC4YPhhOGF4Ybhh+GI4YnhiuGL4YzhjeGO4Y/hkOGR4ZLhk+GU4ZXhluGX4ZjhmeGa4ZvhnOGd4Z7hn+Gg4aHhouGj4aThpeGm4afhqOGp4arhq+Gs4a3hruGv4bDhseGy4bPhtOG14bbht+G44bnhuuG74bzhveG+4b/hwOHB4cLhw+HE4cXhxuHH4cjhyeHK4cvhzOHN4c7hz+HQ4dHh0uHT4dTh1eEAAIh1iXWKdYx1jXWOdZB1k3WVdZh1m3WcdZ51onWmdad1qHWpdap1rXW2dbd1unW7db91wHXBdcZ1y3XMdc51z3XQddF103XXddl12nXcdd1133XgdeF15XXpdex17XXude918nXzdfV19nX3dfh1+nX7df11/nUCdgR2BnYHdgh2CXYLdg12DnYPdhF2EnYTdhR2FnYadhx2HXYediF2I3Yndih2LHYudi92MXYydjZ2N3Y5djp2O3Y9dkF2QnZEdtbh1+HY4dnh2uHb4dzh3eHe4d/h4OHh4eLh4+Hk4eXh5uHn4ejh6eHq4evh7OHt4e7h7+Hw4fHh8uHz4fTh9eH24ffh+OH54frh++H84f3h/uH/4QDiAeIC4gPiBOIF4gbiB+II4gniCuIL4gziDeIO4g/iEOIR4hLiE+IU4hXiFuIX4hjiGeIa4hviHOId4h7iH+Ig4iHiIuIj4iTiJeIm4ifiKOIp4iriK+Is4i3iLuIv4jDiMeIy4jPiAABFdkZ2R3ZIdkl2SnZLdk52T3ZQdlF2UnZTdlV2V3ZYdll2WnZbdl12X3ZgdmF2YnZkdmV2ZnZndmh2aXZqdmx2bXZudnB2cXZydnN2dHZ1dnZ2d3Z5dnp2fHZ/doB2gXaDdoV2iXaKdox2jXaPdpB2knaUdpV2l3aYdpp2m3acdp12nnafdqB2oXaidqN2pXamdqd2qHapdqp2q3asdq12r3awdrN2tXa2drd2uHa5drp2u3a8dr12vnbAdsF2w3ZKVT+Ww1coY85UCVXAVJF2THY8he53foKNeDFymJaNlyhsiVv6Twljl2a4XPqASGiugAJmznb5UVZlrHHxf4SIslBlWcphs2+tgkxjUmLtUydUBntrUaR19F3UYsuNdpeKYhmAXVc4l2J/OHJ9ds9nfnZGZHBPJY3cYhd6kWXtcyxkc2IsgoGYf2dIcm5izGI0T+N0SlOeUsp+ppAuXoZonGmAgdF+0mjFeIyGUZWNUCSM3oLegAVTEollUgAAxHbHdsl2y3bMdtN21XbZdtp23Hbddt524HbhduJ243bkduZ253bodul26nbrdux27XbwdvN29Xb2dvd2+nb7dv12/3YAdwJ3A3cFdwZ3CncMdw53D3cQdxF3EncTdxR3FXcWdxd3GHcbdxx3HXcedyF3I3ckdyV3J3cqdyt3LHcudzB3MXcydzN3NHc5dzt3PXc+dz93QndEd0V3RndId0l3SndLd0x3TXdOd093UndTd1R3VXdWd1d3WHdZd1x3hIX5lt1PIVhxmZ1bsWKlYrRmeYyNnAZyb2eReLJgUVMXU4iPzIAdjaGUDVDIcgdZ62AZcauIVFnvgixnKHspXfd+LXX1bGaO+I88kDuf1GsZkRR7fF+neNaEPYXVa9lr1msBXode+XXtlV1lCl/FX5+PwVjCgX+QW5atl7mPFn8sjUFiv0/YU15TqI+pj6uPTZAHaGpfmIFoiNaci2ErUip2bF+MZdJv6G6+W0hkdVGwUcRnGU7JeXyZs3AAAF13Xndfd2B3ZHdnd2l3andtd253b3dwd3F3cndzd3R3dXd2d3d3eHd6d3t3fHeBd4J3g3eGd4d3iHeJd4p3i3ePd5B3k3eUd5V3lneXd5h3mXead5t3nHedd553oXejd6R3pneod6t3rXeud693sXeyd7R3tne3d7h3uXe6d7x3vnfAd8F3wnfDd8R3xXfGd8d3yHfJd8p3y3fMd853z3fQd9F30nfTd9R31XfWd9h32Xfad9133nffd+B34Xfkd8V1dl67c+CDrWToYrWU4mxaU8NSD2TClJR7L08bXjaCFoGKgSRuymxzmlVjXFP6VGWI4FcNTgNeZWs/fOiQFmDmZBxzwYhQZ01iIo1sdymOx5FpX9yDIYUQmcJTlYaLa+1g6GB/cM2CMYLTTqdsz4XNZNl8/Wn5ZkmDlVNWe6dPjFFLbUJcbY7SY8lTLIM2g+VntHg9ZN9blFzuXeeLxmL0Z3qMAGS6Y0mHi5kXjCB/8pSnThCWpJgMZhZzAADmd+h36nfvd/B38Xfyd/R39Xf3d/l3+nf7d/x3A3gEeAV4BngHeAh4CngLeA54D3gQeBN4FXgZeBt4HnggeCF4IngkeCh4KngreC54L3gxeDJ4M3g1eDZ4PXg/eEF4QnhDeER4RnhIeEl4SnhLeE14T3hReFN4VHhYeFl4WnhbeFx4XnhfeGB4YXhieGN4ZHhleGZ4Z3hoeGl4b3hweHF4cnhzeHR4dXh2eHh4eXh6eHt4fXh+eH94gHiBeIJ4g3g6Vx1cOF5/lX9QoICCU15lRXUxVSFQhY2EYp6UHWcyVm5v4l01VJJwZo9vYqRko2N7X4hv9JDjgbCPGFxoZvFfiWxIloGNbIiRZPB5zldZahBiSFRYTgt66WCEb9qLf2IekIua5HkDVPR1AWMZU2Bs348bX3CaO4B/n4hPOlxkjcV/pWW9cEVRslFrhgddoFu9YmyRdHUMjiB6AWF5e8dO+H6FdxFO7YEdUvpRcWqoU4eOBJXPlsFuZJZaaQAAhHiFeIZ4iHiKeIt4j3iQeJJ4lHiVeJZ4mXideJ54oHiieKR4pnioeKl4qnireKx4rXiueK94tXi2eLd4uHi6eLt4vHi9eL94wHjCeMN4xHjGeMd4yHjMeM14znjPeNF40njTeNZ413jYeNp423jceN143njfeOB44XjieON45HjleOZ453jpeOp463jteO5473jwePF483j1ePZ4+Hj5ePt4/Hj9eP54/3gAeQJ5A3kEeQZ5B3kIeQl5CnkLeQx5QHioUNd3EGTmiQRZ42PdXX96PWkgTzmCmFUyTq51l3piXope75UbUjlUinB2YySVglclZj9ph5EHVfNtr34iiDNi8H61dSiDwXjMlp6PSGH3dM2LZGs6UlCNIWtqgHGE8VYGU85OG07RUZd8i5EHfMNPf47he5x6Z2QUXaxQBoEBdrl87G3gf1FnWFv4W8t4rmQTZKpjK2MZlS1kvo9Ueyl2U2InWUZUeWujUDRiJl6Ga+NON42LiIVfLpAAAA15DnkPeRB5EXkSeRR5FXkWeRd5GHkZeRp5G3kceR15H3kgeSF5InkjeSV5JnkneSh5KXkqeSt5LHkteS55L3kweTF5MnkzeTV5Nnk3eTh5OXk9eT95QnlDeUR5RXlHeUp5S3lMeU15TnlPeVB5UXlSeVR5VXlYeVl5YXljeWR5ZnlpeWp5a3lseW55cHlxeXJ5c3l0eXV5dnl5eXt5fHl9eX55f3mCeYN5hnmHeYh5iXmLeYx5jXmOeZB5kXmSeSBgPYDFYjlOVVP4kLhjxoDmZS5sRk/uYOFt3os5X8uGU18hY1pRYYNjaABSY2NIjhJQm1x3efxbMFI7erxgU5DXdrdfl1+EdmyOb3B7dkl7qnfzUZOQJFhOT/Ru6o9MZRt7xHKkbd9/4Vq1YpVeMFeChCx7HV4fXxKQFH+gmIJjx26YeLlweFFbl6tXNXVDTzh1l17mYGBZwG2/a4l4/FPVlstRAVKJYwpUk5QDjMyNOXKfeHaH7Y8NjOBTAACTeZR5lXmWeZd5mHmZeZt5nHmdeZ55n3mgeaF5onmjeaR5pXmmeah5qXmqeat5rHmtea55r3mwebF5snm0ebV5tnm3ebh5vHm/ecJ5xHnFecd5yHnKecx5znnPedB503nUedZ513nZedp523nced153nngeeF54nnleeh56nnsee558XnyefN59Hn1efZ593n5efp5/Hn+ef95AXoEegV6B3oIegl6CnoMeg96EHoRehJ6E3oVehZ6GHoZeht6HHoBTu927lOJlHaYDp8tlZpboosiThxOrFFjhMJhqFILaJdPa2C7UR5tXFGWYpdlYZZGjBeQ2HX9kGN30muKcuxy+4s1WHl3TI1cZ0CVmoCmXiFuklnveu13O5W1a61lDn8GWFFRH5b5W6lYKFRyjmZlf5jkVp2U/nZBkIdjxlQaWTpZm1eyjjVn+o01gkFS8GAVWP6G6FxFnsRPnZi5iyVadmCEU3xiT5ACkX+ZaWAMgD9RM4AUXHWZMW2MTgAAHXofeiF6InokeiV6Jnoneih6KXoqeit6LHotei56L3owejF6Mno0ejV6Nno4ejp6PnpAekF6QnpDekR6RXpHekh6SXpKekt6THpNek56T3pQelJ6U3pUelV6VnpYell6Wnpbelx6XXpeel96YHphemJ6Y3pkemV6Znpnemh6aXpqemt6bHptem56b3pxenJ6c3p1ent6fHp9en56gnqFeod6iXqKeot6jHqOeo96kHqTepR6mXqaept6nnqheqJ6MI3RU1p/T3sQT09OAJbVbNBz6YUGXmp1+38Kav53kpRBfuFR5nDNU9SPA4Mpja9ybZnbbEpXs4K5ZaqAP2IylqhZ/06/i7p+PmXyg16XYVXemKWAKlP9iyBUuoCfXrhsOY2sglqRKVQbbAZSt35fVxpxfmyJfEtZ/U7/XyRhqnwwTgFcq2cCh/BcC5XOmK91/XAikK9RHX+9i0lZ5FFbTyZUK1l3ZaSAdVt2YsJikI9FXh9sJnsPT9hPDWcAAKN6pHqneql6qnqreq56r3qwerF6snq0erV6tnq3erh6uXq6ert6vHq9er56wHrBesJ6w3rEesV6xnrHesh6yXrKesx6zXrOes960HrRetJ603rUetV613rYetp623rcet164XrieuR653roeul66nrreux67nrwevF68nrzevR69Xr2evd6+Hr7evx6/noAewF7AnsFewd7CXsMew17DnsQexJ7E3sWexd7GHsaexx7HXsfeyF7Insjeyd7KXste25tqm2PebGIF18rdZpihY/vT9yRp2UvgVGBnF5QgXSNb1KGiUuNDVmFUNhOHJY2cnmBH43MW6OLRJaHWRp/kFR2Vg5W5Ys5ZYJpmZTWdolucl4YdUZn0Wf/ep2Ado0fYcZ5YmVjjYhRGlKilDh/m4CyfpdcL25gZ9l7i3bYmo+BlH/VfB5kUJU/ekpU5VRMawFkCGI9nvOAmXVyUmmXW4Q8aOSGAZaUluyUKk4EVNl+OWjfjRWA9GaaXrl/AAAvezB7Mns0ezV7Nns3ezl7O3s9ez97QHtBe0J7Q3tEe0Z7SHtKe017TntTe1V7V3tZe1x7Xntfe2F7Y3tke2V7Zntne2h7aXtqe2t7bHtte297cHtze3R7dnt4e3p7fHt9e397gXuCe4N7hHuGe4d7iHuJe4p7i3uMe457j3uRe5J7k3uWe5h7mXuae5t7nnufe6B7o3uke6V7rnuve7B7snuze7V7tnu3e7l7unu7e7x7vXu+e797wHvCe8N7xHvCVz+Al2jlXTtln1JtYJqfm0+sjmxRq1sTX+ldXmzxYiGNcVGplP5Sn2zfgtdyoleEZy2NH1mcj8eDlVSNezBPvWxkW9FZE5/kU8qGqJo3jKGARWV+mPpWx5YuUtx0UFLhWwJjAolWTtBiKmD6aHNRmFugUcKJoXuGmVB/72BMcC+NSVF/XhuQcHTEiS1XRXhSX5+f+pVojzyb4Yt4dkJo3GfqjTWNPVKKj9puzWgFle2Q/VacZ/mIx4/IVAAAxXvIe8l7ynvLe817znvPe9B70nvUe9V71nvXe9h723vce95733vge+J743vke+d76Hvpe+t77Hvte+978Hvye/N79Hv1e/Z7+Hv5e/p7+3v9e/97AHwBfAJ8A3wEfAV8BnwIfAl8CnwNfA58EHwRfBJ8E3wUfBV8F3wYfBl8GnwbfBx8HXwefCB8IXwifCN8JHwlfCh8KXwrfCx8LXwufC98MHwxfDJ8M3w0fDV8Nnw3fDl8Onw7fDx8PXw+fEJ8uJppW3dtJmylTrNbh5pjkahhr5DplytUtW3SW/1RilVVf/B/vGRNY/FlvmGNYApxV2xJbC9ZbWcqgtVYjlZqjOtr3ZB9WReA91NpbXVUnVV3g8+DOGi+eYxUVU8IVNJ2iYwClrNsuG1rjRCJZJ46jT9W0Z7VdYhf4HJoYPxUqE4qamGIUmBwj8RU2HB5hj+eKm2PWxhfon6JVa9PNHM8VJpTGVAOVHxUTk79X1p09lhrhOGAdIfQcsp8Vm4AAEN8RHxFfEZ8R3xIfEl8SnxLfEx8TnxPfFB8UXxSfFN8VHxVfFZ8V3xYfFl8WnxbfFx8XXxefF98YHxhfGJ8Y3xkfGV8ZnxnfGh8aXxqfGt8bHxtfG58b3xwfHF8cnx1fHZ8d3x4fHl8enx+fH98gHyBfIJ8g3yEfIV8hnyHfIh8inyLfIx8jXyOfI98kHyTfJR8lnyZfJp8m3ygfKF8o3ymfKd8qHypfKt8rHytfK98sHy0fLV8tny3fLh8uny7fCdfToYsVaRikk6qbDdisYLXVE5TPnPRbjt1ElIWU92L0GmKXwBg7m1PVyJrr3NTaNiPE39iY6NgJFXqdWKMFXGjbaZbe15Sg0xhxJ76eFeHJ3yHdvBR9mBMcUNmTF5NYA6McHAlY4mPvV9iYNSG3lbBa5RgZ2FJU+BgZmY/jf15Gk/pcEdss4vyi9h+ZIMPZlpaQptRbfdtQYw7bRlPa3C3gxZi0WANlyeNeHn7UT5X+lc6Z3h1PXrveZV7AAC/fMB8wnzDfMR8xnzJfMt8znzPfNB80XzSfNN81HzYfNp823zdfN584XzifON85HzlfOZ853zpfOp863zsfO187nzwfPF88nzzfPR89Xz2fPd8+Xz6fPx8/Xz+fP98AH0BfQJ9A30EfQV9Bn0HfQh9CX0LfQx9DX0OfQ99EH0RfRJ9E30UfRV9Fn0XfRh9GX0afRt9HH0dfR59H30hfSN9JH0lfSZ9KH0pfSp9LH0tfS59MH0xfTJ9M300fTV9Nn2MgGWZ+Y/Ab6WLIZ7sWel+CX8JVIFn2GiRj018xpbKUyVgvnVybHNTyVqnfiRj4FEKgfFd34SAYoBRY1sOT215QlK4YE5txFvCW6GLsIviZcxfRZaTWed+qn4JVrdnOVlzT7ZboFJag4qYPo0ydb6UR1A8evdOtmd+msFafGvRdlpXFlw6e/SVTnF8UamAcIJ4WQR/J4PAaOxnsXh3eONiYWOAe+1PalLPUVCD22l0kvWNMY3BiS6VrXv2TgAAN304fTl9On07fTx9PX0+fT99QH1BfUJ9Q31EfUV9Rn1HfUh9SX1KfUt9TH1NfU59T31QfVF9Un1TfVR9VX1WfVd9WH1ZfVp9W31cfV19Xn1ffWB9YX1ifWN9ZH1lfWZ9Z31ofWl9an1rfWx9bX1vfXB9cX1yfXN9dH11fXZ9eH15fXp9e318fX19fn1/fYB9gX2CfYN9hH2FfYZ9h32IfYl9in2LfYx9jX2OfY99kH2RfZJ9k32UfZV9ln2XfZh9ZVAwglFSb5kQboVup236XvVQ3FkGXEZtX2yGdYuEaGhWWbKLIFNxkU2WSYUSaQF5JnH2gKROypBHbYSaB1q8VgVk8JTrd6VPGoHhctKJepk0f95+f1JZZXWRf4+Dj+tTlnrtY6Vjhnb4eVeINpYqYqtSgoJUaHBnd2Nrd+16AW3TfuOJ0FkSYsmFpYJMdR9Qy06ldeuLSlz+XUt7pGXRkcpOJW1fiSd9JpXFTiiM249zl0tmgXnRj+xweG0AAJl9mn2bfZx9nX2efZ99oH2hfaJ9o32kfaV9p32ofal9qn2rfax9rX2vfbB9sX2yfbN9tH21fbZ9t324fbl9un27fbx9vX2+fb99wH3BfcJ9w33EfcV9xn3Hfch9yX3Kfct9zH3Nfc59z33QfdF90n3TfdR91X3Wfdd92H3Zfdp9233cfd193n3ffeB94X3ifeN95H3lfeZ9533ofel96n3rfex97X3ufe998H3xffJ98330ffV99n33ffh9+X36fT1cslJGg2JRDoNbd3ZmuJysTspgvnyzfM9+lU5mi29miJhZl4NYbGVclYRfyXVWl9963nrAUa9wmHrqY3Z6oH6Wc+2XRU54cF1OUpGpU1Fl52X8gQWCjlQxXJp1oJfYYtlyvXVFXHmayoNAXIBU6Xc+Tq5sWoDSYm5j6F13Ud2NHo4vlfFP5VPnYKxwZ1JQY0OeH1omUDd3d1PifoVkK2WJYphjFFA1csmJs1HAi91+R1fMg6eUm1EbVPtcAAD7ffx9/X3+ff99AH4BfgJ+A34EfgV+Bn4Hfgh+CX4Kfgt+DH4Nfg5+D34QfhF+En4TfhR+FX4Wfhd+GH4Zfhp+G34cfh1+Hn4ffiB+IX4ifiN+JH4lfiZ+J34ofil+Kn4rfix+LX4ufi9+MH4xfjJ+M340fjV+Nn43fjh+OX46fjx+PX4+fj9+QH5CfkN+RH5FfkZ+SH5Jfkp+S35Mfk1+Tn5PflB+UX5SflN+VH5VflZ+V35Yfll+Wn5bflx+XX7KT+N6Wm3hkI+agFWWVGFTr1QAX+ljd2nvUWhhClIqWNhSTlcNeAt3t153YeB8W2KXYqJOlXADgPdi5HBgl3dX24LvZ/Vo1XiXmNF581izVO9TNG5LUTtSolv+i6+AQ1WmV3NgUVctVHp6UGBUW6djoGLjU2Nix1uvZ+1Un3rmgneRk17kiDhZrlcOY+iN74BXV3d7qU/rX71bPmshU1B7wnJGaP93Nnf3ZbVRj07Udr9cpXp1hE5ZQZuAUAAAXn5ffmB+YX5ifmN+ZH5lfmZ+Z35ofml+an5rfmx+bX5ufm9+cH5xfnJ+c350fnV+dn53fnh+eX56fnt+fH59fn5+f36AfoF+g36EfoV+hn6Hfoh+iX6Kfot+jH6Nfo5+j36QfpF+kn6TfpR+lX6Wfpd+mH6Zfpp+nH6dfp5+rn60frt+vH7WfuR+7H75fgp/EH8efzd/OX87fzx/PX8+fz9/QH9Bf0N/Rn9Hf0h/SX9Kf0t/TH9Nf05/T39Sf1N/iJknYYNuZFcGZkZj8FbsYmli014UloNXyWKHVSGHSoGjj2ZVsYNlZ1aN3YRqWg9o5mLuexGWcFGcbzCM/WPIidJhBn/CcOVuBXSUafxyyl7OkBdnam1eY7NSYnIBgGxP5VlqkdlwnW3SUlBO95ZtlX6FyngvfSFRklfCZIuAe3zqbPFoXmm3UZhTqGiBcs6e8Xv4crt5E28GdE5nzJGknDx5iYNUgw9UF2g9TolTsVI+eIZTKVKIUItP0E8AAFZ/WX9bf1x/XX9ef2B/Y39kf2V/Zn9nf2t/bH9tf29/cH9zf3V/dn93f3h/en97f3x/fX9/f4B/gn+Df4R/hX+Gf4d/iH+Jf4t/jX+Pf5B/kX+Sf5N/lX+Wf5d/mH+Zf5t/nH+gf6J/o3+lf6Z/qH+pf6p/q3+sf61/rn+xf7N/tH+1f7Z/t3+6f7t/vn/Af8J/w3/Ef8Z/x3/If8l/y3/Nf89/0H/Rf9J/03/Wf9d/2X/af9t/3H/df95/4n/jf+J1y3qSfKVstpabUoN06VTpT1SAsoPej3CVyV4cYJ9tGF5bZTiB/pRLYLxww36ufMlRgWixfG+CJE6Gj8+RfmauTgWMqWRKgNpQl3XOceVbvY9mb4ZOgmRjldZemWUXUsKIyHCjUg5zM3SXZ/d4Fpc0TruQ3pzLbdtRQY0dVM5isnPxg/aWhJ/DlDZPmn/MUXVwdZatXIaY5lPkTpxuCXS0aWt4j5lZdRhSJHZBbfNnbVGZn0uAmVQ8e796AADkf+d/6H/qf+t/7H/tf+9/8n/0f/V/9n/3f/h/+X/6f/1//n//fwKAB4AIgAmACoAOgA+AEYATgBqAG4AdgB6AH4AhgCOAJIArgCyALYAugC+AMIAygDSAOYA6gDyAPoBAgEGARIBFgEeASIBJgE6AT4BQgFGAU4BVgFaAV4BZgFuAXIBdgF6AX4BggGGAYoBjgGSAZYBmgGeAaIBrgGyAbYBugG+AcIBygHOAdIB1gHaAd4B4gHmAeoB7gHyAfYCGloRX4mJHlnxpBFoCZNN7D29LlqaCYlOFmJBeiXCzY2RTT4aBnJOejHgyl++NQo1/nl5vhHlVX0aWLmJ0mhVU3ZSjT8VlZVxhXBV/UYYvbItfh3Pkbv9+5lwbY2pb5m51U3FOoGNldaFibo8mT9FOpmy2frqLHYS6h1d/O5Ajlal7oZr4iD2EG22Gmtx+iFm7nptzAXiChmyagpobVhdUy1dwTqaeVlPIjwmBkneSme6G4W4ThfxmYmErbwAAfoCBgIKAhYCIgIqAjYCOgI+AkICRgJKAlICVgJeAmYCegKOApoCngKiArICwgLOAtYC2gLiAuYC7gMWAx4DIgMmAyoDLgM+A0IDRgNKA04DUgNWA2IDfgOCA4oDjgOaA7oD1gPeA+YD7gP6A/4AAgQGBA4EEgQWBB4EIgQuBDIEVgReBGYEbgRyBHYEfgSCBIYEigSOBJIElgSaBJ4EogSmBKoErgS2BLoEwgTOBNIE1gTeBOYE6gTuBPIE9gT+BKYySgiuD8nYTbNlfvYMrcwWDGpXba9t3xpRvUwKDklE9XoyMOI1ITqtzmmeFaHaRCZdkcaFsCXeSWkGVz2uOfydm0Fu5WZpa6JX3lexODISZhKxq33YwlRtzpmhfWy93mpFhl9x8948cjCVfc3zYecWJzGwch8ZbQl7JaCB39X6VUU1RyVIpWgV/YpfXgs9jhHfQhdJ5Om6ZXplZEYVtcBFsv2K/dk9lr2D9lQ5mn4cjnu2UDVR9VCyMeGQAAECBQYFCgUOBRIFFgUeBSYFNgU6BT4FSgVaBV4FYgVuBXIFdgV6BX4FhgWKBY4FkgWaBaIFqgWuBbIFvgXKBc4F1gXaBd4F4gYGBg4GEgYWBhoGHgYmBi4GMgY2BjoGQgZKBk4GUgZWBloGXgZmBmoGegZ+BoIGhgaKBpIGlgaeBqYGrgayBrYGuga+BsIGxgbKBtIG1gbaBt4G4gbmBvIG9gb6Bv4HEgcWBx4HIgcmBy4HNgc6Bz4HQgdGB0oHTgXlkEYYhapyB6HhpZFSbuWIrZ6uDqFjYnqtsIG/eW0yWC4xfctBnx2JhcqlOxlnNa5NYrmZVXt9SVWEoZ+52ZndnckZ6/2LqVFBUoJSjkBxas34WbENOdlkQgEhZV1M3db6WylYgYxGBfGD5ldZtYlSBmYVR6Vr9gK5ZE5cqUOVsPFzfYmBPP1N7gQaQum4rhchidF6+eLVke2P1Xxhaf5Efnj9cT2NCgH1bblVKlU2VhW2oYOBn3nLdUYFbAADUgdWB1oHXgdiB2YHagduB3IHdgd6B34HggeGB4oHkgeWB5oHogemB64Huge+B8IHxgfKB9YH2gfeB+IH5gfqB/YH/gQOCB4IIggmCCoILgg6CD4IRghOCFYIWgheCGIIZghqCHYIggiSCJYImgieCKYIugjKCOoI8gj2CP4JAgkGCQoJDgkWCRoJIgkqCTIJNgk6CUIJRglKCU4JUglWCVoJXglmCW4Jcgl2CXoJggmGCYoJjgmSCZYJmgmeCaYLnYt5sW3JtYq6UvX4TgVNtnFEEX3RZqlISYHNZlmZQhp91KmPmYe98+ovmVCdrJZ60a9WFVVR2UKRsalW0jSxyFV4VYDZ0zWKSY0xymF9Dbj5tAGVYb9h20Hj8dlR1JFLbU1NOnl7BZSqA1oCbYoZUKFKucI2I0Y3hbHhU2oD5V/SIVI1qlk2RaU+bbLdVxnYweKhi+XCOb21f7ITaaHx493uogQtnT55nY7B4b1cSeDmXeWKrYohSNXTXawAAaoJrgmyCbYJxgnWCdoJ3gniCe4J8goCCgYKDgoWChoKHgomCjIKQgpOClIKVgpaCmoKbgp6CoIKigqOCp4KygrWCtoK6gruCvIK/gsCCwoLDgsWCxoLJgtCC1oLZgtqC3YLigueC6ILpguqC7ILtgu6C8ILygvOC9YL2gviC+oL8gv2C/oL/ggCDCoMLgw2DEIMSgxODFoMYgxmDHYMegx+DIIMhgyKDI4MkgyWDJoMpgyqDLoMwgzKDN4M7gz2DZFU+gbJ1rnY5U951+1BBXGyLx3tPUEdyl5rYmAJv4nRoeYdkpXf8YpGYK43BVFiAUk5qV/mCDYRzXu1R9nTEi09cYVf8bIeYRlo0eESb64+VfFZSUWL6lMZOhoNhhOmDsoTUVzRnA1duZmZtMYzdZhFwH2c6axZoGmK7WQNOxFEGb9Jnj2x2UctoR1lna2Z1Dl0QgVCf12VIeUF5kZp3jYJcXk4BTy9UUVkMeGhWFGzEjwNffWzjbKuLkGMAAD6DP4NBg0KDRINFg0iDSoNLg0yDTYNOg1ODVYNWg1eDWINZg12DYoNwg3GDcoNzg3SDdYN2g3mDeoN+g3+DgIOBg4KDg4OEg4eDiIOKg4uDjIONg4+DkIORg5SDlYOWg5eDmYOag52Dn4Ohg6KDo4Okg6WDpoOng6yDrYOug6+DtYO7g76Dv4PCg8ODxIPGg8iDyYPLg82DzoPQg9GD0oPTg9WD14PZg9qD24Peg+KD44Pkg+aD54Pog+uD7IPtg3BgPW11cmZijpTFlENTwY9+e99OJox+TtSesZSzlE1SXG9jkEVtNIwRWExdIGtJa6pnW1RUgYx/mVg3hTpfomJHajmVcmWEYGVop3dUTqhP512Yl6xk2H/tXM9PjXoHUgSDFE4vYIN6ppS1T7JO5nk0dORSuYLSZL153VuBbFKXe48ibD5Qf1MFbs5kdGYwbMVgd5j3i4ZePHR3est5GE6xkAN0QmzaVkuRxWyLjTpTxobyZq+OSFxxmiBuAADug++D84P0g/WD9oP3g/qD+4P8g/6D/4MAhAKEBYQHhAiECYQKhBCEEoQThBSEFYQWhBeEGYQahBuEHoQfhCCEIYQihCOEKYQqhCuELIQthC6EL4QwhDKEM4Q0hDWENoQ3hDmEOoQ7hD6EP4RAhEGEQoRDhESERYRHhEiESYRKhEuETIRNhE6ET4RQhFKEU4RUhFWEVoRYhF2EXoRfhGCEYoRkhGWEZoRnhGiEaoRuhG+EcIRyhHSEd4R5hHuEfITWUzZai5+jjbtTCFenmENnm5HJbGhRynXzYqxyOFKdUjp/lHA4dnRTSp63aW54wJbZiKR/NnHDcYlR02fkdORYGGW3VqmLdplwYtV++WDtcOxYwU66Ts1f55f7TqSLA1KKWat+VGLNTuVlDmI4g8mEY4ONh5Rxtm65W9J+l1HJY9RniYA5gxWIElF6W4JZsY9zTl1sZVEliW+PLpZKhV50EJXwlaZt5YIxX5JkEm0ohG6Bw5xeWFuNCU7BUwAAfYR+hH+EgISBhIOEhISFhIaEioSNhI+EkISRhJKEk4SUhJWEloSYhJqEm4SdhJ6En4SghKKEo4SkhKWEpoSnhKiEqYSqhKuErISthK6EsISxhLOEtYS2hLeEu4S8hL6EwITChMOExYTGhMeEyITLhMyEzoTPhNKE1ITVhNeE2ITZhNqE24TchN6E4YTihOSE54TohOmE6oTrhO2E7oTvhPGE8oTzhPSE9YT2hPeE+IT5hPqE+4T9hP6EAIUBhQKFHk9jZVFo01UnThRkmpprYsJaX3Rygqlt7mjnUI6DAnhAZzlSmWyxfrtQZVVecVt7UmbKc+uCSWdxXCBSfXFriOqVVZbFZGGNs4GEVVVsR2Iuf5JYJE9GVU+NTGYKThpc84iiaE5jDXrncI2C+lL2lxFc6FS1kM1+YllKjceGDIINgmaNRGQEXFFhiW0+eb6LN3gzdXtUOE+rjvFtIFrFfl55iGyhW3ZaGnW+gE5hF27wWB91JXVyckdT834AAAOFBIUFhQaFB4UIhQmFCoULhQ2FDoUPhRCFEoUUhRWFFoUYhRmFG4UchR2FHoUghSKFI4UkhSWFJoUnhSiFKYUqhS2FLoUvhTCFMYUyhTOFNIU1hTaFPoU/hUCFQYVChUSFRYVGhUeFS4VMhU2FToVPhVCFUYVShVOFVIVVhVeFWIVahVuFXIVdhV+FYIVhhWKFY4VlhWaFZ4VphWqFa4VshW2FboVvhXCFcYVzhXWFdoV3hXiFfIV9hX+FgIWBhQF323ZpUtyAI1cIXjFZ7nK9ZX9u14s4XHGGQVPzd/5i9mXATt+YgIaeW8aL8lPid39PTlx2mstZD186eetYFk7/Z4tO7WKTih2Qv1IvZtxVbFYCkNVOjU/KkXCZD2wCXkNgpFvGidWLNmVLYpaZiFv/W4hjLlXXUyZ2fVEshaJns2iKa5Jik4/UUxKC0W2PdWZOTo1wW59xr4WRZtlmcn8Ah82eIJ9eXC9n8I8RaF9nDWLWeoVYtl5wZTFvAACChYOFhoWIhYmFioWLhYyFjYWOhZCFkYWShZOFlIWVhZaFl4WYhZmFmoWdhZ6Fn4WghaGFooWjhaWFpoWnhamFq4Wsha2FsYWyhbOFtIW1hbaFuIW6hbuFvIW9hb6Fv4XAhcKFw4XEhcWFxoXHhciFyoXLhcyFzYXOhdGF0oXUhdaF14XYhdmF2oXbhd2F3oXfheCF4YXiheOF5YXmheeF6IXqheuF7IXthe6F74XwhfGF8oXzhfSF9YX2hfeF+IVVYDdSDYBUZHCIKXUFXhNo9GIcl8xTPXIBjDRsYXcOei5UrHd6mByC9ItVeBRnwXCvZZVkNlYdYMF5+FMdTntrhoD6W+NV21Y6TzxPcpnzXX5nOIACYIKYAZCLW7yL9YscZFiC3mT9Vc+CZZHXTyB9H5CffPNQUVivbr9byYuDgHiRnISXe32Gi5aPluV+05qOeIFcV3pCkKeWX3lZW19jC3vRhK1oBlUpfxB0In0BlUBiTFjWToNbeVlUWAAA+YX6hfyF/YX+hQCGAYYChgOGBIYGhgeGCIYJhgqGC4YMhg2GDoYPhhCGEoYThhSGFYYXhhiGGYYahhuGHIYdhh6GH4YghiGGIoYjhiSGJYYmhiiGKoYrhiyGLYYuhi+GMIYxhjKGM4Y0hjWGNoY3hjmGOoY7hj2GPoY/hkCGQYZChkOGRIZFhkaGR4ZIhkmGSoZLhkyGUoZThlWGVoZXhliGWYZbhlyGXYZfhmCGYYZjhmSGZYZmhmeGaIZphmqGbXMeY0uOD47OgNSCrGLwU/BsXpEqWQFgcGxNV0pkKo0rduluW1eAavB1bW8tjAiMZlfva5KIs3iiY/lTrXBkbFhYKmQCWOBom4EQVdZ8GFC6jsxtn43rcI9jm23UbuZ+BIRDaAOQ2G12lqiLV1l5cuSFfoG8dYqKr2hUUiKOEZXQY5iYRI58VVNP/2aPVtVglW1DUklcKVn7bWtYMHUcdWxgFIJGgRFjYWfijzp38400jcGUFl6FUyxUw3AAAG2Gb4ZwhnKGc4Z0hnWGdoZ3hniGg4aEhoWGhoaHhoiGiYaOho+GkIaRhpKGlIaWhpeGmIaZhpqGm4aehp+GoIahhqKGpYamhquGrYauhrKGs4a3hriGuYa7hryGvYa+hr+GwYbChsOGxYbIhsyGzYbShtOG1YbWhteG2obcht2G4IbhhuKG44blhuaG54bohuqG64bshu+G9Yb2hveG+ob7hvyG/Yb/hgGHBIcFhwaHC4cMhw6HD4cQhxGHFIcWh0Bs915cUK1OrV46Y0eCGpBQaG6Rs3cMVNyUZF/lenZoRWNSe99+23V3UJViNFkPkPhRw3mBev5Wkl8UkIJtYFwfVxBUVFFNbuJWqGOTmH+BFYcqiQCQHlRvXMCB1mJYYjGBNZ5Alm6afJotaaVZ02I+VRZjx1TZhjxtA1rmdJyIamsWWUyML19+bqlzfZg4TvdwjFuXeD1jWmaWdstgm1tJWgdOVYFqbItzoU6JZ1F/gF/6ZRtn2F+EWQFaAAAZhxuHHYcfhyCHJIcmhyeHKIcqhyuHLIcthy+HMIcyhzOHNYc2hziHOYc6hzyHPYdAh0GHQodDh0SHRYdGh0qHS4dNh0+HUIdRh1KHVIdVh1aHWIdah1uHXIddh16HX4dhh2KHZodnh2iHaYdqh2uHbIdth2+HcYdyh3OHdYd3h3iHeYd6h3+HgIeBh4SHhoeHh4mHioeMh46Hj4eQh5GHkoeUh5WHloeYh5mHmoebh5yHnYeeh6CHoYeih6OHpIfNXa5fcVPml92PRWj0Vi9V32A6Tk1v9H7Hgg6E1FkfTypPPlysfipnGoVzVE91w4CCVU+bTU8tbhOMCVxwYWtTH3YpboqGh2X7lbl+O1Qzegp97pXhVcF/7nQdYxeHoW2dehFioWVnU+Fjg2zrXVxUqJRMTmFs7ItLXOBlnIKnaD5UNFTLa2ZrlE5CY0hTHoINT65PXlcKYv6WZGZpcv9SoVKfYO+LFGaZcZBnf4lSeP13cGY7VjhUIZV6cgAApYemh6eHqYeqh66HsIexh7KHtIe2h7eHuIe5h7uHvIe+h7+HwYfCh8OHxIfFh8eHyIfJh8yHzYfOh8+H0IfUh9WH1ofXh9iH2Yfah9yH3Yfeh9+H4Yfih+OH5Ifmh+eH6Ifph+uH7Ifth++H8Ifxh/KH84f0h/WH9of3h/iH+of7h/yH/Yf/hwCIAYgCiASIBYgGiAeICIgJiAuIDIgNiA6ID4gQiBGIEogUiBeIGIgZiBqIHIgdiB6IH4ggiCOIAHpvYAxeiWCdgRVZ3GCEce9wqm5QbIByhGqtiC1eYE6zWpxV45QXbft8mZYPYsZ+jnd+hiNTHpeWj4dm4VygT+1yC06mUw9ZE1SAYyiVSFHZTpycpH64VCSNVIg3gvKVjm0mX8xaPmZplrBzLnO/U3qBhZmhf6pbd5ZQlr9++HaiU3aVmZmxe0SJWG5hTtR/ZXnmi/NgzVSrTnmY911has9QEVRhjCeEXXgEl0pS7lSjVgCViG21W8ZtU2YAACSIJYgmiCeIKIgpiCqIK4gsiC2ILogviDCIMYgziDSINYg2iDeIOIg6iDuIPYg+iD+IQYhCiEOIRohHiEiISYhKiEuITohPiFCIUYhSiFOIVYhWiFiIWohbiFyIXYheiF+IYIhmiGeIaohtiG+IcYhziHSIdYh2iHiIeYh6iHuIfIiAiIOIhoiHiImIioiMiI6Ij4iQiJGIk4iUiJWIl4iYiJmImoibiJ2InoifiKCIoYijiKWIpoiniKiIqYiqiA9cXVshaJaAeFURe0hlVGmbTkdrToeLl09TH2M6ZKqQnGXBgBCMmVGwaHhT+YfIYcRs+2wijFFcqoWvggyVI2ubj7Bl+1/DX+FPRYgfZmWBKXP6YHRREVKLV2JfopBMiJKReF5PZydg01lEUfZR+IAIU3lsxJaKcRFP7k+efz1nxVUIlcB5lojjfp9YDGIAl1qGGFZ7mJBfuIvEhFeR2VPtZY9eXHVkYG59f1rqfu1+aY+nVaNbrGDLZYRzAACsiK6Ir4iwiLKIs4i0iLWItoi4iLmIuoi7iL2Ivoi/iMCIw4jEiMeIyIjKiMuIzIjNiM+I0IjRiNOI1ojXiNqI24jciN2I3ojgiOGI5ojniOmI6ojriOyI7YjuiO+I8oj1iPaI94j6iPuI/Yj/iACJAYkDiQSJBYkGiQeJCIkJiQuJDIkNiQ6JD4kRiRSJFYkWiReJGIkciR2JHokfiSCJIokjiSSJJokniSiJKYksiS2JLokviTGJMokziTWJN4kJkGN2KXfafnSXm4VmW3R66pZAiMtSj3GqX+xl4ov7W2+a4V2Ja1tsrYuviwqQxY+LU7xiJp4tnkBUK069gllynIYWXVmIr23FltFUmk62iwlxvVQJlt9w+W3QdiVOFHgSh6lc9l4AipyYDpaOcL9sRFmpYzx3TYgUb3OCMFjVcYxTGnjBlgFVZl8wcbRbGoyMmoNrLlkvnud5aGdsYm9PoXWKfwttM5YnbPBO0nV7UTdoPm+AkHCBlll2dAAAOIk5iTqJO4k8iT2JPok/iUCJQolDiUWJRolHiUiJSYlKiUuJTIlNiU6JT4lQiVGJUolTiVSJVYlWiVeJWIlZiVqJW4lciV2JYIlhiWKJY4lkiWWJZ4loiWmJaolriWyJbYluiW+JcIlxiXKJc4l0iXWJdol3iXiJeYl6iXyJfYl+iYCJgomEiYWJh4mIiYmJiomLiYyJjYmOiY+JkImRiZKJk4mUiZWJlomXiZiJmYmaiZuJnImdiZ6Jn4mgiaGJR2QnXGWQkXojjNpZrFQAgm+DgYkAgDBpTlY2gDdyzpG2UV9OdZiWYxpO9lPzZkuBHFmybQBO+Vg7U9Zj8ZSdTwpPY4iQmDdZV5D7eepO8ICRdYJsnFvoWV1fBWmBhhpQ8l1ZTuN35U56gpFiE2aRkHlcv055X8aBOJCEgKt1pk7UiA9hxWvGX0lOynaibuOLrosKjNGLAl/8f8x/zn41g2uD4Fa3a/OXNJb7WR9U9pTrbcVbbpk5XBVfkJYAAKKJo4mkiaWJpomniaiJqYmqiauJrImtia6Jr4mwibGJsomzibSJtYm2ibeJuIm5ibqJu4m8ib2Jvom/icCJw4nNidOJ1InVideJ2InZiduJ3YnfieCJ4YniieSJ54noiemJ6onsie2J7onwifGJ8on0ifWJ9on3ifiJ+Yn6ifuJ/In9if6J/4kBigKKA4oEigWKBooIigmKCooLigyKDYoOig+KEIoRihKKE4oUihWKFooXihiKGYoaihuKHIodinBT8YIxanRacJ6UXih/uYMkhCWEZ4NHh86PYo3IdnFflphseCBm31TlYmNPw4HIdbhezZYKjvmGj1TzbIxtOGx/YMdSKHV9XhhPoGDnXyRcMXWukMCUuXK5bDhuSZEJZ8tT81NRT8mR8YvIU3xewo/kbY5OwnaGaV6GGmEGgllP3k8+kHycCWEdbhRuhZaITjFa6JYOTn9cuXmHW+2LvX+Jc99Xi4LBkAFUR5C7VepcoV8IYTJr8XKygImKAAAeih+KIIohiiKKI4okiiWKJooniiiKKYoqiiuKLIotii6KL4owijGKMoozijSKNYo2ijeKOIo5ijqKO4o8ij2KP4pAikGKQopDikSKRYpGikeKSYpKikuKTIpNik6KT4pQilGKUopTilSKVYpWileKWIpZilqKW4pcil2KXopfimCKYYpiimOKZIplimaKZ4poimmKaoprimyKbYpuim+KcIpxinKKc4p0inWKdop3iniKeop7inyKfYp+in+KgIp0bdNb1YiEmGuMbZozngpupFFDUaNXgYifU/RjlY/tVlhUBlc/c5BuGH/cj9GCP2EoYGKW8GamfoqNw42llLNcpHwIZ6ZgBZYYgJFO55AAU2iWQVHQj3SFXZFVZvWXVVsdUzh4Qmc9aMlUfnCwW32PjVEoV7FUEmWCZl6NQ40PgWyEbZDffP9R+4WjZ+lloW+khoGOalYgkIJ2dnDlcSON6WIZUv1sPI0OYJ5YjmH+ZmCNTmKzVSNuLWdnjwAAgYqCioOKhIqFioaKh4qIiouKjIqNio6Kj4qQipGKkoqUipWKloqXipiKmYqaipuKnIqdip6Kn4qgiqGKooqjiqSKpYqmiqeKqIqpiqqKq4qsiq2KroqvirCKsYqyirOKtIq1iraKt4q4irmKuoq7iryKvYq+ir+KwIrBisKKw4rEisWKxorHisiKyYrKisuKzIrNis6Kz4rQitGK0orTitSK1YrWiteK2IrZitqK24rcit2K3orfiuCK4YriiuOK4ZT4lSh3BWioaYtUTU64cMiLWGSLZYVbhHo6UOhbu3fha3mKmHy+bM92qWWXjy1dVVw4hghoYFMYYtl6W279fh9q4HpwXzNvIF+MY6htVmcIThBeJo3XTsCANHaclttiLWZ+YrxsdY1ncWl/RlGHgOxTbpCYYvJU8IaZjwWAF5UXhdmPWW3Nc59lH3cEdSd4+4EejYiUpk+VZ7l1yosHly9jR5U1lriEI2NBd4Ff8HKJThRgdGXvYmNrP2UAAOSK5YrmiueK6IrpiuqK64rsiu2K7orvivCK8YryivOK9Ir1ivaK94r4ivmK+or7ivyK/Yr+iv+KAIsBiwKLA4sEiwWLBosIiwmLCosLiwyLDYsOiw+LEIsRixKLE4sUixWLFosXixiLGYsaixuLHIsdix6LH4sgiyGLIosjiySLJYsniyiLKYsqiyuLLIstiy6LL4swizGLMoszizSLNYs2izeLOIs5izqLO4s8iz2LPos/i0CLQYtCi0OLRItFiydex3XRkMGLnYKdZy9lMVQYh+V3ooACgUFsS07HfkyA9HYNaZZrZ2I8UIRPQFcHY2Jrvo3qU+hluH7XXxpjt2PzgfSBbn8cXtlcNlJ6Zul5GnoojZlw1HXebrtsknotTsV24F+flHeIyH7Neb+AzZHyThdPH4JoVN5dMm3Mi6V8dI+YgBpeklSxdplbPGakmuBzKmjbhjFnKnP4i9uLEJD5ettwbnHEYql3MVY7TleE8WepUsCGLo34lFF7AABGi0eLSItJi0qLS4tMi02LTotPi1CLUYtSi1OLVItVi1aLV4tYi1mLWotbi1yLXYtei1+LYIthi2KLY4tki2WLZ4toi2mLaotri22Lbotvi3CLcYtyi3OLdIt1i3aLd4t4i3mLeot7i3yLfYt+i3+LgIuBi4KLg4uEi4WLhouHi4iLiYuKi4uLjIuNi46Lj4uQi5GLkouTi5SLlYuWi5eLmIuZi5qLm4uci52Lnoufi6yLsYu7i8eL0IvqiwmMHoxPT+hsXXl7mpNiKnL9YhNOFnhsj7BkWo3Ge2lohF7FiIZZnmTuWLZyDmkllf2PWI1gVwB/BozGUUlj2WJTU0xoInQBg0yRRFVAd3xwSm15UahURI3/WctuxG1cWyt91E59fNNuUFvqgQ1uV1sDm9VoKo6XW/x+O2C1frmQcI1PWc1j33mzjVJTz2VWecWLO5bEfruUgn40VomRAGdqfwpcdZAoZuZdUE/eZ1pQXE9QV6deEOgR6BLoE+gU6AAAOIw5jDqMO4w8jD2MPow/jECMQoxDjESMRYxIjEqMS4xNjE6MT4xQjFGMUoxTjFSMVoxXjFiMWYxbjFyMXYxejF+MYIxjjGSMZYxmjGeMaIxpjGyMbYxujG+McIxxjHKMdIx1jHaMd4x7jHyMfYx+jH+MgIyBjIOMhIyGjIeMiIyLjI2MjoyPjJCMkYySjJOMlYyWjJeMmYyajJuMnIydjJ6Mn4ygjKGMooyjjKSMpYymjKeMqIypjKqMq4ysjK2MjU4MTkBREE7/XkVTFU6YTh5OMptsW2lWKE66eT9OFVNHTi1ZO3JuUxBs31bkgJeZ02t+dxefNk6fThCfXE5pTpNOiIJbW2xVD1bETo1TnVOjU6VTrlNll12NGlP1UyZTLlM+U1yNZlNjUwJSCFIOUi1SM1I/UkBSTFJeUmFSXFKvhH1SglKBUpBSk1KCUVR/u07DTslOwk7oTuFO607eThtP804iT2RP9U4lTydPCU8rT15PZ084ZVpPXU8AAK6Mr4ywjLGMsoyzjLSMtYy2jLeMuIy5jLqMu4y8jL2Mvoy/jMCMwYzCjMOMxIzFjMaMx4zIjMmMyozLjMyMzYzOjM+M0IzRjNKM04zUjNWM1ozXjNiM2YzajNuM3IzdjN6M34zgjOGM4ozjjOSM5YzmjOeM6IzpjOqM64zsjO2M7ozvjPCM8YzyjPOM9Iz1jPaM94z4jPmM+oz7jPyM/Yz+jP+MAI0BjQKNA40EjQWNBo0HjQiNCY0KjQuNDI0NjV9PV08yTz1Pdk90T5FPiU+DT49Pfk97T6pPfE+sT5RP5k/oT+pPxU/aT+NP3E/RT99P+E8pUExQ808sUA9QLlAtUP5PHFAMUCVQKFB+UENQVVBIUE5QbFB7UKVQp1CpULpQ1lAGUe1Q7FDmUO5QB1ELUd1OPWxYT2VPzk+gn0ZsdHxuUf1dyZ6YmYFRFFn5Ug1TB4oQU+tRGVlVUaBOVlGzTm6IpIi1ThSB0oiAeTRbA4i4f6tRsVG9UbxRAAAOjQ+NEI0RjRKNE40UjRWNFo0XjRiNGY0ajRuNHI0gjVGNUo1XjV+NZY1ojWmNao1sjW6Nb41xjXKNeI15jXqNe418jX2Nfo1/jYCNgo2DjYaNh42IjYmNjI2NjY6Nj42QjZKNk42VjZaNl42YjZmNmo2bjZyNnY2ejaCNoY2ijaSNpY2mjaeNqI2pjaqNq42sja2Nro2vjbCNso22jbeNuY27jb2NwI3BjcKNxY3HjciNyY3Kjc2N0I3SjdON1I3HUZZRolGlUaCLpouni6qLtIu1i7eLwovDi8uLz4vOi9KL04vUi9aL2IvZi9yL34vgi+SL6Ivpi+6L8Ivzi/aL+Yv8i/+LAIwCjASMB4wMjA+MEYwSjBSMFYwWjBmMG4wYjB2MH4wgjCGMJYwnjCqMK4wujC+MMowzjDWMNoxpU3pTHZYiliGWMZYqlj2WPJZClkmWVJZflmeWbJZylnSWiJaNlpeWsJaXkJuQnZCZkKyQoZC0kLOQtpC6kAAA1Y3YjdmN3I3gjeGN4o3ljeaN543pje2N7o3wjfGN8o30jfaN/I3+jf+NAI4BjgKOA44EjgaOB44IjguODY4OjhCOEY4SjhOOFY4WjheOGI4ZjhqOG44cjiCOIY4kjiWOJo4njiiOK44tjjCOMo4zjjSONo43jjiOO448jj6OP45DjkWORo5Mjk2OTo5PjlCOU45UjlWOVo5XjliOWo5bjlyOXY5ejl+OYI5hjmKOY45kjmWOZ45ojmqOa45ujnGOuJCwkM+QxZC+kNCQxJDHkNOQ5pDikNyQ15DbkOuQ75D+kASRIpEekSORMZEvkTmRQ5FGkQ1SQlmiUqxSrVK+Uv9U0FLWUvBS31Pucc139F71UfxRL5u2UwFfWnXvXUxXqVehV35YvFjFWNFYKVcsVypXM1c5Vy5XL1dcVztXQldpV4VXa1eGV3xXe1doV21XdldzV61XpFeMV7JXz1enV7RXk1egV9VX2FfaV9lX0le4V/RX71f4V+RX3VcAAHOOdY53jniOeY56jnuOfY5+joCOgo6DjoSOho6IjomOio6LjoyOjY6OjpGOko6TjpWOlo6XjpiOmY6ajpuOnY6fjqCOoY6ijqOOpI6ljqaOp46ojqmOqo6tjq6OsI6xjrOOtI61jraOt464jrmOu468jr2Ovo6/jsCOwY7CjsOOxI7FjsaOx47IjsmOyo7LjsyOzY7PjtCO0Y7SjtOO1I7VjtaO147YjtmO2o7bjtyO3Y7ejt+O4I7hjuKO447kjgtYDVj9V+1XAFgeWBlYRFggWGVYbFiBWIlYmliAWKiZGZ//YXmCfYJ/go+CioKogoSCjoKRgpeCmYKrgriCvoKwgsiCyoLjgpiCt4KugsuCzILBgqmCtIKhgqqCn4LEgs6CpILhggmD94Lkgg+DB4PcgvSC0oLYggyD+4LTghGDGoMGgxSDFYPggtWCHINRg1uDXIMIg5KDPIM0gzGDm4Negy+DT4NHg0ODX4NAgxeDYIMtgzqDM4Nmg2WDAADljuaO547ojumO6o7rjuyO7Y7uju+O8I7xjvKO8470jvWO9o73jviO+Y76jvuO/I79jv6O/44AjwGPAo8DjwSPBY8GjwePCI8JjwqPC48Mjw2PDo8PjxCPEY8SjxOPFI8VjxaPF48YjxmPGo8bjxyPHY8ejx+PII8hjyKPI48kjyWPJo8njyiPKY8qjyuPLI8tjy6PL48wjzGPMo8zjzSPNY82jzePOI85jzqPO488jz2PPo8/j0CPQY9Cj0OPRI9ogxuDaYNsg2qDbYNug7CDeIOzg7SDoIOqg5ODnIOFg3yDtoOpg32DuIN7g5iDnoOog7qDvIPBgwGE5YPYgwdYGIQLhN2D/YPWgxyEOIQRhAaE1IPfgw+EA4T4g/mD6oPFg8CDJoTwg+GDXIRRhFqEWYRzhIeEiIR6hImEeIQ8hEaEaYR2hIyEjoQxhG2EwYTNhNCE5oS9hNOEyoS/hLqE4IShhLmEtISXhOWE44QMhQ11OIXwhDmFH4U6hQAARY9Gj0ePSI9Jj0qPS49Mj02PTo9Pj1CPUY9Sj1OPVI9Vj1aPV49Yj1mPWo9bj1yPXY9ej1+PYI9hj2KPY49kj2WPao+Aj4yPko+dj6CPoY+ij6SPpY+mj6ePqo+sj62Pro+vj7KPs4+0j7WPt4+4j7qPu4+8j7+PwI/Dj8aPyY/Kj8uPzI/Nj8+P0o/Wj9eP2o/gj+GP44/nj+yP74/xj/KP9I/1j/aP+o/7j/yP/o//jweQCJAMkA6QE5AVkBiQVoU7hf+E/IRZhUiFaIVkhV6FeoWid0OFcoV7haSFqIWHhY+FeYWuhZyFhYW5hbeFsIXThcGF3IX/hSeGBYYphhaGPIb+XghfPFlBWTeAVVlaWVhZD1MiXCVcLFw0XExiamKfYrtiymLaYtdi7mIiY/ZiOWNLY0NjrWP2Y3FjemOOY7RjbWOsY4pjaWOuY7xj8mP4Y+Bj/2PEY95jzmNSZMZjvmNFZEFkC2QbZCBkDGQmZCFkXmSEZG1klmQAABmQHJAjkCSQJZAnkCiQKZAqkCuQLJAwkDGQMpAzkDSQN5A5kDqQPZA/kECQQ5BFkEaQSJBJkEqQS5BMkE6QVJBVkFaQWZBakFyQXZBekF+QYJBhkGSQZpBnkGmQapBrkGyQb5BwkHGQcpBzkHaQd5B4kHmQepB7kHyQfpCBkISQhZCGkIeQiZCKkIyQjZCOkI+QkJCSkJSQlpCYkJqQnJCekJ+QoJCkkKWQp5CokKmQq5CtkLKQt5C8kL2Qv5DAkHpkt2S4ZJlkumTAZNBk12TkZOJkCWUlZS5lC1/SXxl1EV9fU/FT/VPpU+hT+1MSVBZUBlRLVFJUU1RUVFZUQ1QhVFdUWVQjVDJUglSUVHdUcVRkVJpUm1SEVHZUZlSdVNBUrVTCVLRU0lSnVKZU01TUVHJUo1TVVLtUv1TMVNlU2lTcVKlUqlSkVN1Uz1TeVBtV51QgVf1UFFXzVCJVI1UPVRFVJ1UqVWdVj1W1VUlVbVVBVVVVP1VQVTxVAADCkMOQxpDIkMmQy5DMkM2Q0pDUkNWQ1pDYkNmQ2pDekN+Q4JDjkOSQ5ZDpkOqQ7JDukPCQ8ZDykPOQ9ZD2kPeQ+ZD6kPuQ/JD/kACRAZEDkQWRBpEHkQiRCZEKkQuRDJENkQ6RD5EQkRGREpETkRSRFZEWkReRGJEakRuRHJEdkR+RIJEhkSSRJZEmkSeRKJEpkSqRK5EskS2RLpEwkTKRM5E0kTWRNpE3kTiROpE7kTyRPZE+kT+RQJFBkUKRRJE3VVZVdVV2VXdVM1UwVVxVi1XSVYNVsVW5VYhVgVWfVX5V1lWRVXtV31W9Vb5VlFWZVepV91XJVR9W0VXrVexV1FXmVd1VxFXvVeVV8lXzVcxVzVXoVfVV5FWUjx5WCFYMVgFWJFYjVv5VAFYnVi1WWFY5VldWLFZNVmJWWVZcVkxWVFaGVmRWcVZrVntWfFaFVpNWr1bUVtdW3VbhVvVW61b5Vv9WBFcKVwlXHFcPXhleFF4RXjFeO148XgAARZFHkUiRUZFTkVSRVZFWkViRWZFbkVyRX5FgkWaRZ5FokWuRbZFzkXqRe5F8kYCRgZGCkYORhJGGkYiRipGOkY+Rk5GUkZWRlpGXkZiRmZGckZ2RnpGfkaCRoZGkkaWRppGnkaiRqZGrkayRsJGxkbKRs5G2kbeRuJG5kbuRvJG9kb6Rv5HAkcGRwpHDkcSRxZHGkciRy5HQkdKR05HUkdWR1pHXkdiR2ZHakduR3ZHekd+R4JHhkeKR45HkkeWRN15EXlReW15eXmFejFx6XI1ckFyWXIhcmFyZXJFcmlycXLVcoly9XKxcq1yxXKNcwVy3XMRc0lzkXMtc5VwCXQNdJ10mXS5dJF0eXQZdG11YXT5dNF09XWxdW11vXV1da11LXUpdaV10XYJdmV2dXXOMt13FXXNfd1+CX4dfiV+MX5VfmV+cX6hfrV+1X7xfYohhX61ysHK0crdyuHLDcsFyznLNctJy6HLvculy8nL0cvdyAXPzcgNz+nIAAOaR55HokemR6pHrkeyR7ZHuke+R8JHxkfKR85H0kfWR9pH3kfiR+ZH6kfuR/JH9kf6R/5EAkgGSApIDkgSSBZIGkgeSCJIJkgqSC5IMkg2SDpIPkhCSEZISkhOSFJIVkhaSF5IYkhmSGpIbkhySHZIekh+SIJIhkiKSI5IkkiWSJpInkiiSKZIqkiuSLJItki6SL5IwkjGSMpIzkjSSNZI2kjeSOJI5kjqSO5I8kj2SPpI/kkCSQZJCkkOSRJJFkvtyF3MTcyFzCnMecx1zFXMiczlzJXMsczhzMXNQc01zV3Ngc2xzb3N+cxuCJVnnmCRZAlljmWeZaJlpmWqZa5lsmXSZd5l9mYCZhJmHmYqZjZmQmZGZk5mUmZWZgF6RXotell6lXqBeuV61Xr5es15TjdJe0V7bXuhe6l66gcRfyV/WX89fA2DuXwRg4V/kX/5fBWAGYOpf7V/4XxlgNWAmYBtgD2ANYClgK2AKYD9gIWB4YHlge2B6YEJgAABGkkeSSJJJkkqSS5JMkk2STpJPklCSUZJSklOSVJJVklaSV5JYklmSWpJbklySXZJekl+SYJJhkmKSY5JkkmWSZpJnkmiSaZJqkmuSbJJtkm6Sb5JwknGScpJzknWSdpJ3kniSeZJ6knuSfJJ9kn6Sf5KAkoGSgpKDkoSShZKGkoeSiJKJkoqSi5KMko2Sj5KQkpGSkpKTkpSSlZKWkpeSmJKZkpqSm5Kckp2SnpKfkqCSoZKikqOSpJKlkqaSp5JqYH1glmCaYK1gnWCDYJJgjGCbYOxgu2CxYN1g2GDGYNpgtGAgYSZhFWEjYfRgAGEOYSthSmF1YaxhlGGnYbdh1GH1Yd1fs5bpleuV8ZXzlfWV9pX8lf6VA5YElgaWCJYKlguWDJYNlg+WEpYVlhaWF5YZlhqWLE4/chViNWxUbFxsSmyjbIVskGyUbIxsaGxpbHRsdmyGbKls0GzUbK1s92z4bPFs12yybOBs1mz6bOts7myxbNNs72z+bAAAqJKpkqqSq5Kskq2Sr5KwkrGSspKzkrSStZK2kreSuJK5krqSu5K8kr2SvpK/ksCSwZLCksOSxJLFksaSx5LJksqSy5LMks2SzpLPktCS0ZLSktOS1JLVktaS15LYktmS2pLbktyS3ZLekt+S4JLhkuKS45LkkuWS5pLnkuiS6ZLqkuuS7JLtku6S75LwkvGS8pLzkvSS9ZL2kveS+JL5kvqS+5L8kv2S/pL/kgCTAZMCkwOTBJMFkwaTB5MIkwmTOW0nbQxtQ21IbQdtBG0ZbQ5tK21NbS5tNW0abU9tUm1UbTNtkW1vbZ5toG1ebZNtlG1cbWBtfG1jbRpux23Fbd5tDm6/beBtEW7mbd1t2W0WbqttDG6ubStubm5Obmtusm5fboZuU25UbjJuJW5Ebt9usW6YbuBuLW/ibqVup269brtut27XbrRuz26PbsJun25ib0ZvR28kbxVv+W4vbzZvS290bypvCW8pb4lvjW+Mb3hvcm98b3pv0W8AAAqTC5MMkw2TDpMPkxCTEZMSkxOTFJMVkxaTF5MYkxmTGpMbkxyTHZMekx+TIJMhkyKTI5MkkyWTJpMnkyiTKZMqkyuTLJMtky6TL5MwkzGTMpMzkzSTNZM2kzeTOJM5kzqTO5M8kz2TP5NAk0GTQpNDk0STRZNGk0eTSJNJk0qTS5NMk02TTpNPk1CTUZNSk1OTVJNVk1aTV5NYk1mTWpNbk1yTXZNek1+TYJNhk2KTY5Nkk2WTZpNnk2iTaZNrk8lvp2+5b7Zvwm/hb+5v3m/gb+9vGnAjcBtwOXA1cE9wXnCAW4RblVuTW6VbuFsvdZ6aNGTkW+5bMInwW0eOB4u2j9OP1Y/lj+6P5I/pj+aP84/ojwWQBJALkCaQEZANkBaQIZA1kDaQLZAvkESQUZBSkFCQaJBYkGKQW5C5ZnSQfZCCkIiQg5CLkFBfV19WX1hfO1yrVFBcWVxxW2NcZly8fypfKV8tX3SCPF87m25cgVmDWY1ZqVmqWaNZAABsk22TbpNvk3CTcZNyk3OTdJN1k3aTd5N4k3mTepN7k3yTfZN+k3+TgJOBk4KTg5OEk4WThpOHk4iTiZOKk4uTjJONk46TkJORk5KTk5OUk5WTlpOXk5iTmZOak5uTnJOdk56Tn5Ogk6GTopOjk6STpZOmk6eTqJOpk6qTq5Osk62TrpOvk7CTsZOyk7OTtJO1k7aTt5O4k7mTupO7k7yTvZO+k7+TwJPBk8KTw5PEk8WTxpPHk8iTyZPLk8yTzZOXWcpZq1meWaRZ0lmyWa9Z11m+WQVaBlrdWQha41nYWflZDFoJWjJaNFoRWiNaE1pAWmdaSlpVWjxaYlp1WuyAqlqbWndaelq+WutaslrSWtRauFrgWuNa8VrWWuZa2FrcWglbF1sWWzJbN1tAWxVcHFxaW2Vbc1tRW1NbYlt1mneaeJp6mn+afZqAmoGahZqImoqakJqSmpOalpqYmpuanJqdmp+aoJqimqOapZqnmp9+oX6jfqV+qH6pfgAAzpPPk9CT0ZPSk9OT1JPVk9eT2JPZk9qT25Pck92T3pPfk+CT4ZPik+OT5JPlk+aT55Pok+mT6pPrk+yT7ZPuk++T8JPxk/KT85P0k/WT9pP3k/iT+ZP6k/uT/JP9k/6T/5MAlAGUApQDlASUBZQGlAeUCJQJlAqUC5QMlA2UDpQPlBCUEZQSlBOUFJQVlBaUF5QYlBmUGpQblByUHZQelB+UIJQhlCKUI5QklCWUJpQnlCiUKZQqlCuULJQtlC6UrX6wfr5+wH7BfsJ+yX7Lfsx+0H7Uftd+237gfuF+6H7rfu5+737xfvJ+DX/2fvp++37+fgF/An8Dfwd/CH8Lfwx/D38RfxJ/F38Zfxx/G38ffyF/In8jfyR/JX8mfyd/Kn8rfyx/LX8vfzB/MX8yfzN/NX96Xn91210+dZWQjnORc65zonOfc89zwnPRc7dzs3PAc8lzyHPlc9lzfJgKdOlz53Pec7pz8nMPdCp0W3QmdCV0KHQwdC50LHQAAC+UMJQxlDKUM5Q0lDWUNpQ3lDiUOZQ6lDuUPJQ9lD+UQJRBlEKUQ5RElEWURpRHlEiUSZRKlEuUTJRNlE6UT5RQlFGUUpRTlFSUVZRWlFeUWJRZlFqUW5RclF2UXpRflGCUYZRilGOUZJRllGaUZ5RolGmUapRslG2UbpRvlHCUcZRylHOUdJR1lHaUd5R4lHmUepR7lHyUfZR+lH+UgJSBlIKUg5SElJGUlpSYlMeUz5TTlNSU2pTmlPuUHJUglRt0GnRBdFx0V3RVdFl0d3RtdH50nHSOdIB0gXSHdIt0nnSodKl0kHSndNJ0unTql+uX7JdMZ1NnXmdIZ2lnpWeHZ2pnc2eYZ6dndWeoZ55nrWeLZ3dnfGfwZwlo2GcKaOlnsGcMaNlntWfaZ7Nn3WcAaMNnuGfiZw5owWf9ZzJoM2hgaGFoTmhiaERoZGiDaB1oVWhmaEFoZ2hAaD5oSmhJaClotWiPaHRod2iTaGtowmhuafxoH2kgafloAAAnlTOVPZVDlUiVS5VVlVqVYJVulXSVdZV3lXiVeZV6lXuVfJV9lX6VgJWBlYKVg5WElYWVhpWHlYiViZWKlYuVjJWNlY6Vj5WQlZGVkpWTlZSVlZWWlZeVmJWZlZqVm5WclZ2VnpWflaCVoZWilaOVpJWllaaVp5WolamVqpWrlayVrZWula+VsJWxlbKVs5W0lbWVtpW3lbiVuZW6lbuVvJW9lb6Vv5XAlcGVwpXDlcSVxZXGlceVyJXJlcqVy5UkafBoC2kBaVdp42gQaXFpOWlgaUJpXWmEaWtpgGmYaXhpNGnMaYdpiGnOaYlpZmljaXlpm2mnabtpq2mtadRpsWnBacpp32mVaeBpjWn/aS9q7WkXahhqZWryaURqPmqgalBqW2o1ao5qeWo9aihqWGp8apFqkGqpapdqq2o3c1JzgWuCa4drhGuSa5NrjWuaa5troWuqa2uPbY9xj3KPc491j3aPeI93j3mPeo98j36PgY+Cj4SPh4+LjwAAzJXNlc6Vz5XQldGV0pXTldSV1ZXWldeV2JXZldqV25Xcld2V3pXfleCV4ZXileOV5JXlleaV55Xslf+VB5YTlhiWG5YeliCWI5YkliWWJpYnliiWKZYrliyWLZYvljCWN5Y4ljmWOpY+lkGWQ5ZKlk6WT5ZRllKWU5ZWlleWWJZZllqWXJZdll6WYJZjlmWWZpZrlm2WbpZvlnCWcZZzlniWeZZ6lnuWfJZ9ln6Wf5aAloGWgpaDloSWh5aJloqWjY+Oj4+PmI+aj86OC2IXYhtiH2IiYiFiJWIkYixi54HvdPR0/3QPdRF1E3U0Ze5l72XwZQpmGWZyZwNmFWYAZoVw92YdZjRmMWY2ZjVmBoBfZlRmQWZPZlZmYWZXZndmhGaMZqdmnWa+Zttm3GbmZulmMo0zjTaNO409jUCNRY1GjUiNSY1HjU2NVY1ZjceJyonLicyJzonPidCJ0Ylucp9yXXJmcm9yfnJ/coRyi3KNco9yknIIYzJjsGMAAIyWjpaRlpKWk5aVlpaWmpablp2WnpaflqCWoZailqOWpJallqaWqJaplqqWq5aslq2WrpavlrGWspa0lrWWt5a4lrqWu5a/lsKWw5bIlsqWy5bQltGW05bUltaW15bYltmW2pbbltyW3Zbelt+W4ZbiluOW5JblluaW55brluyW7ZbulvCW8ZbylvSW9Zb4lvqW+5b8lv2W/5YClwOXBZcKlwuXDJcQlxGXEpcUlxWXF5cYlxmXGpcblx2XH5cglz9k2GQEgOpr82v9a/Vr+WsFbAdsBmwNbBVsGGwZbBpsIWwpbCRsKmwybDVlVWVrZU1yUnJWcjByYoYWUp+AnICTgLyACme9gLGAq4CtgLSAt4DngOiA6YDqgNuAwoDEgNmAzYDXgBBn3YDrgPGA9IDtgA2BDoHygPyAFWcSgVqMNoEegSyBGIEygUiBTIFTgXSBWYFagXGBYIFpgXyBfYFtgWeBTVi1WoiBgoGRgdVuo4GqgcyBJmfKgbuBAAAhlyKXI5cklyWXJpcnlyiXKZcrlyyXLpcvlzGXM5c0lzWXNpc3lzqXO5c8lz2XP5dAl0GXQpdDl0SXRZdGl0eXSJdJl0qXS5dMl02XTpdPl1CXUZdUl1WXV5dYl1qXXJddl1+XY5dkl2aXZ5dol2qXa5dsl22Xbpdvl3CXcZdyl3WXd5d4l3mXepd7l32Xfpd/l4CXgZeCl4OXhJeGl4eXiJeJl4qXjJeOl4+XkJeTl5WXlpeXl5mXmpebl5yXnZfBgaaBJGs3azlrQ2tGa1lr0ZjSmNOY1ZjZmNqYs2tAX8Jr84mQZVGfk2W8ZcZlxGXDZcxlzmXSZdZlgHCccJZwnXC7cMBwt3CrcLFw6HDKcBBxE3EWcS9xMXFzcVxxaHFFcXJxSnF4cXpxmHGzcbVxqHGgceBx1HHncflxHXIocmxwGHFmcblxPmI9YkNiSGJJYjt5QHlGeUl5W3lceVN5WnlieVd5YHlveWd5enmFeYp5mnmnebN50V/QXwAAnpefl6GXopekl6WXppenl6iXqZeql6yXrpewl7GXs5e1l7aXt5e4l7mXupe7l7yXvZe+l7+XwJfBl8KXw5fEl8WXxpfHl8iXyZfKl8uXzJfNl86Xz5fQl9GX0pfTl9SX1ZfWl9eX2JfZl9qX25fcl92X3pffl+CX4Zfil+OX5Jfll+iX7pfvl/CX8Zfyl/SX95f4l/mX+pf7l/yX/Zf+l/+XAJgBmAKYA5gEmAWYBpgHmAiYCZgKmAuYDJgNmA6YPGBdYFpgZ2BBYFlgY2CrYAZhDWFdYalhnWHLYdFhBmKAgH+Ak2z2bPxt9nf4dwB4CXgXeBh4EXirZS14HHgdeDl4Ong7eB94PHgleCx4I3gpeE54bXhWeFd4JnhQeEd4THhqeJt4k3iaeId4nHiheKN4sni5eKV41HjZeMl47HjyeAV59HgTeSR5Hnk0eZuf+Z77nvye8XYEdw13+XYHdwh3Gncidxl3LXcmdzV3OHdQd1F3R3dDd1p3aHcAAA+YEJgRmBKYE5gUmBWYFpgXmBiYGZgamBuYHJgdmB6YH5ggmCGYIpgjmCSYJZgmmCeYKJgpmCqYK5gsmC2YLpgvmDCYMZgymDOYNJg1mDaYN5g4mDmYOpg7mDyYPZg+mD+YQJhBmEKYQ5hEmEWYRphHmEiYSZhKmEuYTJhNmE6YT5hQmFGYUphTmFSYVZhWmFeYWJhZmFqYW5hcmF2YXphfmGCYYZhimGOYZJhlmGaYZ5homGmYaphrmGyYbZhumGJ3ZXd/d413fXeAd4x3kXefd6B3sHe1d713OnVAdU51S3VIdVt1cnV5dYN1WH9hf19/SIpof3R/cX95f4F/fn/NduV2MoiFlIaUh5SLlIqUjJSNlI+UkJSUlJeUlZSalJuUnJSjlKSUq5SqlK2UrJSvlLCUspS0lLaUt5S4lLmUupS8lL2Uv5TElMiUyZTKlMuUzJTNlM6U0JTRlNKU1ZTWlNeU2ZTYlNuU3pTflOCU4pTklOWU55TolOqUAABvmHCYcZhymHOYdJiLmI6YkpiVmJmYo5iomKmYqpirmKyYrZiumK+YsJixmLKYs5i0mLWYtpi3mLiYuZi6mLuYvJi9mL6Yv5jAmMGYwpjDmMSYxZjGmMeYyJjJmMqYy5jMmM2Yz5jQmNSY1pjXmNuY3JjdmOCY4ZjimOOY5JjlmOaY6ZjqmOuY7JjtmO6Y75jwmPGY8pjzmPSY9Zj2mPeY+Jj5mPqY+5j8mP2Y/pj/mACZAZkCmQOZBJkFmQaZB5nplOuU7pTvlPOU9JT1lPeU+ZT8lP2U/5QDlQKVBpUHlQmVCpUNlQ6VD5USlROVFJUVlRaVGJUblR2VHpUflSKVKpUrlSmVLJUxlTKVNJU2lTeVOJU8lT6VP5VClTWVRJVFlUaVSZVMlU6VT5VSlVOVVJVWlVeVWJVZlVuVXpVflV2VYZVilWSVZZVmlWeVaJVplWqVa5VslW+VcZVylXOVOpXnd+x3yZbVee1543nreQZ6R10DegJ6HnoUegAACJkJmQqZC5kMmQ6ZD5kRmRKZE5kUmRWZFpkXmRiZGZkamRuZHJkdmR6ZH5kgmSGZIpkjmSSZJZkmmSeZKJkpmSqZK5ksmS2ZL5kwmTGZMpkzmTSZNZk2mTeZOJk5mTqZO5k8mT2ZPpk/mUCZQZlCmUOZRJlFmUaZR5lImUmZSplLmUyZTZlOmU+ZUJlRmVKZU5lWmVeZWJlZmVqZW5lcmV2ZXplfmWCZYZlimWSZZplzmXiZeZl7mX6ZgpmDmYmZOXo3elF6z56lmXB6iHaOdpN2mXakdt504HQsdSCeIp4onimeKp4rniyeMp4xnjaeOJ43njmeOp4+nkGeQp5EnkaeR55InkmeS55Mnk6eUZ5VnleeWp5bnlyeXp5jnmaeZ55onmmeap5rnmyecZ5tnnOeknWUdZZ1oHWddax1o3WzdbR1uHXEdbF1sHXDdcJ11nXNdeN16HXmdeR163XndQN28XX8df91EHYAdgV2DHYXdgp2JXYYdhV2GXYAAIyZjpmamZuZnJmdmZ6Zn5mgmaGZopmjmaSZppmnmamZqpmrmayZrZmuma+ZsJmxmbKZs5m0mbWZtpm3mbiZuZm6mbuZvJm9mb6Zv5nAmcGZwpnDmcSZxZnGmceZyJnJmcqZy5nMmc2ZzpnPmdCZ0ZnSmdOZ1JnVmdaZ15nYmdmZ2pnbmdyZ3Znemd+Z4JnhmeKZ45nkmeWZ5pnnmeiZ6ZnqmeuZ7Jntme6Z75nwmfGZ8pnzmfSZ9Zn2mfeZ+Jn5mRt2PHYidiB2QHYtdjB2P3Y1dkN2PnYzdk12XnZUdlx2VnZrdm92yn/menh6eXqAeoZ6iHqVeqZ6oHqseqh6rXqzemSIaYhyiH2If4iCiKKIxoi3iLyIyYjiiM6I44jliPGIGon8iOiI/ojwiCGJGYkTiRuJCok0iSuJNolBiWaJe4mLdeWAsna0dtx3EoAUgBaAHIAggCKAJYAmgCeAKYAogDGAC4A1gEOARoBNgFKAaYBxgIOJeJiAmIOYAAD6mfuZ/Jn9mf6Z/5kAmgGaApoDmgSaBZoGmgeaCJoJmgqaC5oMmg2aDpoPmhCaEZoSmhOaFJoVmhaaF5oYmhmaGpobmhyaHZoemh+aIJohmiKaI5okmiWaJponmiiaKZoqmiuaLJotmi6aL5owmjGaMpozmjSaNZo2mjeaOJo5mjqaO5o8mj2aPpo/mkCaQZpCmkOaRJpFmkaaR5pImkmaSppLmkyaTZpOmk+aUJpRmlKaU5pUmlWaVppXmliaWZqJmIyYjZiPmJSYmpibmJ6Yn5ihmKKYpZimmE2GVIZshm6Gf4Z6hnyGe4aoho2Gi4ashp2Gp4ajhqqGk4aphraGxIa1hs6GsIa6hrGGr4bJhs+GtIbphvGG8obthvOG0IYTh96G9IbfhtiG0YYDhweH+IYIhwqHDYcJhyOHO4cehyWHLocahz6HSIc0hzGHKYc3hz+Hgocih32Hfod7h2CHcIdMh26Hi4dTh2OHfIdkh1mHZYeTh6+HqIfShwAAWppbmlyaXZpeml+aYJphmmKaY5pkmmWaZppnmmiaaZpqmmuacpqDmomajZqOmpSalZqZmqaaqZqqmquarJqtmq6ar5qymrOatJq1mrmau5q9mr6av5rDmsSaxprHmsiayZrKms2azprPmtCa0prUmtWa1prXmtma2prbmtya3ZremuCa4prjmuSa5Zrnmuia6Zrqmuya7prwmvGa8przmvSa9Zr2mvea+Jr6mvya/Zr+mv+aAJsBmwKbBJsFmwabxoeIh4WHrYeXh4OHq4flh6yHtYezh8uH04e9h9GHwIfKh9uH6ofgh+6HFogTiP6HCogbiCGIOYg8iDZ/Qn9Ef0V/EIL6ev16CHsDewR7FXsKeyt7D3tHezh7KnsZey57MXsgeyV7JHszez57HntYe1p7RXt1e0x7XXtge257e3tie3J7cXuQe6Z7p3u4e6x7nXuoe4V7qnuce6J7q3u0e9F7wXvMe9172nvle+Z76nsMfP57/HsPfBZ8C3wAAAebCZsKmwubDJsNmw6bEJsRmxKbFJsVmxabF5sYmxmbGpsbmxybHZsemyCbIZsimySbJZsmmyebKJspmyqbK5ssmy2bLpswmzGbM5s0mzWbNps3mzibOZs6mz2bPps/m0CbRptKm0ubTJtOm1CbUptTm1WbVptXm1ibWZtam1ubXJtdm16bX5tgm2GbYptjm2SbZZtmm2ebaJtpm2qba5tsm22bbptvm3CbcZtym3ObdJt1m3abd5t4m3mbept7mx98KnwmfDh8QXxAfP6BAYICggSC7IFEiCGCIoIjgi2CL4IogiuCOII7gjOCNII+gkSCSYJLgk+CWoJfgmiCfoiFiIiI2IjfiF6JnX+ff6d/r3+wf7J/fHxJZZF8nXycfJ58onyyfLx8vXzBfMd8zHzNfMh8xXzXfOh8boKoZr9/zn/Vf+V/4X/mf+l/7n/zf/h8d32mfa59R36bfrietJ5zjYSNlI2RjbGNZ41tjUeMSYxKkVCRTpFPkWSRAAB8m32bfpt/m4CbgZuCm4ObhJuFm4abh5uIm4mbipuLm4ybjZuOm4+bkJuRm5Kbk5uUm5WblpuXm5ibmZuam5ubnJudm56bn5ugm6Gbopujm6SbpZumm6ebqJupm6qbq5usm62brpuvm7CbsZuym7ObtJu1m7abt5u4m7mbupu7m7ybvZu+m7+bwJvBm8Kbw5vEm8WbxpvHm8ibyZvKm8ubzJvNm86bz5vQm9Gb0pvTm9Sb1ZvWm9eb2JvZm9qb25tikWGRcJFpkW+RfZF+kXKRdJF5kYyRhZGQkY2RkZGikaORqpGtka6Rr5G1kbSRupFVjH6euI3rjQWOWY5pjrWNv428jbqNxI3WjdeN2o3ejc6Nz43bjcaN7I33jfiN4435jfuN5I0Jjv2NFI4djh+OLI4ujiOOL446jkCOOY41jj2OMY5JjkGOQo5RjlKOSo5wjnaOfI5vjnSOhY6PjpSOkI6cjp6OeIyCjIqMhYyYjJSMm2XWid6J2onciQAA3Jvdm96b35vgm+Gb4pvjm+Sb5Zvmm+eb6Jvpm+qb65vsm+2b7pvvm/Cb8Zvym/Ob9Jv1m/ab95v4m/mb+pv7m/yb/Zv+m/+bAJwBnAKcA5wEnAWcBpwHnAicCZwKnAucDJwNnA6cD5wQnBGcEpwTnBScFZwWnBecGJwZnBqcG5wcnB2cHpwfnCCcIZwinCOcJJwlnCacJ5wonCmcKpwrnCycLZwunC+cMJwxnDKcM5w0nDWcNpw3nDicOZw6nDuc5Ynrie+JPoomi1OX6Zbzlu+WBpcBlwiXD5cOlyqXLZcwlz6XgJ+Dn4Wfhp+Hn4ifiZ+Kn4yf/p4Lnw2fuZa8lr2WzpbSlr934JaOkq6SyJI+k2qTypOPkz6Ua5R/nIKchZyGnIeciJwjeoucjpyQnJGckpyUnJWcmpybnJ6cn5ygnKGcopyjnKWcppynnKicqZyrnK2crpywnLGcspyznLSctZy2nLecupy7nLycvZzEnMWcxpzHnMqcy5wAADycPZw+nD+cQJxBnEKcQ5xEnEWcRpxHnEicSZxKnEucTJxNnE6cT5xQnFGcUpxTnFScVZxWnFecWJxZnFqcW5xcnF2cXpxfnGCcYZxinGOcZJxlnGacZ5xonGmcapxrnGycbZxunG+ccJxxnHKcc5x0nHWcdpx3nHiceZx6nHucfZx+nICcg5yEnImcipyMnI+ck5yWnJecmJyZnJ2cqpysnK+cuZy+nL+cwJzBnMKcyJzJnNGc0pzanNuc4JzhnMyczZzOnM+c0JzTnNSc1ZzXnNic2ZzcnN2c35zinHyXhZeRl5KXlJevl6uXo5eyl7SXsZqwmreaWJ62mrqavJrBmsCaxZrCmsuazJrRmkWbQ5tHm0mbSJtNm1Gb6JgNmS6ZVZlUmd+a4Zrmmu+a65r7mu2a+ZoImw+bE5sfmyObvZ6+njt+gp6Hnoiei56SntaTnZ6fntue3J7dnuCe357inume557lnuqe754inyyfL585nzefPZ8+n0SfAADjnOSc5ZzmnOec6JzpnOqc65zsnO2c7pzvnPCc8ZzynPOc9Jz1nPac95z4nPmc+pz7nPyc/Zz+nP+cAJ0BnQKdA50EnQWdBp0HnQidCZ0KnQudDJ0NnQ6dD50QnRGdEp0TnRSdFZ0WnRedGJ0ZnRqdG50cnR2dHp0fnSCdIZ0inSOdJJ0lnSadJ50onSmdKp0rnSydLZ0unS+dMJ0xnTKdM500nTWdNp03nTidOZ06nTudPJ09nT6dP51AnUGdQp004jXiNuI34jjiOeI64jviPOI94j7iP+JA4kHiQuJD4kTiReJG4kfiSOJJ4kriS+JM4k3iTuJP4lDiUeJS4lPiVOJV4lbiV+JY4lniWuJb4lziXeJe4l/iYOJh4mLiY+Jk4mXiZuJn4mjiaeJq4mvibOJt4m7ib+Jw4nHicuJz4nTideJ24nfieOJ54nrie+J84n3ifuJ/4oDigeKC4oPihOKF4obih+KI4oniiuKL4ozijeKO4o/ikOKR4gAAQ51EnUWdRp1HnUidSZ1KnUudTJ1NnU6dT51QnVGdUp1TnVSdVZ1WnVedWJ1ZnVqdW51cnV2dXp1fnWCdYZ1inWOdZJ1lnWadZ51onWmdap1rnWydbZ1unW+dcJ1xnXKdc510nXWddp13nXideZ16nXudfJ19nX6df52AnYGdgp2DnYSdhZ2GnYediJ2JnYqdi52MnY2djp2PnZCdkZ2SnZOdlJ2VnZadl52YnZmdmp2bnZydnZ2enZ+doJ2hnaKdkuKT4pTileKW4pfimOKZ4prim+Kc4p3inuKf4qDioeKi4qPipOKl4qbip+Ko4qniquKr4qzireKu4q/isOKx4rLis+K04rXituK34rjiueK64rvivOK94r7iv+LA4sHiwuLD4sTixeLG4sfiyOLJ4sriy+LM4s3izuLP4tDi0eLS4tPi1OLV4tbi1+LY4tni2uLb4tzi3eLe4t/i4OLh4uLi4+Lk4uXi5uLn4uji6eLq4uvi7OLt4u7i7+IAAKOdpJ2lnaadp52onamdqp2rnaydrZ2una+dsJ2xnbKds520nbWdtp23nbiduZ26nbudvJ29nb6dv53AncGdwp3DncSdxZ3GncedyJ3Jncqdy53Mnc2dzp3PndCd0Z3SndOd1J3Vndad153Yndmd2p3bndyd3Z3end+d4J3hneKd453kneWd5p3nneid6Z3qneud7J3tne6d753wnfGd8p3znfSd9Z32nfed+J35nfqd+538nf2d/p3/nQCeAZ4CnvDi8eLy4vPi9OL14vbi9+L44vni+uL74vzi/eL+4v/iAOMB4wLjA+ME4wXjBuMH4wjjCeMK4wvjDOMN4w7jD+MQ4xHjEuMT4xTjFeMW4xfjGOMZ4xrjG+Mc4x3jHuMf4yDjIeMi4yPjJOMl4ybjJ+Mo4ynjKuMr4yzjLeMu4y/jMOMx4zLjM+M04zXjNuM34zjjOeM64zvjPOM94z7jP+NA40HjQuND40TjReNG40fjSONJ40rjS+NM403jAAADngSeBZ4GngeeCJ4JngqeC54Mng2eDp4PnhCeEZ4SnhOeFJ4VnhaeF54YnhmeGp4bnhyeHZ4eniSeJ54unjCeNJ47njyeQJ5NnlCeUp5TnlSeVp5Znl2eX55gnmGeYp5lnm6eb55ynnSedZ52nneeeJ55nnqee558nn2egJ6BnoOehJ6FnoaeiZ6KnoyejZ6Ono+ekJ6RnpSelZ6WnpeemJ6Znpqem56cnp6eoJ6hnqKeo56knqWep56onqmeqp5O40/jUONR41LjU+NU41XjVuNX41jjWeNa41vjXONd417jX+Ng42HjYuNj42TjZeNm42fjaONp42rja+Ns423jbuNv43DjceNy43PjdON143bjd+N443njeuN743zjfeN+43/jgOOB44Ljg+OE44XjhuOH44jjieOK44vjjOON447jj+OQ45HjkuOT45TjleOW45fjmOOZ45rjm+Oc453jnuOf46DjoeOi46PjpOOl46bjp+Oo46njquOr4wAAq56snq2erp6vnrCesZ6ynrOetZ62nreeuZ66nryev57AnsGewp7DnsWexp7Hnsieyp7Lnsye0J7SntOe1Z7Wntee2Z7ant6e4Z7jnuSe5p7onuue7J7tnu6e8J7xnvKe8570nvWe9p73nvie+p79nv+eAJ8BnwKfA58EnwWfBp8HnwifCZ8KnwyfD58RnxKfFJ8VnxafGJ8anxufHJ8dnx6fH58hnyOfJJ8lnyafJ58onymfKp8rny2fLp8wnzGfrOOt467jr+Ow47HjsuOz47TjteO247fjuOO547rju+O8473jvuO/48DjwePC48PjxOPF48bjx+PI48njyuPL48zjzePO48/j0OPR49Lj0+PU49Xj1uPX49jj2ePa49vj3OPd497j3+Pg4+Hj4uPj4+Tj5ePm4+fj6OPp4+rj6+Ps4+3j7uPv4/Dj8ePy4/Pj9OP14/bj9+P44/nj+uP74/zj/eP+4//jAOQB5ALkA+QE5AXkBuQH5AjkCeQAADKfM580nzWfNp84nzqfPJ8/n0CfQZ9Cn0OfRZ9Gn0efSJ9Jn0qfS59Mn02fTp9Pn1KfU59Un1WfVp9Xn1ifWZ9an1ufXJ9dn16fX59gn2GfYp9jn2SfZZ9mn2efaJ9pn2qfa59sn22fbp9vn3CfcZ9yn3OfdJ91n3afd594n3mfep97n3yffZ9+n4Gfgp+Nn46fj5+Qn5Gfkp+Tn5SflZ+Wn5efmJ+cn52fnp+hn6Kfo5+kn6WfLPl5+ZX55/nx+QrkC+QM5A3kDuQP5BDkEeQS5BPkFOQV5BbkF+QY5BnkGuQb5BzkHeQe5B/kIOQh5CLkI+Qk5CXkJuQn5CjkKeQq5CvkLOQt5C7kL+Qw5DHkMuQz5DTkNeQ25DfkOOQ55DrkO+Q85D3kPuQ/5EDkQeRC5EPkRORF5EbkR+RI5EnkSuRL5EzkTeRO5E/kUORR5FLkU+RU5FXkVuRX5FjkWeRa5FvkXORd5F7kX+Rg5GHkYuRj5GTkZeRm5GfkAAAM+g36DvoP+hH6E/oU+hj6H/og+iH6I/ok+if6KPop+oEuFugX6BjohC5zNEc0iC6LLrSfnjUaNg42jC6XLm45GDm1n8853zlzOtA5tp+3n047bjzgPKcuMei4n6ouVkBfQa4uN0OzLrYuty476LFDrEO7Lt1D1kRhRkxGuZ8jRylHfEeNR8ouR0l6SX1JgkmDSYVJhkmfSZtJt0m2SbqfVeijTJ9MoEyhTHdMokwTTRRNFU0WTRdNGE0ZTa5Nu59o5GnkauRr5GzkbeRu5G/kcORx5HLkc+R05HXkduR35HjkeeR65HvkfOR95H7kf+SA5IHkguSD5ITkheSG5IfkiOSJ5Irki+SM5I3kjuSP5JDkkeSS5JPklOSV5Jbkl+SY5JnkmuSb5JzkneSe5J/koOSh5KLko+Sk5KXkpuSn5KjkqeSq5KvkrOSt5K7kr+Sw5LHksuSz5LTkteS25LfkuOS55Lrku+S85L3kvuS/5MDkweTC5MPkxOTF5AAA";
var table = null;
var reverse = null;
function ensureTable() {
  if (table) return table;
  const bytes = base64ToBytes(TABLE_B64);
  const out = new Uint16Array(SLOTS);
  for (let i = 0; i < SLOTS; i += 1) {
    const p = i * 2;
    out[i] = (bytes[p] ?? 0) | (bytes[p + 1] ?? 0) << 8;
  }
  table = out;
  return out;
}
function decodeGbk(bytes) {
  const t = ensureTable();
  let out = "";
  for (let i = 0; i < bytes.length; i += 1) {
    const b = bytes[i] ?? 0;
    if (b < 128) {
      out += String.fromCharCode(b);
      continue;
    }
    if (b === 128) {
      out += "€";
      continue;
    }
    const lo = bytes[i + 1] ?? 0;
    if (b < 129 || b > 254 || lo < 64 || lo > 254 || lo === 127) {
      out += "?";
      continue;
    }
    i += 1;
    const slot = (b - 129) * 191 + (lo < 127 ? lo - 64 : lo - 65);
    const code = t[slot] ?? 0;
    out += code ? String.fromCharCode(code) : "?";
  }
  return out;
}
function encodeGbk(text2) {
  if (!reverse) {
    const t = ensureTable();
    reverse = /* @__PURE__ */ new Map();
    for (let i = 0; i < SLOTS; i += 1) {
      const code = t[i] ?? 0;
      if (code && !reverse.has(code)) reverse.set(code, i);
    }
  }
  const out = [];
  for (let i = 0; i < text2.length; i += 1) {
    const code = text2.charCodeAt(i);
    if (code < 128) {
      out.push(code);
      continue;
    }
    const slot = reverse.get(code);
    if (slot === void 0) {
      out.push(63);
      continue;
    }
    const hi = Math.floor(slot / 191) + 129;
    const off = slot % 191;
    const lo = off < 63 ? off + 64 : off + 65;
    out.push(hi, lo);
  }
  return Uint8Array.from(out);
}
function encodeGbkUri(text2) {
  return [...encodeGbk(text2)].map((b) => `%${b.toString(16).toUpperCase().padStart(2, "0")}`).join("");
}

// src/engine/sites/magnet/ainunu.ts
function stripScripts3(html) {
  return String(html ?? "").replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ");
}
async function fetchGbkPage(ctx, pathOrUrl, referer, timeoutMs) {
  const base2 = originOfUrl2(baseUrlOf(ctx)) || baseUrlOf(ctx);
  const url = absoluteUrl2(base2, pathOrUrl);
  const relay = ctx.site.relay;
  const target = relay ? `${relay.url}?u=${encodeURIComponent(url)}` : url;
  const res = await request(target, {
    headers: {
      "User-Agent": MAGNET_UA,
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9",
      Referer: referer,
      ...relay?.token ? { "X-Relay-Token": relay.token } : {}
    },
    timeoutMs,
    responseType: "base64",
    cancelToken: ctx.cancelToken,
    retries: 0
  });
  if (res.status < 200 || res.status >= 400 || !res.body) throw new Error(`GBK 页面获取失败 status=${res.status}`);
  return { html: decodeGbk(base64ToBytes(res.body)), url: res.url || url };
}
function parseSearch5(html, base2) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const clean = stripScripts3(html);
  const start = clean.indexOf('<div class="list">');
  const end = clean.indexOf('<div class="fenye', start >= 0 ? start : 0);
  const scope = start >= 0 ? clean.slice(start, end > start ? end : clean.length) : clean;
  for (const m of scope.matchAll(/<div>\s*<a\b([^>]*)>([\s\S]*?)<\/a>([\s\S]*?)<\/div>/gi)) {
    const attrs = tagAttrs(`<a ${m[1] ?? ""}>`);
    const href = (attrs.href ?? "").trim();
    if (!/\/c\/(?:movie|dsj|zongyi)\/[^"']+\.html/i.test(href)) continue;
    const title = cleanText((m[2] ?? "").replace(/<\/?font\b[^>]*>/gi, ""));
    if (!title) continue;
    const id = absoluteUrl2(base2, href);
    if (seen.has(id)) continue;
    seen.add(id);
    const tail = m[3] ?? "";
    const category = cleanText(firstMatch(/分类：<span>\s*<a\b[^>]*>([\s\S]*?)<\/a>/i, tail));
    const date = cleanText(firstMatch(/日期：<span>\s*([^<]+)<\/span>/i, tail));
    const remarks = [category, date].filter(Boolean).join(" · ");
    out.push({ vod_id: id, vod_name: title, ...remarks ? { vod_remarks: remarks } : {} });
  }
  return out;
}
async function search16(ctx, wd, pg) {
  const kw = String(wd ?? "").trim();
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  if (!kw) return { page: pageNo, pagecount: 1, list: [] };
  const base2 = baseUrlOf(ctx);
  try {
    const path3 = `/plus/search.php?keyword=${encodeGbkUri(kw)}${pageNo > 1 ? `&page=${pageNo}` : ""}`;
    const page = await fetchGbkPage(ctx, path3, `${base2}/`, 18e3);
    const html = page.html;
    const list = parseSearch5(html, originOfUrl2(page.url) || originOfUrl2(base2) || base2);
    let pagecount = pageNo;
    const pm = /共(\d+)页/.exec(html);
    if (pm?.[1]) pagecount = Math.max(pageNo, Number(pm[1]) || pageNo);
    for (const m of html.matchAll(/[?&]page=(\d+)/gi)) {
      const n = Number(m[1]);
      if (Number.isFinite(n) && n > pagecount) pagecount = n;
    }
    return { page: pageNo, pagecount, list };
  } catch (e) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: errorText2(e) };
  }
}
async function detail16(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  const origin = originOfUrl2(baseUrlOf(ctx)) || baseUrlOf(ctx);
  const url = /^https?:\/\//i.test(raw) ? raw : absoluteUrl2(origin, raw);
  try {
    const page = await fetchGbkPage(ctx, url, `${origin}/`, 18e3);
    const html = page.html;
    const base2 = originOfUrl2(page.url) || origin;
    const title = cleanText(firstMatch(/<div\b[^>]*class=["'][^"']*\bbiaoti\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i, html)) || cleanText(firstMatch(/<title[^>]*>([\s\S]*?)<\/title>/i, html)).replace(/[-_].*爱努努.*$/i, "").trim();
    const imgTag = firstMatch(/<div\b[^>]*class=["'][^"']*\bzhengwen\b[^"']*["'][^>]*>[\s\S]*?(<img\b[^>]*>)/i, html);
    const picRaw = imgTag ? tagAttrs(imgTag).src ?? "" : "";
    const pic = picRaw ? absoluteUrl2(base2, picRaw) : "";
    let resUrl = "";
    const resTag = firstMatch(/(<a\b[^>]*\bid=["']ziyuan["'][^>]*>)/i, html);
    if (resTag) resUrl = tagAttrs(resTag).href ?? "";
    if (!resUrl) {
      const a = /<a\b([^>]*)>([^<]*资源页面[^<]*)<\/a>/i.exec(html);
      resUrl = a ? tagAttrs(`<a ${a[1] ?? ""}>`).href ?? "" : "";
    }
    let entries = [];
    if (resUrl) {
      const resource = await fetchHtml(ctx, absoluteUrl2(base2, resUrl), { referer: page.url || url, timeoutMs: 2e4 });
      entries = extractMagnetEntries(stripScripts3(resource.html));
    }
    if (entries.length === 0) entries = extractMagnetEntries(stripScripts3(html));
    const vod = detailFromEntries(raw, title, pic, entries);
    return { list: [vod], ...entries.length ? {} : { message: resUrl ? "资源页面未找到磁力链接" : "详情页未找到资源页面入口" } };
  } catch (e) {
    return { list: [], message: errorText2(e) };
  }
}
async function play16(_ctx, tok) {
  return directPlay(tok) ?? playMissing("磁力令牌无效");
}
var ainunu = { search: search16, detail: detail16, play: play16 };

// src/engine/sites/magnet/pomo.ts
function stripScripts4(html) {
  return String(html ?? "").replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ");
}
function parseSearch6(html, base2) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of stripScripts4(html).matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attrs = tagAttrs(`<a ${m[1] ?? ""}>`);
    const cls = ` ${attrs.class ?? ""} `;
    if (!/\bblock\b/.test(cls) || !/\bh-full\b/.test(cls) || !/\bflex-col\b/.test(cls)) continue;
    const href = (attrs.href ?? "").trim();
    const hit = /^(?:https?:\/\/[^/]+)?\/(\d+)\/?(?:[?#].*)?$/i.exec(href);
    if (!hit?.[1]) continue;
    const id = absoluteUrl2(base2, href);
    if (seen.has(id)) continue;
    const inner3 = m[2] ?? "";
    let title = cleanText(firstMatch(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i, inner3));
    const imgTag = firstMatch(/(<img\b[^>]*>)/i, inner3);
    const imgAttrs = imgTag ? tagAttrs(imgTag) : {};
    if (!title) title = cleanText(imgAttrs.alt ?? "");
    if (!title) continue;
    seen.add(id);
    const pic = imgAttrs["data-src"] || imgAttrs.src || "";
    out.push({
      vod_id: id,
      vod_name: title,
      ...pic ? { vod_pic: absoluteUrl2(base2, pic) } : {}
    });
  }
  return out;
}
async function search17(ctx, wd, pg) {
  const kw = String(wd ?? "").trim();
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  if (!kw) return { page: pageNo, pagecount: 1, list: [] };
  const base2 = baseUrlOf(ctx);
  try {
    const path3 = `/?keyword=${encodeURIComponent(kw)}${pageNo > 1 ? `&page=${pageNo}` : ""}`;
    const page = await fetchHtml(ctx, path3, { referer: `${base2}/`, timeoutMs: 18e3 });
    const list = parseSearch6(page.html, page.base || originOfUrl2(base2) || base2);
    return { page: pageNo, pagecount: pageNo, list };
  } catch (e) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: errorText2(e) };
  }
}
async function detail17(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  const origin = originOfUrl2(baseUrlOf(ctx)) || baseUrlOf(ctx);
  let url = raw;
  if (/^https?:\/\//i.test(raw)) {
  } else if (/^\d+$/.test(raw)) {
    url = `${origin}/${raw}`;
  } else {
    url = absoluteUrl2(origin, raw);
  }
  try {
    const page = await fetchHtml(ctx, url, { referer: `${origin}/`, timeoutMs: 18e3 });
    const html = page.html;
    const base2 = page.base || origin;
    const title = cleanText(firstMatch(/<title[^>]*>([\s\S]*?)<\/title>/i, html)).replace(/\s*[-–—|]\s*4K原盘免费下载.*$/i, "").trim();
    let picRaw = metaContent2(html, "og:image");
    if (!picRaw) {
      const poster = firstMatch(/<img\b[^>]*(?:class=["'][^"']*(?:poster|movie-pic)[^"']*["']|[^>]*alt=["'][^"']*海报[^"']*["'])[^>]*>/i, html);
      picRaw = poster ? tagAttrs(poster).src ?? "" : "";
    }
    const pic = picRaw ? absoluteUrl2(base2, picRaw) : "";
    const entries = [];
    const seen = /* @__PURE__ */ new Set();
    for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      const attrs = tagAttrs(`<a ${m[1] ?? ""}>`);
      if (!/\bx-dbjs-download-link\b/.test(attrs.class ?? "")) continue;
      const magnet = normalizeMagnet(attrs["data-url"] ?? attrs.href ?? "");
      const key = magnetKey(magnet);
      if (!/^magnet:\?/i.test(magnet) || !key || seen.has(key)) continue;
      seen.add(key);
      let name = cleanText(m[2] ?? "");
      const end = (m.index ?? 0) + m[0].length;
      const tail = html.slice(end, end + 700);
      const size = cleanText(firstMatch(/<span\b[^>]*class=["'][^"']*\bfile-size\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i, tail));
      if (size) name = `${name} ${size}`.trim();
      entries.push({ name: name || "磁力资源", url: magnet });
    }
    const vod = detailFromEntries(raw, title, pic, entries);
    return { list: [vod], ...entries.length ? {} : { message: "详情页未找到磁力链接" } };
  } catch (e) {
    return { list: [], message: errorText2(e) };
  }
}
async function play17(_ctx, tok) {
  return directPlay(tok) ?? playMissing("磁力令牌无效");
}
var pomo = { search: search17, detail: detail17, play: play17 };

// src/engine/sites/magnet/hdzu.ts
function stripScripts5(html) {
  return String(html ?? "").replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ");
}
function parseSearch7(html, base2) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of stripScripts5(html).matchAll(/<li\b[^>]*class=["'][^"']*\btopic-item\b[^"']*["'][^>]*>([\s\S]*?)<\/li>/gi)) {
    const block = m[1] ?? "";
    const h2 = firstMatch(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i, block);
    const a = /<a\b([^>]*)>([\s\S]*?)<\/a>/i.exec(h2);
    if (!a) continue;
    const attrs = tagAttrs(`<a ${a[1] ?? ""}>`);
    const href = (attrs.href ?? "").trim();
    if (!/\/t\/\d+\/?$/i.test(href) && !/^https?:\/\/[^/]+\/t\/\d+\/?/i.test(href)) continue;
    const title = cleanText(a[2] ?? "") || cleanText(attrs.title ?? "");
    if (!title) continue;
    const id = absoluteUrl2(base2, href);
    if (seen.has(id)) continue;
    seen.add(id);
    const remarks = cleanText(firstMatch(/<span\b[^>]*class=["'][^"']*\bsmall\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i, h2));
    const imgTag = firstMatch(/(<img\b[^>]*>)/i, block);
    const img = imgTag ? tagAttrs(imgTag) : {};
    const pic = img["data-src"] || img["data-original"] || img.src || "";
    out.push({
      vod_id: id,
      vod_name: title,
      ...pic ? { vod_pic: absoluteUrl2(base2, pic) } : {},
      ...remarks ? { vod_remarks: remarks } : {}
    });
  }
  return out;
}
async function search18(ctx, wd, pg) {
  const kw = String(wd ?? "").trim();
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  if (!kw) return { page: pageNo, pagecount: 1, list: [] };
  const base2 = baseUrlOf(ctx);
  try {
    const path3 = `/movie/filter?act=title&wd=${encodeURIComponent(kw)}${pageNo > 1 ? `&page=${pageNo}` : ""}`;
    const page = await fetchHtml(ctx, path3, { referer: `${base2}/`, timeoutMs: 18e3 });
    const list = parseSearch7(page.html, page.base || originOfUrl2(base2) || base2);
    return { page: pageNo, pagecount: pageNo, list };
  } catch (e) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: errorText2(e) };
  }
}
async function detail18(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  const origin = originOfUrl2(baseUrlOf(ctx)) || baseUrlOf(ctx);
  let url = raw;
  if (/^https?:\/\//i.test(raw)) {
  } else if (/^\d+$/.test(raw)) {
    url = `${origin}/t/${raw}`;
  } else {
    url = absoluteUrl2(origin, raw);
  }
  try {
    const page = await fetchHtml(ctx, url, { referer: `${origin}/`, timeoutMs: 18e3 });
    const html = page.html;
    const base2 = page.base || origin;
    const h1 = firstMatch(/<div\b[^>]*class=["'][^"']*\btopic-title\b[^"']*["'][^>]*>[\s\S]*?<h1\b[^>]*>([\s\S]*?)<\/h1>/i, html);
    const title = cleanText(h1.replace(/<small\b[\s\S]*?<\/small>/gi, " ")).replace(/\s+/g, " ").trim() || cleanText(firstMatch(/<title[^>]*>([\s\S]*?)<\/title>/i, html)).replace(/免费下载.*$/i, "").trim();
    const picTag = firstMatch(/<div\b[^>]*class=["'][^"']*\bmovie-pic\b[^"']*["'][^>]*>[\s\S]*?(<img\b[^>]*>)/i, html) || firstMatch(/<div\b[^>]*class=["'][^"']*\btopic-content\b[^"']*["'][^>]*>[\s\S]*?(<img\b[^>]*>)/i, html);
    const picRaw = picTag ? tagAttrs(picTag).src ?? "" : "";
    const pic = picRaw ? absoluteUrl2(base2, picRaw) : "";
    const entries = extractMagnetEntries(stripScripts5(html));
    const vod = detailFromEntries(raw, title, pic, entries);
    return { list: [vod], ...entries.length ? {} : { message: "详情页未找到磁力链接" } };
  } catch (e) {
    return { list: [], message: errorText2(e) };
  }
}
async function play18(_ctx, tok) {
  return directPlay(tok) ?? playMissing("磁力令牌无效");
}
var hdzu = { search: search18, detail: detail18, play: play18 };

// src/engine/sites/magnet/cilidi.ts
function stripScripts6(html) {
  return String(html ?? "").replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ");
}
function parseSearch8(html, base2) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const clean = stripScripts6(html);
  for (const m of clean.matchAll(/<article\b[^>]*class=["'][^"']*\bresource-card\b[^"']*["'][^>]*>([\s\S]*?)<\/article>/gi)) {
    const block = m[1] ?? "";
    const h2 = firstMatch(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i, block);
    const a = /<a\b([^>]*)>([\s\S]*?)<\/a>/i.exec(h2);
    if (!a) continue;
    const attrs = tagAttrs(`<a ${a[1] ?? ""}>`);
    const href = (attrs.href ?? "").trim();
    if (!/\/hash\/[a-f0-9]{40}\.html/i.test(href)) continue;
    const id = absoluteUrl2(base2, href);
    if (seen.has(id)) continue;
    let inner3 = a[2] ?? "";
    const marker = inner3.indexOf("wd-category-label");
    if (marker >= 0) {
      const end = inner3.indexOf("</span></span>", marker);
      if (end >= 0) inner3 = inner3.slice(end + "</span></span>".length);
    }
    let title = cleanText(inner3).replace(/^(影视|音乐|图像|文档书籍|压缩文件|安装包|其他)\s+/, "").trim();
    if (!title) title = cleanText(a[2] ?? "");
    if (!title) continue;
    seen.add(id);
    const meta = cleanText(firstMatch(/<div\b[^>]*class=["'][^"']*\bresource-meta\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i, block));
    out.push({
      vod_id: id,
      vod_name: title,
      ...meta ? { vod_remarks: meta } : {}
    });
  }
  return out;
}
async function search19(ctx, wd, pg) {
  const kw = String(wd ?? "").trim();
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  if (!kw) return { page: pageNo, pagecount: 1, list: [] };
  const base2 = baseUrlOf(ctx);
  try {
    const path3 = pageNo > 1 ? `/search-${encodeURIComponent(kw)}-0-0-${pageNo}.html` : `/search?q=${encodeURIComponent(kw)}`;
    const page = await fetchHtml(ctx, path3, {
      referer: `${base2}/`,
      headers: { "Accept-Language": "zh-CN,zh;q=0.9" },
      timeoutMs: 22e3
    });
    const html = page.html;
    const list = parseSearch8(html, page.base || originOfUrl2(base2) || base2);
    const total = Number(firstMatch(/共\s*(\d+)\s*条/, html)) || 0;
    let pagecount = total > 0 && list.length > 0 ? Math.ceil(total / list.length) : pageNo;
    for (const m of html.matchAll(/\/search-[^"']+?-0-0-(\d+)\.html/g)) {
      const n = Number(m[1]);
      if (Number.isFinite(n) && n > pagecount) pagecount = n;
    }
    return { page: pageNo, pagecount: Math.max(pageNo, pagecount), list };
  } catch (e) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: errorText2(e) };
  }
}
async function detail19(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  const origin = originOfUrl2(baseUrlOf(ctx)) || baseUrlOf(ctx);
  let url = raw;
  if (/^https?:\/\//i.test(raw)) {
  } else if (/^[a-f0-9]{40}$/i.test(raw)) {
    url = `${origin}/hash/${raw.toLowerCase()}.html`;
  } else {
    url = absoluteUrl2(origin, raw);
  }
  try {
    const page = await fetchHtml(ctx, url, { referer: `${origin}/`, timeoutMs: 22e3 });
    const html = page.html;
    const title = cleanText(firstMatch(/<h1\b[^>]*class=["'][^"']*\bzsky-detail-resource-name\b[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i, html)) || cleanText(firstMatch(/<title[^>]*>([\s\S]*?)<\/title>/i, html)).replace(/\s*[-–—|]\s*磁力帝.*$/i, "").trim();
    const entries = extractMagnets(html).map((magnet) => ({ name: title || "磁力资源", url: magnet }));
    const vod = detailFromEntries(raw, title, "", entries);
    return { list: [vod], ...entries.length ? {} : { message: "详情页未找到磁力链接" } };
  } catch (e) {
    return { list: [], message: errorText2(e) };
  }
}
async function play19(_ctx, tok) {
  return directPlay(tok) ?? playMissing("磁力令牌无效");
}
var cilidi = { search: search19, detail: detail19, play: play19 };

// src/engine/sites/magnet/mp4ba.ts
function stripScripts7(html) {
  return String(html ?? "").replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ");
}
function isCaptcha(html) {
  return /erphp-search-captcha/.test(html) || /<title>\s*人机验证\s*<\/title>/i.test(html);
}
function solveCaptcha2(html) {
  const m = /(\d+)\s*([+\-*x×])\s*(\d+)\s*=/.exec(html);
  if (!m) return null;
  const a = Number(m[1]);
  const b = Number(m[3]);
  const op = m[2] ?? "";
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  return a * b;
}
function parseSearch9(html, base2) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const clean = stripScripts7(html);
  for (const m of clean.matchAll(/<li\b[^>]*class=["'][^"']*\bpost\b[^"']*["'][^>]*>([\s\S]*?)<\/li>/gi)) {
    const block = m[1] ?? "";
    const h2 = firstMatch(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i, block);
    const a = /<a\b([^>]*)>([\s\S]*?)<\/a>/i.exec(h2);
    if (!a) continue;
    const attrs = tagAttrs(`<a ${a[1] ?? ""}>`);
    const href = (attrs.href ?? "").trim();
    if (!/\/item\/\d+\/?/i.test(href)) continue;
    const id = absoluteUrl2(base2, href);
    if (seen.has(id)) continue;
    const title = cleanText(attrs.title ?? "") || cleanText(a[2] ?? "");
    if (!title) continue;
    seen.add(id);
    const imgTag = firstMatch(/(<img\b[^>]*>)/i, block);
    const img = imgTag ? tagAttrs(imgTag) : {};
    const pic = img["data-src"] || img["data-original"] || img.src || "";
    out.push({
      vod_id: id,
      vod_name: title,
      ...pic ? { vod_pic: absoluteUrl2(base2, pic) } : {}
    });
  }
  return out;
}
async function search20(ctx, wd, pg) {
  const kw = String(wd ?? "").trim();
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  if (!kw) return { page: pageNo, pagecount: 1, list: [] };
  const base2 = baseUrlOf(ctx);
  try {
    const path3 = `/?s=${encodeURIComponent(kw)}${pageNo > 1 ? `&paged=${pageNo}` : ""}`;
    const searchUrl = `${base2}${path3}`;
    let page = await fetchHtml(ctx, path3, { referer: `${base2}/`, timeoutMs: 18e3 });
    for (let attempt = 0; attempt < 3 && isCaptcha(page.html); attempt += 1) {
      const answer = solveCaptcha2(page.html);
      if (answer === null) {
        return { page: pageNo, pagecount: pageNo, list: [], message: "搜索人机验证题解析失败" };
      }
      await postText(ctx, path3, `result=${answer}`, page.finalUrl || searchUrl, {}, 18e3);
      page = await fetchHtml(ctx, path3, { referer: page.finalUrl || searchUrl, timeoutMs: 18e3 });
    }
    if (isCaptcha(page.html)) {
      return { page: pageNo, pagecount: pageNo, list: [], message: "搜索人机验证未通过（需保留结果 cookie 与 session）" };
    }
    const list = parseSearch9(page.html, page.base || originOfUrl2(base2) || base2);
    return { page: pageNo, pagecount: pageNo, list };
  } catch (e) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: errorText2(e) };
  }
}
async function detail20(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  const origin = originOfUrl2(baseUrlOf(ctx)) || baseUrlOf(ctx);
  let url = raw;
  if (/^https?:\/\//i.test(raw)) {
  } else if (/^\d+$/.test(raw)) {
    url = `${origin}/item/${raw}`;
  } else {
    url = absoluteUrl2(origin, raw);
  }
  try {
    const page = await fetchHtml(ctx, url, { referer: `${origin}/`, timeoutMs: 18e3 });
    const html = page.html;
    const base2 = page.base || origin;
    const title = cleanText(firstMatch(/<title[^>]*>([\s\S]*?)<\/title>/i, html)).replace(/\s*下载\s*[-–—|]\s*高清Mp4吧.*$/i, "").trim();
    const picRaw = metaContent2(html, "og:image") || (() => {
      const tag = firstMatch(/<div\b[^>]*class=["'][^"']*\barticle-content\b[^"']*["'][^>]*>[\s\S]*?(<img\b[^>]*>)/i, html);
      return tag ? tagAttrs(tag).src ?? "" : "";
    })();
    const pics = picRaw ? absoluteUrl2(base2, picRaw) : "";
    const magnets = extractMagnets(stripScripts7(html));
    const entries = magnets.map((magnet, i) => ({
      name: magnets.length > 1 ? `${title || "磁力资源"} ${i + 1}` : title || "磁力资源",
      url: magnet
    }));
    const vod = detailFromEntries(raw, title, pics, entries);
    return { list: [vod], ...entries.length ? {} : { message: "详情页未找到磁力链接" } };
  } catch (e) {
    return { list: [], message: errorText2(e) };
  }
}
async function play20(_ctx, tok) {
  return directPlay(tok) ?? playMissing("磁力令牌无效");
}
var mp4ba = { search: search20, detail: detail20, play: play20 };

// src/engine/sites/magnet/index.ts
var magnetSites = {
  gy4k,
  "bt-yingshi": btYingshi,
  dianyinggang,
  cilixiong,
  btshijiewang,
  ciligou,
  meijufen,
  "acg-rip-10": acgRip,
  juhebd,
  ainunu,
  "4k-yuanpan": pomo,
  gaoqingzu: hdzu,
  cilidi,
  "gaoqing-mp4": mp4ba
};

// src/engine/sites/online/aimovie.ts
init_fetch();
init_log();

// src/engine/sites/online/helpers.ts
init_fetch();
var UA5 = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
function decodeEntities4(input) {
  return String(input ?? "").replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (all, code) => {
    const c = code.toLowerCase();
    if (c === "amp") return "&";
    if (c === "lt") return "<";
    if (c === "gt") return ">";
    if (c === "quot") return '"';
    if (c === "apos") return "'";
    if (c === "nbsp") return " ";
    if (c.startsWith("#x")) {
      const n = Number.parseInt(c.slice(2), 16);
      return Number.isFinite(n) && n > 0 ? String.fromCodePoint(n) : all;
    }
    if (c.startsWith("#")) {
      const n = Number.parseInt(c.slice(1), 10);
      return Number.isFinite(n) && n > 0 ? String.fromCodePoint(n) : all;
    }
    return all;
  });
}
function stripTags(input) {
  return decodeEntities4(
    String(input ?? "").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")
  ).replace(/\s+/g, " ").trim();
}
function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function originOf3(url) {
  const m = /^(https?:\/\/[^/?#]+)/i.exec(String(url ?? "").trim());
  return m?.[1] ?? "";
}
function absUrl3(baseUrl, href) {
  const h = decodeEntities4(String(href ?? "")).trim();
  if (!h) return "";
  if (/^https?:\/\//i.test(h)) return h;
  if (h.startsWith("//")) return "https:" + h;
  const origin = originOf3(baseUrl) || String(baseUrl ?? "").replace(/\/+$/, "");
  if (!origin) return h;
  if (h.startsWith("/")) return origin + h;
  return origin + "/" + h.replace(/^\.\//, "").replace(/^\/+/, "");
}
async function fetchText(ctx, pathOrUrl, opt = {}) {
  const timeoutMs = opt.timeoutMs ?? ctx.site.limits?.timeoutMs ?? 12e3;
  const headers = {
    "User-Agent": UA5,
    "Accept-Language": "zh-CN,zh;q=0.9",
    Accept: opt.accept ?? "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
    ...opt.referer ? { Referer: opt.referer } : {},
    ...opt.headers ?? {}
  };
  const page = await fetchPage(ctx.site, pathOrUrl, {}, {
    cancelToken: ctx.cancelToken,
    charset: opt.charset ?? "utf-8",
    race: false,
    maxHosts: 1,
    timeoutMs,
    perHostMs: timeoutMs,
    headers,
    ...opt.method ? { method: opt.method } : {},
    ...opt.body !== void 0 ? { body: opt.body } : {}
  });
  return { html: page.html ?? "", base: page.base, finalUrl: page.finalUrl || page.base };
}
async function tryFetchText(ctx, pathOrUrl, opt = {}) {
  try {
    const r = await fetchText(ctx, pathOrUrl, opt);
    return r.html.trim() ? r : null;
  } catch {
    return null;
  }
}
function parseJson9(text2) {
  let s = String(text2 ?? "").replace(/^\uFEFF/, "").trim();
  if (!s) return null;
  try {
    return JSON.parse(s);
  } catch {
    const a = s.indexOf("{");
    const b = s.lastIndexOf("}");
    if (a >= 0 && b > a) {
      s = s.slice(a, b + 1);
      try {
        return JSON.parse(s);
      } catch {
        return null;
      }
    }
    return null;
  }
}
function asRecord(v) {
  return v && typeof v === "object" && !Array.isArray(v) ? v : null;
}
function text(v) {
  if (v === void 0 || v === null) return "";
  if (typeof v === "object") return "";
  return String(v).trim();
}
function metaContent3(html, key) {
  const k = escapeRe(key);
  const a = new RegExp(`<meta[^>]+(?:property|name|itemprop)=["']${k}["'][^>]*content=["']([^"']*)["']`, "i").exec(html);
  if (a?.[1]) return decodeEntities4(a[1]).trim();
  const b = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name|itemprop)=["']${k}["']`, "i").exec(html);
  return b?.[1] ? decodeEntities4(b[1]).trim() : "";
}
function firstImgSrc(html) {
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    for (const attr3 of ["data-original", "data-src", "data-lazy-src", "data-echo", "data-url", "src"]) {
      const re = new RegExp(`\\b${attr3}=["']([^"']+)["']`, "i");
      const src = re.exec(tag)?.[1] ?? "";
      if (!src || /^data:image\//i.test(src) || /loading\.(?:gif|png|svg)/i.test(src)) continue;
      return decodeEntities4(src).trim();
    }
  }
  return "";
}
function detailTitle2(html) {
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1];
  const og = metaContent3(html, "og:title");
  const h1Clean = h1 ? h1.replace(/<span\b[^>]*class=["'][^"']*(?:remarks|pic-text|score|badge|tag|detail-remarks)[^"']*["'][^>]*>[\s\S]*?<\/span>/gi, " ").replace(/<(em|small|i|div)\b[^>]*class=["'][^"']*(?:remarks|pic-text|score|badge|tag|detail-remarks)[^"']*["'][^>]*>[\s\S]*?<\/\1>/gi, " ") : "";
  const t = h1 ? stripTags(h1Clean) : "";
  let title = (t || og || "").trim();
  if (!title) {
    let raw = stripTags(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "");
    raw = raw.replace(
      /_\s*(?:连续剧|电视剧|电影|动漫|综艺|纪录片|短剧|剧情片|动作片|喜剧片|爱情片|科幻片|恐怖片|战争片|国产剧|香港剧|台湾剧|日韩剧|欧美剧|泰国剧)[\s\S]*$/i,
      ""
    );
    raw = raw.replace(
      /\s*[-–—|]\s*[^-–—|]*(?:奈飞工厂|NetflixGC|独播库|片库|看看鸭|好片严选|剧踪影院|66\s*大片网|APP影院|影夕视频).*$/i,
      ""
    );
    title = raw.trim();
  }
  title = title.replace(/\s*[-_|–—]\s*(?:在线观看|免费在线观看|高清完整版|详情介绍).*$/, "");
  title = title.replace(/\s*[-_|–—]\s*第\s*\d+\s*集(?:\s*[(（].*?[)）])?\s*$/, "");
  title = title.replace(/(?:详情介绍|在线观看|免费观看).*$/, "");
  title = title.replace(/^观看《(.+?)》.*$/, "$1");
  return title.replace(/\[object Object\]/gi, "").replace(/\s+/g, " ").trim().slice(0, 120);
}
function blankNonContent(html) {
  return String(html ?? "").replace(/<!--[\s\S]*?-->/g, (m) => " ".repeat(m.length)).replace(/<script\b[\s\S]*?<\/script>/gi, (m) => " ".repeat(m.length)).replace(/<style\b[\s\S]*?<\/style>/gi, (m) => " ".repeat(m.length));
}
function extractRemarks(html) {
  let visible = blankNonContent(html);
  const h1 = /<h1\b[^>]*>/i.exec(visible);
  if (h1) {
    const start = Math.max(0, (h1.index ?? 0) - 1800);
    const end = Math.min(visible.length, (h1.index ?? 0) + 5500);
    visible = visible.slice(start, end);
  } else {
    const recIdx = visible.search(/猜你喜欢|相关推荐|热门推荐|电影热播榜|电视剧热播榜|推荐观看|更多推荐/);
    if (recIdx > 1500) visible = visible.slice(0, recIdx);
  }
  const pick = (re) => {
    for (const m of visible.matchAll(re)) {
      const s = stripTags(m[2] ?? "").replace(/\[object Object\]/gi, " ").replace(/\s+/g, " ").trim();
      if (!s || s.length > 32) continue;
      if (/^[\[(（]?\d+(?:\.\d+)?\s*分?[\])）]?$/.test(s)) continue;
      if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}(?:\s+\d{1,2}:\d{2}(?::\d{2})?)?$/.test(s)) continue;
      if (/^(?:详情|立即播放|播放)$/.test(s)) continue;
      return s;
    }
    return "";
  };
  const primary = pick(
    /<(span|div|p|em|strong|i)\b[^>]*class=["'][^"']*(?:pic-text|remarks)[^"']*["'][^>]*>([\s\S]{1,120}?)<\/\1>/gi
  );
  if (primary) return primary;
  const marked = pick(
    /<(span|div|p|em|strong|i)\b[^>]*class=["'][^"']*(?:text-red|status|update|note)[^"']*["'][^>]*>([\s\S]{1,120}?)<\/\1>/gi
  );
  if (marked) return marked;
  return "";
}
function cleanCardText(raw) {
  return decodeEntities4(stripTags(raw)).replace(/\[object Object\]/gi, " ").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
}
function normalizeCardTitle(raw) {
  let s = cleanCardText(raw);
  s = s.replace(/\s*[-_|–—]\s*第\s*\d+\s*集(?:\s*[（(].*?[)）])?\s*$/i, "");
  s = s.replace(
    /\s*[-_|–—]\s*(?:在线观看|免费在线观看|高清完整版|详情介绍|奈飞工厂|NetflixGC|好片严选|看看鸭|APP影院|片库|独播库|剧踪影院|66\s*大片网|影夕视频).*$/i,
    ""
  );
  s = s.replace(
    /^(?:(?:全\s*)?\d+\s*集全|已完结|完结|更新(?:至|到)?\s*(?:第)?\s*\d+\s*集?|第\s*\d+\s*集|详情|立即播放|点击播放|播放|HD\d*|正片)\s*[·•|/\-–—]?\s*/i,
    ""
  );
  s = s.replace(/\s*[·•|/\-–—]?\s*(?:全\s*\d+\s*集全|已完结|详情|立即播放|点击播放|播放)\s*$/i, "");
  return cleanCardText(s);
}
function meaningfulTitle(s) {
  if (!s || s.length > 90) return false;
  if (/\[object Object\]/i.test(s)) return false;
  if (/^[\[(（]?(?:(?:全\s*)?\d+\s*集全|已完结|完结|更新(?:至|到)?\s*(?:第)?\s*\d+\s*集?|第\s*\d+\s*集|详情|立即播放|点击播放|播放|HD\d*|正片|\d+(?:\.\d+)?\s*分)[\])）]?$/i.test(
    s
  )) {
    return false;
  }
  return true;
}
function cleanCardRemark(raw) {
  const s = cleanCardText(raw);
  if (!s || s.length > 90 || /\[object Object\]/i.test(s)) return "";
  if (/^[\[(（]?\d+(?:\.\d+)?\s*分[\])）]?$/.test(s)) return "";
  if (/^(?:详情|立即播放|点击播放|播放)$/.test(s)) return "";
  return s;
}
function extractCardRemarks(card) {
  const visible = blankNonContent(card);
  const primary = [];
  const secondary = [];
  const add = (list, raw) => {
    const v = cleanCardRemark(raw);
    if (v && !list.includes(v)) list.push(v);
  };
  for (const m of visible.matchAll(
    /<([a-z][a-z0-9]*)\b[^>]*class=["'][^"']*(?:pic-text|remarks|module-item-note|slide-info-remarks)[^"']*["'][^>]*>([\s\S]*?)<\/\1>/gi
  )) {
    add(primary, m[2] ?? "");
  }
  for (const m of visible.matchAll(
    /<([a-z][a-z0-9]*)\b[^>]*class=["'][^"']*\bsubtitle\b[^"']*["'][^>]*>([\s\S]*?)<\/\1>/gi
  )) {
    add(secondary, m[2] ?? "");
  }
  if (primary.length === 0) {
    const fallback = extractRemarks(visible);
    if (fallback) primary.push(fallback);
  }
  return [...primary, ...secondary].slice(0, 4).join(" / ");
}
function cardClassScore(tag, cls) {
  let score = 0;
  if (/module-card-item/i.test(cls)) score = Math.max(score, 100);
  if (/stui-vodlist__(?:box|item)|stui-vodlist-box/i.test(cls)) score = Math.max(score, 95);
  if (/vod-detail/i.test(cls) && /search-list/i.test(cls)) score = Math.max(score, 96);
  else if (/vod-detail/i.test(cls)) score = Math.max(score, 85);
  if (/(?:module-search-item|search-item|result-item|video-card|vod-item|movie-item|play-item|card-item)/i.test(cls)) {
    score = Math.max(score, 92);
  }
  if (/(?:^|\s)module-item(?:\s|$)/i.test(cls)) score = Math.max(score, 80);
  if (tag === "li" && /(?:^|\s)(?:active|clearfix|item)(?:\s|$)/i.test(cls)) score = Math.max(score, 75);
  if (tag === "li" && score === 0) score = 55;
  if (/(?:stui-vodlist__thumb)/i.test(cls)) score = Math.max(score, 45);
  if (/(?:^|\s)thumb(?:\s|$)/i.test(cls)) score = Math.max(score, 35);
  return score;
}
function enclosingCard(html, visible, pos, fallback) {
  const stack = [];
  const tokenRe = /<(\/?)(div|li|article|dl|dd|ul|ol|section|main)\b[^>]*>/gi;
  tokenRe.lastIndex = 0;
  for (let m = tokenRe.exec(visible); m && m.index < pos; m = tokenRe.exec(visible)) {
    const closing = m[1] === "/";
    const tag = (m[2] ?? "").toLowerCase();
    if (closing) {
      for (let i = stack.length - 1; i >= 0; i -= 1) {
        if (stack[i]?.tag === tag) {
          stack.splice(i);
          break;
        }
      }
    } else if (!/\/\s*>$/.test(m[0])) {
      stack.push({ tag, start: m.index, raw: m[0] });
    }
  }
  let best = null;
  let bestScore = 0;
  for (let i = stack.length - 1; i >= 0; i -= 1) {
    const item = stack[i];
    if (!["div", "li", "article", "dd"].includes(item.tag)) continue;
    const cm = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(item.raw);
    const cls = cm?.[1] ?? cm?.[2] ?? cm?.[3] ?? "";
    const score = cardClassScore(item.tag, cls);
    if (score > bestScore) {
      best = item;
      bestScore = score;
    }
  }
  if (!best) return fallback;
  const re = new RegExp(`<\\/?${best.tag}\\b[^>]*>`, "gi");
  re.lastIndex = best.start;
  let depth = 0;
  for (let m = re.exec(visible); m; m = re.exec(visible)) {
    const closing = /^<\//.test(m[0]);
    if (closing) {
      depth -= 1;
      if (depth === 0) return html.slice(best.start, re.lastIndex);
    } else if (!/\/\s*>$/.test(m[0])) {
      depth += 1;
    }
  }
  return html.slice(best.start, Math.min(html.length, best.start + 5e3));
}
function attrValue(raw, name) {
  const m = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(raw);
  return decodeEntities4(m?.[1] ?? m?.[2] ?? m?.[3] ?? "").trim();
}
function extractCardTitle(card, inner3, attrs, preferAlt) {
  const imgAlt = () => {
    for (const m of card.matchAll(/<img\b[^>]*>/gi)) {
      for (const attr3 of ["alt", "title"]) {
        const v = normalizeCardTitle(attrValue(m[0], attr3));
        if (meaningfulTitle(v)) return v;
      }
    }
    return "";
  };
  if (preferAlt) {
    const alt2 = imgAlt();
    if (alt2) return alt2;
  }
  const nodeRes = [
    /<[a-z][a-z0-9]*\b[^>]*class=["'][^"']*(?:title|vod-title|slide-info-title|card-title|item-title)[^"']*["'][^>]*>([\s\S]*?)<\/[a-z][a-z0-9]*>/gi,
    /<h[1-5]\b[^>]*>([\s\S]*?)<\/h[1-5]>/gi,
    /<strong\b[^>]*>([\s\S]*?)<\/strong>/gi
  ];
  for (const re of nodeRes) {
    for (const m of card.matchAll(re)) {
      const v = normalizeCardTitle(m[1] ?? "");
      if (meaningfulTitle(v)) return v;
    }
  }
  const titleAttr = normalizeCardTitle(attrValue(attrs, "title"));
  if (meaningfulTitle(titleAttr)) return titleAttr;
  const alt = imgAlt();
  if (alt) return alt;
  for (const raw of [inner3, card]) {
    const v = normalizeCardTitle(raw);
    if (meaningfulTitle(v)) return v;
  }
  return "";
}
function labeledField(html, labels, stops) {
  const plain = stripTags(html);
  const stopRe = new RegExp(`(?:${stops.map(escapeRe).join("|")})`);
  for (const label of labels) {
    for (const sep of ["：", ":"]) {
      const i = plain.indexOf(label + sep);
      if (i < 0) continue;
      let v = plain.slice(i + label.length + sep.length, i + label.length + sep.length + 180);
      const cut = stopRe.exec(v);
      if (cut && cut.index > 0) v = v.slice(0, cut.index);
      v = v.replace(/^[\s,，、/]+/, "").trim();
      if (v) return v.slice(0, 120);
    }
  }
  return "";
}
function detectPageCount(html, current) {
  let max = Math.max(1, current);
  for (const m of html.matchAll(/(?:[?&]page=|page\/|\/page\/)(\d{1,4})/gi)) {
    const n = Number(m[1]);
    if (Number.isFinite(n) && n >= 1 && n <= 500) max = Math.max(max, n);
  }
  return Math.min(max, 200);
}
function makeToken2(value2) {
  return encodeURIComponent(JSON.stringify(value2));
}
function readToken(tok) {
  const raw = String(tok ?? "").trim();
  if (!raw) return null;
  try {
    const j = JSON.parse(decodeURIComponent(raw));
    return j && typeof j === "object" ? j : null;
  } catch {
    return null;
  }
}
function extractPlayerData(html, names = ["player_aaaa", "player_data"]) {
  for (const name of names) {
    const m = new RegExp(`(?:^|[^\\w$])${escapeRe(name)}\\s*=\\s*\\{`, "i").exec(html);
    if (!m) continue;
    const start = m.index + m[0].length - 1;
    let depth = 0;
    let inStr = false;
    let quote = "";
    let esc = false;
    for (let i = start; i < html.length && i < start + 25e4; i += 1) {
      const c = html[i] ?? "";
      if (inStr) {
        if (esc) esc = false;
        else if (c === "\\") esc = true;
        else if (c === quote) inStr = false;
        continue;
      }
      if (c === '"' || c === "'") {
        inStr = true;
        quote = c;
      } else if (c === "{") {
        depth += 1;
      } else if (c === "}") {
        depth -= 1;
        if (depth === 0) {
          const body = html.slice(start, i + 1);
          try {
            const j = JSON.parse(body);
            const rec = asRecord(j);
            if (rec) return rec;
          } catch {
            try {
              const j = JSON.parse(body.replace(/,\s*([}\]])/g, "$1"));
              const rec = asRecord(j);
              if (rec) return rec;
            } catch {
            }
          }
          break;
        }
      }
    }
  }
  return null;
}
function decodeUnicodeEscapes(s) {
  return String(s ?? "").replace(
    /%u([0-9a-fA-F]{4})/g,
    (_all, hex) => String.fromCharCode(Number.parseInt(hex, 16))
  );
}
function decodePercent(s) {
  const pre = decodeUnicodeEscapes(s);
  try {
    return decodeURIComponent(pre);
  } catch {
    return pre.replace(/%([0-9a-f]{2})/gi, (_all, h) => String.fromCharCode(Number.parseInt(h, 16)));
  }
}
function decodeHex(s) {
  if (!/^[0-9a-f]+$/i.test(s) || s.length % 2 !== 0) return "";
  let out = "";
  for (let i = 0; i < s.length; i += 2) out += String.fromCharCode(Number.parseInt(s.slice(i, i + 2), 16));
  return out;
}
function tryBase64(s) {
  try {
    const clean = s.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
    const g = globalThis;
    if (typeof g.atob !== "function") return "";
    return g.atob(clean);
  } catch {
    return "";
  }
}
function peelUrl(input) {
  let cur = decodeUnicodeEscapes(String(input ?? "").trim());
  if (/^https?:\/\//i.test(cur)) return cur;
  for (let i = 0; i < 5; i += 1) {
    let next = "";
    if (/%[0-9a-f]{2}|%u[0-9a-f]{4}/i.test(cur)) next = decodePercent(cur);
    else if (/^[0-9a-f]+$/i.test(cur) && cur.length >= 16 && cur.length % 2 === 0) next = decodeHex(cur);
    else {
      const b = tryBase64(cur);
      next = b && !/[\u0000-\u0008\u000e-\u001f]/.test(b) ? b : "";
    }
    if (!next || next === cur) break;
    if (/^https?:\/\//i.test(next)) return decodeUnicodeEscapes(next);
    cur = next;
  }
  return /^https?:\/\//i.test(cur) ? decodeUnicodeEscapes(cur) : "";
}
function decodePlayerUrl(rawUrl, encrypt) {
  const u = decodeUnicodeEscapes(String(rawUrl ?? "").trim());
  if (!u) return "";
  const enc = Number(encrypt);
  if (enc === 0) return /^https?:\/\//i.test(u) ? decodeUnicodeEscapes(u) : peelUrl(u);
  if (enc === 1) {
    const d = decodePercent(u);
    return /^https?:\/\//i.test(d) ? decodeUnicodeEscapes(d) : peelUrl(d);
  }
  if (enc === 2) {
    const b = tryBase64(u);
    const d = b ? decodePercent(b) : "";
    return /^https?:\/\//i.test(d) ? decodeUnicodeEscapes(d) : peelUrl(b || u);
  }
  if (enc === 3) {
    const h = decodeHex(u);
    const b = h ? tryBase64(h) : "";
    const p = b ? decodePercent(b) : "";
    return /^https?:\/\//i.test(p) ? decodeUnicodeEscapes(p) : peelUrl(h || u);
  }
  return peelUrl(u);
}
function mediaFormat(url) {
  const cleanUrl = String(url ?? "").split("#", 1)[0] ?? "";
  const path3 = cleanUrl.split("?", 1)[0] ?? "";
  const m = /\.(m3u8|mp4|flv|mkv|webm|mov|m4v)$/i.exec(path3);
  if (m) return m[1]?.toLowerCase() ?? "";
  const query = cleanUrl.includes("?") ? cleanUrl.slice(cleanUrl.indexOf("?") + 1) : "";
  const q = /(?:^|&)(?:ext|format|type|output)=\.?(m3u8|mp4|flv|mkv|webm|mov|m4v)(?:&|$)/i.exec(query);
  return q?.[1]?.toLowerCase() ?? "";
}
function resultForUrl(url, fallbackPageUrl, referer) {
  const u = String(url ?? "").trim();
  if (!/^https?:\/\//i.test(u)) {
    return { parse: 1, url: fallbackPageUrl ?? u };
  }
  const fmt = mediaFormat(u);
  const header = { "User-Agent": UA5 };
  if (referer) header.Referer = referer;
  if (fmt) return { parse: 0, url: u, format: fmt, header };
  return { parse: 1, url: fallbackPageUrl || u, ...referer ? { header } : {} };
}
function errorPlay(message) {
  return { kind: "error", parse: 0, url: "", error_code: "SITE_UNAVAILABLE", message };
}
function parseLinkCards(html, pageUrl, idOf, opts = {}) {
  const map = /* @__PURE__ */ new Map();
  const visible = blankNonContent(html);
  const anchorRe = /<a\b([^>]*)href=["']([^"']+)["']([^>]*)>([\s\S]*?)<\/a>/gi;
  for (const m of html.matchAll(anchorRe)) {
    const attrs = `${m[1] ?? ""}${m[3] ?? ""}`;
    const href = decodeEntities4(m[2] ?? "");
    const id = idOf(href);
    if (!id) continue;
    const inner3 = m[4] ?? "";
    const card = enclosingCard(html, visible, m.index ?? 0, inner3);
    const title = extractCardTitle(card, inner3, attrs, Boolean(opts.preferAlt));
    const pic = firstImgSrc(card) || firstImgSrc(inner3);
    if (!title && !pic) continue;
    const remarks = extractCardRemarks(card || inner3);
    const old = map.get(id);
    if (!old) {
      map.set(id, { id, title, pic, remarks });
    } else {
      if ((!old.title || !meaningfulTitle(old.title)) && title) old.title = title;
      if (!old.pic && pic) old.pic = pic;
      if (!old.remarks && remarks) old.remarks = remarks;
    }
  }
  const cards = [...map.values()].filter((c) => c.title && meaningfulTitle(c.title));
  const titleGroups = /* @__PURE__ */ new Map();
  for (const c of cards) {
    const k = c.title.replace(/\s+/g, "").toLowerCase();
    titleGroups.set(k, (titleGroups.get(k) ?? 0) + 1);
  }
  return cards.map((c) => {
    let remark = cleanCardRemark(c.remarks);
    const k = c.title.replace(/\s+/g, "").toLowerCase();
    if ((titleGroups.get(k) ?? 0) > 1 && !remark.includes(`#${c.id}`)) {
      remark = remark ? `${remark} · #${c.id}` : `#${c.id}`;
    }
    return {
      vod_id: c.id,
      vod_name: c.title,
      ...c.pic ? { vod_pic: absUrl3(pageUrl, c.pic) } : {},
      ...remark ? { vod_remarks: remark } : {}
    };
  });
}

// src/engine/sites/online/aimovie.ts
var DEFAULT_SIGN_KEY = "cb808529bae6b6be45ecfab29a4889bc";
var UA6 = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
function signKeyOf(ctx) {
  const site = ctx.site;
  return site.routes?.json?.signKey || DEFAULT_SIGN_KEY;
}
function mwSign(params, key, ts) {
  const host2 = getHost();
  const sorted = Object.keys(params).filter((k) => params[k] !== void 0 && params[k] !== "").sort().map((k) => `${k}=${params[k]}`).join("&");
  const plain = sorted ? `${sorted}&key=${key}&t=${ts}` : `key=${key}&t=${ts}`;
  const md5hex = host2.crypto.md5(plain);
  return host2.crypto.sha1(md5hex);
}
async function apiGet(ctx, path3, params) {
  const origin = originOf3(base(ctx));
  const ts = String(Date.now());
  const sign = mwSign(params, signKeyOf(ctx), ts);
  const qs = Object.keys(params).map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(String(params[k]))}`).join("&");
  const url = `${origin}${path3}${qs ? `?${qs}` : ""}`;
  try {
    const page = await fetchPage(ctx.site, url, {}, {
      cancelToken: ctx.cancelToken,
      race: false,
      maxHosts: 1,
      timeoutMs: ctx.site.limits?.timeoutMs ?? 12e3,
      headers: {
        sign,
        t: ts,
        "client-type": "1",
        Accept: "application/json, text/plain, */*",
        Referer: `${origin}/`,
        "User-Agent": UA6
      }
    });
    const raw = JSON.parse(String(page.html ?? "").replace(/^\uFEFF/, "").trim());
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { raw: {}, ok: false };
    const rec = raw;
    return { raw: rec, ok: Number(rec.code ?? 0) === 200 };
  } catch {
    return { raw: {}, ok: false };
  }
}
function asRec(v) {
  return v && typeof v === "object" && !Array.isArray(v) ? v : {};
}
function asArr(v) {
  return Array.isArray(v) ? v.filter((x) => Boolean(x) && typeof x === "object" && !Array.isArray(x)) : [];
}
var aimovieModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const size = 12;
    const { raw, ok } = await apiGet(ctx, "/api/mw-movie/anonymous/video/searchByWord", {
      keyword: kw,
      pageNum: pageNo,
      pageSize: size
    });
    const data = asRec(raw.data);
    const result = asRec(data.result);
    const arr = asArr(result.list);
    if (!ok || !arr.length && result.list === void 0) {
      return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "爱电影搜索失败" };
    }
    const list = [];
    for (const x of arr) {
      const id = text(x.vodId ?? x.id);
      const name = text(x.vodName ?? x.name);
      if (!id || !name) continue;
      const pic = text(x.vodPic ?? x.pic);
      const remarks = text(x.vodRemarks ?? x.remarks);
      const year = text(x.vodYear);
      list.push({
        vod_id: id,
        vod_name: name,
        ...pic ? { vod_pic: pic } : {},
        ...remarks ? { vod_remarks: remarks } : {},
        ...year ? { vod_year: year } : {}
      });
    }
    const totalPage = Number(result.totalPage ?? 0);
    const totalCount = Number(result.totalCount ?? arr.length);
    const pagecount = totalPage > 0 ? Math.min(totalPage, 500) : Math.max(pageNo, Math.ceil((Number.isFinite(totalCount) ? totalCount : arr.length) / size) || pageNo);
    return { page: pageNo, pagecount: Math.max(pageNo, pagecount), list };
  },
  async detail(ctx, id) {
    const vid = String(id ?? "").trim();
    if (!vid) return { list: [] };
    const { raw, ok } = await apiGet(ctx, "/api/mw-movie/anonymous/video/detail", { id: vid });
    const data = asRec(raw.data);
    const name = text(data.vodName ?? data.name);
    if (!ok || !name) return { list: [] };
    const eps = asArr(data.episodeList);
    const rows = eps.map((e, i) => {
      const nid = text(e.nid ?? e.id);
      if (!nid) return "";
      const label = text(e.name) || text(e.sort) || `第${i + 1}集`;
      return `${label}$${vid}|${nid}`;
    }).filter(Boolean);
    const pic = text(data.vodPic ?? data.pic);
    const content = stripTags(text(data.vodContent ?? data.content ?? data.vodBlurb));
    const remarks = text(data.vodRemarks);
    const year = text(data.vodYear);
    const area = text(data.vodArea);
    const actor = text(data.vodActor);
    const director = text(data.vodDirector);
    const vod = {
      vod_id: vid,
      vod_name: name,
      ...pic ? { vod_pic: pic } : {},
      ...content ? { vod_content: content } : {},
      ...remarks ? { vod_remarks: remarks } : {},
      ...year ? { vod_year: year } : {},
      ...area ? { vod_area: area } : {},
      ...actor ? { vod_actor: actor } : {},
      ...director ? { vod_director: director } : {},
      vod_play_from: rows.length ? "爱电影" : "",
      vod_play_url: rows.length ? rows.join("#") : ""
    };
    return { list: [vod] };
  },
  async play(ctx, tok, _flag) {
    const rawTok = String(tok ?? "").trim();
    const sep = rawTok.indexOf("|");
    const id = sep >= 0 ? rawTok.slice(0, sep).trim() : "";
    const nid = sep >= 0 ? rawTok.slice(sep + 1).trim() : "";
    const origin = originOf3(base(ctx));
    const playPage = `${origin}/vod/play/${encodeURIComponent(id)}/1/${encodeURIComponent(nid)}`;
    if (!id || !nid) return errorPlay("爱电影选集令牌无效");
    const { raw, ok } = await apiGet(ctx, "/api/mw-movie/anonymous/v2/video/episode/url", {
      id,
      nid,
      clientType: 1
    });
    const list = asArr(asRec(raw.data).list);
    if (!ok || !list.length) {
      return { parse: 1, url: playPage, message: "播放接口未返回地址，交客户端 WebView 嗅探" };
    }
    const playable = list.filter((x) => /^https?:\/\//i.test(text(x.url)));
    if (!playable.length) return { parse: 1, url: playPage, message: "播放地址非直链" };
    const ranked = [...playable].sort((a, b) => {
      const fa = a.needLogin === true || a.flag === false ? 1 : 0;
      const fb = b.needLogin === true || b.flag === false ? 1 : 0;
      if (fa !== fb) return fa - fb;
      return Number(b.resolution ?? 0) - Number(a.resolution ?? 0);
    });
    const best = ranked[0];
    const url = best ? text(best.url) : "";
    if (!/^https?:\/\//i.test(url)) return { parse: 1, url: playPage, message: "无可用播放地址" };
    return resultForUrl(url, playPage, `${origin}/`);
  }
};

// src/engine/sites/online/dhvideo.ts
init_net();
init_log();
var UA7 = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
function mergeCookies3(prev, setCookies) {
  if (!setCookies?.length) return prev;
  const pairs = /* @__PURE__ */ new Map();
  for (const part of prev.split("; ").filter(Boolean)) {
    const i = part.indexOf("=");
    if (i > 0) pairs.set(part.slice(0, i), part.slice(i + 1));
  }
  for (const sc of setCookies) {
    const first = sc.split(";")[0]?.trim() ?? "";
    const i = first.indexOf("=");
    if (i > 0) pairs.set(first.slice(0, i), first.slice(i + 1));
  }
  return [...pairs.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}
function withAttackKey(url, nonce) {
  if (/([?&])attack_key=[^&#]*/i.test(url)) {
    return url.replace(/([?&])attack_key=[^&#]*/i, `$1attack_key=${nonce}`);
  }
  return `${url}${url.includes("?") ? "&" : "?"}attack_key=${nonce}`;
}
function stripAttackKey(url) {
  return url.replace(/([?&])attack_key=[^&#]*(&?)/i, (_m, pre, post) => post ? pre : "").replace(/[?&]$/, "");
}
function parseChallenge2(html) {
  if (!/正在检测|sha1\(hash \+ i\)/.test(html.slice(0, 2e4))) return null;
  const hash = /var\s+hash\s*=\s*['"]([0-9a-fA-F]+)['"]/.exec(html)?.[1] ?? "";
  const target = /var\s+target\s*=\s*['"]([0-9a-fA-F]+)['"]/.exec(html)?.[1] ?? "";
  if (!hash || !target) return null;
  return { hash: hash.toLowerCase(), target: target.toLowerCase() };
}
function solvePow4(hash, target) {
  const host2 = getHost();
  const max = 1e7;
  for (let i = 0; i < max; i += 1) {
    if (host2.crypto.sha1(hash + String(i)) === target) return i;
  }
  return -1;
}
async function dhGet(ctx, rawUrl, referer) {
  const site = ctx.site;
  let url = rawUrl;
  let jar = "";
  for (let round = 0; round < 3; round += 1) {
    const res = await request(url, {
      cancelToken: ctx.cancelToken,
      timeoutMs: site.limits?.timeoutMs ?? 15e3,
      headers: {
        ...site.headers ?? {},
        "User-Agent": UA7,
        "Accept-Language": "zh-CN,zh;q=0.9",
        Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
        Referer: referer,
        ...jar ? { Cookie: jar } : {}
      }
    });
    jar = mergeCookies3(jar, res.setCookies);
    const html = String(res.body ?? "");
    const challenge = parseChallenge2(html);
    if (challenge) {
      const nonce = solvePow4(challenge.hash, challenge.target);
      if (nonce < 0) throw new Error("dhvideo PoW 求解失败");
      url = withAttackKey(url, nonce);
      continue;
    }
    if (res.status >= 200 && res.status < 400 && html.trim()) return { html, finalUrl: res.url || url };
    throw new Error(`dhvideo status=${res.status}`);
  }
  throw new Error("dhvideo 挑战重试次数耗尽");
}
function unescapeJsString(input) {
  return input.replace(/\\u([0-9a-fA-F]{4})/g, (_m, h) => String.fromCharCode(Number.parseInt(h, 16))).replace(/\\x([0-9a-fA-F]{2})/g, (_m, h) => String.fromCharCode(Number.parseInt(h, 16))).replace(/\\n/g, "\n").replace(/\\r/g, "\r").replace(/\\t/g, "	").replace(/\\\//g, "/").replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\\\/g, "\\");
}
var dhvideoModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const origin = originOf3(base(ctx));
    const pageParam = Math.max(0, pageNo - 1);
    try {
      const res = await dhGet(
        ctx,
        `${origin}/s.html?name=${encodeURIComponent(kw)}&page=${pageParam}&sort_field=_id`,
        `${origin}/`
      );
      const list = parseLinkCards(
        res.html,
        res.finalUrl,
        (href) => {
          const m = /^(?:https?:\/\/[^/]+)?\/(tv|movie)\/([A-Za-z0-9]+-\d+)\.html(?:[?#]|$)/i.exec(href);
          return m ? `/${m[1]}/${m[2]}.html` : null;
        },
        { preferAlt: true }
      );
      let maxZeroBased = pageParam;
      for (const m of res.html.matchAll(/[?&]page=(\d+)[^"'<> ]*/gi)) {
        const n = Number(m[1]);
        if (Number.isFinite(n) && n >= 0 && n <= 500) maxZeroBased = Math.max(maxZeroBased, n);
      }
      return { page: pageNo, pagecount: Math.min(500, maxZeroBased + 1), list };
    } catch (e) {
      return {
        page: pageNo,
        pagecount: pageNo,
        list: [],
        error_code: "SITE_UNAVAILABLE",
        message: `豆花电影网搜索失败：${e instanceof Error ? e.message : String(e)}`
      };
    }
  },
  async detail(ctx, id) {
    const rawId2 = text(id);
    if (!rawId2) return { list: [] };
    const origin = originOf3(base(ctx));
    let path3 = rawId2;
    if (/^https?:\/\//i.test(path3)) {
      const m = /^(https?:\/\/[^/]+)(\/.*)$/i.exec(path3);
      if (!m) return { list: [] };
      path3 = m[2] ?? "";
    }
    if (!path3.startsWith("/")) {
      const m = /^(?:https?:\/\/[^/]+)?\/?((?:tv|movie)\/.*)$/i.exec(path3);
      path3 = m ? `/${m[1]}` : `/${path3}`;
    }
    if (!/^\/(?:tv|movie)\/[A-Za-z0-9]+-\d+\.html/i.test(path3)) return { list: [] };
    const pageUrl = `${origin}${path3}`;
    let res;
    try {
      res = await dhGet(ctx, pageUrl, `${origin}/`);
    } catch {
      return { list: [] };
    }
    const html = res.html;
    const byOrigin = /* @__PURE__ */ new Map();
    for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      const attrs = m[1] ?? "";
      const inner3 = m[2] ?? "";
      const originKey = /\bdata-origin=["']([^"']+)["']/i.exec(attrs)?.[1] ?? "";
      const href = decodeEntities4(/\bhref=["']([^"']+)["']/i.exec(attrs)?.[1] ?? "");
      if (!originKey || !/\/[^/]+\/[^/]+\/\d+\.html/i.test(href)) continue;
      const epName = stripTags(inner3) || "正片";
      const abs = absUrl3(res.finalUrl || pageUrl, href);
      if (!/^https?:\/\//i.test(abs)) continue;
      const clean = stripAttackKey(abs);
      const arr = byOrigin.get(originKey) ?? [];
      if (!arr.some((x) => x.ep === epName && x.href === clean)) arr.push({ ep: epName, href: clean });
      byOrigin.set(originKey, arr);
    }
    const outFrom = [];
    const outUrl = [];
    const entries = [...byOrigin.entries()].sort((a, b) => {
      const score = (k) => k.toLowerCase() === "jsm3u8" ? 0 : /m3u8/i.test(k) ? 1 : 2;
      return score(a[0]) - score(b[0]);
    });
    for (const [originKey, eps] of entries) {
      const rows = eps.map((x) => `${x.ep.slice(0, 40)}$${makeToken2({ u: x.href })}`).filter(Boolean);
      if (!rows.length) continue;
      outFrom.push(originKey.slice(0, 40));
      outUrl.push(rows.join("#"));
    }
    const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1] ?? "";
    const og = /<meta[^>]+(?:property|name)=["']og:title["'][^>]*content=["']([^"']*)["']/i.exec(html)?.[1] ?? "";
    const pageTitle = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "";
    let title = stripTags(h1 || og) || pageTitle.split("_")[0] || "";
    title = title.replace(/^观看《(.+?)》.*$/, "$1").replace(/\s+/g, " ").trim();
    const pic = decodeEntities4(
      /<meta[^>]+(?:property|name)=["']og:image["'][^>]*content=["']([^"']*)["']/i.exec(html)?.[1] ?? /<img\b[^>]*\bdata-src=["']([^"']+)["']/i.exec(html)?.[1] ?? /<img\b[^>]*\balt=["']([^"']*)["'][^>]*\bdata-src=["']([^"']+)["']/i.exec(html)?.[2] ?? ""
    );
    const desc = decodeEntities4(
      /<meta[^>]+(?:property|name)=["'](?:og:description|description)["'][^>]*content=["']([^"']*)["']/i.exec(html)?.[1] ?? ""
    );
    const actor = stripTags(/<span[^>]*>主演[：:]?<\/span>\s*([\s\S]{1,200}?)<\/div>/i.exec(html)?.[1] ?? "");
    const vod = {
      vod_id: rawId2,
      vod_name: title.slice(0, 120) || `dhvideo ${rawId2}`,
      ...pic ? { vod_pic: absUrl3(res.finalUrl || pageUrl, pic) } : {},
      ...desc ? { vod_content: desc } : {},
      ...actor ? { vod_actor: actor.slice(0, 120) } : {},
      vod_play_from: outFrom.join("$$$"),
      vod_play_url: outUrl.join("$$$")
    };
    return { list: [vod] };
  },
  async play(ctx, tok, _flag) {
    const raw = text(tok);
    if (!raw) return errorPlay("豆花电影网播放令牌为空");
    const origin = originOf3(base(ctx));
    let url = /^https?:\/\//i.test(raw) ? raw : "";
    if (!url) {
      const t = readToken(raw);
      const u = text(t?.u);
      if (u) url = absUrl3(`${origin}/`, u);
    }
    if (!/^https?:\/\//i.test(url)) return errorPlay("豆花电影网播放地址无效");
    try {
      const res = await dhGet(ctx, url, `${origin}/`);
      const m = /\baa\s*:\s*JSON\.parse\(\s*'((?:\\.|[^'])*)'\s*\)/.exec(res.html);
      if (m?.[1]) {
        try {
          const parsed = JSON.parse(unescapeJsString(m[1]));
          const rawMediaUrl = text(parsed.url);
          if (rawMediaUrl) {
            const mediaAbs = absUrl3(`${origin}/`, rawMediaUrl);
            if (/^https?:\/\//i.test(mediaAbs)) {
              if (mediaFormat(mediaAbs)) return resultForUrl(mediaAbs, url, `${origin}/`);
              if (/\/api\/m3u8(?:\?|$)/i.test(mediaAbs)) return { parse: 0, url: mediaAbs, format: "m3u8", header: { Referer: `${origin}/`, "User-Agent": UA7 } };
              return resultForUrl(mediaAbs, url, `${origin}/`);
            }
          }
        } catch {
        }
      }
      const m2 = /\baa\s*:\s*\{\s*["']?origin["']?\s*:\s*["']([^"']+)["']\s*,\s*["']?url["']?\s*:\s*["']([^"']+)["']/i.exec(res.html);
      if (m2?.[2]) {
        const m2Abs = absUrl3(`${origin}/`, m2[2]);
        if (/^https?:\/\//i.test(m2Abs)) {
          if (/\/api\/m3u8(?:\?|$)/i.test(m2Abs)) return { parse: 0, url: m2Abs, format: "m3u8", header: { Referer: `${origin}/`, "User-Agent": UA7 } };
          return resultForUrl(m2Abs, url, `${origin}/`);
        }
      }
      return { parse: 1, url, header: { Referer: `${origin}/`, "User-Agent": UA7 }, message: "未找到播放器直链，交客户端 WebView 嗅探" };
    } catch (e) {
      return errorPlay(`豆花电影网取播放页失败：${e instanceof Error ? e.message : String(e)}`);
    }
  }
};

// src/engine/sites/online/fourkvm.ts
function cleanTitle(raw) {
  return raw.replace(/\s*[-_|–—]\s*4k影视.*$/i, "").replace(/\s*[-_|–—]\s*第\s*\d+\s*集\s*$/i, "").replace(/\s+/g, " ").trim();
}
var fourKvmModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const origin = originOf3(base(ctx));
    const res = await tryFetchText(ctx, `/search?q=${encodeURIComponent(kw)}`, { referer: `${origin}/` });
    if (!res) return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "4k影视搜索失败" };
    const list = parseLinkCards(
      res.html,
      res.finalUrl,
      (href) => /^(?:https?:\/\/[^/]+)?\/play\/([A-Za-z0-9_-]+)\/?$/i.exec(href)?.[1] ?? null,
      { preferAlt: true }
    );
    return { page: 1, pagecount: 1, list };
  },
  async detail(ctx, id) {
    const rawId2 = String(id ?? "").trim();
    if (!rawId2) return { list: [] };
    const origin = originOf3(base(ctx));
    const token = /\/play\/([A-Za-z0-9_-]+)/.exec(rawId2)?.[1] ?? rawId2;
    if (!/^[A-Za-z0-9_-]+$/.test(token)) return { list: [] };
    const pageUrl = `${origin}/play/${token}`;
    const res = await tryFetchText(ctx, pageUrl, { referer: `${origin}/` });
    if (!res) return { list: [] };
    const html = res.html;
    const lineNames = [];
    for (const m of html.matchAll(/lineName:\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g)) {
      const name = decodeEntities4((m[1] ?? m[2] ?? "").replace(/\\'/g, "'").replace(/\\"/g, '"')).trim();
      if (name) lineNames.push(name);
    }
    const byLine = /* @__PURE__ */ new Map();
    for (const m of html.matchAll(/<a\b([^>]*)>/gi)) {
      const attrs = m[1] ?? "";
      const lineRaw = /\bdata-line=["'](\d+)["']/i.exec(attrs)?.[1];
      const epRaw = /\bdata-episode=["'](\d+)["']/i.exec(attrs)?.[1];
      const href = decodeEntities4(/\bhref=["']([^"']+)["']/i.exec(attrs)?.[1] ?? "");
      if (!lineRaw || !epRaw || !/\/play\/[A-Za-z0-9_-]+/.test(href)) continue;
      const line = Number(lineRaw);
      const ep = Number(epRaw);
      if (!Number.isFinite(line) || line < 1 || !Number.isFinite(ep) || ep < 1) continue;
      const arr = byLine.get(line) ?? [];
      if (!arr.some((x) => x.ep === ep)) arr.push({ ep, href });
      byLine.set(line, arr);
    }
    const outFrom = [];
    const outUrl = [];
    for (const line of [...byLine.keys()].sort((a, b) => a - b)) {
      const eps = (byLine.get(line) ?? []).sort((a, b) => a.ep - b.ep);
      const rows = eps.map((x) => {
        const abs = absUrl3(res.finalUrl || pageUrl, x.href);
        if (!/^https?:\/\//i.test(abs)) return "";
        return `第${x.ep}集$${makeToken2({ u: abs })}`;
      }).filter(Boolean);
      if (!rows.length) continue;
      outFrom.push((lineNames[line - 1] || `线路${line}`).slice(0, 40));
      outUrl.push(rows.join("#"));
    }
    const og = /<meta[^>]+(?:property|name)=["']og:title["'][^>]*content=["']([^"']*)["']/i.exec(html)?.[1] ?? "";
    const h = /<h[12][^>]*>([\s\S]*?)<\/h[12]>/i.exec(html)?.[1] ?? "";
    const pageTitle = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "";
    const title = cleanTitle(decodeEntities4(stripTags(og || h || pageTitle))).replace(/^观看《(.+?)》.*$/, "$1") || `4k影视 ${token}`;
    const pic = decodeEntities4(
      /<meta[^>]+(?:property|name)=["']og:image["'][^>]*content=["']([^"']*)["']/i.exec(html)?.[1] ?? /\bdata-poster=["']([^"']+)["']/i.exec(html)?.[1] ?? ""
    );
    const vod = {
      vod_id: rawId2,
      vod_name: title,
      ...pic ? { vod_pic: absUrl3(res.finalUrl || pageUrl, pic) } : {},
      vod_play_from: outFrom.join("$$$"),
      vod_play_url: outUrl.join("$$$")
    };
    return { list: [vod] };
  },
  async play(ctx, tok, _flag) {
    const raw = String(tok ?? "").trim();
    if (!raw) return errorPlay("4k影视播放令牌为空");
    const origin = originOf3(base(ctx));
    let url = /^https?:\/\//i.test(raw) ? raw : "";
    if (!url) {
      const t = readToken(raw);
      const u = String(t?.u ?? "").trim();
      if (u) url = absUrl3(`${origin}/`, u);
    }
    if (!/^https?:\/\//i.test(url)) return errorPlay("4k影视播放地址无效");
    return resultForUrl(url, url, `${origin}/`);
  }
};

// src/engine/sites/online/aikanbot.ts
var SOURCE_NAMES = {
  xlm3u8: "迅雷资源",
  gsm3u8: "光速资源",
  jsm3u8: "极速资源",
  dbm3u8: "豆瓣资源",
  dyttm3u8: "电影天堂",
  "1080zyk": "1080资源",
  kcm3u8: "快车资源",
  tpm3u8: "淘片资源",
  wjm3u8: "无尽资源",
  sdm3u8: "闪电资源",
  hhm3u8: "豪华资源",
  bfzym3u8: "暴风资源",
  lzm3u8: "量子资源",
  snm3u8: "索尼资源",
  hym3u8: "HY资源",
  ikm3u8: "艾克资源",
  ffm3u8: "非凡资源",
  rym3u8: "如意资源",
  mtm3u8: "茅台资源",
  zuidam3u8: "最大资源",
  jinyingm3u8: "金鹰资源",
  yhm3u8: "樱花资源",
  okm3u8: "OK资源",
  nnm3u8: "牛牛资源",
  yym3u8: "歪歪资源",
  subm3u8: "速播资源",
  "360zy": "360资源",
  iqym3u8: "爱奇艺资源",
  ukm3u8: "U酷资源",
  xiguam3u8: "西瓜资源"
};
var DEAD_FLAGS = /* @__PURE__ */ new Set([
  "dbm3u8",
  "kcm3u8",
  "tpm3u8",
  "wjm3u8",
  "sdm3u8",
  "snm3u8",
  "ikm3u8",
  "mtm3u8",
  "okm3u8",
  "nnm3u8",
  "yym3u8",
  "360zy",
  "ukm3u8"
]);
function normalizeEpisodeName(raw, seq) {
  const name = stripTags(raw).replace(/\s+/g, " ").trim();
  const fallback = `第${seq + 1}集`;
  if (!name) return fallback;
  if (/^(?:立即播放|点击播放|开始播放|在线播放|播放|立刻播放|立即观看|点击观看|观看)$/.test(name)) return fallback;
  if (/^\d+$/.test(name)) return fallback;
  const ep = /^第\s*0*(\d+)\s*集$/.exec(name);
  if (ep?.[1]) return `第${Number(ep[1])}集`;
  return name.slice(0, 40);
}
function parseEpisodes(rawUrl) {
  const eps = [];
  for (const seg of rawUrl.split(/#+/)) {
    const part = seg.trim();
    if (!part) continue;
    const pieces = part.split("$");
    if (pieces.length < 2) continue;
    const link = (pieces[1] ?? "").trim();
    if (!/^https?:\/\//i.test(link) || mediaFormat(link) !== "m3u8") continue;
    const name = normalizeEpisodeName(pieces[0] ?? "", eps.length);
    eps.push(`${name}$${makeToken2({ u: link })}`);
  }
  return eps;
}
function sourceDisplayName(flagRaw) {
  const flag = flagRaw.trim();
  const key = flag.toLowerCase();
  const readable = SOURCE_NAMES[key];
  if (readable) return `${readable}(${flag})`;
  if (flag) return `未知源(${flag})`;
  return "";
}
function computeToken(videoId, eToken) {
  const tail = videoId.slice(-4);
  const pieces = [];
  let rest = eToken;
  for (const ch of tail) {
    const d = Number.parseInt(ch, 10);
    if (!Number.isFinite(d)) continue;
    const shift = d % 3 + 1;
    pieces.push(rest.substring(shift, shift + 8));
    rest = rest.substring(shift + 8);
  }
  return pieces.join("");
}
function parseResList(raw) {
  let value2 = raw;
  for (let i = 0; i < 2 && typeof value2 === "string"; i += 1) {
    value2 = parseJson9(value2);
  }
  if (!Array.isArray(value2)) return [];
  const out = [];
  for (const item of value2) {
    const r = asRecord(item);
    if (!r) continue;
    out.push({ flag: text(r.flag), url: text(r.url) });
  }
  return out;
}
var aikanbotModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const res = await tryFetchText(ctx, `/search?q=${encodeURIComponent(kw)}&page=${pageNo}`);
    if (!res) return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "爱看机器人搜索页获取失败" };
    const list = parseLinkCards(res.html, res.finalUrl, (href) => {
      const m = /\/play\/(\d+)/i.exec(href);
      return m?.[1] ?? null;
    });
    return { page: pageNo, pagecount: detectPageCount(res.html, pageNo), list };
  },
  async detail(ctx, id) {
    const rawId2 = String(id ?? "").trim().replace(/\D+/g, "");
    if (!rawId2) return { list: [] };
    const pagePath = `/play/${encodeURIComponent(rawId2)}`;
    const res = await tryFetchText(ctx, pagePath);
    if (!res) return { list: [] };
    const html = res.html;
    const videoId = /\bid=["']current_id["'][^>]*\bvalue=["'](\d+)["']/i.exec(html)?.[1] ?? rawId2;
    const eToken = /\bid=["']e_token["'][^>]*\bvalue=["']([^"']+)["']/i.exec(html)?.[1] ?? "";
    const mtype = /\bid=["']mtype["'][^>]*\bvalue=["'](\d+)["']/i.exec(html)?.[1] ?? "1";
    const token = computeToken(videoId, eToken);
    const api = await tryFetchText(
      ctx,
      `/api/getResN?videoId=${encodeURIComponent(videoId)}&mtype=${encodeURIComponent(mtype)}&token=${encodeURIComponent(token)}`,
      {
        referer: res.finalUrl || absUrl3(base(ctx), pagePath),
        accept: "application/json, text/plain, */*",
        headers: { "X-Requested-With": "XMLHttpRequest" },
        timeoutMs: 15e3
      }
    );
    const env = api ? parseJson9(api.html) : null;
    const data = asRecord(env?.data);
    const rawLines = Array.isArray(data?.list) ? data.list : [];
    const parsed = [];
    for (let i = 0; i < rawLines.length; i += 1) {
      const row = asRecord(rawLines[i]);
      if (!row) continue;
      const entries = parseResList(row.resData);
      for (const entry of entries) {
        const eps = parseEpisodes(entry.url ?? "");
        if (!eps.length) continue;
        const flag = (entry.flag ?? "").trim();
        parsed.push({ flag, eps, dead: DEAD_FLAGS.has(flag.toLowerCase()) });
      }
    }
    const baseNames = parsed.map((line, i) => sourceDisplayName(line.flag) || `线路${i + 1}`);
    const totals = /* @__PURE__ */ new Map();
    for (const name of baseNames) totals.set(name, (totals.get(name) ?? 0) + 1);
    const seen = /* @__PURE__ */ new Map();
    const usedNames = /* @__PURE__ */ new Set();
    const named = parsed.map((line, i) => {
      const base2 = baseNames[i] ?? `线路${i + 1}`;
      let name = base2;
      if ((totals.get(base2) ?? 0) > 1) {
        const seq = (seen.get(base2) ?? 0) + 1;
        seen.set(base2, seq);
        name = `${base2} #${seq}`;
      }
      if (usedNames.has(name)) {
        let n = 2;
        while (usedNames.has(`${name}-${n}`)) n += 1;
        name = `${name}-${n}`;
      }
      usedNames.add(name);
      return { name: line.dead ? `${name}·失效` : name, eps: line.eps, dead: line.dead };
    });
    named.sort((a, b) => Number(a.dead) - Number(b.dead));
    const froms = [];
    const groups = [];
    for (const line of named) {
      froms.push(line.name);
      groups.push(line.eps.join("#"));
    }
    const titleRaw = /\bid=["']video_title["'][^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1] ?? /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1] ?? "";
    const title = stripTags(titleRaw) || `爱看机器人-${rawId2}`;
    const picRaw = metaContent3(html, "og:image");
    const content = metaContent3(html, "description") || metaContent3(html, "og:description");
    return {
      list: [
        {
          vod_id: rawId2,
          vod_name: title,
          ...picRaw ? { vod_pic: absUrl3(res.finalUrl, picRaw) } : {},
          ...content ? { vod_content: stripTags(content) } : {},
          vod_play_from: froms.join("$$$"),
          vod_play_url: groups.join("$$$")
        }
      ]
    };
  },
  async play(ctx, tok, _flag) {
    const t = readToken(String(tok ?? "").trim());
    const u = String(t?.u ?? "").trim();
    if (!/^https?:\/\//i.test(u)) return errorPlay("爱看机器人播放地址无效");
    return resultForUrl(u, u, originOf3(base(ctx)) + "/");
  }
};

// src/engine/sites/online/maccmsHtml.ts
async function tryFetchHtml(ctx, pathOrUrl, opt) {
  const res = await tryFetchText(ctx, pathOrUrl, opt);
  if (res && /^\s*"/.test(res.html)) {
    const decoded = parseJson9(res.html);
    if (typeof decoded === "string" && /^\s*</.test(decoded)) return { ...res, html: decoded };
  }
  return res;
}
function fill(template, vars) {
  let out = template;
  for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(v);
  return out;
}
function escapeRe2(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function maskNonContent(html) {
  return String(html ?? "").replace(/<!--[\s\S]*?-->/g, (m) => " ".repeat(m.length)).replace(/<script\b[\s\S]*?<\/script>/gi, (m) => " ".repeat(m.length)).replace(/<style\b[\s\S]*?<\/style>/gi, (m) => " ".repeat(m.length));
}
var LAZY_COVER_ATTRS = [
  "data-original",
  "data-src",
  "data-lazy-src",
  "data-lazy",
  "data-echo",
  "data-bg",
  "data-bg-src",
  "data-background",
  "data-background-image",
  "data-lazy-bg",
  "data-poster",
  "data-cover",
  "data-thumb",
  "data-image"
];
function isPlaceholderCover(raw) {
  const u = raw.trim();
  if (!u || /^(?:data|javascript|about):/i.test(u)) return true;
  return /\/(?:loading|load|placeholder|blank|spacer|pixel)(?:[-_.][^/?#]*)?\.(?:gif|png|jpe?g|svg|webp)(?:[?#]|$)/i.test(u);
}
function lazyCoverFromAnchor(attrs) {
  for (const name of LAZY_COVER_ATTRS) {
    const v = attrValue2(attrs, name);
    if (v && !isPlaceholderCover(v) && /^(?:https?:)?\/\/|^\//i.test(v)) return v;
  }
  const style = attrValue2(attrs, "style");
  const m = /background(?:-image)?\s*:[^;]*url\(\s*["']?([^"')]+)["']?\s*\)/i.exec(style);
  const fromStyle = decodeEntities4(m?.[1] ?? "").trim();
  if (fromStyle && !isPlaceholderCover(fromStyle) && /^(?:https?:)?\/\/|^\//i.test(fromStyle)) return fromStyle;
  return "";
}
function fillCoversFromLazyAnchors(html, pageUrl, items2, linkRe) {
  const missing = new Set(
    items2.filter((it) => !it.vod_pic || isPlaceholderCover(it.vod_pic)).map((it) => it.vod_id)
  );
  if (missing.size === 0) return items2;
  const covers = /* @__PURE__ */ new Map();
  for (const m of maskNonContent(html).matchAll(/<a\b([^>]*)>/gi)) {
    const attrs = m[1] ?? "";
    const href = attrValue2(attrs, "href");
    if (!href) continue;
    linkRe.lastIndex = 0;
    const id = linkRe.exec(href)?.[1] ?? "";
    if (!id || !missing.has(id) || covers.has(id)) continue;
    const raw = lazyCoverFromAnchor(attrs);
    if (raw) covers.set(id, absUrl3(pageUrl, raw));
  }
  if (covers.size === 0) return items2;
  return items2.map((it) => {
    const pic = covers.get(it.vod_id);
    return pic ? { ...it, vod_pic: pic } : it;
  });
}
function cleanLineName(raw) {
  return stripTags(raw).replace(/\[object Object\]/gi, " ").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
}
function cleanEpisodeName(raw, nid) {
  let s = cleanLineName(raw);
  if (!s || /^(?:立即播放|立即观看|点击播放|播放|详情|查看详情|在线播放)$/i.test(s)) s = `第${nid}集`;
  return s.slice(0, 60);
}
function attrValue2(attrs, name) {
  const m = new RegExp(`\\b${escapeRe2(name)}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(attrs);
  return decodeEntities4(m?.[1] ?? m?.[2] ?? m?.[3] ?? "").trim();
}
function nidSort(a, b) {
  const an = Number(a.nid);
  const bn = Number(b.nid);
  if (Number.isFinite(an) && Number.isFinite(bn) && an !== bn) return an - bn;
  return a.nid.localeCompare(b.nid);
}
function collectAnchorGroups(html, playRe) {
  const groups = /* @__PURE__ */ new Map();
  for (const m of maskNonContent(html).matchAll(
    /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi
  )) {
    const href = decodeEntities4(m[1] ?? "");
    const mm = playRe.exec(href);
    if (!mm) continue;
    const sid = mm[1] ?? "";
    const nid = mm[2] ?? "";
    if (!sid || !nid) continue;
    let eps = groups.get(sid);
    if (!eps) {
      eps = /* @__PURE__ */ new Map();
      groups.set(sid, eps);
    }
    if (!eps.has(nid)) eps.set(nid, { nid, name: cleanEpisodeName(m[2] ?? "", nid) });
  }
  return groups;
}
function parseEpisodesFromArea(area, playRe) {
  let sid = "";
  const eps = /* @__PURE__ */ new Map();
  for (const m of area.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = decodeEntities4(m[1] ?? "");
    const mm = playRe.exec(href);
    if (!mm) continue;
    const gotSid = mm[1] ?? "";
    const nid = mm[2] ?? "";
    if (!gotSid || !nid) continue;
    if (!sid) sid = gotSid;
    if (gotSid !== sid) continue;
    if (!eps.has(nid)) eps.set(nid, { nid, name: cleanEpisodeName(m[2] ?? "", nid) });
  }
  return sid && eps.size > 0 ? { sid, eps } : null;
}
function buildPlaylistValue(lines, id) {
  const fromNames = [];
  const urlGroups = [];
  const seen = /* @__PURE__ */ new Set();
  for (const line of lines) {
    if (!line.sid || line.eps.size === 0 || seen.has(line.sid)) continue;
    seen.add(line.sid);
    fromNames.push(line.name || `线路${line.sid}`);
    const list = [...line.eps.values()].sort(nidSort);
    urlGroups.push(
      list.map((ep) => `${ep.name}$${makeToken2({ i: id, s: line.sid, n: ep.nid })}`).join("#")
    );
  }
  return { from: fromNames.join("$$$"), url: urlGroups.join("$$$") };
}
function parseHpTemplate(html, playRe) {
  const buttons = [];
  for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
    const attrs = m[1] ?? "";
    if (!/\bhp-source-tab\b/i.test(attrs)) continue;
    const inner3 = m[2] ?? "";
    const visible = /<span\b[^>]*\bdata-line-name\b[^>]*>([\s\S]*?)<\/span>/i.exec(inner3)?.[1] ?? inner3.replace(/<span\b[^>]*\bhp-source-count\b[^>]*>[\s\S]*?<\/span>/gi, " ");
    const name = cleanLineName(visible) || attrValue2(attrs, "data-line-raw-name");
    if (name) buttons.push(name);
  }
  if (buttons.length === 0) return [];
  const groupOpen = /<div\b[^>]*class=["'][^"']*\bhp-ep-group\b[^"']*["'][^>]*>/gi;
  const marks = [...html.matchAll(groupOpen)];
  const groups = /* @__PURE__ */ new Map();
  for (let i = 0; i < marks.length; i += 1) {
    const mark = marks[i];
    const attrs = mark[0];
    const sid = attrValue2(attrs, "data-sid") || String(i + 1);
    const start = mark.index ?? 0;
    const end = i + 1 < marks.length ? marks[i + 1].index ?? html.length : html.length;
    const seg = html.slice(start, end);
    const eps = /* @__PURE__ */ new Map();
    for (const m of seg.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
      const href = decodeEntities4(m[1] ?? "");
      const mm = playRe.exec(href);
      if (!mm || mm[1] !== sid) continue;
      const nid = mm[2] ?? "";
      if (nid && !eps.has(nid)) eps.set(nid, { nid, name: cleanEpisodeName(m[2] ?? "", nid) });
    }
    for (const lm of seg.matchAll(
      /<script\b[^>]*class=["'][^"']*\bhp-ep-lazy-data\b[^"']*["'][^>]*>([\s\S]*?)<\/script>/gi
    )) {
      const arr = parseJson9(lm[1] ?? "");
      if (!Array.isArray(arr)) continue;
      for (const raw of arr) {
        const it = asRecord(raw);
        if (!it) continue;
        const nid = text(it.n ?? it.nid ?? it.n);
        if (!nid || eps.has(nid)) continue;
        const name = text(it.t ?? it.name ?? it.title) || `第${nid}集`;
        eps.set(nid, { nid, name: cleanEpisodeName(name, nid) });
      }
    }
    if (eps.size > 0) groups.set(sid, eps);
  }
  if (groups.size === 0) return [];
  const ordered = [...groups.entries()].sort((a, b) => Number(a[0]) - Number(b[0]));
  return ordered.map(([sid, eps], i) => ({ sid, name: buttons[i] ?? buttons[buttons.length - 1] ?? `线路${sid}`, eps }));
}
function parseStuiTemplate(html, playRe) {
  const visible = maskNonContent(html);
  const titleRe = /<h3\b[^>]*class=["'][^"']*\btitle\b[^"']*["'][^>]*>([\s\S]*?)<\/h3>/gi;
  const marks = [...visible.matchAll(titleRe)];
  const lines = [];
  const seenSid = /* @__PURE__ */ new Set();
  for (let i = 0; i < marks.length; i += 1) {
    const mark = marks[i];
    const name = cleanLineName(mark[1] ?? "");
    if (!name) continue;
    const start = (mark.index ?? 0) + mark[0].length;
    const end = i + 1 < marks.length ? marks[i + 1].index ?? visible.length : visible.length;
    const seg = visible.slice(start, end);
    const ul = /<ul\b[^>]*class=["'][^"']*\bstui-content__playlist\b[^"']*["'][^>]*>([\s\S]*?)<\/ul>/i.exec(seg);
    if (!ul) continue;
    const parsed = parseEpisodesFromArea(ul[1] ?? "", playRe);
    if (!parsed || seenSid.has(parsed.sid)) continue;
    seenSid.add(parsed.sid);
    lines.push({ sid: parsed.sid, name, eps: parsed.eps });
  }
  return lines;
}
function parseSourceTabs(html, playRe) {
  const visible = maskNonContent(html);
  const lines = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of visible.matchAll(
    /<([a-z][a-z0-9]*)\b([^>]*\bclass=["'][^"']*\bsource-tab-item\b[^"']*["'][^>]*)>([\s\S]*?)<\/\1>/gi
  )) {
    const attrs = m[2] ?? "";
    const name = cleanLineName(m[3] ?? "");
    const target = attrValue2(attrs, "data-target").replace(/^#/, "");
    if (!name || !target) continue;
    const idRe = new RegExp(`\\bid\\s*=\\s*["']${escapeRe2(target)}["']`, "i");
    const idMatch = idRe.exec(visible);
    if (!idMatch) continue;
    const paneStart = idMatch.index;
    const rest = visible.slice(paneStart + idMatch[0].length);
    const next = /<div\b[^>]*class=["'][^"']*\bsource-pane\b/i.exec(rest);
    const pane = visible.slice(paneStart, next ? paneStart + idMatch[0].length + next.index : visible.length);
    const parsed = parseEpisodesFromArea(pane, playRe);
    if (!parsed || seen.has(parsed.sid)) continue;
    seen.add(parsed.sid);
    lines.push({ sid: parsed.sid, name, eps: parsed.eps });
  }
  return lines;
}
function parseAnthologyTemplate(html, playRe) {
  const visible = maskNonContent(html);
  const tabSeg = /<div\b[^>]*class=["'][^"']*\banthology-tab\b[^"']*["'][^>]*>([\s\S]*?)<\/div>\s*<div\b[^>]*class=["'][^"']*\banthology-list\b/i.exec(
    visible
  )?.[1];
  if (!tabSeg) return [];
  const tabs = [];
  for (const m of tabSeg.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)) {
    const inner3 = (m[1] ?? "").replace(/<span\b[^>]*\bbadge\b[^>]*>[\s\S]*?<\/span>/gi, " ");
    const name = cleanLineName(inner3);
    if (name) tabs.push(name);
  }
  if (tabs.length === 0) return [];
  const boxOpen = /<div\b[^>]*class=["'][^"']*\banthology-list-box\b[^"']*["'][^>]*>/gi;
  const marks = [...visible.matchAll(boxOpen)];
  const lines = [];
  const seen = /* @__PURE__ */ new Set();
  for (let i = 0; i < marks.length && i < tabs.length; i += 1) {
    const start = marks[i].index ?? 0;
    const end = i + 1 < marks.length ? marks[i + 1].index ?? visible.length : visible.length;
    const parsed = parseEpisodesFromArea(visible.slice(start, end), playRe);
    if (!parsed || seen.has(parsed.sid)) continue;
    seen.add(parsed.sid);
    lines.push({ sid: parsed.sid, name: tabs[i], eps: parsed.eps });
  }
  return lines;
}
function moduleTabNames(html) {
  const visible = maskNonContent(html);
  const names = [];
  for (const m of visible.matchAll(
    /<([a-z][a-z0-9]*)\b([^>]*\bclass=["'][^"']*\bmodule-tab-item\b[^"']*["'][^>]*)>([\s\S]*?)<\/\1>/gi
  )) {
    const attrs = m[2] ?? "";
    const inner3 = (m[3] ?? "").replace(/<small\b[^>]*>[\s\S]*?<\/small>/gi, " ");
    const name = attrValue2(attrs, "data-dropdown-value") || cleanLineName(inner3);
    if (name) names.push(name);
  }
  return names;
}
function parsePlaylist(html, cfg2, id) {
  const template = fill(cfg2.playPath, { id, sid: "{sid}", nid: "{nid}" });
  const reStr = template.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace("\\{sid\\}", "(\\d+)").replace("\\{nid\\}", "(\\d+)");
  const playRe = new RegExp(reStr, "i");
  const specialized = [
    parseHpTemplate(html, playRe),
    parseStuiTemplate(html, playRe),
    parseSourceTabs(html, playRe),
    parseAnthologyTemplate(html, playRe)
  ].find((lines2) => lines2.length > 0);
  if (specialized) return buildPlaylistValue(specialized, id);
  const groups = collectAnchorGroups(html, playRe);
  if (groups.size === 0) return { from: "", url: "" };
  const orderedSids = [...groups.keys()];
  const tabs = moduleTabNames(html);
  const namesBySid = /* @__PURE__ */ new Map();
  if (tabs.length > 0) {
    for (let i = 0; i < orderedSids.length && i < tabs.length; i += 1) {
      namesBySid.set(orderedSids[i], tabs[i]);
    }
  } else {
    const visible = maskNonContent(html);
    for (const re of [
      /<a\b[^>]*href=["']#playlist(\d+)["'][^>]*>([\s\S]*?)<\/a>/gi,
      /<a\b[^>]*data-target=["']#?playlist-?(\d+)["'][^>]*>([\s\S]*?)<\/a>/gi
    ]) {
      for (const m of visible.matchAll(re)) {
        const sid = m[1] ?? "";
        const name = cleanLineName(m[2] ?? "");
        if (sid && name && !namesBySid.has(sid)) namesBySid.set(sid, name);
      }
    }
  }
  const lines = orderedSids.map((sid) => ({
    sid,
    name: namesBySid.get(sid) || `线路${sid}`,
    eps: groups.get(sid) ?? /* @__PURE__ */ new Map()
  }));
  return buildPlaylistValue(lines, id);
}
function parseSuggest(html, pageUrl) {
  const j = parseJson9(html);
  if (!j) return null;
  const arr = Array.isArray(j) ? j : asRecord(j)?.list;
  if (!Array.isArray(arr)) return null;
  const out = [];
  for (const raw of arr) {
    const it = asRecord(raw);
    if (!it) continue;
    const id = text(it.id ?? it.vod_id);
    const name = text(it.name ?? it.vod_name).replace(/\[object Object\]/gi, "").trim();
    if (!id || !name) continue;
    const pic = text(it.pic ?? it.vod_pic);
    const remark = text(it.remark ?? it.remarks ?? it.vod_remarks).replace(/\[object Object\]/gi, "").trim();
    out.push({
      vod_id: id,
      vod_name: name,
      ...pic ? { vod_pic: absUrl3(pageUrl, pic) } : {},
      ...remark ? { vod_remarks: remark } : {}
    });
  }
  return out;
}
function buildDetail2(html, cfg2, id, pageUrl) {
  const title = detailTitle2(html) || cfg2.name;
  const picRaw = metaContent3(html, "og:image") || firstImgSrc(html.slice(0, 6e4));
  const content = metaContent3(html, "description") || metaContent3(html, "og:description");
  const remarks = extractRemarks(html);
  const year = labeledField(html, ["年份", "上映时间", "上映"], ["地区", "类型", "语言", "更新", "集数", "导演", "主演", "简介", "剧情"]);
  const area = labeledField(html, ["地区", "国家", "制片地区"], ["类型", "语言", "年份", "更新", "集数", "导演", "主演", "简介", "剧情"]);
  const actor = labeledField(html, ["主演", "演员"], ["导演", "年份", "地区", "类型", "语言", "更新", "集数", "简介", "剧情"]);
  const director = labeledField(html, ["导演"], ["主演", "演员", "年份", "地区", "类型", "语言", "更新", "集数", "简介", "剧情"]);
  const playlist = parsePlaylist(html, cfg2, id);
  return {
    vod_id: id,
    vod_name: title,
    ...picRaw ? { vod_pic: absUrl3(pageUrl, picRaw) } : {},
    ...remarks ? { vod_remarks: remarks } : {},
    ...year ? { vod_year: year } : {},
    ...area ? { vod_area: area } : {},
    ...actor ? { vod_actor: actor } : {},
    ...director ? { vod_director: director } : {},
    ...content ? { vod_content: stripTags(content).replace(/\[object Object\]/gi, "").trim() } : {},
    vod_play_from: playlist.from,
    vod_play_url: playlist.url
  };
}
function extractAssignedObject(html, name) {
  const m = new RegExp(`(?:window\\.)?${escapeRe2(name)}\\s*=\\s*\\{`).exec(html);
  if (!m) return null;
  const start = (m.index ?? 0) + m[0].length - 1;
  let depth = 0;
  let inStr = false;
  let quote = "";
  let esc = false;
  for (let i = start; i < html.length && i < start + 25e4; i += 1) {
    const c = html[i] ?? "";
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === quote) inStr = false;
      continue;
    }
    if (c === '"' || c === "'") {
      inStr = true;
      quote = c;
    } else if (c === "{") {
      depth += 1;
    } else if (c === "}") {
      depth -= 1;
      if (depth === 0) {
        const rec = asRecord(parseJson9(html.slice(start, i + 1)));
        return rec;
      }
    }
  }
  return null;
}
function playHeaders(ctx, pageUrl) {
  const header = { "User-Agent": UA5 };
  const origin = originOf3(pageUrl);
  if (origin) header.Referer = origin + "/";
  const siteHeaders2 = ctx.site.headers ?? {};
  for (const [k, v] of Object.entries(siteHeaders2)) {
    if (k.toLowerCase() === "cookie" && v) header.Cookie = v;
  }
  return header;
}
function isBlockedSearch(html) {
  if (/<title[^>]*>[^<]*(?:安全验证|人机验证|系统提示)[^<]*<\/title>/i.test(html)) return true;
  const head = stripTags(maskNonContent(html)).slice(0, 600);
  return /系统安全验证|人机验证|防火墙正在检查|系统提示/.test(head);
}
function createMacCmsHtmlSite(cfg2) {
  const detailPath = cfg2.detailPath;
  const playPath = cfg2.playPath;
  const suggestTpl = cfg2.suggestPath ?? "/index.php/ajax/suggest?mid=1&wd={kw}&limit=10";
  const htmlSearchTpl = cfg2.searchPath ?? (cfg2.suggestPath ? "/vodsearch/-------------.html?wd={kw}&page={pg}" : "");
  async function search23(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    if (!cfg2.suggestPath && !htmlSearchTpl) return { page: pageNo, pagecount: pageNo, list: [] };
    const suggestPath = suggestTpl.replace("{kw}", encodeURIComponent(kw));
    const htmlPath = fill(htmlSearchTpl, { kw: encodeURIComponent(kw), pg: String(pageNo) });
    const [hit, res] = await Promise.all([
      cfg2.suggestPath ? tryFetchHtml(ctx, suggestPath, { accept: "application/json, text/plain, */*" }) : Promise.resolve(null),
      htmlSearchTpl ? tryFetchHtml(ctx, htmlPath) : Promise.resolve(null)
    ]);
    let htmlItems = [];
    let pageCount = 1;
    if (res && !isBlockedSearch(res.html)) {
      const scanHtml = cfg2.searchAreaRe ? cfg2.searchAreaRe.exec(res.html)?.[0] ?? "" : res.html;
      if (scanHtml) {
        const linkRe = cfg2.searchLinkRe ?? /(?:\/voddetail\/|\/detail\/)(\d+)\.html/i;
        htmlItems = parseLinkCards(scanHtml, res.finalUrl, (href) => {
          linkRe.lastIndex = 0;
          return linkRe.exec(href)?.[1] ?? null;
        });
        htmlItems = fillCoversFromLazyAnchors(scanHtml, res.finalUrl, htmlItems, linkRe);
      }
      pageCount = detectPageCount(res.html, pageNo);
    }
    let suggestItems = [];
    if (hit) {
      const items2 = parseSuggest(hit.html, hit.finalUrl);
      if (items2) suggestItems = items2;
    }
    if (!res && !hit) {
      return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: `${cfg2.key} 搜索页获取失败` };
    }
    const merged = /* @__PURE__ */ new Map();
    for (const it of htmlItems) merged.set(it.vod_id, { ...it });
    for (const it of suggestItems) {
      const old = merged.get(it.vod_id);
      if (!old) {
        merged.set(it.vod_id, { ...it });
      } else {
        merged.set(it.vod_id, {
          ...it,
          ...old,
          ...old.vod_pic || it.vod_pic ? { vod_pic: old.vod_pic || it.vod_pic } : {},
          ...old.vod_remarks || it.vod_remarks ? { vod_remarks: old.vod_remarks || it.vod_remarks } : {}
        });
      }
    }
    const list = [...merged.values()].map((it) => {
      let remark = (it.vod_remarks ?? "").replace(/\[object Object\]/gi, "").trim();
      if (!remark) remark = cfg2.name;
      return { ...it, vod_remarks: remark };
    });
    return {
      page: pageNo,
      pagecount: htmlItems.length > 0 ? Math.max(1, pageCount) : 1,
      list
    };
  }
  async function detail23(ctx, id) {
    const rawId2 = String(id ?? "").trim();
    if (!rawId2) return { list: [] };
    const path3 = detailPath.replace("{id}", encodeURIComponent(rawId2));
    const res = await tryFetchHtml(ctx, path3);
    if (!res) return { list: [] };
    return { list: [buildDetail2(res.html, cfg2, rawId2, res.finalUrl)] };
  }
  async function play23(ctx, tok, _flag) {
    const raw = String(tok ?? "").trim();
    if (!raw) return errorPlay("缺少播放令牌");
    if (/^https?:\/\//i.test(raw)) return resultForUrl(raw, raw, originOf3(raw) + "/");
    const t = readToken(raw);
    const id = String(t?.i ?? "").trim();
    const sid = String(t?.s ?? "").trim();
    const nid = String(t?.n ?? "").trim();
    if (!id || !sid || !nid) return errorPlay("播放令牌无效");
    const path3 = fill(playPath, { id, sid, nid });
    const pageUrl = absUrl3(base(ctx), path3);
    const res = await tryFetchHtml(ctx, path3, { referer: originOf3(pageUrl) + "/" });
    if (!res) {
      return { parse: 1, url: pageUrl, header: playHeaders(ctx, pageUrl), message: `${cfg2.name} 播放页获取失败，交客户端重试` };
    }
    const finalPage = res.finalUrl || pageUrl;
    const pd = extractPlayerData(res.html, cfg2.playerVars ?? ["player_aaaa", "player_data"]);
    if (pd && typeof pd.url === "string") {
      const rawUrl = pd.url;
      const from = text(pd.from);
      const decoded = decodePlayerUrl(rawUrl, pd.encrypt);
      if (decoded && /^https?:\/\//i.test(decoded)) {
        if (mediaFormat(decoded)) {
          return resultForUrl(decoded, finalPage, originOf3(finalPage) + "/");
        }
        return {
          parse: 1,
          url: decoded,
          header: playHeaders(ctx, finalPage),
          message: `播放源 ${from || "未知"} 指向外部页面，交客户端/解析器打开真实目标`
        };
      }
      if (cfg2.key === "kankanya" && rawUrl) {
        return {
          parse: 1,
          url: absUrl3(finalPage, `/kkyplayer/index.php?vid=${encodeURIComponent(rawUrl)}`),
          header: playHeaders(ctx, finalPage),
          message: "看看鸭播放器解析页（带会话）"
        };
      }
    }
    let playerHtml = res.html;
    let playerUrl = finalPage;
    if (!/HP_PLAYER_CONFIG/.test(playerHtml)) {
      const iframeSrc = /<iframe\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/i.exec(res.html)?.[1] ?? "";
      if (iframeSrc && /\/Player\/ec\b|hp-player-iframe/i.test(iframeSrc + res.html)) {
        const target = absUrl3(finalPage, decodeEntities4(iframeSrc));
        const sub = await tryFetchHtml(ctx, target, { referer: finalPage });
        if (sub) {
          playerHtml = sub.html;
          playerUrl = sub.finalUrl || target;
        }
      }
    }
    const hpCfg = extractAssignedObject(playerHtml, "HP_PLAYER_CONFIG");
    if (hpCfg) {
      const candidates = [];
      if (typeof hpCfg.url === "string" && hpCfg.url) candidates.push(hpCfg.url);
      if (Array.isArray(hpCfg.backupUrls)) {
        for (const u of hpCfg.backupUrls) if (typeof u === "string" && u) candidates.push(u);
      }
      const direct = candidates.filter((u) => /^https?:\/\//i.test(u));
      const proxied = candidates.filter((u) => !/^https?:\/\//i.test(u)).map((u) => absUrl3(playerUrl, u)).filter((u) => /^https?:\/\//i.test(u));
      const chosen = direct.find((u) => Boolean(mediaFormat(u))) || proxied.find((u) => Boolean(mediaFormat(u))) || direct[0] || "";
      if (chosen) {
        if (mediaFormat(chosen)) return resultForUrl(chosen, playerUrl, originOf3(playerUrl) + "/");
        return { parse: 1, url: chosen, header: playHeaders(ctx, playerUrl), message: "好片严选播放器地址" };
      }
    }
    return {
      parse: 1,
      url: finalPage,
      header: playHeaders(ctx, finalPage),
      message: pd ? `${cfg2.name} 播放页（${text(pd.from) || "未知源"} 自定义令牌，交客户端 WebView/站点解析器）` : `${cfg2.name} 播放页（交客户端 WebView 解析）`
    };
  }
  return { search: search23, detail: detail23, play: play23 };
}

// src/engine/sites/online/ddmf.ts
function mapItem(v, pageUrl, detail23 = false) {
  const id = text(v.vod_id ?? v.id);
  const name = text(v.vod_name ?? v.name);
  if (!id || !name) return null;
  const pic = text(v.vod_pic ?? v.pic);
  const remarks = text(v.vod_remarks ?? v.remarks);
  const base2 = {
    vod_id: id,
    vod_name: name,
    ...pic ? { vod_pic: absUrl3(pageUrl, pic) } : {},
    ...remarks ? { vod_remarks: remarks } : {}
  };
  if (!detail23) return base2;
  return {
    ...base2,
    ...v.vod_year ? { vod_year: text(v.vod_year) } : {},
    ...v.vod_area ? { vod_area: text(v.vod_area) } : {},
    ...v.vod_actor ? { vod_actor: text(v.vod_actor) } : {},
    ...v.vod_director ? { vod_director: text(v.vod_director) } : {},
    ...v.vod_content ? { vod_content: stripTags(text(v.vod_content)) } : {},
    vod_play_from: text(v.vod_play_from),
    vod_play_url: text(v.vod_play_url)
  };
}
var ddmfModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const apiPath = `/api.php/provide/vod/?ac=detail&wd=${encodeURIComponent(kw)}${pageNo > 1 ? `&pg=${pageNo}` : ""}`;
    const res = await tryFetchText(ctx, apiPath, {
      accept: "application/json, text/plain, */*",
      timeoutMs: 25e3
    });
    const j = res ? parseJson9(res.html) : null;
    const arr = Array.isArray(j?.list) ? j.list : [];
    const list = [];
    for (const raw of arr) {
      const rec = asRecord(raw);
      const item = rec ? mapItem(rec, res?.finalUrl ?? "") : null;
      if (item) list.push({ vod_id: item.vod_id, vod_name: item.vod_name, ...item.vod_pic ? { vod_pic: item.vod_pic } : {}, ...item.vod_remarks ? { vod_remarks: item.vod_remarks } : {} });
    }
    const page = Math.max(1, Number(j?.page ?? pageNo) || pageNo);
    const pagecount = Math.max(1, Number(j?.pagecount ?? page) || page);
    return { page, pagecount, list };
  },
  async detail(ctx, id) {
    const rawId2 = String(id ?? "").trim();
    if (!rawId2) return { list: [] };
    const res = await tryFetchText(ctx, `/api.php/provide/vod/?ac=detail&ids=${encodeURIComponent(rawId2)}`, {
      accept: "application/json, text/plain, */*",
      timeoutMs: 25e3
    });
    const j = res ? parseJson9(res.html) : null;
    const arr = Array.isArray(j?.list) ? j.list : [];
    const out = [];
    for (const raw of arr) {
      const rec = asRecord(raw);
      const item = rec ? mapItem(rec, res?.finalUrl ?? "", true) : null;
      if (item) out.push(item);
    }
    return { list: out.slice(0, 1) };
  },
  async play(_ctx, tok, _flag) {
    const raw = String(tok ?? "").trim();
    if (!raw) return errorPlay("缺少播放地址");
    const at5 = raw.indexOf("$");
    const url = /^https?:\/\//i.test(raw) ? raw : at5 >= 0 ? raw.slice(at5 + 1).trim() : raw;
    if (!/^https?:\/\//i.test(url)) return errorPlay("播放地址无效");
    return resultForUrl(url, url, originOf3(url) + "/");
  }
};

// src/engine/sites/online/duoduo.ts
var API_HEADERS = {
  "web-sign": "ddtvf65f3a83d6d9ad6f",
  "X-Client": "8f3d2a1c7b6e5d4c9a0b1f2e3d4c5b6a",
  Accept: "application/json, text/plain, */*"
};
var duoduoModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const res = await tryFetchText(
      ctx,
      `/api.php/web/search/index?wd=${encodeURIComponent(kw)}&page=${pageNo}&limit=15`,
      { headers: API_HEADERS, accept: "application/json, text/plain, */*" }
    );
    const j = res ? parseJson9(res.html) : null;
    if (!j || Number(j.code) !== 200 || !Array.isArray(j.data)) {
      return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: text(j?.msg) || "多多影视搜索失败" };
    }
    const list = [];
    for (const raw of j.data) {
      const v = asRecord(raw);
      if (!v) continue;
      const id = text(v.vod_id);
      const name = text(v.vod_name);
      if (!id || !name) continue;
      const pic = text(v.vod_pic);
      const remarks = text(v.vod_remarks);
      list.push({
        vod_id: id,
        vod_name: name,
        ...pic ? { vod_pic: absUrl3(res?.finalUrl ?? "", pic) } : {},
        ...remarks ? { vod_remarks: remarks } : {}
      });
    }
    const pagecount = Math.max(1, Number(j.pageCount ?? j.pagecount ?? 1) || 1);
    return { page: Math.max(1, Number(j.page ?? pageNo) || pageNo), pagecount, list };
  },
  async detail(ctx, id) {
    const vodId = String(id ?? "").trim().replace(/\D+/g, "");
    if (!vodId) return { list: [] };
    const res = await tryFetchText(ctx, `/api.php/web/vod/get_detail?vod_id=${encodeURIComponent(vodId)}`, {
      headers: API_HEADERS,
      accept: "application/json, text/plain, */*"
    });
    const j = res ? parseJson9(res.html) : null;
    if (!j || Number(j.code) !== 200 || !Array.isArray(j.data) || j.data.length === 0) return { list: [] };
    const v = asRecord(j.data[0]);
    if (!v) return { list: [] };
    const showNames = /* @__PURE__ */ new Map();
    if (Array.isArray(j.vodplayer)) {
      for (const p of j.vodplayer) {
        if (p && p.from && p.show) showNames.set(String(p.from), String(p.show));
      }
    }
    const rawFroms = String(v.vod_play_from ?? "").split("$$$").map((x) => x.trim());
    const rawGroups = String(v.vod_play_url ?? "").split("$$$").map((x) => x.trim());
    const froms = [];
    const groups = [];
    const len = Math.min(rawFroms.length, rawGroups.length);
    for (let i = 0; i < len; i += 1) {
      const src = rawFroms[i] ?? "";
      const group = rawGroups[i] ?? "";
      if (!src || !group) continue;
      const eps = [];
      for (const seg of group.split("#")) {
        const at5 = seg.indexOf("$");
        if (at5 <= 0) continue;
        const name = seg.slice(0, at5).trim();
        const epId = seg.slice(at5 + 1).trim();
        if (!name || !epId) continue;
        eps.push(`${name}$${makeToken2({ v: vodId, s: src, e: epId })}`);
      }
      if (!eps.length) continue;
      froms.push(showNames.get(src) ?? src);
      groups.push(eps.join("#"));
    }
    const pic = text(v.vod_pic);
    const remarks = text(v.vod_remarks);
    return {
      list: [
        {
          vod_id: vodId,
          vod_name: text(v.vod_name) || `duoduo-${vodId}`,
          ...pic ? { vod_pic: absUrl3(res?.finalUrl ?? "", pic) } : {},
          ...remarks ? { vod_remarks: remarks } : {},
          ...v.vod_year ? { vod_year: text(v.vod_year) } : {},
          ...v.vod_area ? { vod_area: text(v.vod_area) } : {},
          ...v.vod_actor ? { vod_actor: text(v.vod_actor) } : {},
          ...v.vod_director ? { vod_director: text(v.vod_director) } : {},
          ...v.vod_content ? { vod_content: stripTags(v.vod_content) } : {},
          vod_play_from: froms.join("$$$"),
          vod_play_url: groups.join("$$$")
        }
      ]
    };
  },
  async play(ctx, tok, _flag) {
    const t = readToken(String(tok ?? "").trim());
    const v = String(t?.v ?? "").trim().replace(/\D+/g, "");
    const s = String(t?.s ?? "").trim();
    const e = String(t?.e ?? "").trim();
    if (!v || !s || !e) return errorPlay("播放令牌无效");
    const pageUrl = absUrl3(base(ctx), `/play/${encodeURIComponent(v)}?source=${encodeURIComponent(s)}&ep=${encodeURIComponent(e)}`);
    return { parse: 1, url: pageUrl, header: { Referer: originOf3(pageUrl) + "/", "User-Agent": "Mozilla/5.0" } };
  }
};

// src/engine/sites/online/fdzys.ts
var DETAIL_LINK_RE = /(?:https?:\/\/[^/"']+)?\/(movie|tv|dongman|zongyi|tiyu|duanju)\/([A-Za-z0-9_%.-]+)(?:["'?#/]|$)/i;
function parseCards2(html, pageUrl) {
  const map = /* @__PURE__ */ new Map();
  const anchorRe = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const m of html.matchAll(anchorRe)) {
    const href = decodeEntities4(m[1] ?? "");
    const mm = DETAIL_LINK_RE.exec(href);
    if (!mm) continue;
    const cat = (mm[1] ?? "").toLowerCase();
    const slug = mm[2] ?? "";
    if (!slug) continue;
    const id = `${cat}/${slug}`;
    const inner3 = m[2] ?? "";
    const alt = /<img\b[^>]*\balt=["']([^"']+)["']/i.exec(inner3)?.[1] ?? "";
    const imgTitle = /<div[^>]*class=["'][^"']*(?:title|name)[^"']*["'][^>]*>([\s\S]{1,80}?)<\/div>/i.exec(inner3)?.[1] ?? "";
    const titleAttr = /\btitle=["']([^"']*)["']/i.exec(m[0])?.[1] ?? "";
    let title = stripTags(alt || imgTitle || titleAttr) || "";
    if (!title) {
      const txt = stripTags(inner3);
      if (txt.length > 0 && txt.length <= 60) title = txt;
    }
    if (!title) continue;
    const picRaw = firstImgSrc(inner3);
    const rm = /<span[^>]*class=["'][^"']*(?:pic-text|remarks|note)[^"']*["'][^>]*>([\s\S]{1,30}?)<\/span>/i.exec(inner3)?.[1] ?? "";
    const remarks = stripTags(rm);
    const old = map.get(id);
    if (!old) {
      map.set(id, {
        vod_id: id,
        vod_name: title.slice(0, 100),
        ...picRaw ? { vod_pic: absUrl3(pageUrl, picRaw) } : {},
        ...remarks ? { vod_remarks: remarks } : {}
      });
    } else {
      if (!old.vod_pic && picRaw) old.vod_pic = absUrl3(pageUrl, picRaw);
      if (!old.vod_remarks && remarks) old.vod_remarks = remarks;
    }
  }
  return [...map.values()];
}
function parseDetail(html, id, pageUrl) {
  const title = detailTitle2(html) || id.split("/").pop() || "";
  const picRaw = metaContent3(html, "og:image") || firstImgSrc(html.slice(0, 6e4));
  const content = metaContent3(html, "description") || metaContent3(html, "og:description");
  const actor = labeledField(html, ["主演", "演员"], ["导演", "年份", "地区", "类型", "语言", "更新", "集数", "简介", "剧情"]);
  const director = labeledField(html, ["导演"], ["主演", "演员", "年份", "地区", "类型", "更新", "集数", "简介", "剧情"]);
  const year = labeledField(html, ["年份", "上映"], ["地区", "类型", "语言", "更新", "集数", "导演", "主演", "简介"]);
  const area = labeledField(html, ["地区", "国家"], ["类型", "语言", "年份", "更新", "集数", "导演", "主演", "简介"]);
  const lineNames = /* @__PURE__ */ new Map();
  for (const re of [
    /<li[^>]*player_name[^>]*data-sid=["'](\d+)["'][^>]*>[\s\S]{0,400}?<a[^>]*>([\s\S]*?)<\/a>/gi,
    /<li[^>]*data-sid=["'](\d+)["'][^>]*>[\s\S]{0,600}?<a[^>]*class=["'][^"']*swiper-slide-text[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi,
    /data-sid=["'](\d+)["'][^>]*>[\s\S]{0,300}?<a[^>]*class=["'][^"']*swiper-slide-text[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi
  ]) {
    for (const m of html.matchAll(re)) {
      const sid = m[1] ?? "";
      const name = stripTags(m[2] ?? "");
      if (sid && name && !lineNames.has(sid)) lineNames.set(sid, name.slice(0, 24));
    }
  }
  const epRe = new RegExp(`^(?:https?:\\/\\/[^\\/"']+)?${escapeRe("/" + id)}/([^"'?#]+)(?:\\?sid=(\\d+))?`, "i");
  const groups = /* @__PURE__ */ new Map();
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = decodeEntities4(m[1] ?? "");
    const mm = epRe.exec(href);
    if (!mm) continue;
    const nid = mm[1] ?? "";
    const sid = mm[2] ?? "1";
    if (!nid || /^(?:play|list|detail)$/i.test(nid)) continue;
    const label = stripTags(m[2] ?? "") || nid;
    let g = groups.get(sid);
    if (!g) {
      g = /* @__PURE__ */ new Map();
      groups.set(sid, g);
    }
    if (!g.has(nid)) g.set(nid, label.slice(0, 30));
  }
  const sids = [...groups.keys()].sort((a, b) => Number(a) - Number(b));
  const froms = [];
  const urls = [];
  for (const sid of sids) {
    const g = groups.get(sid);
    if (!g || g.size === 0) continue;
    froms.push(lineNames.get(sid) ?? `线路${sid}`);
    const eps = [...g.entries()];
    if (eps.every(([k]) => /^\d+$/.test(k))) eps.sort((a, b) => Number(a[0]) - Number(b[0]));
    urls.push(eps.map(([nid, name]) => `${name}$${makeToken2({ d: id, s: sid, n: nid })}`).join("#"));
  }
  return {
    vod_id: id,
    vod_name: title,
    ...picRaw ? { vod_pic: absUrl3(pageUrl, picRaw) } : {},
    ...year ? { vod_year: year } : {},
    ...area ? { vod_area: area } : {},
    ...actor ? { vod_actor: actor } : {},
    ...director ? { vod_director: director } : {},
    ...content ? { vod_content: stripTags(content) } : {},
    vod_play_from: froms.join("$$$"),
    vod_play_url: urls.join("$$$")
  };
}
var fdzysModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const res = await tryFetchText(ctx, `/vodsearch/${encodeURIComponent(kw)}-------------.html?page=${pageNo}`, {
      timeoutMs: 25e3
    });
    if (!res) return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "饭搭子搜索页获取失败" };
    const list = parseCards2(res.html, res.finalUrl);
    return { page: pageNo, pagecount: detectPageCount(res.html, pageNo), list };
  },
  async detail(ctx, id) {
    const rawId2 = String(id ?? "").trim().replace(/^\/+|\/+$/g, "");
    if (!rawId2) return { list: [] };
    const res = await tryFetchText(ctx, `/${rawId2}`, { timeoutMs: 3e4 });
    if (!res) return { list: [] };
    return { list: [parseDetail(res.html, rawId2, res.finalUrl)] };
  },
  async play(ctx, tok, _flag) {
    const t = readToken(String(tok ?? "").trim());
    const d = String(t?.d ?? "").trim().replace(/^\/+|\/+$/g, "");
    const s = String(t?.s ?? "1").trim();
    const n = String(t?.n ?? "").trim();
    if (!d || !n) return errorPlay("播放令牌无效");
    const path3 = `/${d}/${encodeURIComponent(n)}${Number(s) > 1 ? `?sid=${encodeURIComponent(s)}` : ""}`;
    const pageUrl = absUrl3(base(ctx), path3);
    const res = await tryFetchText(ctx, path3, { referer: originOf3(pageUrl) + "/", timeoutMs: 3e4 });
    if (!res) return { parse: 1, url: pageUrl, header: { Referer: originOf3(pageUrl) + "/" } };
    const pd = extractPlayerData(res.html);
    if (pd && typeof pd.url === "string") {
      const decoded = decodePlayerUrl(pd.url, pd.encrypt);
      if (decoded && /^https?:\/\//i.test(decoded)) {
        if (mediaFormat(decoded)) return resultForUrl(decoded, res.finalUrl || pageUrl, originOf3(res.finalUrl || pageUrl) + "/");
        return { parse: 1, url: decoded, header: { Referer: originOf3(res.finalUrl || pageUrl) + "/" } };
      }
    }
    return { parse: 1, url: res.finalUrl || pageUrl, header: { Referer: originOf3(res.finalUrl || pageUrl) + "/" } };
  }
};

// src/engine/sites/online/jianyunys.ts
init_log();
var ORIGIN2 = "https://jisuzhuiju.com";
function normalizeEpisodeName2(raw, index, seq) {
  const name = stripTags(raw).replace(/\s+/g, " ").trim();
  const fallback = `第${Math.max(1, Number(index) || seq + 1)}集`;
  if (!name) return fallback;
  if (/^(?:立即播放|点击播放|开始播放|在线播放|播放|立刻播放|立即观看|点击观看|观看)$/.test(name)) return fallback;
  if (/^\d+$/.test(name)) return fallback;
  const ep = /^第\s*0*(\d+)\s*集$/.exec(name);
  if (ep?.[1]) return `第${Number(ep[1])}集`;
  return name.slice(0, 30);
}
function parseDetail2(html, id, pageUrl) {
  const title = detailTitle2(html) || "";
  const picRaw = metaContent3(html, "og:image") || firstImgSrc(html.slice(0, 6e4));
  const content = metaContent3(html, "description") || metaContent3(html, "og:description");
  const year = labeledField(html, ["年份", "上映"], ["地区", "类型", "语言", "更新", "集数", "导演", "主演", "简介"]);
  const area = labeledField(html, ["地区", "国家"], ["类型", "语言", "年份", "更新", "集数", "导演", "主演", "简介"]);
  const actor = labeledField(html, ["主演", "演员"], ["导演", "年份", "地区", "类型", "语言", "更新", "集数", "简介"]);
  const director = labeledField(html, ["导演"], ["主演", "演员", "年份", "地区", "类型", "语言", "更新", "集数", "简介"]);
  const tabNames = /* @__PURE__ */ new Map();
  for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
    const attrs = m[1] ?? "";
    if (!/\bsource-tab\b/i.test(attrs)) continue;
    const idx = /data-target=["'](?:p)?source-(\d+)["']/i.exec(attrs)?.[1] ?? "";
    const name = stripTags(m[2] ?? "").replace(/\s+/g, " ").trim();
    if (idx && name) tabNames.set(idx, name.slice(0, 30));
  }
  const keyNames = /* @__PURE__ */ new Map();
  const epRe = new RegExp(`/vodplay/${escapeRe(id)}-([A-Za-z0-9_]+)-(\\d+)\\.html`, "i");
  const panelOpens = [...html.matchAll(/<div\b([^>]*)>/gi)].filter((m) => /\bsource-panel\b/i.test(m[1] ?? ""));
  for (let i = 0; i < panelOpens.length; i += 1) {
    const open = panelOpens[i];
    if (!open) continue;
    const attrs = open[1] ?? "";
    const idx = /id=["'](?:p)?source-(\d+)["']/i.exec(attrs)?.[1] ?? String(i);
    const name = tabNames.get(idx) ?? `线路${Number(idx) + 1}`;
    const directKey = /data-key=["']([^"']+)["']/i.exec(attrs)?.[1] ?? "";
    if (directKey) keyNames.set(directKey, name);
    const start = (open.index ?? 0) + open[0].length;
    const end = panelOpens[i + 1]?.index ?? html.length;
    const body = html.slice(start, end);
    const key = epRe.exec(body)?.[1] ?? "";
    if (key) keyNames.set(key, name);
  }
  const groups = /* @__PURE__ */ new Map();
  const keyOrder = [];
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = decodeEntities4(m[1] ?? "");
    const mm = epRe.exec(href);
    if (!mm) continue;
    const key = mm[1] ?? "";
    const idx = mm[2] ?? "";
    if (!key || !idx) continue;
    let g = groups.get(key);
    if (!g) {
      g = /* @__PURE__ */ new Map();
      groups.set(key, g);
      keyOrder.push(key);
    }
    const label = normalizeEpisodeName2(m[2] ?? "", idx, g.size);
    if (!g.has(idx)) g.set(idx, label);
  }
  const froms = [];
  const urls = [];
  for (let keyIdx = 0; keyIdx < keyOrder.length; keyIdx += 1) {
    const key = keyOrder[keyIdx] ?? "";
    const g = groups.get(key);
    if (!g || g.size === 0) continue;
    const tabFallback = tabNames.get(String(keyIdx)) ?? "";
    froms.push(keyNames.get(key) || tabFallback || key);
    const eps = [...g.entries()].sort((a, b) => Number(a[0]) - Number(b[0]));
    urls.push(eps.map(([idx, name]) => `${name}$${makeToken2({ i: id, l: key, x: idx })}`).join("#"));
  }
  return {
    vod_id: id,
    vod_name: title,
    ...picRaw ? { vod_pic: absUrl3(pageUrl, picRaw) } : {},
    ...year ? { vod_year: year } : {},
    ...area ? { vod_area: area } : {},
    ...actor ? { vod_actor: actor } : {},
    ...director ? { vod_director: director } : {},
    ...content ? { vod_content: stripTags(content) } : {},
    vod_play_from: froms.join("$$$"),
    vod_play_url: urls.join("$$$")
  };
}
var jianyunysModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const res = await tryFetchText(ctx, `${ORIGIN2}/search?keyword=${encodeURIComponent(kw)}&page=${pageNo}`);
    if (!res) return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "简云搜索页获取失败" };
    const marker = res.html.search(/class=["'][^"']*search-result-card[^"']*["']/i);
    let scope = res.html;
    if (marker >= 0) {
      const tail = res.html.slice(marker);
      const endMatch = /<\/main>|<footer\b/i.exec(tail);
      scope = endMatch ? tail.slice(0, endMatch.index) : tail.slice(0, 12e4);
    }
    const list = parseLinkCards(scope, res.finalUrl, (href) => /\/detail\/(\d+)\.html/i.exec(href)?.[1] ?? null);
    return { page: pageNo, pagecount: detectPageCount(res.html, pageNo), list };
  },
  async detail(ctx, id) {
    const rawId2 = String(id ?? "").trim().replace(/\D+/g, "");
    if (!rawId2) return { list: [] };
    const res = await tryFetchText(ctx, `${ORIGIN2}/detail/${rawId2}.html`);
    if (!res) return { list: [] };
    return { list: [parseDetail2(res.html, rawId2, res.finalUrl || ORIGIN2)] };
  },
  async play(ctx, tok, _flag) {
    const t = readToken(String(tok ?? "").trim());
    const id = String(t?.i ?? "").trim();
    const line = String(t?.l ?? "").trim();
    const index = String(t?.x ?? "").trim();
    if (!id || !line || !index) return errorPlay("播放令牌无效");
    const pagePath = `${ORIGIN2}/vodplay/${id}-${encodeURIComponent(line)}-${encodeURIComponent(index)}.html`;
    const pageUrl = pagePath;
    const apiPath = `${ORIGIN2}/api/play-url?vodId=${encodeURIComponent(id)}&playFrom=${encodeURIComponent(line)}&index=${encodeURIComponent(index)}`;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      await waitApiSlot();
      let res;
      try {
        res = await requestPlayApi(ctx, apiPath, pageUrl);
      } catch (e) {
        logger.warn(`jianyunys /api/play-url 请求异常（line=${line}，index=${index}）：${e instanceof Error ? e.message : String(e)}`);
        break;
      }
      const rec = res.status >= 200 && res.status < 400 ? asRecord(parseJson9(res.body ?? "")) : null;
      if (res.status === 429 || Number(rec?.code) === 429) {
        if (attempt < MAX_ATTEMPTS) {
          const backoff = BACKOFF_MS[Math.min(attempt - 1, BACKOFF_MS.length - 1)] ?? 3500;
          const delay = Math.max(backoff, retryAfterMs(res.headers));
          logger.warn(`jianyunys /api/play-url HTTP 429（第 ${attempt}/${MAX_ATTEMPTS} 次，line=${line}，index=${index}），${delay}ms 后重试`);
          await sleep5(delay);
          continue;
        }
        logger.warn(`jianyunys /api/play-url HTTP 429（第 ${attempt}/${MAX_ATTEMPTS} 次，line=${line}，index=${index}），退避重试耗尽，显式返回限流错误`);
        return errorPlay(`简云影视播放接口限流（HTTP 429），已退避重试 ${MAX_ATTEMPTS - 1} 次，请稍后重试`);
      }
      const url = text(rec?.url);
      if (rec && Number(rec.code) === 200 && /^https?:\/\//i.test(url)) {
        return resultForUrl(url, pageUrl, originOf3(pageUrl) + "/");
      }
      if (res.status < 200 || res.status >= 400) {
        logger.warn(`jianyunys /api/play-url 返回 HTTP ${res.status}（line=${line}，index=${index}）`);
      }
      break;
    }
    return { parse: 1, url: pageUrl, header: { Referer: originOf3(pageUrl) + "/" } };
  }
};
var MAX_ATTEMPTS = 4;
var BACKOFF_MS = [800, 1800, 3500];
var MIN_API_GAP_MS = 350;
function sleep5(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
var lastApiAt = 0;
var apiGate = Promise.resolve();
async function waitApiSlot() {
  const previous = apiGate;
  let release;
  apiGate = new Promise((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    const wait = lastApiAt + MIN_API_GAP_MS - Date.now();
    if (wait > 0) await sleep5(wait);
    lastApiAt = Date.now();
  } finally {
    release();
  }
}
function retryAfterMs(headers) {
  const raw = String(headers?.["retry-after"] ?? "").trim();
  if (!raw) return 0;
  const seconds = Number(raw);
  if (Number.isFinite(seconds)) return Math.min(8e3, Math.max(0, Math.round(seconds * 1e3)));
  const at5 = Date.parse(raw);
  if (Number.isFinite(at5)) return Math.min(8e3, Math.max(0, at5 - Date.now()));
  return 0;
}
function requestPlayApi(ctx, apiPath, referer) {
  return getHost().http({
    url: apiPath,
    method: "GET",
    headers: {
      "User-Agent": UA5,
      "Accept-Language": "zh-CN,zh;q=0.9",
      Accept: "application/json, text/plain, */*",
      Referer: referer,
      "X-Requested-With": "XMLHttpRequest"
    },
    timeoutMs: ctx.site.limits?.timeoutMs ?? 15e3,
    followRedirect: true,
    responseType: "text",
    charset: "utf-8",
    ...ctx.cancelToken ? { cancelToken: ctx.cancelToken } : {}
  });
}

// src/engine/sites/online/juchang.ts
init_log();
function positiveInt2(value2) {
  const s = text(value2);
  if (!/^\d+$/.test(s)) return 0;
  const n = Number(s);
  return Number.isSafeInteger(n) && n > 0 ? n : 0;
}
function catalogOf(html, attr3) {
  const re = new RegExp(`<script[^>]*\\b${attr3}\\b[^>]*>([\\s\\S]*?)<\\/script>`, "i");
  const m = re.exec(html);
  if (!m?.[1]) return null;
  const j = parseJson9(m[1]);
  return asRecord(j) ? j : null;
}
function classTokens(attrs) {
  return (/\bclass\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1] ?? "").split(/\s+/).filter(Boolean);
}
function balancedDiv(html, start) {
  const openEnd = html.indexOf(">", start);
  if (openEnd < 0) return null;
  const re = /<div\b[^>]*>|<\/div\s*>/gi;
  re.lastIndex = openEnd + 1;
  let depth = 1;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    if (/^<\/div/i.test(m[0])) {
      depth -= 1;
      if (depth === 0) return { inner: html.slice(openEnd + 1, m.index), end: re.lastIndex };
    } else {
      depth += 1;
    }
  }
  return null;
}
function searchListHtml(html) {
  const openRe = /<div\b([^>]*)>/gi;
  for (let m = openRe.exec(html); m; m = openRe.exec(html)) {
    const classes = classTokens(m[1] ?? "");
    if (!classes.includes("vod-list") || !classes.includes("search-list")) continue;
    const box = balancedDiv(html, m.index);
    if (box) return box.inner;
  }
  return "";
}
function divByClass(block, className) {
  const re = new RegExp(`<div\\b[^>]*class=["'][^"']*\\b${className}\\b[^"']*["'][^>]*>([\\s\\S]*?)<\\/div>`, "i");
  return stripTags(re.exec(block)?.[1] ?? "");
}
function parseSearchCard(block, pageUrl) {
  const href = /href=["'](\/v\/(\d+)-v\.html)["']/i.exec(block);
  const id = href?.[2] ?? "";
  if (!id) return null;
  const titleBlock = /<h3\b[^>]*class=["'][^"']*\bsearch-item-title\b[^"']*["'][^>]*>([\s\S]*?)<\/h3>/i.exec(block)?.[1] ?? "";
  const titleAnchor = /<a\b([^>]*)>([\s\S]*?)<\/a>/i.exec(titleBlock);
  const titleAttr = /\btitle=["']([^"']*)["']/i.exec(titleAnchor?.[1] ?? "")?.[1] ?? "";
  const coverTitle = /\btitle=["']([^"']*)["']/i.exec(block)?.[1] ?? "";
  const imgAlt = /<img\b[^>]*\balt=["']([^"']*)["']/i.exec(block)?.[1] ?? "";
  const title = stripTags(titleAttr) || stripTags(titleAnchor?.[2] ?? "") || stripTags(imgAlt) || stripTags(coverTitle);
  if (!title) return null;
  const small = /<small\b[^>]*>([\s\S]*?)<\/small>/i.exec(titleBlock)?.[1] ?? "";
  const yearText = stripTags(small);
  const year = /^(?:19|20)\d{2}$/.test(yearText) ? yearText : "";
  const actor = divByClass(block, "search-item-actor").replace(/^主演\s*[:：]\s*/, "").trim();
  const desc = divByClass(block, "search-item-desc").replace(/^简介\s*[:：]\s*/, "").trim();
  const actorShort = actor.split(/\s+/).filter(Boolean).slice(0, 3).join(" / ");
  const remarks = [year, actorShort ? `主演：${actorShort}` : ""].filter(Boolean).join(" · ");
  const original = /\bdata-original=["']([^"']+)["']/i.exec(block)?.[1] ?? /\bdata-src=["']([^"']+)["']/i.exec(block)?.[1] ?? "";
  const picRaw = original || firstImgSrc(block);
  const item = { vod_id: id, vod_name: title };
  if (picRaw) item.vod_pic = absUrl3(pageUrl, picRaw);
  if (remarks) item.vod_remarks = remarks;
  if (year) item.vod_year = year;
  if (actor) item.vod_actor = actor;
  if (desc) item.vod_content = desc;
  return item;
}
function parseSearchCards3(html, pageUrl) {
  const listHtml = searchListHtml(html);
  if (!listHtml) return [];
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const openRe = /<div\b([^>]*)>/gi;
  for (let m = openRe.exec(listHtml); m; m = openRe.exec(listHtml)) {
    if (!classTokens(m[1] ?? "").includes("search-item")) continue;
    const box = balancedDiv(listHtml, m.index);
    if (!box) continue;
    openRe.lastIndex = box.end;
    const item = parseSearchCard(box.inner, pageUrl);
    if (!item || seen.has(item.vod_id)) continue;
    seen.add(item.vod_id);
    out.push(item);
  }
  return out;
}
function lineActive(line) {
  if (line.live_demoted === true || /^(?:true|1)$/i.test(text(line.live_demoted))) return false;
  const status = line.line_status;
  if (status !== void 0 && status !== null && status !== "") {
    const active = status === true || status === 1 || status === "1" || /^(?:active|online|ok)$/i.test(text(status));
    if (!active) return false;
  }
  return positiveInt2(line.line_id) > 0;
}
function extractShareM3u8(html, pageUrl) {
  const textHtml = decodeEntities4(
    html.replace(/\\u002f/gi, "/").replace(/\\x2f/gi, "/").replace(/\\\//g, "/")
  );
  const patterns = [
    /\b(?:const|let|var)\s+(?:vid|url|main)\s*=\s*["']([^"']+?\.m3u8(?:\?[^"']*)?)["']/i,
    /["']((?:https?:)?\/\/[^"'\s<>]+?\.m3u8(?:\?[^"'\s<>]*)?)["']/i,
    /["']((?:\/|\.\/)[^"'\s<>]+?\.m3u8(?:\?[^"'\s<>]*)?)["']/i,
    /(https?:\/\/[^"'\s<>]+?\.m3u8(?:\?[^"'\s<>]*)?)/i
  ];
  for (const re of patterns) {
    const raw = re.exec(textHtml)?.[1]?.trim() ?? "";
    if (!raw) continue;
    if (/^https?:\/\//i.test(raw)) return raw;
    if (raw.startsWith("//")) return `https:${raw}`;
    const absolute = absUrl3(pageUrl, raw);
    if (/^https?:\/\//i.test(absolute)) return absolute;
  }
  return "";
}
function normalizedEpisodes(line) {
  const eps = Array.isArray(line.episodes) ? line.episodes.map(asRecord).filter((x) => Boolean(x)) : [];
  const byNo = /* @__PURE__ */ new Map();
  for (const ep of eps) {
    const episodeNo = positiveInt2(ep.episode_no);
    const urlId = positiveInt2(ep.url_id);
    if (!episodeNo || !urlId || byNo.has(episodeNo)) continue;
    byNo.set(episodeNo, { episode_no: episodeNo, url_id: urlId, name: text(ep.episode_name) || `第${episodeNo}集` });
  }
  return [...byNo.values()].sort((a, b) => a.episode_no - b.episode_no);
}
function buildDetail3(html, id, pageUrl) {
  const cat = catalogOf(html, "data-detail-play-catalog");
  const title = metaContent3(html, "og:title") || stripTags(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "");
  let cleanTitle4 = title.replace(/^(?:观看|正在播放)\s*《([^》]+)》[\s\S]*$/, "$1");
  cleanTitle4 = cleanTitle4.replace(/^《([^》]+)》[\s\S]*$/, "$1").replace(/\s*[-_|–—]\s*.*$/, "").trim();
  const picRaw = metaContent3(html, "og:image") || firstImgSrc(html.slice(0, 6e4));
  const content = metaContent3(html, "description") || metaContent3(html, "og:description");
  const remarks = extractRemarks(html);
  const vodId = String(positiveInt2(cat?.vod_id) || positiveInt2(id) || id);
  const lines = Array.isArray(cat?.lines) ? cat.lines : [];
  const froms = [];
  const urlGroups = [];
  const usedNames = /* @__PURE__ */ new Map();
  const candidates = [];
  lines.forEach((rawLine, order) => {
    const line = asRecord(rawLine);
    if (!line || !lineActive(line)) return;
    const lineId = positiveInt2(line.line_id);
    const eps = normalizedEpisodes(line);
    if (!lineId || eps.length === 0) return;
    const score = Number(line.health_score);
    candidates.push({ line, lineId, eps, health: Number.isFinite(score) ? score : -1, order });
  });
  candidates.sort((a, b) => b.health - a.health || a.order - b.order);
  for (const { line, lineId, eps } of candidates) {
    const baseName = text(line.source_label) || text(line.play_from) || text(line.line_name) || `线路${lineId}`;
    const seen = (usedNames.get(baseName) ?? 0) + 1;
    usedNames.set(baseName, seen);
    let lineName = baseName;
    if (seen > 1) {
      const technical = text(line.play_from);
      lineName = technical && technical !== baseName ? `${baseName} · ${technical}${seen > 2 ? ` #${seen}` : ""}` : `${baseName} #${seen}`;
    }
    lineName = lineName.slice(0, 100);
    const sourceVod = positiveInt2(line.source_vod_id) || positiveInt2(cat?.vod_id) || positiveInt2(id);
    const group = eps.map((ep) => {
      const token = makeToken2({
        v: vodId,
        l: String(lineId),
        u: String(ep.url_id),
        n: String(ep.episode_no),
        sv: String(sourceVod)
      });
      return `${ep.name}$${token}`;
    }).join("#");
    froms.push(lineName);
    urlGroups.push(group);
  }
  return {
    vod_id: vodId,
    vod_name: cleanTitle4 || `剧场tv-${id}`,
    ...picRaw ? { vod_pic: absUrl3(pageUrl, picRaw) } : {},
    ...remarks ? { vod_remarks: remarks } : {},
    ...content ? { vod_content: stripTags(content) } : {},
    vod_play_from: froms.join("$$$"),
    vod_play_url: urlGroups.join("$$$")
  };
}
async function postJson2(ctx, origin, path3, payload, referer) {
  const timeoutMs = Math.max(ctx.site.limits?.timeoutMs ?? 1e4, 15e3);
  try {
    const res = await getHost().http({
      url: `${origin}${path3}`,
      method: "POST",
      headers: {
        "User-Agent": UA5,
        "Accept-Language": "zh-CN,zh;q=0.9",
        Accept: "application/json, text/plain, */*",
        "Content-Type": "application/json",
        Origin: origin,
        Referer: referer
      },
      body: JSON.stringify(payload),
      timeoutMs,
      followRedirect: true,
      responseType: "text",
      charset: "utf-8",
      cancelToken: ctx.cancelToken
    });
    if (res.status < 200 || res.status >= 400 || !res.body.trim()) return null;
    return asRecord(parseJson9(res.body));
  } catch {
    return null;
  }
}
var juchangModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const res = await tryFetchText(ctx, `/search?wd=${encodeURIComponent(kw)}&page=${pageNo}`);
    if (!res) return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "剧场tv搜索页获取失败" };
    const list = parseSearchCards3(res.html, res.finalUrl);
    return { page: pageNo, pagecount: detectPageCount(res.html, pageNo), list };
  },
  async detail(ctx, id) {
    const rawId2 = String(id ?? "").trim().replace(/\D+/g, "");
    if (!rawId2) return { list: [] };
    const res = await tryFetchText(ctx, `/v/${rawId2}-v.html`);
    if (!res) return { list: [] };
    return { list: [buildDetail3(res.html, rawId2, res.finalUrl)] };
  },
  async play(ctx, tok, _flag) {
    const t = readToken(String(tok ?? "").trim());
    const vod = positiveInt2(t?.v);
    const lineId = positiveInt2(t?.l);
    const urlId = positiveInt2(t?.u);
    const episodeNo = positiveInt2(t?.n);
    if (!vod || !lineId || !urlId || !episodeNo) return errorPlay("播放令牌无效");
    const detailPath = `/v/${vod}-v.html`;
    const res = await tryFetchText(ctx, detailPath);
    if (!res) return errorPlay("剧场tv播放目录获取失败");
    const cat = catalogOf(res.html, "data-detail-play-catalog");
    const origin = originOf3(res.finalUrl) || originOf3(base(ctx));
    if (!cat || !origin) return errorPlay("剧场tv播放目录解析失败");
    const lines = Array.isArray(cat.lines) ? cat.lines : [];
    const line = lines.map(asRecord).find((x) => Boolean(x) && positiveInt2(x.line_id) === lineId);
    if (!line) return errorPlay("剧场tv线路已失效，请重新获取详情");
    const eps = normalizedEpisodes(line);
    const ep = eps.find((x) => x.url_id === urlId && x.episode_no === episodeNo) ?? eps.find((x) => x.url_id === urlId);
    if (!ep) return errorPlay("剧场tv剧集已失效，请重新获取详情");
    const sourceVod = positiveInt2(line.source_vod_id) || positiveInt2(cat.vod_id) || vod;
    const playRef = res.finalUrl || `${origin}/v/${vod}-v.html`;
    const ticket = await postJson2(
      ctx,
      origin,
      `/api/v2/vods/${vod}/play/ticket`,
      { vod_id: vod, line_id: lineId, url_id: urlId, source_vod_id: sourceVod },
      playRef
    );
    const ticketToken = text(asRecord(ticket?.data)?.token);
    if (!ticketToken) return errorPlay("剧场tv获取播放票据失败");
    const resolved = await postJson2(ctx, origin, "/api/v2/play/resolve", { token: ticketToken }, playRef);
    const data = asRecord(resolved?.data);
    const rawPlayUrl = text(data?.play_url);
    const playUrl = /^https?:\/\//i.test(rawPlayUrl) ? rawPlayUrl : rawPlayUrl.startsWith("//") ? `https:${rawPlayUrl}` : rawPlayUrl.startsWith("/") ? absUrl3(`${origin}/`, rawPlayUrl) : "";
    if (!playUrl) return errorPlay("剧场tv解析播放地址失败");
    if (mediaFormat(playUrl)) return resultForUrl(playUrl, playRef, `${origin}/`);
    const apiType = text(data?.url_type).toLowerCase();
    if (/^(?:m3u8|hls)$/i.test(apiType)) {
      return { parse: 0, url: playUrl, format: "m3u8", header: { "User-Agent": UA5, Referer: `${origin}/` } };
    }
    const isShare = apiType === "share" || text(line.resolve_mode).toLowerCase() === "share" && !mediaFormat(playUrl);
    if (isShare && /^https?:\/\//i.test(playUrl)) {
      const shareOrigin = originOf3(playUrl);
      const shareCtx = shareOrigin ? { ...ctx, site: { ...ctx.site, hosts: [shareOrigin] } } : ctx;
      const share = await tryFetchText(shareCtx, playUrl, { referer: playRef });
      if (share) {
        const streamUrl = extractShareM3u8(share.html, share.finalUrl || playUrl);
        if (streamUrl) return resultForUrl(streamUrl, share.finalUrl || playUrl, `${originOf3(share.finalUrl) || origin}/`);
        return { parse: 1, url: share.finalUrl || playUrl, header: { "User-Agent": UA5, Referer: `${origin}/` } };
      }
    }
    return { parse: 1, url: playUrl, header: { "User-Agent": UA5, Referer: `${origin}/` } };
  }
};

// src/engine/sites/online/juzong.ts
var inner = createMacCmsHtmlSite({
  key: "juzong",
  name: "剧踪影院",
  searchPath: "/vodsearch/-------------.html?wd={kw}&page={pg}",
  searchLinkRe: /\/voddetail\/(\d+)\//i,
  // 只取主栏查询结果，排除右侧“电影热播榜/电视剧热播榜”等同模板推荐区块。
  searchAreaRe: /<ul\b[^>]*class=["'][^"']*\bstui-vodlist__media\b(?![^>]*\bactive\b)[^>]*>[\s\S]*?<\/ul>/i,
  detailPath: "/voddetail/{id}/",
  playPath: "/vodplay/{id}-{sid}-{nid}/"
});
async function warmSession2(ctx) {
  const origin = originOf3(base(ctx));
  if (!origin) return;
  try {
    const { fetchPage: fetchPage2 } = await Promise.resolve().then(() => (init_fetch(), fetch_exports));
    await fetchPage2(ctx.site, `${origin}/`, {}, {
      cancelToken: ctx.cancelToken,
      race: false,
      maxHosts: 1,
      timeoutMs: ctx.site.limits?.timeoutMs ?? 12e3,
      headers: { Accept: "text/html,application/xhtml+xml,*/*;q=0.8", "Accept-Language": "zh-CN,zh;q=0.9" }
    });
  } catch {
  }
}
var juzongModule = {
  async search(ctx, wd, pg) {
    await warmSession2(ctx);
    let last = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const res = await inner.search(ctx, wd, pg);
      if (res.list.length > 0) return res;
      last = res;
      if (attempt < 4) await new Promise((resolve) => setTimeout(resolve, 700 + attempt * 900));
    }
    return last ?? { page: 1, pagecount: 1, list: [] };
  },
  async detail(ctx, id) {
    await warmSession2(ctx);
    return inner.detail(ctx, id);
  },
  async play(ctx, tok, flag) {
    await warmSession2(ctx);
    return inner.play(ctx, tok, flag);
  }
};

// src/engine/sites/online/kanmovie.ts
var SOURCE_NAME_FALLBACK = {
  "api.ukuapi88.com": "U酷影视",
  "caiji.moduapi.cc": "魔都动漫",
  "www.moduzy.net": "魔都资源",
  "www.maoyanzy.com": "猫眼资源",
  "www.huyaapi.com": "虎牙资源",
  "bfzy.tv": "暴风资源",
  "jszyapi.com": "极速资源"
};
function normalizeTitle(input) {
  return String(input ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
}
function sourceKeyOf(v) {
  const apiId = text(v.apiId);
  const at5 = apiId.indexOf("~");
  return text(v.sourceKey) || (at5 > 0 ? apiId.slice(0, at5) : "");
}
function sourceNameOf(v) {
  const key = sourceKeyOf(v);
  return text(v.sourceName) || SOURCE_NAME_FALLBACK[key] || key || text(v.apiId) || "未知来源";
}
function parseItemGroups(playFrom, playUrl) {
  const fromParts = String(playFrom ?? "").split("$$$").map((x) => x.trim());
  const urlParts = String(playUrl ?? "").split("$$$").map((x) => x.trim());
  const out = [];
  urlParts.forEach((rawGroup, order) => {
    if (!rawGroup) return;
    const eps = [];
    let firstUrl = "";
    let epIndex = 0;
    for (const seg of rawGroup.split("#")) {
      const at5 = seg.indexOf("$");
      if (at5 <= 0) continue;
      const rawName = seg.slice(0, at5).trim();
      const u = seg.slice(at5 + 1).trim();
      if (!/^https?:\/\//i.test(u)) continue;
      epIndex += 1;
      const name = rawName || `第${epIndex}集`;
      if (!firstUrl) firstUrl = u;
      eps.push(`${name}$${makeToken2({ u })}`);
    }
    if (!eps.length) return;
    const rawFrom = fromParts[order] || fromParts[0] || (order === 0 ? "在线" : `线路${order + 1}`);
    out.push({ from: rawFrom.slice(0, 50), eps, firstUrl, order });
  });
  return out;
}
function itemSourceRank(v) {
  const key = sourceKeyOf(v);
  const name = sourceNameOf(v);
  if (key === "api.ukuapi88.com" || name === "U酷影视") return 0;
  if (key === "caiji.moduapi.cc" || name === "魔都动漫") return 1;
  if (key === "www.moduzy.net" || name === "魔都资源") return 2;
  return 10;
}
async function fetchDetailLines(ctx, name) {
  const basePath = `/api/detail-lines?name=${encodeURIComponent(name)}&adult=0`;
  let items2 = [];
  for (let attempt = 0; attempt <= 4; attempt += 1) {
    const path3 = attempt === 0 ? basePath : `${basePath}&wait=6`;
    const res = await tryFetchText(ctx, path3, {
      accept: "application/json, text/plain, */*",
      timeoutMs: 15e3
    });
    const j = res ? parseJson9(res.html) : null;
    if (!j || !Array.isArray(j.items)) continue;
    items2 = j.items;
    if (j.complete === true) break;
  }
  return items2;
}
function encodeLineGroups(sourceName, sourceKey, groups, usedNames) {
  const from = [];
  const url = [];
  const context = sourceName && sourceKey && sourceName !== sourceKey ? sourceName : sourceName || sourceKey;
  const preferred2 = (raw) => {
    if (sourceKey === "api.ukuapi88.com" || sourceName === "U酷影视") {
      if (raw === "ukyun") return 0;
      if (raw === "ukm3u8") return 1;
    }
    return 2;
  };
  const ordered = [...groups].sort((a, b) => preferred2(a.from) - preferred2(b.from) || a.order - b.order);
  for (const group of ordered) {
    let lineName = `${context}·${group.from}`.slice(0, 120);
    if (usedNames.has(lineName)) {
      let suffix = 2;
      while (usedNames.has(`${lineName} #${suffix}`)) suffix += 1;
      lineName = `${lineName} #${suffix}`;
    }
    usedNames.add(lineName);
    from.push(lineName);
    url.push(group.eps.join("#"));
  }
  return { from, url };
}
var kanmovieModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const res = await tryFetchText(ctx, `/api/suggest?q=${encodeURIComponent(kw)}&limit=8`, {
      accept: "application/json, text/plain, */*",
      timeoutMs: 2e4
    });
    const j = res ? parseJson9(res.html) : null;
    const arr = Array.isArray(j?.list) ? j.list : null;
    if (!arr) return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "西瓜影视搜索失败" };
    const seen = /* @__PURE__ */ new Set();
    const list = [];
    for (const raw of arr) {
      const v = asRecord(raw);
      if (!v) continue;
      const id = text(v.apiId);
      const name = text(v.name);
      if (!id || !name || seen.has(id)) continue;
      seen.add(id);
      const pic = text(v.pic || v.picThumb);
      const rawRemarks = text(v.remarks);
      const sourceKey = sourceKeyOf(v);
      const sourceName = sourceNameOf(v);
      const sourceContext2 = sourceName && sourceKey && sourceName !== sourceKey ? `${sourceName}(${sourceKey})` : sourceName || sourceKey;
      const remarks = [sourceContext2, rawRemarks].filter(Boolean).join(" · ");
      const year = text(v.year);
      list.push({
        vod_id: id,
        vod_name: name,
        ...pic ? { vod_pic: absUrl3(res?.finalUrl ?? "", pic) } : {},
        ...remarks ? { vod_remarks: remarks } : {},
        ...year ? { vod_year: year } : {}
      });
    }
    return { page: 1, pagecount: 1, list };
  },
  async detail(ctx, id) {
    const rawId2 = String(id ?? "").trim();
    if (!rawId2) return { list: [] };
    const res = await tryFetchText(ctx, `/api/detail-snapshot?id=${encodeURIComponent(rawId2)}`, {
      accept: "application/json, text/plain, */*",
      timeoutMs: 2e4
    });
    const j = res ? parseJson9(res.html) : null;
    const v = asRecord(j?.video);
    if (!v) return { list: [] };
    const title = text(v.name) || rawId2;
    const snapshotYear = text(v.year);
    const normalizedTitle = normalizeTitle(title);
    const linesPayload = title ? await fetchDetailLines(ctx, title) : [];
    const filtered = [];
    linesPayload.forEach((raw, index) => {
      const it = asRecord(raw);
      if (!it) return;
      const isSelected = text(it.apiId) === rawId2;
      if (!isSelected && normalizeTitle(text(it.name)) !== normalizedTitle) return;
      const itemYear = text(it.year);
      if (!isSelected && snapshotYear && itemYear && itemYear !== snapshotYear) return;
      filtered.push({ video: it, index });
    });
    const hasSelectedLines = filtered.some(
      (row) => text(row.video.apiId) === rawId2 && parseItemGroups(text(row.video.playFrom), text(row.video.playUrl)).length > 0
    );
    if (!hasSelectedLines) {
      filtered.push({
        video: { ...v, sourceKey: sourceKeyOf(v), sourceName: sourceNameOf(v) },
        index: linesPayload.length
      });
    }
    const bySource = /* @__PURE__ */ new Map();
    for (const row of filtered) {
      const groups = parseItemGroups(text(row.video.playFrom), text(row.video.playUrl));
      const totalEps = groups.reduce((sum, g) => sum + g.eps.length, 0);
      const selectedBonus = text(row.video.apiId) === rawId2 ? 1e6 : 0;
      const score = selectedBonus + totalEps * 100 + groups.length * 10;
      const key = sourceKeyOf(row.video) || sourceNameOf(row.video) || text(row.video.apiId);
      const old = bySource.get(key);
      if (!old || score > old.score) {
        bySource.set(key, { video: row.video, index: row.index, score, groups });
      }
    }
    const candidates = [...bySource.values()].sort(
      (a, b) => itemSourceRank(a.video) - itemSourceRank(b.video) || a.index - b.index
    );
    const froms = [];
    const urls = [];
    const usedNames = /* @__PURE__ */ new Set();
    for (const candidate of candidates) {
      const sourceKey = sourceKeyOf(candidate.video);
      const sourceName = sourceNameOf(candidate.video);
      const encoded = encodeLineGroups(sourceName, sourceKey, candidate.groups, usedNames);
      froms.push(...encoded.from);
      urls.push(...encoded.url);
    }
    const pic = text(v.pic || v.picThumb);
    return {
      list: [
        {
          vod_id: rawId2,
          vod_name: title,
          ...pic ? { vod_pic: absUrl3(res?.finalUrl ?? "", pic) } : {},
          ...v.remarks ? { vod_remarks: text(v.remarks) } : {},
          ...v.year ? { vod_year: text(v.year) } : {},
          ...v.area ? { vod_area: text(v.area) } : {},
          ...v.actor ? { vod_actor: text(v.actor) } : {},
          ...v.director ? { vod_director: text(v.director) } : {},
          ...v.content ? { vod_content: stripTags(v.content) } : {},
          vod_play_from: froms.join("$$$"),
          vod_play_url: urls.join("$$$")
        }
      ]
    };
  },
  async play(ctx, tok, _flag) {
    const raw = String(tok ?? "").trim();
    if (!raw) return errorPlay("缺少播放令牌");
    const referer = absUrl3(base(ctx), "/");
    if (/^https?:\/\//i.test(raw)) return resultForUrl(raw, raw, referer);
    const t = readToken(raw);
    const u = String(t?.u ?? "").trim();
    if (!/^https?:\/\//i.test(u)) return errorPlay("播放地址无效");
    return resultForUrl(u, u, referer);
  }
};

// src/engine/sites/online/lxyy.ts
var officialCfgCache = null;
async function loadOfficialCfg(ctx, origin) {
  const now = Date.now();
  if (officialCfgCache && officialCfgCache.at >= now - 10 * 60 * 1e3) return officialCfgCache;
  const r = await tryFetchText(ctx, "/api/proxy.php?action=config", { accept: "application/json, text/plain, */*", referer: `${origin}/` });
  const j = r ? parseJson9(r.html) : null;
  if (!j) return officialCfgCache;
  const routesRaw = Array.isArray(j.official_routes) ? j.official_routes : [];
  const pp = asRecord(j.official_platform_parsers) ?? {};
  const platformParsers = {};
  for (const [k, v] of Object.entries(pp)) platformParsers[k] = text(v);
  officialCfgCache = {
    at: now,
    routes: routesRaw.map((x) => {
      const rr = asRecord(x) ?? {};
      return {
        id: text(rr.id),
        api: text(rr.api),
        name: text(rr.name),
        player_codes: Array.isArray(rr.player_codes) ? rr.player_codes.map((c) => text(c)) : [],
        official_only: rr.official_only === true,
        enabled: rr.enabled !== false
      };
    }),
    platformParsers
  };
  return officialCfgCache;
}
function pickOfficialRoute(cfg2, platform) {
  const code = platform.toLowerCase();
  const mapped = (cfg2.platformParsers[code] || "").trim();
  if (mapped && mapped !== "true") return mapped;
  const byCodes = cfg2.routes.find((r) => r.enabled !== false && r.id && (r.player_codes || []).map((c) => c.toLowerCase()).includes(code));
  return byCodes?.id || "";
}
function decodeAttr2(v) {
  return v.replace(/&#34;/g, '"').replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#38;/g, "&");
}
async function resolveOfficialPlay(ctx, origin, platform, srcId, url, grant) {
  const cfg2 = await loadOfficialCfg(ctx, origin);
  if (!cfg2) return null;
  const jsonRoutes = cfg2.routes.filter((r) => r.enabled !== false && r.id && String(r.api || "").startsWith("/json-player.php"));
  if (jsonRoutes.length === 0) return null;
  const preferred2 = [];
  const mapped = pickOfficialRoute(cfg2, platform);
  if (mapped) preferred2.push(mapped);
  for (const want of ["official_muh2g0rz", "official_mwieue15", "official_mxlngch0", "official_musbpyqz", "official_mxc8lzvc"]) if (!preferred2.includes(want)) preferred2.push(want);
  const ordered = [...jsonRoutes].sort((a, b) => {
    const ia = preferred2.indexOf(a.id || "");
    const ib = preferred2.indexOf(b.id || "");
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  for (const r of ordered.slice(0, 5)) {
    const rid = r.id || "";
    const pageUrl = `${origin}/json-player.php?route=${encodeURIComponent(rid)}&url=${encodeURIComponent(url)}&source=${encodeURIComponent(srcId)}&grant=${encodeURIComponent(grant)}`;
    const page = await tryFetchText(ctx, pageUrl, { accept: "text/html,application/xhtml+xml,*/*;q=0.8", referer: `${origin}/`, timeoutMs: 1e4 });
    const auth = page ? /data-authorization="([^"]*)"/.exec(page.html)?.[1] || "" : "";
    if (!auth) continue;
    const body = JSON.stringify({ route: rid, url, source: srcId, authorization: decodeAttr2(auth) });
    const pr = await tryFetchText(ctx, "/api/json-parse.php", {
      method: "POST",
      accept: "application/json, text/plain, */*",
      referer: `${origin}/`,
      headers: { Origin: origin, "Content-Type": "application/json" },
      body,
      timeoutMs: 3e4
    });
    const j = pr ? parseJson9(pr.html) : null;
    const playUrl = text(j?.url);
    if (j?.success === true && /^https?:\/\//i.test(playUrl) && !playUrl.includes("/api/json-manifest.php")) {
      const fmt = text(j?.format).toLowerCase() === "hls" ? "m3u8" : text(j?.format);
      return { url: playUrl, format: fmt };
    }
  }
  return null;
}
var lxyyModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const origin = originOf3(base(ctx));
    const searchRelay = ctx.site.searchRelay;
    const searchCtx = searchRelay ? { ...ctx, site: { ...ctx.site, relay: searchRelay } } : ctx;
    const res = await tryFetchText(searchCtx, `/api/proxy.php?action=search&wd=${encodeURIComponent(kw)}&page=${pageNo}`, {
      accept: "application/json, text/plain, */*",
      referer: `${origin}/`
    });
    const j = res ? parseJson9(res.html) : null;
    const rows = Array.isArray(j?.results) ? j.results : null;
    if (!j || !rows) return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "洛雪TV 搜索失败" };
    const list = [];
    for (const raw of rows) {
      const r = asRecord(raw);
      if (!r) continue;
      const id = text(r.id);
      const name = text(r.name);
      if (!id || !name) continue;
      const source = text(r.source);
      const pic = text(r.pic);
      const remarks = text(r.remarks);
      const sourceLabel = text(r.source_name) || source;
      const year = text(r.year);
      const area = text(r.area);
      list.push({
        vod_id: source ? `${source}:${id}` : id,
        vod_name: name,
        ...pic ? { vod_pic: absUrl3(res?.finalUrl || origin, pic) } : {},
        // 客户端搜索结果只有 vod_name / vod_remarks 两个展示位：把采集站名放在备注角标（如「4k60帧🔥 · 已完结」），同名结果才分得清是哪个站
        ...sourceLabel || remarks ? { vod_remarks: [sourceLabel, remarks].filter(Boolean).join(" · ") } : {},
        ...year ? { vod_year: year } : {},
        ...area ? { vod_area: area } : {}
      });
    }
    const needPic = list.filter((it) => !it.vod_pic && String(it.vod_id || "").includes(":"));
    if (needPic.length > 0) {
      const queue = [...needPic];
      const fillOne = async () => {
        for (let job = queue.shift(); job; job = queue.shift()) {
          const rawId2 = String(job.vod_id || "");
          const sep = rawId2.indexOf(":");
          const src = rawId2.slice(0, sep);
          const vid = rawId2.slice(sep + 1);
          const dr = await tryFetchText(searchCtx, `/api/proxy.php?action=detail&source=${encodeURIComponent(src)}&id=${encodeURIComponent(vid)}`, {
            accept: "application/json, text/plain, */*",
            referer: `${origin}/`,
            timeoutMs: 8e3
          });
          const dj = dr ? parseJson9(dr.html) : null;
          const dd = asRecord(Array.isArray(dj?.details) ? dj.details[0] : null);
          const pic = text(dd?.pic);
          if (pic && !job.vod_pic) job.vod_pic = absUrl3(dr?.finalUrl || origin, pic);
        }
      };
      await Promise.all(Array.from({ length: 8 }, () => fillOne()));
    }
    return { page: pageNo, pagecount: 1, list };
  },
  async detail(ctx, id) {
    const rawId2 = String(id ?? "").trim();
    if (!rawId2) return { list: [] };
    const sep = rawId2.indexOf(":");
    const source = sep > 0 ? rawId2.slice(0, sep) : "";
    const vid = sep > 0 ? rawId2.slice(sep + 1) : rawId2;
    if (!source || !vid) return { list: [] };
    const origin = originOf3(base(ctx));
    await tryFetchText(ctx, "/api/playback-session.php", {
      method: "POST",
      accept: "application/json, text/plain, */*",
      referer: `${origin}/`,
      headers: { Origin: origin }
    });
    const res = await tryFetchText(
      ctx,
      `/api/proxy.php?action=detail&source=${encodeURIComponent(source)}&id=${encodeURIComponent(vid)}`,
      { accept: "application/json, text/plain, */*", referer: `${origin}/` }
    );
    const j = res ? parseJson9(res.html) : null;
    const details = Array.isArray(j?.details) ? j.details : [];
    const d = asRecord(details[0]);
    if (!j || !d) return { list: [] };
    const playerApi = text(d.player_api);
    const srcName = text(d.source_name) || text(d.source) || source || "洛雪TV";
    const epsRaw = Array.isArray(d.episodes) ? d.episodes : [];
    const from = [];
    const groups = [];
    const usedNames = /* @__PURE__ */ new Set();
    epsRaw.forEach((rawGroup, gi) => {
      const g = asRecord(rawGroup);
      if (!g) return;
      const groupCode = text(g.group).trim();
      const epsRaw2 = Array.isArray(g.episodes) ? g.episodes : [];
      const eps = [];
      for (const rawEp of epsRaw2) {
        const ep = asRecord(rawEp);
        if (!ep) continue;
        const url = text(ep.url);
        if (!/^https?:\/\//i.test(url)) continue;
        const epName = text(ep.name) || `第${eps.length + 1}集`;
        const grant = text(ep.playback_grant);
        eps.push(`${epName}$${makeToken2({
          u: url,
          ...playerApi ? { a: playerApi } : {},
          ...grant ? { g: grant } : {},
          ...groupCode ? { p: groupCode } : {},
          ...source ? { s: source } : {}
        })}`);
      }
      if (eps.length === 0) return;
      const rawGroupName = groupCode || `线路${gi + 1}`;
      const platformLabel = { qq: "腾讯视频", qiyi: "爱奇艺", youku: "优酷", mgtv: "芒果TV", bilibili: "哔哩哔哩" };
      const groupName = platformLabel[rawGroupName.toLowerCase()] || rawGroupName;
      let lineName = srcName && srcName !== groupName ? `${srcName}·${groupName}` : groupName;
      if (usedNames.has(lineName)) lineName = `${lineName}·${gi + 1}`;
      usedNames.add(lineName);
      from.push(lineName.slice(0, 60));
      groups.push(eps.join("#"));
    });
    if (groups.length === 0) return { list: [] };
    const name = text(d.name) || "洛雪TV";
    const pic = text(d.pic);
    const remarks = text(d.remarks);
    const year = text(d.year);
    const area = text(d.area);
    const actor = text(d.actor);
    const director = text(d.director);
    const content = text(d.content);
    return {
      list: [
        {
          vod_id: rawId2,
          vod_name: name,
          ...pic ? { vod_pic: absUrl3(res?.finalUrl || origin, pic) } : {},
          ...remarks ? { vod_remarks: remarks } : {},
          ...year ? { vod_year: year } : {},
          ...area ? { vod_area: area } : {},
          ...actor ? { vod_actor: actor } : {},
          ...director ? { vod_director: director } : {},
          ...content ? { vod_content: content } : {},
          vod_play_from: from.join("$$$"),
          vod_play_url: groups.join("$$$")
        }
      ]
    };
  },
  async play(ctx, tok, _flag) {
    const raw = String(tok ?? "").trim();
    if (!raw) return errorPlay("洛雪TV 播放令牌为空");
    let url = /^https?:\/\//i.test(raw) ? raw : "";
    let api = "";
    let grant = "";
    let platform = "";
    let srcId = "";
    if (!url) {
      const t = readToken(raw);
      url = text(t?.u);
      api = text(t?.a);
      grant = text(t?.g);
      platform = text(t?.p);
      srcId = text(t?.s);
    }
    if (!/^https?:\/\//i.test(url)) return errorPlay("洛雪TV 播放地址无效");
    const origin = originOf3(base(ctx));
    const referer = `${origin}/`;
    if (mediaFormat(url)) return resultForUrl(url, url, referer);
    if (grant && platform && origin) {
      const hit = await resolveOfficialPlay(ctx, origin, platform, srcId || "qilin", url, grant);
      if (hit && /^https?:\/\//i.test(hit.url)) {
        const fmt = hit.format === "m3u8" || /\.m3u8(\?|$)/i.test(hit.url) ? "m3u8" : hit.format || void 0;
        return { parse: 0, url: hit.url, ...fmt ? { format: fmt } : {}, header: { Referer: referer } };
      }
      const cfg2 = await loadOfficialCfg(ctx, origin);
      const routeId = cfg2 ? pickOfficialRoute(cfg2, platform) : "";
      if (routeId) {
        const qs = `route=${encodeURIComponent(routeId)}&url=${encodeURIComponent(url)}&source=${encodeURIComponent(srcId || "qilin")}&grant=${encodeURIComponent(grant)}`;
        return { parse: 1, url: `${origin}/json-player.php?${qs}`, header: { Referer: referer } };
      }
    }
    if (api) {
      const sep = api.endsWith("=") || api.endsWith("/") || api.endsWith("?") ? "" : api.includes("?") ? "&url=" : "?url=";
      const pageUrl = `${api}${sep}${encodeURIComponent(url)}`;
      return { parse: 1, url: pageUrl, header: { Referer: referer } };
    }
    return { parse: 1, url, header: { Referer: referer } };
  }
};

// src/engine/sites/online/m101.ts
var IMG_BASE = "https://image.tmdb.org/t/p/w342";
var DEAD_502_HOSTS = /* @__PURE__ */ new Set(["vod2.maowushi.com"]);
function recordsOf(value2) {
  return Array.isArray(value2) ? value2.map(asRecord).filter((x) => Boolean(x)) : [];
}
function episodesOf(value2) {
  const out = [];
  for (const ep of recordsOf(value2)) {
    const url = text(ep.url);
    if (!/^https?:\/\//i.test(url)) continue;
    out.push({ name: text(ep.name), url });
  }
  return out;
}
function cnNumber(raw) {
  if (/^\d+$/.test(raw)) return Number(raw);
  const digits = {
    零: 0,
    一: 1,
    二: 2,
    两: 2,
    三: 3,
    四: 4,
    五: 5,
    六: 6,
    七: 7,
    八: 8,
    九: 9
  };
  let total = 0;
  let current = 0;
  for (const ch of raw) {
    if (ch in digits) {
      current = digits[ch] ?? 0;
    } else if (ch === "十") {
      total += (current || 1) * 10;
      current = 0;
    }
  }
  return total + current;
}
function seasonHint(...parts) {
  for (const part of parts) {
    if (!part) continue;
    const cn = /第\s*(\d+|[零一二两三四五六七八九十]+)\s*季/.exec(part);
    if (cn?.[1]) {
      const n = cnNumber(cn[1]);
      if (Number.isInteger(n) && n > 0) return n;
    }
    const en = /\b(?:season|s)\s*0*(\d{1,2})\b/i.exec(part);
    if (en?.[1]) {
      const n = Number(en[1]);
      if (Number.isInteger(n) && n > 0) return n;
    }
  }
  return 0;
}
function seasonOfSource(source, eps) {
  const seasons = recordsOf(source.seasons);
  if (seasons.length > 0 && eps.length > 0) {
    const firstUrl = eps[0]?.url ?? "";
    const lastUrl = eps[eps.length - 1]?.url ?? "";
    const matched = seasons.find((season) => {
      const seasonEps = episodesOf(season.episodes);
      return seasonEps.length === eps.length && seasonEps[0]?.url === firstUrl && seasonEps[seasonEps.length - 1]?.url === lastUrl;
    });
    const chosen = matched ?? (seasons.length === 1 ? seasons[0] : void 0);
    const n = Number(chosen?.seasonNumber);
    if (Number.isInteger(n) && n > 0) return n;
  }
  const hinted = seasonHint(text(source.vodName), ...seasons.map((s) => text(s.name)));
  if (hinted > 0) return hinted;
  const fallback = Number(seasons[0]?.seasonNumber);
  return Number.isInteger(fallback) && fallback > 0 ? fallback : 0;
}
function audioOf(source, sourceId) {
  const explicit = text(source.audioLang);
  if (explicit) return explicit;
  if (/_yue$/i.test(sourceId)) return "粤语";
  if (/_guo$/i.test(sourceId)) return "国语";
  return "";
}
function localizedSourceName(source, sourceId, order) {
  const raw = text(source.sourceName) || sourceId || `线路 ${order + 1}`;
  const numbered = /^server\s*(\d+)$/i.exec(raw);
  return numbered?.[1] ? `线路 ${numbered[1]}` : raw;
}
function sourceNumber(sourceId, rawName) {
  const m = /server\s*(\d+)/i.exec(rawName) ?? /server\s*(\d+)/i.exec(sourceId);
  const n = Number(m?.[1] ?? 0);
  return Number.isFinite(n) && n > 0 ? n : 9999;
}
function isKnownDead(sourceId, eps) {
  if (/^server\s*10(?:_|$)/i.test(sourceId)) return true;
  return eps.some((ep) => {
    const host2 = /^https?:\/\/([^/?#:]+)/i.exec(ep.url)?.[1]?.toLowerCase() ?? "";
    return DEAD_502_HOSTS.has(host2);
  });
}
function languageRank(audio) {
  if (!audio || /国语|普通话|中文/.test(audio)) return 0;
  if (/粤语|广东话/.test(audio)) return 1;
  return 2;
}
function siteHeaders(ctx) {
  const origin = originOf3(base(ctx)) || "https://101movies.pages.dev";
  return { origin, referer: `${origin}/` };
}
var m101Module = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const { origin, referer } = siteHeaders(ctx);
    const res = await tryFetchText(ctx, `/api/tmdb/search?q=${encodeURIComponent(kw)}&v=16`, {
      accept: "application/json, text/plain, */*",
      referer,
      headers: { Origin: origin }
    });
    const j = res ? parseJson9(res.html) : null;
    const rows = Array.isArray(j?.results) ? j.results : null;
    if (!j || !rows) return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "101Movies 搜索失败" };
    const list = [];
    for (const raw of rows) {
      const r = asRecord(raw);
      if (!r) continue;
      const mediaType = text(r.media_type);
      if (mediaType !== "movie" && mediaType !== "tv") continue;
      const tid = text(r.id);
      const name = text(r.title ?? r.name);
      if (!tid || !name) continue;
      const poster = text(r.poster_path);
      const date = text(r.release_date ?? r.first_air_date);
      const score = Number(r.vote_average);
      list.push({
        vod_id: `${mediaType}:${tid}`,
        vod_name: name,
        ...poster ? { vod_pic: poster.startsWith("http") ? poster : `${IMG_BASE}${poster.startsWith("/") ? poster : `/${poster}`}` } : {},
        ...date ? { vod_year: date.slice(0, 4) } : {},
        ...Number.isFinite(score) && score > 0 ? { vod_remarks: score.toFixed(1) } : {}
      });
    }
    const pagecount = Math.max(1, Number(j.total_pages ?? 1) || 1);
    return { page: pageNo, pagecount: Math.min(pagecount, 500), list };
  },
  async detail(ctx, id) {
    const m = /^(movie|tv):(\d+)$/i.exec(String(id ?? "").trim());
    if (!m) return { list: [] };
    const mediaType = (m[1] ?? "movie").toLowerCase();
    const tid = m[2] ?? "";
    const { origin, referer } = siteHeaders(ctx);
    const res = await tryFetchText(ctx, `/api/vod/resolve?type=${mediaType}&id=${encodeURIComponent(tid)}&v=17`, {
      accept: "application/json, text/plain, */*",
      referer,
      headers: { Origin: origin }
    });
    const j = res ? parseJson9(res.html) : null;
    const sources = Array.isArray(j?.sources) ? j.sources : [];
    if (!j || sources.length === 0) return { list: [] };
    const from = [];
    const groups = [];
    let pic = "";
    let remarks = "";
    let year = text(j.releaseYear);
    let title = text(j.searchQuery);
    const byKey = /* @__PURE__ */ new Map();
    sources.forEach((rawSrc, si) => {
      const s = asRecord(rawSrc);
      if (!s) return;
      const episodes = episodesOf(s.episodes);
      if (episodes.length === 0) return;
      if (!pic && text(s.vodPic)) pic = text(s.vodPic);
      if (!remarks && text(s.vodRemarks)) remarks = text(s.vodRemarks);
      if (!year && text(s.vodYear)) year = text(s.vodYear);
      if ((!title || /^\d+$/.test(title)) && text(s.vodName)) title = text(s.vodName);
      const sourceId = text(s.sourceId);
      const sourceName = localizedSourceName(s, sourceId, si);
      const audio = audioOf(s, sourceId);
      const season = seasonOfSource(s, episodes);
      const quality = text(s.quality);
      const tokens = episodes.map((ep, i) => `${ep.name || `第${i + 1}集`}$${makeToken2({ u: ep.url })}`);
      const key = [sourceId.toLowerCase() || sourceName, audio, season, quality].join("|");
      const existing = byKey.get(key);
      if (existing) {
        existing.episodes = [.../* @__PURE__ */ new Set([...existing.episodes, ...tokens])];
        existing.dead = existing.dead || isKnownDead(sourceId, episodes);
        return;
      }
      byKey.set(key, {
        key,
        sourceId,
        sourceName,
        order: si,
        season,
        audio,
        quality,
        episodes: tokens,
        dead: isKnownDead(sourceId, episodes)
      });
    });
    const lines = [...byKey.values()].sort((a, b) => {
      const seasonDiff = (a.season || 999) - (b.season || 999);
      if (seasonDiff !== 0) return seasonDiff;
      const languageDiff = languageRank(a.audio) - languageRank(b.audio);
      if (languageDiff !== 0) return languageDiff;
      const numberDiff = sourceNumber(a.sourceId, a.sourceName) - sourceNumber(b.sourceId, b.sourceName);
      if (numberDiff !== 0) return numberDiff;
      return a.order - b.order;
    });
    const usedNames = /* @__PURE__ */ new Map();
    for (const line of lines) {
      const base2 = [line.sourceName, line.audio, line.season > 0 ? `S${line.season}` : "", line.quality].filter(Boolean).join(" · ");
      const seen = (usedNames.get(base2) ?? 0) + 1;
      usedNames.set(base2, seen);
      const unique = seen > 1 ? `${base2} · ${line.sourceId || `#${seen}`}` : base2;
      line.name = `${unique}${line.dead ? " · [502 失效]" : ""}`.slice(0, 120);
      from.push(line.name);
      groups.push(line.episodes.join("#"));
    }
    if (groups.length === 0) return { list: [] };
    return {
      list: [
        {
          vod_id: `${mediaType}:${tid}`,
          vod_name: title || `101Movies-${tid}`,
          ...pic ? { vod_pic: pic } : {},
          ...remarks ? { vod_remarks: remarks } : {},
          ...year ? { vod_year: stripTags(year) } : {},
          vod_play_from: from.join("$$$"),
          vod_play_url: groups.join("$$$")
        }
      ]
    };
  },
  async play(ctx, tok, _flag) {
    const raw = String(tok ?? "").trim();
    if (!raw) return errorPlay("101Movies 播放令牌为空");
    let url = /^https?:\/\//i.test(raw) ? raw : "";
    if (!url) {
      const t = readToken(raw);
      url = text(t?.u);
    }
    if (!/^https?:\/\//i.test(url)) return errorPlay("101Movies 播放地址无效");
    return resultForUrl(url, url, `${originOf3(base(ctx))}/`);
  }
};

// src/engine/sites/online/nfyingshi.ts
function unescapeJs(s) {
  return s.replace(/\\u([0-9a-fA-F]{4})/g, (_m, h) => String.fromCharCode(Number.parseInt(h, 16))).replace(/\\n/g, " ").replace(/\\"/g, '"').replace(/\\'/g, "'").replace(/\\\\/g, "\\");
}
function normalizePlayPath(id) {
  const raw = String(id ?? "").trim();
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith("/play/")) return raw;
  const m = /\/play\/([A-Za-z0-9_-]+)/.exec(raw);
  if (m?.[1]) return `/play/${m[1]}`;
  return `/play/${encodeURIComponent(raw.replace(/^\/+/, ""))}`;
}
function cleanTitle2(raw) {
  return raw.replace(/\s*[-–—_]\s*第\s*\d+\s*集.*$/i, "").replace(/\s*第\s*\d+\s*集\s*[-–—_]?\s*$/i, "").trim();
}
var nfyingshiModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const res = await tryFetchText(ctx, `/search?q=${encodeURIComponent(kw)}`, {
      referer: `${originOf3(base(ctx))}/`
    });
    if (!res) return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "奈菲影视搜索失败" };
    const list = parseLinkCards(
      res.html,
      res.finalUrl,
      (href) => /^(?:https?:\/\/[^/]+)?\/play\/([A-Za-z0-9_-]+)\/?$/i.exec(href)?.[1] ?? null,
      { preferAlt: true }
    );
    return { page: pageNo, pagecount: 1, list };
  },
  async detail(ctx, id) {
    const path3 = normalizePlayPath(id);
    if (!path3) return { list: [] };
    const res = await tryFetchText(ctx, path3, { referer: `${originOf3(base(ctx))}/` });
    if (!res) return { list: [] };
    const html = res.html;
    const token = /\/play\/([A-Za-z0-9_-]+)/.exec(res.finalUrl)?.[1] ?? /\/play\/([A-Za-z0-9_-]+)/.exec(path3)?.[1] ?? "";
    const ogTitle = decodeEntities4(metaContent3(html, "og:title") || "");
    const pageTitle = decodeEntities4(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "");
    const title = cleanTitle2(ogTitle || pageTitle).replace(/\s*[-–—_]\s*奈菲影视\s*$/i, "").trim();
    const lineNames = [];
    for (const m of html.matchAll(/lineName:\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g)) {
      const name = unescapeJs(m[1] ?? m[2] ?? "").trim();
      if (name) lineNames.push(name);
    }
    const groups = /* @__PURE__ */ new Map();
    for (const m of html.matchAll(/<a\b([^>]*?\bdata-line="(\d+)"[^>]*?\bdata-episode="(\d+)"[^>]*)>/gi)) {
      const attrs = m[1] ?? "";
      const line = m[2] ?? "";
      const epNo = m[3] ?? "";
      if (!line || !epNo) continue;
      const href = decodeEntities4(/\bhref="([^"]*)"/i.exec(attrs)?.[1] ?? "");
      if (!/\/play\/[A-Za-z0-9_-]+/.test(href)) continue;
      const epNameMatch = /x-text="[^"]*?([^"{}]*第\s*\d+\s*集[^"{}]*)/.exec(m[0] ?? "");
      const name = (epNameMatch?.[1] ?? `第${epNo}集`).trim();
      let eps = groups.get(line);
      if (!eps) {
        eps = /* @__PURE__ */ new Map();
        groups.set(line, eps);
      }
      if (!eps.has(epNo)) eps.set(epNo, { name, href });
    }
    const lineKeys = [...groups.keys()].sort((a, b) => Number(a) - Number(b));
    const outFrom = [];
    const outUrl = [];
    for (const lk of lineKeys) {
      const eps = groups.get(lk);
      if (!eps || eps.size === 0) continue;
      const ordered = [...eps.entries()].sort((a, b) => Number(a[0]) - Number(b[0]));
      outFrom.push((lineNames[Number(lk) - 1] || `线路${lk}`).slice(0, 30));
      outUrl.push(
        ordered.map(([, ep]) => `${ep.name}$${makeToken2({ u: absUrl3(res.finalUrl, ep.href) })}`).join("#")
      );
    }
    const pic = metaContent3(html, "og:image");
    const desc = metaContent3(html, "og:description") || metaContent3(html, "description");
    return {
      list: [
        {
          vod_id: token || id,
          vod_name: title || "奈菲影视",
          ...pic ? { vod_pic: absUrl3(res.finalUrl, pic) } : {},
          ...desc ? { vod_content: desc } : {},
          ...outUrl.length ? { vod_play_from: outFrom.join("$$$"), vod_play_url: outUrl.join("$$$") } : {}
        }
      ]
    };
  },
  async play(ctx, tok, _flag) {
    const raw = String(tok ?? "").trim();
    if (!raw) return errorPlay("奈菲影视播放令牌为空");
    let url = /^https?:\/\//i.test(raw) ? raw : raw.startsWith("/play/") ? absUrl3(base(ctx), raw) : "";
    if (!url) {
      const t = readToken(raw);
      const u = String(t?.u ?? "").trim();
      if (/^https?:\/\//i.test(u)) url = u;
      else if (u.startsWith("/play/")) url = absUrl3(base(ctx), u);
    }
    if (!url) return errorPlay("奈菲影视播放地址无效");
    return resultForUrl(url, url, `${originOf3(base(ctx))}/`);
  }
};

// src/engine/sites/online/ppnix.ts
function parseParams(html) {
  const m = /\bm3u8\s*=\s*\[([\s\S]*?)\]/i.exec(html);
  if (!m) return [];
  const out = [];
  for (const x of (m[1] ?? "").matchAll(/["']([^"']+)["']/g)) {
    const v = decodeEntities4(x[1] ?? "").trim();
    if (v && !out.includes(v)) out.push(v);
  }
  return out;
}
function parseSearchCards4(html, pageUrl) {
  if (!/搜索结果/.test(html.slice(0, 3e4))) return [];
  const start = html.indexOf('<div class="lists-content">');
  if (start < 0) return [];
  const ulStart = html.indexOf("<ul>", start);
  const ulEnd = ulStart >= 0 ? html.indexOf("</ul>", ulStart) : -1;
  if (ulStart < 0 || ulEnd < 0) return [];
  const listHtml = html.slice(ulStart, ulEnd);
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of listHtml.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)) {
    const card = m[1] ?? "";
    const idMatch = /\/cn\/(movie|tv)\/(\d+)\.html/i.exec(card);
    if (!idMatch?.[1] || !idMatch[2]) continue;
    const id = `${idMatch[1].toLowerCase()}:${idMatch[2]}`;
    if (seen.has(id)) continue;
    const h2Title = /<h2\b[^>]*>[\s\S]*?<a\b[^>]*\btitle=["']([^"']*)["']/i.exec(card)?.[1] ?? "";
    const h2Text = /<h2\b[^>]*>([\s\S]*?)<\/h2>/i.exec(card)?.[1] ?? "";
    const imgAlt = /<img\b[^>]*\balt=["']([^"']*)["']/i.exec(card)?.[1] ?? "";
    const title = stripTags(imgAlt) || stripTags(h2Title) || stripTags(h2Text);
    if (!title) continue;
    const yearBlock = /<div\b[^>]*class=["'][^"']*\bcountrie\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i.exec(card)?.[1] ?? "";
    const year = stripTags(yearBlock);
    const rating = stripTags(/<span\b[^>]*class=["'][^"']*\brate\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i.exec(card)?.[1] ?? "");
    const remark = rating || year;
    const picRaw = firstImgSrc(card);
    seen.add(id);
    out.push({
      vod_id: id,
      vod_name: title,
      ...picRaw ? { vod_pic: absUrl3(pageUrl, picRaw) } : {},
      ...remark ? { vod_remarks: remark } : {},
      .../^(?:19|20)\d{2}$/.test(year) ? { vod_year: year } : {}
    });
  }
  return out;
}
var ppnixModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim().replace(/-/g, " ");
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    let res = null;
    let list = [];
    for (let attempt = 0; attempt < 2; attempt += 1) {
      res = await tryFetchText(ctx, `/cn/search/${encodeURIComponent(kw)}--.html`);
      if (!res) {
        list = [];
        continue;
      }
      list = parseSearchCards4(res.html, res.finalUrl);
      if (list.length > 0) break;
    }
    if (!res) return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "PPnix 搜索页获取失败" };
    return { page: pageNo, pagecount: detectPageCount(res.html, pageNo), list };
  },
  async detail(ctx, id) {
    const m = /^(movie|tv):(\d+)$/i.exec(String(id ?? "").trim());
    if (!m) return { list: [] };
    const kind = (m[1] ?? "movie").toLowerCase();
    const num = m[2] ?? "";
    const res = await tryFetchText(ctx, `/cn/${kind}/${num}.html`);
    if (!res) return { list: [] };
    const infoid = /\binfoid\s*=\s*(\d+)/i.exec(res.html)?.[1] ?? num;
    const params = parseParams(res.html);
    const froms = [];
    const groups = [];
    if (params.length > 0) {
      froms.push("PPnix");
      groups.push(params.map((p) => `${p}$${makeToken2({ i: infoid, p })}`).join("#"));
    }
    const picRaw = metaContent3(res.html, "og:image");
    const content = metaContent3(res.html, "description") || metaContent3(res.html, "og:description");
    const year = labeledField(res.html, ["上映", "年份"], ["国家", "类型", "主演", "导演", "又名", "简介"]);
    const actor = labeledField(res.html, ["主演"], ["类型", "国家", "导演", "又名", "简介"]);
    let title = detailTitle2(res.html);
    const h1 = /<h1[^>]*class=["'][^"']*product-title[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i.exec(res.html)?.[1];
    if (h1) {
      title = stripTags(h1).replace(/^([\s\S]+?)\s*\(\d{4}\).*$/, "$1").trim();
    }
    return {
      list: [
        {
          vod_id: `${kind}:${num}`,
          vod_name: title || `PPnix-${num}`,
          ...picRaw ? { vod_pic: absUrl3(res.finalUrl, picRaw) } : {},
          ...year ? { vod_year: year } : {},
          ...actor ? { vod_actor: actor } : {},
          ...content ? { vod_content: stripTags(content) } : {},
          vod_play_from: froms.join("$$$"),
          vod_play_url: groups.join("$$$")
        }
      ]
    };
  },
  async play(ctx, tok, _flag) {
    const t = readToken(String(tok ?? "").trim());
    const infoid = String(t?.i ?? "").trim().replace(/\D+/g, "");
    const param = String(t?.p ?? "").trim();
    if (!infoid || !param) return errorPlay("PPnix 播放令牌无效");
    const local = mediaFormat(param) ? param : `/info/m3u8/${infoid}/${encodeURIComponent(param)}.m3u8`;
    const pageUrl = absUrl3(base(ctx), `/cn/movie/${infoid}.html`);
    const mediaUrl = /^https?:\/\//i.test(param) ? param : absUrl3(base(ctx), local);
    if (mediaFormat(mediaUrl)) return resultForUrl(mediaUrl, pageUrl, originOf3(pageUrl) + "/");
    return { parse: 1, url: mediaUrl, header: { Referer: originOf3(pageUrl) + "/" } };
  }
};

// src/engine/sites/online/sotvla.ts
function attrValue3(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const m = re.exec(tag);
  return decodeEntities4(m?.[1] ?? m?.[2] ?? m?.[3] ?? "").trim();
}
function parseSearch10(html, pageUrl) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of html.matchAll(/<article\b[^>]*class=["'][^"']*search-result-item[^"']*["'][^>]*>([\s\S]*?)<\/article>/gi)) {
    const block = m[1] ?? "";
    const lm = /href=["']\/detail\.php\?api_id=(\d+)&(?:amp;)?vod_id=(\d+)["']/i.exec(decodeEntities4(block));
    if (!lm) continue;
    const id = `${lm[1]}_${lm[2]}`;
    if (seen.has(id)) continue;
    let title = "";
    for (const re of [
      /<h3[^>]*>([\s\S]*?)<\/h3>/i,
      /<h2[^>]*>([\s\S]*?)<\/h2>/i,
      /<a\b[^>]*class=["'][^"']*(?:sr-title|title)[^"']*["'][^>]*>([\s\S]*?)<\/a>/i,
      /<div\b[^>]*class=["'][^"']*(?:sr-title|title|search-title)[^"']*["'][^>]*>([\s\S]*?)<\/div>/i
    ]) {
      const t = re.exec(block);
      if (t?.[1]) {
        title = stripTags(t[1]);
        if (title) break;
      }
    }
    if (!title) {
      const ta = /<a\b[^>]*href=["']\/detail\.php[^>]*\btitle=["']([^"']+)["']/i.exec(block)?.[1] ?? "";
      title = decodeEntities4(ta).trim();
    }
    if (!title) continue;
    const picRaw = firstImgSrc(block);
    let remarks = "";
    const sourceBlock = /<div\b[^>]*class=["'][^"']*\bsr-source-line\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i.exec(block)?.[1] ?? "";
    if (sourceBlock) {
      const sourceValue = /<span\b[^>]*class=["'][^"']*\bsr-value\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i.exec(sourceBlock)?.[1] ?? "";
      remarks = stripTags(sourceValue || sourceBlock).replace(/^播放源\s*[:：]\s*/, "").trim();
    }
    if (!remarks) {
      const plain = stripTags(block);
      remarks = /播放源\s*[:：]\s*([^\s]+)/.exec(plain)?.[1] ?? "";
    }
    if (!remarks) {
      const rm = /<span[^>]*class=["'][^"']*(?:remarks|note|year|tag)[^"']*["'][^>]*>([\s\S]{1,30}?)<\/span>/i.exec(block)?.[1] ?? "";
      remarks = stripTags(rm);
    }
    remarks = remarks.slice(0, 40);
    seen.add(id);
    out.push({
      vod_id: id,
      vod_name: title.slice(0, 100),
      ...picRaw ? { vod_pic: absUrl3(pageUrl, picRaw) } : {},
      ...remarks ? { vod_remarks: remarks } : {}
    });
  }
  return out;
}
function parseDetail3(html, apiId, vodId, pageUrl) {
  let title = detailTitle2(html);
  title = title.replace(/\s*·\s*SOTVLA.*$/i, "").trim();
  const picRaw = metaContent3(html, "og:image") || firstImgSrc(html.slice(0, 6e4));
  const content = metaContent3(html, "description") || metaContent3(html, "og:description");
  const lineNames = /* @__PURE__ */ new Map();
  for (const m of html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/gi)) {
    const tag = m[0];
    if (!/\bplay-source-tab\b/i.test(tag)) continue;
    const src = attrValue3(tag, "data-src");
    const name = stripTags(m[1] ?? "");
    if (src && name) lineNames.set(src, name.slice(0, 30));
  }
  const epRe = new RegExp(`/play\\.php\\?api_id=${apiId}&(?:amp;)?vod_id=${vodId}&(?:amp;)?src=(\\d+)&(?:amp;)?ep=(\\d+)`, "i");
  const groups = /* @__PURE__ */ new Map();
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = decodeEntities4(m[1] ?? "");
    const mm = epRe.exec(href);
    if (!mm) continue;
    const src = mm[1] ?? "";
    const ep = mm[2] ?? "";
    if (!src || !ep) continue;
    let g = groups.get(src);
    if (!g) {
      g = /* @__PURE__ */ new Map();
      groups.set(src, g);
    }
    const rawLabel = stripTags(m[2] ?? "");
    const label = !rawLabel || /^(?:立即播放|播放|点击播放|开始播放)$/.test(rawLabel) ? `第${Number(ep) + 1}集` : rawLabel;
    if (!g.has(ep)) g.set(ep, label.slice(0, 30));
  }
  const srcs = [...groups.keys()].sort((a, b) => Number(a) - Number(b));
  const froms = [];
  const urls = [];
  for (const src of srcs) {
    const g = groups.get(src);
    if (!g || g.size === 0) continue;
    froms.push(lineNames.get(src) ?? `线路${src}`);
    const eps = [...g.entries()].sort((a, b) => Number(a[0]) - Number(b[0]));
    urls.push(eps.map(([ep, name]) => `${name}$${makeToken2({ a: apiId, v: vodId, s: src, e: ep })}`).join("#"));
  }
  return {
    vod_id: `${apiId}_${vodId}`,
    vod_name: title || `sotvla-${vodId}`,
    ...picRaw ? { vod_pic: absUrl3(pageUrl, picRaw) } : {},
    ...content ? { vod_content: stripTags(content) } : {},
    vod_play_from: froms.join("$$$"),
    vod_play_url: urls.join("$$$")
  };
}
var sotvlaModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const res = await tryFetchText(ctx, `/search.php?q=${encodeURIComponent(kw)}&page=${pageNo}`);
    if (!res) return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "sotvla 搜索页获取失败" };
    return { page: pageNo, pagecount: detectPageCount(res.html, pageNo), list: parseSearch10(res.html, res.finalUrl) };
  },
  async detail(ctx, id) {
    const m = /^(\d+)_(\d+)$/.exec(String(id ?? "").trim());
    if (!m) return { list: [] };
    const apiId = m[1] ?? "";
    const vodId = m[2] ?? "";
    const res = await tryFetchText(ctx, `/detail.php?api_id=${apiId}&vod_id=${vodId}`);
    if (!res) return { list: [] };
    return { list: [parseDetail3(res.html, apiId, vodId, res.finalUrl)] };
  },
  async play(ctx, tok, _flag) {
    const t = readToken(String(tok ?? "").trim());
    const a = String(t?.a ?? "").trim();
    const v = String(t?.v ?? "").trim();
    const s = String(t?.s ?? "").trim();
    const e = String(t?.e ?? "").trim();
    if (!a || !v || !s || !e) return errorPlay("播放令牌无效");
    const path3 = `/play.php?api_id=${encodeURIComponent(a)}&vod_id=${encodeURIComponent(v)}&src=${encodeURIComponent(s)}&ep=${encodeURIComponent(e)}`;
    const pageUrl = absUrl3(base(ctx), path3);
    const res = await tryFetchText(ctx, path3, { referer: absUrl3(base(ctx), `/detail.php?api_id=${a}&vod_id=${v}`) });
    if (res) {
      const frames = [...res.html.matchAll(/<iframe\b[^>]*>/gi)].map((m) => m[0]);
      const frame = frames.find((tag) => attrValue3(tag, "id") === "play-player-iframe") ?? frames.find((tag) => /^(?:https?:)?\/\//i.test(attrValue3(tag, "src"))) ?? frames[0] ?? "";
      const src = frame ? attrValue3(frame, "src") : "";
      if (src) {
        const full = absUrl3(res.finalUrl, src);
        if (!/^(?:javascript|about|data):/i.test(full)) {
          const variants = [full];
          try {
            const decoded = decodeURIComponent(full);
            if (decoded !== full) variants.push(decoded);
          } catch {
          }
          let media = "";
          for (const candidate of variants) {
            media = /https?:\/\/[^"'\s]+?\.(?:m3u8|mp4|flv|mkv|webm|mov|m4v)(?:\?[^"'\s]*)?/i.exec(candidate)?.[0] ?? "";
            if (media) break;
          }
          const referer = res.finalUrl || pageUrl;
          if (media && mediaFormat(media)) return resultForUrl(media, referer, referer);
          if (mediaFormat(full)) return resultForUrl(full, referer, referer);
          if (/^https?:\/\//i.test(full)) return resultForUrl(full, void 0, referer);
        }
      }
    }
    return { parse: 1, url: res?.finalUrl || pageUrl, header: { Referer: originOf3(pageUrl) + "/" } };
  }
};

// src/engine/sites/online/yingshidaquan.ts
var SOURCE_NAME_FALLBACK2 = {
  ziying: "自营超清",
  taiyi: "弹幕解析",
  ffzy: "稳定路线",
  subo: "非凡资源",
  hongniu: "红牛资源"
};
var SOURCE_PRIORITY = {
  ffzy: 0,
  subo: 1,
  hongniu: 2,
  taiyi: 3,
  ziying: 90
};
var sourceNamesByOrigin = /* @__PURE__ */ new Map();
function normalizeTitle2(input) {
  return String(input ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
}
function recordSource(origin, key, name) {
  const normalizedOrigin = originOf3(origin) || origin;
  const srcKey = key.trim();
  const srcName = name.trim();
  if (!normalizedOrigin || !srcKey || !srcName) return;
  let map = sourceNamesByOrigin.get(normalizedOrigin);
  if (!map) {
    map = /* @__PURE__ */ new Map();
    sourceNamesByOrigin.set(normalizedOrigin, map);
  }
  map.set(srcKey, srcName);
}
function rememberSources(origin, raw) {
  if (Array.isArray(raw)) {
    for (const row of raw) {
      const r = asRecord(row);
      if (!r) continue;
      const key = text(r.key ?? r.source_key ?? r._source_key ?? r.id ?? r.value);
      const name = text(r.name ?? r.source ?? r.title ?? r.label);
      if (key && name) recordSource(origin, key, name);
    }
    return;
  }
  const rec = asRecord(raw);
  if (!rec) return;
  for (const [key, value2] of Object.entries(rec)) {
    if (typeof value2 === "string") {
      recordSource(origin, key, value2);
      continue;
    }
    const row = asRecord(value2);
    if (!row) continue;
    const name = text(row.name ?? row.source ?? row.title ?? row.label);
    if (name) recordSource(origin, key, name);
  }
}
function fallbackSourceName(key) {
  return SOURCE_NAME_FALLBACK2[key] || key || "未知来源";
}
function resolveSourceName(origin, key, apiName = "") {
  const direct = apiName.trim();
  if (direct) return direct;
  const cached2 = sourceNamesByOrigin.get(originOf3(origin) || origin)?.get(key);
  return cached2 || fallbackSourceName(key);
}
function sourceContext(sourceName, sourceKey) {
  if (sourceName && sourceKey && sourceName !== sourceKey) return `${sourceName}(${sourceKey})`;
  return sourceName || sourceKey || "未知来源";
}
function isChallengeSource(key) {
  return key.trim().toLowerCase() === "ziying";
}
function isChallengeUrl(rawUrl) {
  for (const m of String(rawUrl ?? "").matchAll(/https?:\/\/[^\s#$]+/gi)) {
    const candidate = m[0];
    const host2 = /^https?:\/\/([^/?#:@]+)/i.exec(candidate)?.[1]?.toLowerCase() ?? "";
    if (host2 === "kankanya.me" || host2.endsWith(".kankanya.me")) return true;
  }
  return false;
}
function encodePlaylist(fromRaw, urlRaw, sourceName, sourceKey, challenge) {
  const froms = fromRaw.split("$$$").map((s) => s.trim());
  const groups = urlRaw.split("$$$");
  const encoded = [];
  const context = sourceContext(sourceName, sourceKey);
  groups.forEach((group, gi) => {
    const eps = [];
    let direct = false;
    group.split("#").forEach((seg, epIndex) => {
      const at5 = seg.indexOf("$");
      if (at5 < 0) return;
      const name2 = seg.slice(0, at5).trim().slice(0, 60) || `第${epIndex + 1}集`;
      const url = seg.slice(at5 + 1).trim();
      if (!/^https?:\/\//i.test(url)) return;
      if (mediaFormat(url)) direct = true;
      eps.push(`${name2}$${makeToken2({ u: url })}`);
    });
    if (eps.length === 0) return;
    const rawFrom = froms[gi]?.slice(0, 40) || `线路${gi + 1}`;
    const name = challenge ? `${context}·需人机验证·${rawFrom}` : `${context}·${rawFrom}`;
    encoded.push({ name: name.slice(0, 140), eps, direct: direct && !challenge, order: gi });
  });
  encoded.sort((a, b) => Number(b.direct) - Number(a.direct) || a.order - b.order);
  const outFrom = encoded.map((x) => x.name);
  const outUrl = encoded.map((x) => x.eps.join("#"));
  return { from: outFrom.join("$$$"), url: outUrl.join("$$$") };
}
var yingshidaquanModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const origin = originOf3(base(ctx)) || originOf3(String((ctx.site.hosts ?? [])[0] ?? ""));
    const res = await tryFetchText(
      ctx,
      `/api_proxy.php?do=search&wd=${encodeURIComponent(kw)}&page=${pageNo}`,
      { accept: "application/json, text/plain, */*", referer: `${origin}/search.php?q=${encodeURIComponent(kw)}` }
    );
    const j = res ? parseJson9(res.html) : null;
    const rows = Array.isArray(j?.list) ? j.list : null;
    if (!j || !rows) {
      return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "影视大全搜索失败" };
    }
    const originKey = originOf3(res?.finalUrl || origin) || origin;
    rememberSources(originKey, j.sources);
    const ranked = [];
    for (const raw of rows) {
      const r = asRecord(raw);
      if (!r) continue;
      const vid = text(r.vod_id);
      const name = text(r.vod_name);
      if (!vid || !name) continue;
      const srcKey = text(r._source_key);
      const pic = text(r.vod_pic);
      const rawRemarks = text(r.vod_remarks);
      const year = text(r.vod_year);
      const sourceName = resolveSourceName(originKey, srcKey, text(r._source));
      const risk = isChallengeSource(srcKey) || isChallengeUrl(text(r.vod_url));
      const remarkParts = [sourceContext(sourceName, srcKey)];
      if (risk) remarkParts.push("需人机验证");
      if (rawRemarks) remarkParts.push(rawRemarks);
      const remarks = remarkParts.join(" · ");
      const item = {
        vod_id: srcKey ? `${srcKey}:${vid}` : vid,
        vod_name: name,
        ...pic ? { vod_pic: absUrl3(res?.finalUrl || origin, pic) } : {},
        ...remarks ? { vod_remarks: remarks } : {},
        ...year ? { vod_year: year } : {}
      };
      ranked.push({ item, srcKey, index: ranked.length });
    }
    const kwNorm = normalizeTitle2(kw);
    const tier = (normalized) => {
      if (!kwNorm) return 0;
      if (normalized === kwNorm) return 0;
      if (normalized.startsWith(kwNorm)) return 1;
      if (normalized.includes(kwNorm)) return 2;
      return 3;
    };
    ranked.sort((a, b) => {
      const na = normalizeTitle2(a.item.vod_name);
      const nb = normalizeTitle2(b.item.vod_name);
      const tierDiff = tier(na) - tier(nb);
      if (tierDiff !== 0) return tierDiff;
      const titleDiff = na.localeCompare(nb, "zh-CN");
      if (titleDiff !== 0) return titleDiff;
      const rankDiff = (SOURCE_PRIORITY[a.srcKey] ?? 30) - (SOURCE_PRIORITY[b.srcKey] ?? 30);
      if (rankDiff !== 0) return rankDiff;
      return a.index - b.index;
    });
    const list = ranked.map((row) => row.item);
    const pagecount = Math.max(1, Number(j.pagecount ?? 1) || 1);
    return { page: pageNo, pagecount: Math.min(pagecount, 500), list };
  },
  async detail(ctx, id) {
    const rawId2 = String(id ?? "").trim();
    if (!rawId2) return { list: [] };
    const sep = rawId2.indexOf(":");
    const srcKey = sep > 0 ? rawId2.slice(0, sep) : "";
    const vodId = sep > 0 ? rawId2.slice(sep + 1) : rawId2;
    if (!vodId) return { list: [] };
    const q = `do=detail&id=${encodeURIComponent(vodId)}${srcKey ? `&source=${encodeURIComponent(srcKey)}` : ""}`;
    const res = await tryFetchText(ctx, `/api_proxy.php?${q}`, {
      accept: "application/json, text/plain, */*",
      referer: `${originOf3(base(ctx))}/play.php?id=${encodeURIComponent(vodId)}${srcKey ? `&source=${encodeURIComponent(srcKey)}` : ""}`
    });
    const j = res ? parseJson9(res.html) : null;
    if (!j || !text(j.vod_name)) return { list: [] };
    const originKey = originOf3(res?.finalUrl || base(ctx)) || originOf3(base(ctx));
    const detailKey = text(j._source_key) || srcKey;
    const sourceName = resolveSourceName(originKey, detailKey, text(j._source));
    if (detailKey && text(j._source)) recordSource(originKey, detailKey, text(j._source));
    const rawPlayUrl = text(j.vod_play_url);
    const risk = isChallengeSource(detailKey) || isChallengeUrl(rawPlayUrl);
    const playlist = encodePlaylist(text(j.vod_play_from), rawPlayUrl, sourceName, detailKey, risk);
    if (!playlist.url) return { list: [] };
    const title = text(j.vod_name) || "影视大全";
    const pic = text(j.vod_pic);
    const rawRemarks = text(j.vod_remarks);
    const remarkParts = [sourceContext(sourceName, detailKey)];
    if (rawRemarks) remarkParts.push(rawRemarks);
    if (risk && !rawRemarks.includes("人机验证")) remarkParts.push("需人机验证");
    const remarks = remarkParts.join(" · ");
    const year = text(j.vod_year);
    const area = text(j.vod_area);
    const actor = text(j.vod_actor);
    const director = text(j.vod_director);
    const content = stripTags(text(j.vod_content));
    return {
      list: [
        {
          vod_id: rawId2,
          vod_name: title,
          ...pic ? { vod_pic: absUrl3(res?.finalUrl || base(ctx), pic) } : {},
          ...remarks ? { vod_remarks: remarks } : {},
          ...year ? { vod_year: year } : {},
          ...area ? { vod_area: area } : {},
          ...actor ? { vod_actor: actor } : {},
          ...director ? { vod_director: director } : {},
          ...content ? { vod_content: content } : {},
          vod_play_from: playlist.from,
          vod_play_url: playlist.url
        }
      ]
    };
  },
  async play(ctx, tok, _flag) {
    const raw = String(tok ?? "").trim();
    if (!raw) return errorPlay("影视大全播放令牌为空");
    let url = /^https?:\/\//i.test(raw) ? raw : "";
    if (!url) {
      const t = readToken(raw);
      url = String(t?.u ?? "").trim();
    }
    if (!/^https?:\/\//i.test(url)) return errorPlay("影视大全播放地址无效");
    const out = resultForUrl(url, url, `${originOf3(base(ctx))}/`);
    if (out.parse === 1 && isChallengeUrl(url)) out.message = "该来源播放页需在客户端完成人机验证";
    return out;
  }
};

// src/engine/sites/online/zndy.ts
var SOURCE_NAMES2 = { official: "官解资源", bf: "BF资源", xg: "XG资源" };
var SOURCE_BADGES = { official: "官采", bf: "BF", xg: "XG" };
var SEARCH_SOURCES = ["official", "bf", "xg"];
function parseSearch11(html, pageUrl, sourceHint) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"']*play\.php\?[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = decodeEntities4(m[1] ?? "");
    const hm = /play\.php\?id=(\d+)&(?:amp;)?source=([A-Za-z0-9_]+)/i.exec(href);
    if (!hm) continue;
    const vid = hm[1] ?? "";
    const source = hm[2] ?? sourceHint ?? "official";
    const id = `${vid}~${source}`;
    if (seen.has(id)) continue;
    const inner3 = m[2] ?? "";
    const titleAttr = /\btitle=["']([^"']*)["']/i.exec(m[0])?.[1] ?? "";
    const h2 = /<h\d[^>]*class=["'][^"']*(?:card-title|title)[^"']*["'][^>]*>([\s\S]*?)<\/h\d>/i.exec(inner3)?.[1] ?? "";
    let title = stripTags(h2) || decodeEntities4(titleAttr).replace(/^播放[《]?/, "").replace(/[》]?$/, "").trim();
    if (!title) {
      title = stripTags(inner3).replace(/^播放[《]?/, "").replace(/[》]?$/, "").trim();
    } else if (/^播放\s*[《]?/.test(title)) {
      title = title.replace(/^播放\s*[《]?/, "").replace(/[》]?$/, "").trim();
    }
    if (!title) continue;
    const picRaw = firstImgSrc(inner3);
    const tagBlock = /<div\b[^>]*class=["'][^"']*card-tags[^"']*["'][^>]*>([\s\S]*?)<\/div>/i.exec(inner3)?.[1] ?? "";
    const tags = [...tagBlock.matchAll(/<span\b[^>]*>([\s\S]*?)<\/span>/gi)].map((t) => stripTags(t[1] ?? "")).filter(Boolean);
    let remarks = [...new Set(tags)].join(" ").trim();
    if (!remarks) remarks = `${SOURCE_BADGES[source] ?? source} 超清`;
    else if (!/超清/.test(remarks)) remarks = `${remarks} 超清`;
    seen.add(id);
    out.push({
      vod_id: id,
      vod_name: title.slice(0, 100),
      ...picRaw ? { vod_pic: absUrl3(pageUrl, picRaw) } : {},
      ...remarks ? { vod_remarks: remarks } : {}
    });
  }
  return out;
}
function parsePlayPage(html, vid, source, pageUrl) {
  const watchTitle = /watchTitle\s*=\s*"((?:\\.|[^"\\])*)"/.exec(html)?.[1] ?? "";
  const watchPic = /watchPic\s*=\s*"((?:\\.|[^"\\])*)"/.exec(html)?.[1] ?? "";
  const title = decodeEntities4(watchTitle.replace(/\\"/g, '"')).trim();
  const pic = decodeEntities4(watchPic.replace(/\\\//g, "/").replace(/\\"/g, '"')).trim();
  const em = /(?:const|let|var)\s+episodes\s*=\s*(\[[\s\S]*?\])\s*;/.exec(html);
  let episodes = [];
  if (em?.[1]) {
    try {
      const arr = JSON.parse(em[1]);
      if (Array.isArray(arr)) episodes = arr;
    } catch {
      episodes = [];
    }
  }
  const lineName = SOURCE_NAMES2[source] ?? source;
  const urls = episodes.map((ep, idx) => {
    const name = text(ep?.name) || `第${idx + 1}集`;
    return `${name}$${makeToken2({ i: vid, s: source, n: String(idx) })}`;
  }).join("#");
  return {
    vod_id: `${vid}~${source}`,
    vod_name: title ? title.replace(/^(?:正在播放|播放)[:：]?\s*/, "") : `zndy-${vid}`,
    ...pic ? { vod_pic: absUrl3(pageUrl, pic) } : {},
    vod_play_from: lineName,
    vod_play_url: urls
  };
}
var zndyModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const fetched = await Promise.all(
      SEARCH_SOURCES.map(async (source) => {
        const res = await tryFetchText(ctx, `/index.php?wd=${encodeURIComponent(kw)}&source=${source}&page=${pageNo}`);
        return res ? { source, res } : null;
      })
    );
    const sources = fetched.filter((x) => x !== null);
    if (sources.length === 0) {
      return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "宅男影视搜索页获取失败" };
    }
    const list = [];
    const seen = /* @__PURE__ */ new Set();
    let pagecount = pageNo;
    for (const { source, res } of sources) {
      pagecount = Math.max(pagecount, detectPageCount(res.html, pageNo));
      for (const item of parseSearch11(res.html, res.finalUrl, source)) {
        if (seen.has(item.vod_id)) continue;
        seen.add(item.vod_id);
        list.push(item);
      }
    }
    return { page: pageNo, pagecount: Math.min(pagecount, 200), list };
  },
  async detail(ctx, id) {
    const m = /^(\d+)[~|_]([A-Za-z0-9_]+)$/.exec(String(id ?? "").trim());
    if (!m) return { list: [] };
    const vid = m[1] ?? "";
    const source = m[2] ?? "official";
    const res = await tryFetchText(ctx, `/play.php?id=${encodeURIComponent(vid)}&source=${encodeURIComponent(source)}`);
    if (!res) return { list: [] };
    const vod = parsePlayPage(res.html, vid, source, res.finalUrl);
    return { list: [vod] };
  },
  async play(ctx, tok, _flag) {
    const t = readToken(String(tok ?? "").trim());
    const vid = String(t?.i ?? "").trim().replace(/\D+/g, "");
    const source = String(t?.s ?? "official").trim();
    const index = String(t?.n ?? "0").trim();
    if (!vid || !/^\d+$/.test(index)) return errorPlay("播放令牌无效");
    const pagePath = `/play.php?id=${encodeURIComponent(vid)}&source=${encodeURIComponent(source)}`;
    const pageUrl = absUrl3(base(ctx), pagePath);
    try {
      const page = await tryFetchText(ctx, pagePath);
      const nonce = page ? /signingNonce\s*=\s*"([^"]+)"/.exec(page.html)?.[1] ?? "" : "";
      if (nonce) {
        const post = await tryFetchText(ctx, "/play.php", {
          method: "POST",
          body: `action=player_sign&nonce=${encodeURIComponent(nonce)}&index=${encodeURIComponent(index)}`,
          referer: pageUrl,
          headers: {
            "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
            "X-Requested-With": "XMLHttpRequest",
            Origin: originOf3(pageUrl)
          },
          accept: "application/json, text/plain, */*"
        });
        const j = post ? asRecord(parseJson9(post.html)) : null;
        const url = text(j?.url);
        if (j && Number(j.code) === 1 && /^https?:\/\//i.test(url)) {
          return resultForUrl(url, void 0, pageUrl);
        }
      }
    } catch {
    }
    return { parse: 1, url: pageUrl, header: { Referer: originOf3(pageUrl) + "/" } };
  }
};

// src/engine/sites/online/zip0.ts
var SOURCE_LINE = {
  dyttzy: "线路 1",
  ruyi: "线路 2",
  bfzy: "线路 3",
  ffzy: "线路 4",
  zy360: "线路 5",
  jisu: "线路 6",
  mdzy: "线路 7",
  zuid: "线路 8",
  ikun: "线路 9",
  lzi: "线路 10"
};
function watchSource(raw) {
  const m = /[?&]source=([^&#]+)/i.exec(raw);
  if (!m?.[1]) return "";
  try {
    return decodeURIComponent(m[1]).trim();
  } catch {
    return m[1].trim();
  }
}
function sourceLine(source) {
  return SOURCE_LINE[source.toLowerCase()] ?? source;
}
function originCtx(ctx) {
  const origin = originOf3(base(ctx));
  if (!origin) return ctx;
  if (ctx.site.hosts.length === 1 && ctx.site.hosts[0] === origin) return ctx;
  return { ...ctx, site: { ...ctx.site, hosts: [origin] } };
}
function unescapeJs2(s) {
  return s.replace(/\\u([0-9a-fA-F]{4})/g, (_m, h) => String.fromCharCode(Number.parseInt(h, 16))).replace(/\\n/g, " ").replace(/\\"/g, '"').replace(/\\\\/g, "\\");
}
var POSTER_CONCURRENCY = 4;
var POSTER_CACHE_TTL_MS = 30 * 60 * 1e3;
var POSTER_CACHE_MAX = 500;
var posterCache = /* @__PURE__ */ new Map();
function isDefaultPoster(raw) {
  const u = raw.trim();
  if (!u || /^(?:data|blob):/i.test(u)) return true;
  return /(?:^|\/)og\.png(?:[?#]|$)/i.test(u);
}
function watchPosterFromHtml(html, pageUrl) {
  const og = metaContent3(html, "og:image");
  if (og && !isDefaultPoster(og)) return absUrl3(pageUrl, og);
  const m = /\bposter\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(html);
  if (m?.[1]) {
    const raw = unescapeJs2(m[1]).replace(/\\\//g, "/").trim();
    if (raw && !isDefaultPoster(raw) && /^(?:https?:\/\/|\/\/|\/)/i.test(raw)) return absUrl3(pageUrl, raw);
  }
  return "";
}
function posterCacheKey(ctx, rawUrl) {
  const path3 = rawUrl.replace(/^https?:\/\/[^/]+/i, "").replace(/#.*$/, "");
  const normalized = path3.replace(/([?&])episode=[^&]*/i, "$1").replace(/[?&]+$/, "").replace(/\?&/, "?");
  return `${originOf3(base(ctx))}|${normalized}`;
}
async function fillMissingPosters(ctx, entries) {
  const now = Date.now();
  const pending = /* @__PURE__ */ new Map();
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    if (entry.item.vod_pic) continue;
    const key = posterCacheKey(ctx, entry.watchUrl);
    const hit = posterCache.get(key);
    if (hit && now - hit.at < POSTER_CACHE_TTL_MS) {
      entry.item.vod_pic = hit.pic;
      continue;
    }
    if (hit) posterCache.delete(key);
    const idxs = pending.get(key);
    if (idxs) idxs.push(i);
    else pending.set(key, [i]);
  }
  if (pending.size === 0) return;
  const tasks = [...pending.entries()];
  let cursor = 0;
  const worker = async () => {
    while (cursor < tasks.length) {
      const [key, idxs] = tasks[cursor++];
      const source = entries[idxs[0]];
      let pic = "";
      const res = await tryFetchText(ctx, source.watchUrl, { referer: originOf3(base(ctx)) + "/" });
      if (res) pic = watchPosterFromHtml(res.html, res.finalUrl || absUrl3(base(ctx), source.watchUrl));
      if (!pic) continue;
      posterCache.set(key, { pic, at: Date.now() });
      if (posterCache.size > POSTER_CACHE_MAX) {
        const oldest = posterCache.keys().next().value;
        if (oldest !== void 0) posterCache.delete(oldest);
      }
      for (const i of idxs) entries[i].item.vod_pic = pic;
    }
  };
  await Promise.all(Array.from({ length: Math.min(POSTER_CONCURRENCY, tasks.length) }, () => worker()));
}
function parseEpisodes2(html) {
  const start = html.indexOf("episodes:");
  if (start < 0) return [];
  const tail = html.slice(start, start + 3e5);
  const expectedMatch = /episodeCount\s*:\s*(\d+)/.exec(html.slice(Math.max(0, start - 4e3), start + 2e4));
  const expected = Number(expectedMatch?.[1] ?? 0);
  const out = [];
  const re = /\{name:"((?:[^"\\]|\\.)*)",url:"(https?:[^"]+)"\}/g;
  for (const m of tail.matchAll(re)) {
    const name = unescapeJs2(m[1] ?? "").trim();
    const url = unescapeJs2(m[2] ?? "").trim();
    if (!name || !/^https?:\/\//i.test(url)) continue;
    out.push({ name, url });
    if (expected > 0 && out.length >= expected) break;
  }
  return out;
}
var zip0Module = {
  async search(ctx, wd, pg) {
    const useCtx = originCtx(ctx);
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const res = await tryFetchText(useCtx, `/api/videos/search?query=${encodeURIComponent(kw)}&page=${pageNo}&limit=20`, {
      accept: "application/json, text/plain, */*"
    });
    const j = res ? parseJson9(res.html) : null;
    const rows = Array.isArray(j?.data) ? j.data : null;
    if (!j || j.success === false || !rows) {
      return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "ZIP0 搜索失败" };
    }
    const entries = [];
    for (const raw of rows) {
      const r = asRecord(raw);
      if (!r) continue;
      const title = text(r.title);
      const rawUrl = text(r.url);
      if (!title || !/^https?:\/\//i.test(rawUrl)) continue;
      const id = rawUrl.replace(/^https?:\/\/[^/]+/i, "");
      const line = sourceLine(watchSource(rawUrl));
      const remarks = [line, text(r.remarks)].filter(Boolean).join(" · ");
      const year = text(r.year);
      const item = {
        vod_id: id,
        vod_name: title,
        ...remarks ? { vod_remarks: remarks } : {},
        ...year && year !== "未知" ? { vod_year: year } : {}
      };
      const apiPic = text(r.poster ?? r.pic ?? r.cover ?? r.image);
      if (apiPic) item.vod_pic = absUrl3(base(useCtx) + "/", apiPic);
      entries.push({ item, watchUrl: rawUrl });
    }
    await fillMissingPosters(useCtx, entries);
    const list = entries.map((entry) => entry.item);
    const pag = asRecord(j.pagination);
    const pagecount = Math.max(1, Number(pag?.pages ?? 1) || 1);
    return { page: pageNo, pagecount, list };
  },
  async detail(ctx, id) {
    const useCtx = originCtx(ctx);
    let rawId2 = String(id ?? "").trim();
    if (!rawId2) return { list: [] };
    if (/^https?:\/\//i.test(rawId2)) rawId2 = rawId2.replace(/^https?:\/\/[^/]+/i, "");
    if (!rawId2.startsWith("/watch")) rawId2 = `/watch?${rawId2.replace(/^\?/, "")}`;
    const rawSource = watchSource(rawId2);
    const res = await tryFetchText(useCtx, rawId2);
    if (!res) return { list: [] };
    const html = res.html;
    const eps = parseEpisodes2(html);
    const ogTitle = metaContent3(html, "og:title").replace(/\s*第\s*\d+\s*集.*$/i, "").replace(/在线播放.*$/, "").trim();
    const rscTitleMatch = /\btitle:"((?:[^"\\]|\\.)*)"/.exec(html.slice(Math.max(0, html.indexOf("episodes:") - 8e3), html.indexOf("episodes:")));
    const title = (rscTitleMatch?.[1] ? unescapeJs2(rscTitleMatch[1]).trim() : "") || ogTitle || "ZIP0";
    const pic = metaContent3(html, "og:image");
    const desc = metaContent3(html, "og:description") || metaContent3(html, "description");
    const year = /\byear:"([^"]+)"/.exec(html)?.[1] ?? "";
    const area = /\barea:"([^"]+)"/.exec(html)?.[1] ?? "";
    const actor = /\bactors:"([^"]+)"/.exec(html)?.[1] ?? "";
    const director = /\bdirector:"([^"]+)"/.exec(html)?.[1] ?? "";
    const remarks = /\bremarks:"([^"]+)"/.exec(html)?.[1] ?? "";
    const pageSource = /\bsourceName:"((?:[^"\\]|\\.)*)"/.exec(html)?.[1];
    const lineName = sourceLine(rawSource) || (pageSource ? unescapeJs2(pageSource).trim() : "") || "ZIP0";
    const epsStr = eps.map((e) => `${e.name}$${makeToken2({ u: e.url })}`).join("#");
    const vid = rawId2.match(/[?&]id=([^&]+)/)?.[1] ?? rawId2;
    return {
      list: [
        {
          vod_id: vid,
          vod_name: unescapeJs2(title),
          ...pic ? { vod_pic: absUrl3(res.finalUrl, pic) } : {},
          ...remarks ? { vod_remarks: unescapeJs2(remarks) } : {},
          ...year ? { vod_year: unescapeJs2(year) } : {},
          ...area ? { vod_area: unescapeJs2(area) } : {},
          ...actor ? { vod_actor: unescapeJs2(actor) } : {},
          ...director ? { vod_director: unescapeJs2(director) } : {},
          ...desc ? { vod_content: stripTags(desc) } : {},
          vod_play_from: eps.length ? lineName : "",
          vod_play_url: epsStr
        }
      ]
    };
  },
  async play(ctx, tok, _flag) {
    const useCtx = originCtx(ctx);
    const t = readToken(String(tok ?? "").trim());
    const u = String(t?.u ?? "").trim();
    if (!/^https?:\/\//i.test(u)) return errorPlay("ZIP0 播放地址无效");
    return resultForUrl(u, u, originOf3(base(useCtx)) + "/");
  }
};

// src/engine/sites/online/sa-video.ts
var SECRET = "x3t8rvtaescfe38s";
function utf8Encode(input) {
  const out = [];
  for (let i = 0; i < input.length; i += 1) {
    let cp = input.charCodeAt(i);
    if (cp >= 55296 && cp <= 56319 && i + 1 < input.length) {
      const lo = input.charCodeAt(i + 1);
      if (lo >= 56320 && lo <= 57343) {
        cp = 65536 + (cp - 55296 << 10) + (lo - 56320);
        i += 1;
      }
    }
    if (cp < 128) out.push(cp);
    else if (cp < 2048) out.push(192 | cp >> 6, 128 | cp & 63);
    else if (cp < 65536) out.push(224 | cp >> 12, 128 | cp >> 6 & 63, 128 | cp & 63);
    else out.push(240 | cp >> 18, 128 | cp >> 12 & 63, 128 | cp >> 6 & 63, 128 | cp & 63);
  }
  return Uint8Array.from(out);
}
function utf8Decode(bytes) {
  let out = "";
  let i = 0;
  while (i < bytes.length) {
    const b = bytes[i++];
    let cp = 65533;
    if (b < 128) cp = b;
    else if (b >= 192 && b < 224 && i < bytes.length) cp = (b & 31) << 6 | bytes[i++] & 63;
    else if (b >= 224 && b < 240 && i + 1 < bytes.length) cp = (b & 15) << 12 | (bytes[i++] & 63) << 6 | bytes[i++] & 63;
    else if (b >= 240 && i + 2 < bytes.length) cp = (b & 7) << 18 | (bytes[i++] & 63) << 12 | (bytes[i++] & 63) << 6 | bytes[i++] & 63;
    out += String.fromCodePoint(cp);
  }
  return out;
}
var B642 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function b64Encode(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B642[b0 >> 2] + B642[(b0 & 3) << 4 | b1 >> 4];
    out += i + 1 < bytes.length ? B642[(b1 & 15) << 2 | b2 >> 6] : "=";
    out += i + 2 < bytes.length ? B642[b2 & 63] : "=";
  }
  return out;
}
function b64Decode(input) {
  const clean = input.replace(/[^A-Za-z0-9+/]/g, "");
  const out = [];
  for (let i = 0; i < clean.length; i += 4) {
    const n0 = B642.indexOf(clean[i]);
    const n1 = i + 1 < clean.length ? B642.indexOf(clean[i + 1]) : 0;
    const n2 = i + 2 < clean.length ? B642.indexOf(clean[i + 2]) : -1;
    const n3 = i + 3 < clean.length ? B642.indexOf(clean[i + 3]) : -1;
    out.push(n0 << 2 | n1 >> 4);
    if (n2 >= 0) out.push((n1 & 15) << 4 | n2 >> 2);
    if (n2 >= 0 && n3 >= 0) out.push((n2 & 3) << 6 | n3);
  }
  return Uint8Array.from(out);
}
var SHA_K = [
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
];
function rotr(x, n) {
  return x >>> n | x << 32 - n;
}
function sha256(msg) {
  const h = [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225];
  const len = msg.length;
  const total = len + 9 + 63 >> 6 << 6;
  const buf = new Uint8Array(total);
  buf.set(msg);
  buf[len] = 128;
  const bits = len * 8;
  const dv = new DataView(buf.buffer);
  dv.setUint32(total - 8, Math.floor(bits / 4294967296), false);
  dv.setUint32(total - 4, bits >>> 0, false);
  const w = new Array(64);
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = dv.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ w[i - 15] >>> 3;
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ w[i - 2] >>> 10;
      w[i] = w[i - 16] + s0 + w[i - 7] + s1 >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = e & f ^ ~e & g;
      const t1 = hh + S1 + ch + SHA_K[i] + w[i] >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = a & b ^ a & c ^ b & c;
      const t2 = S0 + maj >>> 0;
      hh = g;
      g = f;
      f = e;
      e = d + t1 >>> 0;
      d = c;
      c = b;
      b = a;
      a = t1 + t2 >>> 0;
    }
    h[0] = h[0] + a >>> 0;
    h[1] = h[1] + b >>> 0;
    h[2] = h[2] + c >>> 0;
    h[3] = h[3] + d >>> 0;
    h[4] = h[4] + e >>> 0;
    h[5] = h[5] + f >>> 0;
    h[6] = h[6] + g >>> 0;
    h[7] = h[7] + hh >>> 0;
  }
  const out = new Uint8Array(32);
  const odv = new DataView(out.buffer);
  for (let i = 0; i < 8; i += 1) odv.setUint32(i * 4, h[i], false);
  return out;
}
function hmacSha256(key, msg) {
  const k = new Uint8Array(64);
  k.set(key.length > 64 ? sha256(key) : key);
  const ipad = new Uint8Array(64 + msg.length);
  const opad = new Uint8Array(64 + 32);
  for (let i = 0; i < 64; i += 1) {
    ipad[i] = k[i] ^ 54;
    opad[i] = k[i] ^ 92;
  }
  ipad.set(msg, 64);
  opad.set(sha256(ipad), 64);
  return sha256(opad);
}
function hexToBytes(hex) {
  const out = new Uint8Array(hex.length >> 1);
  for (let i = 0; i < out.length; i += 1) out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}
function sessionKey3(requestId) {
  return hmacSha256(utf8Encode(SECRET), hexToBytes(requestId.replace(/-/g, "")));
}
var SBOX = hexToBytes(
  "637c777bf26b6fc53001672bfed7ab76ca82c97dfa5947f0add4a2af9ca472c0b7fd9326363ff7cc34a5e5f171d8311504c723c31896059a071280e2eb27b27509832c1a1b6e5aa0523bd6b329e32f8453d100ed20fcb15b6acbbe394a4c58cfd0efaafb434d338545f9027f503c9fa851a3408f929d38f5bcb6da2110fff3d2cd0c13ec5f974417c4a77e3d645d197360814fdc222a908846eeb814de5e0bdbe0323a0a4906245cc2d3ac629195e479e7c8376d8dd54ea96c56f4ea657aae08ba78252e1ca6b4c6e8dd741f4bbd8b8a703eb5664803f60e613557b986c11d9ee1f8981169d98e949b1e87e9ce5528df8ca1890dbfe6426841992d0fb054bb16"
);
var INV_SBOX = new Uint8Array(256);
for (let i = 0; i < 256; i += 1) INV_SBOX[SBOX[i]] = i;
var RCON = [0, 1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
function xtime(x) {
  return (x << 1 ^ (x & 128 ? 27 : 0)) & 255;
}
function gmul(a, b) {
  let p = 0;
  let x = a;
  let y = b;
  for (let i = 0; i < 8; i += 1) {
    if (y & 1) p ^= x;
    x = xtime(x);
    y >>= 1;
  }
  return p & 255;
}
function expandKey256(key) {
  const w = new Uint8Array(240);
  w.set(key);
  for (let i = 8; i < 60; i += 1) {
    let t02 = w[(i - 1) * 4], t1 = w[(i - 1) * 4 + 1], t2 = w[(i - 1) * 4 + 2], t3 = w[(i - 1) * 4 + 3];
    if (i % 8 === 0) {
      const tmp = t02;
      t02 = SBOX[t1] ^ RCON[i / 8];
      t1 = SBOX[t2];
      t2 = SBOX[t3];
      t3 = SBOX[tmp];
    } else if (i % 8 === 4) {
      t02 = SBOX[t02];
      t1 = SBOX[t1];
      t2 = SBOX[t2];
      t3 = SBOX[t3];
    }
    w[i * 4] = w[(i - 8) * 4] ^ t02;
    w[i * 4 + 1] = w[(i - 8) * 4 + 1] ^ t1;
    w[i * 4 + 2] = w[(i - 8) * 4 + 2] ^ t2;
    w[i * 4 + 3] = w[(i - 8) * 4 + 3] ^ t3;
  }
  return w;
}
function addRoundKey(s, w, round) {
  for (let i = 0; i < 16; i += 1) s[i] ^= w[round * 16 + i];
}
function invMixColumns(s) {
  for (let c = 0; c < 4; c += 1) {
    const i = c * 4;
    const a0 = s[i], a1 = s[i + 1], a2 = s[i + 2], a3 = s[i + 3];
    s[i] = gmul(a0, 14) ^ gmul(a1, 11) ^ gmul(a2, 13) ^ gmul(a3, 9);
    s[i + 1] = gmul(a0, 9) ^ gmul(a1, 14) ^ gmul(a2, 11) ^ gmul(a3, 13);
    s[i + 2] = gmul(a0, 13) ^ gmul(a1, 9) ^ gmul(a2, 14) ^ gmul(a3, 11);
    s[i + 3] = gmul(a0, 11) ^ gmul(a1, 13) ^ gmul(a2, 9) ^ gmul(a3, 14);
  }
}
function mixColumns(s) {
  for (let c = 0; c < 4; c += 1) {
    const i = c * 4;
    const a0 = s[i], a1 = s[i + 1], a2 = s[i + 2], a3 = s[i + 3];
    s[i] = xtime(a0) ^ xtime(a1) ^ a1 ^ a2 ^ a3;
    s[i + 1] = a0 ^ xtime(a1) ^ xtime(a2) ^ a2 ^ a3;
    s[i + 2] = a0 ^ a1 ^ xtime(a2) ^ xtime(a3) ^ a3;
    s[i + 3] = xtime(a0) ^ a0 ^ a1 ^ a2 ^ xtime(a3);
  }
}
function aesEncryptBlock(block, w) {
  const s = Uint8Array.from(block);
  addRoundKey(s, w, 0);
  for (let round = 1; round <= 14; round += 1) {
    for (let i = 0; i < 16; i += 1) s[i] = SBOX[s[i]];
    const t = Uint8Array.from(s);
    for (let r = 1; r < 4; r += 1) for (let c = 0; c < 4; c += 1) s[r + c * 4] = t[r + (c + r) % 4 * 4];
    if (round !== 14) mixColumns(s);
    addRoundKey(s, w, round);
  }
  return s;
}
function aesDecryptBlock(block, w) {
  const s = Uint8Array.from(block);
  addRoundKey(s, w, 14);
  for (let round = 13; round >= 0; round -= 1) {
    const t = Uint8Array.from(s);
    for (let r = 1; r < 4; r += 1) for (let c = 0; c < 4; c += 1) s[r + c * 4] = t[r + (c + 4 - r) % 4 * 4];
    for (let i = 0; i < 16; i += 1) s[i] = INV_SBOX[s[i]];
    addRoundKey(s, w, round);
    if (round !== 0) invMixColumns(s);
  }
  return s;
}
function aesCbcEncrypt(plain, key, iv) {
  const pad = 16 - plain.length % 16;
  const data = new Uint8Array(plain.length + pad);
  data.set(plain);
  data.fill(pad, plain.length);
  const w = expandKey256(key);
  const out = new Uint8Array(data.length);
  let prev = Uint8Array.from(iv);
  for (let off = 0; off < data.length; off += 16) {
    const blk = new Uint8Array(16);
    for (let i = 0; i < 16; i += 1) blk[i] = data[off + i] ^ prev[i];
    const enc = aesEncryptBlock(blk, w);
    out.set(enc, off);
    prev = enc;
  }
  return out;
}
function aesCbcDecrypt(ct, key, iv) {
  if (ct.length === 0 || ct.length % 16 !== 0) throw new Error("bad ciphertext length");
  const w = expandKey256(key);
  const out = new Uint8Array(ct.length);
  let prev = Uint8Array.from(iv);
  for (let off = 0; off < ct.length; off += 16) {
    const blk = ct.subarray(off, off + 16);
    const dec = aesDecryptBlock(blk, w);
    for (let i = 0; i < 16; i += 1) out[off + i] = dec[i] ^ prev[i];
    prev = blk;
  }
  const pad = out[out.length - 1];
  if (pad < 1 || pad > 16) throw new Error("bad padding");
  return out.subarray(0, out.length - pad);
}
var BitReader = class {
  constructor(data, start) {
    this.data = data;
    this.bitBuf = 0;
    this.bitCnt = 0;
    this.pos = start;
  }
  bits(n) {
    while (this.bitCnt < n) {
      if (this.pos >= this.data.length) throw new Error("deflate truncated");
      this.bitBuf |= this.data[this.pos++] << this.bitCnt;
      this.bitCnt += 8;
    }
    const v = this.bitBuf & (1 << n) - 1;
    this.bitBuf >>>= n;
    this.bitCnt -= n;
    return v;
  }
  align() {
    this.bitBuf = 0;
    this.bitCnt = 0;
  }
  byte() {
    if (this.pos >= this.data.length) throw new Error("deflate truncated");
    return this.data[this.pos++];
  }
};
function buildHuffman(lengths) {
  const maxBits = 15;
  const counts = new Int32Array(maxBits + 1);
  for (const l of lengths) counts[l] += 1;
  counts[0] = 0;
  const offs = new Int32Array(maxBits + 1);
  for (let i = 1; i < maxBits; i += 1) offs[i + 1] = offs[i] + counts[i];
  const symbols = new Int32Array(lengths.length);
  for (let sym = 0; sym < lengths.length; sym += 1) {
    const l = lengths[sym];
    if (l) symbols[offs[l]++] = sym;
  }
  return { counts, symbols };
}
function decodeSymbol(br, h) {
  let code = 0;
  let first = 0;
  let index = 0;
  for (let len = 1; len <= 15; len += 1) {
    code |= br.bits(1);
    const count = h.counts[len];
    if (code - first < count) return h.symbols[index + code - first];
    index += count;
    first = first + count << 1;
    code <<= 1;
  }
  throw new Error("bad huffman code");
}
var LEN_BASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
var LEN_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
var DIST_BASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
var DIST_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
var CL_ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
function inflateRaw(data, start) {
  const br = new BitReader(data, start);
  const out = [];
  let final = 0;
  while (!final) {
    final = br.bits(1);
    const type = br.bits(2);
    if (type === 0) {
      br.align();
      const len = br.byte() | br.byte() << 8;
      br.byte();
      br.byte();
      for (let i = 0; i < len; i += 1) out.push(br.byte());
      continue;
    }
    let lit;
    let dist;
    if (type === 1) {
      const ll = [];
      for (let i = 0; i < 288; i += 1) ll.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8);
      const dl = [];
      for (let i = 0; i < 30; i += 1) dl.push(5);
      lit = buildHuffman(ll);
      dist = buildHuffman(dl);
    } else if (type === 2) {
      const hlit = br.bits(5) + 257;
      const hdist = br.bits(5) + 1;
      const hclen = br.bits(4) + 4;
      const clLens = new Array(19).fill(0);
      for (let i = 0; i < hclen; i += 1) clLens[CL_ORDER[i]] = br.bits(3);
      const cl = buildHuffman(clLens);
      const lens = [];
      while (lens.length < hlit + hdist) {
        const sym = decodeSymbol(br, cl);
        if (sym < 16) lens.push(sym);
        else if (sym === 16) {
          const prev = lens[lens.length - 1] ?? 0;
          const rep = br.bits(2) + 3;
          for (let i = 0; i < rep; i += 1) lens.push(prev);
        } else if (sym === 17) {
          const rep = br.bits(3) + 3;
          for (let i = 0; i < rep; i += 1) lens.push(0);
        } else {
          const rep = br.bits(7) + 11;
          for (let i = 0; i < rep; i += 1) lens.push(0);
        }
      }
      lit = buildHuffman(lens.slice(0, hlit));
      dist = buildHuffman(lens.slice(hlit, hlit + hdist));
    } else {
      throw new Error("bad deflate block type");
    }
    for (; ; ) {
      const sym = decodeSymbol(br, lit);
      if (sym < 256) out.push(sym);
      else if (sym === 256) break;
      else {
        const li = sym - 257;
        const length = LEN_BASE[li] + br.bits(LEN_EXTRA[li]);
        const di = decodeSymbol(br, dist);
        const distance = DIST_BASE[di] + br.bits(DIST_EXTRA[di]);
        for (let i = 0; i < length; i += 1) out.push(out[out.length - distance]);
      }
    }
  }
  return Uint8Array.from(out);
}
function gunzip(data) {
  if (data.length < 18 || data[0] !== 31 || data[1] !== 139) throw new Error("not gzip");
  let pos = 10;
  const flg = data[3];
  if (flg & 4) pos += 2 + (data[pos] | data[pos + 1] << 8);
  if (flg & 8) while (data[pos++] !== 0) ;
  if (flg & 16) while (data[pos++] !== 0) ;
  if (flg & 2) pos += 2;
  return inflateRaw(data, pos);
}
var crcTable = null;
function crc32(data) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n += 1) {
      let c = n;
      for (let k = 0; k < 8; k += 1) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 4294967295;
  for (let i = 0; i < data.length; i += 1) crc = crcTable[(crc ^ data[i]) & 255] ^ crc >>> 8;
  return (crc ^ 4294967295) >>> 0;
}
function gzipStore(data) {
  const parts = [31, 139, 8, 0, 0, 0, 0, 0, 0, 3];
  let off = 0;
  do {
    const len = Math.min(65535, data.length - off);
    const last = off + len >= data.length;
    parts.push(last ? 1 : 0, len & 255, len >> 8 & 255, ~len & 255, ~len >> 8 & 255);
    for (let i = 0; i < len; i += 1) parts.push(data[off + i]);
    off += len;
  } while (off < data.length);
  const crc = crc32(data);
  parts.push(crc & 255, crc >>> 8 & 255, crc >>> 16 & 255, crc >>> 24 & 255);
  parts.push(data.length & 255, data.length >>> 8 & 255, data.length >>> 16 & 255, data.length >>> 24 & 255);
  return Uint8Array.from(parts);
}
function randomUuid2() {
  const b = new Uint8Array(16);
  for (let i = 0; i < 16; i += 1) b[i] = Math.floor(Math.random() * 256);
  b[6] = b[6] & 15 | 64;
  b[8] = b[8] & 63 | 128;
  let h = "";
  for (let i = 0; i < 16; i += 1) {
    h += b[i].toString(16).padStart(2, "0");
    if (i === 3 || i === 5 || i === 7 || i === 9) h += "-";
  }
  return h;
}
function encryptEnvelope(payload, requestId) {
  const key = sessionKey3(requestId);
  const iv = new Uint8Array(16);
  for (let i = 0; i < 16; i += 1) iv[i] = Math.floor(Math.random() * 256);
  const gz = gzipStore(utf8Encode(JSON.stringify(payload)));
  const ct = aesCbcEncrypt(gz, key, iv);
  const all = new Uint8Array(16 + ct.length);
  all.set(iv);
  all.set(ct, 16);
  return b64Encode(all);
}
function decryptEnvelope(b64, requestId) {
  try {
    const raw = b64Decode(b64);
    if (raw.length < 32) return null;
    const key = sessionKey3(requestId);
    const plain = aesCbcDecrypt(raw.subarray(16), key, raw.subarray(0, 16));
    const jsonText = utf8Decode(gunzip(plain));
    return JSON.parse(jsonText);
  } catch {
    return null;
  }
}
async function apiCall(ctx, path3, data) {
  const requestId = randomUuid2();
  const body = encryptEnvelope({ data, token: "", deviceId: "web" }, requestId);
  const origin = originOf3(base(ctx));
  try {
    const res = await fetchText(ctx, path3, {
      method: "POST",
      body,
      referer: origin + "/",
      accept: "application/json, text/plain, */*",
      headers: {
        "Content-Type": "text/plain",
        time: String(Date.now()).slice(0, 11),
        version: "1.0.0",
        deviceType: "web",
        requestId,
        language: "zh-cn",
        Origin: origin
      }
    });
    const payload = decryptEnvelope(res.html.trim(), requestId);
    return payload && payload.status === "y" ? payload : null;
  } catch {
    return null;
  }
}
function categoryLabel(v) {
  if (typeof v === "string") return v.trim();
  const r = asRecord(v);
  if (r) return text(r.name) || text(r.title) || text(r.label) || "";
  if (Array.isArray(v)) return v.map(categoryLabel).filter(Boolean).join("/");
  return "";
}
var saVideoModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const res = await apiCall(ctx, "/api/search/movie", { keywords: kw, page: pageNo });
    if (!res) return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "SA影视搜索接口不可用" };
    const data = asRecord(res.data);
    const rows = Array.isArray(data?.data) ? data.data : [];
    const list = [];
    for (const raw of rows) {
      const r = asRecord(raw);
      if (!r) continue;
      const id = text(r.id);
      const name = stripTags(text(r.name));
      if (!id || !name) continue;
      list.push({
        vod_id: id,
        vod_name: name,
        ...text(r.img) ? { vod_pic: text(r.img) } : {},
        ...categoryLabel(r.category) ? { vod_remarks: categoryLabel(r.category) } : {}
      });
    }
    const lastPage = Number.parseInt(text(data?.last_page), 10);
    return { page: pageNo, pagecount: Number.isFinite(lastPage) && lastPage >= 1 ? lastPage : pageNo, list };
  },
  async detail(ctx, id) {
    const rawId2 = String(id ?? "").trim();
    if (!/^[a-f0-9]{16,32}$/i.test(rawId2)) return { list: [] };
    const res = await apiCall(ctx, "/api/movie/detail", { id: rawId2 });
    if (!res) return { list: [] };
    const d = asRecord(asRecord(res.data)?.data);
    if (!d) return { list: [] };
    const name = stripTags(text(d.name));
    if (!name) return { list: [] };
    const linkGroups = Array.isArray(d.links) ? d.links : [];
    const episodes = [];
    for (const g of linkGroups) {
      const gr = asRecord(g);
      const items2 = Array.isArray(gr?.items) ? gr.items : [];
      for (const it of items2) {
        const ir = asRecord(it);
        const lid = text(ir?.id);
        if (!lid) continue;
        episodes.push({ name: text(ir?.name) || `第${episodes.length + 1}集`, lid });
      }
    }
    if (!episodes.length && text(d.lid)) episodes.push({ name: text(d.name) || "正片", lid: text(d.lid) });
    const playLinks = (Array.isArray(d.play_links) ? d.play_links : []).map((x) => asRecord(x)).filter((x) => !!x && !!text(x.name));
    if (!episodes.length || !playLinks.length) return { list: [] };
    const froms = [];
    const groups = [];
    playLinks.forEach((pl, idx) => {
      froms.push(text(pl.name) || `线路${idx + 1}`);
      groups.push(episodes.map((ep) => `${ep.name}$${makeToken2({ v: rawId2, l: ep.lid, i: idx })}`).join("#"));
    });
    const tags = Array.isArray(d.tags) ? d.tags.map((t) => text(asRecord(t)?.name)).filter(Boolean) : [];
    return {
      list: [
        {
          vod_id: rawId2,
          vod_name: name,
          ...text(d.img) ? { vod_pic: text(d.img) } : {},
          ...text(d.description) ? { vod_content: text(d.description) } : {},
          ...text(d.issue_year) ? { vod_year: text(d.issue_year) } : {},
          ...categoryLabel(d.category) || tags.length ? { vod_remarks: categoryLabel(d.category) || tags[0] } : {},
          ...text(d.director) ? { vod_director: text(d.director) } : {},
          ...text(d.actors) ? { vod_actor: text(d.actors) } : {},
          vod_play_from: froms.join("$$$"),
          vod_play_url: groups.join("$$$")
        }
      ]
    };
  },
  async play(ctx, tok, _flag) {
    const t = readToken(String(tok ?? "").trim());
    if (!t?.v || !t?.l) return errorPlay("SA影视播放令牌无效");
    const res = await apiCall(ctx, "/api/movie/detail", { id: t.v, lid: t.l });
    const d = asRecord(asRecord(res?.data)?.data);
    const links = Array.isArray(d?.play_links) ? d.play_links.map((x) => asRecord(x)) : [];
    const pick = links[Number.isFinite(Number(t.i)) ? Number(t.i) : 0] ?? links[0];
    const path3 = text(pick?.m3u8_url);
    if (!path3) return errorPlay("SA影视未取得播放地址");
    const url = absUrl3(base(ctx), path3);
    return resultForUrl(url, url, originOf3(base(ctx)) + "/");
  }
};

// src/engine/sites/online/kankanya.ts
init_log();
var inner2 = createMacCmsHtmlSite({
  key: "kankanya",
  name: "看看鸭",
  searchPath: "/search/{kw}-------------.html?page={pg}",
  searchLinkRe: /\/detail\/([A-Za-z0-9]+)\.html/i,
  detailPath: "/detail/{id}.html",
  playPath: "/play/{id}-{sid}-{nid}.html"
});
var SESSION_TTL_MS3 = 20 * 60 * 1e3;
var SEARCH_INTERVAL_MS = 3200;
var sessions6 = /* @__PURE__ */ new Map();
var searchGates = /* @__PURE__ */ new Map();
function mergeCookies4(prev, setCookies) {
  if (!setCookies?.length) return prev;
  const pairs = /* @__PURE__ */ new Map();
  for (const part of prev.split("; ").filter(Boolean)) {
    const i = part.indexOf("=");
    if (i > 0) pairs.set(part.slice(0, i), part.slice(i + 1));
  }
  for (const sc of setCookies) {
    const first = sc.split(";")[0]?.trim() ?? "";
    const i = first.indexOf("=");
    if (i > 0) pairs.set(first.slice(0, i), first.slice(i + 1));
  }
  return [...pairs.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}
function parseChallenge3(html) {
  if (!/人机验证|防火墙正在检查|robot\.php/i.test(html)) return null;
  const staticChars = /var\s+staticchars\s*=\s*["']([^"']+)["']/i.exec(html)?.[1] ?? "";
  const tokenRaw = /var\s+token\s*=\s*encrypt\(\s*["']([^"']+)["']\s*\)/i.exec(html)?.[1] ?? "";
  const action = /var\s+url\s*=\s*["']([^"']*robot\.php[^"']*)["']/i.exec(html)?.[1] ?? "/robot.php";
  if (!staticChars || !tokenRaw) return null;
  return { staticChars, tokenRaw, action };
}
function encryptChallenge(raw, staticChars) {
  const host2 = getHost();
  const size = staticChars.length;
  let output = "";
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i] ?? "";
    const pos = staticChars.indexOf(ch);
    const code = pos >= 0 ? staticChars[(pos + 3) % size] ?? ch : ch;
    const left = staticChars[i % size] ?? "";
    const right = staticChars[(i * 7 + 5) % size] ?? "";
    output += left + code + right;
  }
  return host2.crypto.base64Encode(output);
}
function requestHeaders4(ctx, extra = {}) {
  return {
    "User-Agent": UA5,
    "Accept-Language": "zh-CN,zh;q=0.9",
    Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
    ...ctx.site.headers ?? {},
    ...extra
  };
}
function withCookie(ctx, jar) {
  if (!jar) return ctx;
  return {
    ...ctx,
    site: {
      ...ctx.site,
      headers: { ...ctx.site.headers ?? {}, Cookie: jar }
    }
  };
}
async function handshake(ctx, origin, homeUrl) {
  const host2 = getHost();
  const timeoutMs = ctx.site.limits?.timeoutMs ?? 15e3;
  const first = await host2.http({
    url: homeUrl,
    method: "GET",
    headers: requestHeaders4(ctx),
    timeoutMs,
    followRedirect: true,
    responseType: "text",
    charset: "utf-8",
    cancelToken: ctx.cancelToken
  });
  if (first.status < 200 || first.status >= 400 || !first.body.trim()) {
    throw new Error(`看看鸭首页获取失败 status=${first.status}`);
  }
  let jar = mergeCookies4("", first.setCookies);
  let challenge = parseChallenge3(first.body);
  if (!challenge) {
    if (/人机验证|防火墙正在检查/i.test(first.body)) {
      throw new Error("看看鸭人机挑战格式未识别");
    }
    return jar;
  }
  const challengePageUrl = first.url || homeUrl;
  for (let round = 0; round < 2; round += 1) {
    if (!challenge) throw new Error("看看鸭人机挑战未完成");
    const value2 = encryptChallenge(challengePageUrl, challenge.staticChars);
    const token = encryptChallenge(challenge.tokenRaw, challenge.staticChars);
    const body = `value=${encodeURIComponent(value2)}&token=${encodeURIComponent(token)}`;
    const posted = await host2.http({
      url: absUrl3(challengePageUrl || homeUrl, challenge.action),
      method: "POST",
      headers: requestHeaders4(ctx, {
        "Content-Type": "application/x-www-form-urlencoded",
        Origin: origin,
        Referer: challengePageUrl || homeUrl,
        ...jar ? { Cookie: jar } : {}
      }),
      body,
      timeoutMs,
      followRedirect: true,
      responseType: "text",
      charset: "utf-8",
      cancelToken: ctx.cancelToken
    });
    if (posted.status < 200 || posted.status >= 400) {
      throw new Error(`看看鸭人机验证提交失败 status=${posted.status}`);
    }
    jar = mergeCookies4(jar, posted.setCookies);
    if (!/"msg"\s*:\s*"ok"/i.test(posted.body) && !/msg\s*=\s*ok/i.test(posted.body)) {
      throw new Error("看看鸭人机验证返回异常");
    }
    const checked = await host2.http({
      url: homeUrl,
      method: "GET",
      headers: requestHeaders4(ctx, jar ? { Cookie: jar } : {}),
      timeoutMs,
      followRedirect: true,
      responseType: "text",
      charset: "utf-8",
      cancelToken: ctx.cancelToken
    });
    if (checked.status < 200 || checked.status >= 400 || !checked.body.trim()) {
      throw new Error(`看看鸭验证后首页获取失败 status=${checked.status}`);
    }
    jar = mergeCookies4(jar, checked.setCookies);
    challenge = parseChallenge3(checked.body);
    if (!challenge) {
      if (/人机验证|防火墙正在检查/i.test(checked.body)) {
        throw new Error("看看鸭人机挑战格式未识别");
      }
      return jar;
    }
  }
  throw new Error("看看鸭人机验证未通过");
}
async function ensureSession2(ctx) {
  const origin = originOf3(base(ctx));
  if (!origin) throw new Error("看看鸭站点域名为空");
  const now = Date.now();
  const cached2 = sessions6.get(origin);
  if (cached2 && cached2.expiresAt > now) {
    if (cached2.pending) return cached2.pending;
    return cached2.jar;
  }
  if (cached2?.pending) return cached2.pending;
  const homeUrl = `${origin}/`;
  const pending = handshake(ctx, origin, homeUrl).then((jar) => {
    sessions6.set(origin, { jar, expiresAt: Date.now() + SESSION_TTL_MS3 });
    return jar;
  }).catch((e) => {
    sessions6.delete(origin);
    throw e;
  });
  sessions6.set(origin, { jar: "", expiresAt: 0, pending });
  return pending;
}
async function scoped(ctx) {
  return withCookie(ctx, await ensureSession2(ctx));
}
async function withSearchSlot(origin, task) {
  let gate = searchGates.get(origin);
  if (!gate) {
    gate = { tail: Promise.resolve(), lastAt: 0 };
    searchGates.set(origin, gate);
  }
  const previous = gate.tail;
  let release;
  const current = new Promise((resolve) => {
    release = resolve;
  });
  gate.tail = previous.then(() => current);
  await previous;
  try {
    const waitMs = gate.lastAt + SEARCH_INTERVAL_MS - Date.now();
    if (waitMs > 0) {
      await new Promise((resolve) => {
        setTimeout(resolve, waitMs);
      });
    }
    gate.lastAt = Date.now();
    return await task();
  } finally {
    release();
  }
}
var kankanyaModule = {
  async search(ctx, wd, pg) {
    const origin = originOf3(base(ctx));
    const siteCtx = await scoped(ctx);
    return withSearchSlot(origin, () => inner2.search(siteCtx, wd, pg));
  },
  async detail(ctx, id) {
    if (!text(id)) return { list: [] };
    const siteCtx = await scoped(ctx);
    return inner2.detail(siteCtx, id);
  },
  async play(ctx, tok, flag) {
    if (!text(tok)) return inner2.play(ctx, tok, flag);
    const siteCtx = await scoped(ctx);
    return inner2.play(siteCtx, tok, flag);
  }
};

// src/engine/sites/online/czzymovie.ts
init_log();

// src/engine/sites/online/aes128.ts
var SBOX2 = hexToBytes2(
  "637c777bf26b6fc53001672bfed7ab76ca82c97dfa5947f0add4a2af9ca472c0b7fd9326363ff7cc34a5e5f171d8311504c723c31896059a071280e2eb27b27509832c1a1b6e5aa0523bd6b329e32f8453d100ed20fcb15b6acbbe394a4c58cfd0efaafb434d338545f9027f503c9fa851a3408f929d38f5bcb6da2110fff3d2cd0c13ec5f974417c4a77e3d645d197360814fdc222a908846eeb814de5e0bdbe0323a0a4906245cc2d3ac629195e479e7c8376d8dd54ea96c56f4ea657aae08ba78252e1ca6b4c6e8dd741f4bbd8b8a703eb5664803f60e613557b986c11d9ee1f8981169d98e949b1e87e9ce5528df8ca1890dbfe6426841992d0fb054bb16"
);
var INV_SBOX2 = new Uint8Array(256);
for (let i = 0; i < 256; i += 1) INV_SBOX2[SBOX2[i] ?? 0] = i;
var RCON2 = [0, 1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
function hexToBytes2(hex) {
  const out = new Uint8Array(hex.length >> 1);
  for (let i = 0; i < out.length; i += 1) out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}
function utf8Encode2(input) {
  const out = [];
  for (let i = 0; i < input.length; i += 1) {
    let cp = input.charCodeAt(i);
    if (cp >= 55296 && cp <= 56319 && i + 1 < input.length) {
      const lo = input.charCodeAt(i + 1);
      if (lo >= 56320 && lo <= 57343) {
        cp = 65536 + (cp - 55296 << 10) + (lo - 56320);
        i += 1;
      }
    }
    if (cp < 128) out.push(cp);
    else if (cp < 2048) out.push(192 | cp >> 6, 128 | cp & 63);
    else if (cp < 65536) out.push(224 | cp >> 12, 128 | cp >> 6 & 63, 128 | cp & 63);
    else out.push(240 | cp >> 18, 128 | cp >> 12 & 63, 128 | cp >> 6 & 63, 128 | cp & 63);
  }
  return Uint8Array.from(out);
}
function utf8Decode2(bytes) {
  let out = "";
  let i = 0;
  while (i < bytes.length) {
    const b = bytes[i++] ?? 0;
    let cp = 65533;
    if (b < 128) cp = b;
    else if (b >= 192 && b < 224 && i < bytes.length) cp = (b & 31) << 6 | (bytes[i++] ?? 0) & 63;
    else if (b >= 224 && b < 240 && i + 1 < bytes.length) {
      cp = (b & 15) << 12 | ((bytes[i++] ?? 0) & 63) << 6 | (bytes[i++] ?? 0) & 63;
    } else if (b >= 240 && i + 2 < bytes.length) {
      cp = (b & 7) << 18 | ((bytes[i++] ?? 0) & 63) << 12 | ((bytes[i++] ?? 0) & 63) << 6 | (bytes[i++] ?? 0) & 63;
    }
    out += String.fromCodePoint(cp);
  }
  return out;
}
var B643 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function base64Decode(input) {
  const clean = input.replace(/[^A-Za-z0-9+/]/g, "");
  const out = [];
  for (let i = 0; i < clean.length; i += 4) {
    const n0 = B643.indexOf(clean[i] ?? "");
    const n1 = i + 1 < clean.length ? B643.indexOf(clean[i + 1] ?? "") : 0;
    const n2 = i + 2 < clean.length ? B643.indexOf(clean[i + 2] ?? "") : -1;
    const n3 = i + 3 < clean.length ? B643.indexOf(clean[i + 3] ?? "") : -1;
    if (n0 < 0) continue;
    out.push(n0 << 2 | n1 >> 4);
    if (n2 >= 0) out.push((n1 & 15) << 4 | n2 >> 2);
    if (n2 >= 0 && n3 >= 0) out.push((n2 & 3) << 6 | n3);
  }
  return Uint8Array.from(out);
}
function xtime2(x) {
  return (x << 1 ^ (x & 128 ? 27 : 0)) & 255;
}
function gmul2(a, b) {
  let p = 0;
  let x = a;
  let y = b;
  for (let i = 0; i < 8; i += 1) {
    if (y & 1) p ^= x;
    x = xtime2(x);
    y >>= 1;
  }
  return p & 255;
}
function expandKey128(key) {
  const w = new Uint8Array(176);
  w.set(key);
  for (let i = 4; i < 44; i += 1) {
    let t02 = w[(i - 1) * 4] ?? 0;
    let t1 = w[(i - 1) * 4 + 1] ?? 0;
    let t2 = w[(i - 1) * 4 + 2] ?? 0;
    let t3 = w[(i - 1) * 4 + 3] ?? 0;
    if (i % 4 === 0) {
      const tmp = t02;
      t02 = (SBOX2[t1] ?? 0) ^ (RCON2[i / 4] ?? 0);
      t1 = SBOX2[t2] ?? 0;
      t2 = SBOX2[t3] ?? 0;
      t3 = SBOX2[tmp] ?? 0;
    }
    w[i * 4] = (w[(i - 4) * 4] ?? 0) ^ t02;
    w[i * 4 + 1] = (w[(i - 4) * 4 + 1] ?? 0) ^ t1;
    w[i * 4 + 2] = (w[(i - 4) * 4 + 2] ?? 0) ^ t2;
    w[i * 4 + 3] = (w[(i - 4) * 4 + 3] ?? 0) ^ t3;
  }
  return w;
}
function addRoundKey2(s, w, round) {
  for (let i = 0; i < 16; i += 1) s[i] = (s[i] ?? 0) ^ (w[round * 16 + i] ?? 0);
}
function invMixColumns2(s) {
  for (let c = 0; c < 4; c += 1) {
    const i = c * 4;
    const a0 = s[i] ?? 0;
    const a1 = s[i + 1] ?? 0;
    const a2 = s[i + 2] ?? 0;
    const a3 = s[i + 3] ?? 0;
    s[i] = gmul2(a0, 14) ^ gmul2(a1, 11) ^ gmul2(a2, 13) ^ gmul2(a3, 9);
    s[i + 1] = gmul2(a0, 9) ^ gmul2(a1, 14) ^ gmul2(a2, 11) ^ gmul2(a3, 13);
    s[i + 2] = gmul2(a0, 13) ^ gmul2(a1, 9) ^ gmul2(a2, 14) ^ gmul2(a3, 11);
    s[i + 3] = gmul2(a0, 11) ^ gmul2(a1, 13) ^ gmul2(a2, 9) ^ gmul2(a3, 14);
  }
}
function decryptBlock(block, w) {
  const s = Uint8Array.from(block);
  addRoundKey2(s, w, 10);
  for (let round = 9; round >= 0; round -= 1) {
    const t = Uint8Array.from(s);
    for (let r = 1; r < 4; r += 1) for (let c = 0; c < 4; c += 1) s[r + c * 4] = t[r + (c + 4 - r) % 4 * 4] ?? 0;
    for (let i = 0; i < 16; i += 1) s[i] = INV_SBOX2[s[i] ?? 0] ?? 0;
    addRoundKey2(s, w, round);
    if (round !== 0) invMixColumns2(s);
  }
  return s;
}
function aes128CbcDecryptBase64(b64, keyText, ivText) {
  try {
    const ct = base64Decode(b64);
    const key = utf8Encode2(keyText);
    const iv = utf8Encode2(ivText);
    if (ct.length === 0 || ct.length % 16 !== 0 || key.length !== 16 || iv.length !== 16) return "";
    const w = expandKey128(key);
    const out = new Uint8Array(ct.length);
    let prev = iv;
    for (let off = 0; off < ct.length; off += 16) {
      const blk = ct.subarray(off, off + 16);
      const dec = decryptBlock(blk, w);
      for (let i = 0; i < 16; i += 1) out[off + i] = (dec[i] ?? 0) ^ (prev[i] ?? 0);
      prev = blk;
    }
    const pad = out[out.length - 1] ?? 0;
    if (pad < 1 || pad > 16) return "";
    for (let i = out.length - pad; i < out.length; i += 1) if ((out[i] ?? 0) !== pad) return "";
    return utf8Decode2(out.subarray(0, out.length - pad));
  } catch {
    return "";
  }
}

// src/engine/sites/online/czzymovie.ts
async function fetchHtml2(ctx, pathOrUrl, referer) {
  const relay = ctx.site.relay;
  if (!relay?.url) {
    const r = await tryFetchText(ctx, pathOrUrl, referer ? { referer } : void 0);
    return r ? { html: r.html, finalUrl: r.finalUrl } : null;
  }
  const target = /^https?:\/\//i.test(pathOrUrl) ? pathOrUrl : `${base(ctx)}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
  const wrapped = `${relay.url}?u=${encodeURIComponent(target)}`;
  const timeoutMs = Math.max(ctx.site.limits?.timeoutMs ?? 1e4, 15e3);
  try {
    const res = await getHost().http({
      url: wrapped,
      method: "GET",
      headers: {
        "User-Agent": UA5,
        "Accept-Language": "zh-CN,zh;q=0.9",
        Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
        ...referer ? { Referer: referer } : {},
        ...relay.token ? { "X-Relay-Token": relay.token } : {}
      },
      timeoutMs,
      followRedirect: true,
      responseType: "text",
      charset: "utf-8",
      cancelToken: ctx.cancelToken
    });
    if (res.status >= 200 && res.status < 400 && res.body.trim()) return { html: res.body, finalUrl: target };
  } catch {
  }
  return null;
}
function playPathOf(href, pageUrl) {
  const absolute = absUrl3(pageUrl, decodeEntities4(href)).split("#")[0] ?? "";
  const m = /^https?:\/\/[^/?#]+(\/[^#]*)?/i.exec(absolute);
  if (m) return m[1] || "/";
  return absolute.startsWith("/") ? absolute : `/${absolute}`;
}
function decodePart(value2) {
  try {
    return decodeURIComponent(value2.replace(/\+/g, "%20"));
  } catch {
    return value2;
  }
}
function parsePlaylist2(html, pageUrl) {
  const seen = /* @__PURE__ */ new Set();
  const episodes = [];
  const anchorRe = /<a\b[^>]*href=["']([^"']*\/v_play\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const m of html.matchAll(anchorRe)) {
    const path3 = playPathOf(m[1] ?? "", pageUrl);
    if (!path3 || seen.has(path3)) continue;
    seen.add(path3);
    const label = stripTags(m[2] ?? "") || `第${episodes.length + 1}集`;
    episodes.push(`${label}$${makeToken2({ p: path3 })}`);
  }
  if (episodes.length === 0) return { from: "", url: "" };
  return { from: "厂长线路", url: episodes.join("#") };
}
function buildDetail4(html, id, pageUrl) {
  const title = detailTitle2(html) || metaContent3(html, "og:title") || id;
  const picRaw = metaContent3(html, "og:image") || firstImgSrc(html.slice(0, 8e4));
  const content = metaContent3(html, "description") || metaContent3(html, "og:description");
  const remarks = extractRemarks(html);
  const yearRaw = labeledField(html, ["年份", "上映时间", "上映"], ["地区", "类型", "语言", "更新", "集数", "导演", "主演", "简介", "剧情"]);
  const year = /\d{4}/.exec(yearRaw)?.[0] ?? "";
  const area = labeledField(html, ["地区", "国家", "制片地区"], ["类型", "语言", "年份", "更新", "集数", "导演", "主演", "简介", "剧情"]);
  const actor = labeledField(html, ["主演", "演员"], ["导演", "年份", "地区", "类型", "语言", "更新", "集数", "简介", "剧情", "编剧", "豆瓣"]);
  const director = labeledField(html, ["导演"], ["主演", "演员", "年份", "地区", "类型", "语言", "更新", "集数", "简介", "剧情", "编剧"]);
  const playlist = parsePlaylist2(html, pageUrl);
  return {
    vod_id: id,
    vod_name: title,
    ...picRaw ? { vod_pic: absUrl3(pageUrl, picRaw) } : {},
    ...remarks ? { vod_remarks: remarks } : {},
    ...year ? { vod_year: year } : {},
    ...area ? { vod_area: area } : {},
    ...actor ? { vod_actor: actor } : {},
    ...director ? { vod_director: director } : {},
    ...content ? { vod_content: stripTags(content) } : {},
    vod_play_from: playlist.from,
    vod_play_url: playlist.url
  };
}
function mediaFromIframe(html, pageUrl) {
  for (const m of html.matchAll(/<iframe\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)) {
    const src = absUrl3(pageUrl, decodeEntities4(m[1] ?? ""));
    const q = src.indexOf("?");
    if (q < 0) continue;
    for (const pair of src.slice(q + 1).split("#")[0].split("&")) {
      const eq = pair.indexOf("=");
      if (eq < 0) continue;
      if (decodePart(pair.slice(0, eq)).toLowerCase() !== "url") continue;
      const inner3 = decodePart(pair.slice(eq + 1));
      if (/^https?:\/\//i.test(inner3) && mediaFormat(inner3)) return inner3;
    }
  }
  return "";
}
function mediaFromEncryptedConfig(html) {
  for (const sm of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
    const script = sm[1] ?? "";
    if (!/AES\.decrypt/i.test(script)) continue;
    const key = /md5\.enc\.Utf8\.parse\(\s*["']([^"']+)["']\s*\)/i.exec(script)?.[1] ?? "";
    const iv = /var\s+iv\s*=\s*md5\.enc\.Utf8\.parse\(\s*["']?([^)"'\s]+)["']?\s*\)/i.exec(script)?.[1] ?? "";
    if (!key || !iv) continue;
    for (const cm of script.matchAll(/var\s+\w+\s*=\s*["']([A-Za-z0-9+/=]{80,})["']/g)) {
      const plain = aes128CbcDecryptBase64(cm[1] ?? "", key, iv);
      if (!plain) continue;
      const url = /https?:\/\/[^"'\s]+?\.m3u8[^"'\s]*/i.exec(plain)?.[0] ?? "";
      if (url) return url;
    }
  }
  return "";
}
var czzymovieModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const path3 = `/nimasile?q=${encodeURIComponent(kw)}${pageNo > 1 ? `&page=${pageNo}` : ""}`;
    const res = await fetchHtml2(ctx, path3);
    if (!res) return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "厂长资源搜索页获取失败" };
    const list = parseLinkCards(res.html, res.finalUrl, (href) => /\/movie\/(\d+)\.html/i.exec(href)?.[1] ?? null);
    const limit = Math.min(list.length, 5);
    for (let i = 0; i < limit; i += 1) {
      const item = list[i];
      if (!item) continue;
      const probe = await fetchHtml2(ctx, `/movie/${encodeURIComponent(item.vod_id)}.html`);
      if (probe && /\/v_play\//i.test(probe.html)) {
        if (i > 0) {
          const [hit] = list.splice(i, 1);
          if (hit) list.unshift(hit);
        }
        break;
      }
    }
    return { page: pageNo, pagecount: detectPageCount(res.html, pageNo), list };
  },
  async detail(ctx, id) {
    const rawId2 = String(id ?? "").trim();
    if (!/^\d+$/.test(rawId2)) return { list: [] };
    const res = await fetchHtml2(ctx, `/movie/${rawId2}.html`);
    if (!res) return { list: [] };
    return { list: [buildDetail4(res.html, rawId2, res.finalUrl)] };
  },
  async play(ctx, tok, _flag) {
    const raw = String(tok ?? "").trim();
    if (!raw) return errorPlay("缺少播放令牌");
    let path3 = "";
    if (/^https?:\/\//i.test(raw) || raw.startsWith("/")) path3 = raw;
    else {
      const t = readToken(raw);
      path3 = String(t?.p ?? "").trim();
    }
    if (!path3) return errorPlay("播放令牌无效");
    const res = await fetchHtml2(ctx, path3, originOf3(absUrl3(base(ctx), path3)) + "/");
    const pageUrl = res?.finalUrl || absUrl3(base(ctx), path3);
    if (!res) return { parse: 1, url: pageUrl, header: { Referer: originOf3(pageUrl) + "/" } };
    const referer = originOf3(res.finalUrl || pageUrl) + "/";
    const direct = mediaFromIframe(res.html, res.finalUrl || pageUrl) || mediaFromEncryptedConfig(res.html);
    if (direct) return resultForUrl(direct, res.finalUrl || pageUrl, referer);
    return { parse: 1, url: res.finalUrl || pageUrl, header: { Referer: referer } };
  }
};

// src/engine/sites/online/auete.ts
init_log();

// src/engine/sites/online/sseaCaptcha.ts
init_log();
var sessions7 = /* @__PURE__ */ new Map();
function headerIgnoreCase2(headers, name) {
  if (!headers) return "";
  const want = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === want) return v;
  }
  return "";
}
function absorbCookieHeader3(jar, header) {
  for (const part of String(header ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i <= 0) continue;
    const name = part.slice(0, i).trim();
    const value2 = part.slice(i + 1).trim();
    if (name) jar.set(name, value2);
  }
}
function absorbSetCookies4(jar, setCookies) {
  for (const raw of setCookies ?? []) {
    const parts = String(raw ?? "").split(";").map((s) => s.trim()).filter(Boolean);
    const first = parts.shift() ?? "";
    const i = first.indexOf("=");
    if (i <= 0) continue;
    const name = first.slice(0, i).trim();
    const value2 = first.slice(i + 1).trim();
    const expired = parts.some((p) => {
      if (/^max-age\s*=\s*-?\d+$/i.test(p)) return Number(p.split("=")[1]) <= 0;
      if (/^expires\s*=/i.test(p)) {
        const t = Date.parse(p.slice(p.indexOf("=") + 1).trim());
        return Number.isFinite(t) && t <= Date.now();
      }
      return false;
    });
    if (!name) continue;
    if (expired || value2 === "") jar.delete(name);
    else jar.set(name, value2);
  }
}
function formatCookies2(jar) {
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}
function getSession5(ctx, origin) {
  let session = sessions7.get(origin);
  if (!session) {
    const jar = /* @__PURE__ */ new Map();
    absorbCookieHeader3(jar, headerIgnoreCase2(ctx.site.headers, "cookie"));
    session = { cookies: jar, tail: Promise.resolve() };
    sessions7.set(origin, session);
  }
  return session;
}
async function withLock2(session, task) {
  const previous = session.tail;
  let release;
  session.tail = new Promise((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    return await task();
  } finally {
    release();
  }
}
function headersFor(ctx, jar, extra) {
  const headers = {
    "User-Agent": UA5,
    "Accept-Language": "zh-CN,zh;q=0.9",
    Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8"
  };
  for (const [k, v] of Object.entries(ctx.site.headers ?? {})) {
    if (k.toLowerCase() !== "cookie") headers[k] = v;
  }
  for (const [k, v] of Object.entries(extra ?? {})) headers[k] = v;
  if (jar) headers.Cookie = jar;
  return headers;
}
async function requestWithSession(ctx, session, url, opt = {}) {
  const extra = { ...opt.headers ?? {} };
  if (opt.referer) extra.Referer = opt.referer;
  const res = await getHost().http({
    url,
    method: opt.method ?? "GET",
    headers: headersFor(ctx, formatCookies2(session.cookies), extra),
    ...opt.body !== void 0 ? { body: opt.body } : {},
    timeoutMs: opt.timeoutMs ?? ctx.site.limits?.timeoutMs ?? 15e3,
    followRedirect: true,
    responseType: "text",
    charset: "utf-8",
    ...ctx.cancelToken ? { cancelToken: ctx.cancelToken } : {}
  });
  absorbSetCookies4(session.cookies, res.setCookies);
  return res;
}
function responseError(res) {
  const type = res.errorType ? ` type=${res.errorType}` : "";
  const message = res.errorMessage ? ` ${res.errorMessage}` : "";
  return `status=${res.status}${type}${message}`;
}
async function sseaFetch(ctx, url, opt = {}) {
  const origin = originOf3(url);
  if (!origin) throw new Error("sseaFetch 缺少有效站点地址");
  const session = getSession5(ctx, origin);
  const res = await requestWithSession(ctx, session, url, opt);
  if (res.status < 200 || res.status >= 400) {
    throw new Error(`站点请求失败 ${responseError(res)}`);
  }
  return { html: res.body ?? "", finalUrl: res.url || url, status: res.status };
}
function isSseaChallenge(html) {
  const text2 = String(html ?? "");
  return /<title>\s*系统安全验证\s*<\/title>/i.test(text2) || /<form\b[^>]*\bid=["']f_login["'][^>]*>/i.test(text2) && /vdimgck\.php/i.test(text2);
}
function resolveAgainst(baseUrl, ref) {
  const h = decodeEntities4(String(ref ?? "")).trim();
  if (!h) return baseUrl;
  if (/^https?:\/\//i.test(h)) return h;
  const origin = originOf3(baseUrl);
  if (h.startsWith("//")) return (origin.startsWith("http:") ? "http:" : "https:") + h;
  const pathMatch = /^https?:\/\/[^/]+(\/[^?#]*)?/i.exec(baseUrl);
  const path3 = pathMatch?.[1] || "/";
  if (h.startsWith("?")) return origin + path3 + h;
  if (h.startsWith("/")) return origin + h;
  const dir = path3.slice(0, path3.lastIndexOf("/") + 1) || "/";
  return origin + dir + h;
}
function attrOf5(tag, name) {
  const m = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag);
  return decodeEntities4(m?.[1] ?? m?.[2] ?? m?.[3] ?? "").trim();
}
function parseChallengeForm(html, pageUrl) {
  const form = /<form\b([^>]*\bid=["']f_login["'][^>]*)>([\s\S]*?)<\/form>/i.exec(html);
  if (!form) throw new Error("验证码页未找到 f_login 表单");
  const opening = form[0].slice(0, form[0].indexOf(">") + 1);
  const actionRaw = attrOf5(opening, "action") || "?scheckAC=check";
  const body = form[2] ?? "";
  let imagePath = "";
  for (const img of body.matchAll(/<img\b[^>]*>/gi)) {
    const tag = img[0];
    if (/vdimgck/i.test(tag) || /\bid=["']vdimgck["']/i.test(tag)) {
      imagePath = attrOf5(tag, "src");
      if (imagePath) break;
    }
  }
  if (!imagePath) throw new Error("验证码页未找到 vdimgck 图片");
  const hidden = {};
  for (const input of body.matchAll(/<input\b[^>]*>/gi)) {
    const tag = input[0];
    const name = attrOf5(tag, "name");
    const type = attrOf5(tag, "type").toLowerCase();
    if (!name || name === "validate") continue;
    if (type && !["hidden", "text"].includes(type)) continue;
    hidden[name] = attrOf5(tag, "value");
  }
  return { actionUrl: resolveAgainst(pageUrl, actionRaw), imagePath, hidden };
}
function withCacheBuster(url) {
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}get=${Date.now()}${Math.floor(Math.random() * 1e3)}`;
}
function relayEndpoint2(ctx) {
  const relay = ctx.site.ocrRelay ?? ctx.site.relay;
  if (!relay?.url) throw new Error("未配置 OCR 中继（ctx.site.ocrRelay / ctx.site.relay）");
  const raw = relay.url.trim().replace(/\/+$/, "");
  const endpoint = /\/_ocr$/i.test(raw) ? raw : /\/_relay$/i.test(raw) ? raw.replace(/\/_relay$/i, "/_ocr") : `${raw}/_ocr`;
  return { endpoint, ...relay.token ? { token: relay.token } : {} };
}
async function ocrViaRelay3(ctx, imageUrl, cookie) {
  const relay = relayEndpoint2(ctx);
  const query = [
    `u=${encodeURIComponent(imageUrl)}`,
    `c=${encodeURIComponent(cookie)}`,
    `ranges=${encodeURIComponent("0-9")}`
  ].join("&");
  const res = await getHost().http({
    url: `${relay.endpoint}?${query}`,
    method: "GET",
    headers: {
      Accept: "application/json",
      ...relay.token ? { "X-Relay-Token": relay.token } : {}
    },
    timeoutMs: 25e3,
    followRedirect: true,
    responseType: "text",
    charset: "utf-8",
    ...ctx.cancelToken ? { cancelToken: ctx.cancelToken } : {}
  });
  if (res.status < 200 || res.status >= 400) {
    throw new Error(`OCR 中继请求失败 ${responseError(res)}`);
  }
  let parsed;
  try {
    parsed = JSON.parse(res.body ?? "");
  } catch {
    throw new Error("OCR 中继返回非 JSON");
  }
  const obj = parsed && typeof parsed === "object" ? parsed : {};
  if (typeof obj.error === "string" && obj.error) throw new Error(`OCR 中继错误：${obj.error}`);
  const textValue = typeof obj.text === "string" ? obj.text.trim() : "";
  const variants = Array.isArray(obj.variants) ? obj.variants.filter((v) => typeof v === "string").map((v) => v.trim()).filter(Boolean) : [];
  if (!textValue && variants.length === 0) throw new Error("OCR 中继返回空识别结果");
  return { text: textValue, variants };
}
function arithmeticValues(source) {
  const raw = String(source ?? "").replace(/\s+/g, "");
  const out = [];
  for (const m of raw.matchAll(/(\d)([+\-*xX×÷/])(\d)/g)) {
    const a = Number(m[1]);
    const op = m[2] ?? "";
    const b = Number(m[3]);
    let value2 = Number.NaN;
    if (op === "+") value2 = a + b;
    else if (op === "-") value2 = a - b;
    else if (op === "*" || op === "x" || op === "X" || op === "×") value2 = a * b;
    else if (op === "/" || op === "÷") value2 = b !== 0 && a % b === 0 ? a / b : Number.NaN;
    if (Number.isFinite(value2) && value2 >= 0 && Number.isInteger(value2)) out.push(String(value2));
  }
  return out;
}
function captchaCandidates(ocr) {
  const all = [ocr.text, ...ocr.variants].map((v) => String(v ?? "").trim()).filter(Boolean);
  const solved = all.flatMap(arithmeticValues);
  const plain = all.filter((v) => /^[0-9A-Za-z]{1,8}$/.test(v));
  return [.../* @__PURE__ */ new Set([...solved, ...plain])].slice(0, 6);
}
async function searchWithSseaCaptcha(ctx, url, keyword) {
  const origin = originOf3(url);
  if (!origin) throw new Error("搜索地址无效");
  const session = getSession5(ctx, origin);
  return withLock2(session, async () => {
    const first = await requestWithSession(ctx, session, url, { referer: `${origin}/` });
    if (first.status < 200 || first.status >= 400) {
      throw new Error(`搜索页获取失败 ${responseError(first)}`);
    }
    let html = first.body ?? "";
    let finalUrl = first.url || url;
    if (!isSseaChallenge(html)) return { html, finalUrl };
    const form = parseChallengeForm(html, finalUrl);
    relayEndpoint2(ctx);
    const hidden = { ...form.hidden };
    if (!hidden.searchword) hidden.searchword = keyword;
    const hiddenPairs = Object.entries(hidden).map(
      ([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`
    );
    let lastDetail = "";
    for (let round = 1; round <= 3; round += 1) {
      let ocr;
      try {
        const imageUrl = withCacheBuster(resolveAgainst(finalUrl, form.imagePath));
        ocr = await ocrViaRelay3(ctx, imageUrl, formatCookies2(session.cookies));
      } catch (e) {
        lastDetail = e instanceof Error ? e.message : String(e);
        continue;
      }
      const candidates = captchaCandidates(ocr);
      lastDetail = `${ocr.text || "?"} -> ${candidates.join("/") || "无可用候选"}`;
      for (const code of candidates) {
        const body = [`validate=${encodeURIComponent(code)}`, ...hiddenPairs].join("&");
        let verified;
        try {
          verified = await requestWithSession(ctx, session, form.actionUrl, {
            method: "POST",
            body,
            referer: finalUrl,
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              Origin: origin
            }
          });
        } catch (e) {
          lastDetail = e instanceof Error ? e.message : String(e);
          break;
        }
        const passed = verified.status >= 200 && verified.status < 400 && verified.body.trim().length > 100 && !isSseaChallenge(verified.body);
        if (passed) {
          return { html: verified.body, finalUrl: verified.url || form.actionUrl };
        }
      }
    }
    throw new Error(`系统安全验证未通过（已尝试 3 轮；${lastDetail}）`);
  });
}

// src/engine/sites/online/auete.ts
function siteOrigin(ctx) {
  return originOf3(base(ctx));
}
function cleanTitle3(input) {
  return String(input ?? "").replace(/^《+/, "").replace(/》+$/, "").replace(/\s+/g, " ").trim();
}
function cleanLabel(input) {
  return String(input ?? "").replace(/[$#]/g, " ").replace(/\s+/g, " ").trim();
}
function isDetailPath(path3) {
  if (!path3.startsWith("/") || path3.startsWith("//") || path3.includes("..")) return false;
  if (/\/index\.html?(?:[?#]|$)/i.test(path3)) return false;
  return path3.split("/").filter(Boolean).length >= 2;
}
function parseSearchList(html, pageUrl) {
  const scope = /<ul\b[^>]*class=["'][^"']*\bthreadlist\b[^"']*["'][^>]*>([\s\S]*?)<\/ul>/i.exec(html)?.[1] ?? html;
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of scope.matchAll(/<li\b[^>]*\bdata-href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/li>/gi)) {
    const href = decodeEntities4(m[1] ?? "").trim();
    if (!isDetailPath(href) || seen.has(href)) continue;
    const body = m[2] ?? "";
    const rawTitle = /<h2\b[^>]*>[\s\S]*?<a\b[^>]*\btitle=["']([^"']+)["']/i.exec(body)?.[1] ?? /<a\b[^>]*\btitle=["']([^"']+)["']/i.exec(body)?.[1] ?? /<img\b[^>]*\balt=["']([^"']+)["']/i.exec(body)?.[1] ?? stripTags(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i.exec(body)?.[1] ?? "");
    const title = cleanTitle3(decodeEntities4(rawTitle));
    if (!title) continue;
    const pic = firstImgSrc(body);
    const remarks = stripTags(
      /<span\b[^>]*class=["'][^"']*\bhdtag\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i.exec(body)?.[1] ?? ""
    );
    seen.add(href);
    out.push({
      vod_id: href,
      vod_name: title.slice(0, 120),
      ...pic ? { vod_pic: absUrl3(pageUrl, pic) } : {},
      ...remarks ? { vod_remarks: remarks.slice(0, 30) } : {}
    });
  }
  return out;
}
function parsePlaylist3(html, pageUrl) {
  const starts = [];
  for (const m of html.matchAll(/<div\b[^>]*class=["'][^"']*\bplay-card\b[^"']*["'][^>]*>/gi)) {
    starts.push(m.index ?? 0);
  }
  const groups = /* @__PURE__ */ new Map();
  for (let i = 0; i < starts.length; i += 1) {
    const start = starts[i] ?? 0;
    const end = i + 1 < starts.length ? starts[i + 1] ?? html.length : Math.min(html.length, start + 8e4);
    const block = html.slice(start, end);
    const lineTitle = stripTags(
      /<div\b[^>]*class=["'][^"']*card-header[^"']*["'][^>]*>[\s\S]*?<b>([\s\S]*?)<\/b>/i.exec(block)?.[1] ?? ""
    );
    const lineName = cleanLabel(
      lineTitle.replace(/^《[^》]*》\s*/, "").replace(/^『[^』]*』\s*/, "").trim()
    ).slice(0, 30) || `线路${i + 1}`;
    for (const m of block.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      const attrs = m[1] ?? "";
      const hrefRaw = /\bhref=["']([^"']+)["']/i.exec(attrs)?.[1] ?? "";
      const href = decodeEntities4(hrefRaw).trim();
      const mm = /\/play-(\d+)-(\d+)\.html(?:[?#]|$)/i.exec(href);
      if (!mm) continue;
      const sid = mm[1] ?? "";
      const nid = mm[2] ?? "";
      if (!sid || !nid) continue;
      const titleAttr = /\btitle=["']([^"']+)["']/i.exec(attrs)?.[1] ?? "";
      const epName = cleanLabel(stripTags(decodeEntities4(titleAttr) || stripTags(m[2] ?? ""))) || `第${nid}集`;
      const absolute = absUrl3(pageUrl, href);
      const path3 = /^https?:\/\/[^/]+(\/.*)$/i.exec(absolute)?.[1] ?? href;
      let group = groups.get(sid);
      if (!group) {
        group = { name: lineName, eps: /* @__PURE__ */ new Map() };
        groups.set(sid, group);
      }
      if (!group.eps.has(nid)) group.eps.set(nid, { name: epName.slice(0, 40), path: path3 });
    }
  }
  const fromNames = [];
  const urlGroups = [];
  for (const group of groups.values()) {
    if (group.eps.size === 0) continue;
    fromNames.push(group.name);
    const eps = [...group.eps.entries()].sort((a, b) => Number(a[0]) - Number(b[0]));
    const rows = eps.map(([, ep]) => `${ep.name}$${makeToken2({ u: ep.path })}`);
    urlGroups.push(rows.join("#"));
  }
  return { from: fromNames.join("$$$"), url: urlGroups.join("$$$") };
}
function buildDetail5(html, id, pageUrl) {
  const title = cleanTitle3(metaContent3(html, "og:title")) || cleanTitle3(detailTitle2(html)) || "Auete 影视";
  const picRaw = metaContent3(html, "og:image") || firstImgSrc(html.slice(0, 8e4));
  const content = metaContent3(html, "og:description") || metaContent3(html, "description");
  const area = metaContent3(html, "og:video:area");
  const actor = metaContent3(html, "og:video:actor");
  const director = metaContent3(html, "og:video:director");
  const year = stripTags(
    /<span\b[^>]*class=["'][^"']*badge-time[^"']*["'][^>]*>[\s\S]*?<\/i>\s*([\s\S]*?)<\/span>/i.exec(html)?.[1] ?? ""
  ) || /上映年份[^<]*<\/span>\s*<b>\s*(\d{4})/i.exec(html)?.[1] || "";
  const remarks = stripTags(
    /<div\b[^>]*class=["'][^"']*detail-status[^"']*["'][^>]*>[\s\S]*?<b\b[^>]*class=["'][^"']*value[^"']*["'][^>]*>([\s\S]*?)<\/b>/i.exec(html)?.[1] ?? ""
  );
  const playlist = parsePlaylist3(html, pageUrl);
  return {
    vod_id: id,
    vod_name: title.slice(0, 120),
    ...picRaw ? { vod_pic: absUrl3(pageUrl, picRaw) } : {},
    ...remarks ? { vod_remarks: remarks.slice(0, 30) } : {},
    ...year ? { vod_year: year.trim().slice(0, 20) } : {},
    ...area ? { vod_area: area.slice(0, 40) } : {},
    ...actor ? { vod_actor: actor.slice(0, 200) } : {},
    ...director ? { vod_director: director.slice(0, 80) } : {},
    ...content ? { vod_content: stripTags(content).slice(0, 2e3) } : {},
    vod_play_from: playlist.from,
    vod_play_url: playlist.url
  };
}
function decodeJsString(input) {
  return input.replace(/\\u002f/gi, "/").replace(/\\\//g, "/").replace(/\\u003a/gi, ":").replace(/\\u003d/gi, "=").replace(/\\u0026/gi, "&").replace(/\\x2f/gi, "/").replace(/\\\\/g, "\\");
}
function extractNowUrl(html) {
  const encoded = /var\s+now\s*=\s*base64decode\(\s*["']([^"']+)["']\s*\)/i.exec(html)?.[1];
  if (encoded) {
    try {
      const decoded = decodeJsString(getHost().crypto.base64Decode(encoded.trim()).trim());
      if (/^https?:\/\//i.test(decoded)) return decoded;
    } catch {
    }
  }
  const plain = /var\s+now\s*=\s*["']([^"']+)["']/i.exec(html)?.[1] ?? "";
  return /^https?:\/\//i.test(plain) ? decodeJsString(plain) : "";
}
function normalizeDetailPath2(id) {
  let path3 = text(id);
  const abs = /^https?:\/\/[^/]+(\/.*)$/i.exec(path3);
  if (abs?.[1]) path3 = abs[1];
  if (!path3.startsWith("/")) path3 = `/${path3}`;
  if (!path3.endsWith("/")) path3 = `${path3}/`;
  return isDetailPath(path3) ? path3 : "";
}
var aueteModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const origin = siteOrigin(ctx);
    if (!origin) {
      return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "Auete影视站点域名为空" };
    }
    const url = `${origin}/search.php?searchword=${encodeURIComponent(kw)}${pageNo > 1 ? `&page=${pageNo}` : ""}`;
    try {
      const res = await searchWithSseaCaptcha(ctx, url, kw);
      const list = parseSearchList(res.html, res.finalUrl);
      const totalPages = /共\s*(\d+)\s*页/.exec(res.html)?.[1];
      const pagecount = totalPages ? Math.max(pageNo, Math.min(200, Number(totalPages))) : pageNo;
      return { page: pageNo, pagecount, list };
    } catch (e) {
      return {
        page: pageNo,
        pagecount: pageNo,
        list: [],
        error_code: "SITE_UNAVAILABLE",
        message: `Auete影视搜索失败：${e instanceof Error ? e.message : String(e)}`
      };
    }
  },
  async detail(ctx, id) {
    const origin = siteOrigin(ctx);
    const path3 = normalizeDetailPath2(id);
    if (!origin || !path3) return { list: [] };
    const url = `${origin}${path3}`;
    try {
      const res = await sseaFetch(ctx, url, { referer: `${origin}/` });
      return { list: [buildDetail5(res.html, path3, res.finalUrl)] };
    } catch {
      return { list: [] };
    }
  },
  async play(ctx, tok, _flag) {
    const raw = text(tok);
    if (!raw) return errorPlay("Auete影视播放令牌为空");
    const origin = siteOrigin(ctx);
    if (!origin) return errorPlay("Auete影视站点域名为空");
    let url = "";
    if (/^https?:\/\//i.test(raw)) url = raw;
    else if (raw.startsWith("/")) url = absUrl3(`${origin}/`, raw);
    else {
      const parsed = readToken(raw);
      const path3 = text(parsed?.u);
      if (path3) url = /^https?:\/\//i.test(path3) ? path3 : absUrl3(`${origin}/`, path3);
    }
    if (!/^https?:\/\//i.test(url)) return errorPlay("Auete影视播放地址无效");
    const pageUrl = url;
    try {
      const res = await sseaFetch(ctx, pageUrl, { referer: `${origin}/` });
      const mediaUrl = extractNowUrl(res.html);
      if (mediaUrl) return resultForUrl(mediaUrl, res.finalUrl || pageUrl, `${origin}/`);
      return {
        parse: 1,
        url: res.finalUrl || pageUrl,
        header: { Referer: `${origin}/` }
      };
    } catch (e) {
      return errorPlay(`Auete影视取播放页失败：${e instanceof Error ? e.message : String(e)}`);
    }
  }
};

// src/engine/sites/online/guangsu.ts
init_log();
function siteOrigin2(ctx) {
  return originOf3(base(ctx));
}
function attr2(tag, name) {
  const m = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag);
  return decodeEntities4(m?.[1] ?? m?.[2] ?? m?.[3] ?? "").trim();
}
function normalizeId(raw) {
  const s = text(raw);
  if (/^\d+$/.test(s)) return s;
  const pathHit = /\/detail\/\?(\d+)\.html/i.exec(s)?.[1];
  if (pathHit) return pathHit;
  const loose = /detail[^0-9]{0,20}(\d+)\.html/i.exec(s)?.[1];
  return loose ?? "";
}
function cleanLabel2(input) {
  return String(input ?? "").replace(/[$#]/g, " ").replace(/\s+/g, " ").trim();
}
function stripComments(input) {
  return String(input ?? "").replace(/<!--[\s\S]*?-->/g, " ");
}
function cleanRemark(input) {
  return stripTags(input).replace(/\{\$[^}]*\}/g, " ").replace(/\s+/g, " ").trim();
}
function hdtagText(html) {
  const visible = stripComments(html);
  for (const m of visible.matchAll(/<button\b[^>]*\bhdtag\b[^>]*>([\s\S]*?)<\/button>/gi)) {
    const remark = cleanRemark(m[1] ?? "");
    if (remark) return remark;
  }
  return "";
}
function parseSearchList2(html, pageUrl) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of html.matchAll(/<a\b([^>]*\bitem-link\b[^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attrs = m[1] ?? "";
    const inner3 = m[2] ?? "";
    const href = attr2(attrs, "href");
    const id = /\/detail\/\?(\d+)\.html/i.exec(href)?.[1] ?? "";
    if (!id || seen.has(id)) continue;
    const title = decodeEntities4(attr2(attrs, "title") || attr2(/<img\b[^>]*>/i.exec(inner3)?.[0] ?? "", "alt")).trim();
    if (!title) continue;
    const picRaw = firstImgSrc(inner3);
    const remarks = hdtagText(inner3);
    seen.add(id);
    out.push({
      vod_id: id,
      vod_name: title.slice(0, 120),
      ...picRaw ? { vod_pic: absUrl3(pageUrl, picRaw) } : {},
      ...remarks ? { vod_remarks: remarks.slice(0, 30) } : {}
    });
  }
  return out;
}
function pageCountFromTail(html, pageNo) {
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    if (!/尾页/.test(stripTags(m[2] ?? ""))) continue;
    const href = attr2(m[1] ?? "", "href");
    const p = /[?&]page=(\d+)/i.exec(href)?.[1];
    if (p) return Math.max(pageNo, Math.min(200, Number(p)));
  }
  return pageNo;
}
function infoField(html, label) {
  const re = new RegExp(
    `<span\\b[^>]*class=["'][^"']*info-label[^"']*["'][^>]*>\\s*${escapeRe(label)}\\s*</span>[\\s\\S]{0,500}?<li\\b[^>]*class=["'][^"']*li_r[^"']*["'][^>]*>([\\s\\S]*?)</li>`,
    "i"
  );
  const m = re.exec(html);
  return m?.[1] ? stripTags(m[1]) : "";
}
function parsePlaylist4(html, pageUrl) {
  const fromNames = [];
  const urlGroups = [];
  const panelRe = /<div\b[^>]*class=["'][^"']*\bpanel-heading\b[^"']*["'][^>]*>([\s\S]*?)<\/div>\s*<ul\b[^>]*class=["'][^"']*\bdslist-group\b[^"']*["'][^>]*>([\s\S]*?)<\/ul>/gi;
  for (const panel of html.matchAll(panelRe)) {
    let lineName = cleanLabel2(
      stripTags(panel[1] ?? "").replace(/^《[^》]*》\s*[-—]?\s*/, "").replace(/\s*[-—]?\s*如果不能播放[\s\S]*$/, "").trim()
    ).slice(0, 30);
    if (!lineName) lineName = `线路${fromNames.length + 1}`;
    const bySid = /* @__PURE__ */ new Map();
    for (const m of (panel[2] ?? "").matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      const attrs = m[1] ?? "";
      const href = attr2(attrs, "href");
      const mm = /\/video\/\?(\d+)-(\d+)-(\d+)\.html(?:[?#]|$)/i.exec(href);
      if (!mm) continue;
      const sid = mm[2] ?? "";
      const nid = mm[3] ?? "";
      if (!sid || !nid) continue;
      const epName = cleanLabel2(attr2(attrs, "title") || stripTags(m[2] ?? "")) || `第${nid}集`;
      const absolute = absUrl3(pageUrl, href);
      const path3 = /^https?:\/\/[^/]+\/(.*)$/i.exec(absolute)?.[1] ?? href;
      let eps = bySid.get(sid);
      if (!eps) {
        eps = /* @__PURE__ */ new Map();
        bySid.set(sid, eps);
      }
      if (!eps.has(nid)) eps.set(nid, { name: epName.slice(0, 40), path: `/${path3.replace(/^\/+/, "")}` });
    }
    for (const [sid, eps] of bySid) {
      if (eps.size === 0) continue;
      const label = bySid.size > 1 ? `${lineName}${sid}` : lineName;
      fromNames.push(label);
      const rows = [...eps.entries()].sort((a, b) => Number(a[0]) - Number(b[0])).map(([, ep]) => `${ep.name}$${makeToken2({ u: ep.path })}`);
      urlGroups.push(rows.join("#"));
    }
  }
  return { from: fromNames.join("$$$"), url: urlGroups.join("$$$") };
}
function buildDetail6(html, id, pageUrl) {
  const h1Raw = /<h1\b[^>]*class=["'][^"']*movie-title[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1] ?? /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1] ?? "";
  const title = stripTags(h1Raw).replace(/\s*[（(]\d{4}[）)]\s*$/, "").trim() || stripTags(/<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "").split(/[_\-|]/)[0]?.trim() || "光速影视";
  let picRaw = "";
  for (const img of html.matchAll(/<img\b[^>]*>/gi)) {
    if (/\bimg-thumbnail\b/i.test(img[0])) {
      picRaw = attr2(img[0], "src") || attr2(img[0], "data-src");
      if (picRaw) break;
    }
  }
  if (!picRaw) picRaw = firstImgSrc(html.slice(0, 8e4));
  const summaryRaw = /<p\b[^>]*class=["'][^"']*\bsummary\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i.exec(html)?.[1];
  const content = summaryRaw ? stripTags(summaryRaw) : metaContent3(html, "description");
  const remarks = hdtagText(html) || cleanRemark(infoField(html, "更新状态"));
  const year = infoField(html, "年份") || /<span\b[^>]*class=["'][^"']*movie-year[^"']*["'][^>]*>[\s\S]*?(\d{4})/i.exec(html)?.[1] || "";
  const area = infoField(html, "地区") || infoField(html, "国家") || infoField(html, "制片地区");
  const actor = infoField(html, "主演") || infoField(html, "演员");
  const director = infoField(html, "导演");
  const playlist = parsePlaylist4(html, pageUrl);
  const hasDslist = /\bdslist-group\b/i.test(stripComments(html));
  const oldTemplateDead = !(playlist.from && playlist.url) && !hasDslist;
  const remarksOut = oldTemplateDead ? remarks ? `${remarks}（旧模板线路失效）` : "旧模板线路失效" : remarks;
  return {
    vod_id: id,
    vod_name: title.slice(0, 120),
    ...picRaw ? { vod_pic: absUrl3(pageUrl, picRaw) } : {},
    ...remarksOut ? { vod_remarks: remarksOut.slice(0, 30) } : {},
    ...year ? { vod_year: year.slice(0, 20) } : {},
    ...area ? { vod_area: area.slice(0, 40) } : {},
    ...actor ? { vod_actor: actor.slice(0, 200) } : {},
    ...director ? { vod_director: director.slice(0, 80) } : {},
    ...content ? { vod_content: content.slice(0, 2e3) } : {},
    vod_play_from: playlist.from,
    vod_play_url: playlist.url
  };
}
function decodeJsString2(input) {
  return input.replace(/\\u002f/gi, "/").replace(/\\\//g, "/").replace(/\\u003a/gi, ":").replace(/\\u003d/gi, "=").replace(/\\u0026/gi, "&").replace(/\\x2f/gi, "/").replace(/\\\\/g, "\\");
}
function extractNowUrl2(html) {
  const encoded = /var\s+now\s*=\s*base64decode\(\s*["']([^"']+)["']\s*\)/i.exec(html)?.[1];
  if (encoded) {
    try {
      const decoded = decodeJsString2(getHost().crypto.base64Decode(encoded.trim()).trim());
      if (/^https?:\/\//i.test(decoded)) return decoded;
    } catch {
    }
  }
  const plain = /var\s+now\s*=\s*["']([^"']+)["']/i.exec(html)?.[1] ?? "";
  return /^https?:\/\//i.test(plain) ? decodeJsString2(plain) : "";
}
function extractMainUrl(html) {
  const m = /var\s+main\s*=\s*["']((?:\\.|[^"'])*)["']/i.exec(html);
  return m?.[1] ? decodeJsString2(m[1]).trim() : "";
}
var guangsuModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const origin = siteOrigin2(ctx);
    if (!origin) {
      return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "光速影视站点域名为空" };
    }
    const url = `${origin}/search.php?searchword=${encodeURIComponent(kw)}${pageNo > 1 ? `&page=${pageNo}` : ""}`;
    try {
      const res = await searchWithSseaCaptcha(ctx, url, kw);
      const list = parseSearchList2(res.html, res.finalUrl);
      return { page: pageNo, pagecount: pageCountFromTail(res.html, pageNo), list };
    } catch (e) {
      return {
        page: pageNo,
        pagecount: pageNo,
        list: [],
        error_code: "SITE_UNAVAILABLE",
        message: `光速影视搜索失败：${e instanceof Error ? e.message : String(e)}`
      };
    }
  },
  async detail(ctx, id) {
    const origin = siteOrigin2(ctx);
    const vid = normalizeId(id);
    if (!origin || !vid) return { list: [] };
    const url = `${origin}/detail/?${vid}.html`;
    try {
      const res = await sseaFetch(ctx, url, { referer: `${origin}/` });
      return { list: [buildDetail6(res.html, vid, res.finalUrl)] };
    } catch {
      return { list: [] };
    }
  },
  async play(ctx, tok, _flag) {
    const raw = text(tok);
    if (!raw) return errorPlay("光速影视播放令牌为空");
    const origin = siteOrigin2(ctx);
    if (!origin) return errorPlay("光速影视站点域名为空");
    let pageUrl = "";
    if (/^https?:\/\//i.test(raw)) pageUrl = raw;
    else if (raw.startsWith("/")) pageUrl = absUrl3(`${origin}/`, raw);
    else {
      const parsed = readToken(raw);
      const path3 = text(parsed?.u);
      if (path3) pageUrl = /^https?:\/\//i.test(path3) ? path3 : absUrl3(`${origin}/`, path3);
    }
    if (!/^https?:\/\//i.test(pageUrl)) return errorPlay("光速影视播放地址无效");
    try {
      const video = await sseaFetch(ctx, pageUrl, { referer: `${origin}/` });
      const nowUrl = extractNowUrl2(video.html);
      if (!nowUrl) {
        return { parse: 1, url: video.finalUrl || pageUrl, header: { Referer: `${origin}/` } };
      }
      const nowResult = resultForUrl(nowUrl, nowUrl, `${origin}/`);
      if (nowResult.parse === 0) return nowResult;
      try {
        const share = await sseaFetch(ctx, nowUrl, { referer: pageUrl });
        const main = extractMainUrl(share.html);
        if (main) {
          const mediaUrl = absUrl3(share.finalUrl || nowUrl, main);
          if (/^https?:\/\//i.test(mediaUrl)) {
            return resultForUrl(mediaUrl, share.finalUrl || nowUrl, share.finalUrl || nowUrl);
          }
        }
        return {
          parse: 1,
          url: share.finalUrl || nowUrl,
          header: { Referer: pageUrl }
        };
      } catch {
        return {
          parse: 1,
          url: video.finalUrl || pageUrl,
          header: { Referer: `${origin}/` }
        };
      }
    } catch (e) {
      return errorPlay(`光速影视取播放页失败：${e instanceof Error ? e.message : String(e)}`);
    }
  }
};

// src/engine/sites/online/yxxq.ts
init_log();
var MIRRORS = ["https://www.yxxq53.cc", "https://www.yxxq65.cc"];
var preferred = { index: 0 };
function asObject3(v) {
  return v && typeof v === "object" && !Array.isArray(v) ? v : null;
}
async function relayGet(ctx, target, referer) {
  const relay = ctx.site.relay;
  if (!relay?.url) {
    const r = await tryFetchText(ctx, target, { referer });
    return r?.html ?? "";
  }
  const timeoutMs = Math.max(ctx.site.limits?.timeoutMs ?? 1e4, 15e3);
  try {
    const res = await getHost().http({
      url: `${relay.url}?u=${encodeURIComponent(target)}`,
      method: "GET",
      headers: {
        "User-Agent": UA5,
        "Accept-Language": "zh-CN,zh;q=0.9",
        Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
        Referer: referer,
        ...relay.token ? { "X-Relay-Token": relay.token } : {}
      },
      timeoutMs,
      followRedirect: true,
      responseType: "text",
      charset: "utf-8",
      cancelToken: ctx.cancelToken
    });
    if (res.status >= 200 && res.status < 400 && res.body.trim()) return res.body;
  } catch {
  }
  return "";
}
async function getHtml(ctx, pathOrUrl, referer = "") {
  const order = MIRRORS.map((_, i) => (preferred.index + i) % MIRRORS.length);
  for (const i of order) {
    const origin = MIRRORS[i] ?? MIRRORS[0];
    const target = /^https?:\/\//i.test(pathOrUrl) ? pathOrUrl : `${origin}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
    const html = await relayGet(ctx, target, referer || `${origin}/`);
    if (html) {
      preferred.index = i;
      return { html, finalUrl: target, origin };
    }
  }
  return null;
}
async function postJson3(ctx, origin, path3, payload, referer) {
  const timeoutMs = Math.max(ctx.site.limits?.timeoutMs ?? 1e4, 15e3);
  try {
    const res = await getHost().http({
      url: `${origin}${path3}`,
      method: "POST",
      headers: {
        "User-Agent": UA5,
        "Accept-Language": "zh-CN,zh;q=0.9",
        Accept: "application/json, text/plain, */*",
        "Content-Type": "application/json",
        Origin: origin,
        Referer: referer
      },
      body: JSON.stringify(payload),
      timeoutMs,
      followRedirect: true,
      responseType: "text",
      charset: "utf-8",
      cancelToken: ctx.cancelToken
    });
    if (res.status < 200 || res.status >= 400 || !res.body.trim()) return null;
    const j = parseJson9(res.body);
    return asObject3(j);
  } catch {
    return null;
  }
}
function parseSearchCards5(html, pageUrl) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const articleRe = /<article\b[^>]*class=["'][^"']*module-card-item[^"']*["'][^>]*>([\s\S]*?)<\/article>/gi;
  for (const m of html.matchAll(articleRe)) {
    const block = m[1] ?? "";
    const href = /href=["'](\/v\/[^"']+\.html)["']/i.exec(block)?.[1] ?? "";
    if (!href || seen.has(href)) continue;
    seen.add(href);
    const title = stripTags(/<div[^>]*class=["'][^"']*module-card-item-title[^"']*["'][^>]*>[\s\S]*?<a\b[^>]*>([\s\S]*?)<\/a>/i.exec(block)?.[1] ?? "") || stripTags(/<img\b[^>]*\balt=["']([^"']*)["']/i.exec(block)?.[1] ?? "");
    if (!title) continue;
    const pic = firstImgSrc(block);
    const remark = stripTags(/<div[^>]*class=["'][^"']*module-poster-item-sub[^"']*["'][^>]*>([\s\S]*?)<\/div>/i.exec(block)?.[1] ?? "");
    out.push({
      vod_id: href,
      vod_name: title,
      ...pic ? { vod_pic: absUrl3(pageUrl, pic) } : {},
      ...remark ? { vod_remarks: remark } : {}
    });
  }
  if (out.length > 0) return out;
  return parseCardsFallback(html, pageUrl);
}
function parseCardsFallback(html, pageUrl) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const m of html.matchAll(/<a\b[^>]*href=["'](\/v\/(\d+)-[^"']+\.html)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = m[1] ?? "";
    if (seen.has(href)) continue;
    const title = stripTags(m[3] ?? "");
    if (!title) continue;
    seen.add(href);
    out.push({ vod_id: href, vod_name: title, ...firstImgSrc(m[3] ?? "") ? { vod_pic: absUrl3(pageUrl, firstImgSrc(m[3] ?? "")) } : {} });
  }
  return out;
}
function infoField2(html, label) {
  for (const m of html.matchAll(/<div[^>]*class=["'][^"']*module-info-item[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi)) {
    const t = stripTags(m[1] ?? "");
    if (t.startsWith(`${label}：`) || t.startsWith(`${label}:`)) return t.slice(label.length + 1).trim();
  }
  return "";
}
function parseDetail4(html, id, pageUrl) {
  const rawTitle = stripTags(/<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1] ?? "") || metaContent3(html, "og:title") || id;
  const title = rawTitle.replace(/（\d{4}·[^）]*）\s*$/, "").trim() || rawTitle;
  const ym = /（(\d{4})·([^）]+)）/.exec(rawTitle);
  const picRaw = metaContent3(html, "og:image") || firstImgSrc(html.slice(0, 8e4));
  const content = metaContent3(html, "description") || metaContent3(html, "og:description");
  const actor = infoField2(html, "主演");
  const director = infoField2(html, "导演");
  const note = infoField2(html, "备注");
  const lineNames = /* @__PURE__ */ new Map();
  for (const m of html.matchAll(/<li\b[^>]*data-target=["']#ewave-playlist-(\d+)["'][^>]*data-label=["']([^"']+)["'][^>]*>/gi)) {
    lineNames.set(m[1] ?? "", stripTags(m[2] ?? ""));
  }
  for (const m of html.matchAll(/<li\b[^>]*data-label=["']([^"']+)["'][^>]*data-target=["']#ewave-playlist-(\d+)["'][^>]*>/gi)) {
    if (!lineNames.has(m[2] ?? "")) lineNames.set(m[2] ?? "", stripTags(m[1] ?? ""));
  }
  const groups = /* @__PURE__ */ new Map();
  const hrefRe = /href=["'](\/p\/(\d+)-(\d+)-(\d+)\.html)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const m of html.matchAll(hrefRe)) {
    const href = m[1] ?? "";
    const vod = m[2] ?? "";
    const sid = m[3] ?? "";
    const nid = m[4] ?? "";
    const label = stripTags(m[5] ?? "") || `第${nid}集`;
    let eps = groups.get(sid);
    if (!eps) {
      eps = /* @__PURE__ */ new Map();
      groups.set(sid, eps);
    }
    if (!eps.has(href)) eps.set(href, `${label}$${makeToken2({ v: vod, s: sid, n: nid, p: href })}`);
  }
  const sids = [...groups.keys()].sort((a, b) => Number(a) - Number(b));
  const from = [];
  const urls = [];
  for (const sid of sids) {
    const eps = groups.get(sid);
    if (!eps || eps.size === 0) continue;
    from.push(lineNames.get(sid) || `线路${sid}`);
    urls.push([...eps.values()].join("#"));
  }
  return {
    vod_id: id,
    vod_name: title,
    ...picRaw ? { vod_pic: absUrl3(pageUrl, picRaw) } : {},
    ...note ? { vod_remarks: note } : {},
    ...ym?.[1] ? { vod_year: ym[1] } : {},
    ...ym?.[2] ? { vod_area: ym[2] } : {},
    ...actor ? { vod_actor: actor } : {},
    ...director ? { vod_director: director } : {},
    ...content ? { vod_content: stripTags(content) } : {},
    vod_play_from: from.join("$$$"),
    vod_play_url: urls.join("$$$")
  };
}
function parseCatalog(html) {
  const m = /<script[^>]*\bdata-play-catalog\b[^>]*>([\s\S]*?)<\/script>/i.exec(html);
  if (!m) return null;
  const j = parseJson9(m[1] ?? "");
  const rec = asObject3(j);
  const lines = Array.isArray(rec?.lines) ? rec?.lines : [];
  const vodId = Number(rec?.vod_id);
  if (!rec || !Number.isFinite(vodId)) return null;
  return { vodId, lines: lines.map(asObject3).filter((x) => Boolean(x)) };
}
var yxxqModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const path3 = `/search?wd=${encodeURIComponent(kw)}${pageNo > 1 ? `&page=${pageNo}` : ""}`;
    const res = await getHtml(ctx, path3);
    if (!res) return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "映像星球搜索页获取失败" };
    const list = parseSearchCards5(res.html, res.finalUrl);
    let pagecount = pageNo;
    const htmlDecoded = decodeEntities4(res.html);
    for (const m of htmlDecoded.matchAll(/[?&]page=(\d+)/g)) {
      const n = Number(m[1]);
      if (Number.isFinite(n) && n > pagecount && n <= 500) pagecount = n;
    }
    return { page: pageNo, pagecount, list };
  },
  async detail(ctx, id) {
    const raw = String(id ?? "").trim();
    if (!raw) return { list: [] };
    const path3 = raw.startsWith("/") ? raw : /^\d+-[A-Za-z0-9_-]+$/.test(raw) ? `/v/${raw}.html` : `/v/${raw}-v.html`;
    const res = await getHtml(ctx, path3);
    if (!res) return { list: [] };
    return { list: [parseDetail4(res.html, raw, res.finalUrl)] };
  },
  async play(ctx, tok, _flag) {
    const raw = String(tok ?? "").trim();
    if (!raw) return errorPlay("缺少播放令牌");
    let t = null;
    let path3 = "";
    if (/^https?:\/\//i.test(raw) || raw.startsWith("/")) path3 = raw;
    else {
      t = readToken(raw);
      path3 = String(t?.p ?? "").trim();
      if (!path3 && t?.v && t?.s && t?.n) path3 = `/p/${t.v}-${t.s}-${t.n}.html`;
    }
    if (!path3) return errorPlay("播放令牌无效");
    const page = await getHtml(ctx, path3);
    if (!page) return errorPlay("映像星球播放页获取失败");
    const referer = `${page.origin}${path3.startsWith("/") ? path3 : "/"}`;
    const catalog2 = parseCatalog(page.html);
    if (!catalog2) return { parse: 1, url: page.finalUrl, header: { Referer: `${page.origin}/` } };
    const sidNum = Number(t?.s ?? "");
    let line = Number.isFinite(sidNum) && sidNum >= 1 ? catalog2.lines[sidNum - 1] ?? null : null;
    if (!line && Number.isFinite(sidNum)) line = catalog2.lines.find((l) => Number(l.line_id) === sidNum) ?? null;
    if (!line && t?.s) line = catalog2.lines.find((l) => String(l.play_from ?? "").includes(String(t.s)) || String(l.source_label ?? "").includes(String(t.s))) ?? null;
    if (!line) line = catalog2.lines[0] ?? null;
    if (!line) return { parse: 1, url: page.finalUrl, header: { Referer: `${page.origin}/` } };
    const eps = Array.isArray(line.episodes) ? line.episodes.map(asObject3).filter((x) => Boolean(x)) : [];
    const nidNum = Number(t?.n ?? "");
    const ep = eps.find((e) => Number(e.episode_no) === nidNum) ?? (Number.isFinite(nidNum) && nidNum >= 1 ? eps[nidNum - 1] : void 0) ?? eps[0];
    const lineId = Number(line.line_id);
    const urlId = Number(ep?.url_id);
    if (!ep || !Number.isFinite(lineId) || lineId <= 0 || !Number.isFinite(urlId) || urlId <= 0) {
      return { parse: 1, url: page.finalUrl, header: { Referer: `${page.origin}/` } };
    }
    const sourceVod = Number(line.source_vod_id) || catalog2.vodId;
    const ticketPath = `/api/v2/vods/${catalog2.vodId}/play/ticket`;
    const ticket = await postJson3(
      ctx,
      page.origin,
      ticketPath,
      { vod_id: catalog2.vodId, line_id: lineId, url_id: urlId, source_vod_id: sourceVod },
      referer
    );
    const ticketToken = String(asObject3(ticket?.data)?.token ?? "");
    if (!ticketToken) return { parse: 1, url: page.finalUrl, header: { Referer: `${page.origin}/` } };
    const resolved = await postJson3(ctx, page.origin, "/api/v2/play/resolve", { token: ticketToken }, referer);
    const playUrl = String(asObject3(resolved?.data)?.play_url ?? "").trim();
    if (/^https?:\/\//i.test(playUrl)) return resultForUrl(playUrl, page.finalUrl, `${page.origin}/`);
    if (playUrl.startsWith("//")) {
      const abs = `https:${playUrl}`;
      if (mediaFormat(abs)) return resultForUrl(abs, page.finalUrl, `${page.origin}/`);
    }
    return { parse: 1, url: page.finalUrl, header: { Referer: `${originOf3(page.finalUrl)}/` } };
  }
};

// src/engine/sites/online/skr.ts
init_log();
var SESSION_TTL_MS4 = 20 * 60 * 1e3;
var sessions8 = /* @__PURE__ */ new Map();
function mergeCookies5(prev, setCookies) {
  if (!setCookies?.length) return prev;
  const pairs = /* @__PURE__ */ new Map();
  for (const part of prev.split("; ").filter(Boolean)) {
    const i = part.indexOf("=");
    if (i > 0) pairs.set(part.slice(0, i), part.slice(i + 1));
  }
  for (const sc of setCookies) {
    const first = sc.split(";")[0]?.trim() ?? "";
    const i = first.indexOf("=");
    if (i <= 0) continue;
    const k = first.slice(0, i);
    const v = first.slice(i + 1);
    if (!v) pairs.delete(k);
    else pairs.set(k, v);
  }
  return [...pairs.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}
function pageHeaders(ctx, jar, extra = {}) {
  return {
    "User-Agent": UA5,
    "Accept-Language": "zh-CN,zh;q=0.9",
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    ...ctx.site.headers ?? {},
    ...jar ? { Cookie: jar } : {},
    ...extra
  };
}
async function directGet(ctx, url, jar, referer = "") {
  const timeoutMs = Math.max(ctx.site.limits?.timeoutMs ?? 1e4, 15e3);
  try {
    const res = await getHost().http({
      url,
      method: "GET",
      headers: pageHeaders(ctx, jar, referer ? { Referer: referer } : {}),
      timeoutMs,
      followRedirect: true,
      responseType: "text",
      charset: "utf-8",
      cancelToken: ctx.cancelToken
    });
    return { status: res.status, body: res.body || "", cookies: res.setCookies ?? [] };
  } catch {
    return { status: 0, body: "", cookies: [] };
  }
}
function isChallengePage(html) {
  return /<title>\s*人机验证\s*<\/title>|renji_[0-9a-f]+_[0-9a-f]+\.js|识别中……/i.test(html);
}
async function handshake2(ctx, origin) {
  const home = `${origin}/`;
  const first = await directGet(ctx, home, "");
  if (!first.body.trim()) throw new Error(`樱之空首页获取失败 status=${first.status}`);
  let jar = mergeCookies5("", first.cookies);
  if (!isChallengePage(first.body)) {
    if (first.status < 200 || first.status >= 400) throw new Error(`樱之空首页获取失败 status=${first.status}`);
    return jar;
  }
  const scriptSrc = /<script[^>]*\bsrc=["']([^"']*renji_[^"']+)["']/i.exec(first.body)?.[1] ?? "";
  if (!scriptSrc) throw new Error("樱之空人机验证脚本地址未识别");
  const scriptUrl = scriptSrc.startsWith("http") ? scriptSrc : `${origin}${scriptSrc.startsWith("/") ? "" : "/"}${scriptSrc}`;
  const js = await directGet(ctx, scriptUrl, jar, home);
  if (!js.body.trim()) throw new Error(`樱之空验证脚本获取失败 status=${js.status}`);
  jar = mergeCookies5(jar, js.cookies);
  const key = /var\s+key\s*=\s*["']([^"']+)["']/i.exec(js.body)?.[1] ?? "";
  const value2 = /value\s*=\s*["']([^"']+)["']/i.exec(js.body)?.[1] ?? "";
  const verifyBase = /c\.get\(\s*["']([^"']+)["']/i.exec(js.body)?.[1] ?? "";
  if (!key || !value2 || !verifyBase) throw new Error("樱之空验证脚本参数未识别");
  let decimal = "";
  for (let i = 0; i < value2.length; i += 1) decimal += String(value2.charCodeAt(i));
  const md52 = getHost().crypto.md5(decimal);
  const sep = verifyBase.includes("?") ? "" : "?";
  const verifyUrl = verifyBase.endsWith("key=") ? `${origin}${verifyBase}${encodeURIComponent(key)}&value=${md52}` : `${origin}${verifyBase}${sep}key=${encodeURIComponent(key)}&value=${md52}`;
  const verified = await directGet(ctx, verifyUrl, jar, home);
  if (verified.status < 200 || verified.status >= 400) throw new Error(`樱之空人机验证提交失败 status=${verified.status}`);
  jar = mergeCookies5(jar, verified.cookies);
  const checked = await directGet(ctx, home, jar);
  if (checked.status < 200 || checked.status >= 400 || !checked.body.trim()) throw new Error(`樱之空验证后首页获取失败 status=${checked.status}`);
  jar = mergeCookies5(jar, checked.cookies);
  if (isChallengePage(checked.body)) throw new Error("樱之空人机验证未通过");
  return jar;
}
async function ensureSession3(ctx) {
  const origin = originOf3(base(ctx));
  if (!origin) throw new Error("樱之空站点域名为空");
  const now = Date.now();
  const cached2 = sessions8.get(origin);
  if (cached2 && cached2.expiresAt > now && cached2.jar) return cached2.jar;
  if (cached2?.pending) return cached2.pending;
  const pending = handshake2(ctx, origin).then((jar) => {
    sessions8.set(origin, { jar, expiresAt: Date.now() + SESSION_TTL_MS4 });
    return jar;
  }).catch((e) => {
    sessions8.delete(origin);
    throw e;
  });
  sessions8.set(origin, { jar: "", expiresAt: 0, pending });
  return pending;
}
async function getPage(ctx, path3) {
  const origin = originOf3(base(ctx));
  if (!origin) return null;
  const jar = await ensureSession3(ctx);
  const url = /^https?:\/\//i.test(path3) ? path3 : `${origin}${path3.startsWith("/") ? "" : "/"}${path3}`;
  const res = await directGet(ctx, url, jar, `${origin}/`);
  if (res.status < 200 || res.status >= 400 || !res.body.trim() || isChallengePage(res.body)) return null;
  return { html: res.body, finalUrl: url };
}
var lineHealthCache = /* @__PURE__ */ new Map();
var LINE_HEALTH_TTL_MS = 10 * 60 * 1e3;
function normalizeSkrTitle(input) {
  return String(input ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
}
function sortSearchItems(items2, keyword) {
  const kw = normalizeSkrTitle(keyword);
  const rank = (title) => {
    const normalized = normalizeSkrTitle(title);
    if (!kw || normalized === kw) return 0;
    if (normalized.startsWith(kw)) return 1;
    if (normalized.includes(kw)) return 2;
    return 3;
  };
  return items2.map((item, index) => ({ item, index, rank: rank(item.vod_name) })).sort((a, b) => a.rank - b.rank || a.index - b.index).map((row) => row.item);
}
function parseSearch12(html, pageUrl, keyword) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const cardRe = /<li\b[^>]*class=["'][^"']*searchlist_item[^"']*["'][^>]*>([\s\S]*?)<\/li>/gi;
  for (const m of html.matchAll(cardRe)) {
    const block = m[1] ?? "";
    const hm = /<(?:h4|div|p)[^>]*class=["'][^"']*vodlist_title[^"']*["'][^>]*>[\s\S]*?<a\b[^>]*href=["'](\/voddetail\/(\d+)\/)["'][^>]*>([\s\S]*?)<\/a>/i.exec(block);
    if (!hm) continue;
    const href = hm[1] ?? "";
    const id = hm[2] ?? "";
    const title = stripTags((hm[3] ?? "").replace(/<span[^>]*class=["'][^"']*info_right[^"']*["'][^>]*>[\s\S]*?<\/span>/gi, ""));
    if (!id || !title || seen.has(id)) continue;
    seen.add(id);
    const pic = /data-original=["']([^"']+)["']/i.exec(block)?.[1] ?? firstImgSrc(block);
    const status = stripTags(/<span[^>]*class=["'][^"']*pic_text[^"']*["'][^>]*>([\s\S]*?)<\/span>/i.exec(block)?.[1] ?? "");
    const year = stripTags(/<em[^>]*class=["'][^"']*\bvoddate_year\b[^"']*["'][^>]*>([\s\S]*?)<\/em>/i.exec(block)?.[1] ?? "");
    const type = stripTags(/<em[^>]*class=["'][^"']*\bvoddate_type\b[^"']*["'][^>]*>([\s\S]*?)<\/em>/i.exec(block)?.[1] ?? "") || stripTags(/<span[^>]*class=["'][^"']*\binfo_right\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i.exec(block)?.[1] ?? "");
    const remark = [year, type, status].filter(Boolean).join(" · ");
    out.push({
      vod_id: id,
      vod_name: title,
      ...pic ? { vod_pic: absUrl3(pageUrl, pic) } : {},
      ...remark ? { vod_remarks: remark } : {},
      ...year ? { vod_year: year } : {}
    });
  }
  if (out.length > 0) return sortSearchItems(out, keyword);
  return sortSearchItems(
    parseLinkCards(html, pageUrl, (href) => /\/voddetail\/(\d+)\//i.exec(href)?.[1] ?? null, { preferAlt: true }),
    keyword
  );
}
function balancedElementAt(html, start, tag) {
  const re = new RegExp(`<\\/?${tag}\\b[^>]*>`, "gi");
  re.lastIndex = start;
  let depth = 0;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const token = m[0];
    if (token.startsWith("</")) {
      depth -= 1;
      if (depth === 0) return html.slice(start, re.lastIndex);
    } else if (!/\/\s*>$/.test(token)) {
      depth += 1;
    }
  }
  return "";
}
function cleanEpisodeLabel(raw, nid) {
  const label = raw.replace(/\s+/g, " ").trim();
  if (!label || /^(?:立即播放|播放|点击播放|开始播放|正片|查看详情)$/.test(label)) return `第${nid}集`;
  return label.slice(0, 50);
}
function parseEpisodes3(html, id) {
  const numTabOpen = /<div\b[^>]*\bid=["']NumTab["'][^>]*>/i.exec(html);
  const tabBlock = numTabOpen && typeof numTabOpen.index === "number" ? balancedElementAt(html, numTabOpen.index, "div") : "";
  const names = [];
  for (const m of tabBlock.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const alt = /\balt=["']([^"']+)["']/i.exec(m[1] ?? "")?.[1] ?? "";
    const visible = alt ? stripTags(alt) : stripTags((m[2] ?? "").replace(/<div\b[^>]*>[\s\S]*?<\/div>/gi, ""));
    if (visible) names.push(visible);
  }
  const safeId = id.replace(/[^0-9A-Za-z_-]/g, "");
  const linkRe = new RegExp(
    `<a\\b[^>]*\\bhref=["']([^"']*\\/vodplay\\/${safeId}-(\\d+)-(\\d+)\\/)["'][^>]*>([\\s\\S]*?)<\\/a>`,
    "gi"
  );
  const boxes = [];
  const boxOpenRe = /<div\b[^>]*\bclass=["'][^"']*\bplay_list_box\b[^"']*["'][^>]*>/gi;
  for (let m = boxOpenRe.exec(html); m; m = boxOpenRe.exec(html)) {
    const start = m.index;
    const block = balancedElementAt(html, start, "div");
    if (!block) {
      boxOpenRe.lastIndex = start + m[0].length;
      continue;
    }
    boxes.push(block);
    boxOpenRe.lastIndex = start + block.length;
  }
  const lines = [];
  const seenSids = /* @__PURE__ */ new Set();
  for (let boxIndex = 0; boxIndex < boxes.length; boxIndex += 1) {
    const block = boxes[boxIndex] ?? "";
    const bySid = /* @__PURE__ */ new Map();
    for (const m of block.matchAll(linkRe)) {
      const sid2 = m[2] ?? "";
      const nid = m[3] ?? "";
      if (!sid2 || !nid) continue;
      let eps2 = bySid.get(sid2);
      if (!eps2) {
        eps2 = /* @__PURE__ */ new Map();
        bySid.set(sid2, eps2);
      }
      if (!eps2.has(nid)) {
        eps2.set(nid, { nid, label: cleanEpisodeLabel(stripTags(m[4] ?? ""), nid) });
      }
    }
    const sid = bySid.keys().next().value;
    if (!sid || seenSids.has(sid)) continue;
    const epsMap = bySid.get(sid);
    if (!epsMap || epsMap.size === 0) continue;
    const eps = [...epsMap.values()].sort((a, b) => Number(a.nid) - Number(b.nid));
    const name = (names[boxIndex] ?? "").trim() || `线路${sid}`;
    lines.push({ sid, name, eps, order: boxIndex });
    seenSids.add(sid);
  }
  if (lines.length > 0) return lines;
  const fallback = /* @__PURE__ */ new Map();
  for (const m of html.matchAll(linkRe)) {
    const sid = m[2] ?? "";
    const nid = m[3] ?? "";
    if (!sid || !nid) continue;
    let eps = fallback.get(sid);
    if (!eps) {
      eps = /* @__PURE__ */ new Map();
      fallback.set(sid, eps);
    }
    if (!eps.has(nid)) {
      eps.set(nid, { nid, label: cleanEpisodeLabel(stripTags(m[4] ?? ""), nid) });
    }
  }
  return [...fallback.entries()].sort((a, b) => Number(a[0]) - Number(b[0])).map(([sid, epsMap], order) => ({
    sid,
    name: `线路${sid}`,
    eps: [...epsMap.values()].sort((a, b) => Number(a.nid) - Number(b.nid)),
    order
  }));
}
function lineDeadReason(rawUrl) {
  const url = String(rawUrl ?? "").trim();
  if (!/^https?:\/\//i.test(url)) return "";
  const host2 = /^https?:\/\/([^/?#:@]+)/i.exec(url)?.[1]?.toLowerCase() ?? "";
  if (host2.includes("qqaku")) return "返回HTML";
  if (host2.includes("myqqdd") || host2.includes("tlkqc")) return "TLS不可达";
  if (/%u/i.test(url)) return "非法%u地址";
  if (host2.includes("bf8bf")) return "400失效";
  return "";
}
async function annotateLineHealth(ctx, id, lines) {
  if (!/^\d+$/.test(id)) return lines;
  const origin = originOf3(base(ctx));
  const results = new Array(lines.length);
  let next = 0;
  const annotateOne = async (line) => {
    const first = line.eps[0];
    if (!first) return line;
    const cacheKey = `${origin}|${id}|${line.sid}|${first.nid}`;
    const cached2 = lineHealthCache.get(cacheKey);
    let reason = "";
    if (cached2 && cached2.expiresAt > Date.now()) {
      reason = cached2.reason;
    } else {
      const page = await getPage(ctx, `/vodplay/${id}-${line.sid}-${first.nid}/`);
      if (page) {
        const pd = extractPlayerData(page.html, ["player_aaaa", "player_data"]);
        if (pd && typeof pd.url === "string") {
          const decoded = decodePlayerUrl(pd.url, pd.encrypt);
          if (decoded) {
            reason = lineDeadReason(decoded);
            lineHealthCache.set(cacheKey, { reason, expiresAt: Date.now() + LINE_HEALTH_TTL_MS });
          }
        }
      }
    }
    if (!reason) return line;
    return { ...line, name: `${line.name}（失效：${reason}）`.slice(0, 140) };
  };
  const worker = async () => {
    for (; ; ) {
      const index = next;
      next += 1;
      if (index >= lines.length) return;
      results[index] = await annotateOne(lines[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(3, lines.length) }, () => worker()));
  return results;
}
function encodeSkrLines(id, lines) {
  return {
    from: lines.map((line) => line.name).join("$$$"),
    url: lines.map((line) => line.eps.map((ep) => `${ep.label}$${makeToken2({ i: id, s: line.sid, n: ep.nid })}`).join("#")).join("$$$")
  };
}
async function buildDetail7(ctx, html, id, pageUrl) {
  const title = detailTitle2(html) || stripTags(/<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1] ?? "") || id;
  const picRaw = metaContent3(html, "og:image") || firstImgSrc(html.slice(0, 8e4));
  const content = metaContent3(html, "description") || metaContent3(html, "og:description");
  const remarks = extractRemarks(html) || /状态：[\s\S]{0,40}?<span[^>]*class=["'][^"']*data_style[^"']*["'][^>]*>([\s\S]*?)<\/span>/i.exec(html)?.[1]?.trim() || "";
  const yearRaw = labeledField(html, ["年份", "上映时间", "上映"], ["地区", "类型", "语言", "更新", "集数", "导演", "主演", "简介", "剧情"]);
  const year = /\d{4}/.exec(yearRaw)?.[0] ?? "";
  const area = labeledField(html, ["地区", "国家", "制片地区"], ["类型", "语言", "年份", "更新", "集数", "导演", "主演", "简介", "剧情"]);
  const actor = labeledField(html, ["主演", "演员"], ["导演", "年份", "地区", "类型", "语言", "更新", "集数", "简介", "剧情"]);
  const director = labeledField(html, ["导演"], ["主演", "演员", "年份", "地区", "类型", "语言", "更新", "集数", "简介", "剧情"]);
  const rawLines = parseEpisodes3(html, id);
  const lines = await annotateLineHealth(ctx, id, rawLines);
  const playlist = encodeSkrLines(id, lines);
  return {
    vod_id: id,
    vod_name: title,
    ...picRaw ? { vod_pic: absUrl3(pageUrl, picRaw) } : {},
    ...remarks ? { vod_remarks: stripTags(remarks) } : {},
    ...year ? { vod_year: year } : {},
    ...area ? { vod_area: area } : {},
    ...actor ? { vod_actor: actor } : {},
    ...director ? { vod_director: director } : {},
    ...content ? { vod_content: stripTags(content) } : {},
    vod_play_from: playlist.from,
    vod_play_url: playlist.url
  };
}
var skrModule = {
  async search(ctx, wd, pg) {
    const kw = String(wd ?? "").trim();
    const pageNo = Number.isFinite(pg) && pg >= 1 ? Math.floor(pg) : 1;
    if (!kw) return { page: 1, pagecount: 1, list: [] };
    const path3 = `/vodsearch/-------------/?wd=${encodeURIComponent(kw)}&page=${pageNo}`;
    const res = await getPage(ctx, path3);
    if (!res) return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "樱之空搜索页获取失败" };
    const list = parseSearch12(res.html, res.finalUrl, kw);
    return { page: pageNo, pagecount: detectPageCount(res.html, pageNo), list };
  },
  async detail(ctx, id) {
    const rawId2 = String(id ?? "").trim();
    if (!/^\d+$/.test(rawId2)) return { list: [] };
    const res = await getPage(ctx, `/voddetail/${rawId2}/`);
    if (!res) return { list: [] };
    return { list: [await buildDetail7(ctx, res.html, rawId2, res.finalUrl)] };
  },
  async play(ctx, tok, _flag) {
    const raw = String(tok ?? "").trim();
    if (!raw) return errorPlay("缺少播放令牌");
    const origin = originOf3(base(ctx)) || "";
    if (/^https?:\/\//i.test(raw)) {
      const res2 = await getPage(ctx, raw);
      if (!res2) return { parse: 1, url: raw, header: { Referer: `${origin}/` } };
      const pd2 = extractPlayerData(res2.html, ["player_aaaa", "player_data"]);
      if (pd2 && typeof pd2.url === "string") {
        const decoded = decodePlayerUrl(pd2.url, pd2.encrypt);
        if (decoded) {
          const dead = lineDeadReason(decoded);
          if (dead) return errorPlay(`樱之空线路已失效：${dead}`);
          return resultForUrl(decoded, res2.finalUrl, `${origin}/`);
        }
      }
      return { parse: 1, url: res2.finalUrl, header: { Referer: `${origin}/` } };
    }
    const t = readToken(raw);
    const id = String(t?.i ?? "").trim();
    const sid = String(t?.s ?? "").trim();
    const nid = String(t?.n ?? "").trim();
    if (!id || !sid || !nid) return errorPlay("播放令牌无效");
    const path3 = `/vodplay/${encodeURIComponent(id)}-${encodeURIComponent(sid)}-${encodeURIComponent(nid)}/`;
    const pageUrl = `${origin}${path3}`;
    const res = await getPage(ctx, path3);
    if (!res) return { parse: 1, url: pageUrl, header: { Referer: `${origin}/` } };
    const pd = extractPlayerData(res.html, ["player_aaaa", "player_data"]);
    if (pd && typeof pd.url === "string") {
      const decoded = decodePlayerUrl(pd.url, pd.encrypt);
      if (decoded) {
        const dead = lineDeadReason(decoded);
        if (dead) return errorPlay(`樱之空线路已失效：${dead}`);
        return resultForUrl(decoded, res.finalUrl, `${origin}/`);
      }
    }
    return { parse: 1, url: res.finalUrl, header: { Referer: `${origin}/` } };
  }
};

// src/engine/sites/online/aipan.ts
init_fetch();

// src/engine/sites/online/panShare.ts
function parsePanToken(tok) {
  try {
    const raw = JSON.parse(b64decode(String(tok ?? "").trim()));
    if (!raw || typeof raw !== "object") return null;
    return {
      a: String(raw.a ?? ""),
      b: String(raw.b ?? ""),
      c: String(raw.c ?? ""),
      d: String(raw.d ?? "")
    };
  } catch {
    return null;
  }
}
function panAuthMessage5(msg) {
  if (/未配置|Cookie|凭证|登录|授权/i.test(msg)) return { error_code: "PAN_AUTH_REQUIRED", message: msg };
  return { message: msg };
}
async function expandShareToVod(vod, links, ctx) {
  const unique = [];
  const seen = /* @__PURE__ */ new Set();
  for (const raw of links) {
    const link = String(raw ?? "").trim();
    if (!link || seen.has(link)) continue;
    seen.add(link);
    unique.push(link);
  }
  if (unique.length === 0) return { list: [vod], message: "详情页未找到网盘分享链接" };
  setActiveCreds(ctx.creds);
  try {
    const hub = getPanHub();
    const r = await hub.resolveShareToVod(vod, unique);
    if (r.ok) return { list: [vod] };
    return { list: [], ...panAuthMessage5(r.message || "网盘解析失败") };
  } catch (e) {
    return { list: [], ...panAuthMessage5(e instanceof Error && e.message ? e.message : "网盘解析失败") };
  }
}
async function playPanToken(ctx, tok, _flag) {
  setActiveCreds(ctx.creds);
  const t = parsePanToken(String(tok ?? ""));
  if (!t) return { parse: 0, url: "", message: "播放参数无效" };
  try {
    const hub = getPanHub();
    const r = await hub.resolvePlay(t);
    if (!r.url) return { parse: 0, url: "", message: "播放失败" };
    const out = { parse: 0, url: r.url };
    if (r.headers && Object.keys(r.headers).length > 0) out.header = r.headers;
    if (r.type) out.format = r.type;
    return out;
  } catch (e) {
    return {
      kind: "error",
      parse: 0,
      url: "",
      error_code: "SITE_UNAVAILABLE",
      message: e instanceof Error && e.message ? e.message : "播放失败"
    };
  }
}

// src/engine/sites/online/aipan.ts
var FALLBACK_HOSTS3 = ["https://www.aipan.me", "https://aipan.win"];
function candidateOrigins2(ctx) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const raw of [...ctx.site.hosts ?? [], ...FALLBACK_HOSTS3]) {
    const origin = String(raw ?? "").trim().replace(/\/+$/, "");
    if (!origin || seen.has(origin)) continue;
    seen.add(origin);
    out.push(origin);
  }
  return out;
}
async function fetchFromOrigin(ctx, origin, path3, opt, timeoutMs) {
  try {
    const page = await fetchPage({ ...ctx.site, hosts: [origin] }, path3, {}, {
      maxHosts: 1,
      timeoutMs,
      perHostMs: timeoutMs,
      charset: "utf-8",
      cancelToken: ctx.cancelToken,
      headers: {
        "User-Agent": UA4,
        "Accept-Language": "zh-CN,zh;q=0.9",
        Accept: opt.accept,
        Referer: opt.referer(origin)
      }
    });
    if (page.html && page.html.trim()) return { text: page.html, origin };
  } catch {
  }
  return null;
}
async function fetchAipan(ctx, path3, opt) {
  const origins = candidateOrigins2(ctx);
  if (origins.length === 0) return null;
  const timeoutMs = Math.max(ctx.site.limits?.timeoutMs ?? 12e3, 1e4);
  const firstTwo = origins.slice(0, 2);
  const winner = await new Promise((resolve) => {
    let pending = firstTwo.length;
    let settled = false;
    for (const origin of firstTwo) {
      fetchFromOrigin(ctx, origin, path3, opt, timeoutMs).then((r) => {
        if (settled) return;
        if (r) {
          settled = true;
          resolve(r);
        } else if (--pending === 0) {
          settled = true;
          resolve(null);
        }
      }).catch(() => {
        if (settled) return;
        if (--pending === 0) {
          settled = true;
          resolve(null);
        }
      });
    }
  });
  if (winner) return winner;
  for (const origin of origins.slice(2)) {
    const r = await fetchFromOrigin(ctx, origin, path3, opt, timeoutMs);
    if (r) return r;
  }
  return null;
}
function parseAipanSearchPayload(text2) {
  let data;
  try {
    data = JSON.parse(String(text2 ?? "").trim());
  } catch {
    return null;
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const rec = data;
  if (!Array.isArray(rec.movies)) return null;
  const page = Number(rec.page) > 0 ? Math.floor(Number(rec.page)) : 1;
  const pageSize = Number(rec.pageSize) > 0 ? Math.floor(Number(rec.pageSize)) : 30;
  const totalNum = Number(rec.total);
  const total = Number.isFinite(totalNum) ? totalNum : rec.movies.length;
  const list = [];
  for (const raw of rec.movies) {
    if (!raw || typeof raw !== "object") continue;
    const m = raw;
    const id = String(m.id ?? "").trim();
    if (!id) continue;
    const title = String(m.title ?? "").trim();
    const cover = String(m.cover ?? "").trim();
    const year = m.year === void 0 || m.year === null ? "" : String(m.year).trim();
    const rate = String(m.rate ?? "").trim();
    const badges = Array.isArray(m.badges) ? m.badges : [];
    const badgeLabels = [];
    for (const b of badges) {
      if (!b || typeof b !== "object") continue;
      const label = String(b.label ?? "").trim();
      if (label && !badgeLabels.includes(label)) badgeLabels.push(label);
    }
    const remarksParts = [];
    if (year) remarksParts.push(year);
    if (badgeLabels.length > 0) remarksParts.push(badgeLabels[0]);
    else if (rate) remarksParts.push(rate);
    list.push({
      vod_id: id,
      vod_name: title,
      ...cover ? { vod_pic: cover } : {},
      ...remarksParts.length > 0 ? { vod_remarks: remarksParts.join(" · ") } : {}
    });
  }
  return { list, page, pageSize, total };
}
function extractAipanShareLinks(html) {
  const source = String(html ?? "");
  const found = [];
  const pushIfPan = (raw) => {
    const value2 = decodeEntities4(String(raw ?? "")).trim();
    if (!value2) return;
    if (panOfUrl(value2)) found.push(value2);
  };
  for (const m of source.matchAll(/<a\b[^>]*>/gi)) {
    const tag = m[0] ?? "";
    const hm = /\bhref\s*=\s*(["\'])([\s\S]*?)\1/i.exec(tag);
    if (hm?.[2]) pushIfPan(hm[2]);
  }
  for (const m of source.matchAll(/\bdata-(?:clipboard-text|url|href|copy)\s*=\s*(["\'])([\s\S]*?)\1/gi)) {
    if (m[2]) pushIfPan(m[2]);
  }
  return extractShareLinks(found.join("\n"));
}
async function search21(ctx, wd, pg) {
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  const q = String(wd ?? "").trim();
  if (!q) return { page: pageNo, pagecount: pageNo, list: [] };
  const path3 = `/api/movies/search?q=${encodeURIComponent(q)}&page=${pageNo}&pageSize=30`;
  const hit = await fetchAipan(ctx, path3, {
    accept: "application/json, text/plain, */*",
    referer: (origin) => `${origin}/search?q=${encodeURIComponent(q)}`
  });
  if (!hit) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "爱盼搜索接口不可用" };
  }
  const parsed = parseAipanSearchPayload(hit.text);
  if (!parsed) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "爱盼搜索响应不是有效 JSON" };
  }
  const page = parsed.page || pageNo;
  const pagecount = parsed.total > 0 ? Math.max(1, Math.ceil(parsed.total / parsed.pageSize)) : page;
  return { page, pagecount: Math.max(pagecount, page), list: parsed.list };
}
async function detail21(ctx, id) {
  const raw = String(id ?? "").trim();
  if (!raw) return { list: [] };
  if (panOfUrl(raw)) {
    const name = /\/s\/([A-Za-z0-9_-]+)/.exec(raw)?.[1] ?? raw;
    const vod2 = { vod_id: raw, vod_name: name, vod_play_from: "", vod_play_url: "" };
    return expandShareToVod(vod2, extractShareLinks(raw), ctx);
  }
  const idm = /^(\d+)/.exec(raw) ?? /\/(\d+)(?:[/?#]|$)/.exec(raw);
  const movieId = idm?.[1] ?? "";
  if (!movieId) return { list: [], message: "影片 id 无效" };
  const hit = await fetchAipan(ctx, `/movie/${movieId}`, {
    accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    referer: (origin) => `${origin}/`
  });
  if (!hit) {
    return { list: [], error_code: "SITE_UNAVAILABLE", message: "爱盼详情页不可用" };
  }
  const html = hit.text;
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1] ?? "";
  let title = stripTags(h1);
  if (!title) {
    title = stripTags(metaContent3(html, "og:title")).replace(/[（(]\d{4}[）)][\s\S]*$/, "").trim();
  }
  const poster = metaContent3(html, "og:image");
  const description = metaContent3(html, "description");
  const titleTag = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "";
  const year = /[（(](\d{4})[）)]/.exec(stripTags(titleTag))?.[1] ?? "";
  const vod = {
    vod_id: movieId,
    vod_name: title || `爱盼影片 ${movieId}`,
    ...poster ? { vod_pic: poster } : {},
    ...year ? { vod_year: year } : {},
    ...description ? { vod_content: description } : {},
    vod_play_from: "",
    vod_play_url: ""
  };
  const links = extractAipanShareLinks(html);
  if (links.length === 0) return { list: [vod], message: "详情页未找到网盘分享链接" };
  return expandShareToVod(vod, links, ctx);
}
async function play21(ctx, tok, flag) {
  return playPanToken(ctx, tok, flag);
}
var aipanModule = { search: search21, detail: detail21, play: play21 };

// src/engine/sites/online/yingmao.ts
var API_SIZE = 100;
var LOCAL_PAGE_SIZE = 30;
function decodeYmPayload(raw) {
  const s = String(raw ?? "").replace(/^\uFEFF/, "").trim();
  if (!s) return null;
  try {
    return JSON.parse(s);
  } catch {
  }
  const compact = s.replace(/\s+/g, "");
  let norm = compact.replace(/-/g, "+").replace(/_/g, "/");
  norm += "=".repeat((4 - norm.length % 4) % 4);
  try {
    return JSON.parse(b64decode(norm));
  } catch {
    return null;
  }
}
function collectYmItems(payload) {
  const out = [];
  const visit = (v) => {
    if (Array.isArray(v)) {
      for (const x of v) visit(x);
      return;
    }
    if (!v || typeof v !== "object") return;
    const r = v;
    if (typeof r.url === "string" && typeof r.text === "string") {
      out.push({
        website: typeof r.website === "string" ? r.website.trim() : "",
        icon: typeof r.icon === "string" ? r.icon.trim() : "",
        text: r.text.trim(),
        url: r.url.trim(),
        tags: Array.isArray(r.tags) ? r.tags.map((x) => String(x ?? "").trim()).filter(Boolean) : []
      });
      return;
    }
    for (const k of Object.keys(r)) visit(r[k]);
  };
  visit(payload);
  return out;
}
function ymPanEntries(payload) {
  const out = [];
  for (const item of collectYmItems(payload)) {
    if (!item.url) continue;
    const link = extractShareLinks(item.url)[0] ?? "";
    if (!link) continue;
    out.push({ item, link });
  }
  return out;
}
async function fetchYm(ctx, q) {
  const path3 = `/API/v3.php?q=${encodeURIComponent(q)}&size=${API_SIZE}`;
  const timeoutMs = Math.max(ctx.site.limits?.timeoutMs ?? 12e3, 15e3);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const r = await tryFetchText(ctx, path3, {
      referer: `${base(ctx)}/`,
      accept: "application/json, text/plain, */*",
      timeoutMs
    });
    if (!r || !r.html.trim()) continue;
    const payload = decodeYmPayload(r.html);
    if (payload !== null) return payload;
  }
  return null;
}
async function search22(ctx, wd, pg) {
  const pageNo = Math.max(1, Math.floor(Number(pg) || 1));
  const q = String(wd ?? "").trim();
  if (!q) return { page: pageNo, pagecount: pageNo, list: [] };
  const payload = await fetchYm(ctx, q);
  if (payload === null) {
    return { page: pageNo, pagecount: pageNo, list: [], error_code: "SITE_UNAVAILABLE", message: "影猫仓库搜索接口不可用" };
  }
  const entries = ymPanEntries(payload);
  const pagecount = Math.max(1, Math.ceil(entries.length / LOCAL_PAGE_SIZE));
  const start = (pageNo - 1) * LOCAL_PAGE_SIZE;
  const list = entries.slice(start, start + LOCAL_PAGE_SIZE).map(({ item, link }) => ({
    vod_id: makeToken2({ u: link, t: item.text, w: item.website }),
    vod_name: item.text || "影猫仓库",
    ...item.website ? { vod_remarks: item.website } : {}
  }));
  return { page: pageNo, pagecount, list };
}
function readYmDetail(raw) {
  const s = String(raw ?? "").trim();
  if (!s) return null;
  const tok = readToken(s);
  if (tok && typeof tok.u === "string") {
    return {
      links: extractShareLinks(tok.u),
      title: typeof tok.t === "string" ? tok.t.trim() : "",
      website: typeof tok.w === "string" ? tok.w.trim() : ""
    };
  }
  const links = extractShareLinks(s);
  if (links.length > 0) return { links, title: "", website: "" };
  return null;
}
async function detail22(ctx, id) {
  const raw = String(id ?? "").trim();
  const parsed = readYmDetail(raw);
  if (!parsed || parsed.links.length === 0) {
    return { list: [], message: "影片条目未携带可用的网盘分享链接" };
  }
  const vod = {
    vod_id: raw,
    vod_name: parsed.title || parsed.website || "影猫仓库",
    vod_play_from: "",
    vod_play_url: ""
  };
  return expandShareToVod(vod, parsed.links, ctx);
}
async function play22(ctx, tok, flag) {
  return playPanToken(ctx, tok, flag);
}
var yingmaoModule = { search: search22, detail: detail22, play: play22 };

// src/engine/sites/online/index.ts
var onlineSites = {
  "66-dapianwang": createMacCmsHtmlSite({
    key: "66-dapianwang",
    name: "66大片网",
    suggestPath: "/index.php/ajax/suggest?mid=1&wd={kw}&limit=10",
    detailPath: "/voddetail/{id}.html",
    playPath: "/vodplay/{id}-{sid}-{nid}.html"
  }),
  dbku: createMacCmsHtmlSite({
    key: "dbku",
    name: "独播库",
    searchPath: "/vodsearch/-------------.html?wd={kw}&page={pg}",
    searchLinkRe: /\/voddetail\/(\d+)\.html/i,
    detailPath: "/voddetail/{id}.html",
    playPath: "/vodplay/{id}-{sid}-{nid}.html"
  }),
  pianku: createMacCmsHtmlSite({
    key: "pianku",
    name: "片库",
    suggestPath: "/index.php/ajax/suggest?mid=1&wd={kw}&limit=10",
    detailPath: "/voddetail/{id}.html",
    playPath: "/vodplay/{id}-{sid}-{nid}.html"
  }),
  didahd: createMacCmsHtmlSite({
    key: "didahd",
    name: "嘀嗒影视",
    searchPath: "/search/{kw}-------------.html?page={pg}",
    searchLinkRe: /\/detail\/(\d+)\.html/i,
    detailPath: "/detail/{id}.html",
    playPath: "/play/{id}-{sid}-{nid}.html"
  }),
  fdzys: fdzysModule,
  jianyunys: jianyunysModule,
  "juchangtv-cc-76": juchangModule,
  sotvla: sotvlaModule,
  zndy: zndyModule,
  "duoduo-yingshi": duoduoModule,
  "kanmovie-com-34": kanmovieModule,
  ddmf: ddmfModule,
  haopianwang: createMacCmsHtmlSite({
    key: "haopianwang",
    name: "好片严选",
    suggestPath: "/index.php/ajax/suggest?mid=1&wd={kw}&limit=10",
    searchPath: "/vodsearch.html?wd={kw}&page={pg}",
    searchLinkRe: /\/voddetail\/(\d+)\.html/i,
    detailPath: "/voddetail/{id}.html",
    playPath: "/vodplay/{id}-{sid}-{nid}.html"
  }),
  appmovie: createMacCmsHtmlSite({
    key: "appmovie",
    name: "APP影院",
    searchPath: "/index.php/vod/search.html?wd={kw}&page={pg}",
    searchLinkRe: /\/vod\/detail\/id\/(\d+)\.html/i,
    detailPath: "/index.php/vod/detail/id/{id}.html",
    playPath: "/index.php/vod/play/id/{id}/sid/{sid}/nid/{nid}.html"
  }),
  netflixgc: createMacCmsHtmlSite({
    key: "netflixgc",
    name: "奈飞工厂",
    suggestPath: "/index.php/ajax/suggest?mid=1&wd={kw}&limit=10",
    searchPath: "/vodsearch/-------------.html?wd={kw}&page={pg}",
    searchLinkRe: /\/voddetail\/(\d+)\.html/i,
    detailPath: "/voddetail/{id}.html",
    playPath: "/vodplay/{id}-{sid}-{nid}.html"
  }),
  "yingxivod-com-53": createMacCmsHtmlSite({
    key: "yingxivod-com-53",
    name: "影夕视频",
    suggestPath: "/index.php/ajax/suggest?mid=1&wd={kw}&limit=10",
    searchPath: "/vod/search.html?wd={kw}&page={pg}",
    searchLinkRe: /\/vod\/detail\/id\/(\d+)\.html/i,
    detailPath: "/vod/detail/id/{id}.html",
    playPath: "/vod/play/id/{id}/sid/{sid}/nid/{nid}.html"
  }),
  ppnix: ppnixModule,
  aikanbot: aikanbotModule,
  zip0: zip0Module,
  // 第三批：自研 / SPA 站
  yingshidaquan: yingshidaquanModule,
  nfyingshi: nfyingshiModule,
  "101movies-pages-dev-62": m101Module,
  "tv-lxyy-club-36": lxyyModule,
  // 第四批：自研 / SPA 站扩展
  "ai-movie": aimovieModule,
  "4kvm-cc-18": fourKvmModule,
  dhvideo: dhvideoModule,
  juzong: juzongModule,
  // 第五批：加密接口 / 壳页攻坚
  "sa-video": saVideoModule,
  // 第六批：JS 人机挑战
  kankanya: kankanyaModule,
  // 第七批：SeaCMS 算式图片码（OCR 中继）
  "auete-video": aueteModule,
  "guangsu-yingshi": guangsuModule,
  // B 类：relay v2 过防护
  czzymovie: czzymovieModule,
  "yxxq25-cc-74": yxxqModule,
  "skr-skr1-cc-9": skrModule,
  // 网盘聚合站（search → detail 抽分享链接 → pan hub 展开 → play 走 hub）
  "aipan-me-25": aipanModule,
  "yingmao-cangku": yingmaoModule
};

// src/engine/sites/index.ts
var PORTED = {
  ...pan4kSites,
  ...cmsSites,
  ...magnetSites,
  ...onlineSites
};

// debug/_host/curl-host.ts
init_log();
import { createHash, createHmac, createCipheriv, createDecipheriv } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
var execFileAsync = promisify(execFile);
var IFACE = process.env.IRIS_CURL_IFACE ?? "192.168.3.4";
var DOH = process.env.IRIS_CURL_DOH ?? "https://dns.alidns.com/dns-query";
var CURL_BIN = process.platform === "win32" ? "curl.exe" : "curl";
var USE_IFACE = process.platform === "win32" || Boolean(process.env.IRIS_CURL_IFACE);
async function curl(req) {
  const sec = Math.max(5, Math.ceil((req.timeoutMs ?? 15e3) / 1e3));
  const proxy = (process.env.IRIS_CURL_PROXY ?? "").trim();
  const args = proxy ? [
    "-x",
    proxy,
    "-sS",
    ...req.followRedirect === false ? [] : ["-L"],
    "--compressed",
    "--max-time",
    String(sec),
    "-w",
    "\n__META__%{http_code}"
  ] : [
    ...USE_IFACE ? ["--interface", IFACE, "--doh-url", DOH] : [],
    "-sS",
    ...req.followRedirect === false ? [] : ["-L"],
    "--compressed",
    "--max-time",
    String(sec),
    "-w",
    "\n__META__%{http_code}"
  ];
  const headerFile = path.join(os.tmpdir(), "iris-curl-h-" + process.pid + "-" + Math.random().toString(36).slice(2) + ".txt");
  args.push("-D", headerFile);
  const method = (req.method ?? "GET").toUpperCase();
  if (method !== "GET") args.push("-X", method);
  for (const [k, v] of Object.entries(req.headers ?? {})) args.push("-H", `${k}: ${v}`);
  if (req.body) args.push("--data-binary", req.body);
  args.push(req.url);
  try {
    const { stdout } = await execFileAsync(CURL_BIN, args, {
      encoding: "buffer",
      maxBuffer: 32 * 1024 * 1024,
      timeout: (sec + 8) * 1e3
    });
    const buf = stdout;
    const raw = buf.toString("latin1");
    const idx = raw.lastIndexOf("\n__META__");
    const bodyLatin = idx >= 0 ? raw.slice(0, idx) : raw;
    const status = idx >= 0 ? Number(raw.slice(idx + 9).trim()) || 0 : 0;
    let body;
    if (req.responseType === "base64") {
      body = Buffer.from(bodyLatin, "latin1").toString("base64");
    } else {
      body = req.headers && Object.keys(req.headers).some((k) => k.toLowerCase() === "accept-encoding") ? Buffer.from(bodyLatin, "latin1").toString("utf8") : Buffer.from(bodyLatin, "latin1").toString("utf8");
    }
    let setCookies = [];
    const headers = {};
    try {
      const rawHeaders = fs.readFileSync(headerFile, "latin1");
      const lines = rawHeaders.split(/\r?\n/);
      let lastName = "";
      for (const ln of lines) {
        if (/^\s/.test(ln) && lastName) {
          headers[lastName] = (headers[lastName] ?? "") + " " + ln.trim();
          continue;
        }
        const m = /^([A-Za-z0-9-]+):\s*(.*)$/.exec(ln);
        if (!m) {
          lastName = "";
          continue;
        }
        const name = m[1].toLowerCase();
        const value2 = m[2].trim();
        if (name === "set-cookie") {
          if (value2) setCookies.push(value2);
        } else {
          headers[name] = value2;
        }
        lastName = name;
      }
    } catch {
      setCookies = [];
    }
    try {
      fs.rmSync(headerFile, { force: true });
    } catch {
    }
    return { status, body, setCookies, headers };
  } catch (e) {
    try {
      fs.rmSync(headerFile, { force: true });
    } catch {
    }
    return { status: 0, body: "", setCookies: [], headers: {} };
  }
}
function decodeInput(data, enc) {
  if (enc === "base64") return Buffer.from(data, "base64");
  if (enc === "hex") return Buffer.from(data, "hex");
  return Buffer.from(data, "utf8");
}
function encodeOutput(buf, enc) {
  if (enc === "base64") return buf.toString("base64");
  if (enc === "hex") return buf.toString("hex");
  return buf.toString("utf8");
}
function aes(o, encrypt) {
  const alg = (o.mode ?? "cbc") === "ecb" ? "aes-128-ecb" : "aes-128-cbc";
  const key = decodeInput(o.key, o.keyEncoding);
  const iv = (o.mode ?? "cbc") === "ecb" ? null : decodeInput(o.iv ?? "", o.ivEncoding);
  const input = decodeInput(o.data, o.input);
  const opts = { padding: (o.padding ?? "pkcs7") === "none" ? 0 : void 0 };
  const c = encrypt ? createCipheriv(alg, key, iv, opts) : createDecipheriv(alg, key, iv, opts);
  const out = Buffer.concat([c.update(input), c.final()]);
  return encodeOutput(out, o.output);
}
function setupHost() {
  bindHost({
    http: async (req) => {
      const r = req;
      const { status, body, setCookies, headers } = await curl(r);
      return {
        status,
        url: r.url,
        headers: headers ?? {},
        setCookies: setCookies ?? [],
        body,
        truncated: false
      };
    },
    crypto: {
      md5: (s) => createHash("md5").update(s, "utf8").digest("hex"),
      sha1: (s) => createHash("sha1").update(s, "utf8").digest("hex"),
      sha256: (s) => createHash("sha256").update(s, "utf8").digest("hex"),
      hmacSha256: (k, s) => createHmac("sha256", k).update(s, "utf8").digest("hex"),
      base64Encode: (s) => Buffer.from(s, "utf8").toString("base64"),
      base64Decode: (s) => Buffer.from(s, "base64").toString("utf8"),
      aesEncrypt: (o) => aes(o, true),
      aesDecrypt: (o) => aes(o, false)
    },
    html: { select: () => [], selectOne: () => null },
    log: () => {
    }
  });
}

// scripts/health-probe.ts
init_log();
var argv = process.argv.slice(2);
var arg = (name, def = "") => {
  const eq = argv.find((a) => a.startsWith(`--${name}=`));
  if (eq) return eq.slice(name.length + 3);
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] ?? def : def;
};
var DIST = path2.resolve(arg("dist", "dist"));
var APPLY = argv.includes("--apply");
var ONLY = arg("only", "").split(",").map((s) => s.trim()).filter(Boolean);
var CONCURRENCY = Math.max(1, Number(arg("concurrency", "6")) || 6);
setupHost();
function readJson(p, fb = null) {
  try {
    return JSON.parse(fs2.readFileSync(p, "utf8"));
  } catch {
    return fb;
  }
}
function writeJson(p, obj, indent = 1) {
  fs2.mkdirSync(path2.dirname(p), { recursive: true });
  fs2.writeFileSync(p, JSON.stringify(obj, null, indent) + "\n", "utf8");
}
function md5(p) {
  return crypto.createHash("md5").update(fs2.readFileSync(p)).digest("hex");
}
function sha2562(p) {
  return crypto.createHash("sha256").update(fs2.readFileSync(p)).digest("hex");
}
var catalog = readJson(path2.join(DIST, "catalog.json"), null);
if (!catalog || !Array.isArray(catalog.sites)) {
  console.error("dist/catalog.json 不存在或格式错误（先 build）");
  process.exit(1);
}
var manifest = readJson(path2.join(DIST, "manifest.json"), {}) || {};
var version = manifest.version || catalog.version || "unknown";
var sitesRel = String(manifest.sitesConfig?.url ?? `./${version}/sites.json`).replace(/^\.\//, "");
var sitesPath = path2.join(DIST, sitesRel);
var healthPath = path2.join(DIST, "health.json");
var prevHealth = readJson(healthPath, null);
var prevMap = new Map((prevHealth?.items ?? []).map((x) => [x.key, x]));
var creds = void 0;
var KEYWORDS = {
  1: ["庆余年", "爱", "流浪地球"],
  2: ["庆余年", "流浪地球", "三体"],
  3: ["庆余年", "流浪地球", "三体", "爱", "1"],
  4: ["庆余年", "流浪地球", "三体"]
};
var SITE_TIMEOUT_MS = { 1: 22e4, 2: 16e4, 3: 12e4, 4: 9e4 };
var TIER1_MAX_RESULTS = 4;
var PAN_AGGREGATOR_KEYS = /* @__PURE__ */ new Set(["aipan-me-25", "yingmao-cangku"]);
function makeCtx(site) {
  return {
    site: {
      ...site,
      hosts: (site.hosts ?? []).map((h) => String(h).replace(/\/+$/, "")).filter(Boolean),
      headers: site.headers ?? {},
      routes: site.routes ?? {},
      limits: site.limits ?? { timeoutMs: 15e3, maxQps: 4, maxPages: 3 }
    },
    creds
  };
}
function firstEpisode(vod) {
  const playUrl = String(vod?.vod_play_url ?? "");
  const line = playUrl.split("$$$")[0] ?? "";
  const ep = line.split("#")[0] ?? "";
  const i = ep.indexOf("$");
  const tok = i >= 0 ? ep.slice(i + 1) : ep;
  const froms = String(vod?.vod_play_from ?? "");
  const flag = froms.split("#")[0] ?? "";
  return { tok, flag };
}
function playOk(p) {
  if (!p) return false;
  if (p.error_code) return false;
  const u = p.url;
  return typeof u === "string" ? u.length > 0 : Array.isArray(u) && u.length > 0;
}
async function mediaReachable(url, header) {
  try {
    const u = String(url ?? "").trim();
    if (!/^https?:\/\//i.test(u)) return false;
    const h = getHost();
    const resp = await h.http({
      url: u,
      method: "GET",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
        ...header && typeof header === "object" ? header : {},
        Range: "bytes=0-2047"
      },
      timeoutMs: 9e3,
      followRedirect: true,
      responseType: "text"
    });
    const status = Number(resp && resp.status);
    if (!(status >= 200 && status < 400)) return false;
    const body = String(resp && resp.body || "");
    if (!body) return false;
    if (/#EXTM3U/i.test(body.slice(0, 2048))) return true;
    const head = body.slice(0, 64).trim().toLowerCase();
    return !head.startsWith("<") && !/^(<!doctype|<html|<head|<body)/i.test(body.slice(0, 200).trim());
  } catch {
    return false;
  }
}
function withTimeout(promise, ms, label) {
  let timer;
  const t = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`timeout(${label} ${Math.round(ms / 1e3)}s)`)), ms);
  });
  return Promise.race([promise, t]).finally(() => clearTimeout(timer));
}
async function probeOne(site) {
  const started = Date.now();
  const prev = prevMap.get(site.key);
  const tier = Number(site.tier) || 0;
  const checkedAt = (/* @__PURE__ */ new Date()).toISOString();
  const base2 = {
    key: site.key,
    tier,
    name: site.name,
    module: site.module ?? site.key,
    checkedAt
  };
  const mod = PORTED[site.module ?? site.key];
  if (!mod) {
    return {
      ...base2,
      state: "down",
      stage: "module",
      reason: "no module",
      search: 0,
      lines: 0,
      play: null,
      lastOkAt: prev?.lastOkAt ?? null,
      consecutiveFails: (prev?.consecutiveFails ?? 0) + 1,
      probe: null
    };
  }
  const ctx = makeCtx(site);
  const kws = KEYWORDS[tier] ?? KEYWORDS[2];
  const panStyle = tier === 1 || PAN_AGGREGATOR_KEYS.has(site.key);
  let best = { search: 0, lines: 0, play: null, stage: "search", reason: "no result", keyword: "" };
  let ok = null;
  try {
    await withTimeout(
      (async () => {
        for (const kw of kws) {
          let list = [];
          try {
            const r = await mod.search(ctx, kw, 1);
            list = Array.isArray(r?.list) ? r.list : [];
          } catch (e) {
            best = { ...best, keyword: kw, reason: String(e?.message ?? e).slice(0, 140) };
            continue;
          }
          if (list.length === 0) {
            if (best.search === 0) best = { ...best, keyword: kw, reason: "search empty" };
            continue;
          }
          best.search = Math.max(best.search, list.length);
          best.keyword = kw;
          const items2 = panStyle ? list.slice(0, TIER1_MAX_RESULTS) : list.slice(0, 1);
          for (const item of items2) {
            let d;
            try {
              d = await mod.detail(ctx, String(item.vod_id ?? item.vodId ?? ""));
            } catch (e) {
              best = { ...best, stage: "detail", keyword: kw, reason: String(e?.message ?? e).slice(0, 140) };
              continue;
            }
            const v = d?.list?.[0];
            const lines = String(v?.vod_play_url ?? "").split("$$$").filter(Boolean).length;
            if (lines > 0) {
              best.lines = Math.max(best.lines, lines);
              best.stage = "detail";
            }
            if (lines === 0) {
              if (d?.message) best.reason = String(d.message).slice(0, 140);
              else if (best.lines === 0) best.reason = "detail no lines";
              continue;
            }
            if (panStyle) {
              ok = { ...base2, state: "ok", stage: "detail", keyword: kw, search: list.length, lines, play: tier === 1 ? "skip(tier1)" : "skip(pan-detail)", item: String(item.vod_id ?? ""), elapsedMs: Date.now() - started };
              break;
            }
            const { tok, flag } = firstEpisode(v);
            let p;
            try {
              p = await mod.play(ctx, tok, flag);
            } catch (e) {
              best = { ...best, stage: "play", keyword: kw, reason: String(e?.message ?? e).slice(0, 140) };
              continue;
            }
            let pOk = playOk(p);
            if (pOk && tier === 2 && p?.parse !== 1 && typeof p?.url === "string") {
              const reachable = await mediaReachable(p.url, p.header);
              if (!reachable) {
                pOk = false;
                best = { ...best, stage: "play", keyword: kw, reason: "media unreachable (stream check failed)" };
              }
            }
            best.play = pOk ? p?.parse === 1 ? "parse1" : "parse0" : "fail";
            if (pOk) {
              ok = {
                ...base2,
                state: "ok",
                stage: "play",
                keyword: kw,
                search: list.length,
                lines,
                play: best.play,
                item: String(item.vod_id ?? ""),
                elapsedMs: Date.now() - started
              };
              break;
            }
            best.stage = "play";
            best.reason = String(p?.message ?? "play failed").slice(0, 140);
          }
          if (ok) break;
        }
      })(),
      SITE_TIMEOUT_MS[tier] ?? 12e4,
      site.key
    );
  } catch (e) {
    best.reason = String(e?.message ?? e).slice(0, 140);
  }
  if (ok) {
    return { ...ok, lastOkAt: checkedAt, consecutiveFails: 0, probe: { keyword: ok.keyword, search: ok.search, lines: ok.lines, play: ok.play } };
  }
  return {
    ...base2,
    state: "down",
    stage: best.lines > 0 ? "play" : best.search > 0 ? "detail" : "search",
    keyword: best.keyword || kws[0],
    search: best.search ?? 0,
    lines: best.lines ?? 0,
    play: best.play ?? null,
    reason: best.reason || "failed",
    lastOkAt: prev?.lastOkAt ?? null,
    consecutiveFails: (prev?.consecutiveFails ?? 0) + 1,
    probe: { keyword: best.keyword || kws[0], search: best.search ?? 0, lines: best.lines ?? 0, play: best.play ?? "fail" },
    elapsedMs: Date.now() - started
  };
}
async function runPool(items2, worker, n) {
  const out = new Array(items2.length);
  let i = 0;
  const runners = Array.from({ length: Math.min(n, items2.length) }, async () => {
    while (true) {
      const idx = i++;
      if (idx >= items2.length) break;
      out[idx] = await worker(items2[idx]);
    }
  });
  await Promise.all(runners);
  return out;
}
var targets = catalog.sites.filter((s) => ONLY.length ? ONLY.includes(s.key) : true);
console.log(`[health] probing ${targets.length}/${catalog.sites.length} sites, concurrency=${CONCURRENCY}, creds=${creds ? "yes" : "no"}`);
var t0 = Date.now();
var done = 0;
var items = await runPool(
  targets,
  async (s) => {
    const r = await probeOne(s);
    done += 1;
    console.log(
      `[${String(done).padStart(3)}/${targets.length}] t${r.tier} ${String(r.key).padEnd(18)} ${r.state === "ok" ? "OK  " : "DOWN"} stage=${String(r.stage).padEnd(6)} s=${String(r.search).padStart(3)} l=${String(r.lines).padStart(3)} p=${String(r.play ?? "-").padEnd(12)} ${r.reason ? String(r.reason).slice(0, 60) : ""} ${r.elapsedMs ?? 0}ms`
    );
    return r;
  },
  CONCURRENCY
);
var okCount = items.filter((x) => x.state === "ok").length;
var byTier = {};
for (const x of items) {
  const t = String(x.tier);
  byTier[t] = byTier[t] || { ok: 0, total: 0 };
  byTier[t].total += 1;
  if (x.state === "ok") byTier[t].ok += 1;
}
var generatedAt = (/* @__PURE__ */ new Date()).toISOString();
var healthDoc = {
  schemaVersion: 1,
  generatedAt,
  version,
  criteria: {
    tier1: "search + detail(lines>0)；不从探活发起 play",
    tier234: "search + detail + play 全通",
    publish: "只发布 state===ok 的站点",
    keywords: KEYWORDS
  },
  summary: { total: items.length, ok: okCount, down: items.length - okCount, byTier, elapsedMs: Date.now() - t0 },
  items
};
writeJson(healthPath, healthDoc, 1);
console.log(`[health] done: ok=${okCount}/${items.length} ${JSON.stringify(byTier)} in ${Math.round((Date.now() - t0) / 1e3)}s -> ${healthPath}`);
if (APPLY) {
  const byKey = new Map(items.map((x) => [x.key, x]));
  const decorated = catalog.sites.map((s) => {
    const h = byKey.get(s.key);
    const health = h ? {
      state: h.state,
      checkedAt: h.checkedAt,
      okAt: h.lastOkAt ?? null,
      stage: h.stage,
      keyword: h.keyword ?? void 0,
      search: h.search ?? 0,
      lines: h.lines ?? 0,
      play: h.play ?? void 0,
      reason: h.reason ?? void 0,
      consecutiveFails: h.consecutiveFails ?? 0
    } : { state: "unverified", checkedAt: null, okAt: null, stage: "none", consecutiveFails: 0 };
    return { ...s, health };
  });
  const published = decorated.filter((s) => s.health && s.health.state === "ok");
  const prevSitesDoc = readJson(sitesPath, null) || {};
  const oldVer = String(prevSitesDoc.version ?? manifest.sitesConfig?.version ?? `${version}.1`);
  const prefix = `${version}.`;
  let nextSuffix = 1;
  if (oldVer.startsWith(prefix)) {
    const n = parseInt(oldVer.slice(prefix.length), 10);
    if (Number.isFinite(n) && n >= 0) nextSuffix = n + 1;
  }
  const sitesVersion = `${prefix}${nextSuffix}`;
  const sitesDoc = {
    schemaVersion: 1,
    version: sitesVersion,
    tempDirDefault: prevSitesDoc.tempDirDefault ?? "/IrisopticTemp",
    generatedAt,
    sites: published
  };
  writeJson(sitesPath, sitesDoc, 1);
  manifest.sitesConfig = {
    ...manifest.sitesConfig || {},
    url: manifest.sitesConfig?.url ?? `./${version}/sites.json`,
    sha256: sha2562(sitesPath),
    md5: md5(sitesPath),
    size: fs2.statSync(sitesPath).size,
    version: sitesVersion
  };
  const pt = {};
  for (const s of published) pt[String(s.tier)] = (pt[String(s.tier)] || 0) + 1;
  manifest.releaseNotes = `sites=${published.length} enabled=${published.length} tiers=${JSON.stringify(pt)}`;
  manifest.health = {
    generatedAt,
    total: items.length,
    ok: okCount,
    down: items.length - okCount,
    byTier
  };
  manifest.updatedAt = generatedAt;
  writeJson(path2.join(DIST, "manifest.json"), manifest, 2);
  const versionPath = path2.join(DIST, "version.json");
  const vdoc = readJson(versionPath, null);
  if (vdoc) {
    const names = new Set((vdoc.files || []).map((f) => f.name));
    names.add("health.json");
    names.add("manifest.json");
    const files = [...names].filter((n) => fs2.existsSync(path2.join(DIST, n))).map((n) => {
      const p = path2.join(DIST, n);
      return { name: n, size: fs2.statSync(p).size, md5: md5(p), sha256: sha2562(p) };
    });
    vdoc.files = files;
    vdoc.version = version;
    vdoc.sitesVersion = sitesVersion;
    vdoc.releaseNotes = manifest.releaseNotes;
    vdoc.updatedAt = generatedAt;
    vdoc.bundleMd5 = files.find((f) => f.name.endsWith("bundle.js"))?.md5 ?? vdoc.bundleMd5 ?? "";
    vdoc.sitesMd5 = files.find((f) => f.name.endsWith("sites.json"))?.md5 ?? vdoc.sitesMd5 ?? "";
    vdoc.healthMd5 = files.find((f) => f.name === "health.json")?.md5 ?? "";
    vdoc.health = manifest.health;
    writeJson(versionPath, vdoc, 2);
  }
  console.log(`[health] applied: published=${published.length}/${decorated.length}, sitesVersion=${sitesVersion}`);
  console.log(`[health] published keys: ${published.map((s) => s.key).join(",")}`);
}
process.exit(0);
