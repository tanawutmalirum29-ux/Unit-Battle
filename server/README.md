<!-- File: server/README.md -->
# UnitBattle — Server (anti-cheat leaderboard)

> บันทึกด้านล่างอธิบายระบบเซิร์ฟเวอร์และหน้าจอรุ่นก่อนการปรับ UI ดู [วิธีติดตั้งและคู่มือเกมปัจจุบัน](../README.md) สำหรับหน้าใหม่ใน `public/js/ui` การรันด้วย `npm run dev` และการตั้งค่า `ADMIN_CODE`

## ภาพรวมโปรเจกต์เดิม
เกมการ์ดต่อสู้ (card battle) แบบ web-based — Node.js/Express + PostgreSQL ฝั่งเซิฟ,
vanilla JavaScript ฝั่ง client (ไม่มี build step/framework) แนวคิดหลักคือ
**server-authoritative**: ทุกอย่างที่มีผลต่อเงิน/ไอเทม/สเตตัส/ผลการต่อสู้ เซิฟเวอร์เป็นคนคำนวณ/ตัดสินเองเสมอ
client ทำหน้าที่แสดงผลและ sync ค่าจากเซิฟกลับมาทับ local เท่านั้น (ดูรายละเอียด pattern นี้ในหัวข้อ
"Security patch" ด้านล่าง)

### โครงสร้างโฟลเดอร์
```
server/
├── server.js              # entry point, ผูก route ทั้งหมด, serve static ./public
├── package.json / railway.json / .env.example
├── db/                    # pool.js (pg client), schema.sql, migrate.js, helper query modules
├── middleware/             # auth.js, anticheat.js, asyncHandler.js
├── battle/                 # engine.js (จำลองผลการต่อสู้ฝั่งเซิฟ), stage-data.js, inf-data.js, team-builder.js
├── game-data/               # ค่าคงที่/ตารางเกมทั้งหมด (economy, gacha, guild, daily, badges, cosmetics, ...)
├── routes/                  # 1 ไฟล์ต่อ 1 กลุ่ม endpoint (auth, players, economy, guilds, pvp, daily, helpers, mailbox, admin, ...)
├── utils/                   # publicId.js
└── public/                  # โค้ดฝั่ง client ทั้งหมด (ไม่มี build step — เปิดเป็น static ตรงๆ)
    ├── pages/                # หน้า .html แต่ละหน้า (game/inf/boss/pvp/shop/deck/equip/guild/friends/account/...)
    ├── css/                  # theme.css, game.css, icons.css (ระบบไอคอน), battle-hub.css, game-hub.css, skills.css
    ├── js/
    │   ├── core/              # ระบบกลางที่ทุกหน้าใช้ร่วมกัน (api.js, auth-ui.js, deck.js, bag.js, hub-ui.js, ...)
    │   ├── modes/              # โค้ดเฉพาะแต่ละโหมด: NORMAL/ BOSS/ INF/ GUILDBOSS/
    │   ├── data/                # ตารางข้อมูลฝั่ง client (gacha/shop/equip/character/upgrade)
    │   ├── skills/               # ระบบสกิลการ์ด (useSkill.js + skillHandlers_part*.js)
    │   └── shared/                # ค่าคงที่ที่ client/server ใช้ร่วมกัน (battle-math.js, inf-data.js)
    └── icons/, stages/, .well-known/, manifest.json, sw.js  # PWA assets
```

### ฟีเจอร์หลักตอนนี้
- **โหมดต่อสู้:** Normal (เนื้อเรื่อง 500 ด่าน), Boss, Infinity (ไม่สิ้นสุด), Guild Boss — รวมหน้าเข้าเป็น
  hub เดียวแล้ว (ดูหัวข้อ "รวมหน้าโหมดต่อสู้" ด้านล่าง)
- **การ์ด/เศรษฐกิจ:** กาชา, ขาย/อัปเกรด/ใส่อุปกรณ์ ทั้งหมด server-authoritative
- **สังคม:** เพื่อน (ส่งคำขอ/ตอบรับ/ปฏิเสธ/ลบ), ระบบยืมตัวช่วย (helper lending), กิลด์ + บอสกิลด์ + ร้านค้ากิลด์
- **PvP**, ภารกิจ/ล็อกอินรายวัน, mailbox, badges/cosmetics (เหรียญรางวัล+กรอบโปรไฟล์), admin console ซ่อน
- **PWA:** manifest.json + sw.js ติดตั้งเป็นแอปได้บนมือถือ
- **UI:** ไอคอนทั้งหมดวาดด้วย CSS ล้วน (ไม่มี emoji/รูปภาพในส่วน UI แล้ว — ดูหัวข้อ "ระบบไอคอน CSS")

## แนวคิด (เดิม)
อนาคตจะเป็นเกม real-time PvP ทำให้ต้องระบบป้องกันแน่นในทุกจุดเพื่อไม่ให้ผู้เล่นได้ประโยชน์จากช่องโหว่

## Run lifecycle (server-authoritative)
1. `POST /api/runs/start` — client เริ่มเล่น → server บันทึกเวลาเริ่มเอง คืน `runId` + `token`
2. `POST /api/runs/:runId/stage-clear` — ทุกครั้งที่ผ่านด่าน client ยิงมาบอก → server เช็คว่า
   - ด่านต้องเรียงลำดับ (กันการข้ามด่าน/ปลอมด่านสูงๆ)
   - เวลาที่ผ่านมาต้อง ≥ เวลาขั้นต่ำที่เป็นไปได้จริงของเกม (กันสคริปต์ auto-win เร็วเกินจริง)
   - ถ้าผิดปกติ → run ถูก flag ทันที ไม่นับผล
3. `POST /api/runs/:runId/finish` — server คำนวณคะแนน/เวลาสุดท้ายจากข้อมูลที่ server เก็บเองทั้งหมด **ไม่ใช้ตัวเลขจาก client**

## สิ่งที่ต้องปรับให้ตรงเกมจริง
- `middleware/anticheat.js` → `MIN_MS_PER_STAGE` ต้องปรับตามเวลาผ่านด่านที่เร็วที่สุดที่เป็นไปได้จริงในเกม (เทียบจาก physics constants ที่มีอยู่แล้ว เช่น JUMP1, gravity)
- สูตรคะแนนใน `routes/runs.js` (`finish`) เป็นตัวอย่างเบื้องต้น ปรับสูตรจริงตามที่ต้องการ
- เกมฝั่ง client (ใน `public/`) ต้องเพิ่มโค้ดเรียก 3 endpoint นี้ตอนเริ่มเกม/ผ่านด่าน/จบเกม — ยังไม่ได้แก้ไฟล์เกมให้ เพราะต้องดู `battle.js`/`endroud.js` ก่อนว่าจุดไหนคือ "ผ่านด่าน"/"จบเกม"

## Deploy บน Railway
1. Push โปรเจกต์ทั้งหมด (`public/` + `server/`) ขึ้น GitHub
2. สร้าง Railway project ใหม่ → Add Service จาก repo, ตั้ง root directory เป็น `server/`
3. Add Railway Postgres plugin → จะได้ `DATABASE_URL` auto-inject เป็น env var
4. รัน migration ครั้งแรก: `railway run npm run migrate`
5. Deploy — Railway จะรัน `npm start` ตาม `railway.json`

## Security patch (ล่าสุด): ปิดช่องโหว่เศรษฐกิจที่เหลือฝั่ง client
รอบนี้ย้ายจุดที่ยังคำนวณเงิน/ไอเทม/สเตตัสฝั่ง client ล้วนๆ ไปเซิฟจนครบ ยกเว้นข้อที่ระบุว่า "ยังไม่ทำ" ด้านล่าง:
- **เงินระหว่างต่อสู้ (battle.js)** — เดิม `addMoney(reward)` ถูกเรียกตรงทุกครั้งที่ฆ่ามอนสเตอร์ เป็น global function เรียกจาก
  devtools console ได้เลย ตอนนี้เหลือแค่ log preview เงินจริงมาจาก `claim/normal`/`claim/inf` ที่เซิฟคำนวณเท่านั้น
- **เด็คไม่ sync กับเซิฟ** — เดิม `localStorage["deck"]` เป็นก้อนแยกจาก `player_economy.deck` บนเซิฟ ไม่เคย sync กลับ
  (ต่างจาก money/bag ที่มี `syncMoneyFromServer`/`syncBagFromServer` อยู่แล้ว) ผู้เล่นแก้ localStorage ใส่การ์ดปลอมได้
  ตอนนี้มี `js/core/deck.js` (`syncDeckFromServer`/`applyServerDeck`) ทำหน้าที่เดียวกัน และทุก endpoint ที่แก้ deck
  จะคืน deck ก้อนล่าสุดกลับมาเขียนทับ local เสมอ
- **ขายการ์ด** — เดิมมีตารางราคาขายอยู่ 2 ที่ (render.js กับ GACHA.html) ไม่ตรงกัน และคำนวณ/เพิ่มเงินฝั่ง client ล้วน
  ตอนนี้มี `POST /api/economy/sell` และ `/sell-all` เซิฟเช็คว่าการ์ดมีจริงในเด็คก่อนจ่ายเงินตามราคาเดียว (`SELL_PRICE_BY_RARITY`
  ใน `game-data/economy-data.js`)
- **อัปเกรดการ์ดแบบเสียเงิน+สุ่มสำเร็จ** — เดิมทั้ง cost, success rate, การสุ่ม, การบวกสเตตัส (`applyLevelGrowth`) อยู่ฝั่ง
  client ทั้งหมด (`upgrade.js`) ตอนนี้ port ไปเซิฟครบใน `POST /api/economy/upgrade/paid` (level ปกติ) และ
  `POST /api/economy/upgrade/duplicate` (ขึ้นดาวด้วยการ์ดซ้ำที่ Lv.10 ดาว 5–7 — เซิฟนับ/ตรวจการ์ดซ้ำเอง ไม่เชื่อจำนวนจาก client)
- **อัปเกรดการันตีด้วยชาร์ด** — endpoint `/api/economy/upgrade/guaranteed` มีอยู่แล้วแต่ client ไม่เคยเรียก (ยังคำนวณเอง
  ในเครื่อง) ตอนนี้ต่อสายแล้ว และแก้ endpoint ให้บวกสเตตัส (`applyLevelGrowth`) และจัดการ star-up/max ให้ตรงกับ
  `guaranteeUpgrade()` เดิม (ก่อนหน้านี้ endpoint แค่ `level + 1` เฉยๆ ไม่บวกสเตตัสเลย)

### แก้ล่าสุด (รอบนี้): ระบบอุปกรณ์ทั้งกาชาและสวมใส่ ย้ายไปเซิฟครบแล้ว
ทั้งสองข้อด้านล่างเคยเป็น client-only 100% (โกงได้จาก devtools console ตรงๆ) ตอนนี้ตามแพทเทิร์นเดียวกับ
`deck`/`bag`: เซิฟเก็บ column ใหม่ `player_economy.equip_bag` (JSONB array) และเป็นคนตัดสินทุกอย่างที่มีผลต่อ
เงิน/ไอเทม/สเตตัส — client แค่ยิง endpoint แล้วเขียนทับ local ด้วยสิ่งที่เซิฟตอบกลับมาเท่านั้น (เหมือน deck.js เดิม):

- **ระบบกาชาอุปกรณ์ (`js/data/equip-gacha.js`)** — เดิมสุ่มไอเทม คิดราคา หักเงิน แล้ว push เข้า
  `localStorage["equipBag"]` เองทั้งหมดในเครื่อง (เรียก `gachaEquipPull()` จาก console ได้ของฟรีไม่จำกัด)
  ตอนนี้ `EQUIP_GACHA_POOLS` + `rollEquipGachaOnce()` + `equipGachaCost()` ย้ายไป `game-data/economy-data.js`
  แล้ว และมี `POST /api/economy/equip-gacha/roll` เป็นคนหักเงิน/สุ่ม/เติม `equip_bag` เอง (พูลฝั่ง client ที่เหลือ
  ใช้แสดงผล banner/อัตราดรอปเท่านั้น ไม่มีผลต่อของจริง)
- **ระบบสวม/ถอด/ลบอุปกรณ์ (`js/data/equip.js`)** — เดิมอ่าน/เขียนทั้ง `deck` และ `equipBag` จาก localStorage
  ตรงๆ ทุกฟังก์ชัน (equip/unequip/delete) แก้ localStorage เองแล้วจบ ไม่มีเซิฟเช็คว่าไอเทมมีจริงหรือการ์ดมีจริง
  ตอนนี้มี `POST /api/economy/equip/equip`, `/equip/unequip`, `/equip/delete`, `/equip/delete-by-rarity`
  — ทุกตัวเซิฟเช็คว่าไอเทม/การ์ดมีอยู่จริงใน `player_economy` ของผู้เล่นคนนั้นก่อนย้ายข้อมูล (bonus/type ของ
  อุปกรณ์อ่านจากที่เซิฟเก็บเองเสมอ ไม่เชื่อค่าที่ client ส่งมา) มี `js/core/equipbag.js` (ตามแพทเทิร์น
  `core/deck.js`) คอย sync `equip_bag` จากเซิฟหลัง login และหลังทุก action
- ต้อง `npm run migrate` อีกรอบหลัง pull โค้ดนี้ เพราะมี `ALTER TABLE player_economy ADD COLUMN equip_bag`
  ใหม่ใน `schema.sql`
- หน้า `equip.html` และ `GACHAE.html` เพิ่ม script `core/api.js`, `core/auth-ui.js`, `core/deck.js`,
  `core/equipbag.js` เข้าไปแล้ว (ก่อนหน้านี้สองหน้านี้ไม่ได้โหลดสคริปต์ล็อกอิน/sync เลย)

## แก้บั๊ก: ชิ้นส่วนความทรงจำ/ชาร์ดที่ใช้ไปแล้ว "คืน" กลับมา (ใหม่)

**อาการ:** ซื้อการ์ดในร้านด้วยชิ้นส่วนความทรงจำ หรืออัปสกิลด้วยชาร์ด แล้วพอโหลดหน้าใหม่ ของที่เสียไปกลับมาเหมือนเดิม
(บางทีของทั้งกระเป๋าหายไปด้วย)

**สาเหตุ:** `shop.html` (ปุ่ม "ใช้ 50 ชิ้นส่วน") กับ `upgradeSkills.js` (อัปสกิลด้วยชาร์ด) เป็นโค้ดเก่าที่เขียน/อ่าน
กระเป๋าใน `localStorage` แบบดิบ ไม่ผ่าน `saveBag()`/`loadBag()` (ที่เข้ารหัส+เช็ค hash) และไม่เคยแจ้งเซิร์ฟเวอร์เลย
ว่ามีการใช้ของไป — พอหน้าโหลดใหม่ `bag.js`/`deck.js` จะ sync ค่าจากเซิร์ฟเวอร์ (source of truth) ทับกลับไปเป็นค่า
เดิมก่อนใช้ของ นอกจากนี้ `shop.html` เองก็มี `refreshShopByDeck()`/`buyItem()` เวอร์ชันเก่าที่ยังสุ่มร้านค้า+หักเงิน
ฝั่ง client ล้วนๆ ซ้อนทับเวอร์ชันที่ถูกต้องอยู่ใน `shop-data.js` ด้วย (มี `setInterval` เรียกทุก 5 วิเป็นตัวการหลักที่
ทำให้ร้านค้าสุ่มใหม่เรื่อยๆ)

**การแก้ไข:** ย้ายทั้งสองระบบไปเป็น server-authoritative แบบเดียวกับเงิน/การ์ด/กาชา:
- `routes/economy.js`: เพิ่ม `POST /shop/buy-with-shard` (แลกการ์ดด้วยชิ้นส่วน, fixed cost 50), `GET /shop/my-status`
  (ล็อครายแรร์ต่อ cycle ต่อผู้เล่น ใช้แทน `shop_locked` เดิม), `POST /skills/upgrade` (อัปสกิลด้วยชาร์ด — เซิฟเป็นคน
  คิดต้นทุน/สุ่มผล/หักของ), และเพิ่ม rarity-lock ให้ `/shop/buy` (เงิน) ด้วยเพราะเดิมไม่เคยเช็ค
- `shop.html`: ลบโค้ด client-only ทั้งหมด เปลี่ยนไปเรียก `GameAPI.shopBuy()` / `shopBuyWithShard()` ผ่าน `shop-data.js`
  ที่มีอยู่แล้ว (ของเดิมถูกเขียนไว้ถูกต้องแล้วแต่ไม่เคยถูกเรียกใช้จริง เพราะ `shop.html` มีฟังก์ชันชื่อซ้ำทับอยู่)
- `upgradeSkills.js` + `upgradeskills.html`: เพิ่ม `api.js`/`deck.js`/`auth-ui.js`, เปลี่ยนไปเรียก
  `GameAPI.skillUpgrade(cardId)` แล้ว sync deck/bag กลับจากเซิฟเวอร์เหมือนหน้าอื่นๆ

**Migration:** คอลัมน์ใหม่ใน `shop_purchases` (`paid_with`, `shard_key`, `shard_qty`) มากับ `schema.sql` ตามปกติ
รัน `npm run migrate` อีกครั้งหลังอัปเดตโค้ด

## Admin console + mailbox (ใหม่)

**เข้าใช้งาน:** `/admin-251029` (หรือ `/pages/admin-251029.html`) — ไม่มีลิงก์จากเมนูเกม เข้าได้เฉพาะทาง URL
ตรงนี้เท่านั้น และหน้าเองก็ยังกันด้วยรหัสผ่านอีกชั้น (ต้องตั้งค่า env var `ADMIN_CODE` จึงจะเปิดใช้งานได้)
ดู `.env.example` — **ควรเปลี่ยนรหัสก่อน deploy จริง** เพราะรหัส 6 หลักตัวเลขล้วนแม้จะมี rate limit
(`routes/admin.js`, 10 ครั้ง/15 นาทีต่อ IP) แต่ก็ยังไม่แข็งแรงเท่ารหัสที่ยาวกว่านี้

**สิ่งที่ทำได้ในคอนโซล:** ค้นหา/ดูรายชื่อบัญชี, แก้ชื่อ, เปลี่ยนสถานะ (ปกติ/ระงับ/แบน — บัญชีที่ไม่ active
จะ login ไม่ได้ ดู `middleware/auth.js`), ลบบัญชี (cascade ลบทุกอย่างที่อ้างอิงถึง player นั้น), ส่งเมล
แนบเงิน/ไอเทม (currency ในกระเป๋า) เข้าบัญชีผู้เล่นได้โดยตรง

**ฝั่งผู้เล่น:** ทุกบัญชีมี `public_id` (15 หลัก ตัวอักษร+ตัวเลข, ตัดตัวที่สับสนอย่าง 0/O, 1/I/l ออก) แสดงในหน้า
`account.html` — เป็นคนละค่ากับ UUID ภายใน (`players.id`) ที่ระบบ anti-cheat ใช้อยู่เดิม ไม่กระทบของเดิม
ปุ่ม "กล่องจดหมาย" ในหน้าบัญชีกดแล้วเด้งเป็นป๊อปอัป มีเลขแจ้งเตือนที่ยังไม่อ่าน กดรับของแล้วเงิน/ไอเทมจะเข้า
`player_economy` ทันทีแบบเดียวกับระบบรางวัลอื่นๆ ในเกม (ผ่าน transaction ป้องกันการกดรับซ้ำ)

**Migration:** เพิ่มคอลัมน์/ตารางใหม่ผ่าน `schema.sql` ตามปกติ (`npm run migrate`) — เป็น `IF NOT EXISTS` ทั้งหมด
รันซ้ำได้ปลอดภัย ถ้ามีผู้เล่นอยู่ก่อนแพตช์นี้ ให้รัน `node db/backfill-public-id.js` เพิ่มอีกครั้งเพื่อเติม
`public_id` ให้บัญชีเก่า (บัญชีใหม่/บัญชีที่ login หลังแพตช์นี้จะได้ค่าอัตโนมัติอยู่แล้ว)

**ไฟล์ที่เกี่ยวข้อง:** `routes/admin.js`, `routes/mailbox.js`, `utils/publicId.js`, `db/backfill-public-id.js`,
`public/pages/admin-251029.html`, ส่วนที่แก้ใน `public/pages/account.html` และ `public/js/core/api.js`

## ล็อกอินรายวัน + ภารกิจรายวัน (ใหม่)

**เวลารีเซ็ต — สำคัญ อ่านตรงนี้ก่อน:**
- **"1 วันเกม" ไม่ใช่เที่ยงคืน และไม่ใช่ 24 ชม.นับจากตอนล็อกอิน** แต่คือช่วงเวลาที่รีเซ็ตทุก
  **ตี 4 (04:00 น.) ตามเวลาประเทศไทย (UTC+7)** ทุกวัน — เช่น ถ้าเล่นตอนตี 3:59 น. กับตอนตี 4:01 น.
  ของวันเดียวกันตามนาฬิกา จะนับเป็นคนละ "วันเกม" กัน
- **"1 สัปดาห์เกม"** คือช่วงที่รีเซ็ตทุก **วันอาทิตย์ เวลาตี 4 (04:00 น.) ตามเวลาประเทศไทย** — ใช้ตรรกะเดียวกัน
  กับระบบกิลด์ที่มีอยู่แล้ว (guild boss / guild shop รายสัปดาห์)
- ประเทศไทยไม่มี Daylight Saving Time เลยใช้ offset คงที่ UTC+7 ได้ตลอดโดยไม่ต้องกังวลเรื่องเปลี่ยนเวลา

ตรรกะรีเซ็ตนี้คำนวณจาก `currentDayIndex()` ใน `game-data/daily-data.js` (เลขจำนวนเต็มที่เพิ่มขึ้นทีละ 1
ทุกครั้งที่ข้ามตี 4 เวลาไทย) — เป็นสูตรเดียวกับ `currentGameDayStart()` / `currentGuildCycle()` ใน
`game-data/guild-data.js` (คนละไฟล์ แต่ตั้งใจให้สูตรตรงกันเป๊ะ เพื่อให้ "วันเกม/สัปดาห์เกม" หมายถึงช่วงเวลา
เดียวกันไม่ว่าจะมองจากระบบไหนในเกม) ไม่มี cron job แยก — ทุกอย่างรีเซ็ตแบบ "lazy" คือแค่คำนวณ
`currentDayIndex()` ใหม่ทุกครั้งที่มีคำขอเข้ามา ถ้าเลขวันเปลี่ยนไปจากที่บันทึกไว้ก็ถือว่าเป็นวันใหม่ทันที

**ล็อกอินรายวัน:** กดรับได้วันละ 1 ครั้ง ต่อ "วันเกม" (ดูนิยามด้านบน) ให้เงิน/ไอเทมตามสตรีคต่อเนื่อง
7 วันแล้ววนซ้ำ (วันที่ 7 ได้รางวัลก้อนใหญ่สุด) ถ้าเว้นข้าม 1 วันเกมไป สตรีคจะรีเซ็ตกลับไปวันที่ 1 —
ตารางรางวัลแก้ได้ที่ `LOGIN_REWARD_CYCLE` ใน `game-data/daily-data.js`

**ภารกิจรายวัน:** ชุดภารกิจคงที่ 5 ข้อ (ชนะการต่อสู้, สุ่มกาชา, ซื้อร้านค้า, โจมตี PvP ฯลฯ) ความคืบหน้า
รีเซ็ตเป็น 0 ทุกครั้งที่ขึ้น "วันเกม" ใหม่ (ไม่ต้องมี cron ลบข้อมูล เพราะคีย์บันทึกผูกกับ `day_index` อยู่แล้ว
วันเกมใหม่ = แถวใหม่โดยอัตโนมัติ) ทำครบทุกข้อในวันเดียวกันจะปลดล็อกโบนัสพิเศษเพิ่มอีกก้อนหนึ่ง —
แก้/เพิ่มภารกิจได้ที่ `DAILY_MISSIONS` ใน `game-data/daily-data.js`

**ไฟล์ที่เกี่ยวข้อง:** `game-data/daily-data.js` (ตัวเลข/สูตรเวลา), `db/dailyMissions.js` (บันทึกความคืบหน้า
จาก route อื่น), `routes/daily.js` (API), `public/js/core/daily-fab.js` (ลูกบอลลอย 🎁 + ป๊อปอัป UI),
ตาราง `daily_login_state` / `daily_mission_progress` ใน `schema.sql`

## รวมหน้าโหมดต่อสู้เป็น Hub เดียว (ใหม่)

เดิม 3 โหมด (Normal/Boss/Infinity) เป็นคนละหน้า `.html` แยกกัน ตอนนี้รวมเป็นหน้าเดียวที่มีแท็บสลับโหมด
ด้านบน คุมทั้งหมดโดย `public/js/core/hub-ui.js`:

- **สลับโหมดแบบ lazy-load** — สคริปต์ของแต่ละโหมด (`N-Mode.js`/`boss.js`/`inf-mode.js`/`guildboss.js`)
  จะโหลดครั้งแรกที่กดแท็บนั้นเท่านั้น (กันตัวแปร global ชนกันถ้าโหลดพร้อมกันหมด — ไฟล์โหมดเดิมประกาศ
  ตัวแปรระดับบนด้วย `let`/`const` เลยเปลี่ยนเป็น `var` ทั้งหมดเพื่อไม่ให้ error ตอนโหลดซ้ำ)
- **ซ่อนพื้นที่ต่อสู้จนกว่าจะกด "เริ่มเกม"** — หน้าจอตอนเลือกโหมด/ด่าน กับหน้าจอต่อสู้จริง แยกกันชัดเจน
- **เก็บสถิติดาเมจต่อหน่วยระหว่างการต่อสู้** — hook เข้ากับ `applyDamage` ใน `attack.js`, เมื่อจบจะรวม
  ดาเมจของศัตรูที่ตายไปแล้วเข้าเป็นแถวเดียวกันในสรุปผล (ไม่แยกเป็นหลายแถวต่อศัตรูที่ตายคนละตัว)
- **หน้าสรุปผลรวม (results overlay)** ใช้ร่วมกันทั้ง 3 โหมด แสดง แพ้/ชนะ, รางวัลสะสม, ตารางดาเมจทีมเรา/ศัตรู

**บั๊กที่แก้ไปแล้วระหว่างทำ:** UI ค้าง/โผล่ซ้ำระหว่าง async stage transition (แก้ด้วย flag
`window.battleTransitioning` แทนการพึ่ง `lockPollTimer` อย่างเดียว) และ `bossResultsShown` state
ค้างข้ามการต่อสู้ (ต้องรีเซ็ตตอนเริ่มแมตช์ใหม่)

**ไฟล์ที่เกี่ยวข้อง:** `public/js/core/hub-ui.js`, `public/css/battle-hub.css`, `public/css/game-hub.css`,
`public/js/modes/NORMAL/N-Mode.js`, `public/js/modes/BOSS/boss.js`, `public/js/modes/INF/inf-mode.js`,
`public/js/modes/GUILDBOSS/guildboss.js`, `public/js/skills/attack.js`

## ระบบไอคอน CSS (ใหม่ — เลิกใช้ emoji ใน UI แล้ว)

แทนที่ emoji ทั้งหมดที่โชว์บน UI ด้วยไอคอนที่วาดล้วนๆ ด้วย CSS pseudo-element (`::before`/`::after`)
ไม่มีการโหลดรูปภาพ/ฟอนต์ไอคอนเพิ่ม:

- คลาสไอคอนทั้งหมดอยู่ใน `public/css/icons.css` (~82 ไอคอน) ใช้งานแบบ `<span class=gicon-gear></span>`
  — เป็น class เดียวไม่ต้องมี wrapper class, สเกลตามขนาดฟอนต์ (1em × 1em) และไอคอนส่วนใหญ่รับสี
  จาก `currentColor` (จะได้เปลี่ยนสีตามข้อความรอบข้างอัตโนมัติ เช่น สีตามแรริตี้) ยกเว้นกลุ่มที่ต้อง
  มีสีตายตัวเสมอ (เหรียญ/เพชร, ดาว/มงกุฎ/ถ้วยรางวัล, เครื่องหมายถูก/ปลดล็อก ฯลฯ)
- แทนที่ emoji ใน ~38 ไฟล์ `.html`/`.js` ด้วยสคริปต์ Python แบบ bulk-substitution — จุดที่ต้องระวังตอนทำ:
  ที่ไหนใช้ `.textContent` ต้องเปลี่ยนเป็น `.innerHTML` ถึงจะ render ไอคอนได้ (ไม่งั้นจะโชว์เป็น text
  `<span class=...>` ดิบๆ), และต้อง**ตัดไอคอนออก**จาก `<title>`/`<option>` เพราะ tag พวกนี้ render แค่
  plain text อยู่แล้ว ใส่ HTML เข้าไปจะเห็นเป็นตัวอักษรดิบ
- หน้า `public/pages/icon-preview.html` โชว์ไอคอนทั้งหมดพร้อมชื่อคลาสและ HTML snippet ไว้ก็อปใช้/สกรีนช็อต
  อ้างอิงตอนเพิ่มไอคอนใหม่

**ไฟล์ที่เกี่ยวข้อง:** `public/css/icons.css`, `public/pages/icon-preview.html`

## ระบบเพื่อนและยืมตัวช่วย (ใหม่)

**เพื่อน (`routes/players.js`):** ค้นหาผู้เล่นด้วย `public_id`, ส่งคำขอเพิ่มเพื่อน, ตอบรับ/ปฏิเสธ,
ลบเพื่อน — เก็บในตาราง `friendships` + `friend_requests` หน้า `public/pages/friends.html` โชว์
รายชื่อเพื่อน/คำขอที่ค้างอยู่ทั้งสองทิศทาง กดคัดลอก `public_id` ของตัวเองแบบ click-to-copy ได้จากหน้าบัญชี

**ยืมตัวช่วย (helper lending, `routes/helpers.js` + `db/helperLoans.js`):** ผู้เล่นตั้งการ์ด 1 ใบใน
เด็คตัวเองเป็น "ตัวช่วยให้ยืม" ได้ (`POST /api/helpers/set`) เพื่อนหรือเพื่อนร่วมกิลด์คนอื่นเห็นพรีวิว
การ์ดนั้นแบบสดๆ ก่อนขอยืม และขอยืมได้ทันที (`POST /api/helpers/borrow`) โดย**ไม่ต้องรอผู้ให้ยืมกดยอมรับ**
เพราะผู้ให้ยืมไม่เสียอะไรไป — การ์ดที่ยืมมาจะอยู่ในเด็คผู้ขอ 12 ชั่วโมงแล้วหายไปเอง (ไม่ใช่ cron job
แยก แต่ sweep แบบ lazy ทุกครั้งที่อ่าน `player_economy`/`helpers` ของผู้เล่นคนนั้น) ขอคนเดิมซ้ำได้ทุก
24 ชั่วโมงนับจากตอนกดขอ (คนละคู่ผู้ขอ-ผู้ให้ยืม นับ cooldown แยกกัน) มี guard กันขาย/อัปเกรด/ถอด
อุปกรณ์การ์ดที่ยืมมา (ไม่ใช่ของตัวเอง) ในทุก endpoint ที่เกี่ยวข้อง (ขาย/อัปเกรด/ใส่อุปกรณ์)

**ไฟล์ที่เกี่ยวข้อง:** `routes/players.js` (friends), `routes/helpers.js`, `db/helperLoans.js`,
`public/pages/friends.html`

## กรอบโปรไฟล์ตามความสำเร็จโหมด INF (กำลังทำ)

`game-data/cosmetics-data.js` (`FRAME_CATALOG`) มีกรอบโปรไฟล์ที่ปลดล็อกจาก achievement โดยคำนวณสด
จากสถิติจริงฝั่งเซิฟเสมอ (เหมือน pattern เดียวกับ `game-data/badges-data.js`) — ระดับความยากสูง = กรอบสวยกว่า
งานล่าสุดคือเพิ่ม milestone ใหม่สำหรับดาเมจสะสมบอสกิลด์ (1M / 5M) และประมวลผลภาพกรอบด้วย Python/PIL
เพื่อลบพื้นหลังก่อนนำเข้าเกม (ต้อง**เพิ่ม/ตรวจ threshold ให้ตรงกันทั้งใน `badges-data.js` และ
`cosmetics-data.js`** เพราะสองไฟล์นี้แยกกันแต่บางครั้งอิง milestone เดียวกัน)

**ไฟล์ที่เกี่ยวข้อง:** `game-data/badges-data.js`, `game-data/cosmetics-data.js`, `routes/players.js`
(`computePlayerBadgeStats`, endpoint `/badges`, `/cosmetics`)

## 🗺️ Roadmap — แผนอัปเดตในอนาคต

**กติกาการใช้หัวข้อนี้ (อ่านก่อนเริ่มทำอะไรใหม่):**
1. ก่อนเริ่มงานอะไร เช็คตารางสถานะด้านล่างก่อนเสมอ ว่ามีคนทำหรือทำค้างไว้แล้วหรือยัง กันทำซ้ำ
2. เริ่มทำ → เปลี่ยนสถานะเป็น 🔧 กำลังทำ ทันที (แก้บรรทัดในตาราง + เขียนวันที่/สิ่งที่ทำไปแล้วสั้นๆ ใต้หัวข้อนั้น)
3. ทำเสร็จ → เปลี่ยนเป็น ✅ เสร็จแล้ว แล้วย้ายรายละเอียด "ทำอะไรไปบ้าง" ขึ้นไปเป็นหัวข้อ `## ... (ใหม่)`
   ด้านบนของ README นี้ (ตามแพทเทิร์นหัวข้อ "Security patch" / "รวมหน้าโหมดต่อสู้" ที่ผ่านมา) แล้ว**ลบแถวนั้น
   ออกจากตาราง roadmap** ไม่ต้องเก็บซ้ำสองที่
4. ห้ามลบ "วิธีทำ" ทิ้งทั้งที่สถานะยังไม่ใช่ ✅ — ต่อให้ทำไปครึ่งเดียวแล้วหยุด ให้เขียนสรุปว่าติดตรงไหน/เหลืออะไร
   ต่อท้าย "วิธีทำ" เดิม เพื่อให้คนต่อไป (หรือ Claude เซสชันหน้า) ไม่ต้องเริ่มจากศูนย์

### สถานะภาพรวม

| # | ฟีเจอร์ | สถานะ | หมวด |
|---|---------|--------|------|
| 1 | Real-time PvP ผ่าน WebSocket | ⬜ ยังไม่เริ่ม | โหมดเกม |
| 2 | Guild Boss แบบ real-time (เห็นดาเมจเพื่อนร่วมกิลด์สด) | ⬜ ยังไม่เริ่ม | โหมดเกม |
| 3 | ระบบกาชา pity/ประกันดวง (สุ่มครบ N ครั้งการันตีของหายาก) | ⬜ ยังไม่เริ่ม | เศรษฐกิจ |
| 4 | แชทกิลด์ / แชทเพื่อน | ⬜ ยังไม่เริ่ม | สังคม |
| 5 | Push notification (แจ้งเตือนแม้ปิดแอป) | ⬜ ยังไม่เริ่ม | สังคม/engagement |
| 6 | ระบบแลก/ให้ไอเทมระหว่างเพื่อน (แยกจาก helper lending) | ⬜ ยังไม่เริ่ม | สังคม |
| 7 | เสียงประกอบ + เพลงพื้นหลัง (SFX/BGM) | ⬜ ยังไม่เริ่ม | UI/UX |
| 8 | ระบบสอนผู้เล่นใหม่ (onboarding/tutorial) | ⬜ ยังไม่เริ่ม | UI/UX |
| 9 | Automated regression test ฝั่ง client (hub-ui.js เป็นหลัก) | ⬜ ยังไม่เริ่ม | Dev/Infra |
| 10 | เอกสาร endpoint แบบรวมศูนย์ (OpenAPI หรือตารางสรุป) | ⬜ ยังไม่เริ่ม | Dev/Infra |
| 11 | Migration checklist แยกจาก schema.sql | ⬜ ยังไม่เริ่ม | Dev/Infra |

*(สถานะ: ⬜ ยังไม่เริ่ม / 🔧 กำลังทำ / ✅ เสร็จแล้ว — อัปเดตตรงนี้ทุกครั้งที่สถานะเปลี่ยน)*

---

### 1. Real-time PvP ผ่าน WebSocket — ⬜ ยังไม่เริ่ม
ระบบปัจจุบันคุยกันผ่าน HTTP REST (เหมาะกับโหมดที่ผลลัพธ์ส่งทีหลังได้ เช่น NORMAL/INF) แต่ PvP แบบเห็นกัน
สดๆ สองฝั่งต้องใช้ **WebSocket (Socket.IO)** แทน

**วิธีทำ:**
- เพิ่ม `socket.io` เข้า `server.js`, แยก namespace/room ต่อแมตช์ (แนวทางเดียวกับที่เคยใช้ในเกม
  Mafia/Werewolf — ใช้ token + grace period กัน disconnect หลุดกลางเกม)
- **server ต้องเป็นคนรันผล battle เอง** ไม่ใช่แค่ relay action ระหว่าง client (ต่างจาก NORMAL/INF ที่
  client คำนวณเองได้เพราะแข่งกับ AI) — ถ้าฝั่งใดฝั่งหนึ่งคำนวณดาเมจเอง อีกฝั่งโกงง่ายมาก ใช้
  `battle/engine.js` ที่มีอยู่แล้วเป็นฐาน ปรับให้รันจาก event ที่ยิงมาจากทั้งสอง socket แทนที่จะรันรวด
  เดียวจบเหมือนตอนนี้
- ตาราง `runs` ใน `schema.sql` รองรับ `mode = 'realtime'` ไว้แล้วล่วงหน้า แต่ matchmaking/battle
  resolution ยังไม่ได้สร้าง — เริ่มจากตรงนี้ได้เลย
- เกี่ยวข้องกับข้อ 2 (Guild Boss real-time) ด้วย ถ้าจะทำ ควรออกแบบ WebSocket layer ให้ใช้ร่วมกันได้ทั้งคู่
  ไม่ใช่แยกกันคนละระบบ

### 2. Guild Boss แบบ real-time — ⬜ ยังไม่เริ่ม
ตอนนี้ `guildboss.js` อยู่ใน hub รวมโหมดแล้ว แต่ยังคุยผ่าน HTTP REST เหมือนโหมดอื่น สมาชิกกิลด์ไม่เห็น
ดาเมจของเพื่อนร่วมทีมสดๆ ระหว่างต่อสู้

**วิธีทำ:**
- รอทำพร้อมกับข้อ 1 (ใช้ WebSocket layer เดียวกัน) — ห้องละ 1 กิลด์บอส broadcast ดาเมจสะสมทุกครั้งที่
  สมาชิกคนใดคนหนึ่งตี
- แนวทางเก็บดาเมจสะสมมีอยู่แล้วใน `guild_members.boss_damage_lifetime` (ดู `routes/battle.js`,
  `routes/guilds.js`) แค่ต้อง broadcast แทนที่จะให้ client poll เอง

### 3. ระบบกาชา pity/ประกันดวง — ⬜ ยังไม่เริ่ม
ตอนนี้ `game-data/gacha-data.js` สุ่มแบบสุ่มล้วน ไม่มีตัวนับ "สุ่มไม่ได้ของหายากติดกันกี่ครั้ง" เลย

**วิธีทำ:**
- เพิ่มคอลัมน์นับ pity ต่อผู้เล่นต่อพูล (เช่น `player_economy.gacha_pity` เป็น JSONB `{poolKey: count}`)
  ใน `schema.sql` แบบ `IF NOT EXISTS` ตามแพทเทิร์นเดิม
- แก้ endpoint สุ่มกาชา (ดูใน `routes/economy.js`) ให้เช็คตัวนับก่อนสุ่มทุกครั้ง ถ้าครบเกณฑ์ (เช่น 90 ครั้ง)
  บังคับผลลัพธ์เป็น rarity สูงสุดแล้วรีเซ็ตตัวนับ, ถ้าสุ่มได้ของหายากเองก่อนครบก็รีเซ็ตตัวนับเหมือนกัน
- แสดงตัวนับปัจจุบันในหน้า `GACHA.html`/`GACHAE.html` (ดึงจาก endpoint เดิมที่คืนค่าสถานะกาชาอยู่แล้ว)

### 4. แชทกิลด์ / แชทเพื่อน — ⬜ ยังไม่เริ่ม
ยังไม่มีระบบแชทเลยในโปรเจกต์นี้ (ค้นหาคำว่า "chat" ในโค้ดทั้งหมดแล้วไม่พบ)

**วิธีทำ:**
- ถ้าทำ WebSocket layer จากข้อ 1/2 อยู่แล้ว ใช้ห้องเดียวกัน (room ต่อกิลด์) เพิ่ม event ส่งข้อความได้เลย
  ไม่ต้องสร้าง infra ใหม่
- ถ้ายังไม่อยากทำ WebSocket ก่อน ทำแบบ REST + polling ทุก 3-5 วิได้ก่อน (เก็บข้อความในตารางใหม่
  `guild_chat_messages` / `friend_chat_messages`) แล้วค่อยย้ายไป WebSocket ทีหลัง
- ต้องมี rate limit ต่อผู้เล่นกันสแปม (ใช้ `express-rate-limit` ที่มีอยู่แล้วเป็นแนวทาง) และระบบรายงาน/บล็อก
  ควรต่อกับ `REPORT_REASONS`/ระบบรายงานผู้เล่นที่มีอยู่แล้วใน `routes/players.js`

### 5. Push notification — ⬜ ยังไม่เริ่ม
มี `public/sw.js` (service worker) อยู่แล้วจาก PWA setup แต่ยังไม่ได้ทำ push notification จริง

**วิธีทำ:**
- ใช้ Web Push API (VAPID keys) — เพิ่ม endpoint ให้ client ลงทะเบียน push subscription
  (`PushManager.subscribe()`) แล้วเก็บ subscription object ไว้ในตารางใหม่ (`push_subscriptions`)
- ฝั่งเซิฟ ตอนมี event ที่ควรแจ้งเตือน (มีคำขอเพื่อนใหม่, มีคนขอยืมตัวช่วย, ได้เมลใหม่, PvP โดนโจมตี)
  ยิง push ผ่าน library เช่น `web-push` (npm) ไปที่ subscription ที่เก็บไว้
- `public/sw.js` ต้องเพิ่ม event listener `push` เพื่อโชว์ notification จริงตอนได้รับ

### 6. ระบบแลก/ให้ไอเทมระหว่างเพื่อน — ⬜ ยังไม่เริ่ม
คนละระบบกับ helper lending (ที่ยืมแค่ "ดูตัวช่วย" ชั่วคราว 12 ชม.) — อันนี้คือให้ของ/การ์ดกันจริงๆ แบบถาวร

**วิธีทำ:**
- ต้องคิดเรื่อง anti-abuse ให้ดีก่อนเริ่ม (กันสร้างบัญชีคู่โอนของกันเอง/ปั่นเศรษฐกิจ) — อาจจำกัดว่าต้องเป็น
  เพื่อนกันมาแล้วกี่วัน หรือจำกัดจำนวน/มูลค่าต่อวัน คล้ายกับ cooldown ที่ใช้ใน `db/helperLoans.js`
- ทำเป็น endpoint ใหม่ใน `routes/players.js` หรือแยกไฟล์ `routes/trades.js` ใหม่ ใช้ pattern เดียวกับ
  mailbox (ฝ่ายส่งยืนยัน → เข้าคิว → ฝ่ายรับกดรับของในกล่องจดหมาย ผ่าน transaction เดียวกับที่มีอยู่แล้ว
  ใน `routes/mailbox.js`) น่าจะปลอดภัยกว่าโอนตรงทันที

### 7. เสียงประกอบ + เพลงพื้นหลัง — ⬜ ยังไม่เริ่ม
ตอนนี้เกมไม่มีเสียงเลย (ค้นหาไฟล์ audio/.mp3 ในโปรเจกต์แล้วไม่พบ)

**วิธีทำ:**
- เริ่มจาก SFX สั้นๆ ก่อน (โจมตี/ได้ของ/เลเวลอัป) ใช้ `<audio>` element หรือ Web Audio API เบาๆ พอ ไม่ต้อง
  library ใหญ่
- hook เข้ากับจุดที่มี event อยู่แล้ว เช่น `applyDamage` ใน `attack.js`, จุดเปิดกล่อง reward ใน
  `hub-ui.js` results overlay
- ทำ mute/volume toggle เก็บใน localStorage ไว้ก่อนเลย (คนเปิดเกมที่ทำงาน/ที่สาธารณะจะได้ปิดได้ทันที)
- ไฟล์เสียงควรเก็บใน `public/audio/` (โฟลเดอร์ใหม่) แยกจาก `icons/`

### 8. ระบบสอนผู้เล่นใหม่ (onboarding) — ⬜ ยังไม่เริ่ม
ตอนนี้ผู้เล่นใหม่เข้ามาแล้วต้องเดาเองว่าต้องกดอะไรก่อน (กาชาก่อน? จัดเด็คก่อน?)

**วิธีทำ:**
- ทำ overlay แบบ step-by-step ชี้จุดสำคัญ (กาชา → จัดเด็ค → เข้าโหมด Normal) เก็บสถานะ "เคยผ่าน tutorial
  หรือยัง" เป็น flag ใหม่ในตาราง `players` (`IF NOT EXISTS` เหมือนคอลัมน์อื่นที่ผ่านมา)
- ให้การ์ดเริ่มต้น/เงินเริ่มต้นฟรีตอนจบ tutorial ผ่าน mailbox pattern เดิม (เหมือนของรางวัลอื่นๆ)

### 9. Automated regression test ฝั่ง client — ⬜ ยังไม่เริ่ม
ตอนนี้มีแค่ `battle/smoke-test.js` ฝั่งเซิฟ ยังไม่มี test อัตโนมัติฝั่ง client เลย บั๊ก UI ค้าง/state
รั่วที่เจอมาก่อนหน้านี้ (`bossResultsShown` ค้างข้ามแมตช์, stray arrow element) ล้วนเป็นบั๊กที่เทสมือเจอทีหลัง

**วิธีทำ:**
- เริ่มจาก jsdom + จำลอง 2-3 แมตช์ติดกันผ่าน `hub-ui.js` (เข้าโหมด → จบแมตช์ → เข้าโหมดใหม่) เช็คว่า state
  ตัวแปรที่เคยรั่ว (`bossResultsShown` และอื่นๆ ในอนาคต) ถูกรีเซ็ตครบทุกครั้ง
- ไม่ต้องถึงขั้น full E2E (Playwright) ตั้งแต่แรก — unit-level ที่เช็ค state leak ก่อนคุ้มค่าที่สุดเทียบกับ
  แรงที่ต้องลงทำ

### 10. เอกสาร endpoint แบบรวมศูนย์ — ⬜ ยังไม่เริ่ม
routes ตอนนี้มี ~13 ไฟล์ (auth/players/economy/guilds/pvp/daily/helpers/mailbox/admin/battle/runs/
leaderboard/progress) แต่ยังไม่มีสรุป endpoint list ที่เดียว

**วิธีทำ:**
- ไม่จำเป็นต้องเป็น OpenAPI เต็มรูปแบบ — เริ่มจากตาราง markdown สรุป method + path + ไฟล์ + สั้นๆ ว่าทำ
  อะไร ก็พอช่วยได้มากแล้ว วางเป็นไฟล์แยก เช่น `server/API.md` แล้วลิงก์จาก README นี้
- ถ้าจะทำเต็มรูปแบบทีหลัง ใช้ `swagger-jsdoc` comment เหนือแต่ละ `router.get/post` ได้เลยโดยไม่ต้องย้ายโค้ด

### 11. Migration checklist แยกจาก schema.sql — ⬜ ยังไม่เริ่ม
patch หลายรอบที่ผ่านมาต้อง `npm run migrate` ซ้ำ (คอลัมน์ `equip_bag`, `shop_purchases.paid_with`,
`public_id`, ตาราง daily ฯลฯ) แต่ยังไม่มีสรุปรายการที่เพิ่มมาทั้งหมดไว้ที่เดียว

**วิธีทำ:**
- ทำไฟล์ `server/db/MIGRATIONS.md` สั้นๆ แบบ append-only: ทุกครั้งที่แก้ `schema.sql` เพิ่มบรรทัดวันที่ +
  คอลัมน์/ตารางที่เพิ่ม + patch ไหน (อ้างอิงหัวข้อใน README นี้) — ไม่ต้องซับซ้อน แค่กันคนที่ deploy
  เครื่องใหม่ไม่ต้องไล่อ่าน README ทั้งไฟล์เพื่อรู้ว่าต้องรัน migrate ครบไหม (แม้ `schema.sql` จะปลอดภัย
  รันซ้ำได้อยู่แล้วเพราะเป็น `IF NOT EXISTS` ทั้งหมด แต่ checklist ช่วยตอน debug ว่า column ที่คาดว่าต้องมี
  มันมาจาก patch ไหนกันแน่)

### หมายเหตุอื่นที่ควรรู้ (ไม่ใช่ฟีเจอร์ใหม่ แต่กันสับสน)
- **`server/public/js/shared/inf-data.js` vs `server/battle/inf-data.js`** — ชื่อคล้ายกันแต่อยู่คนละฝั่ง
  (client เก็บไว้แสดงผล, server เก็บไว้ตัดสินจริง) ยังไม่ได้เพิ่มคำเตือนนี้เป็น comment ในตัวไฟล์เอง —
  ใครแก้ค่าด่าน INF ให้เช็คว่ากำลังแก้ไฟล์ฝั่ง server (ตัวที่มีผลจริง) ไม่ใช่ฝั่ง client เฉยๆ

## Local dev
```
cd server
cp .env.example .env   # ใส่ DATABASE_URL ของ Postgres ที่มี (เช่น local หรือ Railway)
npm install
npm run migrate
npm start
```
