#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BASE_URL = 'https://plasomhom.com';
const LIVE = process.argv.includes('--live');

const failures = [];
const passes = [];

function ok(msg) { passes.push(`✅ ${msg}`); }
function fail(msg) { failures.push(`❌ ${msg}`); }
function assert(cond, msg) { cond ? ok(msg) : fail(msg); }

function extractJsonLd(html, label) {
  const matches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  assert(matches.length >= 1, `${label}: contains JSON-LD script block`);
  const graphs = [];
  for (const m of matches) {
    try {
      const parsed = JSON.parse(m[1]);
      if (Array.isArray(parsed['@graph'])) graphs.push(...parsed['@graph']);
      else graphs.push(parsed);
    } catch (err) {
      fail(`${label}: JSON-LD parse error: ${err.message}`);
    }
  }
  return graphs;
}

function hasType(node, t) {
  if (!node || !node['@type']) return false;
  return Array.isArray(node['@type']) ? node['@type'].includes(t) : node['@type'] === t;
}

// 1. Local HTML & JSON-LD checks
const htmlPages = [
  { file: 'index.html', route: '/', expectTypes: ['Organization', 'WebSite', 'WebPage', 'Product', 'Recipe', 'HowTo', 'FAQPage'], minFaq: 8 },
  { file: 'how-to-fry/index.html', route: '/how-to-fry/', expectTypes: ['Organization', 'WebPage', 'HowTo', 'Recipe', 'VideoObject'], minFaq: 0 },
  { file: 'price-shipping/index.html', route: '/price-shipping/', expectTypes: ['Organization', 'WebPage', 'Product'], minFaq: 0 },
  { file: 'faq/index.html', route: '/faq/', expectTypes: ['Organization', 'WebPage', 'FAQPage'], minFaq: 12 },
];

for (const page of htmlPages) {
  const full = path.join(ROOT, page.file);
  const html = fs.readFileSync(full, 'utf8');
  assert(html.includes('href="/llms.txt"') || html.includes('llms.txt'), `${page.file}: links to /llms.txt`);
  assert(html.includes('name="twitter:card"') && html.includes('property="og:image:alt"'), `${page.file}: has Twitter Card & og:image:alt`);
  assert(html.includes('href="/feed.xml"') && html.includes('href="/sitemap.xml"'), `${page.file}: advertises feed.xml & sitemap.xml`);
  assert(!html.includes('6 ธันวาคม 2569') && !html.includes('6 ธ.ค. 2569'), `${page.file}: zero stale Thai date`);
  assert(!html.includes('"dateModified": "2026-12-06"'), `${page.file}: zero stale dateModified`);

  const nodes = extractJsonLd(html, page.file);
  for (const t of page.expectTypes) {
    assert(nodes.some(n => hasType(n, t)), `${page.file}: JSON-LD includes @type ${t}`);
  }

  const org = nodes.find(n => hasType(n, 'Organization'));
  assert(Array.isArray(org?.knowsAbout) && org.knowsAbout.length >= 4, `${page.file}: Organization.knowsAbout populated`);
  assert(Array.isArray(org?.sameAs) && org.sameAs.includes('https://www.facebook.com/plasomhombaanrao'), `${page.file}: Organization.sameAs includes @plasomhombaanrao`);
  assert(html.includes('/assets/psh-telemetry.js'), `${page.file}: loads psh-telemetry.js (Meta Pixel)`);

  const wp = nodes.find(n => hasType(n, 'WebPage'));
  assert(wp?.dateModified === '2026-12-20', `${page.file}: WebPage.dateModified === 2026-12-20`);
  assert(Boolean(wp?.speakable?.cssSelector?.length), `${page.file}: WebPage.speakable configured`);

  const products = nodes.filter(n => hasType(n, 'Product'));
  if (products.length > 0) {
    assert(products.length === 2, `${page.file}: exactly 2 Product nodes`);
    for (const p of products) {
      const pid = p['@id'] || p.name;
      assert(Boolean(p.sku), `${page.file} (${pid}): has sku`);
      assert(Array.isArray(p.image) && p.image.length >= 2, `${page.file} (${pid}): has image array`);
      assert(p.offers?.priceValidUntil === '2027-12-31', `${page.file} (${pid}): has priceValidUntil`);
      assert(Boolean(p.offers?.hasMerchantReturnPolicy), `${page.file} (${pid}): has hasMerchantReturnPolicy`);
      const shipList = Array.isArray(p.offers?.shippingDetails) ? p.offers.shippingDetails : [];
      assert(shipList.length >= 2, `${page.file} (${pid}): has >= 2 shippingDetails options`);
      assert(shipList.every(s => Boolean(s.deliveryTime?.transitTime)), `${page.file} (${pid}): all shippingDetails include deliveryTime`);
      if (pid.includes('promo-3pack')) {
        assert(shipList.some(s => String(s.shippingRate?.value) === '0'), `${page.file} (${pid}): promo includes 0 THB FREE599 shipping offer`);
      }
    }
  }

  const recipe = nodes.find(n => hasType(n, 'Recipe'));
  if (page.expectTypes.includes('Recipe')) {
    assert(Array.isArray(recipe?.recipeIngredient) && recipe.recipeIngredient.length >= 3, `${page.file}: Recipe.recipeIngredient >= 3`);
    assert(Array.isArray(recipe?.recipeInstructions) && recipe.recipeInstructions.length === 3, `${page.file}: Recipe.recipeInstructions === 3`);
    assert(Boolean(recipe?.prepTime && recipe?.cookTime && recipe?.totalTime), `${page.file}: Recipe has prep/cook/totalTime`);
  }

  const faq = nodes.find(n => hasType(n, 'FAQPage'));
  if (page.minFaq > 0) {
    assert(Array.isArray(faq?.mainEntity) && faq.mainEntity.length >= page.minFaq, `${page.file}: FAQPage has >= ${page.minFaq} Q&As (got ${faq?.mainEntity?.length})`);
  }
}

// 2. Local AI text mirrors, robots.txt, sitemap.xml
const llms = fs.readFileSync(path.join(ROOT, 'llms.txt'), 'utf8');
const llmsFull = fs.readFileSync(path.join(ROOT, 'llms-full.txt'), 'utf8');
const indexMd = fs.readFileSync(path.join(ROOT, 'index.md'), 'utf8');
const robots = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8');
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const feedXml = fs.readFileSync(path.join(ROOT, 'feed.xml'), 'utf8');

for (const mdFile of ['how-to-fry/index.md', 'price-shipping/index.md', 'faq/index.md']) {
  const md = fs.readFileSync(path.join(ROOT, mdFile), 'utf8');
  assert(md.includes('2026-12-20') && md.length > 400, `${mdFile}: valid updated markdown mirror (${md.length} chars)`);
}
assert(feedXml.includes('<feed xmlns="http://www.w3.org/2005/Atom"') && feedXml.includes('2026-12-20T00:00:00+07:00'), 'feed.xml: valid Atom feed updated to 2026-12-20');

assert(llms.includes('2026-12-20') && !llms.includes('2026-12-06'), 'llms.txt: updated to 2026-12-20');
assert(indexMd.includes('2026-12-20') && !indexMd.includes('2026-12-06'), 'index.md: updated to 2026-12-20');
assert(llmsFull.includes('2026-12-20') && !llmsFull.includes('2026-12-06'), 'llms-full.txt: updated to 2026-12-20');
assert(llmsFull.length > indexMd.length + 1000, `llms-full.txt (${llmsFull.length} chars) is richer than index.md (${indexMd.length} chars)`);
assert(llmsFull.includes('PSH-TRIAL-3') && llmsFull.includes('PSH-PROMO-9'), 'llms-full.txt: includes SKUs');
assert(llmsFull.includes('English Reference Summary'), 'llms-full.txt: includes English GEO section');
assert(!sitemap.includes('2026-12-06') && sitemap.includes('2026-12-20'), 'sitemap.xml: updated lastmod to 2026-12-20');
assert(sitemap.includes('woven-platapian.webp') && sitemap.includes('logo-clean-1024.webp'), 'sitemap.xml: includes hero/brand images');

for (const bot of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'Google-CloudVertexBot', 'Gemini-Deep-Research']) {
  assert(robots.includes(`User-agent: ${bot}`), `robots.txt: explicitly allows ${bot}`);
}

// 2b. Content hub (recipes + guides) — every page must keep schema, canonical, mirror, sitemap/llms/feed entries,
//     a direct answer first, internal links, and zero unverifiable claims.
const hubPages = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'hub-pages.json'), 'utf8'));
const BANNED = [/อย\./, /รีวิว/, /(?<!ไข่)ดาว/, /ยอดขาย/, /อันดับ\s*1/, /ขายดีที่สุด/, /อร่อยที่สุด/, /ดีที่สุดในไทย/, /\d+\s*ปี/];
for (const hp of hubPages) {
  const rel = `${hp.slug}/index.html`;
  const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const pageUrl = `${BASE_URL}/${hp.slug}/`;
  assert(html.includes(`<link rel="canonical" href="${pageUrl}">`), `${rel}: canonical ${pageUrl}`);
  assert(fs.existsSync(path.join(ROOT, hp.slug, 'index.md')), `${rel}: has index.md mirror`);
  assert(sitemap.includes(`<loc>${pageUrl}</loc>`), `${rel}: listed in sitemap.xml`);
  assert(llms.includes(pageUrl) && llmsFull.includes(pageUrl), `${rel}: listed in llms.txt + llms-full.txt`);
  assert(feedXml.includes(`<id>${pageUrl}</id>`), `${rel}: listed in feed.xml`);
  const nodes = extractJsonLd(html, rel);
  const org = nodes.find(n => hasType(n, 'Organization'));
  assert(Array.isArray(org?.sameAs) && org.sameAs.includes('https://www.facebook.com/plasomhombaanrao'), `${rel}: Organization.sameAs includes @plasomhombaanrao`);
  assert(html.includes('/assets/psh-telemetry.js'), `${rel}: loads psh-telemetry.js (Meta Pixel)`);
  const wp = nodes.find(n => hasType(n, 'WebPage'));
  assert(Boolean(wp?.breadcrumb?.itemListElement?.length >= 2) && Boolean(wp?.dateModified), `${rel}: WebPage with breadcrumb + dateModified`);
  if (hp.kind === 'recipe') {
    const r = nodes.find(n => hasType(n, 'Recipe'));
    assert(Array.isArray(r?.recipeIngredient) && r.recipeIngredient.length >= 4, `${rel}: Recipe.recipeIngredient >= 4`);
    assert(Array.isArray(r?.recipeInstructions) && r.recipeInstructions.length >= 3, `${rel}: Recipe.recipeInstructions >= 3`);
    assert(Boolean(r?.totalTime && r?.prepTime && r?.cookTime), `${rel}: Recipe has prep/cook/totalTime`);
    const imgs = Array.isArray(r?.image) ? r.image : [];
    assert(imgs.length > 0 && imgs.every(u => fs.existsSync(path.join(ROOT, u.replace(BASE_URL + '/', '')))), `${rel}: Recipe images exist in /media`);
  }
  if (hp.kind === 'guide') {
    assert(nodes.some(n => hasType(n, 'Article')), `${rel}: has Article`);
    const fq = nodes.find(n => hasType(n, 'FAQPage'));
    assert(Array.isArray(fq?.mainEntity) && fq.mainEntity.length >= 3, `${rel}: FAQPage >= 3 Q&As`);
  }
  if (hp.kind !== 'hub') {
    const firstP = (html.match(/<p class="lead">([\s\S]*?)<\/p>/) || [])[1] || '';
    assert(firstP.replace(/<[^>]+>/g, '').length > 60, `${rel}: opens with a direct-answer lead paragraph`);
    const internal = new Set([...html.matchAll(/href="(\/(?:guide|recipes|how-to-fry|price-shipping|faq)\/[^"]*)"/g)].map(m => m[1]));
    assert(internal.size >= 4, `${rel}: >= 4 distinct internal links (got ${internal.size})`);
    assert(html.includes('https://shop.line.me/@406mldzx'), `${rel}: has order CTA`);
  }
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  for (const re of BANNED) assert(!re.test(text), `${rel}: no unverifiable claim matching ${re}`);
}
for (const f of ['index.html', 'how-to-fry/index.html', 'price-shipping/index.html', 'faq/index.html']) {
  assert(fs.readFileSync(path.join(ROOT, f), 'utf8').includes('href="/guide/"'), `${f}: links to /guide/ hub`);
}
const telemetrySrc = fs.readFileSync(path.join(ROOT, 'assets', 'psh-telemetry.js'), 'utf8');
assert(telemetrySrc.includes('1098325303265682') && telemetrySrc.includes('InitiateCheckout') && telemetrySrc.includes('DeepRead') && telemetrySrc.includes('fbclid') && telemetrySrc.includes('ttclid'), 'assets/psh-telemetry.js: Meta Pixel 1098325303265682 + DeepRead + fbclid + ttclid wired');

// 3. Optional live HTTP + header checks
if (LIVE) {
  const endpoints = [
    { path: '/', html: true },
    { path: '/how-to-fry/', html: true },
    { path: '/price-shipping/', html: true },
    { path: '/faq/', html: true },
    { path: '/llms.txt', utf8Text: true },
    { path: '/llms-full.txt', utf8Text: true },
    { path: '/index.md', utf8Text: true },
    { path: '/how-to-fry/index.md', utf8Text: true },
    { path: '/price-shipping/index.md', utf8Text: true },
    { path: '/faq/index.md', utf8Text: true },
    { path: '/feed.xml', utf8Text: true },
    { path: '/44987cf585fcf15a1e1d8cd052fec913.txt', utf8Text: false },
    { path: '/robots.txt', utf8Text: false },
    { path: '/sitemap.xml', utf8Text: false },
  ];

  for (const ep of endpoints) {
    const res = await fetch(`${BASE_URL}${ep.path}`, { redirect: 'follow' });
    assert(res.status === 200, `LIVE ${ep.path}: HTTP 200 (got ${res.status})`);
    const ct = res.headers.get('content-type') || '';
    const link = res.headers.get('link') || '';
    const xrt = res.headers.get('x-robots-tag') || '';
    if (ep.html) {
      assert(link.includes('/llms.txt'), `LIVE ${ep.path}: Link header advertises /llms.txt`);
      assert(xrt.includes('max-snippet:-1'), `LIVE ${ep.path}: X-Robots-Tag allows full snippets`);
    }
    if (ep.utf8Text) {
      assert(ct.toLowerCase().includes('charset=utf-8'), `LIVE ${ep.path}: Content-Type has charset=utf-8 (got "${ct}")`);
    }
  }

  for (const hp of hubPages) {
    const res = await fetch(`${BASE_URL}/${hp.slug}/`, { redirect: 'manual' });
    assert(res.status === 200, `LIVE /${hp.slug}/: HTTP 200 (got ${res.status})`);
    const hLink = res.headers.get('link') || '';
    const hXrt = res.headers.get('x-robots-tag') || '';
    assert(hLink.includes('/llms.txt'), `LIVE /${hp.slug}/: Link header advertises /llms.txt`);
    assert(hXrt.includes('max-snippet:-1'), `LIVE /${hp.slug}/: X-Robots-Tag allows full snippets`);
    const md = await fetch(`${BASE_URL}/${hp.slug}/index.md`, { redirect: 'manual' });
    assert(md.status === 200, `LIVE /${hp.slug}/index.md: HTTP 200 (got ${md.status})`);
    const mdCt = (md.headers.get('content-type') || '').toLowerCase();
    assert(mdCt.includes('charset=utf-8'), `LIVE /${hp.slug}/index.md: Content-Type has charset=utf-8 (got "${mdCt}")`);
  }
  for (const alt of ['https://plasomhom-site.holyboom18.workers.dev', 'https://www.plasomhom.com', 'http://plasomhom.com']) {
    const res = await fetch(`${alt}/guide/storage/`, { redirect: 'manual' });
    assert(res.status === 301 && (res.headers.get('location') || '') === `${BASE_URL}/guide/storage/`, `LIVE ${alt}: 301 → ${BASE_URL} (got ${res.status} ${res.headers.get('location')})`);
  }

  const secretRes = await fetch(`${BASE_URL}/scripts/verify_ai_seo.mjs`);
  assert(secretRes.status === 404, `LIVE /scripts/verify_ai_seo.mjs: blocked by .assetsignore (HTTP ${secretRes.status})`);
}

console.log(`AI SEO Verification Summary: ${passes.length} passed, ${failures.length} failed.`);
if (failures.length > 0) {
  console.error('\nFAILURES:\n' + failures.join('\n'));
  process.exit(1);
}
console.log('ALL CHECKS PASSED ✅');
