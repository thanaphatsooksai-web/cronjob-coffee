#!/usr/bin/env node
/**
 * Generate the site's motion clips with the Higgsfield API (image-to-video).
 *
 *   npm run media -- hero            # cup-in-hand loop for the Hero
 *   npm run media -- cronny          # 3D Cronny loop for "Meet Cronny"
 *   npm run media -- all             # both
 *
 * Options
 *   --model seedance|kling   video model (default: seedance)
 *   --duration <sec>         clip length (default: 5)
 *   --no-apply               don't write the clip path into src/data/site.ts
 *   --dry-run                print what would be sent; no credentials, no network
 *
 * Credentials (never commit them): put ONE of these in .env.local or the shell
 *   HF_API_KEY_ID=...  and  HF_API_KEY_SECRET=...
 *   HF_CREDENTIALS=<key_id>:<key_secret>
 * Keys come from https://console.higgsfield.ai
 *
 * API flow (docs.higgsfield.ai): upload image → submit → poll status_url → download video.url
 */

import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const API = "https://api.higgsfield.ai";
const POLL_MS = 5000;
const TIMEOUT_MS = 20 * 60 * 1000;

/* ───────────── jobs ───────────── */

const BRAND_RULES =
  "Keep all artwork, logo and sleeve text exactly as in the image. Only brand colours: royal blue, deep navy, off-white. No text overlays, no glitch effects, no red.";

const JOBS = {
  hero: {
    input: "scripts/higgsfield/inputs/cup-hand-on-blue.jpg",
    output: "public/media/cup-hand-loop.mp4",
    siteKey: "heroLoop",
    prompt:
      "A hand gently lifts an iced cold brew in a royal-blue paper sleeve, ice cubes shift and condensation slowly drips down the cup. Flat royal blue (#0053CC) studio background, soft top light, product commercial, very subtle slow camera push-in, then settles back to the opening frame for a seamless loop. " +
      BRAND_RULES,
  },
  cronny: {
    input: "scripts/higgsfield/inputs/cronny-3d.jpg",
    output: "public/media/cronny-3d-run.mp4",
    siteKey: "cronnyLoop",
    prompt:
      "A glossy 3D blue mascot shaped like a six-armed asterisk with big googly eyes runs in place carrying a white coffee cup and a silver laptop. Bouncy, cheerful cartoon motion, the eyes blink once. Deep navy background (#0D317D) with a light-blue flower shape, soft studio light, seamless loop back to the opening frame. The mascot always has exactly six rounded arms and no mouth. " +
      BRAND_RULES,
  },
};

/* Each model's endpoint + body. Using the start image as the end frame makes the clip loop. */
const MODELS = {
  seedance: {
    path: "/bytedance/seedance-2.0/image-to-video",
    body: ({ imageUrl, prompt, duration }) => ({
      image_url: imageUrl,
      end_image_url: imageUrl,
      prompt,
      duration: clamp(duration, 4, 15),
      resolution: "1080p",
      generate_audio: false,
    }),
  },
  kling: {
    path: "/kling-video/v3.0/std/image-to-video",
    body: ({ imageUrl, prompt, duration }) => ({
      image_url: imageUrl,
      last_image_url: imageUrl,
      prompt: prompt.slice(0, 2500),
      duration: clamp(duration, 3, 15),
      sound: "off",
    }),
  },
};

/* ───────────── cli ───────────── */

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const VALUE_FLAGS = ["--model", "--duration"];
const target = args.find((a, i) => !a.startsWith("--") && !VALUE_FLAGS.includes(args[i - 1]));

const modelName = opt("model", "seedance");
const duration = Number(opt("duration", 5));
const dryRun = flag("dry-run");
const apply = !flag("no-apply");

if (!target || !(target === "all" || target in JOBS)) {
  console.error(`usage: npm run media -- <${[...Object.keys(JOBS), "all"].join("|")}> [--model seedance|kling] [--duration 5] [--dry-run] [--no-apply]`);
  process.exit(1);
}
if (!(modelName in MODELS)) fail(`unknown --model "${modelName}" (use: ${Object.keys(MODELS).join(", ")})`);
if (!Number.isFinite(duration)) fail("--duration must be a number");

/* ───────────── helpers ───────────── */

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, Math.round(v)));
}

function fail(msg) {
  console.error(`\n[FAIL] ${msg}`);
  process.exit(1);
}

const log = (tag, msg) => console.log(`${tag.padEnd(10)} ${msg}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Minimal .env.local reader (Node 21.5 has no process.loadEnvFile). Shell env wins. */
function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    const p = join(ROOT, file);
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}

function authHeader() {
  const { HF_API_KEY_ID: id, HF_API_KEY_SECRET: secret, HF_CREDENTIALS: pair } = process.env;
  const creds = pair || (id && secret ? `${id}:${secret}` : "");
  if (!creds.includes(":")) {
    fail(
      "No Higgsfield credentials found.\n" +
        "  Create a key at https://console.higgsfield.ai, then add to .env.local:\n" +
        "    HF_API_KEY_ID=...\n    HF_API_KEY_SECRET=...",
    );
  }
  return `Key ${creds}`;
}

async function api(method, path, { body, headers = {}, auth } = {}) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(path.startsWith("http") ? path : API + path, {
      method,
      headers: { Authorization: auth, ...(body ? { "Content-Type": "application/json" } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
    // Queue full / temporary unavailability: back off and retry (nothing was charged).
    if ((res.status === 429 || res.status === 503) && attempt <= 6) {
      const wait = Number(res.headers.get("retry-after")) * 1000 || 2 ** attempt * 2000;
      log("[WAIT]", `${res.status} from Higgsfield, retrying in ${Math.round(wait / 1000)}s`);
      await sleep(wait);
      continue;
    }
    const text = await res.text();
    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { raw: text };
    }
    if (!res.ok) {
      const detail = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail ?? data);
      if (res.status === 401) fail(`401 — credentials rejected: ${detail}`);
      fail(`${method} ${path} → ${res.status}: ${detail}`);
    }
    return data;
  }
}

/** Upload a local image via a presigned URL and return its public URL. */
async function upload(file, auth) {
  const contentType = file.endsWith(".png") ? "image/png" : file.endsWith(".webp") ? "image/webp" : "image/jpeg";
  const slot = await api("POST", "/files/generate-upload-url", { body: { content_type: contentType }, auth });
  // Presigned storage URL: send only the headers Higgsfield gave us — never our credentials.
  const put = await fetch(slot.upload_url, {
    method: "PUT",
    headers: slot.upload_headers ?? { "Content-Type": contentType },
    body: readFileSync(join(ROOT, file)),
  });
  if (!put.ok) fail(`upload of ${file} failed: ${put.status} ${await put.text()}`);
  return slot.public_url;
}

async function waitFor(statusUrl, auth) {
  const started = Date.now();
  let last = "";
  while (Date.now() - started < TIMEOUT_MS) {
    const s = await api("GET", statusUrl, { auth });
    if (s.status !== last) {
      log("[INFO]", `status: ${s.status} (${Math.round((Date.now() - started) / 1000)}s)`);
      last = s.status;
    }
    if (s.status === "completed") return s;
    if (s.status === "failed") fail(`generation failed: ${JSON.stringify(s.error ?? s)}`);
    if (s.status === "nsfw") fail("generation was flagged by the safety filter — adjust the prompt and retry.");
    if (s.status === "canceled") fail("generation was canceled.");
    await sleep(POLL_MS);
  }
  fail(`timed out after ${TIMEOUT_MS / 60000} min — check the request in Higgsfield Console: ${statusUrl}`);
}

/** Point src/data/site.ts at the new clip. */
function applyToSite(key, publicPath) {
  const p = join(ROOT, "src/data/site.ts");
  const src = readFileSync(p, "utf8");
  const re = new RegExp(`(${key}:\\s*)(null|"[^"]*")(\\s*as string \\| null)`);
  if (!re.test(src)) return log("[WARN]", `couldn't find media.${key} in src/data/site.ts — set it by hand to "${publicPath}"`);
  writeFileSync(p, src.replace(re, `$1"${publicPath}"$3`));
  log("[INFO]", `src/data/site.ts → media.${key} = "${publicPath}"`);
}

/* ───────────── run ───────────── */

loadEnv();

async function run(name) {
  const job = JOBS[name];
  const model = MODELS[modelName];
  if (!existsSync(join(ROOT, job.input))) fail(`missing input image: ${job.input}`);

  console.log(`\n> cronjob --render ${name}  (${modelName}, ${duration}s)`);

  if (dryRun) {
    const body = model.body({ imageUrl: "<uploaded image url>", prompt: job.prompt, duration });
    log("[DRY-RUN]", `upload ${job.input}`);
    log("[DRY-RUN]", `POST ${API}${model.path}`);
    console.log(JSON.stringify(body, null, 2));
    log("[DRY-RUN]", `→ download to ${job.output}${apply ? `, set media.${job.siteKey}` : ""}`);
    return;
  }

  const auth = authHeader();
  log("[INFO]", `uploading ${job.input}`);
  const imageUrl = await upload(job.input, auth);

  log("[INFO]", `submitting to ${model.path}`);
  const submitted = await api("POST", model.path, {
    body: model.body({ imageUrl, prompt: job.prompt, duration }),
    headers: { "Idempotency-Key": randomUUID() },
    auth,
  });
  log("[INFO]", `request ${submitted.request_id}`);

  const done = await waitFor(submitted.status_url ?? `/requests/${submitted.request_id}/status`, auth);
  const url = done.video?.url;
  if (!url) fail(`completed but no video.url in response: ${JSON.stringify(done)}`);

  // Higgsfield keeps outputs ~7 days — copy into the repo.
  const res = await fetch(url);
  if (!res.ok) fail(`download failed: ${res.status}`);
  const out = join(ROOT, job.output);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  const mb = (readFileSync(out).length / 1024 / 1024).toFixed(1);
  console.log(`[SUCCESS] ${job.output} (${mb} MB)`);
  if (Number(mb) > 6) log("[WARN]", "clip is large for the web — consider re-encoding (e.g. ffmpeg -crf 28).");

  if (apply) applyToSite(job.siteKey, "/" + job.output.replace(/^public\//, ""));
}

for (const name of target === "all" ? Object.keys(JOBS) : [target]) {
  await run(name);
}
console.log(dryRun ? "\n// dry run — nothing was sent." : "\n// TODO: Have a good day.");
