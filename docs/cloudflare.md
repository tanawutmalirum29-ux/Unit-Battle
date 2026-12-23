# ติดตั้ง Unit Battle บน Cloudflare Workers

ให้ Cloudflare โฮสต์รูป ฟอนต์ และไฟล์เกมจาก [public/](../public/) พร้อม API ที่ [worker.mjs](../worker.mjs) โดยใช้ [wrangler.jsonc](../wrangler.jsonc) ที่ราก repo ผู้เล่นเข้าเว็บและเรียก API ผ่านโดเมนเดียวกัน เกมใหม่ใช้ SQLite ใน Cloudflare ได้ทันที หรือเชื่อม PostgreSQL ของเกมเดิม

## เริ่มเกมใหม่ด้วยฐานข้อมูลใน Cloudflare

ใช้ Workers Free ได้ภายใน[โควตา Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing/) โดยใช้การตั้งค่าเดิมใน repo รัน `npm ci`, `npm run test:cf`, `npx wrangler login` แล้ว `npm run deploy` หรือใช้ Workers Builds ในข้อ 3 ได้เลย ไม่ต้องรันคำสั่ง migrate ของ PostgreSQL

เมื่อไม่มีทั้ง `HYPERDRIVE` และ `DATABASE_URL` ระบบจะใช้ binding `GAME_STORE` และเปิด Durable Object ชื่อ `unit-battle` ตัวเดียวสำหรับทุกผู้เล่น การเรียก API ครั้งแรกสร้างตารางจาก [worker.sql](../db/worker.sql) โดยอัตโนมัติ ระบบใช้ธุรกรรม SQLite ต่อคำขอเพื่อให้การหักเงินและจ่ายรางวัลเกิดพร้อมกัน เหมาะกับเกมที่มีผู้เล่นกลุ่มเล็ก ๆ ตรวจโควตาคำขอ ปริมาณข้อมูลและการเขียนใน Dashboard เมื่อจำนวนผู้เล่นเพิ่มขึ้น

**รักษาฐานเดิม** อย่าเปลี่ยนชื่อคลาส ชื่อออบเจ็กต์ หรือสลับ binding ฐานข้อมูลโดยไม่มีแผนย้ายข้อมูล หากใช้ PostgreSQL อยู่แล้ว ให้คง Secret หรือ Hyperdrive เดิมไว้ การเปลี่ยนแหล่งข้อมูลจะเปิดคนละฐานและไม่มีการคัดลอกบัญชีอัตโนมัติ ชุดตาราง SQLite รุ่นแรกใช้ตอนเริ่มเกมใหม่เท่านั้น เมื่อแก้ไขโครงสร้างให้เพิ่มขั้นตอนย้ายข้อมูลตาม `schemaVersion` ใน [worker.mjs](../worker.mjs) และตรวจการแปลงคำสั่ง SQL ที่ [worker-sqlite.mjs](../db/worker-sqlite.mjs)

ทดสอบ SQLite ในเครื่องด้วย `npx wrangler dev --local` ที่ไม่มีการกำหนดตัวแปร PostgreSQL ส่วน `npm run dev:cf` ใช้ PostgreSQL ในเครื่องเสมอ

## 1. เตรียมฐานข้อมูลสำหรับกรณีเลือก PostgreSQL

ใช้ PostgreSQL ที่รองรับ `pgcrypto` และเชื่อมต่อจาก Cloudflare ได้ สำหรับฐานข้อมูลภายนอกให้ใช้ URL พร้อม TLS จากผู้ให้บริการ หากมีฐานข้อมูลเกมอยู่แล้วให้สำรองข้อมูลก่อนอัปเดต

ที่เครื่องของคุณ ใช้ Node.js 24 ในโฟลเดอร์ `Unit-Battle` แล้วรัน

```sh
npm ci
cp .env.example .env
```

ถ้ามี `.env` อยู่แล้ว ให้แก้ไฟล์เดิม ใส่ `DATABASE_URL` สำหรับต่อ PostgreSQL โดยตรงในไฟล์นี้ แล้วรัน

```sh
npm run migrate
```

รอข้อความ `Migration complete.` ก่อนเริ่มเล่น บัญชีที่ใช้ migration ต้องสร้างตารางและเปิดใช้ `pgcrypto` ได้ เวอร์ชันนี้เพิ่ม `admin_sessions` และ `login_limits` เพื่อให้คำขอที่ไปถึง Worker คนละเครื่องใช้เซสชันแอดมินและจำนวนครั้งที่พยายามเข้าสู่ระบบร่วมกันได้ เมื่ออัปเกรดจากเวอร์ชันก่อน ให้รัน migration นี้ด้วยแล้วเข้าสู่ระบบแอดมินใหม่

เก็บ `.env` ไว้ในเครื่องเท่านั้น ข้อมูลใน `.local/` เป็นฐานข้อมูลพัฒนาแยกต่างหาก การ deploy จะไม่ย้ายข้อมูลนั้นเข้า PostgreSQL ที่โฮสต์ไว้

## 2. เลือกวิธีเชื่อมต่อ PostgreSQL ของ Worker

| วิธี | การตั้งค่า |
| --- | --- |
| เชื่อมต่อโดยตรง | เพิ่ม Secret ชื่อ `DATABASE_URL` ให้ Worker โดยใช้ URL ที่เชื่อมต่อฐานข้อมูลเกมได้จากภายนอกผ่าน TLS |
| [Cloudflare Hyperdrive](https://developers.cloudflare.com/hyperdrive/) | สร้าง Hyperdrive เชื่อมกับ PostgreSQL ของเกม ปิด query caching เพื่อให้เห็นยอดเงิน คลัง และผลการต่อสู้ล่าสุด เปิดบรรทัด `"hyperdrive"` ที่คอมเมนต์ไว้ใน `wrangler.jsonc` ใส่ ID จริงแทน `YOUR_HYPERDRIVE_ID` แล้วบันทึกการแก้ไขลง Git |

ถ้าตั้งทั้งสองวิธีไว้ Worker จะเลือก `HYPERDRIVE` ก่อน การรัน `npm run migrate` ยังคงใช้ `DATABASE_URL` ที่เครื่องของคุณเสมอ ใช้บัญชีฐานข้อมูลที่สิทธิ์เพียงพอต่อการเล่นเกมสำหรับ Worker และแยกสิทธิ์จัดการโครงสร้างตารางไว้กับบัญชี migration ได้

## 3. Deploy จาก GitHub

1. เปิด [Cloudflare Dashboard](https://dash.cloudflare.com/) ไปที่ **Workers & Pages** แล้วเลือกสร้าง Worker โดยเชื่อม GitHub
2. เลือก repo `tanawutmalirum29-ux/Unit-Battle` ตั้งชื่อ Worker ว่า `unit-battle` ให้ตรงกับ `name` ใน `wrangler.jsonc` และเลือก production branch `main`
3. ใช้ **Root directory** เป็น `/` ให้ระบบติดตั้ง dependencies รวม dev dependencies ตั้ง **Build command** เป็น `npm run build` และ **Deploy command** เป็น `npx wrangler deploy` ไฟล์ `.node-version` กำหนด Node.js 24 ถ้าต้องเลือกเวอร์ชันในระบบ build ให้ใช้ `NODE_VERSION=24`
   - สำหรับสาขาทดสอบใช้ `npx wrangler preview` ตามค่า `previews` ใน `wrangler.jsonc` โดยแต่ละพรีวิวมีฐาน `GameStore` ของตัวเองและใช้โควตาคำขอแยกจากเกมจริง เว้น `DATABASE_URL` และ `HYPERDRIVE` ของพรีวิวไว้เพื่อใช้ฐานทดสอบ ห้ามนำค่าการเชื่อมต่อฐานจริงมาใส่ในพรีวิว
4. กด Deploy แล้วเปิด Worker ที่สร้างขึ้น ไปที่ **Settings → Variables and Secrets** ตั้งค่ารันไทม์ตามตารางด้านล่าง บันทึกและ deploy เวอร์ชันที่มีค่าใหม่ก่อนให้ผู้เล่นเข้าใช้งาน

| ชื่อ | ประเภท | การใช้งาน |
| --- | --- | --- |
| `DATABASE_URL` | Secret | จำเป็นสำหรับการเชื่อมต่อโดยตรง ข้ามได้เมื่อใช้ฐานในตัวหรือผูก `HYPERDRIVE` |
| `ADMIN_CODE` | Secret | เลือกตั้งเมื่อเปิดหน้าผู้ดูแล ใช้รหัสสุ่มยาวและไม่ซ้ำ ถ้าไม่ตั้งจะปิดการเข้าสู่ระบบผู้ดูแล |
| `GOOGLE_CLIENT_ID` | Secret หรือค่าที่กำหนดใน `vars` ของ Wrangler | เลือกตั้งเมื่อใช้ Google Sign-In เพิ่มต้นทาง HTTPS ของเกมใน Authorized JavaScript origins ที่ Google Cloud ด้วย ค่านี้จะถูกส่งให้หน้าเกม |

การตั้งตัวแปรเฉพาะในหน้า Build ใช้ได้ระหว่าง build เท่านั้น ตรวจว่ามี Secret ของ Worker ในสภาพแวดล้อมที่เปิดให้เล่นจริงด้วย เก็บรหัสผ่านและสตริงเชื่อมต่อทั้งหมดไว้นอก Git และไฟล์เว็บ

## ทางเลือกสำหรับ deploy จากเครื่อง

หลังเตรียมฐานข้อมูลแล้ว ทดสอบและแพ็กไฟล์ด้วยคำสั่งต่อไปนี้ได้โดยไม่ต้องเข้าใช้บัญชี Cloudflare

```sh
npm run test:cf
npm run build
```

เมื่อต้องการเผยแพร่ ให้เข้าสู่ระบบ Cloudflare แล้วใช้ Wrangler จากราก repo คำสั่ง `secret put` จะให้กรอกค่าทางเทอร์มินัล ถ้าใช้ฐานในตัวหรือ Hyperdrive ให้ข้ามคำสั่งที่ตั้ง `DATABASE_URL`

```sh
npx wrangler login
npx wrangler secret put DATABASE_URL
npm run deploy
```

เมื่อต้องการเปิดระบบผู้ดูแลหรือ Google ให้ใช้ `npx wrangler secret put ADMIN_CODE` หรือ `npx wrangler secret put GOOGLE_CLIENT_ID` ตามลำดับ

## แยก Pages และ Worker (เกมที่เผยแพร่แล้ว)

Pages `unitbattle` ใช้ Advanced Mode จาก [portal/site/_worker.js](../portal/site/_worker.js) และ [portal/wrangler.jsonc](../portal/wrangler.jsonc) โดยตั้ง root directory เป็น `portal` และ output directory เป็น `site` (หรือ output path ที่เทียบเท่าจากราก repo) คง Service Binding `GAME → unit-battle` และ D1 `PORTAL` เดิมไว้ เกมทดสอบใช้ config ใน `portal/demo` และ Worker ทดสอบเดิมเท่านั้น

1. ทดสอบ `npm test`, `npm run test:cf` และ `npm run build` ด้วยฐานในเครื่อง
2. Deploy Worker ชื่อเดิมและ Pages ชื่อเดิมจาก commit ที่ผ่านการตรวจสอบ ห้ามสร้างฐานใหม่ เปลี่ยนชื่อ Durable Object หรือ reset ข้อมูล
3. ใน Worker `unit-battle` → Settings → Variables and Secrets ให้ตั้ง `ADMIN_CODE` ประเภท **Secret** ใน production runtime เท่านั้น (หรือ `npx wrangler secret put ADMIN_CODE` จากราก repo) ไม่ใช้ค่า Build variable ไม่ส่งค่าจริงให้ Git หรือ Client ถ้ารหัสเคยถูกเปิดเผยให้เปลี่ยนใหม่
4. เปิด Worker → Domains & Routes เพื่อดู URL จริงของ Worker และต่อท้าย `/admin-251029` หากไม่มี public route ให้เปิด workers.dev หรือกำหนด custom domain ที่เป็น HTTPS เฉพาะ Worker
5. ตรวจ Pages ว่า `/admin-251029`, `/pages/admin-251029.html`, `/css/admin-theme.css` และ `/api/admin/login` ได้ 404 โดยไม่มี Location redirect ตรวจ URL พรีวิวและเกมทดสอบด้วย ลบ `ADMIN_CODE` ที่อาจเคยตั้งใน Pages ทั้ง production/preview หลังยืนยัน deployment แล้ว
6. ตรวจ Worker ว่ารหัสผิด/ไม่มีรหัสได้ 401 และรหัสถูกสร้าง session ได้ (หากไม่ได้ตั้ง Secret ได้ 503) ตรวจ session/logout และใช้บัญชีทดสอบเท่านั้นในการตรวจข้อมูลร่วมกัน ห้ามใช้บัญชีผู้เล่นจริงหรือ reset rate-limit ของจริง

หาก Pages ยังเปิดหน้าแอดมินได้ ให้ตรวจว่า deployment ใช้ Advanced Mode script ล่าสุดจริง รวมทั้งล้าง cache ของ Pages และอัปเดต service worker ของเบราว์เซอร์ เก็บ URL แอดมินไว้เฉพาะผู้ดูแล

## 4. ตรวจหลัง deploy

- เข้า `/health` ควรได้ `{"ok":true}` เพื่อยืนยันว่า Worker ตอบกลับ
- เข้า `/api/leaderboard/normal` ควรได้ HTTP 200 พร้อมรายการอันดับ หรือ `[]` ถ้าฐานข้อมูลยังไม่มีคะแนน การตรวจนี้จะอ่านฐานข้อมูลจริง
- เปิด `/` สร้างบัญชีชั่วคราว ลองจัดทีมและต่อสู้หนึ่งด่าน แล้วรีเฟรชเพื่อตรวจผลที่บันทึก
- ถ้าย้ายโดเมน ให้ผู้เล่นผูกบัญชีชั่วคราวกับชื่อและ PIN ที่โดเมนเดิมก่อน เบราว์เซอร์แยกโทเคนและชุดทีมในเครื่องตามโดเมน

| อาการ | สิ่งที่ควรตรวจ |
| --- | --- |
| เปิดเกมได้แต่ API ตอบ 503 ว่า Database not configured | ตรวจว่าเผยแพร่ Worker รุ่นที่รองรับฐานในตัวพร้อม `GAME_STORE` แล้ว หรือเชื่อม PostgreSQL ตามข้อ 2 |
| API ตอบ 500 | ตรวจบันทึกใน Workers Logs, URL ฐานข้อมูล, TLS, สิทธิ์ของบัญชี และผล `npm run migrate` |
| เข้าสู่ระบบหรือสมัครแล้วพบ Cloudflare 1102 | ตรวจ [ข้อจำกัด CPU ของแผน Workers](https://developers.cloudflare.com/workers/platform/limits/) การตรวจ PIN ด้วย bcrypt อาจใช้ CPU เกินโควตาของแผน Free ให้ทดสอบเส้นทางนี้ก่อนเปิดให้เล่นจริง |
| หน้าเกมยังแสดงเวอร์ชันเก่า | ปิดแท็บเกมเดิมแล้วเปิดใหม่ ตรวจ service worker และหลีกเลี่ยงการตั้งกฎ Cache Everything สำหรับ `/api/*` |

[กลับหน้าหลัก](../README.md) · [เอกสาร Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) · [คู่มือ Secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
