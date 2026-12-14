/* 十十乘法練習站：共用工具＋呼叫 Apps Script API */
const $ = id => document.getElementById(id);
const CN = '零一二三四五六七八九十';
function cnNum(n){ n = +n; if (n <= 10) return CN[n]; if (n < 20) return '十' + CN[n - 10]; const t = Math.floor(n / 10), o = n % 10; return CN[t] + '十' + (o ? CN[o] : ''); }
function clsName(c){ c = String(c); return cnNum(c[0]) + '年' + cnNum(c.slice(1)) + '班'; }
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function fmtSec(s){ s = Math.round(+s || 0); const m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); }
function fmtTime(t){ const d = new Date(t); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }

/* 呼叫伺服器：遇到「太多人同時使用」這類暫時性錯誤時，自動等一下再試（最多 5 次） */
const RETRY_RE = /too many|invoked too many|simultaneous|rate|quota|exceeded maximum|lock|鎖定|timed? ?out|逾時|server error|伺服器錯誤|伺服器發生錯誤|NetworkError|network|connection|連線|Service (Spreadsheets|unavailable)|Internal|try again|稍後再試|We're sorry/i;
const NO_RETRY_RE = /登入已逾時|請先修改預設密碼/;

/* Content-Type 用 text/plain，瀏覽器就不會先送 CORS 預檢，Apps Script 才收得到 */
function callOnce(fn, args){
  const api = window.MT_API;
  if (!api || /XXXX/.test(api)) return Promise.reject(new Error('網站還沒設定後端網址（assets/config.js）'));
  return fetch(api, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ fn, args }),
    redirect: 'follow',
  }).then(r => {
    if (!r.ok) throw new Error('伺服器錯誤（' + r.status + '）');
    return r.text();
  }, () => {
    throw new Error('網路連線不穩（NetworkError）');
  }).then(txt => {
    let j;
    try { j = JSON.parse(txt); } catch (e) { throw new Error('伺服器錯誤，請稍後再試'); }
    if (!j.ok) throw new Error(String(j.error || '發生錯誤').replace(/^(Error|Exception):\s*/, ''));
    return j.data;
  });
}

let busyToast = null, busyCount = 0;
function showBusy(on){
  busyCount = Math.max(0, busyCount + (on ? 1 : -1));
  if (!busyToast){
    busyToast = document.createElement('div');
    busyToast.setAttribute('role', 'status');
    busyToast.style.cssText = 'position:fixed;left:50%;bottom:max(16px,env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:50;' +
      'background:var(--ink);color:var(--surface);padding:8px 16px;border-radius:999px;font-size:14px;box-shadow:0 4px 16px rgba(0,0,0,.2);max-width:calc(100% - 32px);text-align:center';
    busyToast.textContent = '使用的人比較多，正在自動重試，請稍等…';
    document.body.appendChild(busyToast);
  }
  busyToast.hidden = busyCount === 0;
}

async function call(fn, ...args){
  const MAX = 5;
  let waiting = false;
  try {
    for (let i = 1; ; i++){
      try {
        return await callOnce(fn, args);
      } catch (e) {
        const retry = i < MAX && RETRY_RE.test(e.message) && !NO_RETRY_RE.test(e.message);
        if (!retry){
          if (RETRY_RE.test(e.message) && !NO_RETRY_RE.test(e.message)) e.message = '現在使用的人太多了，請過一會兒再按一次';
          throw e;
        }
        if (!waiting){ waiting = true; showBusy(true); }
        // 1、2、4、6 秒左右，加上隨機，避免大家同時重試又撞在一起
        const wait = Math.min(6000, 1000 * Math.pow(2, i - 1)) * (0.6 + Math.random() * 0.8);
        await new Promise(r => setTimeout(r, wait));
      }
    }
  } finally {
    if (waiting) showBusy(false);
  }
}

const sess = {
  get(k){ try { return sessionStorage.getItem(k); } catch (e) { return null; } },
  set(k, v){ try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) {} }
};

function topWrong(map, n){
  return Object.keys(map || {}).map(k => [k, map[k]]).sort((a, b) => b[1] - a[1]).slice(0, n || 5);
}
