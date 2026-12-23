const find = id => document.getElementById(id);
const token = localStorage.getItem('authToken');
const headers = {Authorization:'Bearer ' + token};
async function check(method = 'GET') {
  for (const id of ['cancel','request','login']) find(id).hidden = true;
  find('status').textContent = 'กำลังตรวจสอบบัญชี…';
  try {
    if (!token) throw new Error();
    const me = await fetch('/api/auth/me', {headers});
    if (!me.ok) throw new Error();
    const {username} = await me.json();
    const response = await fetch('/api/account/delete-request', {
      method, headers: {...headers, 'X-Confirm-Delete-Request':'yes'},
    });
    if (!response.ok) throw new Error();
    const {reference} = await response.json();
    find('status').textContent = 'บัญชี ' + username + (reference ? ' · รับคำขอแล้ว เลขอ้างอิง ' + reference : ' · ไม่มีคำขอค้าง');
    find('check').checked = false;
    find('submit').disabled = true;
    find(reference ? 'cancel' : 'request').hidden = false;
  } catch {
    find('status').textContent = 'ยังยืนยันบัญชีไม่ได้ โปรดตรวจสอบการเชื่อมต่อหรือเข้าสู่ระบบอีกครั้ง';
    find('login').hidden = false;
  }
}
find('check').onchange = () => { find('submit').disabled = !find('check').checked; };
find('submit').onclick = () => { if (find('check').checked) check('POST'); };
find('cancel').onclick = () => check('DELETE');
check();
