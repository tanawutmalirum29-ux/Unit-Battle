// Login and registration use #login-view in game.html.
(function () {

  function loadGoogleScript() {
    return new Promise((resolve, reject) => {
      if (window.google?.accounts?.id) return resolve();
      if (document.getElementById("google-identity-script")) {
        document.getElementById("google-identity-script").addEventListener("load", () => resolve());
        return;
      }
      const script = document.createElement("script");
      script.id = "google-identity-script";
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("โหลดสคริปต์ Google ไม่สำเร็จ"));
      document.head.appendChild(script);
    });
  }

  // เพิ่มปุ่ม "เข้าสู่ระบบด้วย Google" เข้าไปใน modal — ถ้า server ยังไม่ได้ตั้งค่า
  // GOOGLE_CLIENT_ID ไว้ (ยังไม่ได้ตั้งค่าใน Railway) จะไม่แสดงปุ่มนี้ให้เงียบๆ
  async function mountGoogleButton(container, onDone) {
    const config = await GameAPI.getAuthConfig();
    if (!config?.googleClientId) return; // ยังไม่ได้ตั้งค่า Google ฝั่ง server

    try {
      await loadGoogleScript();
    } catch (err) {
      console.warn("[auth-ui]", err);
      return;
    }

    window.google.accounts.id.initialize({
      client_id: config.googleClientId,
      callback: async (response) => {
        const result = await GameAPI.loginWithGoogle(response.credential);
        onDone(result);
      },
    });

    const divider = document.createElement("div");
    divider.className = "auth-divider";
    divider.textContent = "หรือ";
    container.appendChild(divider);

    const btnWrap = document.createElement("div");
    btnWrap.className = "auth-google";
    container.appendChild(btnWrap);

    window.google.accounts.id.renderButton(btnWrap, {
      theme: "filled_black",
      size: "large",
      width: 232,
      text: "signin_with",
      locale: "th",
    });
  }

  function showModal() {
    if (document.getElementById("authui-overlay")) return;

    let mode = "login"; // or "register"
    const overlay = document.createElement("div");
    overlay.id = "authui-overlay";
    overlay.append(document.getElementById("login-view").content.cloneNode(true));
    document.documentElement.appendChild(overlay);

    function dismiss() {
      overlay.remove();
      document.removeEventListener("keydown", onKey);
      if (!document.querySelector("#app")) location.href = "game.html";
    }
    function onKey(event) {
      if (event.key === "Escape") dismiss();
    }
    document.addEventListener("keydown", onKey);
    overlay.querySelector("#authui-close").onclick = dismiss;
    const title = overlay.querySelector("#authui-title");
    const submitBtn = overlay.querySelector("#authui-submit");
    const toggleBtn = overlay.querySelector("#authui-toggle");
    const errorBox = overlay.querySelector("#authui-error");
    const usernameInput = overlay.querySelector("#authui-username");
    const pinInput = overlay.querySelector("#authui-pin");

    const prevUsername = localStorage.getItem("username");
    if (prevUsername) usernameInput.value = prevUsername;
    if (!matchMedia("(pointer: coarse)").matches) usernameInput.focus({ preventScroll: true });

    function setMode(next) {
      mode = next;
      title.textContent = mode === "login" ? "เข้าสู่ระบบ" : "สมัครสมาชิกใหม่";
      submitBtn.textContent = mode === "login" ? "เข้าสู่ระบบ" : "สมัคร";
      toggleBtn.textContent = mode === "login" ? "ยังไม่มีบัญชี? สมัครใหม่" : "มีบัญชีแล้ว? เข้าสู่ระบบ";
      errorBox.textContent = "";
    }
    toggleBtn.addEventListener("click", () => setMode(mode === "login" ? "register" : "login"));

    async function submit() {
      if (submitBtn.disabled) return;
      const username = usernameInput.value.trim();
      const pin = pinInput.value.trim();
      errorBox.textContent = "";
      if (username.length < 2) { errorBox.textContent = "ชื่อผู้เล่นสั้นเกินไป"; return; }
      if (!/^[0-9]{4,8}$/.test(pin)) { errorBox.textContent = "PIN ต้องเป็นตัวเลข 4-8 หลัก"; return; }

      submitBtn.disabled = true;
      submitBtn.textContent = "กำลังดำเนินการ...";
      const result = mode === "login" ? await GameAPI.login(username, pin) : await GameAPI.register(username, pin);
      submitBtn.disabled = false;
      submitBtn.textContent = mode === "login" ? "เข้าสู่ระบบ" : "สมัคร";

      if (result && result.token) {
        overlay.remove();
        if (typeof window.onAuthReady === "function") window.onAuthReady();
        location.reload(); // ให้หน้าที่โหลด economy state ไว้ก่อนหน้านี้ (ถ้ามี) รีเฟรชด้วยข้อมูลจริง
      } else if (result && (result.accountStatus === "suspended" || result.accountStatus === "banned")) {
        showAccountBlockedModal(result);
      } else {
        const reason = result?.error;
        const messages = {
          "wrong pin": "ชื่อผู้เล่นหรือ PIN ไม่ถูกต้อง",
          "invalid username or pin": "ชื่อผู้เล่นหรือ PIN ไม่ถูกต้อง",
          "no such player, register first": "ไม่พบบัญชีนี้ ตรวจสอบชื่อหรือสมัครใหม่",
          "username already taken, use /login instead": "ชื่อนี้มีผู้ใช้แล้ว กรุณาเข้าสู่ระบบหรือใช้ชื่ออื่น",
          "too many login attempts, try again later": "ลองเข้าสู่ระบบหลายครั้งเกินไป โปรดรอ 15 นาที",
          "network": "เชื่อมต่อไม่ได้ กรุณาลองใหม่"
        };
        errorBox.textContent = messages[reason] || reason || "เกิดข้อผิดพลาด ลองใหม่อีกครั้ง";
      }
    }

    submitBtn.addEventListener("click", submit);
    pinInput.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });

    const guestBtn = overlay.querySelector("#authui-guest");
    guestBtn.addEventListener("click", async () => {
      const proceed = await uiConfirm(
        "หากล้างข้อมูลเบราว์เซอร์หรือลบแอป บัญชีชั่วคราวจะกู้คืนไม่ได้ และยังเข้ากิลด์หรือเพิ่มเพื่อนไม่ได้จนกว่าจะผูกบัญชี",
        { title: "เล่นด้วยบัญชีชั่วคราว", art: "helmet", okText: "เข้าใจแล้ว เล่นเลย" }
      );
      if (!proceed) return;

      guestBtn.disabled = true;
      guestBtn.textContent = "กำลังสร้างบัญชีชั่วคราว...";
      const result = await GameAPI.loginAsGuest();
      guestBtn.disabled = false;
      guestBtn.innerHTML = "<span class=gicon-gear></span> เล่นด้วยบัญชีชั่วคราว";

      if (result && result.token) {
        overlay.remove();
        if (typeof window.onAuthReady === "function") window.onAuthReady();
        location.reload();
      } else {
        errorBox.textContent = result?.error || "สร้างบัญชีชั่วคราวไม่สำเร็จ ลองใหม่อีกครั้ง";
      }
    });

    setMode("login");

    // ปุ่ม Google — ใช้ callback แยกจาก submit() ปกติ เพราะไม่มี username/pin ให้กรอก
    mountGoogleButton(overlay.querySelector("#authui-box"), (result) => {
      if (result && result.token) {
        overlay.remove();
        if (typeof window.onAuthReady === "function") window.onAuthReady();
        location.reload();
      } else if (result && (result.accountStatus === "suspended" || result.accountStatus === "banned")) {
        showAccountBlockedModal(result);
      } else {
        errorBox.textContent = result?.error || "เข้าสู่ระบบด้วย Google ไม่สำเร็จ ลองใหม่อีกครั้ง";
      }
    });
  }

  // ป๊อปอัปตอนโดน "เบียด" ออกจากระบบ — มีการล็อกอินบัญชีเดียวกันจากเครื่อง/เบราว์เซอร์
  // อื่น (เกมรองรับแค่ 1 เซสชันต่อบัญชี ล็อกอินใหม่ = token เก่าใช้ไม่ได้ทันที)
  // GameAPI.js ตรวจจับ 401 ที่เกิดจากกรณีนี้แล้วเรียก handler นี้ผ่าน setSessionKickedHandler
  function showSessionKickedModal() {
    const notify = uiAlert("มีการเข้าสู่ระบบบัญชีนี้จากอุปกรณ์อื่น กรุณาเข้าสู่ระบบอีกครั้ง");
    notify.then(() => location.reload());
  }
  if (window.GameAPI && GameAPI.setSessionKickedHandler) {
    GameAPI.setSessionKickedHandler(showSessionKickedModal);
  }

  // เรียกอัตโนมัติเมื่อโหลดสคริปต์นี้ ถ้ายังไม่มี session
  document.addEventListener("DOMContentLoaded", async () => {
    if (!window.GameAPI) { console.warn("[auth-ui] ต้องโหลด api.js ก่อน auth-ui.js"); return; }
    if (!GameAPI.isLoggedIn()) { if (!document.querySelector("#app")) showModal(); return; }

    // มี session token อยู่แล้ว (ล็อกอินไว้ก่อนหน้านี้) — เช็คอีกทีว่าสถานะบัญชียัง
    // active อยู่ไหม เผื่อโดนระงับ/แบนไปแล้วตั้งแต่รอบก่อน ตอนนั้น token ยังไม่ถูกลบ
    // ออกจาก localStorage เอง (isLoggedIn() เช็คแค่ว่ามี token ไม่ได้เช็คสถานะ)
    const me = await GameAPI.checkAccountStatus();
    if (me && (me.accountStatus === "suspended" || me.accountStatus === "banned")) {
      showAccountBlockedModal(me);
    }
  });

  function formatDateTH(iso) {
    try { return new Date(iso).toLocaleString("th-TH"); } catch (e) { return String(iso); }
  }

  // Full-screen, non-dismissable notice for a suspended/banned account —
  // shown instead of the normal login error text (see submit() / the Google
  // callback below), and also proactively on page load for someone whose
  // token was already saved from before the suspension/ban happened (see the
  // checkAccountStatus() call in the DOMContentLoaded handler at the bottom).
  function showAccountBlockedModal(info) {
    const existing = document.getElementById("acctblock-overlay");
    if (existing) existing.remove();
    const authOverlay = document.getElementById("authui-overlay");
    if (authOverlay) authOverlay.remove();

    const isBanned = info.accountStatus === "banned";
    const overlay = document.createElement("div");
    overlay.id = "acctblock-overlay";

    const lines = [];
    lines.push(`<div class="acctblock-line">เหตุผล: <b>${info.reason ? escapeHtmlLocal(info.reason) : "ไม่ระบุ"}</b></div>`);
    if (isBanned) {
      lines.push(`<div class="acctblock-line">ระยะเวลา: <b>ถาวร</b> จนกว่าแอดมินจะปลดแบน</div>`);
      if (info.changedAt) lines.push(`<div class="acctblock-line">แบนเมื่อ: <b>${formatDateTH(info.changedAt)}</b></div>`);
    } else {
      if (info.changedAt) lines.push(`<div class="acctblock-line">ระงับตั้งแต่: <b>${formatDateTH(info.changedAt)}</b></div>`);
      if (info.suspendedUntil) {
        const daysLeft = Math.max(0, Math.ceil((new Date(info.suspendedUntil).getTime() - Date.now()) / 86400000));
        lines.push(`<div class="acctblock-line">ถึงวันที่: <b>${formatDateTH(info.suspendedUntil)}</b> (เหลืออีก ${daysLeft} วัน)</div>`);
      }
    }

    overlay.innerHTML = `
      <div id="acctblock-box" class="${isBanned ? "banned" : "suspended"}">
        <div class="acctblock-icon">${isBanned ? "<span class=gicon-block></span>" : "<span class=gicon-hourglass></span>"}</div>
        <h2>${isBanned ? "บัญชีของคุณถูกแบน" : "บัญชีของคุณถูกระงับชั่วคราว"}</h2>
        ${lines.join("")}
        <button id="acctblock-exit"><span class=gicon-door></span> ออกจากเกม</button>
      </div>
    `;
    // แปะใต้ <html> ไม่ใช่ <body> เหตุผลเดียวกับกล่อง login ด้านบน
    document.documentElement.appendChild(overlay);

    document.getElementById("acctblock-exit").addEventListener("click", (e) => {
      window.close();
      // เบราว์เซอร์ส่วนใหญ่ไม่ยอมให้สคริปต์ปิดแท็บที่ผู้ใช้เปิดเอง (ไม่ใช่แท็บที่เปิดโดย
      // window.open) — window.close() จะเงียบๆ ไม่ทำอะไร ถ้ายังอยู่หน้านี้หลังจากนั้นก็
      // บอกให้ปิดแท็บเอง ป๊อปอัพนี้ยังคงบล็อกการเล่นต่อไว้อยู่ดีไม่ว่าจะปิดได้หรือไม่
      setTimeout(() => {
        const btn = document.getElementById("acctblock-exit");
        if (btn) {
          btn.textContent = "ปิดแท็บนี้ด้วยตนเองเพื่อออกจากเกม";
          btn.disabled = true;
        }
      }, 250);
    });
  }

  function escapeHtmlLocal(s) {
    const div = document.createElement("div");
    div.textContent = GameArt.text(s);
    return div.innerHTML;
  }

  window.AuthUI = { showModal };
  window.AccountBlockUI = { show: showAccountBlockedModal };
})();