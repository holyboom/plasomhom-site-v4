#!/usr/bin/env node
// Wires the content hub into existing site files. Idempotent: safe to re-run.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://plasomhom.com';
const DATE = '2026-12-21';
const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'hub-pages.json'), 'utf8'));
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const wr = (f, s) => fs.writeFileSync(path.join(ROOT, f), s);
const xml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const MARK_S = '<!-- hub:start -->', MARK_E = '<!-- hub:end -->';
const between = (src, block) => {
  const re = new RegExp(`${MARK_S}[\\s\\S]*?${MARK_E}`);
  return re.test(src) ? src.replace(re, block) : null;
};

// 1. sitemap.xml
{
  let s = rd('sitemap.xml').replace(/\s*<!-- hub:start -->[\s\S]*?<!-- hub:end -->/, '');
  const urls = pages.map(p => {
    const img = p.image ? `\n    <image:image>\n      <image:loc>${BASE}/media/${p.image}</image:loc>\n      <image:title>${xml(p.title)}</image:title>\n    </image:image>` : '';
    return `  <url>\n    <loc>${BASE}/${p.slug}/</loc>\n    <lastmod>${DATE}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${p.kind === 'hub' ? '0.9' : '0.8'}</priority>${img}\n  </url>\n  <url>\n    <loc>${BASE}/${p.slug}/index.md</loc>\n    <lastmod>${DATE}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.5</priority>\n  </url>`;
  }).join('\n');
  s = s.replace('</urlset>', `  ${MARK_S}\n${urls}\n  ${MARK_E}\n</urlset>`);
  wr('sitemap.xml', s);
}

// 2. feed.xml
{
  let s = rd('feed.xml').replace(/\s*<!-- hub:start -->[\s\S]*?<!-- hub:end -->/, '');
  const entries = pages.map(p => `  <entry>\n    <title>${xml(p.title)}</title>\n    <link href="${BASE}/${p.slug}/"/>\n    <id>${BASE}/${p.slug}/</id>\n    <updated>${DATE}T00:00:00+07:00</updated>\n    <summary>${xml(p.answer || p.description)}</summary>\n  </entry>`).join('\n');
  s = s.replace('</feed>', `  ${MARK_S}\n${entries}\n  ${MARK_E}\n</feed>`);
  s = s.replace(/(<feed[\s\S]*?<updated>)[^<]+(<\/updated>)/, `$1${DATE}T00:00:00+07:00$2`);
  wr('feed.xml', s);
}

// 3. llms.txt + llms-full.txt
const llmsBlock = full => `${MARK_S}\n## สูตรและคู่มือปลาส้ม (Recipes & Guides)\n\n${pages.map(p => `- [${p.title}](${BASE}/${p.slug}/)${full && p.answer ? `: ${p.answer}` : ''} (Markdown: ${BASE}/${p.slug}/index.md)`).join('\n')}\n${MARK_E}\n`;
for (const [f, full] of [['llms.txt', false], ['llms-full.txt', true]]) {
  let s = rd(f);
  const rep = between(s, llmsBlock(full).trim());
  if (rep) s = rep;
  else if (s.includes('## English summary')) s = s.replace('## English summary', `${llmsBlock(full)}\n## English summary`);
  else s = s.trimEnd() + '\n\n' + llmsBlock(full);
  wr(f, s);
}

// 4. Homepage: header nav + footer links
{
  let s = rd('index.html');
  if (!s.includes('<a href="/guide/">สูตร · คู่มือ</a>')) {
    s = s.replace('<a href="#faq">คำถามที่พบบ่อย</a>\n    </nav>', '<a href="#faq">คำถามที่พบบ่อย</a>\n      <a href="/guide/">สูตร · คู่มือ</a>\n    </nav>');
  }
  if (!s.includes('href="/guide/">สูตรและคู่มือปลาส้ม')) {
    s = s.replace('<li><a href="faq/">คำถามที่พบบ่อยทั้งหมด</a></li>',
      '<li><a href="faq/">คำถามที่พบบ่อยทั้งหมด</a></li>\n              <li><a href="/guide/">สูตรและคู่มือปลาส้ม</a></li>\n              <li><a href="/recipes/lon-pla-som/">หลนปลาส้ม</a></li>\n              <li><a href="/guide/storage/">ปลาส้มเก็บได้กี่วัน</a></li>\n              <li><a href="/guide/is-pla-som-safe-raw/">ปลาส้มกินดิบได้ไหม</a></li>');
  }
  if (!s.includes('href="/guide/">ดูสูตรอื่นจากปลาส้ม')) {
    s = s.replace('<a href="how-to-fry/">ดูวิธีทอดฉบับเต็ม</a></p>', '<a href="how-to-fry/">ดูวิธีทอดฉบับเต็ม</a> · <a href="/guide/">ดูสูตรอื่นจากปลาส้ม</a></p>');
  }
  wr('index.html', s);
}

// 5. Existing subpages + 404: nav and footer
for (const f of ['how-to-fry/index.html', 'price-shipping/index.html', 'faq/index.html', '404.html']) {
  let s = rd(f);
  s = s.replace(/<nav aria-label="เมนูหลัก"><a href="(\.\.\/|\/)how-to-fry\/">วิธีทอด<\/a>/, (m, pre) => s.includes('สูตร · คู่มือ</a>') ? m : `<nav aria-label="เมนูหลัก"><a href="/guide/">สูตร · คู่มือ</a><a href="${pre}how-to-fry/">วิธีทอด</a>`);
  s = s.replace(/<a href="\.\.\/faq\/">คำถามที่พบบ่อย<\/a><\/nav>/, '<a href="../faq/">คำถาม</a></nav>');
  s = s.replace(/<a href="\/faq\/">คำถามที่พบบ่อย<\/a><\/nav>/, '<a href="/faq/">คำถาม</a></nav>');
  if (!s.includes('สูตรและคู่มือปลาส้ม</a>')) {
    s = s.replace(/(<p><a href="\.\.\/">หน้าแรก<\/a>)/, '$1 · <a href="/guide/">สูตรและคู่มือปลาส้ม</a>');
    s = s.replace(/(<li><a href="\/faq\/">คำถามที่พบบ่อย<\/a><\/li>)/, '$1<li><a href="/guide/">สูตรและคู่มือปลาส้ม</a></li>');
  }
  wr(f, s);
}

// 6. Cross-links from existing content into the hub
{
  let s = rd('how-to-fry/index.html');
  if (!s.includes('/recipes/pla-som-tod-samunprai/')) {
    s = s.replace('<section><h2>ปลาส้มที่ใช้ในวิธีนี้</h2>', '<section><h2>ทำเมนูอื่นต่อ</h2><p>ทอดเป็นแล้ว ลองต่อยอดเป็น <a href="/recipes/pla-som-tod-samunprai/">ปลาส้มทอดสมุนไพร</a> <a href="/recipes/lon-pla-som/">หลนปลาส้ม</a> หรือ <a href="/recipes/khao-pad-pla-som/">ข้าวผัดปลาส้ม</a> และอ่าน <a href="/guide/is-pla-som-safe-raw/">ทำไมต้องทำให้สุกทุกครั้ง</a></p></section>\n<section><h2>ปลาส้มที่ใช้ในวิธีนี้</h2>');
    wr('how-to-fry/index.html', s);
  }
  let p = rd('price-shipping/index.html');
  if (!p.includes('/guide/gift-shipping/')) {
    p = p.replace('<section><h2>ในแพ็กมีอะไร</h2>', '<section><h2>ส่งเป็นของฝาก</h2><p>ส่งให้ครอบครัวหรือเพื่อนต่างจังหวัดได้ ดู <a href="/guide/gift-shipping/">วิธีส่งปลาส้มเป็นของฝาก และเลือกขนส่งปกติหรือแช่เย็น</a> และ <a href="/guide/storage/">วิธีเก็บเมื่อได้รับของ</a></p></section>\n<section><h2>ในแพ็กมีอะไร</h2>');
    wr('price-shipping/index.html', p);
  }
  let q = rd('faq/index.html');
  if (!q.includes('/guide/storage/')) {
    q = q.replace('<div class="cta">', '<section><h2>อ่านเพิ่ม</h2><ul><li><a href="/guide/storage/">ปลาส้มเก็บได้กี่วัน</a></li><li><a href="/guide/is-pla-som-safe-raw/">ปลาส้มกินดิบได้ไหม</a></li><li><a href="/guide/tapian-vs-nil/">ปลาส้มตะเพียนต่างจากปลานิลอย่างไร</a></li><li><a href="/recipes/lon-pla-som/">หลนปลาส้ม</a></li></ul></section>\n<div class="cta">');
    wr('faq/index.html', q);
  }
}
console.log('Hub wired into sitemap, feed, llms, homepage and subpages.');
