// File: server/public/stages/n-stages.js
// ============================================================
// n-stages.js — ข้อมูลศัตรูโหมด "ปกติ" (NORMAL)
// โครงสร้างใหม่: แบ่งเป็น 5 "บิ๊กสเตจ" (chapter) บิ๊กสเตจละ 100 ด่าน = 500 ด่านทั้งหมด
//   - ด่าน 1-100   = บิ๊กสเตจ 1 (ปกติ)
//   - ด่าน 101-200 = บิ๊กสเตจ 2 (ด่านชุดเดิม แต่ค่าพลังศัตรูแรงขึ้น)
//   - ด่าน 201-300 = บิ๊กสเตจ 3
//   - ด่าน 301-400 = บิ๊กสเตจ 4
//   - ด่าน 401-500 = บิ๊กสเตจ 5
// ปลดล็อคบิ๊กสเตจถัดไปโดยอัตโนมัติเมื่อผ่านด่านสุดท้ายของบิ๊กสเตจก่อนหน้า
// (unlockedStage เดินต่อเนื่อง 1..500 อยู่แล้ว ไม่ต้องมี logic แยกส่วน)
// ทุก 5 ด่านเป็นด่านบอส (ด่านที่ n % 5 === 0) มี 3 ตัว ไม่มี field class เหมือนเดิม
// ด่านปกตินอกนั้นมี 4 ตัวเสมอ (Tank/DPS/CC-Mage/Healer)
// ============================================================
const STAGES = {
  // ============ บิ๊กสเตจ 1 — ปกติ (ด่าน 1-100) ============
  1: [ // ทุ่งสไลม์นิรันดร์
    { name:"สไลม์หินยักษ์", class:"Tank", hp:200, atk:22, def:20, skill:"Defense Buff L1" },
    { name:"สไลม์เพลิงกริช", class:"Warrior", hp:150, atk:40, def:15, skill:"Double Strike L1" },
    { name:"สไลม์พิษเขี้ยว", class:"Mage", hp:110, atk:60, def:10, skill:"AOE Attack L1" },
    { name:"สไลม์น้ำอมฤต", class:"Healer", hp:120, atk:28, def:12, skill:"Heal L1" }
  ],
  2: [ // ทุ่งสไลม์นิรันดร์
    { name:"อสูรเมือกดำ", class:"Tank", hp:202, atk:22, def:20, skill:"Defense Buff L1" },
    { name:"อสูรเมือกกรด", class:"Berserk", hp:161, atk:44, def:14, skill:"Berserk Mode L1" },
    { name:"อสูรเมือกพิษร้าย", class:"Rogue", hp:117, atk:64, def:10, skill:"Piercing Shot L1" },
    { name:"อสูรเมือกชโลมยา", class:"Healer", hp:121, atk:29, def:12, skill:"AOE Heal L1" }
  ],
  3: [ // ทุ่งสไลม์นิรันดร์
    { name:"วุ้นราชายักษ์", class:"Tank", hp:203, atk:22, def:21, skill:"Defense Buff L1" },
    { name:"วุ้นเดือดพลุ่ง", class:"Warrior", hp:152, atk:41, def:16, skill:"Power Strike L1" },
    { name:"วุ้นจอมพิษ", class:"CC", hp:111, atk:49, def:12, skill:"Stun L1" },
    { name:"วุ้นชโลมบุญ", class:"Healer", hp:122, atk:28, def:12, skill:"Cleanse L1" }
  ],
  4: [ // ทุ่งสไลม์นิรันดร์
    { name:"ปีศาจเมือกอสูร", class:"Tank", hp:205, atk:22, def:20, skill:"Defense Buff L1" },
    { name:"ปีศาจเมือกเหล็ก", class:"Berserk", hp:164, atk:45, def:14, skill:"Berserk Mode L1" },
    { name:"ปีศาจเมือกสะกด", class:"Rogue", hp:119, atk:66, def:11, skill:"Bomb L1" },
    { name:"ปีศาจเมือกฟื้นคืน", class:"Healer", hp:123, atk:29, def:13, skill:"Heal L1" }
  ],
  5: [ // ทุ่งสไลม์นิรันดร์
    { name:"ราชันสไลม์มหึมา", hp:391, atk:70, def:31, skill:"AOE Attack L2" },
    { name:"อัศวินสไลม์ผลึก", hp:177, atk:47, def:17, skill:"Double Strike L2" },
    { name:"นักบวชสไลม์เมือก", hp:143, atk:33, def:14, skill:"Cleanse L2" }
  ],
  6: [ // ป่าก็อบลิน
    { name:"ก็อบลินโล่หนาม", class:"Tank", hp:207, atk:23, def:21, skill:"AOE Defense Buff L1" },
    { name:"ก็อบลินคลั่งเลือด", class:"Warrior", hp:156, atk:41, def:16, skill:"Double Strike L1" },
    { name:"ก็อบลินธนูพิษ", class:"Mage", hp:114, atk:62, def:10, skill:"Burn L1" },
    { name:"หมอผีก็อบลิน", class:"Healer", hp:124, atk:29, def:12, skill:"Heal L1" }
  ],
  7: [ // ป่าก็อบลิน
    { name:"ก็อบลินขี่หมาป่า", class:"Tank", hp:210, atk:23, def:20, skill:"AOE Defense Buff L1" },
    { name:"ก็อบลินขวานคู่", class:"Berserk", hp:168, atk:46, def:15, skill:"Berserk Mode L1" },
    { name:"ก็อบลินจอมเวทดำ", class:"Rogue", hp:121, atk:67, def:10, skill:"Piercing Shot L1" },
    { name:"ก็อบลินหมองู", class:"Healer", hp:126, atk:29, def:12, skill:"AOE Heal L1" }
  ],
  8: [ // ป่าก็อบลิน
    { name:"โทรลป่าพิทักษ์", class:"Tank", hp:211, atk:23, def:21, skill:"AOE Defense Buff L1" },
    { name:"โทรลป่าคลั่ง", class:"Warrior", hp:158, atk:42, def:16, skill:"Power Strike L1" },
    { name:"โทรลนักล่าเงา", class:"CC", hp:116, atk:51, def:13, skill:"AOE Silence L1" },
    { name:"โทรลหมอผีราก", class:"Healer", hp:126, atk:29, def:13, skill:"Cleanse L1" }
  ],
  9: [ // ป่าก็อบลิน
    { name:"ยักษ์ป่าพิทักษ์", class:"Tank", hp:212, atk:24, def:21, skill:"AOE Defense Buff L1" },
    { name:"ยักษ์ป่ากระบองเหล็ก", class:"Berserk", hp:170, atk:46, def:15, skill:"Berserk Mode L1" },
    { name:"ยักษ์ป่าจอมมนตร์", class:"Rogue", hp:123, atk:68, def:11, skill:"Bomb L1" },
    { name:"ยักษ์ป่านักบวชไม้", class:"Healer", hp:127, atk:30, def:13, skill:"Heal L1" }
  ],
  10: [ // ป่าก็อบลิน
    { name:"จอมทัพก็อบลินเขี้ยวเหล็ก", hp:406, atk:73, def:32, skill:"Berserk Mode L2" },
    { name:"แม่ทัพก็อบลินขวานคู่", hp:184, atk:49, def:19, skill:"Double Strike L2" },
    { name:"หมองูก็อบลินมนตร์ดำ", hp:147, atk:34, def:14, skill:"Cleanse L2" }
  ],
  11: [ // ที่ราบออร์ค
    { name:"ออร์คผู้พิทักษ์", class:"Tank", hp:216, atk:24, def:21, skill:"Defense Buff L1" },
    { name:"ออร์คนักรบเถื่อน", class:"Warrior", hp:162, atk:44, def:16, skill:"Double Strike L1" },
    { name:"ออร์คนักธนูเขี้ยวแหลม", class:"Mage", hp:118, atk:65, def:11, skill:"AOE Attack L1" },
    { name:"หมอผีออร์คกระดูก", class:"Healer", hp:130, atk:30, def:13, skill:"Heal L1" }
  ],
  12: [ // ที่ราบออร์ค
    { name:"ออร์คขี่หมูป่า", class:"Tank", hp:217, atk:24, def:22, skill:"Defense Buff L1" },
    { name:"ออร์คเพชฌฆาต", class:"Berserk", hp:174, atk:47, def:15, skill:"Berserk Mode L1" },
    { name:"ออร์คจอมเวทเลือด", class:"Rogue", hp:126, atk:69, def:11, skill:"Piercing Shot L1" },
    { name:"ออร์คนักบวชกระดูก", class:"Healer", hp:130, atk:31, def:13, skill:"AOE Heal L1" }
  ],
  13: [ // ที่ราบออร์ค
    { name:"ยักษ์ใหญ่หัวหน้าเผ่า", class:"Tank", hp:219, atk:24, def:22, skill:"Defense Buff L1" },
    { name:"ยักษ์ใหญ่ขวานคู่", class:"Warrior", hp:164, atk:43, def:16, skill:"Power Strike L1" },
    { name:"ยักษ์ใหญ่นักซุ่ม", class:"CC", hp:121, atk:53, def:13, skill:"Silence L1" },
    { name:"ยักษ์ใหญ่หมอผี", class:"Healer", hp:131, atk:30, def:13, skill:"Cleanse L1" }
  ],
  14: [ // ที่ราบออร์ค
    { name:"ไซคลอปส์พิทักษ์ทุ่ง", class:"Tank", hp:220, atk:24, def:22, skill:"Defense Buff L1" },
    { name:"ไซคลอปส์กระทืบดิน", class:"Berserk", hp:177, atk:49, def:15, skill:"Berserk Mode L1" },
    { name:"ไซคลอปส์สะกดจิต", class:"Rogue", hp:128, atk:70, def:11, skill:"Bomb L1" },
    { name:"ไซคลอปส์นักบวชหิน", class:"Healer", hp:132, atk:31, def:13, skill:"Heal L1" }
  ],
  15: [ // ที่ราบออร์ค
    { name:"หัวหน้าเผ่าออร์คทมิฬ", hp:422, atk:75, def:33, skill:"AOE Attack L2" },
    { name:"ยอดนักรบออร์คสายเลือด", hp:192, atk:51, def:19, skill:"Double Strike L2" },
    { name:"จอมเวทออร์คหินภูเขาไฟ", hp:153, atk:36, def:15, skill:"Cleanse L2" }
  ],
  16: [ // ปราสาทเงามืด
    { name:"อัศวินเงามืด", class:"Tank", hp:224, atk:24, def:23, skill:"AOE Defense Buff L1" },
    { name:"ไวเวิร์นทมิฬ", class:"Warrior", hp:167, atk:44, def:17, skill:"Double Strike L1" },
    { name:"เนโครแมนเซอร์วิญญาณเก่า", class:"Mage", hp:123, atk:67, def:11, skill:"Burn L1" },
    { name:"นักธนูรัตติกาล", class:"Healer", hp:134, atk:31, def:13, skill:"Heal L1" }
  ],
  17: [ // ปราสาทเงามืด
    { name:"อัศวินกระดูกผุ", class:"Tank", hp:225, atk:25, def:22, skill:"AOE Defense Buff L1" },
    { name:"การ์กอยล์หินดำ", class:"Berserk", hp:180, atk:50, def:16, skill:"Berserk Mode L1" },
    { name:"จอมเวทเงามืด", class:"Rogue", hp:131, atk:72, def:12, skill:"Piercing Shot L1" },
    { name:"นักบวชเงามืด", class:"Healer", hp:135, atk:31, def:13, skill:"AOE Heal L1" }
  ],
  18: [ // ปราสาทเงามืด
    { name:"อัศวินวิญญาณพิทักษ์", class:"Tank", hp:227, atk:25, def:23, skill:"AOE Defense Buff L1" },
    { name:"อัศวินเลือดสาป", class:"Warrior", hp:170, atk:46, def:17, skill:"Power Strike L1" },
    { name:"นักฆ่าเงาราตรี", class:"CC", hp:125, atk:55, def:14, skill:"Charm L1" },
    { name:"นักบวชคำสาป", class:"Healer", hp:137, atk:32, def:14, skill:"Cleanse L1" }
  ],
  19: [ // ปราสาทเงามืด
    { name:"โกเลมกระดูกยักษ์", class:"Tank", hp:229, atk:25, def:23, skill:"AOE Defense Buff L1" },
    { name:"อัศวินดำผู้ทรยศ", class:"Berserk", hp:183, atk:50, def:16, skill:"Berserk Mode L1" },
    { name:"จอมเวทมนตร์มืด", class:"Rogue", hp:133, atk:74, def:11, skill:"Bomb L1" },
    { name:"ปีศาจนักบวชดำ", class:"Healer", hp:137, atk:32, def:14, skill:"Heal L1" }
  ],
  20: [ // ปราสาทเงามืด
    { name:"ราชันมังกรแดง", hp:438, atk:78, def:34, skill:"Berserk Mode L2" },
    { name:"อัศวินหวาดผวา", hp:198, atk:54, def:20, skill:"Double Strike L2" },
    { name:"ศาสดาแห่งรัตติกาล", hp:159, atk:37, def:16, skill:"Cleanse L2" }
  ],
  21: [ // เขาวงกตคริสตัล
    { name:"โกเลมคริสตัล", class:"Tank", hp:232, atk:25, def:23, skill:"Defense Buff L1" },
    { name:"อัศวินแก้วเจียระไน", class:"Warrior", hp:174, atk:47, def:17, skill:"Double Strike L1" },
    { name:"นักเวทคริสตัลเรืองแสง", class:"Mage", hp:128, atk:69, def:12, skill:"AOE Attack L1" },
    { name:"นักบวชแห่งแสง", class:"Healer", hp:140, atk:32, def:14, skill:"Heal L1" }
  ],
  22: [ // เขาวงกตคริสตัล
    { name:"ยักษ์หินอัญมณี", class:"Tank", hp:234, atk:26, def:23, skill:"Defense Buff L1" },
    { name:"อัศวินปริซึม", class:"Berserk", hp:187, atk:51, def:16, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาคริสตัล", class:"Rogue", hp:136, atk:75, def:12, skill:"Piercing Shot L1" },
    { name:"นักพรตอัญมณี", class:"Healer", hp:140, atk:33, def:14, skill:"AOE Heal L1" }
  ],
  23: [ // เขาวงกตคริสตัล
    { name:"การ์เดี้ยนคริสตัลยักษ์", class:"Tank", hp:236, atk:26, def:24, skill:"Defense Buff L1" },
    { name:"อัศวินสายฟ้าคริสตัล", class:"Warrior", hp:177, atk:47, def:18, skill:"Power Strike L1" },
    { name:"จอมเวทมนตร์สะกดแสง", class:"CC", hp:130, atk:56, def:14, skill:"AOE Stun L1" },
    { name:"นักบวชแสงบริสุทธิ์", class:"Healer", hp:142, atk:33, def:14, skill:"Cleanse L1" }
  ],
  24: [ // เขาวงกตคริสตัล
    { name:"ไททันคริสตัลศักดิ์สิทธิ์", class:"Tank", hp:238, atk:26, def:24, skill:"Defense Buff L1" },
    { name:"ดราก้อนคริสตัลจิ๋ว", class:"Berserk", hp:190, atk:53, def:17, skill:"Berserk Mode L1" },
    { name:"นักธนูแสงตัดเพชร", class:"Rogue", hp:138, atk:76, def:12, skill:"Bomb L1" },
    { name:"เทพธิดาคริสตัล", class:"Healer", hp:142, atk:34, def:14, skill:"Heal L1" }
  ],
  25: [ // เขาวงกตคริสตัล
    { name:"จ้าวเขาวงกตคริสตัล", hp:455, atk:81, def:36, skill:"AOE Attack L2" },
    { name:"อัศวินปริซึมมรณะ", hp:206, atk:56, def:21, skill:"Double Strike L2" },
    { name:"นักบวชแสงนิรันดร์", hp:166, atk:39, def:17, skill:"Cleanse L2" }
  ],
  26: [ // ทะเลทรายวิญญาณ
    { name:"มัมมี่พิทักษ์สุสาน", class:"Tank", hp:241, atk:27, def:24, skill:"AOE Defense Buff L1" },
    { name:"นักรบทรายศักดิ์สิทธิ์", class:"Warrior", hp:181, atk:48, def:18, skill:"Double Strike L1" },
    { name:"จอมเวทวิญญาณทราย", class:"Mage", hp:132, atk:72, def:12, skill:"Burn L1" },
    { name:"นักบวชแห่งซากศพ", class:"Healer", hp:144, atk:33, def:14, skill:"Heal L1" }
  ],
  27: [ // ทะเลทรายวิญญาณ
    { name:"สฟิงซ์พิทักษ์", class:"Tank", hp:243, atk:26, def:24, skill:"AOE Defense Buff L1" },
    { name:"แมงป่องยักษ์เพลิง", class:"Berserk", hp:194, atk:54, def:17, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาทะเลทราย", class:"Rogue", hp:141, atk:78, def:12, skill:"Piercing Shot L1" },
    { name:"หมอผีทรายศักดิ์สิทธิ์", class:"Healer", hp:146, atk:34, def:15, skill:"AOE Heal L1" }
  ],
  28: [ // ทะเลทรายวิญญาณ
    { name:"อสูรทรายกลืนกิน", class:"Tank", hp:245, atk:27, def:25, skill:"AOE Defense Buff L1" },
    { name:"นักรบผีดิบทะเลทราย", class:"Warrior", hp:184, atk:49, def:18, skill:"Power Strike L1" },
    { name:"จอมเวทมนตร์สะกดทราย", class:"CC", hp:134, atk:59, def:15, skill:"Stun L1" },
    { name:"นักบวชโอเอซิส", class:"Healer", hp:147, atk:34, def:15, skill:"Cleanse L1" }
  ],
  29: [ // ทะเลทรายวิญญาณ
    { name:"โกเลมทรายเพลิง", class:"Tank", hp:246, atk:27, def:24, skill:"AOE Defense Buff L1" },
    { name:"อัศวินหุ่นทรายศักดิ์สิทธิ์", class:"Berserk", hp:197, atk:55, def:17, skill:"Berserk Mode L1" },
    { name:"นักธนูพายุทราย", class:"Rogue", hp:143, atk:79, def:12, skill:"Bomb L1" },
    { name:"เทพีแห่งโอเอซิส", class:"Healer", hp:148, atk:34, def:15, skill:"Heal L1" }
  ],
  30: [ // ทะเลทรายวิญญาณ
    { name:"ฟาโรห์ผู้คืนชีพ", hp:472, atk:84, def:38, skill:"Berserk Mode L2" },
    { name:"องครักษ์มัมมี่นิรันดร์", hp:214, atk:57, def:21, skill:"Double Strike L2" },
    { name:"นักบวชแห่งสุสานทอง", hp:171, atk:40, def:17, skill:"Cleanse L2" }
  ],
  31: [ // หนองบึงพิษ
    { name:"ยักษ์หนองบึง", class:"Tank", hp:250, atk:27, def:25, skill:"Defense Buff L1" },
    { name:"กบยักษ์พิษ", class:"Warrior", hp:188, atk:50, def:19, skill:"Double Strike L1" },
    { name:"แม่มดหนองน้ำ", class:"Mage", hp:137, atk:75, def:13, skill:"AOE Attack L1" },
    { name:"หมอยาสมุนไพรพิษ", class:"Healer", hp:150, atk:35, def:15, skill:"Heal L1" }
  ],
  32: [ // หนองบึงพิษ
    { name:"เต่ายักษ์เกราะพิษ", class:"Tank", hp:252, atk:28, def:25, skill:"Defense Buff L1" },
    { name:"จระเข้เพชฌฆาต", class:"Berserk", hp:202, atk:55, def:17, skill:"Berserk Mode L1" },
    { name:"งูเห่ายักษ์แว่นทอง", class:"Rogue", hp:146, atk:80, def:12, skill:"Piercing Shot L1" },
    { name:"นักบวชบึงมืด", class:"Healer", hp:151, atk:35, def:15, skill:"AOE Heal L1" }
  ],
  33: [ // หนองบึงพิษ
    { name:"ฮิปโปยักษ์พิษบึง", class:"Tank", hp:254, atk:28, def:25, skill:"Defense Buff L1" },
    { name:"นาคาพิษหนองน้ำ", class:"Warrior", hp:190, atk:51, def:19, skill:"Power Strike L1" },
    { name:"แม่มดสะกดวิญญาณ", class:"CC", hp:140, atk:61, def:15, skill:"AOE Silence L1" },
    { name:"นักพรตดอกบัวพิษ", class:"Healer", hp:153, atk:36, def:15, skill:"Cleanse L1" }
  ],
  34: [ // หนองบึงพิษ
    { name:"ไฮดร้าพิษน้อย", class:"Tank", hp:256, atk:28, def:26, skill:"Defense Buff L1" },
    { name:"อสูรบึงเน่าเปื่อย", class:"Berserk", hp:205, atk:56, def:18, skill:"Berserk Mode L1" },
    { name:"นักฆ่าพรางตัวในหมอกพิษ", class:"Rogue", hp:148, atk:82, def:13, skill:"Bomb L1" },
    { name:"เทพีแห่งหนองน้ำ", class:"Healer", hp:154, atk:36, def:16, skill:"Heal L1" }
  ],
  35: [ // หนองบึงพิษ
    { name:"เจ้าแห่งหนองบึงมรณะ", hp:490, atk:88, def:39, skill:"AOE Attack L2" },
    { name:"ไฮดร้าพิษสามหัว", hp:222, atk:60, def:22, skill:"Double Strike L2" },
    { name:"แม่มดใหญ่แห่งบึงดำ", hp:178, atk:41, def:17, skill:"Cleanse L2" }
  ],
  36: [ // ภูเขาไฟอสูร
    { name:"ยักษ์หินลาวา", class:"Tank", hp:260, atk:28, def:26, skill:"AOE Defense Buff L1" },
    { name:"อสูรเพลิงกรงเล็บ", class:"Warrior", hp:195, atk:52, def:19, skill:"Double Strike L1" },
    { name:"จอมเวทเปลวไฟ", class:"Mage", hp:143, atk:78, def:13, skill:"Burn L1" },
    { name:"นักบวชแห่งเถ้าถ่าน", class:"Healer", hp:156, atk:36, def:16, skill:"Heal L1" }
  ],
  37: [ // ภูเขาไฟอสูร
    { name:"ซาลาแมนเดอร์ยักษ์", class:"Tank", hp:262, atk:29, def:26, skill:"AOE Defense Buff L1" },
    { name:"มารเพลิงบ้าคลั่ง", class:"Berserk", hp:210, atk:57, def:18, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาลาวา", class:"Rogue", hp:152, atk:84, def:13, skill:"Piercing Shot L1" },
    { name:"หมอผีแห่งภูเขาไฟ", class:"Healer", hp:157, atk:37, def:16, skill:"AOE Heal L1" }
  ],
  38: [ // ภูเขาไฟอสูร
    { name:"โกเลมลาวาไหลนอง", class:"Tank", hp:264, atk:29, def:26, skill:"AOE Defense Buff L1" },
    { name:"อัศวินเกราะเพลิง", class:"Warrior", hp:197, atk:53, def:20, skill:"Power Strike L1" },
    { name:"จอมเวทสะกดไฟ", class:"CC", hp:145, atk:63, def:16, skill:"Silence L1" },
    { name:"เทพีแห่งเถ้าธุลี", class:"Healer", hp:158, atk:37, def:16, skill:"Cleanse L1" }
  ],
  39: [ // ภูเขาไฟอสูร
    { name:"ฟีนิกซ์ดำผู้ล่มสลาย", class:"Tank", hp:266, atk:29, def:27, skill:"AOE Defense Buff L1" },
    { name:"ดราก้อนเพลิงน้อย", class:"Berserk", hp:212, atk:59, def:18, skill:"Berserk Mode L1" },
    { name:"นักธนูอัคคี", class:"Rogue", hp:154, atk:85, def:13, skill:"Bomb L1" },
    { name:"นักบวชศักดิ์สิทธิ์แห่งไฟ", class:"Healer", hp:159, atk:37, def:16, skill:"Heal L1" }
  ],
  40: [ // ภูเขาไฟอสูร
    { name:"เจ้าภูเขาไฟปีศาจ", hp:509, atk:91, def:40, skill:"Berserk Mode L2" },
    { name:"ซาลาแมนเดอร์ราชันเพลิง", hp:231, atk:62, def:23, skill:"Double Strike L2" },
    { name:"นักบวชแห่งลาวาศักดิ์สิทธิ์", hp:185, atk:43, def:18, skill:"Cleanse L2" }
  ],
  41: [ // ธารน้ำแข็งนิรันดร์
    { name:"โยติสหิมะ", class:"Tank", hp:270, atk:30, def:27, skill:"Defense Buff L1" },
    { name:"หมาป่าน้ำแข็ง", class:"Warrior", hp:202, atk:54, def:20, skill:"Double Strike L1" },
    { name:"แม่มดน้ำแข็ง", class:"Mage", hp:148, atk:81, def:14, skill:"AOE Attack L1" },
    { name:"นักบวชแห่งหิมะ", class:"Healer", hp:162, atk:38, def:16, skill:"Heal L1" }
  ],
  42: [ // ธารน้ำแข็งนิรันดร์
    { name:"ยักษ์น้ำแข็งพิทักษ์", class:"Tank", hp:271, atk:30, def:27, skill:"Defense Buff L1" },
    { name:"หมีขาวเพชฌฆาต", class:"Berserk", hp:217, atk:60, def:19, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาหิมะ", class:"Rogue", hp:158, atk:87, def:14, skill:"Piercing Shot L1" },
    { name:"หมอผีธารน้ำแข็ง", class:"Healer", hp:163, atk:38, def:16, skill:"AOE Heal L1" }
  ],
  43: [ // ธารน้ำแข็งนิรันดร์
    { name:"โกเลมน้ำแข็งยักษ์", class:"Tank", hp:274, atk:30, def:27, skill:"Defense Buff L1" },
    { name:"อัศวินเกราะน้ำแข็ง", class:"Warrior", hp:206, atk:55, def:21, skill:"Power Strike L1" },
    { name:"จอมเวทสะกดหนาว", class:"CC", hp:151, atk:66, def:16, skill:"Charm L1" },
    { name:"เทพีแห่งลมหนาว", class:"Healer", hp:164, atk:38, def:16, skill:"Cleanse L1" }
  ],
  44: [ // ธารน้ำแข็งนิรันดร์
    { name:"มังกรน้ำแข็งน้อย", class:"Tank", hp:276, atk:30, def:28, skill:"Defense Buff L1" },
    { name:"ยักษ์หิมะจอมพลัง", class:"Berserk", hp:221, atk:61, def:19, skill:"Berserk Mode L1" },
    { name:"นักธนูพายุหิมะ", class:"Rogue", hp:160, atk:88, def:14, skill:"Bomb L1" },
    { name:"นักบวชแห่งขั้วโลก", class:"Healer", hp:165, atk:38, def:17, skill:"Heal L1" }
  ],
  45: [ // ธารน้ำแข็งนิรันดร์
    { name:"ราชินีน้ำแข็งนิรันดร์", hp:528, atk:94, def:42, skill:"AOE Attack L2" },
    { name:"โยติสหิมะจอมพิโรธ", hp:240, atk:64, def:24, skill:"Double Strike L2" },
    { name:"นักบวชแห่งความหนาวเหน็บ", hp:192, atk:45, def:19, skill:"Cleanse L2" }
  ],
  46: [ // นครใต้พิภพ
    { name:"อสูรถ้ำลึก", class:"Tank", hp:280, atk:31, def:28, skill:"AOE Defense Buff L1" },
    { name:"นักรบเงาใต้ดิน", class:"Warrior", hp:210, atk:56, def:21, skill:"Double Strike L1" },
    { name:"จอมเวทมืดใต้พิภพ", class:"Mage", hp:154, atk:84, def:14, skill:"Burn L1" },
    { name:"นักบวชแห่งความมืด", class:"Healer", hp:168, atk:39, def:17, skill:"Heal L1" }
  ],
  47: [ // นครใต้พิภพ
    { name:"ดาร์กเอลฟ์พิทักษ์", class:"Tank", hp:282, atk:31, def:28, skill:"AOE Defense Buff L1" },
    { name:"ดาร์กเอลฟ์นักฆ่า", class:"Berserk", hp:226, atk:62, def:20, skill:"Berserk Mode L1" },
    { name:"ดาร์กเอลฟ์นักธนู", class:"Rogue", hp:164, atk:91, def:14, skill:"Piercing Shot L1" },
    { name:"ดาร์กเอลฟ์นักบวช", class:"Healer", hp:169, atk:39, def:17, skill:"AOE Heal L1" }
  ],
  48: [ // นครใต้พิภพ
    { name:"แมงมุมยักษ์ราชินี", class:"Tank", hp:284, atk:32, def:29, skill:"AOE Defense Buff L1" },
    { name:"อัศวินใยดำ", class:"Warrior", hp:213, atk:57, def:21, skill:"Power Strike L1" },
    { name:"แม่มดใยพิษสะกด", class:"CC", hp:157, atk:68, def:17, skill:"AOE Stun L1" },
    { name:"นักพรตใต้พิภพ", class:"Healer", hp:170, atk:40, def:17, skill:"Cleanse L1" }
  ],
  49: [ // นครใต้พิภพ
    { name:"บีฮีมอธถ้ำลึก", class:"Tank", hp:286, atk:32, def:29, skill:"AOE Defense Buff L1" },
    { name:"โกเลมหินใต้พิภพ", class:"Berserk", hp:229, atk:63, def:20, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาไร้แสง", class:"Rogue", hp:166, atk:92, def:14, skill:"Bomb L1" },
    { name:"เทพีแห่งนครมืด", class:"Healer", hp:172, atk:40, def:17, skill:"Heal L1" }
  ],
  50: [ // นครใต้พิภพ
    { name:"จักรพรรดินครใต้พิภพ", hp:548, atk:98, def:43, skill:"Berserk Mode L2" },
    { name:"แมงมุมราชินีมฤตยู", hp:249, atk:66, def:25, skill:"Double Strike L2" },
    { name:"นักบวชแห่งรัตติกาลนิรันดร์", hp:199, atk:46, def:20, skill:"Cleanse L2" }
  ],
  51: [ // สวนสวรรค์ร้าง
    { name:"ผู้พิทักษ์สวนศักดิ์สิทธิ์", class:"Tank", hp:290, atk:32, def:29, skill:"Defense Buff L1" },
    { name:"อัศวินปีกขาวเสื่อมสลาย", class:"Warrior", hp:218, atk:58, def:22, skill:"Double Strike L1" },
    { name:"นางฟ้าจอมเวทเศร้าหมอง", class:"Mage", hp:160, atk:87, def:14, skill:"AOE Attack L1" },
    { name:"นักบวชแห่งสวรรค์ร้าง", class:"Healer", hp:174, atk:41, def:18, skill:"Heal L1" }
  ],
  52: [ // สวนสวรรค์ร้าง
    { name:"ต้นไม้ยักษ์วิญญาณ", class:"Tank", hp:293, atk:32, def:30, skill:"Defense Buff L1" },
    { name:"กริฟฟินคลั่ง", class:"Berserk", hp:234, atk:65, def:20, skill:"Berserk Mode L1" },
    { name:"นักฆ่าปีกเงา", class:"Rogue", hp:170, atk:94, def:15, skill:"Piercing Shot L1" },
    { name:"เทพธิดาน้ำตา", class:"Healer", hp:176, atk:41, def:17, skill:"AOE Heal L1" }
  ],
  53: [ // สวนสวรรค์ร้าง
    { name:"โกเลมไม้ศักดิ์สิทธิ์", class:"Tank", hp:295, atk:32, def:30, skill:"Defense Buff L1" },
    { name:"อัศวินแสงเสื่อมทราม", class:"Warrior", hp:221, atk:59, def:22, skill:"Power Strike L1" },
    { name:"นางฟ้าสะกดวิญญาณ", class:"CC", hp:162, atk:71, def:18, skill:"Stun L1" },
    { name:"มหาปุโรหิตแห่งเอเดน", class:"Healer", hp:177, atk:41, def:18, skill:"Cleanse L1" }
  ],
  54: [ // สวนสวรรค์ร้าง
    { name:"ยูนิคอร์นดำผู้แปดเปื้อน", class:"Tank", hp:297, atk:33, def:30, skill:"Defense Buff L1" },
    { name:"เพกาซัสเพลิงพิโรธ", class:"Berserk", hp:238, atk:65, def:21, skill:"Berserk Mode L1" },
    { name:"นักธนูแสงจันทร์", class:"Rogue", hp:172, atk:95, def:15, skill:"Bomb L1" },
    { name:"อาร์คแองเจิลผู้เศร้าโศก", class:"Healer", hp:178, atk:42, def:18, skill:"Heal L1" }
  ],
  55: [ // สวนสวรรค์ร้าง
    { name:"เทพผู้ล่มสลายแห่งเอเดน", hp:568, atk:102, def:45, skill:"AOE Attack L2" },
    { name:"อัศวินปีกดำไร้ศรัทธา", hp:259, atk:69, def:26, skill:"Double Strike L2" },
    { name:"มหาปุโรหิตผู้ถูกสาป", hp:206, atk:48, def:21, skill:"Cleanse L2" }
  ],
  56: [ // หุบผาสายฟ้า
    { name:"นกอินทรีสายฟ้า", class:"Tank", hp:302, atk:33, def:30, skill:"AOE Defense Buff L1" },
    { name:"นักรบเมฆพายุ", class:"Warrior", hp:226, atk:60, def:22, skill:"Double Strike L1" },
    { name:"จอมเวทสายฟ้า", class:"Mage", hp:166, atk:91, def:15, skill:"Burn L1" },
    { name:"นักบวชแห่งเมฆา", class:"Healer", hp:181, atk:42, def:18, skill:"Heal L1" }
  ],
  57: [ // หุบผาสายฟ้า
    { name:"ยักษ์ฟ้าคะนอง", class:"Tank", hp:304, atk:33, def:30, skill:"AOE Defense Buff L1" },
    { name:"ไซคลอปส์สายฟ้า", class:"Berserk", hp:243, atk:67, def:21, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาพายุ", class:"Rogue", hp:176, atk:97, def:15, skill:"Piercing Shot L1" },
    { name:"หมอผีแห่งลมกรด", class:"Healer", hp:182, atk:43, def:18, skill:"AOE Heal L1" }
  ],
  58: [ // หุบผาสายฟ้า
    { name:"โกเลมหินสายฟ้า", class:"Tank", hp:306, atk:34, def:31, skill:"AOE Defense Buff L1" },
    { name:"อัศวินเกราะทองแดง", class:"Warrior", hp:230, atk:61, def:23, skill:"Power Strike L1" },
    { name:"จอมเวทสะกดฟ้าร้อง", class:"CC", hp:169, atk:73, def:18, skill:"AOE Silence L1" },
    { name:"เทพีแห่งสายลม", class:"Healer", hp:184, atk:43, def:18, skill:"Cleanse L1" }
  ],
  59: [ // หุบผาสายฟ้า
    { name:"ไทฟูนอสูรจอมพิโรธ", class:"Tank", hp:309, atk:34, def:31, skill:"AOE Defense Buff L1" },
    { name:"การ์กอยล์สายฟ้า", class:"Berserk", hp:247, atk:68, def:22, skill:"Berserk Mode L1" },
    { name:"นักธนูจอมพายุ", class:"Rogue", hp:179, atk:99, def:16, skill:"Bomb L1" },
    { name:"นักบวชแห่งเมฆพิโรธ", class:"Healer", hp:185, atk:43, def:19, skill:"Heal L1" }
  ],
  60: [ // หุบผาสายฟ้า
    { name:"จ้าวหุบผาสายฟ้า", hp:591, atk:105, def:47, skill:"Berserk Mode L2" },
    { name:"ไซคลอปส์อสุนีบาต", hp:268, atk:72, def:27, skill:"Double Strike L2" },
    { name:"นักบวชแห่งพายุนิรันดร์", hp:214, atk:50, def:21, skill:"Cleanse L2" }
  ],
  61: [ // ป่าต้องคำสาป
    { name:"หมีเงาต้องสาป", class:"Tank", hp:313, atk:34, def:31, skill:"Defense Buff L1" },
    { name:"หมาป่าวิญญาณ", class:"Warrior", hp:235, atk:62, def:24, skill:"Double Strike L1" },
    { name:"แม่มดป่าต้องสาป", class:"Mage", hp:172, atk:94, def:16, skill:"AOE Attack L1" },
    { name:"นักพรตต้นไม้ผุ", class:"Healer", hp:188, atk:44, def:19, skill:"Heal L1" }
  ],
  62: [ // ป่าต้องคำสาป
    { name:"เอนท์ดำผู้เสื่อมทราม", class:"Tank", hp:316, atk:34, def:32, skill:"Defense Buff L1" },
    { name:"หมาป่าเลือดสาป", class:"Berserk", hp:253, atk:69, def:22, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาในป่าลึก", class:"Rogue", hp:183, atk:101, def:16, skill:"Piercing Shot L1" },
    { name:"หมอผีรากไม้ดำ", class:"Healer", hp:189, atk:44, def:19, skill:"AOE Heal L1" }
  ],
  63: [ // ป่าต้องคำสาป
    { name:"โกเลมไม้ผุพัง", class:"Tank", hp:318, atk:35, def:32, skill:"Defense Buff L1" },
    { name:"อัศวินไม้เลื้อยรัดกาย", class:"Warrior", hp:239, atk:63, def:24, skill:"Power Strike L1" },
    { name:"แม่มดสะกดวิญญาณป่า", class:"CC", hp:175, atk:76, def:19, skill:"Silence L1" },
    { name:"นักบวชป่าศักดิ์สิทธิ์เสื่อมสลาย", class:"Healer", hp:191, atk:45, def:19, skill:"Cleanse L1" }
  ],
  64: [ // ป่าต้องคำสาป
    { name:"ทรีเอนท์เก่าแก่ผู้พิโรธ", class:"Tank", hp:320, atk:35, def:32, skill:"Defense Buff L1" },
    { name:"หมีเงายักษ์", class:"Berserk", hp:256, atk:71, def:22, skill:"Berserk Mode L1" },
    { name:"นักธนูใบไม้พิษ", class:"Rogue", hp:186, atk:102, def:16, skill:"Bomb L1" },
    { name:"เทพีแห่งป่าร้าง", class:"Healer", hp:192, atk:45, def:19, skill:"Heal L1" }
  ],
  65: [ // ป่าต้องคำสาป
    { name:"เจ้าป่าต้องคำสาป", hp:613, atk:110, def:48, skill:"AOE Attack L2" },
    { name:"หมาป่าเงาจอมพิโรธ", hp:278, atk:75, def:28, skill:"Double Strike L2" },
    { name:"แม่มดใหญ่แห่งรากดำ", hp:223, atk:52, def:22, skill:"Cleanse L2" }
  ],
  66: [ // วิหารจันทร์เสี้ยว
    { name:"องครักษ์วิหารจันทร์", class:"Tank", hp:325, atk:36, def:32, skill:"AOE Defense Buff L1" },
    { name:"นักรบแสงจันทร์", class:"Warrior", hp:244, atk:65, def:25, skill:"Double Strike L1" },
    { name:"จอมเวทราตรี", class:"Mage", hp:179, atk:98, def:16, skill:"Burn L1" },
    { name:"นักบวชแห่งจันทร์เสี้ยว", class:"Healer", hp:195, atk:45, def:19, skill:"Heal L1" }
  ],
  67: [ // วิหารจันทร์เสี้ยว
    { name:"รูปปั้นหินเฝ้าวิหาร", class:"Tank", hp:327, atk:36, def:33, skill:"AOE Defense Buff L1" },
    { name:"นักฆ่าเงาจันทรา", class:"Berserk", hp:262, atk:72, def:23, skill:"Berserk Mode L1" },
    { name:"นักธนูแสงเงิน", class:"Rogue", hp:190, atk:105, def:16, skill:"Piercing Shot L1" },
    { name:"หมอผีแห่งราตรีกาล", class:"Healer", hp:196, atk:46, def:20, skill:"AOE Heal L1" }
  ],
  68: [ // วิหารจันทร์เสี้ยว
    { name:"โกเลมหินวิหารโบราณ", class:"Tank", hp:330, atk:36, def:33, skill:"AOE Defense Buff L1" },
    { name:"อัศวินเกราะเงิน", class:"Warrior", hp:247, atk:66, def:25, skill:"Power Strike L1" },
    { name:"แม่มดจันทร์สะกดจิต", class:"CC", hp:181, atk:79, def:20, skill:"Charm L1" },
    { name:"มหาปุโรหิตแห่งจันทรา", class:"Healer", hp:198, atk:46, def:20, skill:"Cleanse L1" }
  ],
  69: [ // วิหารจันทร์เสี้ยว
    { name:"หมาป่าจันทร์เพ็ญ", class:"Tank", hp:333, atk:37, def:33, skill:"AOE Defense Buff L1" },
    { name:"อัศวินดำแห่งราตรีกาล", class:"Berserk", hp:266, atk:73, def:23, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาไร้เสียง", class:"Rogue", hp:193, atk:106, def:17, skill:"Bomb L1" },
    { name:"เทพีแห่งแสงจันทร์", class:"Healer", hp:199, atk:46, def:20, skill:"Heal L1" }
  ],
  70: [ // วิหารจันทร์เสี้ยว
    { name:"มหาปุโรหิตแห่งจันทร์เสี้ยว", hp:636, atk:114, def:50, skill:"Berserk Mode L2" },
    { name:"องครักษ์เงาจันทรา", hp:289, atk:77, def:29, skill:"Double Strike L2" },
    { name:"นักฆ่าเงาราชินีราตรี", hp:231, atk:54, def:23, skill:"Cleanse L2" }
  ],
  71: [ // เกาะร้างกลางทะเลเลือด
    { name:"โจรสลัดผีดิบ", class:"Tank", hp:338, atk:37, def:34, skill:"Defense Buff L1" },
    { name:"นักรบทะเลเลือด", class:"Warrior", hp:253, atk:68, def:25, skill:"Double Strike L1" },
    { name:"จอมเวทคลื่นเลือด", class:"Mage", hp:186, atk:101, def:17, skill:"AOE Attack L1" },
    { name:"หมอเรือผีสิง", class:"Healer", hp:203, atk:47, def:20, skill:"Heal L1" }
  ],
  72: [ // เกาะร้างกลางทะเลเลือด
    { name:"ครีเจอร์ทะเลลึกยักษ์", class:"Tank", hp:340, atk:38, def:34, skill:"Defense Buff L1" },
    { name:"ฉลามปีศาจ", class:"Berserk", hp:272, atk:75, def:24, skill:"Berserk Mode L1" },
    { name:"นักฆ่าใต้คลื่นเลือด", class:"Rogue", hp:197, atk:109, def:17, skill:"Piercing Shot L1" },
    { name:"นักบวชเรืออับปาง", class:"Healer", hp:204, atk:47, def:20, skill:"AOE Heal L1" }
  ],
  73: [ // เกาะร้างกลางทะเลเลือด
    { name:"โกเลมปะการังดำ", class:"Tank", hp:342, atk:38, def:34, skill:"Defense Buff L1" },
    { name:"อัศวินเรือผี", class:"Warrior", hp:257, atk:69, def:26, skill:"Power Strike L1" },
    { name:"เงือกสะกดจิตมรณะ", class:"CC", hp:188, atk:82, def:20, skill:"AOE Stun L1" },
    { name:"เทพีแห่งเกาะร้าง", class:"Healer", hp:206, atk:48, def:20, skill:"Cleanse L1" }
  ],
  74: [ // เกาะร้างกลางทะเลเลือด
    { name:"คราเคนน้อยแห่งทะเลเลือด", class:"Tank", hp:345, atk:38, def:35, skill:"Defense Buff L1" },
    { name:"กัปตันผีดิบไร้หัว", class:"Berserk", hp:276, atk:76, def:24, skill:"Berserk Mode L1" },
    { name:"นักฆ่าใต้เงาคลื่น", class:"Rogue", hp:200, atk:110, def:17, skill:"Bomb L1" },
    { name:"นักบวชแห่งวิญญาณเรืออับปาง", class:"Healer", hp:207, atk:48, def:21, skill:"Heal L1" }
  ],
  75: [ // เกาะร้างกลางทะเลเลือด
    { name:"กัปตันผีแห่งทะเลเลือด", hp:661, atk:118, def:52, skill:"AOE Attack L2" },
    { name:"คราเคนพิฆาต", hp:300, atk:80, def:30, skill:"Double Strike L2" },
    { name:"เงือกราชินีมรณะ", hp:240, atk:56, def:24, skill:"Cleanse L2" }
  ],
  76: [ // ดงเห็ดพิษ
    { name:"ก้อนเห็ดยักษ์พิษ", class:"Tank", hp:350, atk:39, def:35, skill:"AOE Defense Buff L1" },
    { name:"สปอร์แมงป่องพิษ", class:"Warrior", hp:263, atk:70, def:26, skill:"Double Strike L1" },
    { name:"แม่มดเชื้อรา", class:"Mage", hp:193, atk:105, def:18, skill:"Burn L1" },
    { name:"หมอยาเชื้อราศักดิ์สิทธิ์", class:"Healer", hp:210, atk:49, def:21, skill:"Heal L1" }
  ],
  77: [ // ดงเห็ดพิษ
    { name:"ยักษ์เห็ดเรืองแสง", class:"Tank", hp:353, atk:39, def:35, skill:"AOE Defense Buff L1" },
    { name:"แมลงยักษ์พิษร้าย", class:"Berserk", hp:282, atk:78, def:25, skill:"Berserk Mode L1" },
    { name:"นักฆ่าในหมอกสปอร์", class:"Rogue", hp:205, atk:113, def:17, skill:"Piercing Shot L1" },
    { name:"นักพรตดอกเห็ดบุญ", class:"Healer", hp:212, atk:50, def:21, skill:"AOE Heal L1" }
  ],
  78: [ // ดงเห็ดพิษ
    { name:"โกเลมเชื้อราดำ", class:"Tank", hp:356, atk:39, def:35, skill:"AOE Defense Buff L1" },
    { name:"อัศวินเกราะเห็ดพิษ", class:"Warrior", hp:267, atk:71, def:27, skill:"Power Strike L1" },
    { name:"แม่มดสะกดสปอร์มึนเมา", class:"CC", hp:196, atk:85, def:21, skill:"Stun L1" },
    { name:"เทพีแห่งเห็ดวิเศษ", class:"Healer", hp:213, atk:50, def:21, skill:"Cleanse L1" }
  ],
  79: [ // ดงเห็ดพิษ
    { name:"ไฮดร้าเชื้อราพิษ", class:"Tank", hp:358, atk:39, def:36, skill:"AOE Defense Buff L1" },
    { name:"อสูรสปอร์ระเบิด", class:"Berserk", hp:287, atk:79, def:25, skill:"Berserk Mode L1" },
    { name:"นักธนูลูกดอกพิษ", class:"Rogue", hp:208, atk:115, def:18, skill:"Bomb L1" },
    { name:"นักบวชแห่งป่าเห็ดต้องห้าม", class:"Healer", hp:215, atk:50, def:21, skill:"Heal L1" }
  ],
  80: [ // ดงเห็ดพิษ
    { name:"เจ้าป่าเห็ดพิษมรณะ", hp:686, atk:123, def:54, skill:"Berserk Mode L2" },
    { name:"ไฮดร้าสปอร์พิฆาต", hp:311, atk:83, def:31, skill:"Double Strike L2" },
    { name:"แม่มดใหญ่แห่งเชื้อราดำ", hp:249, atk:58, def:25, skill:"Cleanse L2" }
  ],
  81: [ // ป้อมปราการเหล็กกล้า
    { name:"ทหารเหล็กยาม", class:"Tank", hp:364, atk:40, def:36, skill:"Defense Buff L1" },
    { name:"นักรบเกราะเหล็ก", class:"Warrior", hp:273, atk:73, def:27, skill:"Double Strike L1" },
    { name:"วิศวกรเวทมนตร์", class:"Mage", hp:200, atk:109, def:18, skill:"AOE Attack L1" },
    { name:"นักบวชสนามรบ", class:"Healer", hp:218, atk:51, def:22, skill:"Heal L1" }
  ],
  82: [ // ป้อมปราการเหล็กกล้า
    { name:"โกเลมเหล็กกล้า", class:"Tank", hp:366, atk:40, def:37, skill:"Defense Buff L1" },
    { name:"อัศวินเครื่องจักรบ้าคลั่ง", class:"Berserk", hp:293, atk:80, def:26, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาป้อมปราการ", class:"Rogue", hp:212, atk:117, def:18, skill:"Piercing Shot L1" },
    { name:"หมอสนามเหล็กกล้า", class:"Healer", hp:220, atk:51, def:22, skill:"AOE Heal L1" }
  ],
  83: [ // ป้อมปราการเหล็กกล้า
    { name:"ไททันเหล็กยักษ์", class:"Tank", hp:369, atk:41, def:37, skill:"Defense Buff L1" },
    { name:"อัศวินเกราะเพชร", class:"Warrior", hp:277, atk:74, def:28, skill:"Power Strike L1" },
    { name:"จอมเวทสะกดโลหะ", class:"CC", hp:203, atk:89, def:22, skill:"AOE Silence L1" },
    { name:"เทพีแห่งป้อมปราการ", class:"Healer", hp:222, atk:52, def:22, skill:"Cleanse L1" }
  ],
  84: [ // ป้อมปราการเหล็กกล้า
    { name:"เมคาดราก้อนต้นแบบ", class:"Tank", hp:372, atk:41, def:37, skill:"Defense Buff L1" },
    { name:"นายพลเหล็กกล้าไร้ปราณี", class:"Berserk", hp:298, atk:82, def:26, skill:"Berserk Mode L1" },
    { name:"นักธนูกระสุนเหล็ก", class:"Rogue", hp:216, atk:119, def:19, skill:"Bomb L1" },
    { name:"นักบวชผู้พิทักษ์ป้อม", class:"Healer", hp:223, atk:52, def:22, skill:"Heal L1" }
  ],
  85: [ // ป้อมปราการเหล็กกล้า
    { name:"จอมทัพเหล็กกล้าไร้ปราณี", hp:712, atk:127, def:56, skill:"AOE Attack L2" },
    { name:"เมคาดราก้อนพิฆาต", hp:323, atk:86, def:32, skill:"Double Strike L2" },
    { name:"นักบวชแห่งป้อมปราการนิรันดร์", hp:259, atk:60, def:26, skill:"Cleanse L2" }
  ],
  86: [ // ทุ่งดอกไม้ผีสิง
    { name:"ต้นไม้ผีสิงพิทักษ์ทุ่ง", class:"Tank", hp:378, atk:42, def:38, skill:"AOE Defense Buff L1" },
    { name:"วิญญาณดอกไม้พิโรธ", class:"Warrior", hp:283, atk:76, def:28, skill:"Double Strike L1" },
    { name:"แม่มดดอกไม้ราตรี", class:"Mage", hp:208, atk:113, def:19, skill:"Burn L1" },
    { name:"นักบวชแห่งกลีบดอกโรยรา", class:"Healer", hp:227, atk:53, def:23, skill:"Heal L1" }
  ],
  87: [ // ทุ่งดอกไม้ผีสิง
    { name:"หุ่นฟางผีสิง", class:"Tank", hp:380, atk:42, def:38, skill:"AOE Defense Buff L1" },
    { name:"ผีเสื้อยักษ์พิษ", class:"Berserk", hp:304, atk:84, def:27, skill:"Berserk Mode L1" },
    { name:"นักฆ่าในทุ่งหมอก", class:"Rogue", hp:221, atk:122, def:19, skill:"Piercing Shot L1" },
    { name:"นางไม้แห่งดอกไม้ร่วง", class:"Healer", hp:228, atk:53, def:23, skill:"AOE Heal L1" }
  ],
  88: [ // ทุ่งดอกไม้ผีสิง
    { name:"โกเลมดอกไม้ต้องสาป", class:"Tank", hp:383, atk:42, def:38, skill:"AOE Defense Buff L1" },
    { name:"อัศวินเกราะกลีบกุหลาบดำ", class:"Warrior", hp:287, atk:77, def:29, skill:"Power Strike L1" },
    { name:"แม่มดสะกดกลิ่นหอมมรณะ", class:"CC", hp:211, atk:92, def:23, skill:"Silence L1" },
    { name:"เทพีแห่งทุ่งดอกไม้ร้าง", class:"Healer", hp:230, atk:54, def:23, skill:"Cleanse L1" }
  ],
  89: [ // ทุ่งดอกไม้ผีสิง
    { name:"ไฮดร้าเถาวัลย์ผีสิง", class:"Tank", hp:386, atk:42, def:38, skill:"AOE Defense Buff L1" },
    { name:"อสูรดอกไม้เลือด", class:"Berserk", hp:309, atk:85, def:27, skill:"Berserk Mode L1" },
    { name:"นักธนูหนามพิษ", class:"Rogue", hp:224, atk:123, def:19, skill:"Bomb L1" },
    { name:"นักบวชแห่งฤดูใบไม้ร่วง", class:"Healer", hp:232, atk:54, def:23, skill:"Heal L1" }
  ],
  90: [ // ทุ่งดอกไม้ผีสิง
    { name:"เจ้าแห่งทุ่งดอกไม้ผีสิง", hp:739, atk:132, def:58, skill:"Berserk Mode L2" },
    { name:"วิญญาณกุหลาบดำมรณะ", hp:336, atk:89, def:34, skill:"Double Strike L2" },
    { name:"แม่มดใหญ่แห่งกลิ่นหอมมรณะ", hp:268, atk:62, def:27, skill:"Cleanse L2" }
  ],
  91: [ // หุบเขาสุริยะ
    { name:"องครักษ์สุริยะ", class:"Tank", hp:392, atk:43, def:39, skill:"Defense Buff L1" },
    { name:"นักรบเปลวสุริยัน", class:"Warrior", hp:294, atk:78, def:29, skill:"Double Strike L1" },
    { name:"จอมเวทแสงอาทิตย์", class:"Mage", hp:216, atk:117, def:20, skill:"AOE Attack L1" },
    { name:"นักบวชแห่งรุ่งอรุณ", class:"Healer", hp:235, atk:55, def:23, skill:"Heal L1" }
  ],
  92: [ // หุบเขาสุริยะ
    { name:"ฟีนิกซ์ทองคำน้อย", class:"Tank", hp:395, atk:44, def:39, skill:"Defense Buff L1" },
    { name:"สิงโตเพลิงสุริยะ", class:"Berserk", hp:316, atk:87, def:28, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาแดด", class:"Rogue", hp:229, atk:126, def:20, skill:"Piercing Shot L1" },
    { name:"มหาปุโรหิตแห่งสุริยะ", class:"Healer", hp:237, atk:55, def:24, skill:"AOE Heal L1" }
  ],
  93: [ // หุบเขาสุริยะ
    { name:"โกเลมทองคำศักดิ์สิทธิ์", class:"Tank", hp:398, atk:44, def:40, skill:"Defense Buff L1" },
    { name:"อัศวินเกราะสุริยะ", class:"Warrior", hp:298, atk:79, def:30, skill:"Power Strike L1" },
    { name:"จอมเวทสะกดแสงจ้า", class:"CC", hp:219, atk:96, def:24, skill:"Charm L1" },
    { name:"เทพีแห่งอรุณรุ่ง", class:"Healer", hp:239, atk:56, def:24, skill:"Cleanse L1" }
  ],
  94: [ // หุบเขาสุริยะ
    { name:"ไทแทนสุริยะยักษ์", class:"Tank", hp:401, atk:44, def:40, skill:"Defense Buff L1" },
    { name:"ดราก้อนทองคำผู้พิทักษ์", class:"Berserk", hp:321, atk:88, def:28, skill:"Berserk Mode L1" },
    { name:"นักธนูแสงทอง", class:"Rogue", hp:232, atk:128, def:20, skill:"Bomb L1" },
    { name:"นักบวชสูงสุดแห่งสุริยัน", class:"Healer", hp:240, atk:56, def:24, skill:"Heal L1" }
  ],
  95: [ // หุบเขาสุริยะ
    { name:"ราชันสุริยะทองคำ", hp:767, atk:137, def:60, skill:"AOE Attack L2" },
    { name:"ฟีนิกซ์เพลิงสุริยัน", hp:348, atk:93, def:35, skill:"Double Strike L2" },
    { name:"มหาปุโรหิตแห่งดวงอาทิตย์", hp:279, atk:65, def:28, skill:"Cleanse L2" }
  ],
  96: [ // บัลลังก์เทพจุติ
    { name:"องครักษ์เทพจุติ", class:"Tank", hp:407, atk:45, def:41, skill:"AOE Defense Buff L1" },
    { name:"นักรบเทพผู้ล่มสลาย", class:"Warrior", hp:305, atk:82, def:31, skill:"Double Strike L1" },
    { name:"จอมเวทแห่งบัลลังก์", class:"Mage", hp:224, atk:122, def:20, skill:"Burn L1" },
    { name:"นักบวชสูงสุดแห่งเทวสถาน", class:"Healer", hp:244, atk:57, def:24, skill:"Heal L1" }
  ],
  97: [ // บัลลังก์เทพจุติ
    { name:"ไททันจุติพิทักษ์บัลลังก์", class:"Tank", hp:410, atk:45, def:41, skill:"AOE Defense Buff L1" },
    { name:"อัศวินเทพผู้พิโรธ", class:"Berserk", hp:328, atk:90, def:29, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาแห่งเทวสถาน", class:"Rogue", hp:238, atk:131, def:21, skill:"Piercing Shot L1" },
    { name:"เทพีผู้เฝ้าบัลลังก์", class:"Healer", hp:246, atk:57, def:25, skill:"AOE Heal L1" }
  ],
  98: [ // บัลลังก์เทพจุติ
    { name:"โกเลมเทพศักดิ์สิทธิ์", class:"Tank", hp:413, atk:45, def:41, skill:"AOE Defense Buff L1" },
    { name:"อาร์คแองเจิลผู้ตกสวรรค์", class:"Warrior", hp:310, atk:82, def:31, skill:"Power Strike L1" },
    { name:"จอมเวทสะกดมิติ", class:"CC", hp:227, atk:99, def:25, skill:"AOE Stun L1" },
    { name:"มหาปุโรหิตสูงสุดแห่งจุติ", class:"Healer", hp:248, atk:58, def:25, skill:"Cleanse L1" }
  ],
  99: [ // บัลลังก์เทพจุติ
    { name:"ไทแทนจุติจอมพลัง", class:"Tank", hp:416, atk:46, def:42, skill:"AOE Defense Buff L1" },
    { name:"ดราก้อนเทพเจ้าจอมพิโรธ", class:"Berserk", hp:333, atk:92, def:29, skill:"Berserk Mode L1" },
    { name:"นักธนูแห่งวันสิ้นโลก", class:"Rogue", hp:241, atk:133, def:21, skill:"Bomb L1" },
    { name:"เทพธิดาผู้เฝ้าประตูมิติ", class:"Healer", hp:249, atk:58, def:25, skill:"Heal L1" }
  ],
  100: [ // บัลลังก์เทพจุติ
    { name:"เทพจุติผู้ล่มสลาย", hp:796, atk:142, def:63, skill:"Berserk Mode L2" },
    { name:"อัครเทวดาผู้ทรยศ", hp:361, atk:97, def:36, skill:"Double Strike L2" },
    { name:"มหาปุโรหิตแห่งวาระสุดท้าย", hp:289, atk:67, def:29, skill:"Cleanse L2" }
  ],
  // ============ บิ๊กสเตจ 2 — ยาก (ด่าน 101-200) ============
  101: [ // ทุ่งสไลม์นิรันดร์
    { name:"สไลม์หินยักษ์", class:"Tank", hp:422, atk:47, def:42, skill:"Defense Buff L1" },
    { name:"สไลม์เพลิงกริช", class:"Warrior", hp:317, atk:84, def:32, skill:"Double Strike L1" },
    { name:"สไลม์พิษเขี้ยว", class:"Mage", hp:232, atk:127, def:21, skill:"AOE Attack L1" },
    { name:"สไลม์น้ำอมฤต", class:"Healer", hp:253, atk:59, def:25, skill:"Heal L1" }
  ],
  102: [ // ทุ่งสไลม์นิรันดร์
    { name:"อสูรเมือกดำ", class:"Tank", hp:426, atk:47, def:43, skill:"Defense Buff L1" },
    { name:"อสูรเมือกกรด", class:"Berserk", hp:340, atk:93, def:30, skill:"Berserk Mode L1" },
    { name:"อสูรเมือกพิษร้าย", class:"Rogue", hp:247, atk:136, def:21, skill:"Piercing Shot L1" },
    { name:"อสูรเมือกชโลมยา", class:"Healer", hp:255, atk:60, def:25, skill:"AOE Heal L1" }
  ],
  103: [ // ทุ่งสไลม์นิรันดร์
    { name:"วุ้นราชายักษ์", class:"Tank", hp:429, atk:47, def:43, skill:"Defense Buff L1" },
    { name:"วุ้นเดือดพลุ่ง", class:"Warrior", hp:321, atk:86, def:32, skill:"Power Strike L1" },
    { name:"วุ้นจอมพิษ", class:"CC", hp:236, atk:103, def:26, skill:"Stun L1" },
    { name:"วุ้นชโลมบุญ", class:"Healer", hp:257, atk:60, def:26, skill:"Cleanse L1" }
  ],
  104: [ // ทุ่งสไลม์นิรันดร์
    { name:"ปีศาจเมือกอสูร", class:"Tank", hp:432, atk:48, def:43, skill:"Defense Buff L1" },
    { name:"ปีศาจเมือกเหล็ก", class:"Berserk", hp:346, atk:95, def:30, skill:"Berserk Mode L1" },
    { name:"ปีศาจเมือกสะกด", class:"Rogue", hp:251, atk:138, def:22, skill:"Bomb L1" },
    { name:"ปีศาจเมือกฟื้นคืน", class:"Healer", hp:259, atk:61, def:26, skill:"Heal L1" }
  ],
  105: [ // ทุ่งสไลม์นิรันดร์
    { name:"ราชันสไลม์มหึมา", hp:826, atk:148, def:65, skill:"AOE Attack L2" },
    { name:"อัศวินสไลม์ผลึก", hp:375, atk:100, def:38, skill:"Double Strike L2" },
    { name:"นักบวชสไลม์เมือก", hp:300, atk:70, def:30, skill:"Cleanse L2" }
  ],
  106: [ // ป่าก็อบลิน
    { name:"ก็อบลินโล่หนาม", class:"Tank", hp:438, atk:48, def:44, skill:"AOE Defense Buff L1" },
    { name:"ก็อบลินคลั่งเลือด", class:"Warrior", hp:329, atk:88, def:33, skill:"Double Strike L1" },
    { name:"ก็อบลินธนูพิษ", class:"Mage", hp:241, atk:132, def:22, skill:"Burn L1" },
    { name:"หมอผีก็อบลิน", class:"Healer", hp:263, atk:61, def:26, skill:"Heal L1" }
  ],
  107: [ // ป่าก็อบลิน
    { name:"ก็อบลินขี่หมาป่า", class:"Tank", hp:442, atk:48, def:44, skill:"AOE Defense Buff L1" },
    { name:"ก็อบลินขวานคู่", class:"Berserk", hp:353, atk:97, def:31, skill:"Berserk Mode L1" },
    { name:"ก็อบลินจอมเวทดำ", class:"Rogue", hp:256, atk:141, def:22, skill:"Piercing Shot L1" },
    { name:"ก็อบลินหมองู", class:"Healer", hp:265, atk:62, def:27, skill:"AOE Heal L1" }
  ],
  108: [ // ป่าก็อบลิน
    { name:"โทรลป่าพิทักษ์", class:"Tank", hp:445, atk:49, def:45, skill:"AOE Defense Buff L1" },
    { name:"โทรลป่าคลั่ง", class:"Warrior", hp:334, atk:89, def:33, skill:"Power Strike L1" },
    { name:"โทรลนักล่าเงา", class:"CC", hp:245, atk:107, def:27, skill:"AOE Silence L1" },
    { name:"โทรลหมอผีราก", class:"Healer", hp:267, atk:62, def:27, skill:"Cleanse L1" }
  ],
  109: [ // ป่าก็อบลิน
    { name:"ยักษ์ป่าพิทักษ์", class:"Tank", hp:448, atk:49, def:45, skill:"AOE Defense Buff L1" },
    { name:"ยักษ์ป่ากระบองเหล็ก", class:"Berserk", hp:359, atk:99, def:31, skill:"Berserk Mode L1" },
    { name:"ยักษ์ป่าจอมมนตร์", class:"Rogue", hp:260, atk:143, def:23, skill:"Bomb L1" },
    { name:"ยักษ์ป่านักบวชไม้", class:"Healer", hp:269, atk:63, def:27, skill:"Heal L1" }
  ],
  110: [ // ป่าก็อบลิน
    { name:"จอมทัพก็อบลินเขี้ยวเหล็ก", hp:858, atk:154, def:68, skill:"Berserk Mode L2" },
    { name:"แม่ทัพก็อบลินขวานคู่", hp:390, atk:104, def:39, skill:"Double Strike L2" },
    { name:"หมองูก็อบลินมนตร์ดำ", hp:312, atk:73, def:31, skill:"Cleanse L2" }
  ],
  111: [ // ที่ราบออร์ค
    { name:"ออร์คผู้พิทักษ์", class:"Tank", hp:455, atk:50, def:45, skill:"Defense Buff L1" },
    { name:"ออร์คนักรบเถื่อน", class:"Warrior", hp:341, atk:91, def:34, skill:"Double Strike L1" },
    { name:"ออร์คนักธนูเขี้ยวแหลม", class:"Mage", hp:250, atk:136, def:23, skill:"AOE Attack L1" },
    { name:"หมอผีออร์คกระดูก", class:"Healer", hp:273, atk:64, def:27, skill:"Heal L1" }
  ],
  112: [ // ที่ราบออร์ค
    { name:"ออร์คขี่หมูป่า", class:"Tank", hp:458, atk:51, def:46, skill:"Defense Buff L1" },
    { name:"ออร์คเพชฌฆาต", class:"Berserk", hp:367, atk:101, def:32, skill:"Berserk Mode L1" },
    { name:"ออร์คจอมเวทเลือด", class:"Rogue", hp:266, atk:147, def:23, skill:"Piercing Shot L1" },
    { name:"ออร์คนักบวชกระดูก", class:"Healer", hp:275, atk:64, def:27, skill:"AOE Heal L1" }
  ],
  113: [ // ที่ราบออร์ค
    { name:"ยักษ์ใหญ่หัวหน้าเผ่า", class:"Tank", hp:462, atk:51, def:46, skill:"Defense Buff L1" },
    { name:"ยักษ์ใหญ่ขวานคู่", class:"Warrior", hp:347, atk:92, def:35, skill:"Power Strike L1" },
    { name:"ยักษ์ใหญ่นักซุ่ม", class:"CC", hp:254, atk:111, def:28, skill:"Silence L1" },
    { name:"ยักษ์ใหญ่หมอผี", class:"Healer", hp:277, atk:65, def:28, skill:"Cleanse L1" }
  ],
  114: [ // ที่ราบออร์ค
    { name:"ไซคลอปส์พิทักษ์ทุ่ง", class:"Tank", hp:465, atk:51, def:46, skill:"Defense Buff L1" },
    { name:"ไซคลอปส์กระทืบดิน", class:"Berserk", hp:372, atk:102, def:33, skill:"Berserk Mode L1" },
    { name:"ไซคลอปส์สะกดจิต", class:"Rogue", hp:270, atk:149, def:23, skill:"Bomb L1" },
    { name:"ไซคลอปส์นักบวชหิน", class:"Healer", hp:279, atk:65, def:28, skill:"Heal L1" }
  ],
  115: [ // ที่ราบออร์ค
    { name:"หัวหน้าเผ่าออร์คทมิฬ", hp:891, atk:159, def:70, skill:"AOE Attack L2" },
    { name:"ยอดนักรบออร์คสายเลือด", hp:404, atk:108, def:40, skill:"Double Strike L2" },
    { name:"จอมเวทออร์คหินภูเขาไฟ", hp:324, atk:75, def:32, skill:"Cleanse L2" }
  ],
  116: [ // ปราสาทเงามืด
    { name:"อัศวินเงามืด", class:"Tank", hp:472, atk:52, def:47, skill:"AOE Defense Buff L1" },
    { name:"ไวเวิร์นทมิฬ", class:"Warrior", hp:354, atk:95, def:35, skill:"Double Strike L1" },
    { name:"เนโครแมนเซอร์วิญญาณเก่า", class:"Mage", hp:260, atk:142, def:24, skill:"Burn L1" },
    { name:"นักธนูรัตติกาล", class:"Healer", hp:283, atk:66, def:28, skill:"Heal L1" }
  ],
  117: [ // ปราสาทเงามืด
    { name:"อัศวินกระดูกผุ", class:"Tank", hp:476, atk:52, def:48, skill:"AOE Defense Buff L1" },
    { name:"การ์กอยล์หินดำ", class:"Berserk", hp:381, atk:105, def:33, skill:"Berserk Mode L1" },
    { name:"จอมเวทเงามืด", class:"Rogue", hp:276, atk:152, def:24, skill:"Piercing Shot L1" },
    { name:"นักบวชเงามืด", class:"Healer", hp:285, atk:67, def:29, skill:"AOE Heal L1" }
  ],
  118: [ // ปราสาทเงามืด
    { name:"อัศวินวิญญาณพิทักษ์", class:"Tank", hp:480, atk:53, def:48, skill:"AOE Defense Buff L1" },
    { name:"อัศวินเลือดสาป", class:"Warrior", hp:360, atk:96, def:36, skill:"Power Strike L1" },
    { name:"นักฆ่าเงาราตรี", class:"CC", hp:264, atk:115, def:29, skill:"Charm L1" },
    { name:"นักบวชคำสาป", class:"Healer", hp:288, atk:67, def:29, skill:"Cleanse L1" }
  ],
  119: [ // ปราสาทเงามืด
    { name:"โกเลมกระดูกยักษ์", class:"Tank", hp:483, atk:53, def:48, skill:"AOE Defense Buff L1" },
    { name:"อัศวินดำผู้ทรยศ", class:"Berserk", hp:386, atk:106, def:34, skill:"Berserk Mode L1" },
    { name:"จอมเวทมนตร์มืด", class:"Rogue", hp:280, atk:155, def:24, skill:"Bomb L1" },
    { name:"ปีศาจนักบวชดำ", class:"Healer", hp:290, atk:68, def:29, skill:"Heal L1" }
  ],
  120: [ // ปราสาทเงามืด
    { name:"ราชันมังกรแดง", hp:925, atk:165, def:73, skill:"Berserk Mode L2" },
    { name:"อัศวินหวาดผวา", hp:420, atk:112, def:42, skill:"Double Strike L2" },
    { name:"ศาสดาแห่งรัตติกาล", hp:336, atk:78, def:33, skill:"Cleanse L2" }
  ],
  121: [ // เขาวงกตคริสตัล
    { name:"โกเลมคริสตัล", class:"Tank", hp:490, atk:54, def:49, skill:"Defense Buff L1" },
    { name:"อัศวินแก้วเจียระไน", class:"Warrior", hp:368, atk:98, def:37, skill:"Double Strike L1" },
    { name:"นักเวทคริสตัลเรืองแสง", class:"Mage", hp:270, atk:147, def:25, skill:"AOE Attack L1" },
    { name:"นักบวชแห่งแสง", class:"Healer", hp:294, atk:69, def:29, skill:"Heal L1" }
  ],
  122: [ // เขาวงกตคริสตัล
    { name:"ยักษ์หินอัญมณี", class:"Tank", hp:494, atk:54, def:49, skill:"Defense Buff L1" },
    { name:"อัศวินปริซึม", class:"Berserk", hp:395, atk:109, def:35, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาคริสตัล", class:"Rogue", hp:286, atk:158, def:25, skill:"Piercing Shot L1" },
    { name:"นักพรตอัญมณี", class:"Healer", hp:296, atk:69, def:30, skill:"AOE Heal L1" }
  ],
  123: [ // เขาวงกตคริสตัล
    { name:"การ์เดี้ยนคริสตัลยักษ์", class:"Tank", hp:498, atk:55, def:50, skill:"Defense Buff L1" },
    { name:"อัศวินสายฟ้าคริสตัล", class:"Warrior", hp:373, atk:100, def:37, skill:"Power Strike L1" },
    { name:"จอมเวทมนตร์สะกดแสง", class:"CC", hp:274, atk:119, def:30, skill:"AOE Stun L1" },
    { name:"นักบวชแสงบริสุทธิ์", class:"Healer", hp:299, atk:70, def:30, skill:"Cleanse L1" }
  ],
  124: [ // เขาวงกตคริสตัล
    { name:"ไททันคริสตัลศักดิ์สิทธิ์", class:"Tank", hp:501, atk:55, def:50, skill:"Defense Buff L1" },
    { name:"ดราก้อนคริสตัลจิ๋ว", class:"Berserk", hp:401, atk:110, def:35, skill:"Berserk Mode L1" },
    { name:"นักธนูแสงตัดเพชร", class:"Rogue", hp:291, atk:160, def:25, skill:"Bomb L1" },
    { name:"เทพธิดาคริสตัล", class:"Healer", hp:301, atk:70, def:30, skill:"Heal L1" }
  ],
  125: [ // เขาวงกตคริสตัล
    { name:"จ้าวเขาวงกตคริสตัล", hp:960, atk:172, def:76, skill:"AOE Attack L2" },
    { name:"อัศวินปริซึมมรณะ", hp:436, atk:116, def:44, skill:"Double Strike L2" },
    { name:"นักบวชแสงนิรันดร์", hp:349, atk:81, def:35, skill:"Cleanse L2" }
  ],
  126: [ // ทะเลทรายวิญญาณ
    { name:"มัมมี่พิทักษ์สุสาน", class:"Tank", hp:509, atk:56, def:51, skill:"AOE Defense Buff L1" },
    { name:"นักรบทรายศักดิ์สิทธิ์", class:"Warrior", hp:382, atk:102, def:38, skill:"Double Strike L1" },
    { name:"จอมเวทวิญญาณทราย", class:"Mage", hp:280, atk:153, def:25, skill:"Burn L1" },
    { name:"นักบวชแห่งซากศพ", class:"Healer", hp:305, atk:71, def:31, skill:"Heal L1" }
  ],
  127: [ // ทะเลทรายวิญญาณ
    { name:"สฟิงซ์พิทักษ์", class:"Tank", hp:513, atk:56, def:51, skill:"AOE Defense Buff L1" },
    { name:"แมงป่องยักษ์เพลิง", class:"Berserk", hp:410, atk:113, def:36, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาทะเลทราย", class:"Rogue", hp:297, atk:164, def:26, skill:"Piercing Shot L1" },
    { name:"หมอผีทรายศักดิ์สิทธิ์", class:"Healer", hp:308, atk:72, def:31, skill:"AOE Heal L1" }
  ],
  128: [ // ทะเลทรายวิญญาณ
    { name:"อสูรทรายกลืนกิน", class:"Tank", hp:517, atk:57, def:52, skill:"AOE Defense Buff L1" },
    { name:"นักรบผีดิบทะเลทราย", class:"Warrior", hp:388, atk:103, def:39, skill:"Power Strike L1" },
    { name:"จอมเวทมนตร์สะกดทราย", class:"CC", hp:284, atk:124, def:31, skill:"Stun L1" },
    { name:"นักบวชโอเอซิส", class:"Healer", hp:310, atk:72, def:31, skill:"Cleanse L1" }
  ],
  129: [ // ทะเลทรายวิญญาณ
    { name:"โกเลมทรายเพลิง", class:"Tank", hp:521, atk:57, def:52, skill:"AOE Defense Buff L1" },
    { name:"อัศวินหุ่นทรายศักดิ์สิทธิ์", class:"Berserk", hp:416, atk:114, def:36, skill:"Berserk Mode L1" },
    { name:"นักธนูพายุทราย", class:"Rogue", hp:302, atk:167, def:26, skill:"Bomb L1" },
    { name:"เทพีแห่งโอเอซิส", class:"Healer", hp:312, atk:73, def:31, skill:"Heal L1" }
  ],
  130: [ // ทะเลทรายวิญญาณ
    { name:"ฟาโรห์ผู้คืนชีพ", hp:996, atk:178, def:79, skill:"Berserk Mode L2" },
    { name:"องครักษ์มัมมี่นิรันดร์", hp:452, atk:121, def:45, skill:"Double Strike L2" },
    { name:"นักบวชแห่งสุสานทอง", hp:362, atk:84, def:36, skill:"Cleanse L2" }
  ],
  131: [ // หนองบึงพิษ
    { name:"ยักษ์หนองบึง", class:"Tank", hp:528, atk:58, def:53, skill:"Defense Buff L1" },
    { name:"กบยักษ์พิษ", class:"Warrior", hp:396, atk:106, def:40, skill:"Double Strike L1" },
    { name:"แม่มดหนองน้ำ", class:"Mage", hp:291, atk:159, def:26, skill:"AOE Attack L1" },
    { name:"หมอยาสมุนไพรพิษ", class:"Healer", hp:317, atk:74, def:32, skill:"Heal L1" }
  ],
  132: [ // หนองบึงพิษ
    { name:"เต่ายักษ์เกราะพิษ", class:"Tank", hp:532, atk:59, def:53, skill:"Defense Buff L1" },
    { name:"จระเข้เพชฌฆาต", class:"Berserk", hp:426, atk:117, def:37, skill:"Berserk Mode L1" },
    { name:"งูเห่ายักษ์แว่นทอง", class:"Rogue", hp:309, atk:170, def:27, skill:"Piercing Shot L1" },
    { name:"นักบวชบึงมืด", class:"Healer", hp:319, atk:74, def:32, skill:"AOE Heal L1" }
  ],
  133: [ // หนองบึงพิษ
    { name:"ฮิปโปยักษ์พิษบึง", class:"Tank", hp:536, atk:59, def:54, skill:"Defense Buff L1" },
    { name:"นาคาพิษหนองน้ำ", class:"Warrior", hp:402, atk:107, def:40, skill:"Power Strike L1" },
    { name:"แม่มดสะกดวิญญาณ", class:"CC", hp:295, atk:129, def:32, skill:"AOE Silence L1" },
    { name:"นักพรตดอกบัวพิษ", class:"Healer", hp:322, atk:75, def:32, skill:"Cleanse L1" }
  ],
  134: [ // หนองบึงพิษ
    { name:"ไฮดร้าพิษน้อย", class:"Tank", hp:540, atk:59, def:54, skill:"Defense Buff L1" },
    { name:"อสูรบึงเน่าเปื่อย", class:"Berserk", hp:432, atk:119, def:38, skill:"Berserk Mode L1" },
    { name:"นักฆ่าพรางตัวในหมอกพิษ", class:"Rogue", hp:313, atk:173, def:27, skill:"Bomb L1" },
    { name:"เทพีแห่งหนองน้ำ", class:"Healer", hp:324, atk:76, def:33, skill:"Heal L1" }
  ],
  135: [ // หนองบึงพิษ
    { name:"เจ้าแห่งหนองบึงมรณะ", hp:1034, atk:185, def:82, skill:"AOE Attack L2" },
    { name:"ไฮดร้าพิษสามหัว", hp:469, atk:125, def:47, skill:"Double Strike L2" },
    { name:"แม่มดใหญ่แห่งบึงดำ", hp:376, atk:88, def:38, skill:"Cleanse L2" }
  ],
  136: [ // ภูเขาไฟอสูร
    { name:"ยักษ์หินลาวา", class:"Tank", hp:548, atk:60, def:55, skill:"AOE Defense Buff L1" },
    { name:"อสูรเพลิงกรงเล็บ", class:"Warrior", hp:411, atk:110, def:41, skill:"Double Strike L1" },
    { name:"จอมเวทเปลวไฟ", class:"Mage", hp:302, atk:165, def:28, skill:"Burn L1" },
    { name:"นักบวชแห่งเถ้าถ่าน", class:"Healer", hp:329, atk:77, def:33, skill:"Heal L1" }
  ],
  137: [ // ภูเขาไฟอสูร
    { name:"ซาลาแมนเดอร์ยักษ์", class:"Tank", hp:553, atk:61, def:55, skill:"AOE Defense Buff L1" },
    { name:"มารเพลิงบ้าคลั่ง", class:"Berserk", hp:442, atk:122, def:39, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาลาวา", class:"Rogue", hp:321, atk:177, def:28, skill:"Piercing Shot L1" },
    { name:"หมอผีแห่งภูเขาไฟ", class:"Healer", hp:332, atk:77, def:33, skill:"AOE Heal L1" }
  ],
  138: [ // ภูเขาไฟอสูร
    { name:"โกเลมลาวาไหลนอง", class:"Tank", hp:557, atk:61, def:56, skill:"AOE Defense Buff L1" },
    { name:"อัศวินเกราะเพลิง", class:"Warrior", hp:418, atk:111, def:42, skill:"Power Strike L1" },
    { name:"จอมเวทสะกดไฟ", class:"CC", hp:306, atk:134, def:33, skill:"Silence L1" },
    { name:"เทพีแห่งเถ้าธุลี", class:"Healer", hp:334, atk:78, def:33, skill:"Cleanse L1" }
  ],
  139: [ // ภูเขาไฟอสูร
    { name:"ฟีนิกซ์ดำผู้ล่มสลาย", class:"Tank", hp:561, atk:62, def:56, skill:"AOE Defense Buff L1" },
    { name:"ดราก้อนเพลิงน้อย", class:"Berserk", hp:449, atk:123, def:39, skill:"Berserk Mode L1" },
    { name:"นักธนูอัคคี", class:"Rogue", hp:325, atk:180, def:28, skill:"Bomb L1" },
    { name:"นักบวชศักดิ์สิทธิ์แห่งไฟ", class:"Healer", hp:336, atk:78, def:34, skill:"Heal L1" }
  ],
  140: [ // ภูเขาไฟอสูร
    { name:"เจ้าภูเขาไฟปีศาจ", hp:1074, atk:192, def:85, skill:"Berserk Mode L2" },
    { name:"ซาลาแมนเดอร์ราชันเพลิง", hp:487, atk:130, def:49, skill:"Double Strike L2" },
    { name:"นักบวชแห่งลาวาศักดิ์สิทธิ์", hp:390, atk:91, def:39, skill:"Cleanse L2" }
  ],
  141: [ // ธารน้ำแข็งนิรันดร์
    { name:"โยติสหิมะ", class:"Tank", hp:569, atk:63, def:57, skill:"Defense Buff L1" },
    { name:"หมาป่าน้ำแข็ง", class:"Warrior", hp:427, atk:114, def:43, skill:"Double Strike L1" },
    { name:"แม่มดน้ำแข็ง", class:"Mage", hp:313, atk:171, def:28, skill:"AOE Attack L1" },
    { name:"นักบวชแห่งหิมะ", class:"Healer", hp:342, atk:80, def:34, skill:"Heal L1" }
  ],
  142: [ // ธารน้ำแข็งนิรันดร์
    { name:"ยักษ์น้ำแข็งพิทักษ์", class:"Tank", hp:574, atk:63, def:57, skill:"Defense Buff L1" },
    { name:"หมีขาวเพชฌฆาต", class:"Berserk", hp:459, atk:126, def:40, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาหิมะ", class:"Rogue", hp:333, atk:183, def:29, skill:"Piercing Shot L1" },
    { name:"หมอผีธารน้ำแข็ง", class:"Healer", hp:344, atk:80, def:34, skill:"AOE Heal L1" }
  ],
  143: [ // ธารน้ำแข็งนิรันดร์
    { name:"โกเลมน้ำแข็งยักษ์", class:"Tank", hp:578, atk:64, def:58, skill:"Defense Buff L1" },
    { name:"อัศวินเกราะน้ำแข็ง", class:"Warrior", hp:434, atk:116, def:43, skill:"Power Strike L1" },
    { name:"จอมเวทสะกดหนาว", class:"CC", hp:318, atk:139, def:35, skill:"Charm L1" },
    { name:"เทพีแห่งลมหนาว", class:"Healer", hp:347, atk:81, def:35, skill:"Cleanse L1" }
  ],
  144: [ // ธารน้ำแข็งนิรันดร์
    { name:"มังกรน้ำแข็งน้อย", class:"Tank", hp:582, atk:64, def:58, skill:"Defense Buff L1" },
    { name:"ยักษ์หิมะจอมพลัง", class:"Berserk", hp:466, atk:128, def:41, skill:"Berserk Mode L1" },
    { name:"นักธนูพายุหิมะ", class:"Rogue", hp:338, atk:186, def:29, skill:"Bomb L1" },
    { name:"นักบวชแห่งขั้วโลก", class:"Healer", hp:349, atk:81, def:35, skill:"Heal L1" }
  ],
  145: [ // ธารน้ำแข็งนิรันดร์
    { name:"ราชินีน้ำแข็งนิรันดร์", hp:1115, atk:199, def:88, skill:"AOE Attack L2" },
    { name:"โยติสหิมะจอมพิโรธ", hp:506, atk:135, def:51, skill:"Double Strike L2" },
    { name:"นักบวชแห่งความหนาวเหน็บ", hp:405, atk:95, def:41, skill:"Cleanse L2" }
  ],
  146: [ // นครใต้พิภพ
    { name:"อสูรถ้ำลึก", class:"Tank", hp:591, atk:65, def:59, skill:"AOE Defense Buff L1" },
    { name:"นักรบเงาใต้ดิน", class:"Warrior", hp:443, atk:118, def:44, skill:"Double Strike L1" },
    { name:"จอมเวทมืดใต้พิภพ", class:"Mage", hp:325, atk:177, def:29, skill:"Burn L1" },
    { name:"นักบวชแห่งความมืด", class:"Healer", hp:355, atk:83, def:35, skill:"Heal L1" }
  ],
  147: [ // นครใต้พิภพ
    { name:"ดาร์กเอลฟ์พิทักษ์", class:"Tank", hp:595, atk:66, def:59, skill:"AOE Defense Buff L1" },
    { name:"ดาร์กเอลฟ์นักฆ่า", class:"Berserk", hp:476, atk:131, def:42, skill:"Berserk Mode L1" },
    { name:"ดาร์กเอลฟ์นักธนู", class:"Rogue", hp:345, atk:191, def:30, skill:"Piercing Shot L1" },
    { name:"ดาร์กเอลฟ์นักบวช", class:"Healer", hp:357, atk:83, def:36, skill:"AOE Heal L1" }
  ],
  148: [ // นครใต้พิภพ
    { name:"แมงมุมยักษ์ราชินี", class:"Tank", hp:600, atk:66, def:60, skill:"AOE Defense Buff L1" },
    { name:"อัศวินใยดำ", class:"Warrior", hp:450, atk:120, def:45, skill:"Power Strike L1" },
    { name:"แม่มดใยพิษสะกด", class:"CC", hp:330, atk:144, def:36, skill:"AOE Stun L1" },
    { name:"นักพรตใต้พิภพ", class:"Healer", hp:360, atk:84, def:36, skill:"Cleanse L1" }
  ],
  149: [ // นครใต้พิภพ
    { name:"บีฮีมอธถ้ำลึก", class:"Tank", hp:604, atk:66, def:61, skill:"AOE Defense Buff L1" },
    { name:"โกเลมหินใต้พิภพ", class:"Berserk", hp:484, atk:133, def:42, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาไร้แสง", class:"Rogue", hp:351, atk:193, def:30, skill:"Bomb L1" },
    { name:"เทพีแห่งนครมืด", class:"Healer", hp:363, atk:85, def:36, skill:"Heal L1" }
  ],
  150: [ // นครใต้พิภพ
    { name:"จักรพรรดินครใต้พิภพ", hp:1157, atk:207, def:91, skill:"Berserk Mode L2" },
    { name:"แมงมุมราชินีมฤตยู", hp:525, atk:140, def:53, skill:"Double Strike L2" },
    { name:"นักบวชแห่งรัตติกาลนิรันดร์", hp:420, atk:98, def:42, skill:"Cleanse L2" }
  ],
  151: [ // สวนสวรรค์ร้าง
    { name:"ผู้พิทักษ์สวนศักดิ์สิทธิ์", class:"Tank", hp:613, atk:68, def:61, skill:"Defense Buff L1" },
    { name:"อัศวินปีกขาวเสื่อมสลาย", class:"Warrior", hp:460, atk:123, def:46, skill:"Double Strike L1" },
    { name:"นางฟ้าจอมเวทเศร้าหมอง", class:"Mage", hp:337, atk:184, def:31, skill:"AOE Attack L1" },
    { name:"นักบวชแห่งสวรรค์ร้าง", class:"Healer", hp:368, atk:86, def:37, skill:"Heal L1" }
  ],
  152: [ // สวนสวรรค์ร้าง
    { name:"ต้นไม้ยักษ์วิญญาณ", class:"Tank", hp:618, atk:68, def:62, skill:"Defense Buff L1" },
    { name:"กริฟฟินคลั่ง", class:"Berserk", hp:494, atk:136, def:43, skill:"Berserk Mode L1" },
    { name:"นักฆ่าปีกเงา", class:"Rogue", hp:359, atk:198, def:31, skill:"Piercing Shot L1" },
    { name:"เทพธิดาน้ำตา", class:"Healer", hp:371, atk:87, def:37, skill:"AOE Heal L1" }
  ],
  153: [ // สวนสวรรค์ร้าง
    { name:"โกเลมไม้ศักดิ์สิทธิ์", class:"Tank", hp:623, atk:68, def:62, skill:"Defense Buff L1" },
    { name:"อัศวินแสงเสื่อมทราม", class:"Warrior", hp:467, atk:125, def:47, skill:"Power Strike L1" },
    { name:"นางฟ้าสะกดวิญญาณ", class:"CC", hp:342, atk:149, def:37, skill:"Stun L1" },
    { name:"มหาปุโรหิตแห่งเอเดน", class:"Healer", hp:374, atk:87, def:37, skill:"Cleanse L1" }
  ],
  154: [ // สวนสวรรค์ร้าง
    { name:"ยูนิคอร์นดำผู้แปดเปื้อน", class:"Tank", hp:628, atk:69, def:63, skill:"Defense Buff L1" },
    { name:"เพกาซัสเพลิงพิโรธ", class:"Berserk", hp:502, atk:138, def:44, skill:"Berserk Mode L1" },
    { name:"นักธนูแสงจันทร์", class:"Rogue", hp:364, atk:201, def:31, skill:"Bomb L1" },
    { name:"อาร์คแองเจิลผู้เศร้าโศก", class:"Healer", hp:377, atk:88, def:38, skill:"Heal L1" }
  ],
  155: [ // สวนสวรรค์ร้าง
    { name:"เทพผู้ล่มสลายแห่งเอเดน", hp:1201, atk:215, def:95, skill:"AOE Attack L2" },
    { name:"อัศวินปีกดำไร้ศรัทธา", hp:545, atk:145, def:55, skill:"Double Strike L2" },
    { name:"มหาปุโรหิตผู้ถูกสาป", hp:436, atk:102, def:44, skill:"Cleanse L2" }
  ],
  156: [ // หุบผาสายฟ้า
    { name:"นกอินทรีสายฟ้า", class:"Tank", hp:637, atk:70, def:64, skill:"AOE Defense Buff L1" },
    { name:"นักรบเมฆพายุ", class:"Warrior", hp:478, atk:127, def:48, skill:"Double Strike L1" },
    { name:"จอมเวทสายฟ้า", class:"Mage", hp:350, atk:191, def:32, skill:"Burn L1" },
    { name:"นักบวชแห่งเมฆา", class:"Healer", hp:382, atk:89, def:38, skill:"Heal L1" }
  ],
  157: [ // หุบผาสายฟ้า
    { name:"ยักษ์ฟ้าคะนอง", class:"Tank", hp:642, atk:71, def:64, skill:"AOE Defense Buff L1" },
    { name:"ไซคลอปส์สายฟ้า", class:"Berserk", hp:513, atk:141, def:45, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาพายุ", class:"Rogue", hp:372, atk:205, def:32, skill:"Piercing Shot L1" },
    { name:"หมอผีแห่งลมกรด", class:"Healer", hp:385, atk:90, def:38, skill:"AOE Heal L1" }
  ],
  158: [ // หุบผาสายฟ้า
    { name:"โกเลมหินสายฟ้า", class:"Tank", hp:647, atk:71, def:65, skill:"AOE Defense Buff L1" },
    { name:"อัศวินเกราะทองแดง", class:"Warrior", hp:485, atk:129, def:48, skill:"Power Strike L1" },
    { name:"จอมเวทสะกดฟ้าร้อง", class:"CC", hp:356, atk:155, def:39, skill:"AOE Silence L1" },
    { name:"เทพีแห่งสายลม", class:"Healer", hp:388, atk:91, def:39, skill:"Cleanse L1" }
  ],
  159: [ // หุบผาสายฟ้า
    { name:"ไทฟูนอสูรจอมพิโรธ", class:"Tank", hp:651, atk:72, def:65, skill:"AOE Defense Buff L1" },
    { name:"การ์กอยล์สายฟ้า", class:"Berserk", hp:521, atk:143, def:46, skill:"Berserk Mode L1" },
    { name:"นักธนูจอมพายุ", class:"Rogue", hp:378, atk:208, def:32, skill:"Bomb L1" },
    { name:"นักบวชแห่งเมฆพิโรธ", class:"Healer", hp:391, atk:91, def:39, skill:"Heal L1" }
  ],
  160: [ // หุบผาสายฟ้า
    { name:"จ้าวหุบผาสายฟ้า", hp:1247, atk:223, def:98, skill:"Berserk Mode L2" },
    { name:"ไซคลอปส์อสุนีบาต", hp:566, atk:151, def:56, skill:"Double Strike L2" },
    { name:"นักบวชแห่งพายุนิรันดร์", hp:453, atk:106, def:45, skill:"Cleanse L2" }
  ],
  161: [ // ป่าต้องคำสาป
    { name:"หมีเงาต้องสาป", class:"Tank", hp:661, atk:73, def:66, skill:"Defense Buff L1" },
    { name:"หมาป่าวิญญาณ", class:"Warrior", hp:496, atk:132, def:50, skill:"Double Strike L1" },
    { name:"แม่มดป่าต้องสาป", class:"Mage", hp:364, atk:198, def:33, skill:"AOE Attack L1" },
    { name:"นักพรตต้นไม้ผุ", class:"Healer", hp:397, atk:93, def:40, skill:"Heal L1" }
  ],
  162: [ // ป่าต้องคำสาป
    { name:"เอนท์ดำผู้เสื่อมทราม", class:"Tank", hp:666, atk:73, def:67, skill:"Defense Buff L1" },
    { name:"หมาป่าเลือดสาป", class:"Berserk", hp:533, atk:147, def:47, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาในป่าลึก", class:"Rogue", hp:386, atk:213, def:33, skill:"Piercing Shot L1" },
    { name:"หมอผีรากไม้ดำ", class:"Healer", hp:400, atk:93, def:40, skill:"AOE Heal L1" }
  ],
  163: [ // ป่าต้องคำสาป
    { name:"โกเลมไม้ผุพัง", class:"Tank", hp:671, atk:74, def:67, skill:"Defense Buff L1" },
    { name:"อัศวินไม้เลื้อยรัดกาย", class:"Warrior", hp:503, atk:134, def:50, skill:"Power Strike L1" },
    { name:"แม่มดสะกดวิญญาณป่า", class:"CC", hp:369, atk:161, def:40, skill:"Silence L1" },
    { name:"นักบวชป่าศักดิ์สิทธิ์เสื่อมสลาย", class:"Healer", hp:403, atk:94, def:40, skill:"Cleanse L1" }
  ],
  164: [ // ป่าต้องคำสาป
    { name:"ทรีเอนท์เก่าแก่ผู้พิโรธ", class:"Tank", hp:676, atk:74, def:68, skill:"Defense Buff L1" },
    { name:"หมีเงายักษ์", class:"Berserk", hp:541, atk:149, def:47, skill:"Berserk Mode L1" },
    { name:"นักธนูใบไม้พิษ", class:"Rogue", hp:392, atk:216, def:34, skill:"Bomb L1" },
    { name:"เทพีแห่งป่าร้าง", class:"Healer", hp:406, atk:95, def:41, skill:"Heal L1" }
  ],
  165: [ // ป่าต้องคำสาป
    { name:"เจ้าป่าต้องคำสาป", hp:1294, atk:232, def:102, skill:"AOE Attack L2" },
    { name:"หมาป่าเงาจอมพิโรธ", hp:587, atk:157, def:59, skill:"Double Strike L2" },
    { name:"แม่มดใหญ่แห่งรากดำ", hp:470, atk:110, def:47, skill:"Cleanse L2" }
  ],
  166: [ // วิหารจันทร์เสี้ยว
    { name:"องครักษ์วิหารจันทร์", class:"Tank", hp:686, atk:75, def:69, skill:"AOE Defense Buff L1" },
    { name:"นักรบแสงจันทร์", class:"Warrior", hp:515, atk:137, def:51, skill:"Double Strike L1" },
    { name:"จอมเวทราตรี", class:"Mage", hp:377, atk:206, def:34, skill:"Burn L1" },
    { name:"นักบวชแห่งจันทร์เสี้ยว", class:"Healer", hp:412, atk:96, def:41, skill:"Heal L1" }
  ],
  167: [ // วิหารจันทร์เสี้ยว
    { name:"รูปปั้นหินเฝ้าวิหาร", class:"Tank", hp:691, atk:76, def:69, skill:"AOE Defense Buff L1" },
    { name:"นักฆ่าเงาจันทรา", class:"Berserk", hp:553, atk:152, def:48, skill:"Berserk Mode L1" },
    { name:"นักธนูแสงเงิน", class:"Rogue", hp:401, atk:221, def:35, skill:"Piercing Shot L1" },
    { name:"หมอผีแห่งราตรีกาล", class:"Healer", hp:415, atk:97, def:41, skill:"AOE Heal L1" }
  ],
  168: [ // วิหารจันทร์เสี้ยว
    { name:"โกเลมหินวิหารโบราณ", class:"Tank", hp:697, atk:77, def:70, skill:"AOE Defense Buff L1" },
    { name:"อัศวินเกราะเงิน", class:"Warrior", hp:523, atk:139, def:52, skill:"Power Strike L1" },
    { name:"แม่มดจันทร์สะกดจิต", class:"CC", hp:383, atk:167, def:42, skill:"Charm L1" },
    { name:"มหาปุโรหิตแห่งจันทรา", class:"Healer", hp:418, atk:97, def:42, skill:"Cleanse L1" }
  ],
  169: [ // วิหารจันทร์เสี้ยว
    { name:"หมาป่าจันทร์เพ็ญ", class:"Tank", hp:702, atk:77, def:70, skill:"AOE Defense Buff L1" },
    { name:"อัศวินดำแห่งราตรีกาล", class:"Berserk", hp:562, atk:154, def:49, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาไร้เสียง", class:"Rogue", hp:407, atk:225, def:35, skill:"Bomb L1" },
    { name:"เทพีแห่งแสงจันทร์", class:"Healer", hp:421, atk:98, def:42, skill:"Heal L1" }
  ],
  170: [ // วิหารจันทร์เสี้ยว
    { name:"มหาปุโรหิตแห่งจันทร์เสี้ยว", hp:1344, atk:240, def:106, skill:"Berserk Mode L2" },
    { name:"องครักษ์เงาจันทรา", hp:610, atk:163, def:61, skill:"Double Strike L2" },
    { name:"นักฆ่าเงาราชินีราตรี", hp:488, atk:114, def:49, skill:"Cleanse L2" }
  ],
  171: [ // เกาะร้างกลางทะเลเลือด
    { name:"โจรสลัดผีดิบ", class:"Tank", hp:712, atk:78, def:71, skill:"Defense Buff L1" },
    { name:"นักรบทะเลเลือด", class:"Warrior", hp:534, atk:142, def:53, skill:"Double Strike L1" },
    { name:"จอมเวทคลื่นเลือด", class:"Mage", hp:392, atk:214, def:36, skill:"AOE Attack L1" },
    { name:"หมอเรือผีสิง", class:"Healer", hp:427, atk:100, def:43, skill:"Heal L1" }
  ],
  172: [ // เกาะร้างกลางทะเลเลือด
    { name:"ครีเจอร์ทะเลลึกยักษ์", class:"Tank", hp:718, atk:79, def:72, skill:"Defense Buff L1" },
    { name:"ฉลามปีศาจ", class:"Berserk", hp:574, atk:158, def:50, skill:"Berserk Mode L1" },
    { name:"นักฆ่าใต้คลื่นเลือด", class:"Rogue", hp:416, atk:230, def:36, skill:"Piercing Shot L1" },
    { name:"นักบวชเรืออับปาง", class:"Healer", hp:431, atk:100, def:43, skill:"AOE Heal L1" }
  ],
  173: [ // เกาะร้างกลางทะเลเลือด
    { name:"โกเลมปะการังดำ", class:"Tank", hp:723, atk:80, def:72, skill:"Defense Buff L1" },
    { name:"อัศวินเรือผี", class:"Warrior", hp:542, atk:145, def:54, skill:"Power Strike L1" },
    { name:"เงือกสะกดจิตมรณะ", class:"CC", hp:398, atk:174, def:43, skill:"AOE Stun L1" },
    { name:"เทพีแห่งเกาะร้าง", class:"Healer", hp:434, atk:101, def:43, skill:"Cleanse L1" }
  ],
  174: [ // เกาะร้างกลางทะเลเลือด
    { name:"คราเคนน้อยแห่งทะเลเลือด", class:"Tank", hp:729, atk:80, def:73, skill:"Defense Buff L1" },
    { name:"กัปตันผีดิบไร้หัว", class:"Berserk", hp:583, atk:160, def:51, skill:"Berserk Mode L1" },
    { name:"นักฆ่าใต้เงาคลื่น", class:"Rogue", hp:423, atk:233, def:36, skill:"Bomb L1" },
    { name:"นักบวชแห่งวิญญาณเรืออับปาง", class:"Healer", hp:437, atk:102, def:44, skill:"Heal L1" }
  ],
  175: [ // เกาะร้างกลางทะเลเลือด
    { name:"กัปตันผีแห่งทะเลเลือด", hp:1395, atk:250, def:110, skill:"AOE Attack L2" },
    { name:"คราเคนพิฆาต", hp:633, atk:169, def:63, skill:"Double Strike L2" },
    { name:"เงือกราชินีมรณะ", hp:506, atk:118, def:51, skill:"Cleanse L2" }
  ],
  176: [ // ดงเห็ดพิษ
    { name:"ก้อนเห็ดยักษ์พิษ", class:"Tank", hp:740, atk:81, def:74, skill:"AOE Defense Buff L1" },
    { name:"สปอร์แมงป่องพิษ", class:"Warrior", hp:555, atk:148, def:55, skill:"Double Strike L1" },
    { name:"แม่มดเชื้อรา", class:"Mage", hp:407, atk:222, def:37, skill:"Burn L1" },
    { name:"หมอยาเชื้อราศักดิ์สิทธิ์", class:"Healer", hp:444, atk:104, def:44, skill:"Heal L1" }
  ],
  177: [ // ดงเห็ดพิษ
    { name:"ยักษ์เห็ดเรืองแสง", class:"Tank", hp:745, atk:82, def:75, skill:"AOE Defense Buff L1" },
    { name:"แมลงยักษ์พิษร้าย", class:"Berserk", hp:596, atk:164, def:52, skill:"Berserk Mode L1" },
    { name:"นักฆ่าในหมอกสปอร์", class:"Rogue", hp:432, atk:238, def:37, skill:"Piercing Shot L1" },
    { name:"นักพรตดอกเห็ดบุญ", class:"Healer", hp:447, atk:104, def:45, skill:"AOE Heal L1" }
  ],
  178: [ // ดงเห็ดพิษ
    { name:"โกเลมเชื้อราดำ", class:"Tank", hp:751, atk:83, def:75, skill:"AOE Defense Buff L1" },
    { name:"อัศวินเกราะเห็ดพิษ", class:"Warrior", hp:563, atk:150, def:56, skill:"Power Strike L1" },
    { name:"แม่มดสะกดสปอร์มึนเมา", class:"CC", hp:413, atk:180, def:45, skill:"Stun L1" },
    { name:"เทพีแห่งเห็ดวิเศษ", class:"Healer", hp:450, atk:105, def:45, skill:"Cleanse L1" }
  ],
  179: [ // ดงเห็ดพิษ
    { name:"ไฮดร้าเชื้อราพิษ", class:"Tank", hp:756, atk:83, def:76, skill:"AOE Defense Buff L1" },
    { name:"อสูรสปอร์ระเบิด", class:"Berserk", hp:605, atk:166, def:53, skill:"Berserk Mode L1" },
    { name:"นักธนูลูกดอกพิษ", class:"Rogue", hp:439, atk:242, def:38, skill:"Bomb L1" },
    { name:"นักบวชแห่งป่าเห็ดต้องห้าม", class:"Healer", hp:454, atk:106, def:45, skill:"Heal L1" }
  ],
  180: [ // ดงเห็ดพิษ
    { name:"เจ้าป่าเห็ดพิษมรณะ", hp:1448, atk:259, def:114, skill:"Berserk Mode L2" },
    { name:"ไฮดร้าสปอร์พิฆาต", hp:657, atk:175, def:66, skill:"Double Strike L2" },
    { name:"แม่มดใหญ่แห่งเชื้อราดำ", hp:526, atk:123, def:53, skill:"Cleanse L2" }
  ],
  181: [ // ป้อมปราการเหล็กกล้า
    { name:"ทหารเหล็กยาม", class:"Tank", hp:768, atk:84, def:77, skill:"Defense Buff L1" },
    { name:"นักรบเกราะเหล็ก", class:"Warrior", hp:576, atk:153, def:58, skill:"Double Strike L1" },
    { name:"วิศวกรเวทมนตร์", class:"Mage", hp:422, atk:230, def:38, skill:"AOE Attack L1" },
    { name:"นักบวชสนามรบ", class:"Healer", hp:461, atk:107, def:46, skill:"Heal L1" }
  ],
  182: [ // ป้อมปราการเหล็กกล้า
    { name:"โกเลมเหล็กกล้า", class:"Tank", hp:774, atk:85, def:77, skill:"Defense Buff L1" },
    { name:"อัศวินเครื่องจักรบ้าคลั่ง", class:"Berserk", hp:619, atk:170, def:54, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาป้อมปราการ", class:"Rogue", hp:449, atk:248, def:39, skill:"Piercing Shot L1" },
    { name:"หมอสนามเหล็กกล้า", class:"Healer", hp:464, atk:108, def:46, skill:"AOE Heal L1" }
  ],
  183: [ // ป้อมปราการเหล็กกล้า
    { name:"ไททันเหล็กยักษ์", class:"Tank", hp:779, atk:86, def:78, skill:"Defense Buff L1" },
    { name:"อัศวินเกราะเพชร", class:"Warrior", hp:584, atk:156, def:58, skill:"Power Strike L1" },
    { name:"จอมเวทสะกดโลหะ", class:"CC", hp:429, atk:187, def:47, skill:"AOE Silence L1" },
    { name:"เทพีแห่งป้อมปราการ", class:"Healer", hp:468, atk:109, def:47, skill:"Cleanse L1" }
  ],
  184: [ // ป้อมปราการเหล็กกล้า
    { name:"เมคาดราก้อนต้นแบบ", class:"Tank", hp:785, atk:86, def:78, skill:"Defense Buff L1" },
    { name:"นายพลเหล็กกล้าไร้ปราณี", class:"Berserk", hp:628, atk:173, def:55, skill:"Berserk Mode L1" },
    { name:"นักธนูกระสุนเหล็ก", class:"Rogue", hp:455, atk:251, def:39, skill:"Bomb L1" },
    { name:"นักบวชผู้พิทักษ์ป้อม", class:"Healer", hp:471, atk:110, def:47, skill:"Heal L1" }
  ],
  185: [ // ป้อมปราการเหล็กกล้า
    { name:"จอมทัพเหล็กกล้าไร้ปราณี", hp:1503, atk:269, def:119, skill:"AOE Attack L2" },
    { name:"เมคาดราก้อนพิฆาต", hp:682, atk:182, def:68, skill:"Double Strike L2" },
    { name:"นักบวชแห่งป้อมปราการนิรันดร์", hp:546, atk:127, def:55, skill:"Cleanse L2" }
  ],
  186: [ // ทุ่งดอกไม้ผีสิง
    { name:"ต้นไม้ผีสิงพิทักษ์ทุ่ง", class:"Tank", hp:797, atk:88, def:80, skill:"AOE Defense Buff L1" },
    { name:"วิญญาณดอกไม้พิโรธ", class:"Warrior", hp:598, atk:159, def:60, skill:"Double Strike L1" },
    { name:"แม่มดดอกไม้ราตรี", class:"Mage", hp:438, atk:239, def:40, skill:"Burn L1" },
    { name:"นักบวชแห่งกลีบดอกโรยรา", class:"Healer", hp:478, atk:112, def:48, skill:"Heal L1" }
  ],
  187: [ // ทุ่งดอกไม้ผีสิง
    { name:"หุ่นฟางผีสิง", class:"Tank", hp:803, atk:88, def:80, skill:"AOE Defense Buff L1" },
    { name:"ผีเสื้อยักษ์พิษ", class:"Berserk", hp:642, atk:177, def:56, skill:"Berserk Mode L1" },
    { name:"นักฆ่าในทุ่งหมอก", class:"Rogue", hp:466, atk:257, def:40, skill:"Piercing Shot L1" },
    { name:"นางไม้แห่งดอกไม้ร่วง", class:"Healer", hp:482, atk:112, def:48, skill:"AOE Heal L1" }
  ],
  188: [ // ทุ่งดอกไม้ผีสิง
    { name:"โกเลมดอกไม้ต้องสาป", class:"Tank", hp:809, atk:89, def:81, skill:"AOE Defense Buff L1" },
    { name:"อัศวินเกราะกลีบกุหลาบดำ", class:"Warrior", hp:607, atk:162, def:61, skill:"Power Strike L1" },
    { name:"แม่มดสะกดกลิ่นหอมมรณะ", class:"CC", hp:445, atk:194, def:49, skill:"Silence L1" },
    { name:"เทพีแห่งทุ่งดอกไม้ร้าง", class:"Healer", hp:485, atk:113, def:49, skill:"Cleanse L1" }
  ],
  189: [ // ทุ่งดอกไม้ผีสิง
    { name:"ไฮดร้าเถาวัลย์ผีสิง", class:"Tank", hp:815, atk:90, def:82, skill:"AOE Defense Buff L1" },
    { name:"อสูรดอกไม้เลือด", class:"Berserk", hp:652, atk:179, def:57, skill:"Berserk Mode L1" },
    { name:"นักธนูหนามพิษ", class:"Rogue", hp:473, atk:261, def:41, skill:"Bomb L1" },
    { name:"นักบวชแห่งฤดูใบไม้ร่วง", class:"Healer", hp:489, atk:114, def:49, skill:"Heal L1" }
  ],
  190: [ // ทุ่งดอกไม้ผีสิง
    { name:"เจ้าแห่งทุ่งดอกไม้ผีสิง", hp:1560, atk:279, def:123, skill:"Berserk Mode L2" },
    { name:"วิญญาณกุหลาบดำมรณะ", hp:708, atk:189, def:71, skill:"Double Strike L2" },
    { name:"แม่มดใหญ่แห่งกลิ่นหอมมรณะ", hp:567, atk:132, def:57, skill:"Cleanse L2" }
  ],
  191: [ // หุบเขาสุริยะ
    { name:"องครักษ์สุริยะ", class:"Tank", hp:827, atk:91, def:83, skill:"Defense Buff L1" },
    { name:"นักรบเปลวสุริยัน", class:"Warrior", hp:620, atk:165, def:62, skill:"Double Strike L1" },
    { name:"จอมเวทแสงอาทิตย์", class:"Mage", hp:455, atk:248, def:41, skill:"AOE Attack L1" },
    { name:"นักบวชแห่งรุ่งอรุณ", class:"Healer", hp:496, atk:116, def:50, skill:"Heal L1" }
  ],
  192: [ // หุบเขาสุริยะ
    { name:"ฟีนิกซ์ทองคำน้อย", class:"Tank", hp:833, atk:92, def:83, skill:"Defense Buff L1" },
    { name:"สิงโตเพลิงสุริยะ", class:"Berserk", hp:667, atk:183, def:58, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาแดด", class:"Rogue", hp:483, atk:267, def:42, skill:"Piercing Shot L1" },
    { name:"มหาปุโรหิตแห่งสุริยะ", class:"Healer", hp:500, atk:117, def:50, skill:"AOE Heal L1" }
  ],
  193: [ // หุบเขาสุริยะ
    { name:"โกเลมทองคำศักดิ์สิทธิ์", class:"Tank", hp:840, atk:92, def:84, skill:"Defense Buff L1" },
    { name:"อัศวินเกราะสุริยะ", class:"Warrior", hp:630, atk:168, def:63, skill:"Power Strike L1" },
    { name:"จอมเวทสะกดแสงจ้า", class:"CC", hp:462, atk:202, def:50, skill:"Charm L1" },
    { name:"เทพีแห่งอรุณรุ่ง", class:"Healer", hp:504, atk:118, def:50, skill:"Cleanse L1" }
  ],
  194: [ // หุบเขาสุริยะ
    { name:"ไทแทนสุริยะยักษ์", class:"Tank", hp:846, atk:93, def:85, skill:"Defense Buff L1" },
    { name:"ดราก้อนทองคำผู้พิทักษ์", class:"Berserk", hp:677, atk:186, def:59, skill:"Berserk Mode L1" },
    { name:"นักธนูแสงทอง", class:"Rogue", hp:491, atk:271, def:42, skill:"Bomb L1" },
    { name:"นักบวชสูงสุดแห่งสุริยัน", class:"Healer", hp:508, atk:118, def:51, skill:"Heal L1" }
  ],
  195: [ // หุบเขาสุริยะ
    { name:"ราชันสุริยะทองคำ", hp:1619, atk:290, def:128, skill:"AOE Attack L2" },
    { name:"ฟีนิกซ์เพลิงสุริยัน", hp:735, atk:196, def:74, skill:"Double Strike L2" },
    { name:"มหาปุโรหิตแห่งดวงอาทิตย์", hp:588, atk:137, def:59, skill:"Cleanse L2" }
  ],
  196: [ // บัลลังก์เทพจุติ
    { name:"องครักษ์เทพจุติ", class:"Tank", hp:859, atk:94, def:86, skill:"AOE Defense Buff L1" },
    { name:"นักรบเทพผู้ล่มสลาย", class:"Warrior", hp:644, atk:172, def:64, skill:"Double Strike L1" },
    { name:"จอมเวทแห่งบัลลังก์", class:"Mage", hp:472, atk:258, def:43, skill:"Burn L1" },
    { name:"นักบวชสูงสุดแห่งเทวสถาน", class:"Healer", hp:515, atk:120, def:51, skill:"Heal L1" }
  ],
  197: [ // บัลลังก์เทพจุติ
    { name:"ไททันจุติพิทักษ์บัลลังก์", class:"Tank", hp:865, atk:95, def:87, skill:"AOE Defense Buff L1" },
    { name:"อัศวินเทพผู้พิโรธ", class:"Berserk", hp:692, atk:190, def:61, skill:"Berserk Mode L1" },
    { name:"นักฆ่าเงาแห่งเทวสถาน", class:"Rogue", hp:502, atk:277, def:43, skill:"Piercing Shot L1" },
    { name:"เทพีผู้เฝ้าบัลลังก์", class:"Healer", hp:519, atk:121, def:52, skill:"AOE Heal L1" }
  ],
  198: [ // บัลลังก์เทพจุติ
    { name:"โกเลมเทพศักดิ์สิทธิ์", class:"Tank", hp:872, atk:96, def:87, skill:"AOE Defense Buff L1" },
    { name:"อาร์คแองเจิลผู้ตกสวรรค์", class:"Warrior", hp:654, atk:174, def:65, skill:"Power Strike L1" },
    { name:"จอมเวทสะกดมิติ", class:"CC", hp:479, atk:209, def:52, skill:"AOE Stun L1" },
    { name:"มหาปุโรหิตสูงสุดแห่งจุติ", class:"Healer", hp:523, atk:122, def:52, skill:"Cleanse L1" }
  ],
  199: [ // บัลลังก์เทพจุติ
    { name:"ไทแทนจุติจอมพลัง", class:"Tank", hp:878, atk:97, def:88, skill:"AOE Defense Buff L1" },
    { name:"ดราก้อนเทพเจ้าจอมพิโรธ", class:"Berserk", hp:703, atk:193, def:61, skill:"Berserk Mode L1" },
    { name:"นักธนูแห่งวันสิ้นโลก", class:"Rogue", hp:509, atk:281, def:44, skill:"Bomb L1" },
    { name:"เทพธิดาผู้เฝ้าประตูมิติ", class:"Healer", hp:527, atk:123, def:53, skill:"Heal L1" }
  ],
  200: [ // บัลลังก์เทพจุติ
    { name:"เทพจุติผู้ล่มสลาย", hp:1681, atk:301, def:133, skill:"Berserk Mode L2" },
    { name:"อัครเทวดาผู้ทรยศ", hp:763, atk:204, def:76, skill:"Double Strike L2" },
    { name:"มหาปุโรหิตแห่งวาระสุดท้าย", hp:611, atk:142, def:61, skill:"Cleanse L2" }
  ],
  // ============ บิ๊กสเตจ 3 — โหด (ด่าน 201-300) ============
  201: [ // ทุ่งสไลม์นิรันดร์
    { name:"สไลม์หินยักษ์", class:"Tank", hp:891, atk:98, def:89, skill:"Defense Buff L2" },
    { name:"สไลม์เพลิงกริช", class:"Warrior", hp:669, atk:178, def:67, skill:"Double Strike L2" },
    { name:"สไลม์พิษเขี้ยว", class:"Mage", hp:490, atk:267, def:45, skill:"AOE Attack L2" },
    { name:"สไลม์น้ำอมฤต", class:"Healer", hp:535, atk:125, def:53, skill:"Heal L2" }
  ],
  202: [ // ทุ่งสไลม์นิรันดร์
    { name:"อสูรเมือกดำ", class:"Tank", hp:898, atk:99, def:90, skill:"Defense Buff L2" },
    { name:"อสูรเมือกกรด", class:"Berserk", hp:719, atk:198, def:63, skill:"Berserk Mode L2" },
    { name:"อสูรเมือกพิษร้าย", class:"Rogue", hp:521, atk:287, def:45, skill:"Piercing Shot L2" },
    { name:"อสูรเมือกชโลมยา", class:"Healer", hp:539, atk:126, def:54, skill:"AOE Heal L2" }
  ],
  203: [ // ทุ่งสไลม์นิรันดร์
    { name:"วุ้นราชายักษ์", class:"Tank", hp:905, atk:100, def:90, skill:"Defense Buff L2" },
    { name:"วุ้นเดือดพลุ่ง", class:"Warrior", hp:679, atk:181, def:68, skill:"Power Strike L2" },
    { name:"วุ้นจอมพิษ", class:"CC", hp:498, atk:217, def:54, skill:"Stun L2" },
    { name:"วุ้นชโลมบุญ", class:"Healer", hp:543, atk:127, def:54, skill:"Cleanse L2" }
  ],
  204: [ // ทุ่งสไลม์นิรันดร์
    { name:"ปีศาจเมือกอสูร", class:"Tank", hp:912, atk:100, def:91, skill:"Defense Buff L2" },
    { name:"ปีศาจเมือกเหล็ก", class:"Berserk", hp:729, atk:201, def:64, skill:"Berserk Mode L2" },
    { name:"ปีศาจเมือกสะกด", class:"Rogue", hp:529, atk:292, def:46, skill:"Bomb L2" },
    { name:"ปีศาจเมือกฟื้นคืน", class:"Healer", hp:547, atk:128, def:55, skill:"Heal L2" }
  ],
  205: [ // ทุ่งสไลม์นิรันดร์
    { name:"ราชันสไลม์มหึมา", hp:1745, atk:312, def:138, skill:"AOE Attack L3" },
    { name:"อัศวินสไลม์ผลึก", hp:792, atk:211, def:79, skill:"Double Strike L3" },
    { name:"นักบวชสไลม์เมือก", hp:634, atk:148, def:63, skill:"Cleanse L3" }
  ],
  206: [ // ป่าก็อบลิน
    { name:"ก็อบลินโล่หนาม", class:"Tank", hp:925, atk:102, def:93, skill:"AOE Defense Buff L2" },
    { name:"ก็อบลินคลั่งเลือด", class:"Warrior", hp:694, atk:185, def:69, skill:"Double Strike L2" },
    { name:"ก็อบลินธนูพิษ", class:"Mage", hp:509, atk:278, def:46, skill:"Burn L2" },
    { name:"หมอผีก็อบลิน", class:"Healer", hp:555, atk:130, def:56, skill:"Heal L2" }
  ],
  207: [ // ป่าก็อบลิน
    { name:"ก็อบลินขี่หมาป่า", class:"Tank", hp:932, atk:103, def:93, skill:"AOE Defense Buff L2" },
    { name:"ก็อบลินขวานคู่", class:"Berserk", hp:746, atk:205, def:65, skill:"Berserk Mode L2" },
    { name:"ก็อบลินจอมเวทดำ", class:"Rogue", hp:541, atk:298, def:47, skill:"Piercing Shot L2" },
    { name:"ก็อบลินหมองู", class:"Healer", hp:559, atk:131, def:56, skill:"AOE Heal L2" }
  ],
  208: [ // ป่าก็อบลิน
    { name:"โทรลป่าพิทักษ์", class:"Tank", hp:939, atk:103, def:94, skill:"AOE Defense Buff L2" },
    { name:"โทรลป่าคลั่ง", class:"Warrior", hp:704, atk:188, def:70, skill:"Power Strike L2" },
    { name:"โทรลนักล่าเงา", class:"CC", hp:517, atk:225, def:56, skill:"AOE Silence L2" },
    { name:"โทรลหมอผีราก", class:"Healer", hp:564, atk:131, def:56, skill:"Cleanse L2" }
  ],
  209: [ // ป่าก็อบลิน
    { name:"ยักษ์ป่าพิทักษ์", class:"Tank", hp:946, atk:104, def:95, skill:"AOE Defense Buff L2" },
    { name:"ยักษ์ป่ากระบองเหล็ก", class:"Berserk", hp:757, atk:208, def:66, skill:"Berserk Mode L2" },
    { name:"ยักษ์ป่าจอมมนตร์", class:"Rogue", hp:549, atk:303, def:47, skill:"Bomb L2" },
    { name:"ยักษ์ป่านักบวชไม้", class:"Healer", hp:568, atk:132, def:57, skill:"Heal L2" }
  ],
  210: [ // ป่าก็อบลิน
    { name:"จอมทัพก็อบลินเขี้ยวเหล็ก", hp:1812, atk:324, def:143, skill:"Berserk Mode L3" },
    { name:"แม่ทัพก็อบลินขวานคู่", hp:822, atk:219, def:82, skill:"Double Strike L3" },
    { name:"หมองูก็อบลินมนตร์ดำ", hp:658, atk:154, def:66, skill:"Cleanse L3" }
  ],
  211: [ // ที่ราบออร์ค
    { name:"ออร์คผู้พิทักษ์", class:"Tank", hp:961, atk:106, def:96, skill:"Defense Buff L2" },
    { name:"ออร์คนักรบเถื่อน", class:"Warrior", hp:720, atk:192, def:72, skill:"Double Strike L2" },
    { name:"ออร์คนักธนูเขี้ยวแหลม", class:"Mage", hp:528, atk:288, def:48, skill:"AOE Attack L2" },
    { name:"หมอผีออร์คกระดูก", class:"Healer", hp:576, atk:134, def:58, skill:"Heal L2" }
  ],
  212: [ // ที่ราบออร์ค
    { name:"ออร์คขี่หมูป่า", class:"Tank", hp:968, atk:106, def:97, skill:"Defense Buff L2" },
    { name:"ออร์คเพชฌฆาต", class:"Berserk", hp:774, atk:213, def:68, skill:"Berserk Mode L2" },
    { name:"ออร์คจอมเวทเลือด", class:"Rogue", hp:561, atk:310, def:48, skill:"Piercing Shot L2" },
    { name:"ออร์คนักบวชกระดูก", class:"Healer", hp:581, atk:136, def:58, skill:"AOE Heal L2" }
  ],
  213: [ // ที่ราบออร์ค
    { name:"ยักษ์ใหญ่หัวหน้าเผ่า", class:"Tank", hp:975, atk:107, def:98, skill:"Defense Buff L2" },
    { name:"ยักษ์ใหญ่ขวานคู่", class:"Warrior", hp:731, atk:195, def:73, skill:"Power Strike L2" },
    { name:"ยักษ์ใหญ่นักซุ่ม", class:"CC", hp:536, atk:234, def:59, skill:"Silence L2" },
    { name:"ยักษ์ใหญ่หมอผี", class:"Healer", hp:585, atk:137, def:59, skill:"Cleanse L2" }
  ],
  214: [ // ที่ราบออร์ค
    { name:"ไซคลอปส์พิทักษ์ทุ่ง", class:"Tank", hp:982, atk:108, def:98, skill:"Defense Buff L2" },
    { name:"ไซคลอปส์กระทืบดิน", class:"Berserk", hp:786, atk:216, def:69, skill:"Berserk Mode L2" },
    { name:"ไซคลอปส์สะกดจิต", class:"Rogue", hp:570, atk:314, def:49, skill:"Bomb L2" },
    { name:"ไซคลอปส์นักบวชหิน", class:"Healer", hp:589, atk:138, def:59, skill:"Heal L2" }
  ],
  215: [ // ที่ราบออร์ค
    { name:"หัวหน้าเผ่าออร์คทมิฬ", hp:1880, atk:336, def:148, skill:"AOE Attack L3" },
    { name:"ยอดนักรบออร์คสายเลือด", hp:854, atk:228, def:85, skill:"Double Strike L3" },
    { name:"จอมเวทออร์คหินภูเขาไฟ", hp:683, atk:159, def:68, skill:"Cleanse L3" }
  ],
  216: [ // ปราสาทเงามืด
    { name:"อัศวินเงามืด", class:"Tank", hp:997, atk:110, def:100, skill:"AOE Defense Buff L2" },
    { name:"ไวเวิร์นทมิฬ", class:"Warrior", hp:748, atk:199, def:75, skill:"Double Strike L2" },
    { name:"เนโครแมนเซอร์วิญญาณเก่า", class:"Mage", hp:548, atk:299, def:50, skill:"Burn L2" },
    { name:"นักธนูรัตติกาล", class:"Healer", hp:598, atk:140, def:60, skill:"Heal L2" }
  ],
  217: [ // ปราสาทเงามืด
    { name:"อัศวินกระดูกผุ", class:"Tank", hp:1005, atk:111, def:100, skill:"AOE Defense Buff L2" },
    { name:"การ์กอยล์หินดำ", class:"Berserk", hp:804, atk:221, def:70, skill:"Berserk Mode L2" },
    { name:"จอมเวทเงามืด", class:"Rogue", hp:583, atk:321, def:50, skill:"Piercing Shot L2" },
    { name:"นักบวชเงามืด", class:"Healer", hp:603, atk:141, def:60, skill:"AOE Heal L2" }
  ],
  218: [ // ปราสาทเงามืด
    { name:"อัศวินวิญญาณพิทักษ์", class:"Tank", hp:1012, atk:111, def:101, skill:"AOE Defense Buff L2" },
    { name:"อัศวินเลือดสาป", class:"Warrior", hp:759, atk:202, def:76, skill:"Power Strike L2" },
    { name:"นักฆ่าเงาราตรี", class:"CC", hp:557, atk:243, def:61, skill:"Charm L2" },
    { name:"นักบวชคำสาป", class:"Healer", hp:607, atk:142, def:61, skill:"Cleanse L2" }
  ],
  219: [ // ปราสาทเงามืด
    { name:"โกเลมกระดูกยักษ์", class:"Tank", hp:1020, atk:112, def:102, skill:"AOE Defense Buff L2" },
    { name:"อัศวินดำผู้ทรยศ", class:"Berserk", hp:816, atk:224, def:71, skill:"Berserk Mode L2" },
    { name:"จอมเวทมนตร์มืด", class:"Rogue", hp:591, atk:326, def:51, skill:"Bomb L2" },
    { name:"ปีศาจนักบวชดำ", class:"Healer", hp:612, atk:143, def:61, skill:"Heal L2" }
  ],
  220: [ // ปราสาทเงามืด
    { name:"ราชันมังกรแดง", hp:1952, atk:349, def:154, skill:"Berserk Mode L3" },
    { name:"อัศวินหวาดผวา", hp:886, atk:236, def:89, skill:"Double Strike L3" },
    { name:"ศาสดาแห่งรัตติกาล", hp:709, atk:165, def:71, skill:"Cleanse L3" }
  ],
  221: [ // เขาวงกตคริสตัล
    { name:"โกเลมคริสตัล", class:"Tank", hp:1035, atk:114, def:103, skill:"Defense Buff L2" },
    { name:"อัศวินแก้วเจียระไน", class:"Warrior", hp:776, atk:207, def:78, skill:"Double Strike L2" },
    { name:"นักเวทคริสตัลเรืองแสง", class:"Mage", hp:569, atk:311, def:52, skill:"AOE Attack L2" },
    { name:"นักบวชแห่งแสง", class:"Healer", hp:621, atk:145, def:62, skill:"Heal L2" }
  ],
  222: [ // เขาวงกตคริสตัล
    { name:"ยักษ์หินอัญมณี", class:"Tank", hp:1043, atk:115, def:104, skill:"Defense Buff L2" },
    { name:"อัศวินปริซึม", class:"Berserk", hp:834, atk:229, def:73, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาคริสตัล", class:"Rogue", hp:605, atk:334, def:52, skill:"Piercing Shot L2" },
    { name:"นักพรตอัญมณี", class:"Healer", hp:626, atk:146, def:63, skill:"AOE Heal L2" }
  ],
  223: [ // เขาวงกตคริสตัล
    { name:"การ์เดี้ยนคริสตัลยักษ์", class:"Tank", hp:1051, atk:116, def:105, skill:"Defense Buff L2" },
    { name:"อัศวินสายฟ้าคริสตัล", class:"Warrior", hp:788, atk:210, def:79, skill:"Power Strike L2" },
    { name:"จอมเวทมนตร์สะกดแสง", class:"CC", hp:578, atk:252, def:63, skill:"AOE Stun L2" },
    { name:"นักบวชแสงบริสุทธิ์", class:"Healer", hp:630, atk:147, def:63, skill:"Cleanse L2" }
  ],
  224: [ // เขาวงกตคริสตัล
    { name:"ไททันคริสตัลศักดิ์สิทธิ์", class:"Tank", hp:1059, atk:116, def:106, skill:"Defense Buff L2" },
    { name:"ดราก้อนคริสตัลจิ๋ว", class:"Berserk", hp:847, atk:233, def:74, skill:"Berserk Mode L2" },
    { name:"นักธนูแสงตัดเพชร", class:"Rogue", hp:614, atk:339, def:53, skill:"Bomb L2" },
    { name:"เทพธิดาคริสตัล", class:"Healer", hp:635, atk:148, def:63, skill:"Heal L2" }
  ],
  225: [ // เขาวงกตคริสตัล
    { name:"จ้าวเขาวงกตคริสตัล", hp:2026, atk:363, def:160, skill:"AOE Attack L3" },
    { name:"อัศวินปริซึมมรณะ", hp:920, atk:245, def:92, skill:"Double Strike L3" },
    { name:"นักบวชแสงนิรันดร์", hp:736, atk:172, def:74, skill:"Cleanse L3" }
  ],
  226: [ // ทะเลทรายวิญญาณ
    { name:"มัมมี่พิทักษ์สุสาน", class:"Tank", hp:1075, atk:118, def:107, skill:"AOE Defense Buff L2" },
    { name:"นักรบทรายศักดิ์สิทธิ์", class:"Warrior", hp:806, atk:215, def:81, skill:"Double Strike L2" },
    { name:"จอมเวทวิญญาณทราย", class:"Mage", hp:591, atk:322, def:54, skill:"Burn L2" },
    { name:"นักบวชแห่งซากศพ", class:"Healer", hp:645, atk:150, def:64, skill:"Heal L2" }
  ],
  227: [ // ทะเลทรายวิญญาณ
    { name:"สฟิงซ์พิทักษ์", class:"Tank", hp:1083, atk:119, def:108, skill:"AOE Defense Buff L2" },
    { name:"แมงป่องยักษ์เพลิง", class:"Berserk", hp:866, atk:238, def:76, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาทะเลทราย", class:"Rogue", hp:628, atk:346, def:54, skill:"Piercing Shot L2" },
    { name:"หมอผีทรายศักดิ์สิทธิ์", class:"Healer", hp:650, atk:152, def:65, skill:"AOE Heal L2" }
  ],
  228: [ // ทะเลทรายวิญญาณ
    { name:"อสูรทรายกลืนกิน", class:"Tank", hp:1091, atk:120, def:109, skill:"AOE Defense Buff L2" },
    { name:"นักรบผีดิบทะเลทราย", class:"Warrior", hp:818, atk:218, def:82, skill:"Power Strike L2" },
    { name:"จอมเวทมนตร์สะกดทราย", class:"CC", hp:600, atk:262, def:65, skill:"Stun L2" },
    { name:"นักบวชโอเอซิส", class:"Healer", hp:654, atk:153, def:65, skill:"Cleanse L2" }
  ],
  229: [ // ทะเลทรายวิญญาณ
    { name:"โกเลมทรายเพลิง", class:"Tank", hp:1099, atk:121, def:110, skill:"AOE Defense Buff L2" },
    { name:"อัศวินหุ่นทรายศักดิ์สิทธิ์", class:"Berserk", hp:879, atk:242, def:77, skill:"Berserk Mode L2" },
    { name:"นักธนูพายุทราย", class:"Rogue", hp:637, atk:352, def:55, skill:"Bomb L2" },
    { name:"เทพีแห่งโอเอซิส", class:"Healer", hp:659, atk:154, def:66, skill:"Heal L2" }
  ],
  230: [ // ทะเลทรายวิญญาณ
    { name:"ฟาโรห์ผู้คืนชีพ", hp:2103, atk:376, def:166, skill:"Berserk Mode L3" },
    { name:"องครักษ์มัมมี่นิรันดร์", hp:955, atk:255, def:96, skill:"Double Strike L3" },
    { name:"นักบวชแห่งสุสานทอง", hp:764, atk:178, def:76, skill:"Cleanse L3" }
  ],
  231: [ // หนองบึงพิษ
    { name:"ยักษ์หนองบึง", class:"Tank", hp:1115, atk:123, def:112, skill:"Defense Buff L2" },
    { name:"กบยักษ์พิษ", class:"Warrior", hp:837, atk:223, def:84, skill:"Double Strike L2" },
    { name:"แม่มดหนองน้ำ", class:"Mage", hp:613, atk:335, def:56, skill:"AOE Attack L2" },
    { name:"หมอยาสมุนไพรพิษ", class:"Healer", hp:669, atk:156, def:67, skill:"Heal L2" }
  ],
  232: [ // หนองบึงพิษ
    { name:"เต่ายักษ์เกราะพิษ", class:"Tank", hp:1124, atk:124, def:112, skill:"Defense Buff L2" },
    { name:"จระเข้เพชฌฆาต", class:"Berserk", hp:899, atk:247, def:79, skill:"Berserk Mode L2" },
    { name:"งูเห่ายักษ์แว่นทอง", class:"Rogue", hp:652, atk:360, def:56, skill:"Piercing Shot L2" },
    { name:"นักบวชบึงมืด", class:"Healer", hp:674, atk:157, def:67, skill:"AOE Heal L2" }
  ],
  233: [ // หนองบึงพิษ
    { name:"ฮิปโปยักษ์พิษบึง", class:"Tank", hp:1132, atk:125, def:113, skill:"Defense Buff L2" },
    { name:"นาคาพิษหนองน้ำ", class:"Warrior", hp:849, atk:226, def:85, skill:"Power Strike L2" },
    { name:"แม่มดสะกดวิญญาณ", class:"CC", hp:623, atk:272, def:68, skill:"AOE Silence L2" },
    { name:"นักพรตดอกบัวพิษ", class:"Healer", hp:679, atk:159, def:68, skill:"Cleanse L2" }
  ],
  234: [ // หนองบึงพิษ
    { name:"ไฮดร้าพิษน้อย", class:"Tank", hp:1141, atk:125, def:114, skill:"Defense Buff L2" },
    { name:"อสูรบึงเน่าเปื่อย", class:"Berserk", hp:913, atk:251, def:80, skill:"Berserk Mode L2" },
    { name:"นักฆ่าพรางตัวในหมอกพิษ", class:"Rogue", hp:662, atk:365, def:57, skill:"Bomb L2" },
    { name:"เทพีแห่งหนองน้ำ", class:"Healer", hp:684, atk:160, def:68, skill:"Heal L2" }
  ],
  235: [ // หนองบึงพิษ
    { name:"เจ้าแห่งหนองบึงมรณะ", hp:2183, atk:391, def:172, skill:"AOE Attack L3" },
    { name:"ไฮดร้าพิษสามหัว", hp:991, atk:264, def:99, skill:"Double Strike L3" },
    { name:"แม่มดใหญ่แห่งบึงดำ", hp:793, atk:185, def:79, skill:"Cleanse L3" }
  ],
  236: [ // ภูเขาไฟอสูร
    { name:"ยักษ์หินลาวา", class:"Tank", hp:1158, atk:127, def:116, skill:"AOE Defense Buff L2" },
    { name:"อสูรเพลิงกรงเล็บ", class:"Warrior", hp:868, atk:232, def:87, skill:"Double Strike L2" },
    { name:"จอมเวทเปลวไฟ", class:"Mage", hp:637, atk:347, def:58, skill:"Burn L2" },
    { name:"นักบวชแห่งเถ้าถ่าน", class:"Healer", hp:695, atk:162, def:69, skill:"Heal L2" }
  ],
  237: [ // ภูเขาไฟอสูร
    { name:"ซาลาแมนเดอร์ยักษ์", class:"Tank", hp:1167, atk:128, def:117, skill:"AOE Defense Buff L2" },
    { name:"มารเพลิงบ้าคลั่ง", class:"Berserk", hp:933, atk:257, def:82, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาลาวา", class:"Rogue", hp:677, atk:373, def:58, skill:"Piercing Shot L2" },
    { name:"หมอผีแห่งภูเขาไฟ", class:"Healer", hp:700, atk:163, def:70, skill:"AOE Heal L2" }
  ],
  238: [ // ภูเขาไฟอสูร
    { name:"โกเลมลาวาไหลนอง", class:"Tank", hp:1175, atk:129, def:117, skill:"AOE Defense Buff L2" },
    { name:"อัศวินเกราะเพลิง", class:"Warrior", hp:881, atk:235, def:88, skill:"Power Strike L2" },
    { name:"จอมเวทสะกดไฟ", class:"CC", hp:646, atk:282, def:71, skill:"Silence L2" },
    { name:"เทพีแห่งเถ้าธุลี", class:"Healer", hp:705, atk:165, def:71, skill:"Cleanse L2" }
  ],
  239: [ // ภูเขาไฟอสูร
    { name:"ฟีนิกซ์ดำผู้ล่มสลาย", class:"Tank", hp:1184, atk:130, def:118, skill:"AOE Defense Buff L2" },
    { name:"ดราก้อนเพลิงน้อย", class:"Berserk", hp:947, atk:260, def:83, skill:"Berserk Mode L2" },
    { name:"นักธนูอัคคี", class:"Rogue", hp:687, atk:379, def:59, skill:"Bomb L2" },
    { name:"นักบวชศักดิ์สิทธิ์แห่งไฟ", class:"Healer", hp:710, atk:166, def:71, skill:"Heal L2" }
  ],
  240: [ // ภูเขาไฟอสูร
    { name:"เจ้าภูเขาไฟปีศาจ", hp:2267, atk:406, def:179, skill:"Berserk Mode L3" },
    { name:"ซาลาแมนเดอร์ราชันเพลิง", hp:1029, atk:274, def:103, skill:"Double Strike L3" },
    { name:"นักบวชแห่งลาวาศักดิ์สิทธิ์", hp:823, atk:192, def:82, skill:"Cleanse L3" }
  ],
  241: [ // ธารน้ำแข็งนิรันดร์
    { name:"โยติสหิมะ", class:"Tank", hp:1202, atk:132, def:120, skill:"Defense Buff L2" },
    { name:"หมาป่าน้ำแข็ง", class:"Warrior", hp:901, atk:240, def:90, skill:"Double Strike L2" },
    { name:"แม่มดน้ำแข็ง", class:"Mage", hp:661, atk:361, def:60, skill:"AOE Attack L2" },
    { name:"นักบวชแห่งหิมะ", class:"Healer", hp:721, atk:168, def:72, skill:"Heal L2" }
  ],
  242: [ // ธารน้ำแข็งนิรันดร์
    { name:"ยักษ์น้ำแข็งพิทักษ์", class:"Tank", hp:1211, atk:133, def:121, skill:"Defense Buff L2" },
    { name:"หมีขาวเพชฌฆาต", class:"Berserk", hp:969, atk:266, def:85, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาหิมะ", class:"Rogue", hp:702, atk:387, def:61, skill:"Piercing Shot L2" },
    { name:"หมอผีธารน้ำแข็ง", class:"Healer", hp:727, atk:170, def:73, skill:"AOE Heal L2" }
  ],
  243: [ // ธารน้ำแข็งนิรันดร์
    { name:"โกเลมน้ำแข็งยักษ์", class:"Tank", hp:1220, atk:134, def:122, skill:"Defense Buff L2" },
    { name:"อัศวินเกราะน้ำแข็ง", class:"Warrior", hp:915, atk:244, def:91, skill:"Power Strike L2" },
    { name:"จอมเวทสะกดหนาว", class:"CC", hp:671, atk:293, def:73, skill:"Charm L2" },
    { name:"เทพีแห่งลมหนาว", class:"Healer", hp:732, atk:171, def:73, skill:"Cleanse L2" }
  ],
  244: [ // ธารน้ำแข็งนิรันดร์
    { name:"มังกรน้ำแข็งน้อย", class:"Tank", hp:1229, atk:135, def:123, skill:"Defense Buff L2" },
    { name:"ยักษ์หิมะจอมพลัง", class:"Berserk", hp:983, atk:270, def:86, skill:"Berserk Mode L2" },
    { name:"นักธนูพายุหิมะ", class:"Rogue", hp:713, atk:393, def:61, skill:"Bomb L2" },
    { name:"นักบวชแห่งขั้วโลก", class:"Healer", hp:737, atk:172, def:74, skill:"Heal L2" }
  ],
  245: [ // ธารน้ำแข็งนิรันดร์
    { name:"ราชินีน้ำแข็งนิรันดร์", hp:2353, atk:421, def:186, skill:"AOE Attack L3" },
    { name:"โยติสหิมะจอมพิโรธ", hp:1068, atk:285, def:107, skill:"Double Strike L3" },
    { name:"นักบวชแห่งความหนาวเหน็บ", hp:854, atk:199, def:85, skill:"Cleanse L3" }
  ],
  246: [ // นครใต้พิภพ
    { name:"อสูรถ้ำลึก", class:"Tank", hp:1248, atk:137, def:125, skill:"AOE Defense Buff L2" },
    { name:"นักรบเงาใต้ดิน", class:"Warrior", hp:936, atk:250, def:94, skill:"Double Strike L2" },
    { name:"จอมเวทมืดใต้พิภพ", class:"Mage", hp:686, atk:374, def:62, skill:"Burn L2" },
    { name:"นักบวชแห่งความมืด", class:"Healer", hp:749, atk:175, def:75, skill:"Heal L2" }
  ],
  247: [ // นครใต้พิภพ
    { name:"ดาร์กเอลฟ์พิทักษ์", class:"Tank", hp:1257, atk:138, def:126, skill:"AOE Defense Buff L2" },
    { name:"ดาร์กเอลฟ์นักฆ่า", class:"Berserk", hp:1006, atk:277, def:88, skill:"Berserk Mode L2" },
    { name:"ดาร์กเอลฟ์นักธนู", class:"Rogue", hp:729, atk:402, def:63, skill:"Piercing Shot L2" },
    { name:"ดาร์กเอลฟ์นักบวช", class:"Healer", hp:754, atk:176, def:75, skill:"AOE Heal L2" }
  ],
  248: [ // นครใต้พิภพ
    { name:"แมงมุมยักษ์ราชินี", class:"Tank", hp:1266, atk:139, def:127, skill:"AOE Defense Buff L2" },
    { name:"อัศวินใยดำ", class:"Warrior", hp:950, atk:253, def:95, skill:"Power Strike L2" },
    { name:"แม่มดใยพิษสะกด", class:"CC", hp:697, atk:304, def:76, skill:"AOE Stun L2" },
    { name:"นักพรตใต้พิภพ", class:"Healer", hp:760, atk:177, def:76, skill:"Cleanse L2" }
  ],
  249: [ // นครใต้พิภพ
    { name:"บีฮีมอธถ้ำลึก", class:"Tank", hp:1276, atk:140, def:128, skill:"AOE Defense Buff L2" },
    { name:"โกเลมหินใต้พิภพ", class:"Berserk", hp:1021, atk:281, def:89, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาไร้แสง", class:"Rogue", hp:740, atk:408, def:64, skill:"Bomb L2" },
    { name:"เทพีแห่งนครมืด", class:"Healer", hp:766, atk:179, def:77, skill:"Heal L2" }
  ],
  250: [ // นครใต้พิภพ
    { name:"จักรพรรดินครใต้พิภพ", hp:2442, atk:437, def:193, skill:"Berserk Mode L3" },
    { name:"แมงมุมราชินีมฤตยู", hp:1109, atk:296, def:111, skill:"Double Strike L3" },
    { name:"นักบวชแห่งรัตติกาลนิรันดร์", hp:887, atk:207, def:89, skill:"Cleanse L3" }
  ],
  251: [ // สวนสวรรค์ร้าง
    { name:"ผู้พิทักษ์สวนศักดิ์สิทธิ์", class:"Tank", hp:1295, atk:142, def:129, skill:"Defense Buff L2" },
    { name:"อัศวินปีกขาวเสื่อมสลาย", class:"Warrior", hp:971, atk:259, def:97, skill:"Double Strike L2" },
    { name:"นางฟ้าจอมเวทเศร้าหมอง", class:"Mage", hp:712, atk:389, def:65, skill:"AOE Attack L2" },
    { name:"นักบวชแห่งสวรรค์ร้าง", class:"Healer", hp:777, atk:181, def:78, skill:"Heal L2" }
  ],
  252: [ // สวนสวรรค์ร้าง
    { name:"ต้นไม้ยักษ์วิญญาณ", class:"Tank", hp:1305, atk:144, def:130, skill:"Defense Buff L2" },
    { name:"กริฟฟินคลั่ง", class:"Berserk", hp:1044, atk:287, def:91, skill:"Berserk Mode L2" },
    { name:"นักฆ่าปีกเงา", class:"Rogue", hp:757, atk:418, def:65, skill:"Piercing Shot L2" },
    { name:"เทพธิดาน้ำตา", class:"Healer", hp:783, atk:183, def:78, skill:"AOE Heal L2" }
  ],
  253: [ // สวนสวรรค์ร้าง
    { name:"โกเลมไม้ศักดิ์สิทธิ์", class:"Tank", hp:1315, atk:145, def:131, skill:"Defense Buff L2" },
    { name:"อัศวินแสงเสื่อมทราม", class:"Warrior", hp:986, atk:263, def:99, skill:"Power Strike L2" },
    { name:"นางฟ้าสะกดวิญญาณ", class:"CC", hp:723, atk:316, def:79, skill:"Stun L2" },
    { name:"มหาปุโรหิตแห่งเอเดน", class:"Healer", hp:789, atk:184, def:79, skill:"Cleanse L2" }
  ],
  254: [ // สวนสวรรค์ร้าง
    { name:"ยูนิคอร์นดำผู้แปดเปื้อน", class:"Tank", hp:1325, atk:146, def:132, skill:"Defense Buff L2" },
    { name:"เพกาซัสเพลิงพิโรธ", class:"Berserk", hp:1060, atk:291, def:93, skill:"Berserk Mode L2" },
    { name:"นักธนูแสงจันทร์", class:"Rogue", hp:768, atk:424, def:66, skill:"Bomb L2" },
    { name:"อาร์คแองเจิลผู้เศร้าโศก", class:"Healer", hp:795, atk:185, def:79, skill:"Heal L2" }
  ],
  255: [ // สวนสวรรค์ร้าง
    { name:"เทพผู้ล่มสลายแห่งเอเดน", hp:2535, atk:454, def:200, skill:"AOE Attack L3" },
    { name:"อัศวินปีกดำไร้ศรัทธา", hp:1151, atk:307, def:115, skill:"Double Strike L3" },
    { name:"มหาปุโรหิตผู้ถูกสาป", hp:921, atk:215, def:92, skill:"Cleanse L3" }
  ],
  256: [ // หุบผาสายฟ้า
    { name:"นกอินทรีสายฟ้า", class:"Tank", hp:1344, atk:148, def:134, skill:"AOE Defense Buff L2" },
    { name:"นักรบเมฆพายุ", class:"Warrior", hp:1008, atk:269, def:101, skill:"Double Strike L2" },
    { name:"จอมเวทสายฟ้า", class:"Mage", hp:739, atk:403, def:67, skill:"Burn L2" },
    { name:"นักบวชแห่งเมฆา", class:"Healer", hp:807, atk:188, def:81, skill:"Heal L2" }
  ],
  257: [ // หุบผาสายฟ้า
    { name:"ยักษ์ฟ้าคะนอง", class:"Tank", hp:1355, atk:149, def:135, skill:"AOE Defense Buff L2" },
    { name:"ไซคลอปส์สายฟ้า", class:"Berserk", hp:1084, atk:298, def:95, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาพายุ", class:"Rogue", hp:786, atk:433, def:68, skill:"Piercing Shot L2" },
    { name:"หมอผีแห่งลมกรด", class:"Healer", hp:813, atk:190, def:81, skill:"AOE Heal L2" }
  ],
  258: [ // หุบผาสายฟ้า
    { name:"โกเลมหินสายฟ้า", class:"Tank", hp:1365, atk:150, def:136, skill:"AOE Defense Buff L2" },
    { name:"อัศวินเกราะทองแดง", class:"Warrior", hp:1024, atk:273, def:102, skill:"Power Strike L2" },
    { name:"จอมเวทสะกดฟ้าร้อง", class:"CC", hp:751, atk:328, def:82, skill:"AOE Silence L2" },
    { name:"เทพีแห่งสายลม", class:"Healer", hp:819, atk:191, def:82, skill:"Cleanse L2" }
  ],
  259: [ // หุบผาสายฟ้า
    { name:"ไทฟูนอสูรจอมพิโรธ", class:"Tank", hp:1375, atk:151, def:137, skill:"AOE Defense Buff L2" },
    { name:"การ์กอยล์สายฟ้า", class:"Berserk", hp:1100, atk:302, def:96, skill:"Berserk Mode L2" },
    { name:"นักธนูจอมพายุ", class:"Rogue", hp:797, atk:440, def:69, skill:"Bomb L2" },
    { name:"นักบวชแห่งเมฆพิโรธ", class:"Healer", hp:825, atk:192, def:82, skill:"Heal L2" }
  ],
  260: [ // หุบผาสายฟ้า
    { name:"จ้าวหุบผาสายฟ้า", hp:2632, atk:471, def:208, skill:"Berserk Mode L3" },
    { name:"ไซคลอปส์อสุนีบาต", hp:1195, atk:319, def:119, skill:"Double Strike L3" },
    { name:"นักบวชแห่งพายุนิรันดร์", hp:956, atk:223, def:96, skill:"Cleanse L3" }
  ],
  261: [ // ป่าต้องคำสาป
    { name:"หมีเงาต้องสาป", class:"Tank", hp:1396, atk:154, def:140, skill:"Defense Buff L2" },
    { name:"หมาป่าวิญญาณ", class:"Warrior", hp:1047, atk:279, def:105, skill:"Double Strike L2" },
    { name:"แม่มดป่าต้องสาป", class:"Mage", hp:768, atk:419, def:70, skill:"AOE Attack L2" },
    { name:"นักพรตต้นไม้ผุ", class:"Healer", hp:837, atk:195, def:84, skill:"Heal L2" }
  ],
  262: [ // ป่าต้องคำสาป
    { name:"เอนท์ดำผู้เสื่อมทราม", class:"Tank", hp:1406, atk:155, def:141, skill:"Defense Buff L2" },
    { name:"หมาป่าเลือดสาป", class:"Berserk", hp:1125, atk:309, def:98, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาในป่าลึก", class:"Rogue", hp:816, atk:450, def:70, skill:"Piercing Shot L2" },
    { name:"หมอผีรากไม้ดำ", class:"Healer", hp:844, atk:197, def:84, skill:"AOE Heal L2" }
  ],
  263: [ // ป่าต้องคำสาป
    { name:"โกเลมไม้ผุพัง", class:"Tank", hp:1417, atk:156, def:142, skill:"Defense Buff L2" },
    { name:"อัศวินไม้เลื้อยรัดกาย", class:"Warrior", hp:1062, atk:283, def:106, skill:"Power Strike L2" },
    { name:"แม่มดสะกดวิญญาณป่า", class:"CC", hp:779, atk:340, def:85, skill:"Silence L2" },
    { name:"นักบวชป่าศักดิ์สิทธิ์เสื่อมสลาย", class:"Healer", hp:850, atk:198, def:85, skill:"Cleanse L2" }
  ],
  264: [ // ป่าต้องคำสาป
    { name:"ทรีเอนท์เก่าแก่ผู้พิโรธ", class:"Tank", hp:1427, atk:157, def:143, skill:"Defense Buff L2" },
    { name:"หมีเงายักษ์", class:"Berserk", hp:1142, atk:314, def:100, skill:"Berserk Mode L2" },
    { name:"นักธนูใบไม้พิษ", class:"Rogue", hp:828, atk:457, def:71, skill:"Bomb L2" },
    { name:"เทพีแห่งป่าร้าง", class:"Healer", hp:856, atk:200, def:86, skill:"Heal L2" }
  ],
  265: [ // ป่าต้องคำสาป
    { name:"เจ้าป่าต้องคำสาป", hp:2732, atk:489, def:216, skill:"AOE Attack L3" },
    { name:"หมาป่าเงาจอมพิโรธ", hp:1240, atk:331, def:124, skill:"Double Strike L3" },
    { name:"แม่มดใหญ่แห่งรากดำ", hp:992, atk:232, def:99, skill:"Cleanse L3" }
  ],
  266: [ // วิหารจันทร์เสี้ยว
    { name:"องครักษ์วิหารจันทร์", class:"Tank", hp:1449, atk:159, def:145, skill:"AOE Defense Buff L2" },
    { name:"นักรบแสงจันทร์", class:"Warrior", hp:1087, atk:290, def:109, skill:"Double Strike L2" },
    { name:"จอมเวทราตรี", class:"Mage", hp:797, atk:435, def:72, skill:"Burn L2" },
    { name:"นักบวชแห่งจันทร์เสี้ยว", class:"Healer", hp:869, atk:203, def:87, skill:"Heal L2" }
  ],
  267: [ // วิหารจันทร์เสี้ยว
    { name:"รูปปั้นหินเฝ้าวิหาร", class:"Tank", hp:1460, atk:161, def:146, skill:"AOE Defense Buff L2" },
    { name:"นักฆ่าเงาจันทรา", class:"Berserk", hp:1168, atk:321, def:102, skill:"Berserk Mode L2" },
    { name:"นักธนูแสงเงิน", class:"Rogue", hp:847, atk:467, def:73, skill:"Piercing Shot L2" },
    { name:"หมอผีแห่งราตรีกาล", class:"Healer", hp:876, atk:204, def:88, skill:"AOE Heal L2" }
  ],
  268: [ // วิหารจันทร์เสี้ยว
    { name:"โกเลมหินวิหารโบราณ", class:"Tank", hp:1471, atk:162, def:147, skill:"AOE Defense Buff L2" },
    { name:"อัศวินเกราะเงิน", class:"Warrior", hp:1103, atk:294, def:110, skill:"Power Strike L2" },
    { name:"แม่มดจันทร์สะกดจิต", class:"CC", hp:809, atk:353, def:88, skill:"Charm L2" },
    { name:"มหาปุโรหิตแห่งจันทรา", class:"Healer", hp:882, atk:206, def:88, skill:"Cleanse L2" }
  ],
  269: [ // วิหารจันทร์เสี้ยว
    { name:"หมาป่าจันทร์เพ็ญ", class:"Tank", hp:1482, atk:163, def:148, skill:"AOE Defense Buff L2" },
    { name:"อัศวินดำแห่งราตรีกาล", class:"Berserk", hp:1185, atk:326, def:104, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาไร้เสียง", class:"Rogue", hp:859, atk:474, def:74, skill:"Bomb L2" },
    { name:"เทพีแห่งแสงจันทร์", class:"Healer", hp:889, atk:207, def:89, skill:"Heal L2" }
  ],
  270: [ // วิหารจันทร์เสี้ยว
    { name:"มหาปุโรหิตแห่งจันทร์เสี้ยว", hp:2836, atk:508, def:224, skill:"Berserk Mode L3" },
    { name:"องครักษ์เงาจันทรา", hp:1287, atk:343, def:129, skill:"Double Strike L3" },
    { name:"นักฆ่าเงาราชินีราตรี", hp:1030, atk:240, def:103, skill:"Cleanse L3" }
  ],
  271: [ // เกาะร้างกลางทะเลเลือด
    { name:"โจรสลัดผีดิบ", class:"Tank", hp:1504, atk:165, def:150, skill:"Defense Buff L2" },
    { name:"นักรบทะเลเลือด", class:"Warrior", hp:1128, atk:301, def:113, skill:"Double Strike L2" },
    { name:"จอมเวทคลื่นเลือด", class:"Mage", hp:827, atk:451, def:75, skill:"AOE Attack L2" },
    { name:"หมอเรือผีสิง", class:"Healer", hp:902, atk:211, def:90, skill:"Heal L2" }
  ],
  272: [ // เกาะร้างกลางทะเลเลือด
    { name:"ครีเจอร์ทะเลลึกยักษ์", class:"Tank", hp:1515, atk:167, def:151, skill:"Defense Buff L2" },
    { name:"ฉลามปีศาจ", class:"Berserk", hp:1212, atk:333, def:106, skill:"Berserk Mode L2" },
    { name:"นักฆ่าใต้คลื่นเลือด", class:"Rogue", hp:879, atk:485, def:76, skill:"Piercing Shot L2" },
    { name:"นักบวชเรืออับปาง", class:"Healer", hp:909, atk:212, def:91, skill:"AOE Heal L2" }
  ],
  273: [ // เกาะร้างกลางทะเลเลือด
    { name:"โกเลมปะการังดำ", class:"Tank", hp:1527, atk:168, def:153, skill:"Defense Buff L2" },
    { name:"อัศวินเรือผี", class:"Warrior", hp:1145, atk:305, def:114, skill:"Power Strike L2" },
    { name:"เงือกสะกดจิตมรณะ", class:"CC", hp:840, atk:366, def:92, skill:"AOE Stun L2" },
    { name:"เทพีแห่งเกาะร้าง", class:"Healer", hp:916, atk:214, def:92, skill:"Cleanse L2" }
  ],
  274: [ // เกาะร้างกลางทะเลเลือด
    { name:"คราเคนน้อยแห่งทะเลเลือด", class:"Tank", hp:1538, atk:169, def:154, skill:"Defense Buff L2" },
    { name:"กัปตันผีดิบไร้หัว", class:"Berserk", hp:1230, atk:338, def:108, skill:"Berserk Mode L2" },
    { name:"นักฆ่าใต้เงาคลื่น", class:"Rogue", hp:892, atk:492, def:77, skill:"Bomb L2" },
    { name:"นักบวชแห่งวิญญาณเรืออับปาง", class:"Healer", hp:923, atk:215, def:92, skill:"Heal L2" }
  ],
  275: [ // เกาะร้างกลางทะเลเลือด
    { name:"กัปตันผีแห่งทะเลเลือด", hp:2944, atk:527, def:232, skill:"AOE Attack L3" },
    { name:"คราเคนพิฆาต", hp:1336, atk:356, def:134, skill:"Double Strike L3" },
    { name:"เงือกราชินีมรณะ", hp:1069, atk:249, def:107, skill:"Cleanse L3" }
  ],
  276: [ // ดงเห็ดพิษ
    { name:"ก้อนเห็ดยักษ์พิษ", class:"Tank", hp:1561, atk:172, def:156, skill:"AOE Defense Buff L2" },
    { name:"สปอร์แมงป่องพิษ", class:"Warrior", hp:1171, atk:312, def:117, skill:"Double Strike L2" },
    { name:"แม่มดเชื้อรา", class:"Mage", hp:859, atk:468, def:78, skill:"Burn L2" },
    { name:"หมอยาเชื้อราศักดิ์สิทธิ์", class:"Healer", hp:937, atk:219, def:94, skill:"Heal L2" }
  ],
  277: [ // ดงเห็ดพิษ
    { name:"ยักษ์เห็ดเรืองแสง", class:"Tank", hp:1573, atk:173, def:157, skill:"AOE Defense Buff L2" },
    { name:"แมลงยักษ์พิษร้าย", class:"Berserk", hp:1258, atk:346, def:110, skill:"Berserk Mode L2" },
    { name:"นักฆ่าในหมอกสปอร์", class:"Rogue", hp:912, atk:503, def:79, skill:"Piercing Shot L2" },
    { name:"นักพรตดอกเห็ดบุญ", class:"Healer", hp:944, atk:220, def:94, skill:"AOE Heal L2" }
  ],
  278: [ // ดงเห็ดพิษ
    { name:"โกเลมเชื้อราดำ", class:"Tank", hp:1585, atk:174, def:158, skill:"AOE Defense Buff L2" },
    { name:"อัศวินเกราะเห็ดพิษ", class:"Warrior", hp:1188, atk:317, def:119, skill:"Power Strike L2" },
    { name:"แม่มดสะกดสปอร์มึนเมา", class:"CC", hp:872, atk:380, def:95, skill:"Stun L2" },
    { name:"เทพีแห่งเห็ดวิเศษ", class:"Healer", hp:951, atk:222, def:95, skill:"Cleanse L2" }
  ],
  279: [ // ดงเห็ดพิษ
    { name:"ไฮดร้าเชื้อราพิษ", class:"Tank", hp:1597, atk:176, def:160, skill:"AOE Defense Buff L2" },
    { name:"อสูรสปอร์ระเบิด", class:"Berserk", hp:1277, atk:351, def:112, skill:"Berserk Mode L2" },
    { name:"นักธนูลูกดอกพิษ", class:"Rogue", hp:926, atk:511, def:80, skill:"Bomb L2" },
    { name:"นักบวชแห่งป่าเห็ดต้องห้าม", class:"Healer", hp:958, atk:224, def:96, skill:"Heal L2" }
  ],
  280: [ // ดงเห็ดพิษ
    { name:"เจ้าป่าเห็ดพิษมรณะ", hp:3056, atk:547, def:241, skill:"Berserk Mode L3" },
    { name:"ไฮดร้าสปอร์พิฆาต", hp:1387, atk:370, def:139, skill:"Double Strike L3" },
    { name:"แม่มดใหญ่แห่งเชื้อราดำ", hp:1110, atk:259, def:111, skill:"Cleanse L3" }
  ],
  281: [ // ป้อมปราการเหล็กกล้า
    { name:"ทหารเหล็กยาม", class:"Tank", hp:1621, atk:178, def:162, skill:"Defense Buff L2" },
    { name:"นักรบเกราะเหล็ก", class:"Warrior", hp:1215, atk:324, def:122, skill:"Double Strike L2" },
    { name:"วิศวกรเวทมนตร์", class:"Mage", hp:891, atk:486, def:81, skill:"AOE Attack L2" },
    { name:"นักบวชสนามรบ", class:"Healer", hp:972, atk:227, def:97, skill:"Heal L2" }
  ],
  282: [ // ป้อมปราการเหล็กกล้า
    { name:"โกเลมเหล็กกล้า", class:"Tank", hp:1633, atk:180, def:163, skill:"Defense Buff L2" },
    { name:"อัศวินเครื่องจักรบ้าคลั่ง", class:"Berserk", hp:1306, atk:359, def:114, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาป้อมปราการ", class:"Rogue", hp:947, atk:522, def:82, skill:"Piercing Shot L2" },
    { name:"หมอสนามเหล็กกล้า", class:"Healer", hp:980, atk:229, def:98, skill:"AOE Heal L2" }
  ],
  283: [ // ป้อมปราการเหล็กกล้า
    { name:"ไททันเหล็กยักษ์", class:"Tank", hp:1645, atk:181, def:164, skill:"Defense Buff L2" },
    { name:"อัศวินเกราะเพชร", class:"Warrior", hp:1234, atk:329, def:123, skill:"Power Strike L2" },
    { name:"จอมเวทสะกดโลหะ", class:"CC", hp:905, atk:395, def:99, skill:"AOE Silence L2" },
    { name:"เทพีแห่งป้อมปราการ", class:"Healer", hp:987, atk:230, def:99, skill:"Cleanse L2" }
  ],
  284: [ // ป้อมปราการเหล็กกล้า
    { name:"เมคาดราก้อนต้นแบบ", class:"Tank", hp:1657, atk:182, def:166, skill:"Defense Buff L2" },
    { name:"นายพลเหล็กกล้าไร้ปราณี", class:"Berserk", hp:1326, atk:365, def:116, skill:"Berserk Mode L2" },
    { name:"นักธนูกระสุนเหล็ก", class:"Rogue", hp:961, atk:530, def:83, skill:"Bomb L2" },
    { name:"นักบวชผู้พิทักษ์ป้อม", class:"Healer", hp:994, atk:232, def:99, skill:"Heal L2" }
  ],
  285: [ // ป้อมปราการเหล็กกล้า
    { name:"จอมทัพเหล็กกล้าไร้ปราณี", hp:3172, atk:568, def:250, skill:"AOE Attack L3" },
    { name:"เมคาดราก้อนพิฆาต", hp:1440, atk:384, def:144, skill:"Double Strike L3" },
    { name:"นักบวชแห่งป้อมปราการนิรันดร์", hp:1152, atk:269, def:115, skill:"Cleanse L3" }
  ],
  286: [ // ทุ่งดอกไม้ผีสิง
    { name:"ต้นไม้ผีสิงพิทักษ์ทุ่ง", class:"Tank", hp:1682, atk:185, def:168, skill:"AOE Defense Buff L2" },
    { name:"วิญญาณดอกไม้พิโรธ", class:"Warrior", hp:1262, atk:336, def:126, skill:"Double Strike L2" },
    { name:"แม่มดดอกไม้ราตรี", class:"Mage", hp:925, atk:505, def:84, skill:"Burn L2" },
    { name:"นักบวชแห่งกลีบดอกโรยรา", class:"Healer", hp:1009, atk:236, def:101, skill:"Heal L2" }
  ],
  287: [ // ทุ่งดอกไม้ผีสิง
    { name:"หุ่นฟางผีสิง", class:"Tank", hp:1695, atk:186, def:169, skill:"AOE Defense Buff L2" },
    { name:"ผีเสื้อยักษ์พิษ", class:"Berserk", hp:1356, atk:373, def:119, skill:"Berserk Mode L2" },
    { name:"นักฆ่าในทุ่งหมอก", class:"Rogue", hp:983, atk:542, def:85, skill:"Piercing Shot L2" },
    { name:"นางไม้แห่งดอกไม้ร่วง", class:"Healer", hp:1017, atk:237, def:102, skill:"AOE Heal L2" }
  ],
  288: [ // ทุ่งดอกไม้ผีสิง
    { name:"โกเลมดอกไม้ต้องสาป", class:"Tank", hp:1708, atk:188, def:171, skill:"AOE Defense Buff L2" },
    { name:"อัศวินเกราะกลีบกุหลาบดำ", class:"Warrior", hp:1281, atk:342, def:128, skill:"Power Strike L2" },
    { name:"แม่มดสะกดกลิ่นหอมมรณะ", class:"CC", hp:939, atk:410, def:102, skill:"Silence L2" },
    { name:"เทพีแห่งทุ่งดอกไม้ร้าง", class:"Healer", hp:1025, atk:239, def:102, skill:"Cleanse L2" }
  ],
  289: [ // ทุ่งดอกไม้ผีสิง
    { name:"ไฮดร้าเถาวัลย์ผีสิง", class:"Tank", hp:1720, atk:189, def:172, skill:"AOE Defense Buff L2" },
    { name:"อสูรดอกไม้เลือด", class:"Berserk", hp:1376, atk:378, def:120, skill:"Berserk Mode L2" },
    { name:"นักธนูหนามพิษ", class:"Rogue", hp:998, atk:551, def:86, skill:"Bomb L2" },
    { name:"นักบวชแห่งฤดูใบไม้ร่วง", class:"Healer", hp:1032, atk:241, def:103, skill:"Heal L2" }
  ],
  290: [ // ทุ่งดอกไม้ผีสิง
    { name:"เจ้าแห่งทุ่งดอกไม้ผีสิง", hp:3293, atk:589, def:260, skill:"Berserk Mode L3" },
    { name:"วิญญาณกุหลาบดำมรณะ", hp:1495, atk:399, def:149, skill:"Double Strike L3" },
    { name:"แม่มดใหญ่แห่งกลิ่นหอมมรณะ", hp:1196, atk:279, def:120, skill:"Cleanse L3" }
  ],
  291: [ // หุบเขาสุริยะ
    { name:"องครักษ์สุริยะ", class:"Tank", hp:1746, atk:192, def:175, skill:"Defense Buff L2" },
    { name:"นักรบเปลวสุริยัน", class:"Warrior", hp:1310, atk:349, def:131, skill:"Double Strike L2" },
    { name:"จอมเวทแสงอาทิตย์", class:"Mage", hp:960, atk:524, def:87, skill:"AOE Attack L2" },
    { name:"นักบวชแห่งรุ่งอรุณ", class:"Healer", hp:1048, atk:244, def:105, skill:"Heal L2" }
  ],
  292: [ // หุบเขาสุริยะ
    { name:"ฟีนิกซ์ทองคำน้อย", class:"Tank", hp:1759, atk:194, def:176, skill:"Defense Buff L2" },
    { name:"สิงโตเพลิงสุริยะ", class:"Berserk", hp:1407, atk:387, def:123, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาแดด", class:"Rogue", hp:1020, atk:563, def:88, skill:"Piercing Shot L2" },
    { name:"มหาปุโรหิตแห่งสุริยะ", class:"Healer", hp:1056, atk:246, def:106, skill:"AOE Heal L2" }
  ],
  293: [ // หุบเขาสุริยะ
    { name:"โกเลมทองคำศักดิ์สิทธิ์", class:"Tank", hp:1773, atk:195, def:177, skill:"Defense Buff L2" },
    { name:"อัศวินเกราะสุริยะ", class:"Warrior", hp:1329, atk:354, def:133, skill:"Power Strike L2" },
    { name:"จอมเวทสะกดแสงจ้า", class:"CC", hp:975, atk:425, def:106, skill:"Charm L2" },
    { name:"เทพีแห่งอรุณรุ่ง", class:"Healer", hp:1064, atk:248, def:106, skill:"Cleanse L2" }
  ],
  294: [ // หุบเขาสุริยะ
    { name:"ไทแทนสุริยะยักษ์", class:"Tank", hp:1786, atk:196, def:179, skill:"Defense Buff L2" },
    { name:"ดราก้อนทองคำผู้พิทักษ์", class:"Berserk", hp:1429, atk:393, def:125, skill:"Berserk Mode L2" },
    { name:"นักธนูแสงทอง", class:"Rogue", hp:1036, atk:571, def:89, skill:"Bomb L2" },
    { name:"นักบวชสูงสุดแห่งสุริยัน", class:"Healer", hp:1071, atk:250, def:107, skill:"Heal L2" }
  ],
  295: [ // หุบเขาสุริยะ
    { name:"ราชันสุริยะทองคำ", hp:3419, atk:612, def:270, skill:"AOE Attack L3" },
    { name:"ฟีนิกซ์เพลิงสุริยัน", hp:1552, atk:414, def:155, skill:"Double Strike L3" },
    { name:"มหาปุโรหิตแห่งดวงอาทิตย์", hp:1241, atk:290, def:124, skill:"Cleanse L3" }
  ],
  296: [ // บัลลังก์เทพจุติ
    { name:"องครักษ์เทพจุติ", class:"Tank", hp:1813, atk:199, def:181, skill:"AOE Defense Buff L2" },
    { name:"นักรบเทพผู้ล่มสลาย", class:"Warrior", hp:1360, atk:363, def:136, skill:"Double Strike L2" },
    { name:"จอมเวทแห่งบัลลังก์", class:"Mage", hp:997, atk:544, def:91, skill:"Burn L2" },
    { name:"นักบวชสูงสุดแห่งเทวสถาน", class:"Healer", hp:1088, atk:254, def:109, skill:"Heal L2" }
  ],
  297: [ // บัลลังก์เทพจุติ
    { name:"ไททันจุติพิทักษ์บัลลังก์", class:"Tank", hp:1826, atk:201, def:183, skill:"AOE Defense Buff L2" },
    { name:"อัศวินเทพผู้พิโรธ", class:"Berserk", hp:1461, atk:402, def:128, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาแห่งเทวสถาน", class:"Rogue", hp:1059, atk:584, def:91, skill:"Piercing Shot L2" },
    { name:"เทพีผู้เฝ้าบัลลังก์", class:"Healer", hp:1096, atk:256, def:110, skill:"AOE Heal L2" }
  ],
  298: [ // บัลลังก์เทพจุติ
    { name:"โกเลมเทพศักดิ์สิทธิ์", class:"Tank", hp:1840, atk:202, def:184, skill:"AOE Defense Buff L2" },
    { name:"อาร์คแองเจิลผู้ตกสวรรค์", class:"Warrior", hp:1380, atk:368, def:138, skill:"Power Strike L2" },
    { name:"จอมเวทสะกดมิติ", class:"CC", hp:1012, atk:442, def:110, skill:"AOE Stun L2" },
    { name:"มหาปุโรหิตสูงสุดแห่งจุติ", class:"Healer", hp:1104, atk:258, def:110, skill:"Cleanse L2" }
  ],
  299: [ // บัลลังก์เทพจุติ
    { name:"ไทแทนจุติจอมพลัง", class:"Tank", hp:1854, atk:204, def:185, skill:"AOE Defense Buff L2" },
    { name:"ดราก้อนเทพเจ้าจอมพิโรธ", class:"Berserk", hp:1483, atk:408, def:130, skill:"Berserk Mode L2" },
    { name:"นักธนูแห่งวันสิ้นโลก", class:"Rogue", hp:1075, atk:593, def:93, skill:"Bomb L2" },
    { name:"เทพธิดาผู้เฝ้าประตูมิติ", class:"Healer", hp:1112, atk:260, def:111, skill:"Heal L2" }
  ],
  300: [ // บัลลังก์เทพจุติ
    { name:"เทพจุติผู้ล่มสลาย", hp:3549, atk:635, def:280, skill:"Berserk Mode L3" },
    { name:"อัครเทวดาผู้ทรยศ", hp:1611, atk:430, def:161, skill:"Double Strike L3" },
    { name:"มหาปุโรหิตแห่งวาระสุดท้าย", hp:1289, atk:301, def:129, skill:"Cleanse L3" }
  ],
  // ============ บิ๊กสเตจ 4 — นรก (ด่าน 301-400) ============
  301: [ // ทุ่งสไลม์นิรันดร์
    { name:"สไลม์หินยักษ์", class:"Tank", hp:1882, atk:207, def:188, skill:"Defense Buff L2" },
    { name:"สไลม์เพลิงกริช", class:"Warrior", hp:1411, atk:376, def:141, skill:"Double Strike L2" },
    { name:"สไลม์พิษเขี้ยว", class:"Mage", hp:1035, atk:565, def:94, skill:"AOE Attack L2" },
    { name:"สไลม์น้ำอมฤต", class:"Healer", hp:1129, atk:263, def:113, skill:"Heal L2" }
  ],
  302: [ // ทุ่งสไลม์นิรันดร์
    { name:"อสูรเมือกดำ", class:"Tank", hp:1896, atk:209, def:190, skill:"Defense Buff L2" },
    { name:"อสูรเมือกกรด", class:"Berserk", hp:1517, atk:417, def:133, skill:"Berserk Mode L2" },
    { name:"อสูรเมือกพิษร้าย", class:"Rogue", hp:1100, atk:607, def:95, skill:"Piercing Shot L2" },
    { name:"อสูรเมือกชโลมยา", class:"Healer", hp:1138, atk:265, def:114, skill:"AOE Heal L2" }
  ],
  303: [ // ทุ่งสไลม์นิรันดร์
    { name:"วุ้นราชายักษ์", class:"Tank", hp:1910, atk:210, def:191, skill:"Defense Buff L2" },
    { name:"วุ้นเดือดพลุ่ง", class:"Warrior", hp:1433, atk:382, def:143, skill:"Power Strike L2" },
    { name:"วุ้นจอมพิษ", class:"CC", hp:1051, atk:458, def:115, skill:"Stun L2" },
    { name:"วุ้นชโลมบุญ", class:"Healer", hp:1146, atk:267, def:115, skill:"Cleanse L2" }
  ],
  304: [ // ทุ่งสไลม์นิรันดร์
    { name:"ปีศาจเมือกอสูร", class:"Tank", hp:1924, atk:212, def:192, skill:"Defense Buff L2" },
    { name:"ปีศาจเมือกเหล็ก", class:"Berserk", hp:1539, atk:423, def:135, skill:"Berserk Mode L2" },
    { name:"ปีศาจเมือกสะกด", class:"Rogue", hp:1116, atk:616, def:96, skill:"Bomb L2" },
    { name:"ปีศาจเมือกฟื้นคืน", class:"Healer", hp:1155, atk:269, def:115, skill:"Heal L2" }
  ],
  305: [ // ทุ่งสไลม์นิรันดร์
    { name:"ราชันสไลม์มหึมา", hp:3684, atk:659, def:291, skill:"AOE Attack L3" },
    { name:"อัศวินสไลม์ผลึก", hp:1672, atk:446, def:167, skill:"Double Strike L3" },
    { name:"นักบวชสไลม์เมือก", hp:1338, atk:312, def:134, skill:"Cleanse L3" }
  ],
  306: [ // ป่าก็อบลิน
    { name:"ก็อบลินโล่หนาม", class:"Tank", hp:1953, atk:215, def:195, skill:"AOE Defense Buff L2" },
    { name:"ก็อบลินคลั่งเลือด", class:"Warrior", hp:1465, atk:391, def:146, skill:"Double Strike L2" },
    { name:"ก็อบลินธนูพิษ", class:"Mage", hp:1074, atk:586, def:98, skill:"Burn L2" },
    { name:"หมอผีก็อบลิน", class:"Healer", hp:1172, atk:273, def:117, skill:"Heal L2" }
  ],
  307: [ // ป่าก็อบลิน
    { name:"ก็อบลินขี่หมาป่า", class:"Tank", hp:1968, atk:216, def:197, skill:"AOE Defense Buff L2" },
    { name:"ก็อบลินขวานคู่", class:"Berserk", hp:1574, atk:433, def:138, skill:"Berserk Mode L2" },
    { name:"ก็อบลินจอมเวทดำ", class:"Rogue", hp:1141, atk:630, def:98, skill:"Piercing Shot L2" },
    { name:"ก็อบลินหมองู", class:"Healer", hp:1181, atk:276, def:118, skill:"AOE Heal L2" }
  ],
  308: [ // ป่าก็อบลิน
    { name:"โทรลป่าพิทักษ์", class:"Tank", hp:1983, atk:218, def:198, skill:"AOE Defense Buff L2" },
    { name:"โทรลป่าคลั่ง", class:"Warrior", hp:1487, atk:397, def:149, skill:"Power Strike L2" },
    { name:"โทรลนักล่าเงา", class:"CC", hp:1091, atk:476, def:119, skill:"AOE Silence L2" },
    { name:"โทรลหมอผีราก", class:"Healer", hp:1190, atk:278, def:119, skill:"Cleanse L2" }
  ],
  309: [ // ป่าก็อบลิน
    { name:"ยักษ์ป่าพิทักษ์", class:"Tank", hp:1998, atk:220, def:200, skill:"AOE Defense Buff L2" },
    { name:"ยักษ์ป่ากระบองเหล็ก", class:"Berserk", hp:1598, atk:439, def:140, skill:"Berserk Mode L2" },
    { name:"ยักษ์ป่าจอมมนตร์", class:"Rogue", hp:1159, atk:639, def:100, skill:"Bomb L2" },
    { name:"ยักษ์ป่านักบวชไม้", class:"Healer", hp:1199, atk:280, def:120, skill:"Heal L2" }
  ],
  310: [ // ป่าก็อบลิน
    { name:"จอมทัพก็อบลินเขี้ยวเหล็ก", hp:3824, atk:684, def:302, skill:"Berserk Mode L3" },
    { name:"แม่ทัพก็อบลินขวานคู่", hp:1736, atk:463, def:174, skill:"Double Strike L3" },
    { name:"หมองูก็อบลินมนตร์ดำ", hp:1389, atk:324, def:139, skill:"Cleanse L3" }
  ],
  311: [ // ที่ราบออร์ค
    { name:"ออร์คผู้พิทักษ์", class:"Tank", hp:2028, atk:223, def:203, skill:"Defense Buff L2" },
    { name:"ออร์คนักรบเถื่อน", class:"Warrior", hp:1521, atk:406, def:152, skill:"Double Strike L2" },
    { name:"ออร์คนักธนูเขี้ยวแหลม", class:"Mage", hp:1115, atk:608, def:101, skill:"AOE Attack L2" },
    { name:"หมอผีออร์คกระดูก", class:"Healer", hp:1217, atk:284, def:122, skill:"Heal L2" }
  ],
  312: [ // ที่ราบออร์ค
    { name:"ออร์คขี่หมูป่า", class:"Tank", hp:2043, atk:225, def:204, skill:"Defense Buff L2" },
    { name:"ออร์คเพชฌฆาต", class:"Berserk", hp:1634, atk:449, def:143, skill:"Berserk Mode L2" },
    { name:"ออร์คจอมเวทเลือด", class:"Rogue", hp:1185, atk:654, def:102, skill:"Piercing Shot L2" },
    { name:"ออร์คนักบวชกระดูก", class:"Healer", hp:1226, atk:286, def:123, skill:"AOE Heal L2" }
  ],
  313: [ // ที่ราบออร์ค
    { name:"ยักษ์ใหญ่หัวหน้าเผ่า", class:"Tank", hp:2058, atk:226, def:206, skill:"Defense Buff L2" },
    { name:"ยักษ์ใหญ่ขวานคู่", class:"Warrior", hp:1544, atk:412, def:154, skill:"Power Strike L2" },
    { name:"ยักษ์ใหญ่นักซุ่ม", class:"CC", hp:1132, atk:494, def:123, skill:"Silence L2" },
    { name:"ยักษ์ใหญ่หมอผี", class:"Healer", hp:1235, atk:288, def:123, skill:"Cleanse L2" }
  ],
  314: [ // ที่ราบออร์ค
    { name:"ไซคลอปส์พิทักษ์ทุ่ง", class:"Tank", hp:2074, atk:228, def:207, skill:"Defense Buff L2" },
    { name:"ไซคลอปส์กระทืบดิน", class:"Berserk", hp:1659, atk:456, def:145, skill:"Berserk Mode L2" },
    { name:"ไซคลอปส์สะกดจิต", class:"Rogue", hp:1203, atk:664, def:104, skill:"Bomb L2" },
    { name:"ไซคลอปส์นักบวชหิน", class:"Healer", hp:1244, atk:290, def:124, skill:"Heal L2" }
  ],
  315: [ // ที่ราบออร์ค
    { name:"หัวหน้าเผ่าออร์คทมิฬ", hp:3970, atk:710, def:313, skill:"AOE Attack L3" },
    { name:"ยอดนักรบออร์คสายเลือด", hp:1802, atk:481, def:180, skill:"Double Strike L3" },
    { name:"จอมเวทออร์คหินภูเขาไฟ", hp:1442, atk:336, def:144, skill:"Cleanse L3" }
  ],
  316: [ // ปราสาทเงามืด
    { name:"อัศวินเงามืด", class:"Tank", hp:2105, atk:232, def:210, skill:"AOE Defense Buff L2" },
    { name:"ไวเวิร์นทมิฬ", class:"Warrior", hp:1579, atk:421, def:158, skill:"Double Strike L2" },
    { name:"เนโครแมนเซอร์วิญญาณเก่า", class:"Mage", hp:1158, atk:631, def:105, skill:"Burn L2" },
    { name:"นักธนูรัตติกาล", class:"Healer", hp:1263, atk:295, def:126, skill:"Heal L2" }
  ],
  317: [ // ปราสาทเงามืด
    { name:"อัศวินกระดูกผุ", class:"Tank", hp:2121, atk:233, def:212, skill:"AOE Defense Buff L2" },
    { name:"การ์กอยล์หินดำ", class:"Berserk", hp:1697, atk:467, def:148, skill:"Berserk Mode L2" },
    { name:"จอมเวทเงามืด", class:"Rogue", hp:1230, atk:679, def:106, skill:"Piercing Shot L2" },
    { name:"นักบวชเงามืด", class:"Healer", hp:1272, atk:297, def:127, skill:"AOE Heal L2" }
  ],
  318: [ // ปราสาทเงามืด
    { name:"อัศวินวิญญาณพิทักษ์", class:"Tank", hp:2137, atk:235, def:214, skill:"AOE Defense Buff L2" },
    { name:"อัศวินเลือดสาป", class:"Warrior", hp:1602, atk:427, def:160, skill:"Power Strike L2" },
    { name:"นักฆ่าเงาราตรี", class:"CC", hp:1175, atk:513, def:128, skill:"Charm L2" },
    { name:"นักบวชคำสาป", class:"Healer", hp:1282, atk:299, def:128, skill:"Cleanse L2" }
  ],
  319: [ // ปราสาทเงามืด
    { name:"โกเลมกระดูกยักษ์", class:"Tank", hp:2153, atk:237, def:215, skill:"AOE Defense Buff L2" },
    { name:"อัศวินดำผู้ทรยศ", class:"Berserk", hp:1722, atk:474, def:151, skill:"Berserk Mode L2" },
    { name:"จอมเวทมนตร์มืด", class:"Rogue", hp:1249, atk:689, def:108, skill:"Bomb L2" },
    { name:"ปีศาจนักบวชดำ", class:"Healer", hp:1292, atk:301, def:129, skill:"Heal L2" }
  ],
  320: [ // ปราสาทเงามืด
    { name:"ราชันมังกรแดง", hp:4121, atk:737, def:325, skill:"Berserk Mode L3" },
    { name:"อัศวินหวาดผวา", hp:1871, atk:499, def:187, skill:"Double Strike L3" },
    { name:"ศาสดาแห่งรัตติกาล", hp:1496, atk:349, def:150, skill:"Cleanse L3" }
  ],
  321: [ // เขาวงกตคริสตัล
    { name:"โกเลมคริสตัล", class:"Tank", hp:2185, atk:240, def:218, skill:"Defense Buff L2" },
    { name:"อัศวินแก้วเจียระไน", class:"Warrior", hp:1639, atk:437, def:164, skill:"Double Strike L2" },
    { name:"นักเวทคริสตัลเรืองแสง", class:"Mage", hp:1202, atk:656, def:109, skill:"AOE Attack L2" },
    { name:"นักบวชแห่งแสง", class:"Healer", hp:1311, atk:306, def:131, skill:"Heal L2" }
  ],
  322: [ // เขาวงกตคริสตัล
    { name:"ยักษ์หินอัญมณี", class:"Tank", hp:2201, atk:242, def:220, skill:"Defense Buff L2" },
    { name:"อัศวินปริซึม", class:"Berserk", hp:1761, atk:484, def:154, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาคริสตัล", class:"Rogue", hp:1277, atk:704, def:110, skill:"Piercing Shot L2" },
    { name:"นักพรตอัญมณี", class:"Healer", hp:1321, atk:308, def:132, skill:"AOE Heal L2" }
  ],
  323: [ // เขาวงกตคริสตัล
    { name:"การ์เดี้ยนคริสตัลยักษ์", class:"Tank", hp:2218, atk:244, def:222, skill:"Defense Buff L2" },
    { name:"อัศวินสายฟ้าคริสตัล", class:"Warrior", hp:1663, atk:444, def:166, skill:"Power Strike L2" },
    { name:"จอมเวทมนตร์สะกดแสง", class:"CC", hp:1220, atk:532, def:133, skill:"AOE Stun L2" },
    { name:"นักบวชแสงบริสุทธิ์", class:"Healer", hp:1331, atk:310, def:133, skill:"Cleanse L2" }
  ],
  324: [ // เขาวงกตคริสตัล
    { name:"ไททันคริสตัลศักดิ์สิทธิ์", class:"Tank", hp:2235, atk:246, def:223, skill:"Defense Buff L2" },
    { name:"ดราก้อนคริสตัลจิ๋ว", class:"Berserk", hp:1788, atk:492, def:156, skill:"Berserk Mode L2" },
    { name:"นักธนูแสงตัดเพชร", class:"Rogue", hp:1296, atk:715, def:112, skill:"Bomb L2" },
    { name:"เทพธิดาคริสตัล", class:"Healer", hp:1341, atk:313, def:134, skill:"Heal L2" }
  ],
  325: [ // เขาวงกตคริสตัล
    { name:"จ้าวเขาวงกตคริสตัล", hp:4277, atk:765, def:338, skill:"AOE Attack L3" },
    { name:"อัศวินปริซึมมรณะ", hp:1942, atk:518, def:194, skill:"Double Strike L3" },
    { name:"นักบวชแสงนิรันดร์", hp:1553, atk:362, def:155, skill:"Cleanse L3" }
  ],
  326: [ // ทะเลทรายวิญญาณ
    { name:"มัมมี่พิทักษ์สุสาน", class:"Tank", hp:2268, atk:249, def:227, skill:"AOE Defense Buff L2" },
    { name:"นักรบทรายศักดิ์สิทธิ์", class:"Warrior", hp:1701, atk:454, def:170, skill:"Double Strike L2" },
    { name:"จอมเวทวิญญาณทราย", class:"Mage", hp:1247, atk:680, def:113, skill:"Burn L2" },
    { name:"นักบวชแห่งซากศพ", class:"Healer", hp:1361, atk:318, def:136, skill:"Heal L2" }
  ],
  327: [ // ทะเลทรายวิญญาณ
    { name:"สฟิงซ์พิทักษ์", class:"Tank", hp:2285, atk:251, def:229, skill:"AOE Defense Buff L2" },
    { name:"แมงป่องยักษ์เพลิง", class:"Berserk", hp:1828, atk:503, def:160, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาทะเลทราย", class:"Rogue", hp:1325, atk:731, def:114, skill:"Piercing Shot L2" },
    { name:"หมอผีทรายศักดิ์สิทธิ์", class:"Healer", hp:1371, atk:320, def:137, skill:"AOE Heal L2" }
  ],
  328: [ // ทะเลทรายวิญญาณ
    { name:"อสูรทรายกลืนกิน", class:"Tank", hp:2302, atk:253, def:230, skill:"AOE Defense Buff L2" },
    { name:"นักรบผีดิบทะเลทราย", class:"Warrior", hp:1727, atk:460, def:173, skill:"Power Strike L2" },
    { name:"จอมเวทมนตร์สะกดทราย", class:"CC", hp:1266, atk:553, def:138, skill:"Stun L2" },
    { name:"นักบวชโอเอซิส", class:"Healer", hp:1381, atk:322, def:138, skill:"Cleanse L2" }
  ],
  329: [ // ทะเลทรายวิญญาณ
    { name:"โกเลมทรายเพลิง", class:"Tank", hp:2320, atk:255, def:232, skill:"AOE Defense Buff L2" },
    { name:"อัศวินหุ่นทรายศักดิ์สิทธิ์", class:"Berserk", hp:1856, atk:510, def:162, skill:"Berserk Mode L2" },
    { name:"นักธนูพายุทราย", class:"Rogue", hp:1345, atk:742, def:116, skill:"Bomb L2" },
    { name:"เทพีแห่งโอเอซิส", class:"Healer", hp:1392, atk:325, def:139, skill:"Heal L2" }
  ],
  330: [ // ทะเลทรายวิญญาณ
    { name:"ฟาโรห์ผู้คืนชีพ", hp:4440, atk:795, def:351, skill:"Berserk Mode L3" },
    { name:"องครักษ์มัมมี่นิรันดร์", hp:2016, atk:538, def:202, skill:"Double Strike L3" },
    { name:"นักบวชแห่งสุสานทอง", hp:1613, atk:376, def:161, skill:"Cleanse L3" }
  ],
  331: [ // หนองบึงพิษ
    { name:"ยักษ์หนองบึง", class:"Tank", hp:2355, atk:259, def:235, skill:"Defense Buff L2" },
    { name:"กบยักษ์พิษ", class:"Warrior", hp:1766, atk:471, def:177, skill:"Double Strike L2" },
    { name:"แม่มดหนองน้ำ", class:"Mage", hp:1295, atk:706, def:118, skill:"AOE Attack L2" },
    { name:"หมอยาสมุนไพรพิษ", class:"Healer", hp:1413, atk:330, def:141, skill:"Heal L2" }
  ],
  332: [ // หนองบึงพิษ
    { name:"เต่ายักษ์เกราะพิษ", class:"Tank", hp:2372, atk:261, def:237, skill:"Defense Buff L2" },
    { name:"จระเข้เพชฌฆาต", class:"Berserk", hp:1898, atk:522, def:166, skill:"Berserk Mode L2" },
    { name:"งูเห่ายักษ์แว่นทอง", class:"Rogue", hp:1376, atk:759, def:119, skill:"Piercing Shot L2" },
    { name:"นักบวชบึงมืด", class:"Healer", hp:1423, atk:332, def:142, skill:"AOE Heal L2" }
  ],
  333: [ // หนองบึงพิษ
    { name:"ฮิปโปยักษ์พิษบึง", class:"Tank", hp:2390, atk:263, def:239, skill:"Defense Buff L2" },
    { name:"นาคาพิษหนองน้ำ", class:"Warrior", hp:1792, atk:478, def:179, skill:"Power Strike L2" },
    { name:"แม่มดสะกดวิญญาณ", class:"CC", hp:1314, atk:574, def:143, skill:"AOE Silence L2" },
    { name:"นักพรตดอกบัวพิษ", class:"Healer", hp:1434, atk:335, def:143, skill:"Cleanse L2" }
  ],
  334: [ // หนองบึงพิษ
    { name:"ไฮดร้าพิษน้อย", class:"Tank", hp:2408, atk:265, def:241, skill:"Defense Buff L2" },
    { name:"อสูรบึงเน่าเปื่อย", class:"Berserk", hp:1926, atk:530, def:169, skill:"Berserk Mode L2" },
    { name:"นักฆ่าพรางตัวในหมอกพิษ", class:"Rogue", hp:1397, atk:771, def:120, skill:"Bomb L2" },
    { name:"เทพีแห่งหนองน้ำ", class:"Healer", hp:1445, atk:337, def:144, skill:"Heal L2" }
  ],
  335: [ // หนองบึงพิษ
    { name:"เจ้าแห่งหนองบึงมรณะ", hp:4609, atk:825, def:364, skill:"AOE Attack L3" },
    { name:"ไฮดร้าพิษสามหัว", hp:2092, atk:558, def:209, skill:"Double Strike L3" },
    { name:"แม่มดใหญ่แห่งบึงดำ", hp:1674, atk:391, def:167, skill:"Cleanse L3" }
  ],
  336: [ // ภูเขาไฟอสูร
    { name:"ยักษ์หินลาวา", class:"Tank", hp:2444, atk:269, def:244, skill:"AOE Defense Buff L2" },
    { name:"อสูรเพลิงกรงเล็บ", class:"Warrior", hp:1833, atk:489, def:183, skill:"Double Strike L2" },
    { name:"จอมเวทเปลวไฟ", class:"Mage", hp:1344, atk:733, def:122, skill:"Burn L2" },
    { name:"นักบวชแห่งเถ้าถ่าน", class:"Healer", hp:1466, atk:342, def:147, skill:"Heal L2" }
  ],
  337: [ // ภูเขาไฟอสูร
    { name:"ซาลาแมนเดอร์ยักษ์", class:"Tank", hp:2462, atk:271, def:246, skill:"AOE Defense Buff L2" },
    { name:"มารเพลิงบ้าคลั่ง", class:"Berserk", hp:1970, atk:542, def:172, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาลาวา", class:"Rogue", hp:1428, atk:788, def:123, skill:"Piercing Shot L2" },
    { name:"หมอผีแห่งภูเขาไฟ", class:"Healer", hp:1477, atk:345, def:148, skill:"AOE Heal L2" }
  ],
  338: [ // ภูเขาไฟอสูร
    { name:"โกเลมลาวาไหลนอง", class:"Tank", hp:2481, atk:273, def:248, skill:"AOE Defense Buff L2" },
    { name:"อัศวินเกราะเพลิง", class:"Warrior", hp:1861, atk:496, def:186, skill:"Power Strike L2" },
    { name:"จอมเวทสะกดไฟ", class:"CC", hp:1365, atk:595, def:149, skill:"Silence L2" },
    { name:"เทพีแห่งเถ้าธุลี", class:"Healer", hp:1489, atk:347, def:149, skill:"Cleanse L2" }
  ],
  339: [ // ภูเขาไฟอสูร
    { name:"ฟีนิกซ์ดำผู้ล่มสลาย", class:"Tank", hp:2500, atk:275, def:250, skill:"AOE Defense Buff L2" },
    { name:"ดราก้อนเพลิงน้อย", class:"Berserk", hp:2000, atk:550, def:175, skill:"Berserk Mode L2" },
    { name:"นักธนูอัคคี", class:"Rogue", hp:1450, atk:800, def:125, skill:"Bomb L2" },
    { name:"นักบวชศักดิ์สิทธิ์แห่งไฟ", class:"Healer", hp:1500, atk:350, def:150, skill:"Heal L2" }
  ],
  340: [ // ภูเขาไฟอสูร
    { name:"เจ้าภูเขาไฟปีศาจ", hp:4785, atk:856, def:378, skill:"Berserk Mode L3" },
    { name:"ซาลาแมนเดอร์ราชันเพลิง", hp:2172, atk:579, def:217, skill:"Double Strike L3" },
    { name:"นักบวชแห่งลาวาศักดิ์สิทธิ์", hp:1738, atk:405, def:174, skill:"Cleanse L3" }
  ],
  341: [ // ธารน้ำแข็งนิรันดร์
    { name:"โยติสหิมะ", class:"Tank", hp:2537, atk:279, def:254, skill:"Defense Buff L2" },
    { name:"หมาป่าน้ำแข็ง", class:"Warrior", hp:1903, atk:507, def:190, skill:"Double Strike L2" },
    { name:"แม่มดน้ำแข็ง", class:"Mage", hp:1395, atk:761, def:127, skill:"AOE Attack L2" },
    { name:"นักบวชแห่งหิมะ", class:"Healer", hp:1522, atk:355, def:152, skill:"Heal L2" }
  ],
  342: [ // ธารน้ำแข็งนิรันดร์
    { name:"ยักษ์น้ำแข็งพิทักษ์", class:"Tank", hp:2556, atk:281, def:256, skill:"Defense Buff L2" },
    { name:"หมีขาวเพชฌฆาต", class:"Berserk", hp:2045, atk:562, def:179, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาหิมะ", class:"Rogue", hp:1483, atk:818, def:128, skill:"Piercing Shot L2" },
    { name:"หมอผีธารน้ำแข็ง", class:"Healer", hp:1534, atk:358, def:153, skill:"AOE Heal L2" }
  ],
  343: [ // ธารน้ำแข็งนิรันดร์
    { name:"โกเลมน้ำแข็งยักษ์", class:"Tank", hp:2575, atk:283, def:258, skill:"Defense Buff L2" },
    { name:"อัศวินเกราะน้ำแข็ง", class:"Warrior", hp:1932, atk:515, def:193, skill:"Power Strike L2" },
    { name:"จอมเวทสะกดหนาว", class:"CC", hp:1416, atk:618, def:155, skill:"Charm L2" },
    { name:"เทพีแห่งลมหนาว", class:"Healer", hp:1545, atk:361, def:155, skill:"Cleanse L2" }
  ],
  344: [ // ธารน้ำแข็งนิรันดร์
    { name:"มังกรน้ำแข็งน้อย", class:"Tank", hp:2595, atk:285, def:259, skill:"Defense Buff L2" },
    { name:"ยักษ์หิมะจอมพลัง", class:"Berserk", hp:2076, atk:571, def:182, skill:"Berserk Mode L2" },
    { name:"นักธนูพายุหิมะ", class:"Rogue", hp:1505, atk:830, def:130, skill:"Bomb L2" },
    { name:"นักบวชแห่งขั้วโลก", class:"Healer", hp:1557, atk:363, def:156, skill:"Heal L2" }
  ],
  345: [ // ธารน้ำแข็งนิรันดร์
    { name:"ราชินีน้ำแข็งนิรันดร์", hp:4967, atk:889, def:392, skill:"AOE Attack L3" },
    { name:"โยติสหิมะจอมพิโรธ", hp:2255, atk:601, def:225, skill:"Double Strike L3" },
    { name:"นักบวชแห่งความหนาวเหน็บ", hp:1804, atk:421, def:180, skill:"Cleanse L3" }
  ],
  346: [ // นครใต้พิภพ
    { name:"อสูรถ้ำลึก", class:"Tank", hp:2634, atk:290, def:263, skill:"AOE Defense Buff L2" },
    { name:"นักรบเงาใต้ดิน", class:"Warrior", hp:1975, atk:527, def:198, skill:"Double Strike L2" },
    { name:"จอมเวทมืดใต้พิภพ", class:"Mage", hp:1449, atk:790, def:132, skill:"Burn L2" },
    { name:"นักบวชแห่งความมืด", class:"Healer", hp:1580, atk:369, def:158, skill:"Heal L2" }
  ],
  347: [ // นครใต้พิภพ
    { name:"ดาร์กเอลฟ์พิทักษ์", class:"Tank", hp:2653, atk:292, def:265, skill:"AOE Defense Buff L2" },
    { name:"ดาร์กเอลฟ์นักฆ่า", class:"Berserk", hp:2123, atk:584, def:186, skill:"Berserk Mode L2" },
    { name:"ดาร์กเอลฟ์นักธนู", class:"Rogue", hp:1539, atk:849, def:133, skill:"Piercing Shot L2" },
    { name:"ดาร์กเอลฟ์นักบวช", class:"Healer", hp:1592, atk:371, def:159, skill:"AOE Heal L2" }
  ],
  348: [ // นครใต้พิภพ
    { name:"แมงมุมยักษ์ราชินี", class:"Tank", hp:2673, atk:294, def:267, skill:"AOE Defense Buff L2" },
    { name:"อัศวินใยดำ", class:"Warrior", hp:2005, atk:535, def:201, skill:"Power Strike L2" },
    { name:"แม่มดใยพิษสะกด", class:"CC", hp:1470, atk:642, def:160, skill:"AOE Stun L2" },
    { name:"นักพรตใต้พิภพ", class:"Healer", hp:1604, atk:374, def:160, skill:"Cleanse L2" }
  ],
  349: [ // นครใต้พิภพ
    { name:"บีฮีมอธถ้ำลึก", class:"Tank", hp:2693, atk:296, def:269, skill:"AOE Defense Buff L2" },
    { name:"โกเลมหินใต้พิภพ", class:"Berserk", hp:2155, atk:593, def:189, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาไร้แสง", class:"Rogue", hp:1562, atk:862, def:135, skill:"Bomb L2" },
    { name:"เทพีแห่งนครมืด", class:"Healer", hp:1616, atk:377, def:162, skill:"Heal L2" }
  ],
  350: [ // นครใต้พิภพ
    { name:"จักรพรรดินครใต้พิภพ", hp:5156, atk:923, def:407, skill:"Berserk Mode L3" },
    { name:"แมงมุมราชินีมฤตยู", hp:2341, atk:624, def:234, skill:"Double Strike L3" },
    { name:"นักบวชแห่งรัตติกาลนิรันดร์", hp:1872, atk:437, def:187, skill:"Cleanse L3" }
  ],
  351: [ // สวนสวรรค์ร้าง
    { name:"ผู้พิทักษ์สวนศักดิ์สิทธิ์", class:"Tank", hp:2734, atk:301, def:273, skill:"Defense Buff L2" },
    { name:"อัศวินปีกขาวเสื่อมสลาย", class:"Warrior", hp:2050, atk:547, def:205, skill:"Double Strike L2" },
    { name:"นางฟ้าจอมเวทเศร้าหมอง", class:"Mage", hp:1504, atk:820, def:137, skill:"AOE Attack L2" },
    { name:"นักบวชแห่งสวรรค์ร้าง", class:"Healer", hp:1640, atk:383, def:164, skill:"Heal L2" }
  ],
  352: [ // สวนสวรรค์ร้าง
    { name:"ต้นไม้ยักษ์วิญญาณ", class:"Tank", hp:2754, atk:303, def:275, skill:"Defense Buff L2" },
    { name:"กริฟฟินคลั่ง", class:"Berserk", hp:2204, atk:606, def:193, skill:"Berserk Mode L2" },
    { name:"นักฆ่าปีกเงา", class:"Rogue", hp:1598, atk:881, def:138, skill:"Piercing Shot L2" },
    { name:"เทพธิดาน้ำตา", class:"Healer", hp:1653, atk:386, def:165, skill:"AOE Heal L2" }
  ],
  353: [ // สวนสวรรค์ร้าง
    { name:"โกเลมไม้ศักดิ์สิทธิ์", class:"Tank", hp:2775, atk:305, def:278, skill:"Defense Buff L2" },
    { name:"อัศวินแสงเสื่อมทราม", class:"Warrior", hp:2081, atk:555, def:208, skill:"Power Strike L2" },
    { name:"นางฟ้าสะกดวิญญาณ", class:"CC", hp:1526, atk:666, def:167, skill:"Stun L2" },
    { name:"มหาปุโรหิตแห่งเอเดน", class:"Healer", hp:1665, atk:389, def:167, skill:"Cleanse L2" }
  ],
  354: [ // สวนสวรรค์ร้าง
    { name:"ยูนิคอร์นดำผู้แปดเปื้อน", class:"Tank", hp:2796, atk:308, def:280, skill:"Defense Buff L2" },
    { name:"เพกาซัสเพลิงพิโรธ", class:"Berserk", hp:2237, atk:615, def:196, skill:"Berserk Mode L2" },
    { name:"นักธนูแสงจันทร์", class:"Rogue", hp:1622, atk:895, def:140, skill:"Bomb L2" },
    { name:"อาร์คแองเจิลผู้เศร้าโศก", class:"Healer", hp:1678, atk:391, def:168, skill:"Heal L2" }
  ],
  355: [ // สวนสวรรค์ร้าง
    { name:"เทพผู้ล่มสลายแห่งเอเดน", hp:5352, atk:958, def:423, skill:"AOE Attack L3" },
    { name:"อัศวินปีกดำไร้ศรัทธา", hp:2430, atk:648, def:243, skill:"Double Strike L3" },
    { name:"มหาปุโรหิตผู้ถูกสาป", hp:1944, atk:454, def:194, skill:"Cleanse L3" }
  ],
  356: [ // หุบผาสายฟ้า
    { name:"นกอินทรีสายฟ้า", class:"Tank", hp:2838, atk:312, def:284, skill:"AOE Defense Buff L2" },
    { name:"นักรบเมฆพายุ", class:"Warrior", hp:2129, atk:568, def:213, skill:"Double Strike L2" },
    { name:"จอมเวทสายฟ้า", class:"Mage", hp:1561, atk:851, def:142, skill:"Burn L2" },
    { name:"นักบวชแห่งเมฆา", class:"Healer", hp:1703, atk:397, def:170, skill:"Heal L2" }
  ],
  357: [ // หุบผาสายฟ้า
    { name:"ยักษ์ฟ้าคะนอง", class:"Tank", hp:2859, atk:315, def:286, skill:"AOE Defense Buff L2" },
    { name:"ไซคลอปส์สายฟ้า", class:"Berserk", hp:2287, atk:629, def:200, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาพายุ", class:"Rogue", hp:1658, atk:915, def:143, skill:"Piercing Shot L2" },
    { name:"หมอผีแห่งลมกรด", class:"Healer", hp:1716, atk:400, def:172, skill:"AOE Heal L2" }
  ],
  358: [ // หุบผาสายฟ้า
    { name:"โกเลมหินสายฟ้า", class:"Tank", hp:2881, atk:317, def:288, skill:"AOE Defense Buff L2" },
    { name:"อัศวินเกราะทองแดง", class:"Warrior", hp:2161, atk:576, def:216, skill:"Power Strike L2" },
    { name:"จอมเวทสะกดฟ้าร้อง", class:"CC", hp:1584, atk:691, def:173, skill:"AOE Silence L2" },
    { name:"เทพีแห่งสายลม", class:"Healer", hp:1728, atk:403, def:173, skill:"Cleanse L2" }
  ],
  359: [ // หุบผาสายฟ้า
    { name:"ไทฟูนอสูรจอมพิโรธ", class:"Tank", hp:2902, atk:319, def:290, skill:"AOE Defense Buff L2" },
    { name:"การ์กอยล์สายฟ้า", class:"Berserk", hp:2322, atk:639, def:203, skill:"Berserk Mode L2" },
    { name:"นักธนูจอมพายุ", class:"Rogue", hp:1683, atk:929, def:145, skill:"Bomb L2" },
    { name:"นักบวชแห่งเมฆพิโรธ", class:"Healer", hp:1741, atk:406, def:174, skill:"Heal L2" }
  ],
  360: [ // หุบผาสายฟ้า
    { name:"จ้าวหุบผาสายฟ้า", hp:5556, atk:994, def:439, skill:"Berserk Mode L3" },
    { name:"ไซคลอปส์อสุนีบาต", hp:2522, atk:673, def:252, skill:"Double Strike L3" },
    { name:"นักบวชแห่งพายุนิรันดร์", hp:2018, atk:471, def:202, skill:"Cleanse L3" }
  ],
  361: [ // ป่าต้องคำสาป
    { name:"หมีเงาต้องสาป", class:"Tank", hp:2946, atk:324, def:295, skill:"Defense Buff L2" },
    { name:"หมาป่าวิญญาณ", class:"Warrior", hp:2210, atk:589, def:221, skill:"Double Strike L2" },
    { name:"แม่มดป่าต้องสาป", class:"Mage", hp:1620, atk:884, def:147, skill:"AOE Attack L2" },
    { name:"นักพรตต้นไม้ผุ", class:"Healer", hp:1768, atk:412, def:177, skill:"Heal L2" }
  ],
  362: [ // ป่าต้องคำสาป
    { name:"เอนท์ดำผู้เสื่อมทราม", class:"Tank", hp:2968, atk:327, def:297, skill:"Defense Buff L2" },
    { name:"หมาป่าเลือดสาป", class:"Berserk", hp:2375, atk:653, def:208, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาในป่าลึก", class:"Rogue", hp:1722, atk:950, def:148, skill:"Piercing Shot L2" },
    { name:"หมอผีรากไม้ดำ", class:"Healer", hp:1781, atk:416, def:178, skill:"AOE Heal L2" }
  ],
  363: [ // ป่าต้องคำสาป
    { name:"โกเลมไม้ผุพัง", class:"Tank", hp:2990, atk:329, def:299, skill:"Defense Buff L2" },
    { name:"อัศวินไม้เลื้อยรัดกาย", class:"Warrior", hp:2243, atk:598, def:224, skill:"Power Strike L2" },
    { name:"แม่มดสะกดวิญญาณป่า", class:"CC", hp:1645, atk:718, def:179, skill:"Silence L2" },
    { name:"นักบวชป่าศักดิ์สิทธิ์เสื่อมสลาย", class:"Healer", hp:1794, atk:419, def:179, skill:"Cleanse L2" }
  ],
  364: [ // ป่าต้องคำสาป
    { name:"ทรีเอนท์เก่าแก่ผู้พิโรธ", class:"Tank", hp:3013, atk:331, def:301, skill:"Defense Buff L2" },
    { name:"หมีเงายักษ์", class:"Berserk", hp:2410, atk:663, def:211, skill:"Berserk Mode L2" },
    { name:"นักธนูใบไม้พิษ", class:"Rogue", hp:1747, atk:964, def:151, skill:"Bomb L2" },
    { name:"เทพีแห่งป่าร้าง", class:"Healer", hp:1808, atk:422, def:181, skill:"Heal L2" }
  ],
  365: [ // ป่าต้องคำสาป
    { name:"เจ้าป่าต้องคำสาป", hp:5767, atk:1032, def:455, skill:"AOE Attack L3" },
    { name:"หมาป่าเงาจอมพิโรธ", hp:2618, atk:698, def:262, skill:"Double Strike L3" },
    { name:"แม่มดใหญ่แห่งรากดำ", hp:2094, atk:489, def:209, skill:"Cleanse L3" }
  ],
  366: [ // วิหารจันทร์เสี้ยว
    { name:"องครักษ์วิหารจันทร์", class:"Tank", hp:3058, atk:336, def:306, skill:"AOE Defense Buff L2" },
    { name:"นักรบแสงจันทร์", class:"Warrior", hp:2294, atk:612, def:229, skill:"Double Strike L2" },
    { name:"จอมเวทราตรี", class:"Mage", hp:1682, atk:917, def:153, skill:"Burn L2" },
    { name:"นักบวชแห่งจันทร์เสี้ยว", class:"Healer", hp:1835, atk:428, def:183, skill:"Heal L2" }
  ],
  367: [ // วิหารจันทร์เสี้ยว
    { name:"รูปปั้นหินเฝ้าวิหาร", class:"Tank", hp:3081, atk:339, def:308, skill:"AOE Defense Buff L2" },
    { name:"นักฆ่าเงาจันทรา", class:"Berserk", hp:2465, atk:678, def:216, skill:"Berserk Mode L2" },
    { name:"นักธนูแสงเงิน", class:"Rogue", hp:1787, atk:986, def:154, skill:"Piercing Shot L2" },
    { name:"หมอผีแห่งราตรีกาล", class:"Healer", hp:1849, atk:431, def:185, skill:"AOE Heal L2" }
  ],
  368: [ // วิหารจันทร์เสี้ยว
    { name:"โกเลมหินวิหารโบราณ", class:"Tank", hp:3104, atk:341, def:310, skill:"AOE Defense Buff L2" },
    { name:"อัศวินเกราะเงิน", class:"Warrior", hp:2328, atk:621, def:233, skill:"Power Strike L2" },
    { name:"แม่มดจันทร์สะกดจิต", class:"CC", hp:1707, atk:745, def:186, skill:"Charm L2" },
    { name:"มหาปุโรหิตแห่งจันทรา", class:"Healer", hp:1863, atk:435, def:186, skill:"Cleanse L2" }
  ],
  369: [ // วิหารจันทร์เสี้ยว
    { name:"หมาป่าจันทร์เพ็ญ", class:"Tank", hp:3128, atk:344, def:313, skill:"AOE Defense Buff L2" },
    { name:"อัศวินดำแห่งราตรีกาล", class:"Berserk", hp:2502, atk:688, def:219, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาไร้เสียง", class:"Rogue", hp:1814, atk:1001, def:156, skill:"Bomb L2" },
    { name:"เทพีแห่งแสงจันทร์", class:"Healer", hp:1877, atk:438, def:188, skill:"Heal L2" }
  ],
  370: [ // วิหารจันทร์เสี้ยว
    { name:"มหาปุโรหิตแห่งจันทร์เสี้ยว", hp:5987, atk:1071, def:473, skill:"Berserk Mode L3" },
    { name:"องครักษ์เงาจันทรา", hp:2718, atk:725, def:272, skill:"Double Strike L3" },
    { name:"นักฆ่าเงาราชินีราตรี", hp:2174, atk:507, def:217, skill:"Cleanse L3" }
  ],
  371: [ // เกาะร้างกลางทะเลเลือด
    { name:"โจรสลัดผีดิบ", class:"Tank", hp:3175, atk:349, def:317, skill:"Defense Buff L2" },
    { name:"นักรบทะเลเลือด", class:"Warrior", hp:2381, atk:635, def:238, skill:"Double Strike L2" },
    { name:"จอมเวทคลื่นเลือด", class:"Mage", hp:1746, atk:952, def:159, skill:"AOE Attack L2" },
    { name:"หมอเรือผีสิง", class:"Healer", hp:1905, atk:444, def:190, skill:"Heal L2" }
  ],
  372: [ // เกาะร้างกลางทะเลเลือด
    { name:"ครีเจอร์ทะเลลึกยักษ์", class:"Tank", hp:3198, atk:352, def:320, skill:"Defense Buff L2" },
    { name:"ฉลามปีศาจ", class:"Berserk", hp:2559, atk:704, def:224, skill:"Berserk Mode L2" },
    { name:"นักฆ่าใต้คลื่นเลือด", class:"Rogue", hp:1855, atk:1023, def:160, skill:"Piercing Shot L2" },
    { name:"นักบวชเรืออับปาง", class:"Healer", hp:1919, atk:448, def:192, skill:"AOE Heal L2" }
  ],
  373: [ // เกาะร้างกลางทะเลเลือด
    { name:"โกเลมปะการังดำ", class:"Tank", hp:3222, atk:354, def:322, skill:"Defense Buff L2" },
    { name:"อัศวินเรือผี", class:"Warrior", hp:2417, atk:644, def:242, skill:"Power Strike L2" },
    { name:"เงือกสะกดจิตมรณะ", class:"CC", hp:1772, atk:773, def:193, skill:"AOE Stun L2" },
    { name:"เทพีแห่งเกาะร้าง", class:"Healer", hp:1933, atk:451, def:193, skill:"Cleanse L2" }
  ],
  374: [ // เกาะร้างกลางทะเลเลือด
    { name:"คราเคนน้อยแห่งทะเลเลือด", class:"Tank", hp:3247, atk:357, def:325, skill:"Defense Buff L2" },
    { name:"กัปตันผีดิบไร้หัว", class:"Berserk", hp:2597, atk:714, def:227, skill:"Berserk Mode L2" },
    { name:"นักฆ่าใต้เงาคลื่น", class:"Rogue", hp:1883, atk:1039, def:162, skill:"Bomb L2" },
    { name:"นักบวชแห่งวิญญาณเรืออับปาง", class:"Healer", hp:1948, atk:455, def:195, skill:"Heal L2" }
  ],
  375: [ // เกาะร้างกลางทะเลเลือด
    { name:"กัปตันผีแห่งทะเลเลือด", hp:6215, atk:1112, def:491, skill:"AOE Attack L3" },
    { name:"คราเคนพิฆาต", hp:2821, atk:752, def:282, skill:"Double Strike L3" },
    { name:"เงือกราชินีมรณะ", hp:2257, atk:527, def:226, skill:"Cleanse L3" }
  ],
  376: [ // ดงเห็ดพิษ
    { name:"ก้อนเห็ดยักษ์พิษ", class:"Tank", hp:3295, atk:362, def:330, skill:"AOE Defense Buff L2" },
    { name:"สปอร์แมงป่องพิษ", class:"Warrior", hp:2472, atk:659, def:247, skill:"Double Strike L2" },
    { name:"แม่มดเชื้อรา", class:"Mage", hp:1812, atk:989, def:165, skill:"Burn L2" },
    { name:"หมอยาเชื้อราศักดิ์สิทธิ์", class:"Healer", hp:1977, atk:461, def:198, skill:"Heal L2" }
  ],
  377: [ // ดงเห็ดพิษ
    { name:"ยักษ์เห็ดเรืองแสง", class:"Tank", hp:3320, atk:365, def:332, skill:"AOE Defense Buff L2" },
    { name:"แมลงยักษ์พิษร้าย", class:"Berserk", hp:2656, atk:730, def:232, skill:"Berserk Mode L2" },
    { name:"นักฆ่าในหมอกสปอร์", class:"Rogue", hp:1926, atk:1062, def:166, skill:"Piercing Shot L2" },
    { name:"นักพรตดอกเห็ดบุญ", class:"Healer", hp:1992, atk:465, def:199, skill:"AOE Heal L2" }
  ],
  378: [ // ดงเห็ดพิษ
    { name:"โกเลมเชื้อราดำ", class:"Tank", hp:3345, atk:368, def:335, skill:"AOE Defense Buff L2" },
    { name:"อัศวินเกราะเห็ดพิษ", class:"Warrior", hp:2509, atk:669, def:251, skill:"Power Strike L2" },
    { name:"แม่มดสะกดสปอร์มึนเมา", class:"CC", hp:1840, atk:803, def:201, skill:"Stun L2" },
    { name:"เทพีแห่งเห็ดวิเศษ", class:"Healer", hp:2007, atk:468, def:201, skill:"Cleanse L2" }
  ],
  379: [ // ดงเห็ดพิษ
    { name:"ไฮดร้าเชื้อราพิษ", class:"Tank", hp:3370, atk:371, def:337, skill:"AOE Defense Buff L2" },
    { name:"อสูรสปอร์ระเบิด", class:"Berserk", hp:2696, atk:741, def:236, skill:"Berserk Mode L2" },
    { name:"นักธนูลูกดอกพิษ", class:"Rogue", hp:1955, atk:1078, def:169, skill:"Bomb L2" },
    { name:"นักบวชแห่งป่าเห็ดต้องห้าม", class:"Healer", hp:2022, atk:472, def:202, skill:"Heal L2" }
  ],
  380: [ // ดงเห็ดพิษ
    { name:"เจ้าป่าเห็ดพิษมรณะ", hp:6451, atk:1154, def:509, skill:"Berserk Mode L3" },
    { name:"ไฮดร้าสปอร์พิฆาต", hp:2929, atk:781, def:293, skill:"Double Strike L3" },
    { name:"แม่มดใหญ่แห่งเชื้อราดำ", hp:2343, atk:547, def:234, skill:"Cleanse L3" }
  ],
  381: [ // ป้อมปราการเหล็กกล้า
    { name:"ทหารเหล็กยาม", class:"Tank", hp:3421, atk:376, def:342, skill:"Defense Buff L2" },
    { name:"นักรบเกราะเหล็ก", class:"Warrior", hp:2566, atk:684, def:257, skill:"Double Strike L2" },
    { name:"วิศวกรเวทมนตร์", class:"Mage", hp:1881, atk:1026, def:171, skill:"AOE Attack L2" },
    { name:"นักบวชสนามรบ", class:"Healer", hp:2053, atk:479, def:205, skill:"Heal L2" }
  ],
  382: [ // ป้อมปราการเหล็กกล้า
    { name:"โกเลมเหล็กกล้า", class:"Tank", hp:3447, atk:379, def:345, skill:"Defense Buff L2" },
    { name:"อัศวินเครื่องจักรบ้าคลั่ง", class:"Berserk", hp:2757, atk:758, def:241, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาป้อมปราการ", class:"Rogue", hp:1999, atk:1103, def:172, skill:"Piercing Shot L2" },
    { name:"หมอสนามเหล็กกล้า", class:"Healer", hp:2068, atk:483, def:207, skill:"AOE Heal L2" }
  ],
  383: [ // ป้อมปราการเหล็กกล้า
    { name:"ไททันเหล็กยักษ์", class:"Tank", hp:3472, atk:382, def:347, skill:"Defense Buff L2" },
    { name:"อัศวินเกราะเพชร", class:"Warrior", hp:2604, atk:694, def:260, skill:"Power Strike L2" },
    { name:"จอมเวทสะกดโลหะ", class:"CC", hp:1910, atk:833, def:208, skill:"AOE Silence L2" },
    { name:"เทพีแห่งป้อมปราการ", class:"Healer", hp:2083, atk:486, def:208, skill:"Cleanse L2" }
  ],
  384: [ // ป้อมปราการเหล็กกล้า
    { name:"เมคาดราก้อนต้นแบบ", class:"Tank", hp:3498, atk:385, def:350, skill:"Defense Buff L2" },
    { name:"นายพลเหล็กกล้าไร้ปราณี", class:"Berserk", hp:2799, atk:770, def:245, skill:"Berserk Mode L2" },
    { name:"นักธนูกระสุนเหล็ก", class:"Rogue", hp:2029, atk:1119, def:175, skill:"Bomb L2" },
    { name:"นักบวชผู้พิทักษ์ป้อม", class:"Healer", hp:2099, atk:490, def:210, skill:"Heal L2" }
  ],
  385: [ // ป้อมปราการเหล็กกล้า
    { name:"จอมทัพเหล็กกล้าไร้ปราณี", hp:6697, atk:1198, def:529, skill:"AOE Attack L3" },
    { name:"เมคาดราก้อนพิฆาต", hp:3040, atk:811, def:304, skill:"Double Strike L3" },
    { name:"นักบวชแห่งป้อมปราการนิรันดร์", hp:2432, atk:567, def:243, skill:"Cleanse L3" }
  ],
  386: [ // ทุ่งดอกไม้ผีสิง
    { name:"ต้นไม้ผีสิงพิทักษ์ทุ่ง", class:"Tank", hp:3551, atk:391, def:355, skill:"AOE Defense Buff L2" },
    { name:"วิญญาณดอกไม้พิโรธ", class:"Warrior", hp:2663, atk:710, def:266, skill:"Double Strike L2" },
    { name:"แม่มดดอกไม้ราตรี", class:"Mage", hp:1953, atk:1065, def:178, skill:"Burn L2" },
    { name:"นักบวชแห่งกลีบดอกโรยรา", class:"Healer", hp:2131, atk:497, def:213, skill:"Heal L2" }
  ],
  387: [ // ทุ่งดอกไม้ผีสิง
    { name:"หุ่นฟางผีสิง", class:"Tank", hp:3578, atk:394, def:358, skill:"AOE Defense Buff L2" },
    { name:"ผีเสื้อยักษ์พิษ", class:"Berserk", hp:2862, atk:787, def:250, skill:"Berserk Mode L2" },
    { name:"นักฆ่าในทุ่งหมอก", class:"Rogue", hp:2075, atk:1145, def:179, skill:"Piercing Shot L2" },
    { name:"นางไม้แห่งดอกไม้ร่วง", class:"Healer", hp:2147, atk:501, def:215, skill:"AOE Heal L2" }
  ],
  388: [ // ทุ่งดอกไม้ผีสิง
    { name:"โกเลมดอกไม้ต้องสาป", class:"Tank", hp:3605, atk:397, def:360, skill:"AOE Defense Buff L2" },
    { name:"อัศวินเกราะกลีบกุหลาบดำ", class:"Warrior", hp:2703, atk:721, def:270, skill:"Power Strike L2" },
    { name:"แม่มดสะกดกลิ่นหอมมรณะ", class:"CC", hp:1982, atk:865, def:216, skill:"Silence L2" },
    { name:"เทพีแห่งทุ่งดอกไม้ร้าง", class:"Healer", hp:2163, atk:505, def:216, skill:"Cleanse L2" }
  ],
  389: [ // ทุ่งดอกไม้ผีสิง
    { name:"ไฮดร้าเถาวัลย์ผีสิง", class:"Tank", hp:3632, atk:399, def:363, skill:"AOE Defense Buff L2" },
    { name:"อสูรดอกไม้เลือด", class:"Berserk", hp:2905, atk:799, def:254, skill:"Berserk Mode L2" },
    { name:"นักธนูหนามพิษ", class:"Rogue", hp:2106, atk:1162, def:182, skill:"Bomb L2" },
    { name:"นักบวชแห่งฤดูใบไม้ร่วง", class:"Healer", hp:2179, atk:508, def:218, skill:"Heal L2" }
  ],
  390: [ // ทุ่งดอกไม้ผีสิง
    { name:"เจ้าแห่งทุ่งดอกไม้ผีสิง", hp:6952, atk:1244, def:549, skill:"Berserk Mode L3" },
    { name:"วิญญาณกุหลาบดำมรณะ", hp:3156, atk:842, def:316, skill:"Double Strike L3" },
    { name:"แม่มดใหญ่แห่งกลิ่นหอมมรณะ", hp:2525, atk:589, def:252, skill:"Cleanse L3" }
  ],
  391: [ // หุบเขาสุริยะ
    { name:"องครักษ์สุริยะ", class:"Tank", hp:3686, atk:405, def:369, skill:"Defense Buff L2" },
    { name:"นักรบเปลวสุริยัน", class:"Warrior", hp:2765, atk:737, def:276, skill:"Double Strike L2" },
    { name:"จอมเวทแสงอาทิตย์", class:"Mage", hp:2027, atk:1106, def:184, skill:"AOE Attack L2" },
    { name:"นักบวชแห่งรุ่งอรุณ", class:"Healer", hp:2212, atk:516, def:221, skill:"Heal L2" }
  ],
  392: [ // หุบเขาสุริยะ
    { name:"ฟีนิกซ์ทองคำน้อย", class:"Tank", hp:3714, atk:409, def:371, skill:"Defense Buff L2" },
    { name:"สิงโตเพลิงสุริยะ", class:"Berserk", hp:2971, atk:817, def:260, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาแดด", class:"Rogue", hp:2154, atk:1188, def:186, skill:"Piercing Shot L2" },
    { name:"มหาปุโรหิตแห่งสุริยะ", class:"Healer", hp:2228, atk:520, def:223, skill:"AOE Heal L2" }
  ],
  393: [ // หุบเขาสุริยะ
    { name:"โกเลมทองคำศักดิ์สิทธิ์", class:"Tank", hp:3742, atk:412, def:374, skill:"Defense Buff L2" },
    { name:"อัศวินเกราะสุริยะ", class:"Warrior", hp:2806, atk:748, def:281, skill:"Power Strike L2" },
    { name:"จอมเวทสะกดแสงจ้า", class:"CC", hp:2058, atk:898, def:225, skill:"Charm L2" },
    { name:"เทพีแห่งอรุณรุ่ง", class:"Healer", hp:2245, atk:524, def:225, skill:"Cleanse L2" }
  ],
  394: [ // หุบเขาสุริยะ
    { name:"ไทแทนสุริยะยักษ์", class:"Tank", hp:3770, atk:415, def:377, skill:"Defense Buff L2" },
    { name:"ดราก้อนทองคำผู้พิทักษ์", class:"Berserk", hp:3016, atk:829, def:264, skill:"Berserk Mode L2" },
    { name:"นักธนูแสงทอง", class:"Rogue", hp:2186, atk:1206, def:188, skill:"Bomb L2" },
    { name:"นักบวชสูงสุดแห่งสุริยัน", class:"Healer", hp:2262, atk:528, def:226, skill:"Heal L2" }
  ],
  395: [ // หุบเขาสุริยะ
    { name:"ราชันสุริยะทองคำ", hp:7216, atk:1291, def:570, skill:"AOE Attack L3" },
    { name:"ฟีนิกซ์เพลิงสุริยัน", hp:3276, atk:874, def:328, skill:"Double Strike L3" },
    { name:"มหาปุโรหิตแห่งดวงอาทิตย์", hp:2621, atk:611, def:262, skill:"Cleanse L3" }
  ],
  396: [ // บัลลังก์เทพจุติ
    { name:"องครักษ์เทพจุติ", class:"Tank", hp:3827, atk:421, def:383, skill:"AOE Defense Buff L2" },
    { name:"นักรบเทพผู้ล่มสลาย", class:"Warrior", hp:2870, atk:765, def:287, skill:"Double Strike L2" },
    { name:"จอมเวทแห่งบัลลังก์", class:"Mage", hp:2105, atk:1148, def:191, skill:"Burn L2" },
    { name:"นักบวชสูงสุดแห่งเทวสถาน", class:"Healer", hp:2296, atk:536, def:230, skill:"Heal L2" }
  ],
  397: [ // บัลลังก์เทพจุติ
    { name:"ไททันจุติพิทักษ์บัลลังก์", class:"Tank", hp:3855, atk:424, def:386, skill:"AOE Defense Buff L2" },
    { name:"อัศวินเทพผู้พิโรธ", class:"Berserk", hp:3084, atk:848, def:270, skill:"Berserk Mode L2" },
    { name:"นักฆ่าเงาแห่งเทวสถาน", class:"Rogue", hp:2236, atk:1234, def:193, skill:"Piercing Shot L2" },
    { name:"เทพีผู้เฝ้าบัลลังก์", class:"Healer", hp:2313, atk:540, def:231, skill:"AOE Heal L2" }
  ],
  398: [ // บัลลังก์เทพจุติ
    { name:"โกเลมเทพศักดิ์สิทธิ์", class:"Tank", hp:3884, atk:427, def:388, skill:"AOE Defense Buff L2" },
    { name:"อาร์คแองเจิลผู้ตกสวรรค์", class:"Warrior", hp:2913, atk:777, def:291, skill:"Power Strike L2" },
    { name:"จอมเวทสะกดมิติ", class:"CC", hp:2136, atk:932, def:233, skill:"AOE Stun L2" },
    { name:"มหาปุโรหิตสูงสุดแห่งจุติ", class:"Healer", hp:2330, atk:544, def:233, skill:"Cleanse L2" }
  ],
  399: [ // บัลลังก์เทพจุติ
    { name:"ไทแทนจุติจอมพลัง", class:"Tank", hp:3913, atk:430, def:391, skill:"AOE Defense Buff L2" },
    { name:"ดราก้อนเทพเจ้าจอมพิโรธ", class:"Berserk", hp:3131, atk:861, def:274, skill:"Berserk Mode L2" },
    { name:"นักธนูแห่งวันสิ้นโลก", class:"Rogue", hp:2270, atk:1252, def:196, skill:"Bomb L2" },
    { name:"เทพธิดาผู้เฝ้าประตูมิติ", class:"Healer", hp:2348, atk:548, def:235, skill:"Heal L2" }
  ],
  400: [ // บัลลังก์เทพจุติ
    { name:"เทพจุติผู้ล่มสลาย", hp:7491, atk:1340, def:591, skill:"Berserk Mode L3" },
    { name:"อัครเทวดาผู้ทรยศ", hp:3401, atk:907, def:340, skill:"Double Strike L3" },
    { name:"มหาปุโรหิตแห่งวาระสุดท้าย", hp:2720, atk:635, def:272, skill:"Cleanse L3" }
  ],
  // ============ บิ๊กสเตจ 5 — ตำนาน (ด่าน 401-500) ============
  401: [ // ทุ่งสไลม์นิรันดร์
    { name:"สไลม์หินยักษ์", class:"Tank", hp:3972, atk:437, def:397, skill:"Defense Buff L3" },
    { name:"สไลม์เพลิงกริช", class:"Warrior", hp:2979, atk:794, def:298, skill:"Double Strike L3" },
    { name:"สไลม์พิษเขี้ยว", class:"Mage", hp:2185, atk:1192, def:199, skill:"AOE Attack L3" },
    { name:"สไลม์น้ำอมฤต", class:"Healer", hp:2383, atk:556, def:238, skill:"Heal L3" }
  ],
  402: [ // ทุ่งสไลม์นิรันดร์
    { name:"อสูรเมือกดำ", class:"Tank", hp:4002, atk:440, def:400, skill:"Defense Buff L3" },
    { name:"อสูรเมือกกรด", class:"Berserk", hp:3202, atk:880, def:280, skill:"Berserk Mode L3" },
    { name:"อสูรเมือกพิษร้าย", class:"Rogue", hp:2321, atk:1281, def:200, skill:"Piercing Shot L3" },
    { name:"อสูรเมือกชโลมยา", class:"Healer", hp:2401, atk:560, def:240, skill:"AOE Heal L3" }
  ],
  403: [ // ทุ่งสไลม์นิรันดร์
    { name:"วุ้นราชายักษ์", class:"Tank", hp:4032, atk:444, def:403, skill:"Defense Buff L3" },
    { name:"วุ้นเดือดพลุ่ง", class:"Warrior", hp:3024, atk:806, def:302, skill:"Power Strike L3" },
    { name:"วุ้นจอมพิษ", class:"CC", hp:2218, atk:968, def:242, skill:"Stun L3" },
    { name:"วุ้นชโลมบุญ", class:"Healer", hp:2419, atk:564, def:242, skill:"Cleanse L3" }
  ],
  404: [ // ทุ่งสไลม์นิรันดร์
    { name:"ปีศาจเมือกอสูร", class:"Tank", hp:4062, atk:447, def:406, skill:"Defense Buff L3" },
    { name:"ปีศาจเมือกเหล็ก", class:"Berserk", hp:3250, atk:894, def:284, skill:"Berserk Mode L3" },
    { name:"ปีศาจเมือกสะกด", class:"Rogue", hp:2356, atk:1300, def:203, skill:"Bomb L3" },
    { name:"ปีศาจเมือกฟื้นคืน", class:"Healer", hp:2437, atk:569, def:244, skill:"Heal L3" }
  ],
  405: [ // ทุ่งสไลม์นิรันดร์
    { name:"ราชันสไลม์มหึมา", hp:7776, atk:1392, def:614, skill:"AOE Attack L3" },
    { name:"อัศวินสไลม์ผลึก", hp:3530, atk:941, def:353, skill:"Double Strike L3" },
    { name:"นักบวชสไลม์เมือก", hp:2824, atk:659, def:282, skill:"Cleanse L3" }
  ],
  406: [ // ป่าก็อบลิน
    { name:"ก็อบลินโล่หนาม", class:"Tank", hp:4123, atk:454, def:412, skill:"AOE Defense Buff L3" },
    { name:"ก็อบลินคลั่งเลือด", class:"Warrior", hp:3093, atk:825, def:309, skill:"Double Strike L3" },
    { name:"ก็อบลินธนูพิษ", class:"Mage", hp:2268, atk:1237, def:206, skill:"Burn L3" },
    { name:"หมอผีก็อบลิน", class:"Healer", hp:2474, atk:577, def:247, skill:"Heal L3" }
  ],
  407: [ // ป่าก็อบลิน
    { name:"ก็อบลินขี่หมาป่า", class:"Tank", hp:4154, atk:457, def:415, skill:"AOE Defense Buff L3" },
    { name:"ก็อบลินขวานคู่", class:"Berserk", hp:3323, atk:914, def:291, skill:"Berserk Mode L3" },
    { name:"ก็อบลินจอมเวทดำ", class:"Rogue", hp:2410, atk:1329, def:208, skill:"Piercing Shot L3" },
    { name:"ก็อบลินหมองู", class:"Healer", hp:2493, atk:582, def:249, skill:"AOE Heal L3" }
  ],
  408: [ // ป่าก็อบลิน
    { name:"โทรลป่าพิทักษ์", class:"Tank", hp:4185, atk:460, def:419, skill:"AOE Defense Buff L3" },
    { name:"โทรลป่าคลั่ง", class:"Warrior", hp:3139, atk:837, def:314, skill:"Power Strike L3" },
    { name:"โทรลนักล่าเงา", class:"CC", hp:2302, atk:1005, def:251, skill:"AOE Silence L3" },
    { name:"โทรลหมอผีราก", class:"Healer", hp:2511, atk:586, def:251, skill:"Cleanse L3" }
  ],
  409: [ // ป่าก็อบลิน
    { name:"ยักษ์ป่าพิทักษ์", class:"Tank", hp:4217, atk:464, def:422, skill:"AOE Defense Buff L3" },
    { name:"ยักษ์ป่ากระบองเหล็ก", class:"Berserk", hp:3373, atk:928, def:295, skill:"Berserk Mode L3" },
    { name:"ยักษ์ป่าจอมมนตร์", class:"Rogue", hp:2446, atk:1349, def:211, skill:"Bomb L3" },
    { name:"ยักษ์ป่านักบวชไม้", class:"Healer", hp:2530, atk:590, def:253, skill:"Heal L3" }
  ],
  410: [ // ป่าก็อบลิน
    { name:"จอมทัพก็อบลินเขี้ยวเหล็ก", hp:8072, atk:1444, def:637, skill:"Berserk Mode L3" },
    { name:"แม่ทัพก็อบลินขวานคู่", hp:3664, atk:977, def:366, skill:"Double Strike L3" },
    { name:"หมองูก็อบลินมนตร์ดำ", hp:2931, atk:684, def:293, skill:"Cleanse L3" }
  ],
  411: [ // ที่ราบออร์ค
    { name:"ออร์คผู้พิทักษ์", class:"Tank", hp:4280, atk:471, def:428, skill:"Defense Buff L3" },
    { name:"ออร์คนักรบเถื่อน", class:"Warrior", hp:3210, atk:856, def:321, skill:"Double Strike L3" },
    { name:"ออร์คนักธนูเขี้ยวแหลม", class:"Mage", hp:2354, atk:1284, def:214, skill:"AOE Attack L3" },
    { name:"หมอผีออร์คกระดูก", class:"Healer", hp:2568, atk:599, def:257, skill:"Heal L3" }
  ],
  412: [ // ที่ราบออร์ค
    { name:"ออร์คขี่หมูป่า", class:"Tank", hp:4312, atk:474, def:431, skill:"Defense Buff L3" },
    { name:"ออร์คเพชฌฆาต", class:"Berserk", hp:3450, atk:949, def:302, skill:"Berserk Mode L3" },
    { name:"ออร์คจอมเวทเลือด", class:"Rogue", hp:2501, atk:1380, def:216, skill:"Piercing Shot L3" },
    { name:"ออร์คนักบวชกระดูก", class:"Healer", hp:2587, atk:604, def:259, skill:"AOE Heal L3" }
  ],
  413: [ // ที่ราบออร์ค
    { name:"ยักษ์ใหญ่หัวหน้าเผ่า", class:"Tank", hp:4345, atk:478, def:434, skill:"Defense Buff L3" },
    { name:"ยักษ์ใหญ่ขวานคู่", class:"Warrior", hp:3259, atk:869, def:326, skill:"Power Strike L3" },
    { name:"ยักษ์ใหญ่นักซุ่ม", class:"CC", hp:2390, atk:1043, def:261, skill:"Silence L3" },
    { name:"ยักษ์ใหญ่หมอผี", class:"Healer", hp:2607, atk:608, def:261, skill:"Cleanse L3" }
  ],
  414: [ // ที่ราบออร์ค
    { name:"ไซคลอปส์พิทักษ์ทุ่ง", class:"Tank", hp:4377, atk:482, def:438, skill:"Defense Buff L3" },
    { name:"ไซคลอปส์กระทืบดิน", class:"Berserk", hp:3502, atk:963, def:306, skill:"Berserk Mode L3" },
    { name:"ไซคลอปส์สะกดจิต", class:"Rogue", hp:2539, atk:1401, def:219, skill:"Bomb L3" },
    { name:"ไซคลอปส์นักบวชหิน", class:"Healer", hp:2626, atk:613, def:263, skill:"Heal L3" }
  ],
  415: [ // ที่ราบออร์ค
    { name:"หัวหน้าเผ่าออร์คทมิฬ", hp:8379, atk:1499, def:662, skill:"AOE Attack L3" },
    { name:"ยอดนักรบออร์คสายเลือด", hp:3804, atk:1014, def:380, skill:"Double Strike L3" },
    { name:"จอมเวทออร์คหินภูเขาไฟ", hp:3043, atk:710, def:304, skill:"Cleanse L3" }
  ],
  416: [ // ปราสาทเงามืด
    { name:"อัศวินเงามืด", class:"Tank", hp:4443, atk:489, def:444, skill:"AOE Defense Buff L3" },
    { name:"ไวเวิร์นทมิฬ", class:"Warrior", hp:3332, atk:889, def:333, skill:"Double Strike L3" },
    { name:"เนโครแมนเซอร์วิญญาณเก่า", class:"Mage", hp:2444, atk:1333, def:222, skill:"Burn L3" },
    { name:"นักธนูรัตติกาล", class:"Healer", hp:2666, atk:622, def:267, skill:"Heal L3" }
  ],
  417: [ // ปราสาทเงามืด
    { name:"อัศวินกระดูกผุ", class:"Tank", hp:4477, atk:492, def:448, skill:"AOE Defense Buff L3" },
    { name:"การ์กอยล์หินดำ", class:"Berserk", hp:3581, atk:985, def:313, skill:"Berserk Mode L3" },
    { name:"จอมเวทเงามืด", class:"Rogue", hp:2596, atk:1433, def:224, skill:"Piercing Shot L3" },
    { name:"นักบวชเงามืด", class:"Healer", hp:2686, atk:627, def:269, skill:"AOE Heal L3" }
  ],
  418: [ // ปราสาทเงามืด
    { name:"อัศวินวิญญาณพิทักษ์", class:"Tank", hp:4510, atk:496, def:451, skill:"AOE Defense Buff L3" },
    { name:"อัศวินเลือดสาป", class:"Warrior", hp:3383, atk:902, def:338, skill:"Power Strike L3" },
    { name:"นักฆ่าเงาราตรี", class:"CC", hp:2481, atk:1082, def:271, skill:"Charm L3" },
    { name:"นักบวชคำสาป", class:"Healer", hp:2706, atk:631, def:271, skill:"Cleanse L3" }
  ],
  419: [ // ปราสาทเงามืด
    { name:"โกเลมกระดูกยักษ์", class:"Tank", hp:4544, atk:500, def:454, skill:"AOE Defense Buff L3" },
    { name:"อัศวินดำผู้ทรยศ", class:"Berserk", hp:3635, atk:1000, def:318, skill:"Berserk Mode L3" },
    { name:"จอมเวทมนตร์มืด", class:"Rogue", hp:2636, atk:1454, def:227, skill:"Bomb L3" },
    { name:"ปีศาจนักบวชดำ", class:"Healer", hp:2726, atk:636, def:273, skill:"Heal L3" }
  ],
  420: [ // ปราสาทเงามืด
    { name:"ราชันมังกรแดง", hp:8698, atk:1557, def:687, skill:"Berserk Mode L3" },
    { name:"อัศวินหวาดผวา", hp:3949, atk:1053, def:395, skill:"Double Strike L3" },
    { name:"ศาสดาแห่งรัตติกาล", hp:3159, atk:737, def:316, skill:"Cleanse L3" }
  ],
  421: [ // เขาวงกตคริสตัล
    { name:"โกเลมคริสตัล", class:"Tank", hp:4612, atk:507, def:461, skill:"Defense Buff L3" },
    { name:"อัศวินแก้วเจียระไน", class:"Warrior", hp:3459, atk:922, def:346, skill:"Double Strike L3" },
    { name:"นักเวทคริสตัลเรืองแสง", class:"Mage", hp:2537, atk:1384, def:231, skill:"AOE Attack L3" },
    { name:"นักบวชแห่งแสง", class:"Healer", hp:2767, atk:646, def:277, skill:"Heal L3" }
  ],
  422: [ // เขาวงกตคริสตัล
    { name:"ยักษ์หินอัญมณี", class:"Tank", hp:4647, atk:511, def:465, skill:"Defense Buff L3" },
    { name:"อัศวินปริซึม", class:"Berserk", hp:3718, atk:1022, def:325, skill:"Berserk Mode L3" },
    { name:"นักฆ่าเงาคริสตัล", class:"Rogue", hp:2695, atk:1487, def:232, skill:"Piercing Shot L3" },
    { name:"นักพรตอัญมณี", class:"Healer", hp:2788, atk:651, def:279, skill:"AOE Heal L3" }
  ],
  423: [ // เขาวงกตคริสตัล
    { name:"การ์เดี้ยนคริสตัลยักษ์", class:"Tank", hp:4682, atk:515, def:468, skill:"Defense Buff L3" },
    { name:"อัศวินสายฟ้าคริสตัล", class:"Warrior", hp:3511, atk:936, def:351, skill:"Power Strike L3" },
    { name:"จอมเวทมนตร์สะกดแสง", class:"CC", hp:2575, atk:1124, def:281, skill:"AOE Stun L3" },
    { name:"นักบวชแสงบริสุทธิ์", class:"Healer", hp:2809, atk:655, def:281, skill:"Cleanse L3" }
  ],
  424: [ // เขาวงกตคริสตัล
    { name:"ไททันคริสตัลศักดิ์สิทธิ์", class:"Tank", hp:4717, atk:519, def:472, skill:"Defense Buff L3" },
    { name:"ดราก้อนคริสตัลจิ๋ว", class:"Berserk", hp:3774, atk:1038, def:330, skill:"Berserk Mode L3" },
    { name:"นักธนูแสงตัดเพชร", class:"Rogue", hp:2736, atk:1509, def:236, skill:"Bomb L3" },
    { name:"เทพธิดาคริสตัล", class:"Healer", hp:2830, atk:660, def:283, skill:"Heal L3" }
  ],
  425: [ // เขาวงกตคริสตัล
    { name:"จ้าวเขาวงกตคริสตัล", hp:9029, atk:1616, def:713, skill:"AOE Attack L3" },
    { name:"อัศวินปริซึมมรณะ", hp:4099, atk:1093, def:410, skill:"Double Strike L3" },
    { name:"นักบวชแสงนิรันดร์", hp:3279, atk:765, def:328, skill:"Cleanse L3" }
  ],
  426: [ // ทะเลทรายวิญญาณ
    { name:"มัมมี่พิทักษ์สุสาน", class:"Tank", hp:4788, atk:527, def:479, skill:"AOE Defense Buff L3" },
    { name:"นักรบทรายศักดิ์สิทธิ์", class:"Warrior", hp:3591, atk:958, def:359, skill:"Double Strike L3" },
    { name:"จอมเวทวิญญาณทราย", class:"Mage", hp:2633, atk:1436, def:239, skill:"Burn L3" },
    { name:"นักบวชแห่งซากศพ", class:"Healer", hp:2873, atk:670, def:287, skill:"Heal L3" }
  ],
  427: [ // ทะเลทรายวิญญาณ
    { name:"สฟิงซ์พิทักษ์", class:"Tank", hp:4824, atk:531, def:482, skill:"AOE Defense Buff L3" },
    { name:"แมงป่องยักษ์เพลิง", class:"Berserk", hp:3859, atk:1061, def:338, skill:"Berserk Mode L3" },
    { name:"นักฆ่าเงาทะเลทราย", class:"Rogue", hp:2798, atk:1544, def:241, skill:"Piercing Shot L3" },
    { name:"หมอผีทรายศักดิ์สิทธิ์", class:"Healer", hp:2894, atk:675, def:289, skill:"AOE Heal L3" }
  ],
  428: [ // ทะเลทรายวิญญาณ
    { name:"อสูรทรายกลืนกิน", class:"Tank", hp:4860, atk:535, def:486, skill:"AOE Defense Buff L3" },
    { name:"นักรบผีดิบทะเลทราย", class:"Warrior", hp:3645, atk:972, def:365, skill:"Power Strike L3" },
    { name:"จอมเวทมนตร์สะกดทราย", class:"CC", hp:2673, atk:1166, def:292, skill:"Stun L3" },
    { name:"นักบวชโอเอซิส", class:"Healer", hp:2916, atk:680, def:292, skill:"Cleanse L3" }
  ],
  429: [ // ทะเลทรายวิญญาณ
    { name:"โกเลมทรายเพลิง", class:"Tank", hp:4896, atk:539, def:490, skill:"AOE Defense Buff L3" },
    { name:"อัศวินหุ่นทรายศักดิ์สิทธิ์", class:"Berserk", hp:3917, atk:1077, def:343, skill:"Berserk Mode L3" },
    { name:"นักธนูพายุทราย", class:"Rogue", hp:2840, atk:1567, def:245, skill:"Bomb L3" },
    { name:"เทพีแห่งโอเอซิส", class:"Healer", hp:2938, atk:686, def:294, skill:"Heal L3" }
  ],
  430: [ // ทะเลทรายวิญญาณ
    { name:"ฟาโรห์ผู้คืนชีพ", hp:9373, atk:1677, def:740, skill:"Berserk Mode L3" },
    { name:"องครักษ์มัมมี่นิรันดร์", hp:4255, atk:1135, def:425, skill:"Double Strike L3" },
    { name:"นักบวชแห่งสุสานทอง", hp:3404, atk:794, def:340, skill:"Cleanse L3" }
  ],
  431: [ // หนองบึงพิษ
    { name:"ยักษ์หนองบึง", class:"Tank", hp:4970, atk:547, def:497, skill:"Defense Buff L3" },
    { name:"กบยักษ์พิษ", class:"Warrior", hp:3728, atk:994, def:373, skill:"Double Strike L3" },
    { name:"แม่มดหนองน้ำ", class:"Mage", hp:2734, atk:1491, def:249, skill:"AOE Attack L3" },
    { name:"หมอยาสมุนไพรพิษ", class:"Healer", hp:2982, atk:696, def:298, skill:"Heal L3" }
  ],
  432: [ // หนองบึงพิษ
    { name:"เต่ายักษ์เกราะพิษ", class:"Tank", hp:5007, atk:551, def:501, skill:"Defense Buff L3" },
    { name:"จระเข้เพชฌฆาต", class:"Berserk", hp:4006, atk:1102, def:351, skill:"Berserk Mode L3" },
    { name:"งูเห่ายักษ์แว่นทอง", class:"Rogue", hp:2904, atk:1602, def:250, skill:"Piercing Shot L3" },
    { name:"นักบวชบึงมืด", class:"Healer", hp:3004, atk:701, def:300, skill:"AOE Heal L3" }
  ],
  433: [ // หนองบึงพิษ
    { name:"ฮิปโปยักษ์พิษบึง", class:"Tank", hp:5045, atk:555, def:505, skill:"Defense Buff L3" },
    { name:"นาคาพิษหนองน้ำ", class:"Warrior", hp:3784, atk:1009, def:378, skill:"Power Strike L3" },
    { name:"แม่มดสะกดวิญญาณ", class:"CC", hp:2775, atk:1211, def:303, skill:"AOE Silence L3" },
    { name:"นักพรตดอกบัวพิษ", class:"Healer", hp:3027, atk:706, def:303, skill:"Cleanse L3" }
  ],
  434: [ // หนองบึงพิษ
    { name:"ไฮดร้าพิษน้อย", class:"Tank", hp:5083, atk:559, def:508, skill:"Defense Buff L3" },
    { name:"อสูรบึงเน่าเปื่อย", class:"Berserk", hp:4066, atk:1118, def:356, skill:"Berserk Mode L3" },
    { name:"นักฆ่าพรางตัวในหมอกพิษ", class:"Rogue", hp:2948, atk:1627, def:254, skill:"Bomb L3" },
    { name:"เทพีแห่งหนองน้ำ", class:"Healer", hp:3050, atk:712, def:305, skill:"Heal L3" }
  ],
  435: [ // หนองบึงพิษ
    { name:"เจ้าแห่งหนองบึงมรณะ", hp:9730, atk:1741, def:768, skill:"AOE Attack L3" },
    { name:"ไฮดร้าพิษสามหัว", hp:4417, atk:1178, def:442, skill:"Double Strike L3" },
    { name:"แม่มดใหญ่แห่งบึงดำ", hp:3533, atk:824, def:353, skill:"Cleanse L3" }
  ],
  436: [ // ภูเขาไฟอสูร
    { name:"ยักษ์หินลาวา", class:"Tank", hp:5159, atk:568, def:516, skill:"AOE Defense Buff L3" },
    { name:"อสูรเพลิงกรงเล็บ", class:"Warrior", hp:3870, atk:1032, def:387, skill:"Double Strike L3" },
    { name:"จอมเวทเปลวไฟ", class:"Mage", hp:2838, atk:1548, def:258, skill:"Burn L3" },
    { name:"นักบวชแห่งเถ้าถ่าน", class:"Healer", hp:3096, atk:722, def:310, skill:"Heal L3" }
  ],
  437: [ // ภูเขาไฟอสูร
    { name:"ซาลาแมนเดอร์ยักษ์", class:"Tank", hp:5198, atk:572, def:520, skill:"AOE Defense Buff L3" },
    { name:"มารเพลิงบ้าคลั่ง", class:"Berserk", hp:4158, atk:1144, def:364, skill:"Berserk Mode L3" },
    { name:"นักฆ่าเงาลาวา", class:"Rogue", hp:3015, atk:1663, def:260, skill:"Piercing Shot L3" },
    { name:"หมอผีแห่งภูเขาไฟ", class:"Healer", hp:3119, atk:728, def:312, skill:"AOE Heal L3" }
  ],
  438: [ // ภูเขาไฟอสูร
    { name:"โกเลมลาวาไหลนอง", class:"Tank", hp:5237, atk:576, def:524, skill:"AOE Defense Buff L3" },
    { name:"อัศวินเกราะเพลิง", class:"Warrior", hp:3928, atk:1047, def:393, skill:"Power Strike L3" },
    { name:"จอมเวทสะกดไฟ", class:"CC", hp:2880, atk:1257, def:314, skill:"Silence L3" },
    { name:"เทพีแห่งเถ้าธุลี", class:"Healer", hp:3142, atk:733, def:314, skill:"Cleanse L3" }
  ],
  439: [ // ภูเขาไฟอสูร
    { name:"ฟีนิกซ์ดำผู้ล่มสลาย", class:"Tank", hp:5276, atk:580, def:528, skill:"AOE Defense Buff L3" },
    { name:"ดราก้อนเพลิงน้อย", class:"Berserk", hp:4221, atk:1161, def:369, skill:"Berserk Mode L3" },
    { name:"นักธนูอัคคี", class:"Rogue", hp:3060, atk:1688, def:264, skill:"Bomb L3" },
    { name:"นักบวชศักดิ์สิทธิ์แห่งไฟ", class:"Healer", hp:3166, atk:739, def:317, skill:"Heal L3" }
  ],
  440: [ // ภูเขาไฟอสูร
    { name:"เจ้าภูเขาไฟปีศาจ", hp:10100, atk:1807, def:797, skill:"Berserk Mode L3" },
    { name:"ซาลาแมนเดอร์ราชันเพลิง", hp:4585, atk:1223, def:458, skill:"Double Strike L3" },
    { name:"นักบวชแห่งลาวาศักดิ์สิทธิ์", hp:3668, atk:856, def:367, skill:"Cleanse L3" }
  ],
  441: [ // ธารน้ำแข็งนิรันดร์
    { name:"โยติสหิมะ", class:"Tank", hp:5356, atk:589, def:536, skill:"Defense Buff L3" },
    { name:"หมาป่าน้ำแข็ง", class:"Warrior", hp:4017, atk:1071, def:402, skill:"Double Strike L3" },
    { name:"แม่มดน้ำแข็ง", class:"Mage", hp:2946, atk:1607, def:268, skill:"AOE Attack L3" },
    { name:"นักบวชแห่งหิมะ", class:"Healer", hp:3213, atk:750, def:321, skill:"Heal L3" }
  ],
  442: [ // ธารน้ำแข็งนิรันดร์
    { name:"ยักษ์น้ำแข็งพิทักษ์", class:"Tank", hp:5396, atk:594, def:540, skill:"Defense Buff L3" },
    { name:"หมีขาวเพชฌฆาต", class:"Berserk", hp:4317, atk:1187, def:378, skill:"Berserk Mode L3" },
    { name:"นักฆ่าเงาหิมะ", class:"Rogue", hp:3130, atk:1727, def:270, skill:"Piercing Shot L3" },
    { name:"หมอผีธารน้ำแข็ง", class:"Healer", hp:3238, atk:755, def:324, skill:"AOE Heal L3" }
  ],
  443: [ // ธารน้ำแข็งนิรันดร์
    { name:"โกเลมน้ำแข็งยักษ์", class:"Tank", hp:5436, atk:598, def:544, skill:"Defense Buff L3" },
    { name:"อัศวินเกราะน้ำแข็ง", class:"Warrior", hp:4077, atk:1087, def:408, skill:"Power Strike L3" },
    { name:"จอมเวทสะกดหนาว", class:"CC", hp:2990, atk:1305, def:326, skill:"Charm L3" },
    { name:"เทพีแห่งลมหนาว", class:"Healer", hp:3262, atk:761, def:326, skill:"Cleanse L3" }
  ],
  444: [ // ธารน้ำแข็งนิรันดร์
    { name:"มังกรน้ำแข็งน้อย", class:"Tank", hp:5477, atk:602, def:548, skill:"Defense Buff L3" },
    { name:"ยักษ์หิมะจอมพลัง", class:"Berserk", hp:4382, atk:1205, def:383, skill:"Berserk Mode L3" },
    { name:"นักธนูพายุหิมะ", class:"Rogue", hp:3177, atk:1753, def:274, skill:"Bomb L3" },
    { name:"นักบวชแห่งขั้วโลก", class:"Healer", hp:3286, atk:767, def:329, skill:"Heal L3" }
  ],
  445: [ // ธารน้ำแข็งนิรันดร์
    { name:"ราชินีน้ำแข็งนิรันดร์", hp:10485, atk:1876, def:828, skill:"AOE Attack L3" },
    { name:"โยติสหิมะจอมพิโรธ", hp:4759, atk:1269, def:476, skill:"Double Strike L3" },
    { name:"นักบวชแห่งความหนาวเหน็บ", hp:3808, atk:888, def:381, skill:"Cleanse L3" }
  ],
  446: [ // นครใต้พิภพ
    { name:"อสูรถ้ำลึก", class:"Tank", hp:5560, atk:612, def:556, skill:"AOE Defense Buff L3" },
    { name:"นักรบเงาใต้ดิน", class:"Warrior", hp:4170, atk:1112, def:417, skill:"Double Strike L3" },
    { name:"จอมเวทมืดใต้พิภพ", class:"Mage", hp:3058, atk:1668, def:278, skill:"Burn L3" },
    { name:"นักบวชแห่งความมืด", class:"Healer", hp:3336, atk:778, def:334, skill:"Heal L3" }
  ],
  447: [ // นครใต้พิภพ
    { name:"ดาร์กเอลฟ์พิทักษ์", class:"Tank", hp:5601, atk:616, def:560, skill:"AOE Defense Buff L3" },
    { name:"ดาร์กเอลฟ์นักฆ่า", class:"Berserk", hp:4481, atk:1232, def:392, skill:"Berserk Mode L3" },
    { name:"ดาร์กเอลฟ์นักธนู", class:"Rogue", hp:3249, atk:1792, def:280, skill:"Piercing Shot L3" },
    { name:"ดาร์กเอลฟ์นักบวช", class:"Healer", hp:3361, atk:784, def:336, skill:"AOE Heal L3" }
  ],
  448: [ // นครใต้พิภพ
    { name:"แมงมุมยักษ์ราชินี", class:"Tank", hp:5643, atk:621, def:564, skill:"AOE Defense Buff L3" },
    { name:"อัศวินใยดำ", class:"Warrior", hp:4232, atk:1129, def:423, skill:"Power Strike L3" },
    { name:"แม่มดใยพิษสะกด", class:"CC", hp:3104, atk:1354, def:339, skill:"AOE Stun L3" },
    { name:"นักพรตใต้พิภพ", class:"Healer", hp:3386, atk:790, def:339, skill:"Cleanse L3" }
  ],
  449: [ // นครใต้พิภพ
    { name:"บีฮีมอธถ้ำลึก", class:"Tank", hp:5686, atk:625, def:569, skill:"AOE Defense Buff L3" },
    { name:"โกเลมหินใต้พิภพ", class:"Berserk", hp:4549, atk:1251, def:398, skill:"Berserk Mode L3" },
    { name:"นักฆ่าเงาไร้แสง", class:"Rogue", hp:3298, atk:1819, def:284, skill:"Bomb L3" },
    { name:"เทพีแห่งนครมืด", class:"Healer", hp:3411, atk:796, def:341, skill:"Heal L3" }
  ],
  450: [ // นครใต้พิภพ
    { name:"จักรพรรดินครใต้พิภพ", hp:10884, atk:1948, def:859, skill:"Berserk Mode L3" },
    { name:"แมงมุมราชินีมฤตยู", hp:4941, atk:1318, def:494, skill:"Double Strike L3" },
    { name:"นักบวชแห่งรัตติกาลนิรันดร์", hp:3953, atk:922, def:395, skill:"Cleanse L3" }
  ],
  451: [ // สวนสวรรค์ร้าง
    { name:"ผู้พิทักษ์สวนศักดิ์สิทธิ์", class:"Tank", hp:5771, atk:635, def:577, skill:"Defense Buff L3" },
    { name:"อัศวินปีกขาวเสื่อมสลาย", class:"Warrior", hp:4328, atk:1154, def:433, skill:"Double Strike L3" },
    { name:"นางฟ้าจอมเวทเศร้าหมอง", class:"Mage", hp:3174, atk:1731, def:289, skill:"AOE Attack L3" },
    { name:"นักบวชแห่งสวรรค์ร้าง", class:"Healer", hp:3463, atk:808, def:346, skill:"Heal L3" }
  ],
  452: [ // สวนสวรรค์ร้าง
    { name:"ต้นไม้ยักษ์วิญญาณ", class:"Tank", hp:5815, atk:640, def:581, skill:"Defense Buff L3" },
    { name:"กริฟฟินคลั่ง", class:"Berserk", hp:4652, atk:1279, def:407, skill:"Berserk Mode L3" },
    { name:"นักฆ่าปีกเงา", class:"Rogue", hp:3372, atk:1861, def:291, skill:"Piercing Shot L3" },
    { name:"เทพธิดาน้ำตา", class:"Healer", hp:3489, atk:814, def:349, skill:"AOE Heal L3" }
  ],
  453: [ // สวนสวรรค์ร้าง
    { name:"โกเลมไม้ศักดิ์สิทธิ์", class:"Tank", hp:5858, atk:644, def:586, skill:"Defense Buff L3" },
    { name:"อัศวินแสงเสื่อมทราม", class:"Warrior", hp:4394, atk:1172, def:439, skill:"Power Strike L3" },
    { name:"นางฟ้าสะกดวิญญาณ", class:"CC", hp:3222, atk:1406, def:351, skill:"Stun L3" },
    { name:"มหาปุโรหิตแห่งเอเดน", class:"Healer", hp:3515, atk:820, def:351, skill:"Cleanse L3" }
  ],
  454: [ // สวนสวรรค์ร้าง
    { name:"ยูนิคอร์นดำผู้แปดเปื้อน", class:"Tank", hp:5902, atk:649, def:590, skill:"Defense Buff L3" },
    { name:"เพกาซัสเพลิงพิโรธ", class:"Berserk", hp:4722, atk:1298, def:413, skill:"Berserk Mode L3" },
    { name:"นักธนูแสงจันทร์", class:"Rogue", hp:3423, atk:1889, def:295, skill:"Bomb L3" },
    { name:"อาร์คแองเจิลผู้เศร้าโศก", class:"Healer", hp:3541, atk:826, def:354, skill:"Heal L3" }
  ],
  455: [ // สวนสวรรค์ร้าง
    { name:"เทพผู้ล่มสลายแห่งเอเดน", hp:11298, atk:2022, def:892, skill:"AOE Attack L3" },
    { name:"อัศวินปีกดำไร้ศรัทธา", hp:5129, atk:1368, def:513, skill:"Double Strike L3" },
    { name:"มหาปุโรหิตผู้ถูกสาป", hp:4103, atk:957, def:410, skill:"Cleanse L3" }
  ],
  456: [ // หุบผาสายฟ้า
    { name:"นกอินทรีสายฟ้า", class:"Tank", hp:5991, atk:659, def:599, skill:"AOE Defense Buff L3" },
    { name:"นักรบเมฆพายุ", class:"Warrior", hp:4493, atk:1198, def:449, skill:"Double Strike L3" },
    { name:"จอมเวทสายฟ้า", class:"Mage", hp:3295, atk:1797, def:300, skill:"Burn L3" },
    { name:"นักบวชแห่งเมฆา", class:"Healer", hp:3595, atk:839, def:359, skill:"Heal L3" }
  ],
  457: [ // หุบผาสายฟ้า
    { name:"ยักษ์ฟ้าคะนอง", class:"Tank", hp:6036, atk:664, def:604, skill:"AOE Defense Buff L3" },
    { name:"ไซคลอปส์สายฟ้า", class:"Berserk", hp:4829, atk:1328, def:423, skill:"Berserk Mode L3" },
    { name:"นักฆ่าเงาพายุ", class:"Rogue", hp:3501, atk:1931, def:302, skill:"Piercing Shot L3" },
    { name:"หมอผีแห่งลมกรด", class:"Healer", hp:3622, atk:845, def:362, skill:"AOE Heal L3" }
  ],
  458: [ // หุบผาสายฟ้า
    { name:"โกเลมหินสายฟ้า", class:"Tank", hp:6081, atk:669, def:608, skill:"AOE Defense Buff L3" },
    { name:"อัศวินเกราะทองแดง", class:"Warrior", hp:4561, atk:1216, def:456, skill:"Power Strike L3" },
    { name:"จอมเวทสะกดฟ้าร้อง", class:"CC", hp:3345, atk:1459, def:365, skill:"AOE Silence L3" },
    { name:"เทพีแห่งสายลม", class:"Healer", hp:3649, atk:851, def:365, skill:"Cleanse L3" }
  ],
  459: [ // หุบผาสายฟ้า
    { name:"ไทฟูนอสูรจอมพิโรธ", class:"Tank", hp:6127, atk:674, def:613, skill:"AOE Defense Buff L3" },
    { name:"การ์กอยล์สายฟ้า", class:"Berserk", hp:4901, atk:1348, def:429, skill:"Berserk Mode L3" },
    { name:"นักธนูจอมพายุ", class:"Rogue", hp:3553, atk:1961, def:306, skill:"Bomb L3" },
    { name:"นักบวชแห่งเมฆพิโรธ", class:"Healer", hp:3676, atk:858, def:368, skill:"Heal L3" }
  ],
  460: [ // หุบผาสายฟ้า
    { name:"จ้าวหุบผาสายฟ้า", hp:11728, atk:2099, def:926, skill:"Berserk Mode L3" },
    { name:"ไซคลอปส์อสุนีบาต", hp:5324, atk:1420, def:532, skill:"Double Strike L3" },
    { name:"นักบวชแห่งพายุนิรันดร์", hp:4259, atk:994, def:426, skill:"Cleanse L3" }
  ],
  461: [ // ป่าต้องคำสาป
    { name:"หมีเงาต้องสาป", class:"Tank", hp:6219, atk:684, def:622, skill:"Defense Buff L3" },
    { name:"หมาป่าวิญญาณ", class:"Warrior", hp:4664, atk:1244, def:466, skill:"Double Strike L3" },
    { name:"แม่มดป่าต้องสาป", class:"Mage", hp:3420, atk:1866, def:311, skill:"AOE Attack L3" },
    { name:"นักพรตต้นไม้ผุ", class:"Healer", hp:3731, atk:871, def:373, skill:"Heal L3" }
  ],
  462: [ // ป่าต้องคำสาป
    { name:"เอนท์ดำผู้เสื่อมทราม", class:"Tank", hp:6266, atk:689, def:627, skill:"Defense Buff L3" },
    { name:"หมาป่าเลือดสาป", class:"Berserk", hp:5012, atk:1378, def:439, skill:"Berserk Mode L3" },
    { name:"นักฆ่าเงาในป่าลึก", class:"Rogue", hp:3634, atk:2005, def:313, skill:"Piercing Shot L3" },
    { name:"หมอผีรากไม้ดำ", class:"Healer", hp:3759, atk:877, def:376, skill:"AOE Heal L3" }
  ],
  463: [ // ป่าต้องคำสาป
    { name:"โกเลมไม้ผุพัง", class:"Tank", hp:6313, atk:694, def:631, skill:"Defense Buff L3" },
    { name:"อัศวินไม้เลื้อยรัดกาย", class:"Warrior", hp:4734, atk:1263, def:473, skill:"Power Strike L3" },
    { name:"แม่มดสะกดวิญญาณป่า", class:"CC", hp:3472, atk:1515, def:379, skill:"Silence L3" },
    { name:"นักบวชป่าศักดิ์สิทธิ์เสื่อมสลาย", class:"Healer", hp:3788, atk:884, def:379, skill:"Cleanse L3" }
  ],
  464: [ // ป่าต้องคำสาป
    { name:"ทรีเอนท์เก่าแก่ผู้พิโรธ", class:"Tank", hp:6360, atk:700, def:636, skill:"Defense Buff L3" },
    { name:"หมีเงายักษ์", class:"Berserk", hp:5088, atk:1399, def:445, skill:"Berserk Mode L3" },
    { name:"นักธนูใบไม้พิษ", class:"Rogue", hp:3689, atk:2035, def:318, skill:"Bomb L3" },
    { name:"เทพีแห่งป่าร้าง", class:"Healer", hp:3816, atk:890, def:382, skill:"Heal L3" }
  ],
  465: [ // ป่าต้องคำสาป
    { name:"เจ้าป่าต้องคำสาป", hp:12174, atk:2179, def:961, skill:"AOE Attack L3" },
    { name:"หมาป่าเงาจอมพิโรธ", hp:5527, atk:1474, def:553, skill:"Double Strike L3" },
    { name:"แม่มดใหญ่แห่งรากดำ", hp:4421, atk:1032, def:442, skill:"Cleanse L3" }
  ],
  466: [ // วิหารจันทร์เสี้ยว
    { name:"องครักษ์วิหารจันทร์", class:"Tank", hp:6456, atk:710, def:646, skill:"AOE Defense Buff L3" },
    { name:"นักรบแสงจันทร์", class:"Warrior", hp:4842, atk:1291, def:484, skill:"Double Strike L3" },
    { name:"จอมเวทราตรี", class:"Mage", hp:3551, atk:1937, def:323, skill:"Burn L3" },
    { name:"นักบวชแห่งจันทร์เสี้ยว", class:"Healer", hp:3873, atk:904, def:387, skill:"Heal L3" }
  ],
  467: [ // วิหารจันทร์เสี้ยว
    { name:"รูปปั้นหินเฝ้าวิหาร", class:"Tank", hp:6504, atk:715, def:650, skill:"AOE Defense Buff L3" },
    { name:"นักฆ่าเงาจันทรา", class:"Berserk", hp:5203, atk:1431, def:455, skill:"Berserk Mode L3" },
    { name:"นักธนูแสงเงิน", class:"Rogue", hp:3772, atk:2081, def:325, skill:"Piercing Shot L3" },
    { name:"หมอผีแห่งราตรีกาล", class:"Healer", hp:3902, atk:911, def:390, skill:"AOE Heal L3" }
  ],
  468: [ // วิหารจันทร์เสี้ยว
    { name:"โกเลมหินวิหารโบราณ", class:"Tank", hp:6553, atk:721, def:655, skill:"AOE Defense Buff L3" },
    { name:"อัศวินเกราะเงิน", class:"Warrior", hp:4915, atk:1311, def:491, skill:"Power Strike L3" },
    { name:"แม่มดจันทร์สะกดจิต", class:"CC", hp:3604, atk:1573, def:393, skill:"Charm L3" },
    { name:"มหาปุโรหิตแห่งจันทรา", class:"Healer", hp:3932, atk:917, def:393, skill:"Cleanse L3" }
  ],
  469: [ // วิหารจันทร์เสี้ยว
    { name:"หมาป่าจันทร์เพ็ญ", class:"Tank", hp:6602, atk:726, def:660, skill:"AOE Defense Buff L3" },
    { name:"อัศวินดำแห่งราตรีกาล", class:"Berserk", hp:5282, atk:1452, def:462, skill:"Berserk Mode L3" },
    { name:"นักฆ่าเงาไร้เสียง", class:"Rogue", hp:3829, atk:2113, def:330, skill:"Bomb L3" },
    { name:"เทพีแห่งแสงจันทร์", class:"Healer", hp:3961, atk:924, def:396, skill:"Heal L3" }
  ],
  470: [ // วิหารจันทร์เสี้ยว
    { name:"มหาปุโรหิตแห่งจันทร์เสี้ยว", hp:12638, atk:2262, def:998, skill:"Berserk Mode L3" },
    { name:"องครักษ์เงาจันทรา", hp:5737, atk:1530, def:574, skill:"Double Strike L3" },
    { name:"นักฆ่าเงาราชินีราตรี", hp:4590, atk:1071, def:459, skill:"Cleanse L3" }
  ],
  471: [ // เกาะร้างกลางทะเลเลือด
    { name:"โจรสลัดผีดิบ", class:"Tank", hp:6701, atk:737, def:670, skill:"Defense Buff L3" },
    { name:"นักรบทะเลเลือด", class:"Warrior", hp:5026, atk:1340, def:503, skill:"Double Strike L3" },
    { name:"จอมเวทคลื่นเลือด", class:"Mage", hp:3686, atk:2010, def:335, skill:"AOE Attack L3" },
    { name:"หมอเรือผีสิง", class:"Healer", hp:4021, atk:938, def:402, skill:"Heal L3" }
  ],
  472: [ // เกาะร้างกลางทะเลเลือด
    { name:"ครีเจอร์ทะเลลึกยักษ์", class:"Tank", hp:6752, atk:743, def:675, skill:"Defense Buff L3" },
    { name:"ฉลามปีศาจ", class:"Berserk", hp:5401, atk:1485, def:473, skill:"Berserk Mode L3" },
    { name:"นักฆ่าใต้คลื่นเลือด", class:"Rogue", hp:3916, atk:2161, def:338, skill:"Piercing Shot L3" },
    { name:"นักบวชเรืออับปาง", class:"Healer", hp:4051, atk:945, def:405, skill:"AOE Heal L3" }
  ],
  473: [ // เกาะร้างกลางทะเลเลือด
    { name:"โกเลมปะการังดำ", class:"Tank", hp:6802, atk:748, def:680, skill:"Defense Buff L3" },
    { name:"อัศวินเรือผี", class:"Warrior", hp:5102, atk:1360, def:510, skill:"Power Strike L3" },
    { name:"เงือกสะกดจิตมรณะ", class:"CC", hp:3741, atk:1633, def:408, skill:"AOE Stun L3" },
    { name:"เทพีแห่งเกาะร้าง", class:"Healer", hp:4081, atk:952, def:408, skill:"Cleanse L3" }
  ],
  474: [ // เกาะร้างกลางทะเลเลือด
    { name:"คราเคนน้อยแห่งทะเลเลือด", class:"Tank", hp:6853, atk:754, def:685, skill:"Defense Buff L3" },
    { name:"กัปตันผีดิบไร้หัว", class:"Berserk", hp:5483, atk:1508, def:480, skill:"Berserk Mode L3" },
    { name:"นักฆ่าใต้เงาคลื่น", class:"Rogue", hp:3975, atk:2193, def:343, skill:"Bomb L3" },
    { name:"นักบวชแห่งวิญญาณเรืออับปาง", class:"Healer", hp:4112, atk:959, def:411, skill:"Heal L3" }
  ],
  475: [ // เกาะร้างกลางทะเลเลือด
    { name:"กัปตันผีแห่งทะเลเลือด", hp:13119, atk:2348, def:1036, skill:"AOE Attack L3" },
    { name:"คราเคนพิฆาต", hp:5955, atk:1588, def:596, skill:"Double Strike L3" },
    { name:"เงือกราชินีมรณะ", hp:4764, atk:1112, def:476, skill:"Cleanse L3" }
  ],
  476: [ // ดงเห็ดพิษ
    { name:"ก้อนเห็ดยักษ์พิษ", class:"Tank", hp:6956, atk:765, def:696, skill:"AOE Defense Buff L3" },
    { name:"สปอร์แมงป่องพิษ", class:"Warrior", hp:5217, atk:1391, def:522, skill:"Double Strike L3" },
    { name:"แม่มดเชื้อรา", class:"Mage", hp:3826, atk:2087, def:348, skill:"Burn L3" },
    { name:"หมอยาเชื้อราศักดิ์สิทธิ์", class:"Healer", hp:4174, atk:974, def:417, skill:"Heal L3" }
  ],
  477: [ // ดงเห็ดพิษ
    { name:"ยักษ์เห็ดเรืองแสง", class:"Tank", hp:7009, atk:771, def:701, skill:"AOE Defense Buff L3" },
    { name:"แมลงยักษ์พิษร้าย", class:"Berserk", hp:5607, atk:1542, def:491, skill:"Berserk Mode L3" },
    { name:"นักฆ่าในหมอกสปอร์", class:"Rogue", hp:4065, atk:2243, def:350, skill:"Piercing Shot L3" },
    { name:"นักพรตดอกเห็ดบุญ", class:"Healer", hp:4205, atk:981, def:421, skill:"AOE Heal L3" }
  ],
  478: [ // ดงเห็ดพิษ
    { name:"โกเลมเชื้อราดำ", class:"Tank", hp:7061, atk:777, def:706, skill:"AOE Defense Buff L3" },
    { name:"อัศวินเกราะเห็ดพิษ", class:"Warrior", hp:5296, atk:1412, def:530, skill:"Power Strike L3" },
    { name:"แม่มดสะกดสปอร์มึนเมา", class:"CC", hp:3884, atk:1695, def:424, skill:"Stun L3" },
    { name:"เทพีแห่งเห็ดวิเศษ", class:"Healer", hp:4237, atk:989, def:424, skill:"Cleanse L3" }
  ],
  479: [ // ดงเห็ดพิษ
    { name:"ไฮดร้าเชื้อราพิษ", class:"Tank", hp:7114, atk:783, def:711, skill:"AOE Defense Buff L3" },
    { name:"อสูรสปอร์ระเบิด", class:"Berserk", hp:5691, atk:1565, def:498, skill:"Berserk Mode L3" },
    { name:"นักธนูลูกดอกพิษ", class:"Rogue", hp:4126, atk:2277, def:356, skill:"Bomb L3" },
    { name:"นักบวชแห่งป่าเห็ดต้องห้าม", class:"Healer", hp:4268, atk:996, def:427, skill:"Heal L3" }
  ],
  480: [ // ดงเห็ดพิษ
    { name:"เจ้าป่าเห็ดพิษมรณะ", hp:13618, atk:2437, def:1075, skill:"Berserk Mode L3" },
    { name:"ไฮดร้าสปอร์พิฆาต", hp:6182, atk:1649, def:618, skill:"Double Strike L3" },
    { name:"แม่มดใหญ่แห่งเชื้อราดำ", hp:4946, atk:1154, def:495, skill:"Cleanse L3" }
  ],
  481: [ // ป้อมปราการเหล็กกล้า
    { name:"ทหารเหล็กยาม", class:"Tank", hp:7221, atk:794, def:722, skill:"Defense Buff L3" },
    { name:"นักรบเกราะเหล็ก", class:"Warrior", hp:5416, atk:1444, def:542, skill:"Double Strike L3" },
    { name:"วิศวกรเวทมนตร์", class:"Mage", hp:3972, atk:2166, def:361, skill:"AOE Attack L3" },
    { name:"นักบวชสนามรบ", class:"Healer", hp:4333, atk:1011, def:433, skill:"Heal L3" }
  ],
  482: [ // ป้อมปราการเหล็กกล้า
    { name:"โกเลมเหล็กกล้า", class:"Tank", hp:7275, atk:800, def:728, skill:"Defense Buff L3" },
    { name:"อัศวินเครื่องจักรบ้าคลั่ง", class:"Berserk", hp:5820, atk:1601, def:509, skill:"Berserk Mode L3" },
    { name:"นักฆ่าเงาป้อมปราการ", class:"Rogue", hp:4220, atk:2328, def:364, skill:"Piercing Shot L3" },
    { name:"หมอสนามเหล็กกล้า", class:"Healer", hp:4365, atk:1019, def:437, skill:"AOE Heal L3" }
  ],
  483: [ // ป้อมปราการเหล็กกล้า
    { name:"ไททันเหล็กยักษ์", class:"Tank", hp:7330, atk:806, def:733, skill:"Defense Buff L3" },
    { name:"อัศวินเกราะเพชร", class:"Warrior", hp:5497, atk:1466, def:550, skill:"Power Strike L3" },
    { name:"จอมเวทสะกดโลหะ", class:"CC", hp:4031, atk:1759, def:440, skill:"AOE Silence L3" },
    { name:"เทพีแห่งป้อมปราการ", class:"Healer", hp:4398, atk:1026, def:440, skill:"Cleanse L3" }
  ],
  484: [ // ป้อมปราการเหล็กกล้า
    { name:"เมคาดราก้อนต้นแบบ", class:"Tank", hp:7385, atk:812, def:738, skill:"Defense Buff L3" },
    { name:"นายพลเหล็กกล้าไร้ปราณี", class:"Berserk", hp:5908, atk:1625, def:517, skill:"Berserk Mode L3" },
    { name:"นักธนูกระสุนเหล็ก", class:"Rogue", hp:4283, atk:2363, def:369, skill:"Bomb L3" },
    { name:"นักบวชผู้พิทักษ์ป้อม", class:"Healer", hp:4431, atk:1034, def:443, skill:"Heal L3" }
  ],
  485: [ // ป้อมปราการเหล็กกล้า
    { name:"จอมทัพเหล็กกล้าไร้ปราณี", hp:14137, atk:2530, def:1116, skill:"AOE Attack L3" },
    { name:"เมคาดราก้อนพิฆาต", hp:6417, atk:1711, def:642, skill:"Double Strike L3" },
    { name:"นักบวชแห่งป้อมปราการนิรันดร์", hp:5134, atk:1198, def:513, skill:"Cleanse L3" }
  ],
  486: [ // ทุ่งดอกไม้ผีสิง
    { name:"ต้นไม้ผีสิงพิทักษ์ทุ่ง", class:"Tank", hp:7496, atk:825, def:750, skill:"AOE Defense Buff L3" },
    { name:"วิญญาณดอกไม้พิโรธ", class:"Warrior", hp:5622, atk:1499, def:562, skill:"Double Strike L3" },
    { name:"แม่มดดอกไม้ราตรี", class:"Mage", hp:4123, atk:2249, def:375, skill:"Burn L3" },
    { name:"นักบวชแห่งกลีบดอกโรยรา", class:"Healer", hp:4498, atk:1049, def:450, skill:"Heal L3" }
  ],
  487: [ // ทุ่งดอกไม้ผีสิง
    { name:"หุ่นฟางผีสิง", class:"Tank", hp:7552, atk:831, def:755, skill:"AOE Defense Buff L3" },
    { name:"ผีเสื้อยักษ์พิษ", class:"Berserk", hp:6042, atk:1662, def:529, skill:"Berserk Mode L3" },
    { name:"นักฆ่าในทุ่งหมอก", class:"Rogue", hp:4380, atk:2417, def:378, skill:"Piercing Shot L3" },
    { name:"นางไม้แห่งดอกไม้ร่วง", class:"Healer", hp:4531, atk:1057, def:453, skill:"AOE Heal L3" }
  ],
  488: [ // ทุ่งดอกไม้ผีสิง
    { name:"โกเลมดอกไม้ต้องสาป", class:"Tank", hp:7609, atk:837, def:761, skill:"AOE Defense Buff L3" },
    { name:"อัศวินเกราะกลีบกุหลาบดำ", class:"Warrior", hp:5707, atk:1522, def:571, skill:"Power Strike L3" },
    { name:"แม่มดสะกดกลิ่นหอมมรณะ", class:"CC", hp:4185, atk:1826, def:457, skill:"Silence L3" },
    { name:"เทพีแห่งทุ่งดอกไม้ร้าง", class:"Healer", hp:4565, atk:1065, def:457, skill:"Cleanse L3" }
  ],
  489: [ // ทุ่งดอกไม้ผีสิง
    { name:"ไฮดร้าเถาวัลย์ผีสิง", class:"Tank", hp:7666, atk:843, def:767, skill:"AOE Defense Buff L3" },
    { name:"อสูรดอกไม้เลือด", class:"Berserk", hp:6133, atk:1687, def:537, skill:"Berserk Mode L3" },
    { name:"นักธนูหนามพิษ", class:"Rogue", hp:4446, atk:2453, def:383, skill:"Bomb L3" },
    { name:"นักบวชแห่งฤดูใบไม้ร่วง", class:"Healer", hp:4600, atk:1073, def:460, skill:"Heal L3" }
  ],
  490: [ // ทุ่งดอกไม้ผีสิง
    { name:"เจ้าแห่งทุ่งดอกไม้ผีสิง", hp:14675, atk:2626, def:1159, skill:"Berserk Mode L3" },
    { name:"วิญญาณกุหลาบดำมรณะ", hp:6662, atk:1776, def:666, skill:"Double Strike L3" },
    { name:"แม่มดใหญ่แห่งกลิ่นหอมมรณะ", hp:5329, atk:1243, def:533, skill:"Cleanse L3" }
  ],
  491: [ // หุบเขาสุริยะ
    { name:"องครักษ์สุริยะ", class:"Tank", hp:7781, atk:856, def:778, skill:"Defense Buff L3" },
    { name:"นักรบเปลวสุริยัน", class:"Warrior", hp:5836, atk:1556, def:584, skill:"Double Strike L3" },
    { name:"จอมเวทแสงอาทิตย์", class:"Mage", hp:4280, atk:2334, def:389, skill:"AOE Attack L3" },
    { name:"นักบวชแห่งรุ่งอรุณ", class:"Healer", hp:4669, atk:1089, def:467, skill:"Heal L3" }
  ],
  492: [ // หุบเขาสุริยะ
    { name:"ฟีนิกซ์ทองคำน้อย", class:"Tank", hp:7840, atk:862, def:784, skill:"Defense Buff L3" },
    { name:"สิงโตเพลิงสุริยะ", class:"Berserk", hp:6272, atk:1725, def:549, skill:"Berserk Mode L3" },
    { name:"นักฆ่าเงาแดด", class:"Rogue", hp:4547, atk:2509, def:392, skill:"Piercing Shot L3" },
    { name:"มหาปุโรหิตแห่งสุริยะ", class:"Healer", hp:4704, atk:1098, def:470, skill:"AOE Heal L3" }
  ],
  493: [ // หุบเขาสุริยะ
    { name:"โกเลมทองคำศักดิ์สิทธิ์", class:"Tank", hp:7899, atk:869, def:790, skill:"Defense Buff L3" },
    { name:"อัศวินเกราะสุริยะ", class:"Warrior", hp:5924, atk:1580, def:592, skill:"Power Strike L3" },
    { name:"จอมเวทสะกดแสงจ้า", class:"CC", hp:4344, atk:1896, def:474, skill:"Charm L3" },
    { name:"เทพีแห่งอรุณรุ่ง", class:"Healer", hp:4739, atk:1106, def:474, skill:"Cleanse L3" }
  ],
  494: [ // หุบเขาสุริยะ
    { name:"ไทแทนสุริยะยักษ์", class:"Tank", hp:7958, atk:875, def:796, skill:"Defense Buff L3" },
    { name:"ดราก้อนทองคำผู้พิทักษ์", class:"Berserk", hp:6366, atk:1751, def:557, skill:"Berserk Mode L3" },
    { name:"นักธนูแสงทอง", class:"Rogue", hp:4616, atk:2547, def:398, skill:"Bomb L3" },
    { name:"นักบวชสูงสุดแห่งสุริยัน", class:"Healer", hp:4775, atk:1114, def:477, skill:"Heal L3" }
  ],
  495: [ // หุบเขาสุริยะ
    { name:"ราชันสุริยะทองคำ", hp:15233, atk:2726, def:1203, skill:"AOE Attack L3" },
    { name:"ฟีนิกซ์เพลิงสุริยัน", hp:6915, atk:1844, def:692, skill:"Double Strike L3" },
    { name:"มหาปุโรหิตแห่งดวงอาทิตย์", hp:5532, atk:1291, def:553, skill:"Cleanse L3" }
  ],
  496: [ // บัลลังก์เทพจุติ
    { name:"องครักษ์เทพจุติ", class:"Tank", hp:8078, atk:889, def:808, skill:"AOE Defense Buff L3" },
    { name:"นักรบเทพผู้ล่มสลาย", class:"Warrior", hp:6058, atk:1616, def:606, skill:"Double Strike L3" },
    { name:"จอมเวทแห่งบัลลังก์", class:"Mage", hp:4443, atk:2423, def:404, skill:"Burn L3" },
    { name:"นักบวชสูงสุดแห่งเทวสถาน", class:"Healer", hp:4847, atk:1131, def:485, skill:"Heal L3" }
  ],
  497: [ // บัลลังก์เทพจุติ
    { name:"ไททันจุติพิทักษ์บัลลังก์", class:"Tank", hp:8138, atk:895, def:814, skill:"AOE Defense Buff L3" },
    { name:"อัศวินเทพผู้พิโรธ", class:"Berserk", hp:6511, atk:1790, def:570, skill:"Berserk Mode L3" },
    { name:"นักฆ่าเงาแห่งเทวสถาน", class:"Rogue", hp:4720, atk:2604, def:407, skill:"Piercing Shot L3" },
    { name:"เทพีผู้เฝ้าบัลลังก์", class:"Healer", hp:4883, atk:1139, def:488, skill:"AOE Heal L3" }
  ],
  498: [ // บัลลังก์เทพจุติ
    { name:"โกเลมเทพศักดิ์สิทธิ์", class:"Tank", hp:8199, atk:902, def:820, skill:"AOE Defense Buff L3" },
    { name:"อาร์คแองเจิลผู้ตกสวรรค์", class:"Warrior", hp:6149, atk:1640, def:615, skill:"Power Strike L3" },
    { name:"จอมเวทสะกดมิติ", class:"CC", hp:4510, atk:1968, def:492, skill:"AOE Stun L3" },
    { name:"มหาปุโรหิตสูงสุดแห่งจุติ", class:"Healer", hp:4920, atk:1148, def:492, skill:"Cleanse L3" }
  ],
  499: [ // บัลลังก์เทพจุติ
    { name:"ไทแทนจุติจอมพลัง", class:"Tank", hp:8261, atk:909, def:826, skill:"AOE Defense Buff L3" },
    { name:"ดราก้อนเทพเจ้าจอมพิโรธ", class:"Berserk", hp:6609, atk:1817, def:578, skill:"Berserk Mode L3" },
    { name:"นักธนูแห่งวันสิ้นโลก", class:"Rogue", hp:4791, atk:2643, def:413, skill:"Bomb L3" },
    { name:"เทพธิดาผู้เฝ้าประตูมิติ", class:"Healer", hp:4956, atk:1157, def:496, skill:"Heal L3" }
  ],
  500: [ // บัลลังก์เทพจุติ
    { name:"เทพจุติผู้ล่มสลาย", hp:15813, atk:2830, def:1248, skill:"Berserk Mode L3" },
    { name:"อัครเทวดาผู้ทรยศ", hp:7178, atk:1914, def:718, skill:"Double Strike L3" },
    { name:"มหาปุโรหิตแห่งวาระสุดท้าย", hp:5743, atk:1340, def:574, skill:"Cleanse L3" }
  ],
};

// ============================================================
// โหลดได้ทั้ง client (<script>, กลายเป็น global ตามเดิม) และ server
// (require('.../public/stages/n-stages')) — ใช้ STAGE ชุดเดียวกับที่ client แสดงผล
// ============================================================
if (typeof module !== "undefined" && module.exports) {
  module.exports = { STAGES };
}
