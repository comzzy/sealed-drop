'use strict';
// Sealed Drop helper. Plain browser JS, no build step.
const $ = (id) => document.getElementById(id);
const enc = new TextEncoder();
const dec = new TextDecoder();
const MAGIC = enc.encode('SDROP1');
const NETS = {
  // The official Onyx RPC (rpc.onyx.testnets.gno.land) serves stale data; Adena uses onbloc's.
  'onyx-1': { rpc: 'https://onyx.rpc.onbloc.xyz', web: 'https://onyx.testnets.gno.land' },
  'gnoland-1': { rpc: 'https://rpc.gno.land:443', web: 'https://gno.land' },
};
const DEFAULT_REALM = 'gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop';
const DEV_P = 'gno.land/p/kane/dropkit';
const DEV_R = 'gno.land/r/kane/sealeddrop';

// ---------- settings
const cfg = {
  get chain() { return localStorage.getItem('sd.chain') || 'onyx-1'; },
  get realm() { return localStorage.getItem('sd.realm') || DEFAULT_REALM; },
};
function loadSettings() {
  const q = new URLSearchParams(location.search);
  if (q.get('realm')) localStorage.setItem('sd.realm', q.get('realm'));
  if (q.get('chain') && NETS[q.get('chain')]) localStorage.setItem('sd.chain', q.get('chain'));
  $('g-chain').value = cfg.chain; $('x-chain').value = cfg.chain; $('g-realm').value = cfg.realm;
}
$('g-save').onclick = () => {
  localStorage.setItem('sd.chain', $('g-chain').value);
  localStorage.setItem('sd.realm', $('g-realm').value.trim());
  $('g-out').textContent = 'Saved.';
};

// ---------- views (hash routing: #send, #desk, #verify, #claim, #deploy, #settings, #desk=lagos-labour)
const VIEWS = ['home', 'source', 'desk', 'verify', 'claim', 'deploy', 'settings'];
const ALIAS = { send: 'source' };
function show(t) {
  t = ALIAS[t] || t;
  document.querySelectorAll('#tabs button, .dnav button').forEach(b => { if (b.dataset.t === t) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  document.querySelectorAll('main section.view').forEach(s => s.classList.toggle('on', s.id === t));
  window.scrollTo(0, 0);
}
function go(t) { show(t); history.replaceState(null, '', '#' + t); }
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-t],[data-go]');
  if (!b) return;
  if (b.tagName === 'A') e.preventDefault();
  go(b.dataset.t || b.dataset.go);
});
function route() {
  const h = location.hash.slice(1);
  if (h.startsWith('desk=')) { show('source'); $('s-desk').value = decodeURIComponent(h.slice(5)); fetchKey(); return; }
  show(VIEWS.includes(ALIAS[h] || h) ? h : 'home');
}

// ---------- utils
const b64 = (u8) => btoa(String.fromCharCode(...u8));
const unb64 = (s) => Uint8Array.from(atob(s.trim()), c => c.charCodeAt(0));
const hex = (buf) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const sha256hex = async (data) => hex(await crypto.subtle.digest('SHA-256', typeof data === 'string' ? enc.encode(data) : data));
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const b64url = (text) => { let bin = ''; for (const b of enc.encode(text)) bin += String.fromCharCode(b); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64url = (v) => { const s = v.replace(/-/g, '+').replace(/_/g, '/'); return dec.decode(Uint8Array.from(atob(s + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0))); };
const isAddr = (a) => /^g1[02-9ac-hj-np-z]{38}$/.test(a);
function out(id, html, cls) { $(id).innerHTML = `<div class="out ${cls || ''}">${html}</div>`; }
function copyBtn(text, label) { const id = 'c' + Math.random().toString(36).slice(2); setTimeout(() => { const b = $(id); if (b) b.onclick = () => navigator.clipboard.writeText(text).then(() => b.textContent = 'Copied'); }); return `<button class="sec" id="${id}">${label || 'Copy'}</button>`; }
function download(name, bytes, type) {
  const url = URL.createObjectURL(new Blob([bytes], { type: type || 'application/octet-stream' }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
async function readFile(input) { const f = input.files[0]; if (!f) return null; return { name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) }; }

// ---------- chain reads (qeval)
async function qeval(expr) {
  const body = { jsonrpc: '2.0', id: 1, method: 'abci_query', params: { path: 'vm/qeval', data: btoa(expr) } };
  const r = await fetch(NETS[cfg.chain].rpc, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json();
  const resp = j.result && j.result.response;
  if (!resp || resp.ResponseBase.Error) throw new Error((resp && resp.ResponseBase.Log) || 'query failed');
  return atob(resp.ResponseBase.Data);
}
async function fetchKey() {
  const h = $('s-desk').value.trim();
  if (!cfg.realm) { $('s-fetch-out').textContent = 'Set the realm path in Settings first, or paste the key.'; return; }
  try {
    const res = await qeval(`${cfg.realm}.GetDeskKey("${h.replace(/[^a-z0-9_-]/g, '')}")`);
    const m = res.match(/"([A-Za-z0-9+/=]{44})"/);
    if (!m) throw new Error(res);
    $('s-pub').value = m[1]; $('s-fetch-out').innerHTML = '<span class="ok">Key loaded from chain.</span>';
  } catch (e) { $('s-fetch-out').innerHTML = `<span class="bad">Could not fetch (${esc(e.message)}). Paste the key from the desk page.</span>`; }
}
$('s-fetch').onclick = fetchKey;

// ---------- encryption
function seal(plain, deskPub) {
  const eph = nacl.box.keyPair();
  const nonce = nacl.randomBytes(24);
  const ct = nacl.box(plain, nonce, deskPub, eph.secretKey);
  const outb = new Uint8Array(MAGIC.length + 32 + 24 + ct.length);
  outb.set(MAGIC, 0); outb.set(eph.publicKey, 6); outb.set(nonce, 38); outb.set(ct, 62);
  return outb;
}
function unseal(blob, deskSk) {
  for (let i = 0; i < 6; i++) if (blob[i] !== MAGIC[i]) throw new Error('not a Sealed Drop file');
  const pt = nacl.box.open(blob.slice(62), blob.slice(38, 62), blob.slice(6, 38), deskSk);
  if (!pt) throw new Error('wrong key or corrupted file');
  return pt;
}
// Plaintext envelope: 2-byte name length | name | bytes, so the desk gets the original filename.
function wrap(name, bytes) { const n = enc.encode(name.slice(0, 200)); const o = new Uint8Array(2 + n.length + bytes.length); o[0] = n.length >> 8; o[1] = n.length & 255; o.set(n, 2); o.set(bytes, 2 + n.length); return o; }
function unwrap(u8) { const l = (u8[0] << 8) | u8[1]; return { name: dec.decode(u8.slice(2, 2 + l)), bytes: u8.slice(2 + l) }; }

let lastHash = '';
$('s-enc').onclick = async () => {
  try {
    const pub = unb64($('s-pub').value); if (pub.length !== 32) throw new Error('desk key must be 32 bytes');
    const f = await readFile($('s-file'));
    const plain = f ? wrap(f.name, f.bytes) : wrap('message.txt', enc.encode($('s-text').value));
    if (plain.length <= 13) throw new Error('pick a file or type a message');
    const blob = seal(plain, pub);
    lastHash = await sha256hex(blob);
    const name = 'drop-' + lastHash.slice(0, 10) + '.sdrop';
    download(name, blob);
    out('s-enc-out', `Encrypted ${blob.length} bytes. Downloaded <b>${esc(name)}</b>.\nsha256 (contentHash):\n${lastHash}\n${copyBtn(lastHash, 'Copy hash')}<button class="sec" id="s-redl">Download again</button>`, 'ok');
    setTimeout(() => { $('s-redl').onclick = () => download(name, blob); });
    $('s-text').value = '';
  } catch (e) { out('s-enc-out', esc(e.message), 'bad'); }
};

let lastCommit = '';
$('s-commit').onclick = async () => {
  const payout = $('s-payout').value.trim();
  if (!isAddr(payout)) return out('s-commit-out', 'Enter a valid g1 payout address.', 'bad');
  const secret = hex(nacl.randomBytes(32));
  lastCommit = await sha256hex('sealeddrop/v1|' + secret + '|' + payout);
  const backup = `Sealed Drop secret\nsecret: ${secret}\npayout: ${payout}\ncommitment: ${lastCommit}\ncontentHash: ${lastHash}\n`;
  out('s-commit-out', `<b class="warn">Save this secret somewhere safe. It is shown once and is the only way to claim.</b>\nsecret:\n${secret}\n\ncommitment:\n${lastCommit}\n${copyBtn(secret, 'Copy secret')}${copyBtn(lastCommit, 'Copy commitment')}<button class="sec" id="s-bk">Download backup</button>`);
  setTimeout(() => { $('s-bk').onclick = () => download('sealed-drop-secret.txt', enc.encode(backup), 'text/plain'); });
};

// ---------- desk keys
function showKeys(kp) {
  const pk = b64(kp.publicKey), sk = b64(kp.secretKey);
  $('d-sk').value = sk;
  out('d-gen-out', `Public key (share this, goes on-chain):\n${pk}\n${copyBtn(pk, 'Copy public key')}\n\nSecret key (never share):\n${sk.slice(0, 6)}... (hidden)\n<button class="sec" id="d-exp">Download key backup</button><button class="sec" id="d-save">Save on this phone</button>`);
  setTimeout(() => {
    $('d-exp').onclick = () => download('sealed-drop-desk-key.json', enc.encode(JSON.stringify({ publicKey: pk, secretKey: sk }, null, 1)), 'application/json');
    $('d-save').onclick = () => { localStorage.setItem('sd.deskkey', JSON.stringify({ publicKey: pk, secretKey: sk })); $('d-save').textContent = 'Saved'; };
  });
  window._deskPub = pk;
}
$('d-gen').onclick = () => showKeys(nacl.box.keyPair());
$('d-load').onclick = () => {
  const s = localStorage.getItem('sd.deskkey');
  if (!s) return out('d-gen-out', 'No key saved on this phone.', 'bad');
  const k = JSON.parse(s); showKeys({ publicKey: unb64(k.publicKey), secretKey: unb64(k.secretKey) });
};
$('d-dec').onclick = async () => {
  try {
    const f = await readFile($('d-file')); if (!f) throw new Error('pick the .sdrop file');
    const sk = unb64($('d-sk').value); if (sk.length !== 32) throw new Error('secret key must be 32 bytes');
    const h = await sha256hex(f.bytes);
    const { name, bytes } = unwrap(unseal(f.bytes, sk));
    let preview = '';
    if (/\.(txt|md|csv|json)$/i.test(name) && bytes.length < 20000) preview = '\n\n' + esc(dec.decode(bytes));
    out('d-dec-out', `Decrypted <b>${esc(name)}</b> (${bytes.length} bytes).\nsha256 of encrypted file: ${h}\nCompare it with the drop's receipt.<button class="sec" id="d-dl">Download plaintext</button>${preview}`, 'ok');
    setTimeout(() => { $('d-dl').onclick = () => download(name, bytes); });
  } catch (e) { out('d-dec-out', esc(e.message), 'bad'); }
};

// ---------- verify
$('v-go').onclick = async () => {
  const f = await readFile($('v-file')); if (!f) return out('v-out', 'Pick a file.', 'bad');
  const h = await sha256hex(f.bytes), exp = $('v-expect').value.trim().toLowerCase();
  if (!exp) return out('v-out', h);
  out('v-out', `${h}\n${h === exp ? 'MATCH: this is the exact file in the receipt.' : 'NO MATCH: this is not the file that was filed.'}`, h === exp ? 'ok' : 'bad');
};
$('c-go').onclick = async () => out('c-out', await sha256hex('sealeddrop/v1|' + $('c-secret').value.trim() + '|' + $('c-payout').value.trim()));

// ---------- wallet: Adena extension if injected, else Adena Mobile deep link
const callbackUrl = () => location.origin + location.pathname;
function deepLink(method, chainId, params) {
  const payload = { version: 1, id: 'sd-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8), method, callback: callbackUrl(), dapp: { name: 'Sealed Drop', url: location.origin }, chainId, expiresAt: Date.now() + 60 * 60 * 1000 };
  if (params) payload.params = params;
  const encd = b64url(JSON.stringify(payload));
  if (encd.length > 64 * 1024) throw new Error(`payload is ${encd.length} bytes, Adena Mobile accepts 65536`);
  localStorage.setItem('sd.pending', JSON.stringify({ id: payload.id, method }));
  return 'adena://request?payload=' + encodeURIComponent(encd);
}
async function sendTx(outId, chainId, messages, gasWanted) {
  const gas = gasWanted || 10000000;
  const fee = Math.ceil(gas / 1000) + 1000; // chain gas price is 1ugnot per 1000 gas
  try {
    if (window.adena) {
      await window.adena.AddEstablish('Sealed Drop');
      const net = await window.adena.GetNetwork().catch(() => null);
      if (net && net.data && net.data.chainId !== chainId) await window.adena.SwitchNetwork(chainId);
      const res = await window.adena.DoContract({ messages, gasFee: fee, gasWanted: gas, memo: 'sealed-drop' });
      return out(outId, esc(JSON.stringify(res, null, 1)), res.status === 'success' ? 'ok' : 'bad');
    }
    const url = deepLink('sign-and-broadcast', chainId, { messages, memo: 'sealed-drop', gasWanted: String(gas), gasFee: fee + 'ugnot' });
    out(outId, `Opening Adena Mobile... If nothing happens, <a href="${url}">tap here</a>.\nThe result comes back to this page.`);
    location.href = url;
  } catch (e) { out(outId, esc(e.message || String(e)), 'bad'); }
}
function connectedAddr() { return localStorage.getItem('sd.addr') || ''; }
async function needAddr(outId) {
  if (window.adena) {
    await window.adena.AddEstablish('Sealed Drop');
    const a = await window.adena.GetAccount();
    if (a && a.data && a.data.address) { localStorage.setItem('sd.addr', a.data.address); return a.data.address; }
  }
  const a = connectedAddr();
  if (!a) { out(outId, 'Connect Adena first (Deploy tab, "Connect Adena").', 'bad'); return null; }
  return a;
}
function call(caller, func, args, send) { return { type: '/vm.m_call', value: { caller, send: send || '', pkg_path: cfg.realm, func, args } }; }
function gnowebHelp(func, extra) { return `${NETS[cfg.chain].web}/${cfg.realm.replace(/^gno\.land\//, '')}$help&func=${func}${extra || ''}`; }

$('s-submit-adena').onclick = async () => {
  if (!cfg.realm) return out('s-submit-out', 'Set the realm path in Settings.', 'bad');
  const a = await needAddr('s-submit-out'); if (!a) return;
  const args = [$('s-desk').value.trim(), $('s-title').value.trim(), lastHash, $('s-link').value.trim(), lastCommit, String(parseInt($('s-bounty').value || '0', 10))];
  if (!lastHash || !lastCommit) return out('s-submit-out', 'Do steps 2 and 3 first.', 'bad');
  sendTx('s-submit-out', cfg.chain, [call(a, 'SubmitDrop', args)]);
};
$('s-submit-web').onclick = () => {
  const p = new URLSearchParams({ desk: $('s-desk').value.trim(), title: $('s-title').value.trim(), contentHash: lastHash, link: $('s-link').value.trim(), commitment: lastCommit, bountyID: $('s-bounty').value || '0' });
  window.open(gnowebHelp('SubmitDrop', '&' + p.toString()), '_blank');
};
$('d-reg-adena').onclick = async () => {
  if (!cfg.realm) return out('d-reg-out', 'Set the realm path in Settings.', 'bad');
  if (!window._deskPub) return out('d-reg-out', 'Generate or load a desk key first.', 'bad');
  const a = await needAddr('d-reg-out'); if (!a) return;
  sendTx('d-reg-out', cfg.chain, [call(a, 'RegisterDesk', [$('d-handle').value.trim(), window._deskPub, $('d-bio').value.trim()])]);
};
$('d-reg-web').onclick = () => window.open(gnowebHelp('RegisterDesk', '&' + new URLSearchParams({ handle: $('d-handle').value.trim(), pubkey: window._deskPub || '', bio: $('d-bio').value.trim() })), '_blank');
$('k-claim').onclick = async () => { const a = await needAddr('k-out'); if (a) sendTx('k-out', cfg.chain, [call(a, 'ClaimReward', [String(parseInt($('k-bounty').value, 10)), $('k-secret').value.trim()])]); };
$('k-prove').onclick = async () => { const a = await needAddr('k-out'); if (a) sendTx('k-out', cfg.chain, [call(a, 'ProveSource', [String(parseInt($('k-drop').value, 10)), $('k-secret').value.trim()])]); };

// ---------- deploy (addpkg)
$('x-connect').onclick = async () => {
  const chainId = $('x-chain').value; localStorage.setItem('sd.chain', chainId);
  try {
    if (window.adena) { const a = await needAddr('x-out'); $('x-addr').value = a; return out('x-out', 'Connected (extension): ' + a, 'ok'); }
    location.href = deepLink('connect', chainId);
  } catch (e) { out('x-out', esc(e.message), 'bad'); }
};
function pkgFiles(which, addr) {
  const p = `gno.land/p/${addr}/${$('x-pname').value.trim()}`;
  const r = `gno.land/r/${addr}/${$('x-rname').value.trim()}`;
  const files = window.SD_PKGS[which].map(f => ({ name: f.name, body: f.body.split(DEV_P).join(p).split(DEV_R).join(r).split('https://sealed-drop.vercel.app').join(location.origin) }));
  return { files, path: which === 'dropkit' ? p : r, name: which === 'dropkit' ? $('x-pname').value.trim() : $('x-rname').value.trim(), realm: r };
}
function deploy(which) {
  const addr = $('x-addr').value.trim();
  if (!isAddr(addr)) return out('x-out', 'Deployer address missing. Tap Connect Adena first (or paste your g1 address).', 'bad');
  localStorage.setItem('sd.addr', addr);
  const chainId = $('x-chain').value;
  const pk = pkgFiles(which, addr);
  // The package name inside the files must match the last path element.
  if (pk.name !== which) pk.files = pk.files.map(f => f.name.endsWith('.gno') ? { name: f.name, body: f.body.replace(new RegExp('^package ' + which + '$', 'm'), 'package ' + pk.name) } : f);
  const msg = { type: '/vm.m_addpkg', value: { creator: addr, send: '', max_deposit: '', package: { name: pk.name, path: pk.path, files: pk.files } } };
  if (which === 'sealeddrop') { localStorage.setItem('sd.realm', pk.realm); localStorage.setItem('sd.chain', chainId); }
  $('x-out').dataset.path = pk.path;
  sendTx('x-out', chainId, [msg], 40000000);
}
$('x-dep-p').onclick = () => deploy('dropkit');
$('x-dep-r').onclick = () => deploy('sealeddrop');

// ---------- wallet responses (deep link callback)
function handleResponse() {
  const q = new URLSearchParams(location.search);
  const r = q.get('response'); if (!r) return;
  let resp; try { resp = JSON.parse(unb64url(r)); } catch (e) { return; }
  q.delete('response'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
  const pending = JSON.parse(localStorage.getItem('sd.pending') || '{}');
  $('wallet-resp').style.display = 'block'; $('wallet-resp-out').textContent = JSON.stringify(resp, null, 1);
  if (resp.requestId !== pending.id) return;
  if (pending.method === 'connect' && resp.status === 'success' && resp.data && resp.data.address) {
    localStorage.setItem('sd.addr', resp.data.address); show('deploy'); $('x-addr').value = resp.data.address;
    out('x-out', 'Connected: ' + esc(resp.data.address) + ' on ' + esc(resp.data.chainId || ''), 'ok');
  } else if (resp.status === 'success') {
    show('settings'); alert('Transaction sent: ' + JSON.stringify(resp.data || {}));
  } else {
    show('settings'); alert('Wallet: ' + ((resp.error && resp.error.message) || 'failed'));
  }
}

loadSettings(); route(); handleResponse();
if (connectedAddr()) $('x-addr').value = connectedAddr();
window.addEventListener('hashchange', route);
