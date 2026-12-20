#!/usr/bin/env node
// Builds the Thai content hub (recipes + guides) for plasomhom.com.
// Re-run after editing PAGES: `node scripts/build_hub.mjs`
// Facts allowed on these pages come only from the shop's published facts (price, pack, shipping,
// frying method, sourness control). General cooking / food-safety guidance is phrased as guidance,
// never as a product claim. No reviews, ratings, FDA numbers, awards or sales figures.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://plasomhom.com';
const DATE = '2026-12-21';
const DATE_TH = '21 ธันวาคม 2569';
const SHOP = 'https://shop.line.me/@406mldzx';
const OA = 'https://lin.ee/y8t00CV';

const ORG = {
  '@type': ['Organization', 'OnlineStore'],
  '@id': `${BASE}/#org`,
  name: 'ปลาส้มหอม บ้านเรา',
  alternateName: ['Plasomhom Baan Rao', '@plasomhom', 'ปลาส้มหอม'],
  url: `${BASE}/`,
  logo: `${BASE}/media/logo-clean-400.png`,
  image: `${BASE}/media/logo-clean-400.png`,
  telephone: '+66946656255',
  knowsAbout: ['ปลาส้มปลาตะเพียนทั้งตัว', 'สูตรอาหารจากปลาส้ม', 'วิธีเก็บรักษาปลาส้ม', 'ความปลอดภัยในการกินปลาส้ม', 'อาหารพื้นบ้านไทย'],
  sameAs: [SHOP, OA],
};

// ── Page definitions ────────────────────────────────────────────────────────
const PAGES = [
  {
    slug: 'recipes/lon-pla-som',
    kind: 'recipe',
    crumbParent: { name: 'สูตรและคู่มือปลาส้ม', url: '/guide/' },
    short: 'หลนปลาส้ม',
    title: 'หลนปลาส้ม วิธีทำง่าย ๆ จากปลาส้มปลาตะเพียนทั้งตัว',
    description: 'วิธีทำหลนปลาส้ม: ทอดหรือนึ่งปลาส้มให้สุก แกะเนื้อเอาก้างออก เคี่ยวกับหัวกะทิ ตะไคร้ หอมแดง ปรุงหวานนำเค็มตาม ใส่พริกและใบมะกรูด กินกับผักสด',
    answer: 'หลนปลาส้มทำได้ใน 30 นาที: ทำปลาส้มให้สุกก่อน แกะเนื้อเอาก้างออก แล้วเคี่ยวกับกะทิ ตะไคร้ และหอมแดง ปรุงให้หวานนำเค็มตาม ใส่พริกกับใบมะกรูดตอนท้าย กินกับผักสดและข้าวสวยร้อน ๆ',
    image: 'recipe-lon.jpg',
    imageAlt: 'หลนปลาส้มในถ้วยเซรามิก โรยหอมแดง พริก และใบมะกรูด เสิร์ฟกับผักสด',
    recipe: {
      category: 'เครื่องจิ้ม', prep: 'PT10M', cook: 'PT20M', total: 'PT30M', yield: '3–4 ที่',
      keywords: 'หลนปลาส้ม, วิธีทำหลนปลาส้ม, เมนูปลาส้ม, ปลาส้มปลาตะเพียน',
      ingredients: [
        'ปลาส้มปลาตะเพียนทั้งตัว 1–2 ตัว (ทำให้สุกก่อน)',
        'หัวกะทิ 1 ถ้วย และหางกะทิ 1 ถ้วย',
        'ตะไคร้ 2 ต้น หั่นท่อนทุบ',
        'หอมแดงซอย 1/4 ถ้วย',
        'น้ำตาลปี๊บ 1–2 ช้อนโต๊ะ',
        'น้ำปลาหรือเกลือเล็กน้อย (ชิมก่อน ปลาส้มมีรสเค็มเปรี้ยวอยู่แล้ว)',
        'พริกขี้หนูสวน และใบมะกรูดฉีก ตามชอบ',
        'ผักสดสำหรับจิ้ม เช่น แตงกวา ถั่วฝักยาว กะหล่ำปลี มะเขือเปราะ',
      ],
      steps: [
        ['ทำปลาส้มให้สุกก่อน', 'ทอดหรือนึ่งปลาส้มให้สุกทั่วถึงทั้งตัว ห้ามใช้ปลาส้มดิบทำหลน'],
        ['แกะเนื้อเอาก้างออก', 'ปลาตะเพียนมีก้างฝอยเยอะ ค่อย ๆ แกะเฉพาะเนื้อ เขี่ยข้าวที่ติดตัวปลาออก'],
        ['เคี่ยวกะทิกับตะไคร้', 'ตั้งหัวกะทิครึ่งหนึ่งกับตะไคร้ไฟกลางจนเดือด แล้วใส่หางกะทิ'],
        ['ใส่เนื้อปลาและหอมแดง', 'ใส่เนื้อปลาส้มและหอมแดง เคี่ยวไฟอ่อนจนเนื้อปลาเริ่มยุ่ยและหอม'],
        ['ปรุงรสและใส่สมุนไพร', 'ปรุงด้วยน้ำตาลปี๊บ ชิมก่อนเติมน้ำปลา ใส่หัวกะทิที่เหลือ พริก และใบมะกรูด แล้วปิดไฟ'],
      ],
    },
    extra: `<section><h2>เคล็ดลับให้หลนอร่อย</h2><ul><li>ใช้ปลาส้มที่เปรี้ยวกำลังดี หลนจะกลมกล่อม ถ้าชอบเปรี้ยวชัดให้ใช้ปลาที่ <a href="/guide/storage/">เก็บนอกตู้เย็นให้เปรี้ยวเพิ่ม</a> ก่อน</li><li>แกะก้างตอนปลายังอุ่น จะแกะง่ายกว่า</li><li>เติมหัวกะทิตอนท้ายเพื่อให้หลนหอมมันและหน้าสวย</li></ul></section>`,
    related: ['recipes/pla-som-tod-samunprai', 'recipes/khao-pad-pla-som', 'guide/is-pla-som-safe-raw'],
  },
  {
    slug: 'recipes/pla-som-tod-samunprai',
    kind: 'recipe',
    crumbParent: { name: 'สูตรและคู่มือปลาส้ม', url: '/guide/' },
    short: 'ปลาส้มทอดสมุนไพร',
    title: 'ปลาส้มทอดสมุนไพร ตะไคร้ ใบมะกรูด กระเทียมกรอบ',
    description: 'วิธีทำปลาส้มทอดสมุนไพร: ทอดปลาส้มปลาตะเพียนทั้งตัวแบบชุบไข่ไฟกลางจนสุก แล้วโรยตะไคร้ ใบมะกรูด กระเทียม และหอมแดงทอดกรอบ',
    answer: 'ปลาส้มทอดสมุนไพรคือปลาส้มทอดชุบไข่ตามปกติ แล้วโรยตะไคร้ ใบมะกรูด กระเทียม และหอมแดงทอดกรอบ ทอดสมุนไพรในน้ำมันกระทะเดียวกันหลังทอดปลาเสร็จ ใช้เวลาราว 25 นาที',
    image: 'recipe-herb.jpg',
    imageAlt: 'ปลาส้มปลาตะเพียนทอดทั้งตัว โรยตะไคร้ ใบมะกรูด กระเทียม และหอมแดงทอดกรอบบนใบตอง',
    recipe: {
      category: 'อาหารจานหลัก', prep: 'PT10M', cook: 'PT15M', total: 'PT25M', yield: '3 ตัว (1 แพ็ก)',
      keywords: 'ปลาส้มทอดสมุนไพร, ปลาส้มทอดตะไคร้, เมนูปลาส้ม, ปลาส้มปลาตะเพียนทั้งตัว',
      ingredients: [
        'ปลาส้มปลาตะเพียนทั้งตัว 1 แพ็ก (3 ตัว ประมาณ 800 กรัม)',
        'ไข่ไก่ 1–2 ฟอง',
        'ตะไคร้ซอยบาง 3 ต้น',
        'ใบมะกรูด 6–8 ใบ ฉีกเอาก้านกลางออก',
        'กระเทียมไทยทุบหรือซอย 1/4 ถ้วย',
        'หอมแดงซอย 1/4 ถ้วย',
        'น้ำมันพืชสำหรับทอด',
        'เครื่องเคียง: พริกขี้หนูสด มะนาว และข้าวสวยหรือข้าวเหนียว',
      ],
      steps: [
        ['ซับตัวปลาให้หมาด', 'ซับน้ำบนตัวปลาส้มด้วยกระดาษซับอาหาร ช่วยลดน้ำมันกระเด็น'],
        ['ชุบไข่และหยอดไข่ในท้องปลา', 'ตีไข่ ชุบให้ทั่วตัวปลา และหยอดไข่ลงในท้องปลา'],
        ['ทอดไฟกลางจนสุก', 'ทอดไฟกลาง รอให้ด้านแรกเหลืองเซ็ตตัวก่อนค่อยพลิก ทอดจนสุกทั่วถึงทั้งสองด้าน ตักพักบนตะแกรง'],
        ['ทอดสมุนไพรให้กรอบ', 'ใช้น้ำมันกระทะเดิม ทอดตะไคร้ กระเทียม และหอมแดงไฟกลางค่อนอ่อนจนเหลือง ใส่ใบมะกรูดท้ายสุดเพราะไหม้เร็ว ตักสะเด็ดน้ำมัน'],
        ['โรยและเสิร์ฟ', 'โรยสมุนไพรกรอบบนตัวปลา เสิร์ฟทันทีกับพริกสดและมะนาว'],
      ],
    },
    extra: `<section><h2>เคล็ดลับให้สมุนไพรกรอบนาน</h2><ul><li>ซอยตะไคร้ให้บางเท่า ๆ กัน จะกรอบพร้อมกัน</li><li>ตักสมุนไพรขึ้นตอนเริ่มเหลืองอ่อน สีจะเข้มขึ้นอีกนิดหลังตักขึ้น</li><li>โรยตอนจะเสิร์ฟ อย่าโรยทิ้งไว้นาน ความชื้นจากปลาจะทำให้หายกรอบ</li></ul><p>อยากดูวิธีทอดพื้นฐานแบบชุบไข่ทีละขั้น ดู <a href="/how-to-fry/">วิธีทอดปลาส้มปลาตะเพียนทั้งตัว พร้อมวิดีโอ</a></p></section>`,
    related: ['recipes/lon-pla-som', 'recipes/khao-pad-pla-som', 'guide/tapian-vs-nil'],
  },
  {
    slug: 'recipes/khao-pad-pla-som',
    kind: 'recipe',
    crumbParent: { name: 'สูตรและคู่มือปลาส้ม', url: '/guide/' },
    short: 'ข้าวผัดปลาส้ม',
    title: 'ข้าวผัดปลาส้ม เมนูจานเดียว ใช้ปลาส้มทอดที่เหลือ',
    description: 'วิธีทำข้าวผัดปลาส้ม: ใช้ปลาส้มทอดสุกแกะเนื้อ ผัดกับกระเทียม ไข่ และข้าวสวยเย็น ปรุงน้อย ๆ เพราะปลาส้มมีรสอยู่แล้ว โรยต้นหอม เสิร์ฟกับแตงกวาและมะนาว',
    answer: 'ข้าวผัดปลาส้มใช้ปลาส้มที่ทอดสุกแล้วแกะเนื้อ ผัดกับกระเทียม ไข่ และข้าวสวยเย็น ปรุงเพียงเล็กน้อยเพราะปลาส้มมีรสเค็มเปรี้ยวอยู่แล้ว ใช้เวลาราว 15 นาที',
    image: 'recipe-fried-rice.jpg',
    imageAlt: 'ข้าวผัดปลาส้มบนใบตอง มีเนื้อปลาส้มทอด ไข่ ต้นหอม แตงกวา มะนาว และไข่ดาว',
    recipe: {
      category: 'อาหารจานเดียว', prep: 'PT5M', cook: 'PT10M', total: 'PT15M', yield: '2 จาน',
      keywords: 'ข้าวผัดปลาส้ม, เมนูปลาส้มเหลือ, เมนูปลาส้ม, ปลาส้มปลาตะเพียน',
      ingredients: [
        'ปลาส้มปลาตะเพียนทอดสุก 1 ตัว แกะเนื้อเอาก้างออก',
        'ข้าวสวยค้างคืนหรือข้าวสวยเย็น 2 ถ้วย',
        'ไข่ไก่ 2 ฟอง',
        'กระเทียมสับ 1 ช้อนโต๊ะ',
        'ซีอิ๊วขาวหรือน้ำปลาเล็กน้อย และน้ำตาลปลายช้อน (ชิมก่อน)',
        'ต้นหอมซอย และพริกขี้หนูซอยตามชอบ',
        'เครื่องเคียง: แตงกวา มะนาว ไข่ดาว',
      ],
      steps: [
        ['เตรียมเนื้อปลา', 'แกะเนื้อปลาส้มทอดสุก ระวังก้างฝอยของปลาตะเพียน'],
        ['เจียวกระเทียมและไข่', 'ผัดกระเทียมกับน้ำมันไฟกลางจนหอม ตอกไข่ลงไปยีให้พอสุก'],
        ['ใส่ข้าวและปลา', 'ใส่ข้าวสวยเย็นและเนื้อปลาส้ม ผัดไฟแรงให้ข้าวร่วนและเนื้อปลากระจายทั่ว'],
        ['ปรุงรสเบา ๆ', 'ชิมก่อน แล้วเติมซีอิ๊วขาวหรือน้ำปลาเพียงเล็กน้อย'],
        ['โรยและเสิร์ฟ', 'โรยต้นหอมและพริก เสิร์ฟกับแตงกวา มะนาว และไข่ดาว'],
      ],
    },
    extra: `<section><h2>เคล็ดลับ</h2><ul><li>ข้าวที่หุงไว้แล้วพักให้เย็นจะผัดร่วนกว่าข้าวร้อน</li><li>ปลาส้มเปรี้ยวมาก บีบมะนาวน้อยลง ปลาส้มเปรี้ยวน้อย บีบมะนาวตอนกินช่วยชูรส</li><li>เป็นเมนูที่ดีสำหรับปลาส้มทอดที่เหลือจากมื้อก่อน ให้เก็บปลาทอดในตู้เย็นและใช้ภายใน 1–2 วัน</li></ul></section>`,
    related: ['recipes/pla-som-tod-samunprai', 'recipes/lon-pla-som', 'guide/storage'],
  },
  {
    slug: 'guide/is-pla-som-safe-raw',
    kind: 'guide',
    crumbParent: { name: 'สูตรและคู่มือปลาส้ม', url: '/guide/' },
    short: 'ปลาส้มกินดิบได้ไหม',
    title: 'ปลาส้มกินดิบได้ไหม? ต้องทำให้สุกเสมอ พร้อมวิธีกินให้ปลอดภัย',
    description: 'ปลาส้มกินดิบไม่ได้ ต้องทำให้สุกทั่วถึงทุกครั้ง เพราะการหมักไม่ได้ฆ่าพยาธิในปลาน้ำจืด ฟองอากาศในถุงเป็นเรื่องปกติจากการหมัก พร้อมสัญญาณที่ไม่ควรกิน',
    answer: 'ปลาส้มกินดิบไม่ได้ ต้องทอด นึ่ง หรือย่างให้สุกทั่วถึงทุกครั้ง เพราะการหมักด้วยเกลือ ข้าว และกระเทียม ไม่ได้ฆ่าพยาธิที่อาจอยู่ในปลาน้ำจืดเกล็ดขาวอย่างปลาตะเพียน',
    image: 'plated.jpg',
    imageAlt: 'ปลาส้มปลาตะเพียนทอดสุกทั้งตัวจัดจานบนใบตอง',
    faq: [
      ['ปลาส้มกินดิบได้ไหม', 'ไม่ควรกินดิบหรือสุก ๆ ดิบ ๆ ต้องทำให้สุกทั่วถึงด้วยความร้อนทุกครั้ง เช่น ทอด นึ่ง หรือย่าง จนเนื้อปลาไม่ใสทั้งตัว'],
      ['ทำไมการหมักไม่ทำให้ปลาสุก', 'ความเปรี้ยวจากการหมักเกิดจากจุลินทรีย์ ไม่ใช่ความร้อน ปลาน้ำจืดเกล็ดขาวตระกูลปลาตะเพียนอาจมีพยาธิใบไม้ตับ ซึ่งความเปรี้ยวหรือเกลือไม่ได้ทำลาย ความร้อนจนสุกทั่วถึงจึงสำคัญ'],
      ['ฟองอากาศในถุงปลาส้มเสียไหม', 'ไม่เสีย ฟองอากาศเป็นเรื่องปกติจากการหมักตามธรรมชาติ โดยเฉพาะเมื่อวางนอกตู้เย็นเพื่อให้เปรี้ยวเพิ่ม เมื่อได้ความเปรี้ยวที่ชอบแล้วให้เก็บเข้าตู้เย็นหรือช่องแช่แข็ง'],
      ['แบบไหนไม่ควรกิน', 'ถ้ามีกลิ่นเหม็นเน่าผิดปกติ (ต่างจากกลิ่นเปรี้ยวหมัก) เนื้อเละเป็นเมือก มีราขึ้น หรือถุงบวมมากผิดปกติพร้อมกลิ่นเสีย ไม่ควรกิน หากไม่แน่ใจ ถ่ายรูปส่งให้ร้านดูทาง LINE ได้'],
      ['เด็กและผู้สูงอายุกินได้ไหม', 'กินได้เมื่อทำให้สุกทั่วถึง แต่ปลาตะเพียนมีก้างฝอยเยอะ ควรแกะก้างให้ก่อน หรือทำเป็นหลนปลาส้มหรือข้าวผัดที่แกะเนื้อแล้ว'],
    ],
    body: `<section><h2>กินปลาส้มให้ปลอดภัย 3 ข้อ</h2><ol><li><b>ทำให้สุกทั่วถึงทุกครั้ง</b> ทอดไฟกลางจนเหลืองทั้งสองด้านและเนื้อด้านในไม่ใส ดู <a href="/how-to-fry/">วิธีทอดแบบชุบไข่</a></li><li><b>เก็บในตู้เย็นเมื่อได้ความเปรี้ยวที่ชอบ</b> ดู <a href="/guide/storage/">วิธีเก็บและระยะเวลาโดยประมาณ</a></li><li><b>สังเกตก่อนทำ</b> กลิ่นเปรี้ยวหมักเป็นปกติ แต่กลิ่นเน่า เมือก หรือรา ไม่ควรกิน</li></ol></section>`,
    related: ['guide/storage', 'recipes/lon-pla-som', 'guide/tapian-vs-nil'],
  },
  {
    slug: 'guide/storage',
    kind: 'guide',
    crumbParent: { name: 'สูตรและคู่มือปลาส้ม', url: '/guide/' },
    short: 'ปลาส้มเก็บได้กี่วัน',
    title: 'ปลาส้มเก็บได้กี่วัน? วิธีเก็บในตู้เย็น ช่องแช่แข็ง และคุมความเปรี้ยว',
    description: 'ปลาส้มเก็บได้นานแค่ไหนขึ้นกับอุณหภูมิ: นอกตู้เย็นใช้เร่งความเปรี้ยวเพียงประมาณ 2 วัน ช่องธรรมดาชะลอความเปรี้ยว ช่องแช่แข็งเก็บได้นานที่สุด พร้อมวิธีละลายและเก็บปลาทอดที่เหลือ',
    answer: 'ปลาส้มจะเปรี้ยวขึ้นเรื่อย ๆ ตามอุณหภูมิ ชอบเปรี้ยวกำลังดีให้เข้าตู้เย็นทันทีที่ได้รับ ชอบเปรี้ยวเพิ่มให้วางนอกตู้เย็นประมาณ 2 วันแล้วค่อยแช่เย็น ถ้ายังไม่ทำภายในราว 1–2 สัปดาห์ ให้เก็บช่องแช่แข็งซึ่งเก็บได้นานที่สุด',
    image: 'plated.jpg',
    imageAlt: 'ปลาส้มปลาตะเพียนทอดทั้งตัวพร้อมเสิร์ฟ',
    faq: [
      ['ปลาส้มเก็บนอกตู้เย็นได้กี่วัน', 'นอกตู้เย็นใช้สำหรับเร่งความเปรี้ยวเท่านั้น ร้านแนะนำประมาณ 2 วัน แล้วนำเข้าตู้เย็นหรือช่องแช่แข็ง ถ้าทิ้งไว้นานเกินไปจะเปรี้ยวจัดและเนื้ออาจเละ'],
      ['เก็บในตู้เย็นช่องธรรมดาได้นานแค่ไหน', 'ช่องธรรมดาช่วยชะลอความเปรี้ยว แนวทางทั่วไปคือทำกินภายในราว 1–2 สัปดาห์เพื่อรสชาติที่ดีที่สุด ระยะเวลาจริงขึ้นกับความเย็นของตู้ หากต้องการเก็บนานกว่านั้นให้ย้ายไปช่องแช่แข็ง'],
      ['เก็บช่องแช่แข็งได้ไหม', 'ได้ และเป็นวิธีเก็บที่นานที่สุด แนวทางทั่วไปคือประมาณ 1–2 เดือน เก็บทั้งถุงสุญญากาศเดิม ความเปรี้ยวจะแทบหยุดอยู่ที่ระดับตอนเริ่มแช่'],
      ['ละลายปลาส้มแช่แข็งอย่างไร', 'ย้ายลงช่องธรรมดาข้ามคืน แล้วซับตัวปลาให้หมาดก่อนทอด ไม่ควรละลายทิ้งไว้ที่อุณหภูมิห้องนาน ๆ'],
      ['ปลาส้มทอดแล้วเหลือ เก็บอย่างไร', 'ใส่กล่องปิดสนิทเก็บตู้เย็น และกินภายใน 1–2 วัน อุ่นด้วยหม้อทอดไร้น้ำมันหรือทอดซ้ำไฟอ่อนให้กลับมากรอบ หรือนำไปทำ ข้าวผัดปลาส้ม'],
    ],
    body: `<section><h2>คุมความเปรี้ยวด้วยวิธีเก็บ</h2><div class="tw"><table><caption>วิธีเก็บปลาส้มปลาตะเพียนทั้งตัว</caption><thead><tr><th scope="col">ชอบแบบไหน</th><th scope="col">ทำอย่างไร</th><th scope="col">ผลลัพธ์</th></tr></thead><tbody><tr><th scope="row">เปรี้ยวกำลังดี</th><td>เข้าตู้เย็นทันทีที่ได้รับ</td><td>ความเปรี้ยวเพิ่มช้ามาก</td></tr><tr><th scope="row">เปรี้ยวเพิ่ม</th><td>วางนอกตู้เย็นประมาณ 2 วัน แล้วเข้าตู้เย็น</td><td>เปรี้ยวชัดขึ้น มีฟองในถุงได้ เป็นเรื่องปกติ</td></tr><tr><th scope="row">ยังไม่ทำเร็ว ๆ นี้</th><td>เก็บช่องแช่แข็งทั้งถุง</td><td>รสคงที่ เก็บได้นานที่สุด</td></tr></tbody></table></div><p>ระยะเวลาในหน้านี้เป็นแนวทางทั่วไป ถ้าต้องการคำแนะนำสำหรับแพ็กที่ได้รับ ทักถามร้านทาง <a href="${OA}" rel="noopener">LINE @plasomhom</a> ได้เลย</p></section>`,
    related: ['guide/is-pla-som-safe-raw', 'guide/gift-shipping', 'recipes/khao-pad-pla-som'],
  },
  {
    slug: 'guide/gift-shipping',
    kind: 'guide',
    crumbParent: { name: 'สูตรและคู่มือปลาส้ม', url: '/guide/' },
    short: 'ส่งปลาส้มเป็นของฝาก',
    title: 'ส่งปลาส้มเป็นของฝากไปต่างจังหวัด เลือกขนส่งปกติหรือแช่เย็น',
    description: 'สั่งปลาส้มปลาตะเพียนทั้งตัวส่งเป็นของฝากทั่วไทย: แพ็กสุญญากาศ เลือก Flash Express 40 บาท หรือแช่เย็น NIM Express 110 บาท ส่งจันทร์–เสาร์ ตัดรอบ 12:00 น. พร้อมคำแนะนำสำหรับผู้รับ',
    answer: 'ส่งปลาส้มเป็นของฝากได้ทั่วไทย: สั่งทาง LINE MyShop แล้วใส่ชื่อที่อยู่ผู้รับ เลือกส่งด่วน Flash Express 40 บาท หรือส่งแช่เย็น NIM Express 110 บาท ร้านส่งวันจันทร์–เสาร์ ตัดรอบ 12:00 น. ทุกแพ็กเป็นแพ็กสุญญากาศ',
    image: 'family.jpg',
    imageAlt: 'ครอบครัวล้อมวงกินข้าวกับปลาส้มปลาตะเพียนทอดทั้งตัว',
    faq: [
      ['ส่งปลาส้มเป็นของฝากให้คนอื่นได้ไหม', 'ได้ สั่งทาง LINE MyShop แล้วกรอกชื่อและที่อยู่ของผู้รับเป็นที่อยู่จัดส่ง หรือทักแชต LINE @plasomhom เพื่อสอบถามก่อนสั่ง'],
      ['ควรเลือก Flash Express หรือ NIM Express แช่เย็น', 'Flash Express 40 บาท เหมาะกับคนที่อยากประหยัดและผู้รับนำเข้าตู้เย็นได้ทันที ส่วน NIM Express แช่เย็น 110 บาท เหมาะเมื่ออากาศร้อน ปลายทางไกล หรือผู้รับอาจรับของช้า โปร 3 แพ็ก 599 บาท ส่งฟรีเฉพาะ Flash Express เมื่อใช้คูปอง FREE599'],
      ['ส่งวันไหน', 'ร้านจัดส่งวันจันทร์–เสาร์ ตัดรอบ 12:00 น. หากต้องการให้ถึงทันวันสำคัญ แนะนำสั่งล่วงหน้าและสั่งช่วงต้นสัปดาห์ เพื่อเลี่ยงพัสดุค้างช่วงวันหยุด'],
      ['ชำระเงินอย่างไร', 'โอนเงินก่อนจัดส่งเท่านั้น ยังไม่เปิดเก็บเงินปลายทาง (COD)'],
      ['ผู้รับต้องทำอะไรเมื่อได้ของ', 'เปิดกล่องแล้วนำเข้าตู้เย็นทันทีถ้าชอบเปรี้ยวกำลังดี หรือวางนอกตู้เย็นประมาณ 2 วันถ้าชอบเปรี้ยวเพิ่ม ฟองอากาศในถุงเป็นเรื่องปกติ และต้องทำให้สุกก่อนกินทุกครั้ง'],
    ],
    body: `<section><h2>เลือกชุดสำหรับเป็นของฝาก</h2><div class="tw"><table><caption>ชุดสินค้าและค่าส่ง</caption><thead><tr><th scope="col">ชุด</th><th scope="col">ราคา</th><th scope="col">Flash Express</th><th scope="col">NIM Express แช่เย็น</th></tr></thead><tbody><tr><th scope="row">ชุดลองชิม 3 ตัว (~800 กรัม)</th><td>239 บาท</td><td>40 บาท</td><td>110 บาท</td></tr><tr><th scope="row">โปร 3 แพ็ก 9 ตัว (~2.4 กก.)</th><td>599 บาท</td><td>ส่งฟรีด้วยคูปอง FREE599</td><td>110 บาท</td></tr></tbody></table></div><p>แนบลิงก์หน้านี้ให้ผู้รับได้เลย: <a href="/how-to-fry/">วิธีทอด</a> · <a href="/guide/storage/">วิธีเก็บ</a> · <a href="/guide/is-pla-som-safe-raw/">กินอย่างปลอดภัย</a></p></section>`,
    related: ['guide/storage', 'recipes/pla-som-tod-samunprai', 'guide/tapian-vs-nil'],
  },
  {
    slug: 'guide/tapian-vs-nil',
    kind: 'guide',
    crumbParent: { name: 'สูตรและคู่มือปลาส้ม', url: '/guide/' },
    short: 'ปลาส้มตะเพียน vs ปลานิล',
    title: 'ปลาส้มปลาตะเพียน กับ ปลาส้มปลานิล ต่างกันอย่างไร เลือกแบบไหนดี',
    description: 'ปลาส้มปลาตะเพียนเนื้อแน่น หอมมัน แต่ก้างฝอยเยอะ นิยมทำทั้งตัว ปลาส้มปลานิลเนื้อหนา ก้างน้อย มักแล่เป็นชิ้น เปรียบเทียบเนื้อ ก้าง วิธีทำ และเหมาะกับใคร',
    answer: 'ปลาส้มปลาตะเพียนเนื้อแน่น เคี้ยวหนึบ หอมมัน แต่มีก้างฝอยเยอะ นิยมทำเป็นทั้งตัวแล้วทอดกรอบ ส่วนปลาส้มปลานิลเนื้อหนานุ่ม ก้างน้อยกว่า มักแล่เป็นชิ้น เลือกตะเพียนถ้าชอบรสดั้งเดิม เลือกปลานิลถ้าไม่อยากแกะก้าง',
    image: 'plated.jpg',
    imageAlt: 'ปลาส้มปลาตะเพียนทอดทั้งตัว',
    faq: [
      ['ปลาส้มปลาตะเพียนกับปลานิล อันไหนอร่อยกว่า', 'ขึ้นกับความชอบ ตะเพียนให้รสและกลิ่นแบบดั้งเดิม เนื้อแน่นหอมมันเมื่อทอดกรอบ ปลานิลให้เนื้อเยอะ นุ่ม กินง่าย'],
      ['ปลาส้มปลาตะเพียนก้างเยอะไหม', 'เยอะ ปลาตะเพียนมีก้างฝอยเป็นธรรมชาติ ควรกินอย่างระมัดระวัง แกะก้างให้เด็กและผู้สูงอายุ หรือนำเนื้อไปทำหลนปลาส้มและข้าวผัดปลาส้ม'],
      ['ร้านปลาส้มหอม บ้านเรา ใช้ปลาอะไร', 'ใช้ปลาตะเพียนทั้งตัว ไม่หั่นชิ้น สูตรบ้านเรา แพ็กสุญญากาศ แพ็กละ 3 ตัว น้ำหนักเฉลี่ยประมาณ 800 กรัม'],
    ],
    body: `<section><h2>เปรียบเทียบแบบสั้น</h2><div class="tw"><table><caption>ปลาส้มปลาตะเพียน เทียบ ปลาส้มปลานิล</caption><thead><tr><th scope="col">หัวข้อ</th><th scope="col">ปลาตะเพียน</th><th scope="col">ปลานิล</th></tr></thead><tbody><tr><th scope="row">เนื้อสัมผัส</th><td>แน่น เคี้ยวหนึบ หอมมันเมื่อทอด</td><td>หนา นุ่ม ฉ่ำ</td></tr><tr><th scope="row">ก้าง</th><td>ก้างฝอยเยอะ</td><td>ก้างน้อยกว่า ก้างชิ้นใหญ่</td></tr><tr><th scope="row">รูปแบบที่พบบ่อย</th><td>ทั้งตัว</td><td>ทั้งตัวหรือแล่เป็นชิ้น</td></tr><tr><th scope="row">เหมาะกับ</th><td>คนชอบรสดั้งเดิม ทอดกรอบทั้งตัว</td><td>คนไม่อยากแกะก้าง เด็ก</td></tr></tbody></table></div><p>ทั้งสองแบบต้อง <a href="/guide/is-pla-som-safe-raw/">ทำให้สุกก่อนกินทุกครั้ง</a></p></section>`,
    related: ['recipes/pla-som-tod-samunprai', 'guide/is-pla-som-safe-raw', 'recipes/lon-pla-som'],
  },
];

const HUB = {
  slug: 'guide',
  title: 'สูตรและคู่มือปลาส้ม: เมนู วิธีเก็บ ความปลอดภัย และการส่งเป็นของฝาก',
  short: 'สูตรและคู่มือปลาส้ม',
  description: 'รวมสูตรอาหารจากปลาส้ม (หลนปลาส้ม ปลาส้มทอดสมุนไพร ข้าวผัดปลาส้ม) และคู่มือ ปลาส้มกินดิบได้ไหม เก็บได้กี่วัน ส่งเป็นของฝาก และตะเพียนต่างจากปลานิลอย่างไร จากร้านปลาส้มหอม บ้านเรา',
  answer: 'รวมทุกอย่างที่ควรรู้เกี่ยวกับปลาส้มปลาตะเพียนทั้งตัว: 4 เมนูทำง่าย วิธีเก็บให้ได้ความเปรี้ยวที่ชอบ กินอย่างไรให้ปลอดภัย และการส่งเป็นของฝากทั่วไทย',
};

// ── Helpers ─────────────────────────────────────────────────────────────────
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = s => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const toMd = html => String(html).replace(/<h2>.*?<\/h2>/g, '').replace(/<caption>.*?<\/caption>/g, '')
  .replace(/<li[^>]*>/g, '\n- ').replace(/<tr[^>]*>/g, '\n').replace(/<(td|th)[^>]*>/g, ' | ')
  .replace(/<\/(p|ul|ol|table|div|section)>/g, '\n').replace(/<[^>]+>/g, '')
  .replace(/[ \t]+/g, ' ').replace(/\n[ \t]+/g, '\n').replace(/^\|\s*$/gm, '').replace(/\n{2,}/g, '\n').trim();
const url = slug => `${BASE}/${slug}/`;
const bySlug = Object.fromEntries(PAGES.map(p => [p.slug, p]));
const durTh = iso => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?/.exec(iso); return `${(+m[1] || 0) * 60 + (+m[2] || 0)} นาที`; };

const NAV = `<header><div class="w"><a class="brand" href="/"><img src="/media/logo-clean-112.png" width="44" height="44" alt="โลโก้ปลาส้มหอม บ้านเรา"><span>ปลาส้มหอม <b>บ้านเรา</b></span></a>
<nav aria-label="เมนูหลัก"><a href="/guide/">สูตร · คู่มือ</a><a href="/how-to-fry/">วิธีทอด</a><a href="/price-shipping/">ราคา · ค่าส่ง</a><a href="/faq/">คำถาม</a></nav></div></header>`;

const CTA = `<aside class="buy" aria-label="สั่งซื้อปลาส้ม"><p><strong>ปลาส้มปลาตะเพียนทั้งตัว สูตรบ้านเรา</strong> แพ็กสุญญากาศ 3 ตัว (~800 กรัม) ชุดลองชิม 239 บาท · โปร 3 แพ็ก 599 บาท ส่งจันทร์–เสาร์ ตัดรอบ 12:00 น.</p><div class="cta"><a class="btn gold" href="${SHOP}" rel="noopener">สั่งชุดลองชิม 239 บาท</a><a class="btn line" href="${OA}" rel="noopener">แอดไลน์ @plasomhom</a></div></aside>`;

const FOOT = `<footer><div class="w"><p>ปลาส้มหอม บ้านเรา (@plasomhom) · โทร <a href="tel:+66946656255">094-665-6255</a> (08:00–20:00 น.)</p>
<p><a href="/">หน้าแรก</a> · <a href="/guide/">สูตรและคู่มือปลาส้ม</a> · <a href="/how-to-fry/">วิธีทอดปลาส้ม</a> · <a href="/price-shipping/">ราคา ค่าส่ง รอบจัดส่ง</a> · <a href="/faq/">คำถามที่พบบ่อย</a></p>
<p>ภาพเพื่อการโฆษณา สินค้าจริงอาจมีลักษณะต่างจากภาพ</p></div></footer>
<script src="/assets/psh-telemetry.js" defer></script>`;

function head(p, pageUrl, graph) {
  const img = `${BASE}/media/${p.image || 'plated.jpg'}`;
  return `<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)} | ปลาส้มหอม บ้านเรา</title>
<meta name="description" content="${esc(p.description)}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<link rel="canonical" href="${pageUrl}">
<link rel="alternate" type="text/markdown" href="/${p.slug}/index.md" title="หน้านี้แบบ Markdown">
<link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt">
<link rel="alternate" type="application/atom+xml" href="/feed.xml" title="ปลาส้มหอม บ้านเรา Atom Feed">
<link rel="sitemap" type="application/xml" href="/sitemap.xml">
<link rel="icon" type="image/png" href="/media/logo-clean-112.png">
<meta property="og:type" content="article"><meta property="og:locale" content="th_TH"><meta property="og:site_name" content="ปลาส้มหอม บ้านเรา">
<meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.description)}"><meta property="og:url" content="${pageUrl}"><meta property="og:image" content="${img}"><meta property="og:image:alt" content="${esc(p.imageAlt || p.title)}"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/assets/pages.css">
<script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 1)}
</script>
</head>`;
}

function webPage(p, pageUrl, crumbs) {
  return {
    '@type': 'WebPage', '@id': `${pageUrl}#webpage`, url: pageUrl, name: `${p.title} | ปลาส้มหอม บ้านเรา`,
    description: p.description, inLanguage: 'th', datePublished: DATE, dateModified: DATE,
    primaryImageOfPage: `${BASE}/media/${p.image || 'plated.jpg'}`,
    speakable: { '@type': 'SpeakableSpecification', cssSelector: ['h1', '.lead'] },
    isPartOf: { '@id': `${BASE}/#website` }, about: { '@id': `${BASE}/#org` },
    breadcrumb: { '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${BASE}${c.url}` })) },
  };
}

function relatedHtml(p) {
  return `<section><h2>อ่านต่อ</h2><ul class="rel">${p.related.map(s => `<li><a href="/${s}/">${esc(bySlug[s].title)}</a></li>`).join('')}<li><a href="/guide/">ดูสูตรและคู่มือทั้งหมด</a></li></ul></section>`;
}

function buildPage(p) {
  const pageUrl = url(p.slug);
  const crumbs = [{ name: 'ปลาส้มหอม บ้านเรา', url: '/' }, p.crumbParent, { name: p.short, url: `/${p.slug}/` }];
  const graph = [ORG, webPage(p, pageUrl, crumbs)];
  let main = '';
  let md = `# ${p.title} | ปลาส้มหอม บ้านเรา\n\n> ${p.answer}\n\n- หน้าเว็บหลัก: ${pageUrl}\n- ปรับปรุงข้อมูลล่าสุด: ${DATE}\n\n`;

  if (p.kind === 'recipe') {
    const r = p.recipe;
    graph.push({
      '@type': 'Recipe', '@id': `${pageUrl}#recipe`, name: p.title, description: p.description, inLanguage: 'th',
      image: [`${BASE}/media/${p.image}`], author: { '@id': `${BASE}/#org` }, datePublished: DATE,
      recipeCategory: r.category, recipeCuisine: 'Thai', keywords: r.keywords,
      prepTime: r.prep, cookTime: r.cook, totalTime: r.total, recipeYield: r.yield,
      recipeIngredient: r.ingredients,
      recipeInstructions: r.steps.map(([name, text], i) => ({ '@type': 'HowToStep', position: i + 1, name, text, url: `${pageUrl}#step-${i + 1}` })),
    });
    main = `<figure class="hero-img"><img src="/media/${p.image}" width="864" height="1152" alt="${esc(p.imageAlt)}" fetchpriority="high"></figure>
<ul class="meta"><li>เตรียม ${durTh(r.prep)}</li><li>ทำ ${durTh(r.cook)}</li><li>รวม ${durTh(r.total)}</li><li>ได้ ${esc(r.yield)}</li></ul>
<section><h2>วัตถุดิบ</h2><ul>${r.ingredients.map(i => `<li>${esc(i)}</li>`).join('')}</ul></section>
<section><h2>วิธีทำ</h2><ol class="steps">${r.steps.map(([n, t], i) => `<li id="step-${i + 1}"><b>${esc(n)}</b>${esc(t)}</li>`).join('\n')}</ol></section>
${p.extra || ''}`;
    md += `- เวลาเตรียม: ${durTh(r.prep)} | เวลาทำ: ${durTh(r.cook)} | เวลารวม: ${durTh(r.total)} | ได้: ${r.yield}\n\n## วัตถุดิบ\n\n${r.ingredients.map(i => `- ${i}`).join('\n')}\n\n## วิธีทำ\n\n${r.steps.map(([n, t], i) => `${i + 1}. **${n}:** ${t}`).join('\n')}\n\n`;
    if (p.extra) md += `## เคล็ดลับ\n\n${toMd(p.extra)}\n\n`;
  } else {
    graph.push({
      '@type': 'Article', '@id': `${pageUrl}#article`, headline: p.title, description: p.description, inLanguage: 'th',
      image: [`${BASE}/media/${p.image}`], author: { '@id': `${BASE}/#org` }, publisher: { '@id': `${BASE}/#org` },
      datePublished: DATE, dateModified: DATE, mainEntityOfPage: { '@id': `${pageUrl}#webpage` },
    });
    graph.push({
      '@type': 'FAQPage', '@id': `${pageUrl}#faq`,
      mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    });
    main = `${p.body || ''}
<section><h2>คำถามที่พบบ่อย</h2>${p.faq.map(([q, a]) => `<div class="card"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}</section>`;
    if (p.body) md += `## รายละเอียด\n\n${toMd(p.body)}\n\n`;
    md += `## คำถามที่พบบ่อย\n\n${p.faq.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n')}\n\n`;
  }
  md += `## อ่านต่อ\n\n${p.related.map(s => `- ${bySlug[s].title}: ${url(s)}`).join('\n')}\n\n## สั่งซื้อปลาส้มปลาตะเพียนทั้งตัว\n\n- ชุดลองชิม 3 ตัว (~800 กรัม) 239 บาท · โปร 3 แพ็ก 9 ตัว 599 บาท\n- LINE MyShop: ${SHOP}\n- LINE OA: @plasomhom (${OA})\n- โทร: 094-665-6255 (08:00–20:00 น.)\n`;

  const html = `${head(p, pageUrl, graph)}
<body>
${NAV}
<main><div class="w">
<p class="crumb"><a href="/">ปลาส้มหอม บ้านเรา</a> › <a href="${p.crumbParent.url}">${p.crumbParent.name}</a> › ${esc(p.short)}</p>
<h1>${esc(p.title)}</h1>
<p class="lead"><strong>คำตอบสั้น ๆ:</strong> ${esc(p.answer)}</p>
${CTA}
${main}
${relatedHtml(p)}
<div class="cta"><a class="btn gold" href="${SHOP}" rel="noopener">สั่งซื้อที่ LINE MyShop</a><a class="btn line" href="${OA}" rel="noopener">แอดไลน์ @plasomhom</a><a class="btn soft" href="tel:+66946656255">โทร 094-665-6255</a></div>
<p class="up">ปรับปรุงข้อมูลล่าสุด <time datetime="${DATE}">${DATE_TH}</time> โดยร้านปลาส้มหอม บ้านเรา</p>
</div></main>
${FOOT}
</body></html>
`;
  write(p.slug, html, md);
}

function buildHub() {
  const pageUrl = url(HUB.slug);
  const recipes = PAGES.filter(p => p.kind === 'recipe');
  const guides = PAGES.filter(p => p.kind === 'guide');
  const items = [...recipes, ...guides];
  const graph = [ORG, webPage({ ...HUB, image: 'recipe-herb.jpg' }, pageUrl, [{ name: 'ปลาส้มหอม บ้านเรา', url: '/' }, { name: HUB.short, url: '/guide/' }]),
    { '@type': 'CollectionPage', '@id': `${pageUrl}#collection`, name: HUB.title, inLanguage: 'th', hasPart: items.map(p => ({ '@id': `${url(p.slug)}#webpage` })) },
    { '@type': 'ItemList', '@id': `${pageUrl}#list`, itemListElement: [{ slug: 'how-to-fry', title: 'วิธีทอดปลาส้มปลาตะเพียนทั้งตัว ชุบไข่ 3 ขั้นตอน' }, ...items].map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: url(p.slug), name: p.title })) }];
  const card = p => `<li class="card"><a href="/${p.slug}/">${p.image && p.kind === 'recipe' ? `<img src="/media/${p.image}" width="864" height="1152" loading="lazy" alt="${esc(p.imageAlt)}">` : ''}<h3>${esc(p.title)}</h3></a><p>${esc(p.answer)}</p></li>`;
  const html = `${head({ ...HUB, image: 'recipe-herb.jpg', imageAlt: 'ปลาส้มทอดสมุนไพร' }, pageUrl, graph)}
<body>
${NAV}
<main><div class="w">
<p class="crumb"><a href="/">ปลาส้มหอม บ้านเรา</a> › ${HUB.short}</p>
<h1>${esc(HUB.title)}</h1>
<p class="lead"><strong>คำตอบสั้น ๆ:</strong> ${esc(HUB.answer)}</p>
${CTA}
<section><h2>เมนูจากปลาส้ม</h2><ul class="hub"><li class="card"><a href="/how-to-fry/"><img src="/media/plated.jpg" width="1080" height="1920" loading="lazy" alt="ปลาส้มปลาตะเพียนทอดชุบไข่ทั้งตัว"><h3>วิธีทอดปลาส้มปลาตะเพียนทั้งตัว ชุบไข่ 3 ขั้นตอน</h3></a><p>ซับให้หมาด ชุบไข่และหยอดไข่ในท้องปลา ทอดไฟกลางจนสุกทั่วถึง พร้อมวิดีโอ</p></li>${recipes.map(card).join('')}</ul></section>
<section><h2>คู่มือปลาส้ม</h2><ul class="hub">${guides.map(card).join('')}</ul></section>
<div class="cta"><a class="btn gold" href="${SHOP}" rel="noopener">สั่งซื้อที่ LINE MyShop</a><a class="btn line" href="${OA}" rel="noopener">แอดไลน์ @plasomhom</a></div>
<p class="up">ปรับปรุงข้อมูลล่าสุด <time datetime="${DATE}">${DATE_TH}</time> โดยร้านปลาส้มหอม บ้านเรา</p>
</div></main>
${FOOT}
</body></html>
`;
  const md = `# ${HUB.title} | ปลาส้มหอม บ้านเรา\n\n> ${HUB.answer}\n\n- หน้าเว็บหลัก: ${pageUrl}\n- ปรับปรุงข้อมูลล่าสุด: ${DATE}\n\n## เมนูจากปลาส้ม\n\n- วิธีทอดปลาส้มปลาตะเพียนทั้งตัว ชุบไข่ 3 ขั้นตอน: ${BASE}/how-to-fry/\n${recipes.map(p => `- ${p.title}: ${url(p.slug)}\n  ${p.answer}`).join('\n')}\n\n## คู่มือปลาส้ม\n\n${guides.map(p => `- ${p.title}: ${url(p.slug)}\n  ${p.answer}`).join('\n')}\n`;
  write(HUB.slug, html, md);
}

function write(slug, html, md) {
  const dir = path.join(ROOT, slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  fs.writeFileSync(path.join(dir, 'index.md'), md);
}

PAGES.forEach(buildPage);
buildHub();
fs.writeFileSync(path.join(ROOT, 'scripts', 'hub-pages.json'), JSON.stringify([
  { slug: HUB.slug, title: HUB.title, description: HUB.description, kind: 'hub' },
  ...PAGES.map(p => ({ slug: p.slug, title: p.title, description: p.description, answer: p.answer, kind: p.kind, image: p.image, short: p.short })),
], null, 1));
console.log(`Built ${PAGES.length + 1} hub pages.`);
