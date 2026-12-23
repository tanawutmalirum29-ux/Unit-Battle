// Both portals use one service binding each. Live and demo have separate Workers and wallets.
const help = new Set(['/privacy', '/delete-account', '/account-help.js', '/help.css', '/compact.css']);
const json = (body, status = 200) => Response.json(body, {status, headers:{'Cache-Control':'no-store'}});

async function deletion(request, env, demo) {
  const auth = request.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return json({error:'login required'}, 401);
  const me = await env.GAME.fetch(new Request(new URL('/api/auth/me', request.url), {
    headers: {Authorization:auth},
  }));
  if (!me.ok) return json({error:'login required'}, me.status);
  const {publicId} = await me.json();
  if (!publicId || !/^[a-zA-Z0-9]{15}$/.test(publicId)) return json({error:'account unavailable'}, 403);
  const id = (demo ? 'demo:' : 'game:') + publicId;
  if (request.method === 'POST') {
    if (request.headers.get('X-Confirm-Delete-Request') !== 'yes') return json({error:'confirm first'}, 400);
    await env.PORTAL.prepare('INSERT OR IGNORE INTO deletion_requests(public_id,reference,submitted_at) VALUES(?,?,?)')
      .bind(id, crypto.randomUUID(), Date.now()).run();
  } else if (request.method === 'DELETE') {
    await env.PORTAL.prepare('DELETE FROM deletion_requests WHERE public_id=?').bind(id).run();
  } else if (request.method !== 'GET') return json({error:'method'}, 405);
  const row = await env.PORTAL.prepare('SELECT reference FROM deletion_requests WHERE public_id=?').bind(id).first();
  return json({reference:row?.reference || null});
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const demo = env.DEMO_PORTAL === '1';
    const origin = demo ? 'https://unitbattle-test.pages.dev' : 'https://unitbattle.pages.dev';
    if (url.origin !== origin) {
      if (request.method !== 'GET') return new Response('Use the game URL', {status:403});
      return Response.redirect(origin + url.pathname + url.search, 302);
    }
    if (url.pathname === '/') return Response.redirect(origin + '/pages/game.html', 302);
    const admin = /^\/(?:pages\/)?admin-251029(?:\.html)?\/?$/.test(url.pathname);
    if (admin && url.pathname !== '/pages/admin-251029.html') {
      return Response.redirect(origin + '/pages/admin-251029.html', 302);
    }
    if (url.pathname === '/api/account/delete-request') return deletion(request, env, demo);
    if (url.pathname === '/.well-known/assetlinks.json') {
      const sha = env.PLAY_CERT_SHA256;
      if (!/^(?:[0-9A-F]{2}:){31}[0-9A-F]{2}$/i.test(sha)) return json([]);
      return json([{relation:['delegate_permission/common.handle_all_urls'], target:{
        namespace:'android_app', package_name:'dev.pages.unitbattle.game', sha256_cert_fingerprints:[sha],
      }}]);
    }
    if (url.pathname === '/app-ads.txt' && /^pub-\d{16}$/.test(env.ADMOB_PUBLISHER)) {
      return new Response('google.com, ' + env.ADMOB_PUBLISHER + ', DIRECT, f08c47fec0942fa0\n', {
        headers:{'Content-Type':'text/plain; charset=utf-8'},
      });
    }
    let response = help.has(url.pathname) ? await env.ASSETS.fetch(request) : await env.GAME.fetch(request);
    if (url.pathname === '/api/admin/login' && response.status === 503) {
      return json({error:'ระบบยังไม่ได้เปิดให้ผู้ดูแลเข้าสู่ระบบ โปรดตรวจการตั้งค่า ADMIN_CODE ใน Cloudflare'}, 503);
    }
    if (admin) {
      response = new HTMLRewriter().on('#gate .muted, #gateScreen .muted', {
        element(el) { el.setInnerContent(demo ? 'เซิร์ฟเวอร์ทดสอบ · กรอกรหัสผู้ดูแล' : 'เกมหลัก · กรอกรหัสผู้ดูแล'); },
      }).transform(response);
    } else if (response.ok && response.headers.get('content-type')?.includes('text/html') && url.pathname.startsWith('/pages/')) {
      const html = new HTMLRewriter().on('#acctProfileCard', {
        element(el) {
          el.after('<nav style="display:flex;gap:16px;justify-content:center;font-size:14px;padding:5px 0">' +
            '<a style="color:#bbd8ff" href="/privacy">ความเป็นส่วนตัว</a>' +
            '<a style="color:#bbd8ff" href="/delete-account">ขอลบบัญชี</a></nav>', {html:true});
        },
      });
      // The live game predates this stylesheet. Keep its logic and balance intact.
      if (!demo) html.on('head', {element(el) {
        el.append('<link rel="stylesheet" href="/compact.css">', {html:true});
      }});
      response = html.transform(response);
    }
    const out = new Response(response.body, response);
    out.headers.set('X-Content-Type-Options', 'nosniff');
    out.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    out.headers.set('X-Frame-Options', 'DENY');
    if (demo || admin) out.headers.set('X-Robots-Tag', 'noindex');
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/pages/') || help.has(url.pathname))
      out.headers.set('Cache-Control', 'no-store');
    return out;
  },
};
