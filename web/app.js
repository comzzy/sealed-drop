'use strict';
// Sealed Drop helper. Plain browser JS, no build step.
const $ = (id) => document.getElementById(id);
const enc = new TextEncoder();
const dec = new TextDecoder();
const MAGIC = enc.encode('SDROP1');
const NETS = {
  // The official Onyx RPC (rpc.onyx.testnets.gno.land) serves stale data; Adena uses onbloc's.
  'onyx-1': {
    label: 'Onyx testnet (onyx-1)',
    rpc: 'https://onyx.rpc.onbloc.xyz',
    web: 'https://onyx.testnets.gno.land',
    defaultRealm: 'gno.land/r/g1tgfxpelrduhmtnlsv8lv9wlxxw5jqcq8v925ql/sealeddrop',
    deployed: true,
  },
  'gnoland-1': {
    label: 'Gno.land mainnet (gnoland-1)',
    rpc: 'https://rpc.gno.land',
    web: 'https://gno.land',
    // Mainnet realm is pending hackathon screening and is not deployed yet.
    // Do not silently point mainnet users at the testnet realm: no default
    // realm is faked here. Enter the mainnet realm path in Settings after
    // deployment is live and verified.
    defaultRealm: '',
    deployed: false,
  },
};
const DEFAULT_REALM = NETS['onyx-1'].defaultRealm;

// ---------- settings
const cfg = {
  get chain() {
    const saved = localStorage.getItem('sd.chain');
    return NETS[saved] ? saved : 'onyx-1';
  },
  get realm() {
    const saved = localStorage.getItem('sd.realm.' + cfg.chain);
    if (saved !== null) return saved;
    if (cfg.chain === 'onyx-1') return localStorage.getItem('sd.realm') || DEFAULT_REALM;
    return NETS[cfg.chain].defaultRealm;
  },
};
function netNote() {
  const net = NETS[cfg.chain];
  if (cfg.chain === 'gnoland-1' && !cfg.realm) {
    return 'Mainnet selected, but the Sealed Drop mainnet realm is not deployed yet — it is pending hackathon screening. Enter the mainnet realm path here after deployment is live and verified. Reads and transactions will not use the testnet realm.';
  }
  if (cfg.chain === 'gnoland-1') {
    return 'Mainnet selected (gnoland-1). Reads use rpc.gno.land and signing will ask Adena to switch to gnoland-1. Realm: ' + cfg.realm;
  }
  return 'Onyx testnet selected (onyx-1). This is the live deployment. Realm: ' + cfg.realm;
}
function updateNetUI() {
  const banner = $('net-banner');
  if (banner) {
    banner.textContent = cfg.chain === 'gnoland-1'
      ? (cfg.realm ? 'Network: Gno.land mainnet (gnoland-1) — check the realm path in Settings before signing.' : 'Network: Gno.land mainnet (gnoland-1) selected — mainnet realm not deployed yet, pending screening. Set the realm path in Settings after deployment.')
      : 'Network: Onyx testnet (onyx-1) — live deployment. Mainnet is pending screening; see Settings.';
    banner.classList.toggle('mainnet', cfg.chain === 'gnoland-1');
  }
  const note = $('g-net-note');
  if (note) note.textContent = netNote();
  const sel = $('g-chain');
  if (sel) sel.value = cfg.chain;
  const realmInput = $('g-realm');
  if (realmInput) realmInput.value = cfg.realm;
}
function loadSettings() {
  const q = new URLSearchParams(location.search);
  if (q.get('chain') && NETS[q.get('chain')]) localStorage.setItem('sd.chain', q.get('chain'));
  if (q.get('realm')) localStorage.setItem('sd.realm.' + cfg.chain, q.get('realm'));
  updateNetUI();
}
$('g-chain').onchange = () => {
  localStorage.setItem('sd.chain', $('g-chain').value);
  updateNetUI();
  $('g-out').textContent = netNote();
};
$('g-save').onclick = () => {
  localStorage.setItem('sd.chain', $('g-chain').value);
  localStorage.setItem('sd.realm.' + cfg.chain, $('g-realm').value.trim());
  if (cfg.chain === 'onyx-1') localStorage.setItem('sd.realm', $('g-realm').value.trim());
  updateNetUI();
  $('g-out').textContent = cfg.realm ? 'Saved. ' + netNote() : 'Saved network. ' + netNote();
};

// ---------- views (hash routing: #send, #desk, #verify, #claim, #settings, #desk=lagos-labour)
const VIEWS = ['home', 'source', 'desk', 'verify', 'claim', 'settings'];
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

// Turn wallet / chain errors into plain sentences.
const REALM_MSG = {
  'this address already owns a desk': 'This account already runs a desk. Each account can run one desk.',
  'handle already taken': 'That desk name is taken. Pick another one.',
  'invalid handle': 'Desk names use 3 to 24 lowercase letters, numbers, - or _, and start with a letter.',
  'invalid pubkey': 'The desk key is not valid. Generate or load a desk key first.',
  'unknown desk': 'No desk with that name exists. Check the spelling.',
  'unknown drop': 'No drop with that number exists.',
  'unknown bounty': 'No bounty with that number exists.',
  'you do not own a desk': 'This account does not run a desk. Register a desk first, or switch to the account that owns it.',
  'only the desk owner can review its drops': 'Only the account that runs this drop\'s desk can review it. Switch to that account in Adena.',
  'drop already reviewed': 'This drop has already been reviewed.',
  'bounty belongs to another desk': 'This bounty belongs to another desk.',
  'bounty is closed': 'This bounty is closed.',
  'bounty is not awaiting a claim': 'This bounty has nothing to claim. It has not been awarded yet, or it is already paid.',
  'verify the drop before awarding it': 'Mark the drop verified before awarding the bounty.',
  'drop was not filed against this bounty': 'That drop was not filed for this bounty.',
  'secret does not open': 'That secret does not match for this account. Check the secret, and make sure Adena is on your payout account.',
  'already proven': 'This drop has already been proven.',
  'days must be between 1 and 90': 'Days open must be between 1 and 90.',
  'link must be': 'The file link must start with ipfs://, ar:// or https:// and have no spaces.',
  'contentHash must be': 'Lock (encrypt) a file first so there is a fingerprint to file.',
  'commitment must be': 'Make your secret first (step 3).',
  'attach the reward': 'Enter a reward amount above 0.',
  'too long': 'One of the text fields is too long. Shorten it and try again.',
  'insufficient': 'This account does not have enough GNOT for the fee or storage deposit. Add some GNOT and try again.',
  'out of gas': 'The transaction ran out of gas. Try again.',
};
function friendly(r) {
  const raw = typeof r === 'string' ? r : (r && (r.message || '')) + ' ' + (r && r.type || '') + ' ' + JSON.stringify((r && r.data) || {});
  const low = raw.toLowerCase();
  if (/reject|cancel|denied/.test(low) && !/rejectdrop/.test(low)) return 'You cancelled in Adena. Nothing was sent.';
  if (/locked|not.?connected|unauthorized/.test(low)) return 'Unlock Adena and connect this site, then try again.';
  for (const k in REALM_MSG) if (low.includes(k)) return 'The network did not accept this: ' + REALM_MSG[k];
  return 'Adena could not send this transaction. Nothing was charged. Check the fields and try again.';
}

// ---------- wallet: Adena (extension, or the browser inside the Adena app)
const NO_WALLET = 'No Adena wallet found in this browser. Open this page in the Adena app\'s built-in browser, or in desktop Chrome with the Adena extension, then try again.';
async function sendTx(outId, chainId, messages, gasWanted) {
  if (!cfg.realm) return out(outId, 'No realm path is set for ' + NETS[cfg.chain].label + '. ' + netNote(), 'bad');
  const gas = gasWanted || 20000000;
  const fee = Math.ceil(gas / 1000) + 1000; // chain gas price is 1ugnot per 1000 gas
  if (!window.adena) return out(outId, NO_WALLET, 'bad');
  try {
    await window.adena.AddEstablish('Sealed Drop');
    const net = await window.adena.GetNetwork().catch(() => null);
    if (net && net.data && net.data.chainId !== chainId) await window.adena.SwitchNetwork(chainId);
    const res = await window.adena.DoContract({ messages, gasFee: fee, gasWanted: gas, memo: 'sealed-drop' });
    const ok = res && res.status === 'success';
    const hash = res && res.data && (res.data.hash || res.data.txHash);
    out(outId, ok ? 'Transaction sent.' + (hash ? '\ntx: ' + esc(hash) : '') : esc(friendly(res)), ok ? 'ok' : 'bad');
  } catch (e) { out(outId, esc(friendly(e)), 'bad'); }
}
async function needAddr(outId) {
  if (!window.adena) { out(outId, NO_WALLET, 'bad'); return null; }
  try {
    await window.adena.AddEstablish('Sealed Drop');
    const a = await window.adena.GetAccount();
    if (a && a.data && a.data.address) return a.data.address;
    out(outId, 'Unlock Adena and pick an account, then try again.', 'bad');
  } catch (e) { out(outId, esc(e.message || String(e)), 'bad'); }
  return null;
}
function call(caller, func, args, send) { return { type: '/vm.m_call', value: { caller, send: send || '', pkg_path: cfg.realm, func, args } }; }
function gnowebHelp(func, extra) { if (!cfg.realm) return NETS[cfg.chain].web + '/'; return `${NETS[cfg.chain].web}/${cfg.realm.replace(/^gno\.land\//, '')}$help&func=${func}${extra || ''}`; }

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
  if (await showMyDesk(a)) return;
  sendTx('d-reg-out', cfg.chain, [call(a, 'RegisterDesk', [$('d-handle').value.trim(), window._deskPub, $('d-bio').value.trim()])]);
};
$('d-reg-web').onclick = () => window.open(gnowebHelp('RegisterDesk', '&' + new URLSearchParams({ handle: $('d-handle').value.trim(), pubkey: window._deskPub || '', bio: $('d-bio').value.trim() })), '_blank');
$('k-claim').onclick = async () => {
  const id = parseInt($('k-bounty').value, 10);
  if (!(id > 0)) return out('k-out', 'Enter the bounty number to claim.', 'bad');
  if (!$('k-secret').value.trim()) return out('k-out', 'Enter your secret.', 'bad');
  const a = await needAddr('k-out'); if (a) sendTx('k-out', cfg.chain, [call(a, 'ClaimReward', [String(id), $('k-secret').value.trim()])]);
};
$('k-prove').onclick = async () => {
  const id = parseInt($('k-drop').value, 10);
  if (!(id > 0)) return out('k-out', 'Enter the drop number to prove.', 'bad');
  if (!$('k-secret').value.trim()) return out('k-out', 'Enter your secret.', 'bad');
  const a = await needAddr('k-out'); if (a) sendTx('k-out', cfg.chain, [call(a, 'ProveSource', [String(id), $('k-secret').value.trim()])]);
};

// ---------- desk actions: bounty, review, award
$('b-post').onclick = async () => {
  const amt = parseFloat($('b-amt').value); const days = parseInt($('b-days').value, 10);
  if (!(amt > 0)) return out('b-out', 'Enter the reward in GNOT.', 'bad');
  if (!(days >= 1 && days <= 90)) return out('b-out', 'Days must be between 1 and 90.', 'bad');
  if (!$('b-title').value.trim()) return out('b-out', 'Add a title.', 'bad');
  const a = await needAddr('b-out'); if (!a) return;
  sendTx('b-out', cfg.chain, [call(a, 'PostBounty', [$('b-title').value.trim(), $('b-brief').value.trim(), String(days)], Math.round(amt * 1e6) + 'ugnot')]);
};
const reviewBtn = (func) => async () => {
  const id = parseInt($('r-drop').value, 10); if (!(id > 0)) return out('r-out', 'Enter the drop id.', 'bad');
  const a = await needAddr('r-out'); if (!a) return;
  sendTx('r-out', cfg.chain, [call(a, func, [String(id), $('r-note').value.trim()])]);
};
$('r-verify').onclick = reviewBtn('VerifyDrop');
$('r-reject').onclick = reviewBtn('RejectDrop');
$('w-award').onclick = async () => {
  const b = parseInt($('w-bounty').value, 10), d = parseInt($('w-drop').value, 10);
  if (!(b > 0 && d > 0)) return out('w-out', 'Enter the bounty id and the drop id.', 'bad');
  const a = await needAddr('w-out'); if (!a) return;
  sendTx('w-out', cfg.chain, [call(a, 'AwardBounty', [String(b), String(d)])]);
};

loadSettings(); route();
window.addEventListener('hashchange', route);

// ---------- first-visit shortcuts (walkthrough on Home)
const DEMO_DESK = 'lagos-labour';
const DEMO_HASH = '19e9ef0bb718d0b4a04ffbbf0bc2348060b4dfc2d4389c3e05f841311fa5a722'; // drop #1 receipt on Onyx
$('to-try').onclick = (e) => { e.preventDefault(); $('try').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
$('demo-send').onclick = async () => {
  go('source');
  $('s-desk').value = DEMO_DESK;
  if (!$('s-text').value) $('s-text').value = 'Demo message: payroll shows four months of unpaid wages.';
  await fetchKey();
  if ($('s-pub').value) $('s-fetch-out').innerHTML = '<span class="ok">Earlier demo desk lagos-labour loaded from Onyx testnet. Press Lock (encrypt) to see your message sealed for it.</span>';
};
$('demo-verify').onclick = async () => {
  go('verify');
  $('v-expect').value = DEMO_HASH;
  try {
    const r = await fetch('/demo/demo-drop.sdrop'); if (!r.ok) throw new Error('HTTP ' + r.status);
    const h = await sha256hex(new Uint8Array(await r.arrayBuffer()));
    out('v-out', `Checked demo-drop.sdrop against the earlier testnet receipt of drop #1 (demo history; canonical video story is drop #4).\n${h}\n${h === DEMO_HASH ? 'MATCH: this is the exact file in the receipt.' : 'NO MATCH: this is not the file that was filed.'}`, h === DEMO_HASH ? 'ok' : 'bad');
  } catch (e) { out('v-out', 'Could not load the demo file (' + esc(e.message) + ').', 'bad'); }
};

// ---------- does the connected account already run a desk?
async function deskOf(addr) {
  try { const m = (await qeval(`${cfg.realm}.deskOfOwner.Get("${addr.replace(/[^a-z0-9]/g, '')}")`)).match(/^\("([a-z0-9_-]+)" string\)/); return m ? m[1] : null; } catch (e) { return null; }
}
async function showMyDesk(addr) {
  const h = await deskOf(addr);
  const box = $('d-mine');
  if (!h) { box.hidden = true; $('d-reg-form').hidden = false; return false; }
  const url = `${NETS[cfg.chain].web}/${cfg.realm.replace(/^gno\.land\//, '')}:desk/${h}`;
  box.innerHTML = `<div class="out ok">You already run desk <b>${esc(h)}</b>. Each account can run one desk.\n<a href="${esc(url)}" rel="noopener">Open desk ${esc(h)} <span aria-hidden="true">→</span></a></div>`;
  box.hidden = false; $('d-reg-form').hidden = true; $('d-reg-out').innerHTML = '';
  return true;
}
// When Adena is already connected, check quietly as soon as the Desk screen opens (no popup).
async function quietDeskCheck() {
  if (!window.adena || !cfg.realm) return;
  try { const a = await window.adena.GetAccount(); if (a && a.status === 'success' && a.data && a.data.address) showMyDesk(a.data.address); } catch (e) { }
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-t=desk],[data-go=desk]'); if (b) quietDeskCheck(); });
if (location.hash === '#desk') quietDeskCheck();
