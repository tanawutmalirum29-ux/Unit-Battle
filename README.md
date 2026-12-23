# Unit Battle

[เล่นเกม](https://unitbattle.pages.dev) · [ลองระบบเติมเหรียญจำลอง](https://unitbattle-test.pages.dev) · [คู่มือ Android และการทดสอบ Google Play](docs/android-test.md)

เกมการ์ดต่อสู้ภาษาไทย จัดทีมฮีโร่ 4 ตัว เลือกด่านและตรวจศัตรูก่อนออกรบ ตัวเกมใช้ JavaScript และ Express บน Cloudflare Workers พร้อมฐานข้อมูล SQLite ของ Durable Objects หรือ PostgreSQL เซิร์ฟเวอร์คำนวณผลการต่อสู้ การสุ่ม เงิน และไอเทม

![หน้าผจญภัยของ Unit Battle](docs/adventure.jpg)

## เล่นครั้งแรก

เปิดเกมเพื่อดูแผนที่ ทีมเริ่มต้น และสมุดภาพได้ทันที กด **เริ่มต่อสู้** เพื่อเข้าสู่ระบบ สมัครด้วยชื่อและ PIN หรือสร้างบัญชีชั่วคราว จากนั้นกดเริ่มต่อสู้อีกครั้ง

- หน้าจอเกมปรับตามพื้นที่ที่มองเห็นและล็อกการซูม ปัดขึ้นลงได้ในสมุดภาพและรายการภารกิจ ส่วนคลังใช้ปุ่ม ‹ และ › เพื่อเปลี่ยนหน้า
- กด **เลือกด่าน** เพื่อเปิดแผนที่ตรงด่านที่เลือกไว้ ปัดขึ้นลงเพื่อดูด่านในบทนั้น เมื่อเปลี่ยนบท รายการจะเริ่มจากด่านแรกของบท กด **ไปด่านล่าสุด** เพื่อกลับไปด่านที่ปลดล็อกล่าสุด
- บัญชีใหม่ได้รับอัศวิน นักดาบฝึกหัด นักธนูเฉียบคม ศิษย์นักบวร และ 400 เหรียญ บัญชีเดิมยังใช้คลังของตัวเอง
- ถ้าเล่นแบบชั่วคราว ให้กดรูปโปรไฟล์แล้วเลือก **ผูกบัญชีด้วยชื่อและ PIN** ก่อนออกจากระบบหรือล้างข้อมูลเบราว์เซอร์
- ในหน้า **จัดทีม** เลือกช่องทีม แตะสมาชิกเพื่อนำออก เลือกการ์ดจากคลังเพื่อเพิ่ม และใช้ลูกศรเปลี่ยนลำดับ เกมซิงก์ชื่อ ลำดับสมาชิกทั้ง 5 ทีม และทีมที่เลือกแต่ละโหมดกับบัญชี เปิดเกมบนเครื่องที่มีทีมเดิมก่อนย้ายไปเล่นเครื่องใหม่
- กด **?** เพื่อเปิดคู่มือ 4 ขั้นและตั้งเสียงแยกกัน เพลงเริ่มต้นปิด เสียงเอฟเฟกต์เริ่มต้นเปิด แต่ละเครื่องจำค่าของตัวเอง
- แตะรูปสกิลบนตัวละครหรือในสนามเพื่อดูคำอธิบาย ตัวเลขมุมภาพคือระดับสกิล เมื่อภาพมืดลง ตัวเลขตรงกลางคือจำนวนเทิร์นที่รอ
- หากหลุดระหว่างเล่น ให้เปิดหน้าต่อสู้แล้วกด **สู้ต่อ** ภายใน 24 ชั่วโมงหลังการเล่นล่าสุด เซิร์ฟเวอร์ส่งสถานะเทิร์นที่บันทึกไว้กลับมา หากจบเกมไปแล้วระหว่างที่หลุด ใช้ **ดูผล** บนเครื่องเดิมได้
- หน้า **อัญเชิญ** แสดงจำนวนครั้งที่เหลือก่อนการันตีแยกแต่ละตู้ ดู [ราคา อัตราการันตี และสมดุลการต่อสู้](docs/balance.md)
- เลือก **ผจญภัย** เพื่อเล่น 500 ด่าน **ล่าบอส** เพื่อรับรางวัลตามความเสียหาย หรือ **หอคอยไร้สิ้นสุด** เพื่อไต่ 1,000 ชั้น ปรับความเร็วการต่อสู้ได้ 1–4 เท่า
- ใน **สมุดภาพ** ค้นหาฮีโร่ 61 ตัว ศัตรูและบอส 384 ตัว และอุปกรณ์ 158 แบบ แตะอุปกรณ์เพื่อดูค่าสถานะและชื่อกลุ่มที่สุ่มพบ
- ใน **ร้านค้า** ปัดขึ้นลงเพื่อดูสินค้า แตะการ์ดเพื่อดูราคาและสกิล ซื้อได้ระดับละ 1 ใบต่อรอบด้วยเหรียญหรือความทรงจำระดับเดียวกัน 50 ชิ้น ร้านเปลี่ยนสินค้าทุก 5 นาทีตามเวลาเซิร์ฟเวอร์
- เมนู **สังคม** รวมเพื่อน ผู้ช่วย กิลด์ PvP และอันดับการต่อสู้ ผู้ดูแลต้องเปิดซีซันก่อนเริ่มแข่ง PvP

| ผจญภัย | อัญเชิญอุปกรณ์ | ตลาด | สมุดภาพ |
| --- | --- | --- | --- |
| ![ผจญภัย](docs/mobile.jpg) | ![เลือกตู้](docs/summon.jpg) | ![ร้านค้า](docs/shop.jpg) | ![อุปกรณ์](docs/gear.jpg) |

## รันบนเครื่อง

ใช้ Node.js 24 และ npm เปิดเทอร์มินัลด้วยบัญชีผู้ใช้ทั่วไป เพราะ PostgreSQL ไม่อนุญาตให้รันเป็น root คำสั่งทั้งหมดเริ่มจากรากของ repo

```sh
git clone https://github.com/tanawutmalirum29-ux/Unit-Battle.git
cd Unit-Battle
npm ci
npm run dev:cf
```

เปิด [เกมบน Workers ในเครื่อง](http://127.0.0.1:8787/) คำสั่งนี้ใช้ Wrangler และ PostgreSQL ในเครื่องได้โดยไม่ต้องมีบัญชี Cloudflare หยุดด้วย Ctrl+C ถ้าต้องการทดลองผ่าน Node.js ใช้ `npm run dev` แล้วเปิด [localhost พอร์ต 3000](http://localhost:3000/)

ทั้งสองคำสั่งสร้างฐานข้อมูลสำหรับพัฒนาใน `.local/` อัตโนมัติและใช้ข้อมูลชุดเดียวกัน ให้เปิดทีละคำสั่ง เปลี่ยนพอร์ตเกมด้วย `PORT` และพอร์ต PostgreSQL ด้วย `LOCAL_PG_PORT` (ค่าเริ่มต้น 55432) ทั้งสองคำสั่งจะใช้ฐานข้อมูลในเครื่องเสมอ

## Deploy บน Cloudflare Workers

[worker.mjs](worker.mjs) ให้บริการเกมจาก [public/](public/) และรัน [Express API](api.js) บนโดเมนเดียวกัน ตั้งค่าที่ [wrangler.jsonc](wrangler.jsonc) เลือก **Workers** เพื่อให้ระบบบัญชี การต่อสู้ และการบันทึกข้อมูลทำงานด้วย ดู [คู่มือ Cloudflare ฉบับเต็ม](docs/cloudflare.md) สำหรับการตั้งค่า PostgreSQL, Hyperdrive, Secrets และตรวจหลัง deploy

ฐาน SQLite เดิมจะอัปเกรดอัตโนมัติเมื่อเริ่มใช้ Worker ใหม่ ถ้าใช้ PostgreSQL เดิม ให้สำรองข้อมูลแล้วรัน `npm run migrate` ก่อนเปิดเวอร์ชันนี้ เพื่อเพิ่มคอลัมน์ `pity` และ `team_setup` พร้อมตาราง `play_receipts` โดยเก็บข้อมูลเดิมไว้

1. เกมใหม่ใช้ฐาน SQLite ของ Durable Object ชื่อ `GameStore` ได้บนแผน Free โดย Wrangler สร้าง binding และ Worker สร้างตารางให้เมื่อเรียก API ครั้งแรก ถ้ามี PostgreSQL เดิม ให้ผูกฐานเดิมก่อนเปิดเกมตามคู่มือ
2. ใน Cloudflare เปิด **Workers & Pages** เลือกสร้าง Worker จาก GitHub แล้วเชื่อม repo `tanawutmalirum29-ux/Unit-Battle`
3. ตั้งค่าตามตาราง กรณีใช้ฐานในตัวให้เว้น `DATABASE_URL` และ `HYPERDRIVE` ไว้
4. เปิด `/health` เพื่อตรวจ Worker และ `/api/leaderboard/normal` เพื่อตรวจการอ่านข้อมูล จากนั้นเปิด `/` เพื่อเข้าเกม

| การตั้งค่า Workers Builds | ค่า |
| --- | --- |
| Worker name | `unit-battle` |
| Production branch | `main` |
| Root directory | `/` (ราก repo) |
| Node.js | `24` ตาม [.node-version](.node-version) |
| Build command | `npm run build` |
| Deploy command สำหรับ `main` | `npx wrangler deploy` |
| Deploy command สำหรับสาขาทดสอบ | `npx wrangler preview` |

## แยกระบบผู้ดูแลออกจาก Pages

- ผู้เล่นใช้ `https://unitbattle.pages.dev` ตามเดิม โดย Pages ส่งเฉพาะ API ผู้เล่นผ่าน Service Binding `GAME` ไปยัง Worker `unit-battle`
- ผู้ดูแลใช้ URL ของ Worker โดยตรง ต่อท้าย `/admin-251029` (ดูโดเมนจริงใน Cloudflare Dashboard ของ Worker)
- ตั้ง `ADMIN_CODE` เป็น Runtime Secret เฉพาะ Worker ไม่ใช่ Pages หรือ Build variable; ไม่ตั้งจะปิดการเข้าสู่ระบบผู้ดูแล
- Pages ทั้งเกมหลักและเกมทดสอบปฏิเสธหน้าและ API แอดมิน รวมถึงไฟล์และ URL ที่เข้ารหัส ก่อนส่งผ่าน binding
- ไม่เปลี่ยน binding ฐานข้อมูลหรือชื่อ Durable Object เดิม ทดสอบด้วย `node --test test/portal.test.js` และ `npm run test:cf` ก่อนเผยแพร่ทั้งสองบริการ

## ใช้ Node.js กับ PostgreSQL ที่เตรียมไว้หรือ Railway

ตั้ง root directory ของบริการเป็น `/` แล้วกำหนดตัวแปรของโฮสต์หรือสร้างไฟล์ `.env` ที่รากตาม [.env.example](.env.example) เก็บรหัสผ่านและค่าจริงไว้นอก Git

| ตัวแปร | การใช้งาน |
| --- | --- |
| `DATABASE_URL` | สตริงเชื่อมต่อ PostgreSQL สำหรับ `npm run migrate` และ `npm start` |
| `PORT` | พอร์ต HTTP ของ Node.js ค่าเริ่มต้น 3000 |
| `ADMIN_CODE` | รหัสลับผู้ดูแล ใช้ค่าสุ่มยาวและไม่ซ้ำ ถ้าเว้นว่างระบบจะปิดการเข้าสู่ระบบผู้ดูแล |
| `GOOGLE_CLIENT_ID` | ตั้งเมื่อเปิด Google Sign-In และอนุญาตโดเมนของเกมใน Google Cloud แล้ว |

ใช้บัญชีฐานข้อมูลที่ติดตั้งส่วนขยาย `pgcrypto` ได้ สำรองข้อมูลก่อนรัน migration กับฐานข้อมูลเดิม

```sh
npm ci --omit=dev
npm run migrate
npm start
```

เปิดเกมที่ `/` ใช้ HTTPS ในระบบจริงเพื่อให้ติดตั้งเป็น PWA ได้ เกมยังต้องเชื่อมต่อเซิร์ฟเวอร์ระหว่างเล่น

## ตรวจสอบ

ติดตั้งด้วย `npm ci` รวม dev dependencies ก่อน แล้วเลือกคำสั่งจากตาราง

| คำสั่ง | สิ่งที่ตรวจสอบ |
| --- | --- |
| `npm run balance` | จำลองการต่อสู้ด่านละ 250 ครั้งด้วยลำดับสุ่มคงที่ |
| `npm run balance:pvp` | จำลอง PvP 18,300 ศึกด้วยทีมระดับเดียวกัน สลับฝั่งบุกและป้องกัน |
| `npm test` | ภาพ ข้อมูลเกม การย้ายทีมเดิม และการจำลองต่อสู้ |
| `npm run test:api` | ทดสอบผ่าน HTTP บน Node.js กับ PostgreSQL ชั่วคราว |
| `npm run test:cf` | ทดสอบ Worker ด้วย SQLite ใน Durable Object และ PostgreSQL ชั่วคราวแยกกัน |
| `npm run test:viewport` | จำลองจอโทรศัพท์และแท็บเล็ตใน Chromium เพื่อตรวจการปัด ซูม เปลี่ยนหน้า สมัครบัญชี และต่อสู้บน Worker ชั่วคราว |
| `npm run build` | ทดลองแพ็กไฟล์เกมและ Worker โดยไม่เผยแพร่ |

หาก Chromium อยู่ที่อื่น ให้ตั้ง `CHROMIUM_PATH` เป็นตำแหน่งไฟล์โปรแกรมก่อนรัน `npm run test:viewport` ค่าเริ่มต้นใช้ `/usr/bin/chromium` หรือ Chromium ที่ติดตั้งผ่าน Playwright

ชุดทดสอบ HTTP ครอบคลุมหน้าหลัก ลิงก์เดิม ไฟล์ภาพ เซสชันผู้ดูแล การผูกบัญชี การเปิดและเปลี่ยนซีซัน PvP พร้อมกัน การเปลี่ยนรอบร้านค้า การสุ่ม อัปเกรด รางวัล และการต่อสู้จริง

## แก้หน้าจอเกม

[game.html](public/pages/game.html) เป็น HTML ไฟล์เดียวสำหรับผู้เล่น ดูโครงหลักที่ `#app` และค้นหา `<template>` ด้วยชื่อในตาราง หน้าต่อสู้และรายการที่ขึ้นกับข้อมูลผู้เล่นจะสร้างจากโมดูล JS ของหน้านั้น

| หน้าจอหรือส่วนที่จะแก้ | JavaScript | CSS |
| --- | --- | --- |
| เมนูหลัก การเปลี่ยนหน้า และข้อมูลผู้เล่น | [app.js](public/js/ui/app.js) และ [shared.js](public/js/ui/shared.js) | [realm.css](public/css/realm.css) |
| ผจญภัย หอคอย ล่าบอส และทีมก่อนออกรบ | [adventure.js](public/js/ui/adventure.js) | [adventure.css](public/css/adventure.css) |
| สนามต่อสู้ เล่นเหตุการณ์ทีละจังหวะ และสรุปผล | [combat.js](public/js/ui/combat.js) | [combat.css](public/css/combat.css) |
| เอฟเฟกต์โจมตี ตัวเลขดาเมจ และการฟื้นพลัง | [effects.js](public/js/ui/effects.js) | [effects.css](public/css/effects.css) |
| ชื่อ ไอคอน สี และจำนวนเทิร์นของบัฟและดีบัฟ | [statuses.js](public/js/ui/statuses.js) | [statuses.css](public/css/statuses.css) |
| จัดทีม อัปเกรดตัวละครและสกิล อุปกรณ์ และสมุดภาพ | [roster.js](public/js/ui/roster.js) | [roster.css](public/css/roster.css) |
| ป๊อปอัปตัวละคร ข้อมูล เลเวล สกิล และอุปกรณ์ | [character.js](public/js/ui/character.js) | [character.css](public/css/character.css) |
| กรอบป๊อปอัปและอันดับการต่อสู้ | [shared.js](public/js/ui/shared.js) | [dialogs.css](public/css/dialogs.css) |
| ป้องกันซูม กดค้าง และลากภาพตั้งแต่เริ่มโหลด | [viewport.js](public/js/core/viewport.js) | [viewport-start.css](public/css/viewport-start.css) |
| ตัวกรองตู้สุ่มและการบันทึกเมื่อปิดหน้าต่าง | [summon-filters.js](public/js/ui/summon-filters.js) และ [market.js](public/js/ui/market.js) | [market.css](public/css/market.css) |
| ร้านค้า สุ่มตัวละคร และสุ่มอุปกรณ์ | [market.js](public/js/ui/market.js) | [market.css](public/css/market.css) |
| เมนูสังคมและการหยุดตัวจับเวลาเมื่อออกจากหน้า | [social.js](public/js/ui/social.js) | [social.css](public/css/social.css) |
| เพื่อนและผู้ช่วย `#friends-view` | [friends.js](public/js/ui/friends.js) | [friends.css](public/css/friends.css) |
| กิลด์ `#guild-view` | [guild.js](public/js/ui/guild.js) | [guild.css](public/css/guild.css) |
| PvP `#pvp-view` | [pvp.js](public/js/ui/pvp.js) | [pvp.css](public/css/pvp.css) |
| เข้าสู่ระบบ `#login-view` และบัญชี `#acctpOverlay` | [auth-ui.js](public/js/core/auth-ui.js) และ [account-panel.js](public/js/core/account-panel.js) | [auth-ui.css](public/css/auth-ui.css) และ [account-panel.css](public/css/account-panel.css) |
| ภารกิจ `#daily-view` และจดหมาย `#mail-view` | [daily-fab.js](public/js/core/daily-fab.js) และ [mail-fab.js](public/js/core/mail-fab.js) | [daily-fab.css](public/css/daily-fab.css) และ [mail-fab.css](public/css/mail-fab.css) |
| ขนาดจอ การหมุนเครื่อง และแบ่งหน้ารายการ | [pages.js](public/js/ui/pages.js) และ [viewport.js](public/js/core/viewport.js) | [viewport.css](public/css/viewport.css) |

- เพิ่มลิงก์ภายในเกมด้วย `data-screen` เพื่อสลับหน้าและใช้ปุ่มย้อนกลับได้ในเอกสารเดิม ทั้ง Node.js และ Worker อ่าน [page-routes.js](page-routes.js) เพื่อให้ลิงก์เดิม เช่น `/pages/guild.html?tab=boss` เปิดตรงหน้าที่ต้องการได้ เครื่องมือแอดมินกับหน้าตรวจไอคอนแยกจากเกมผู้เล่น
- [player.css](public/css/player.css) รวมรายชื่อสไตล์ที่ใช้งานจริง และ [build-client.mjs](scripts/build-client.mjs) รวมสคริปต์ที่ใช้ร่วมกับเซิร์ฟเวอร์และโมดูลจาก `app.js` เมื่อรัน `npm ci`, `npm start`, `npm run dev` หรือ Wrangler จะสร้าง `public/dist/game.html`, `game.css` และ `game.js` ให้อัตโนมัติ
- ขั้นตอนสร้างแพ็กฝัง `viewport-start.css` กับ `viewport.js` ไว้ต้น `<head>` ที่ตำแหน่ง `<!-- viewport-start -->` เพื่อป้องกันซูมและเมนูกดค้างก่อนดาวน์โหลดไฟล์อื่น
- ระหว่างเปิดเซิร์ฟเวอร์ Node.js หลังแก้ต้นฉบับ HTML, CSS หรือ JS ให้รัน `npm run build:client` แล้วรีเฟรชเพื่อทดสอบ ไฟล์ใน `public/dist/` จะถูกสร้างทับทุกครั้ง
- สถานะมาจาก [engine.js](battle/engine.js) ผ่าน [routes/battle.js](routes/battle.js) การ์ดจะแสดงจำนวนเทิร์น หรือพลังป้องกันที่เหลือสำหรับโล่ ผู้เล่นที่ตั้งค่าลดการเคลื่อนไหวยังเห็นไอคอนและตัวเลขได้
- เพิ่มภาพศัตรูหอคอยที่ `TOWER_ART` ใน [portraits.js](public/js/data/portraits.js) และใส่ WebP ใน [img/units](public/img/units) เกมสุ่มแยกตามตัวเมื่อเข้าชั้นและเก็บภาพเดิมจนจบการต่อสู้ ภาพไม่มีผลต่อสกิลหรือค่าสถานะ

## ข้อมูลเกม

- [ภาพตัวละคร](public/js/data/portraits.js) และ [ภาพอุปกรณ์](public/js/data/equipment-art.js) จับคู่ตามชื่อในฐานข้อมูล รูป WebP อยู่ใน [public/img](public/img)
- [ทีมเริ่มต้น](public/js/shared/starter.js) และ [สูตรค่าสถานะ](public/js/shared/battle-math.js) ใช้ร่วมกันทั้งหน้าเกมและเซิร์ฟเวอร์
- [ระบบต่อสู้](battle) และ [API](routes) ใช้ [SQLite](db/worker.sql) หรือ [PostgreSQL](db/schema.sql)
- เกมโหลดฟอนต์ Kanit จากโปรเจกต์โดยตรง ดู [สัญญาอนุญาตฟอนต์](public/fonts/Kanit-LICENSE.txt)

![สมุดภาพตัวละคร](docs/codex.jpg)
