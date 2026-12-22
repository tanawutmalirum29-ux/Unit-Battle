// File: server/public/js/core/net-guard.js
// js/core/net-guard.js — เกมนี้เป็นเกมออนไลน์ ต้องเชื่อมต่อเซิร์ฟเวอร์ตลอดเวลา
// ไฟล์นี้เป็น "ด่านกลาง" จุดเดียวที่คอยเช็คว่ายังต่อเซิร์ฟเวอร์ติดอยู่ไหม ถ้าหลุดจริง
// (ไม่ใช่แค่เน็ตแกว่งแป๊บเดียว) จะขึ้นป๊อปอัพเต็มจอ "กำลังรอเชื่อมต่อ" และบล็อกการกดทุกอย่าง
// ทั้งหน้า ไม่ให้ผู้เล่นเล่นต่อด้วยข้อมูลเก่าที่ค้างอยู่ในเครื่อง (localStorage) ระหว่างออฟไลน์ได้
// เด็ดขาด — ทุกการกระทำต้องผ่านเซิร์ฟเวอร์จริงเท่านั้น
//
// ต้องโหลดไฟล์นี้เป็นสคริปต์แรกสุดของทุกหน้า (ก่อน api.js) เพื่อให้ api.js เรียก
// NetGuard.reportSuccess()/reportFailure() ได้ทันทีที่มีการยิง request ครั้งแรก

const NetGuard = (() => {
  const HEALTH_URL = "/health";
  const HEARTBEAT_MS = 4000;      // เช็คทุก 4 วิ
  const FETCH_TIMEOUT_MS = 3500;  // รอ response ไม่เกิน 3.5 วิ ต่อครั้ง
  const FAIL_THRESHOLD = 2;       // ต้องพลาดติดกัน 2 ครั้ง (หรือครบ GRACE_MS) ถึงจะถือว่าหลุดจริง
  const GRACE_MS = 5000;          // หรือพลาดต่อเนื่องเกิน 5 วิ ก็ถือว่าหลุดจริงแล้ว (กันเน็ตแกว่ง)

  let state = "online"; // "online" | "offline"
  let consecutiveFails = 0;
  let firstFailAt = 0;
  let heartbeatTimer = null;
  let overlayEl = null;
  let retryCountEl = null;
  let manualRetryInFlight = false;

  function ensureOverlay() {
    if (overlayEl) return overlayEl;
    const el = document.createElement("div");
    el.id = "net-guard-overlay";
    el.setAttribute("aria-live", "polite");
    el.style.cssText = [
      "position:fixed", "inset:0", "z-index:2147483647",
      "display:none", "align-items:center", "justify-content:center",
      "flex-direction:column", "gap:14px",
      "background:rgba(7,10,16,0.94)", "backdrop-filter:blur(3px)",
      "color:#eef1fa", "font-family:inherit", "text-align:center",
      "padding:24px", "pointer-events:auto",
    ].join(";");
    el.innerHTML = `
      <div style="width:44px;height:44px;border-radius:50%;
        border:3px solid rgba(255,255,255,.18); border-top-color:#5aa9ff;
        animation:net-guard-spin 0.9s linear infinite;"></div>
      <div style="font-size:17px;font-weight:600;">ขาดการเชื่อมต่อเซิร์ฟเวอร์</div>
      <div style="font-size:13.5px;opacity:.75;max-width:320px;line-height:1.5;">
        เกมนี้ต้องเล่นออนไลน์เท่านั้น กรุณาตรวจสอบอินเทอร์เน็ตของคุณ
        ระบบกำลังพยายามเชื่อมต่อใหม่ให้อัตโนมัติ...
      </div>
      <div id="net-guard-retry-note" style="font-size:12px;opacity:.5;"></div>
      <button id="net-guard-retry-btn" style="margin-top:6px;padding:9px 22px;border-radius:10px;
        border:1px solid rgba(255,255,255,.18); background:rgba(255,255,255,.06); color:#eef1fa;
        font-size:13.5px; cursor:pointer;">ลองใหม่ตอนนี้</button>
      <style>
        @keyframes net-guard-spin { to { transform: rotate(360deg); } }
      </style>
    `;
    document.documentElement.appendChild(el);
    overlayEl = el;
    retryCountEl = el.querySelector("#net-guard-retry-note");
    el.querySelector("#net-guard-retry-btn").addEventListener("click", () => {
      if (manualRetryInFlight) return;
      manualRetryInFlight = true;
      checkNow().finally(() => { manualRetryInFlight = false; });
    });
    return el;
  }

  function showOverlay() {
    const el = ensureOverlay();
    el.style.display = "flex";
    document.body && document.body.classList.add("net-guard-locked");
  }

  function hideOverlay() {
    if (!overlayEl) return;
    overlayEl.style.display = "none";
    document.body && document.body.classList.remove("net-guard-locked");
  }

  function goOffline() {
    if (state === "offline") return;
    state = "offline";
    showOverlay();
    window.dispatchEvent(new CustomEvent("netguard:offline"));
  }

  function goOnline() {
    const wasOffline = state === "offline";
    state = "online";
    consecutiveFails = 0;
    firstFailAt = 0;
    hideOverlay();
    if (wasOffline) window.dispatchEvent(new CustomEvent("netguard:online"));
  }

  // เรียกจากทุกจุดที่ยิง request จริงแล้ว "เชื่อมเซิร์ฟเวอร์ได้" (ได้ response กลับมา
  // ไม่ว่าจะเป็น 200 หรือ error code ก็ตาม แปลว่าเน็ต/เซิร์ฟเวอร์ยังต่อถึงกันอยู่)
  function reportSuccess() {
    goOnline();
  }

  // เรียกจากทุกจุดที่ fetch ล้มเหลวแบบ network-level (ต่อเซิร์ฟเวอร์ไม่ได้เลย)
  function reportFailure() {
    const now = Date.now();
    if (consecutiveFails === 0) firstFailAt = now;
    consecutiveFails += 1;
    const elapsed = now - firstFailAt;
    if (consecutiveFails >= FAIL_THRESHOLD || elapsed >= GRACE_MS) {
      goOffline();
    }
    if (retryCountEl) {
      retryCountEl.textContent = `พยายามเชื่อมต่อครั้งที่ ${consecutiveFails}...`;
    }
  }

  async function checkNow() {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
      const res = await fetch(HEALTH_URL, { cache: "no-store", signal: ctrl.signal });
      clearTimeout(t);
      if (res && res.ok) {
        reportSuccess();
      } else {
        reportFailure();
      }
    } catch (_err) {
      reportFailure();
    }
  }

  function startHeartbeat() {
    if (heartbeatTimer) return;
    heartbeatTimer = setInterval(checkNow, HEARTBEAT_MS);
  }

  // navigator.onLine/online-offline event ใช้เป็น "สัญญาณเสริม" เท่านั้น (บอกแค่ว่า
  // interface เน็ตของเครื่องดับ/ติด ไม่ได้แปลว่าเซิร์ฟเวอร์ต่อถึงจริงหรือเปล่า) —
  // ทุกครั้งที่ได้สัญญาณนี้ ให้เช็คจริงกับเซิร์ฟเวอร์ทันทีแทนที่จะเชื่อเลย
  window.addEventListener("offline", () => { checkNow(); });
  window.addEventListener("online", () => { checkNow(); });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") checkNow();
  });

  document.addEventListener("DOMContentLoaded", () => { ensureOverlay(); });

  // ---- Safety net: ครอบ window.fetch เดิมไว้ ----
  // เกมมีจุดยิง fetch ไปเซิร์ฟเวอร์กระจายอยู่หลายสิบจุด (api.js + ไฟล์อื่นๆ) การไล่แก้ทีละจุด
  // เสี่ยงตกหล่น จึงครอบ fetch ระดับ global แทน: เรียก fetch เดิมตามปกติทุกอย่าง (ไม่เปลี่ยน
  // พฤติกรรม/response ใดๆ) แค่ "แอบดู" ผลลัพธ์เพื่อรายงานสถานะเน็ตให้ NetGuard เท่านั้น —
  // เฉพาะ request แบบ same-origin (ไปเซิร์ฟเวอร์เกมเอง) เท่านั้นที่นับ ไม่ยุ่งกับ fetch ไป
  // โดเมนอื่น (เช่น Google login popup ถ้ามี)
  const _origFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    let sameOrigin = true;
    try {
      const url = typeof input === "string" ? input : (input && input.url) || "";
      if (/^https?:\/\//i.test(url)) {
        sameOrigin = new URL(url, location.href).origin === location.origin;
      }
    } catch (_e) { /* relative url or malformed — treat as same-origin */ }

    return _origFetch(input, init).then(
      (res) => { if (sameOrigin) reportSuccess(); return res; },
      (err) => { if (sameOrigin) reportFailure(); throw err; }
    );
  };

  checkNow();
  startHeartbeat();

  return {
    reportSuccess,
    reportFailure,
    isOnline: () => state === "online",
    isOffline: () => state === "offline",
    checkNow,
  };
})();
