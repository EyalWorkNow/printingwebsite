// Generates the /fashion store photos through OpenRouter: per product one packshot (recraft, pastel studio backdrop) and
// 3 shots on different models (seedream image-to-image with the packshot as reference, so the garment stays the same).
//   node --env-file=.env.local scripts/gen-fashion.mjs [productId…]
// Skips photos that already exist (delete a file to regenerate it). Stops at the budget; spend log in scripts/.gen-fashion-spend.json.
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import sharp from "sharp";
import { FASHION_ITEMS } from "../src/fashion/products.ts";

const KEY = process.env.OPENROUTER_API_KEY, BUDGET = 8; // USD (the key itself is capped at $10/month)
const OUT = "public/fashion", LOG = "scripts/.gen-fashion-spend.json", CONCURRENCY = 5;
mkdirSync(OUT, { recursive: true });
const spent = existsSync(LOG) ? JSON.parse(readFileSync(LOG, "utf8")) : { usd: 0, n: 0 };

const MODELS = [
  "a woman in her late 20s with long dark wavy hair and olive skin",
  "a woman in her early 30s with a short blonde bob and fair skin",
  "a Black woman in her mid 20s with natural curly hair",
  "an East Asian woman in her 30s with sleek straight black hair",
  "a red-haired woman in her 20s with freckles",
  "a woman in her 40s with shoulder-length chestnut hair",
  "a Middle Eastern woman in her 30s with long brown hair in a low bun",
];
const POSES = {
  garment: ["full-body shot, standing facing the camera, relaxed natural pose", "full-body shot, three-quarter angle, walking mid-step", "medium shot from the waist up, natural candid pose showing the fabric details"],
  bag: ["full-body shot, carrying the bag naturally", "medium shot, holding the bag at waist height, the bag in sharp focus", "close-up of the bag on her shoulder, focus on the bag"],
  jewelry: ["head-and-shoulders portrait, the jewelry clearly visible", "close-up beauty shot focused on the jewelry", "medium shot, elegant natural pose, the jewelry visible"],
  worn: ["medium shot wearing it, the item clearly visible", "full-body shot, simple styled outfit with the item", "close-up focused on the item as worn"],
};

const packshot = (p) => p.kind === "garment"
  ? `Professional e-commerce packshot of ${p.en}, displayed on an invisible ghost mannequin (hollow, no visible mannequin, no head, no arms, no hands), centered, front view, whole garment in frame, soft diffused studio lighting, seamless ${p.bg} studio backdrop, no people, no text, no logo, photorealistic`
  : `Professional e-commerce still-life product photo of ${p.en}, centered, whole item in frame, soft diffused studio lighting, subtle soft shadow, seamless ${p.bg} studio backdrop, no people, no text, no logo, photorealistic`;
const onModel = (p, n) => `Fashion e-commerce photo: ${MODELS[(FASHION_ITEMS.indexOf(p) * 3 + n) % MODELS.length]} wearing exactly the ${p.kind === "bag" ? "bag" : "item"} from the reference image (${p.en}) — keep the identical color, material, shape and details. ${POSES[p.kind][n - 1]}. Styled simply with neutral complementary clothes. Professional fashion studio lighting, seamless ${p.bg} studio backdrop, no mannequin, no text, photorealistic, portrait orientation.`;

async function call(path, body) {
  if (spent.usd >= BUDGET) throw new Error(`budget reached: $${spent.usd.toFixed(2)}`);
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`https://openrouter.ai/api/v1/${path}`, { method: "POST", headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && !j.error) { spent.usd += j.usage?.cost ?? 0; spent.n++; writeFileSync(LOG, JSON.stringify(spent)); return j; }
    if (attempt >= 3) throw new Error(JSON.stringify(j.error ?? r.status));
    await new Promise((res) => setTimeout(res, 3000 * attempt));
  }
}
// ponytail: 1200px webp is plenty for a product page; the 2048px originals aren't kept
const save = (buf, file) => sharp(buf).resize({ width: 1200, height: 1500, fit: "cover", position: "attention" }).webp({ quality: 82 }).toFile(file);

async function product(p) {
  const f0 = `${OUT}/${p.id}-0.webp`;
  if (!existsSync(f0)) {
    const j = await call("images/generations", { model: "recraft/recraft-v4.1-flash-v2", prompt: packshot(p), response_format: "b64_json" });
    await sharp(Buffer.from(j.data[0].b64_json, "base64")).resize({ width: 1200, height: 1500, fit: "cover" }).webp({ quality: 82 }).toFile(f0);
    console.log(`✓ ${f0}  (total $${spent.usd.toFixed(3)})`);
  }
  const ref = `data:image/jpeg;base64,${(await sharp(f0).jpeg({ quality: 85 }).toBuffer()).toString("base64")}`;
  await Promise.all([1, 2, 3].map(async (n) => {
    const f = `${OUT}/${p.id}-${n}.webp`;
    if (existsSync(f)) return;
    const j = await call("chat/completions", { model: "bytedance-seed/seedream-5-0-flash", modalities: ["image"], image_config: { aspect_ratio: "4:5" },
      messages: [{ role: "user", content: [{ type: "image_url", image_url: { url: ref } }, { type: "text", text: onModel(p, n) }] }] });
    const url = j.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    if (!url) throw new Error(`${p.id}-${n}: no image in response`);
    await save(Buffer.from(url.split(",", 2)[1], "base64"), f);
    console.log(`✓ ${f}  (total $${spent.usd.toFixed(3)})`);
  }));
}

const only = process.argv.slice(2);
const queue = FASHION_ITEMS.filter((p) => !only.length || only.includes(p.id));
const failed = [];
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  for (let p; (p = queue.shift()); ) await product(p).catch((e) => { failed.push(p.id); console.error(`✗ ${p.id}: ${e.message}`); });
}));
// manifest: which photos exist per product (the store shows only these)
const files = readdirSync(OUT);
const manifest = Object.fromEntries(FASHION_ITEMS.map((p) => [p.id, [0, 1, 2, 3].filter((n) => files.includes(`${p.id}-${n}.webp`)).map((n) => `/fashion/${p.id}-${n}.webp`)]));
writeFileSync("src/fashion/images.json", JSON.stringify(manifest, null, 1) + "\n");
console.log(`done: ${spent.n} images, $${spent.usd.toFixed(2)} total${failed.length ? `; failed: ${failed.join(", ")}` : ""}`);
