// The Little Ledger Sheet. Reads a wallet's $Warren balance from Solana (read-only), the live price from DexScreener
// (in dollars and in tokenized Berkshire B shares, the pool's quote), and draws an accountant's ledger page on a canvas.
const MINT = 'HRPzFNK7FBQKNJqNRL8ERFbUcMR7BjX9f3dY9Ph3i9jo', SUPPLY = 1e9, JOKE = 21e6
const RPCS = ['https://solana-rpc.publicnode.com', 'https://api.mainnet-beta.solana.com']
if (/[?&]bare/.test(location.search)) document.body.classList.add('bare')
const $ = (s) => document.querySelector(s), cv = $('#sheet'), g = cv.getContext('2d'), W = cv.width, H = cv.height
let last = null

async function rpc(method, params) {
  for (const u of RPCS) {
    try { const r = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) }); const j = await r.json(); if (j.result) return j.result } catch {}
  }
  throw new Error('rpc')
}
// the wallet's associated token account is derived here (plain reads only: public nodes refuse token-account scans)
const TOKEN22 = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb', TOKEN = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', ATA = 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL'
async function balance(owner) {
  const { PublicKey } = window.solanaWeb3, o = new PublicKey(owner), m = new PublicKey(MINT)
  const accs = [TOKEN22, TOKEN].map((p) => PublicKey.findProgramAddressSync([o.toBuffer(), new PublicKey(p).toBuffer(), m.toBuffer()], new PublicKey(ATA))[0].toBase58())
  const r = await rpc('getMultipleAccounts', [accs, { encoding: 'jsonParsed' }])
  return r.value.reduce((a, x) => a + (x ? +x.data.parsed.info.tokenAmount.uiAmountString || 0 : 0), 0)
}
async function price() {
  const ps = await (await fetch('https://api.dexscreener.com/tokens/v1/solana/' + MINT)).json()
  const p = (ps || []).sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0))[0]
  return p ? { usd: +p.priceUsd, brk: p.quoteToken?.symbol === 'BRK.Bx' ? +p.priceNative : null } : { usd: 0, brk: null }
}
const fmt = (n, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
const sheetNo = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return String((h >>> 0) % 1000000).padStart(6, '0') }

// ---------------------------------------------------------------- the page: green-ruled columnar paper, typed entries
function draw(d) {
  g.clearRect(0, 0, W, H)
  g.fillStyle = '#f3f0e2'; g.fillRect(0, 0, W, H)
  // paper grain
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(90,80,40,${Math.random() * 0.035})`; g.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5) }
  const top = 250, row = 56, left = 70, right = W - 70
  // header block
  g.fillStyle = '#1f4d33'; g.font = '700 54px "Libre Baskerville", Georgia, serif'; g.textBaseline = 'alphabetic'
  g.fillText('WARREN CURRENCY', left, 112)
  g.font = 'italic 400 24px "Libre Baskerville", Georgia, serif'; g.fillStyle = '#2f5d42'
  g.fillText('The little ledger sheet', left, 152)
  g.textAlign = 'right'; g.font = '700 22px "Courier Prime", monospace'; g.fillStyle = '#1f4d33'
  g.fillText('SHEET No. ' + d.no, right, 104); g.font = '400 20px "Courier Prime", monospace'; g.fillText(d.date, right, 138); g.textAlign = 'left'
  // rules: heavy double line under the header, then green rows; red money columns
  g.strokeStyle = '#1f4d33'; g.lineWidth = 3; g.beginPath(); g.moveTo(left, 186); g.lineTo(right, 186); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(left, 194); g.lineTo(right, 194); g.stroke()
  g.strokeStyle = 'rgba(70,140,95,.45)'; g.lineWidth = 1.2
  for (let y = top; y < H - 150; y += row) { g.beginPath(); g.moveTo(left, y); g.lineTo(right, y); g.stroke() }
  const colA = 860, colB = 1230
  g.strokeStyle = 'rgba(200,60,60,.55)'; for (const x of [colA, colA + 6, colB, colB + 6]) { g.beginPath(); g.moveTo(x, 206); g.lineTo(x, H - 150); g.stroke() }
  g.font = '700 17px "Courier Prime", monospace'; g.fillStyle = '#2f5d42'
  g.fillText('ENTRY', left + 6, 230); g.fillText('AMOUNT', colA + 24, 230); g.fillText('NOTE', colB + 24, 230)
  // entries, typed
  const lines = [
    ['Holder', d.holder, ''],
    ['$Warren held', fmt(d.units, 0), d.units ? 'on chain' : ''],
    ['Share of 1,000,000,000', (d.units / SUPPLY * 100).toFixed(4) + ' %', ''],
    ['Of the 21 million', fmt(d.units / SUPPLY * JOKE, 2), 'as promised'],
    ['Value in dollars', '$' + fmt(d.units * d.usd, 2), 'live'],
    ['Value in Berkshire B', d.brk ? fmt(d.units * d.brk, 4) + ' sh' : '—', 'BRK.B'],
  ]
  g.font = '400 27px "Courier Prime", monospace'; g.fillStyle = '#16233f'
  lines.forEach(([a, b, c], i) => { const y = top + row * (i + 1) - 16; g.fillText(a, left + 6, y); g.textAlign = 'right'; g.fillText(b, colB - 22, y); g.textAlign = 'left'; g.fillStyle = '#7a3f2c'; g.font = 'italic 400 22px "Libre Baskerville", Georgia, serif'; g.fillText(c, colB + 24, y); g.fillStyle = '#16233f'; g.font = '400 27px "Courier Prime", monospace' })
  // footer: the line it all came from
  g.font = 'italic 400 23px "Libre Baskerville", Georgia, serif'; g.fillStyle = '#2f5d42'
  g.fillText('"...there\'s only going to be 21 million of them. And you can have a little ledger sheet', left, H - 96)
  g.fillText('from me and everything that says you have it."', left, H - 62)
  g.font = '400 17px "Courier Prime", monospace'; g.fillStyle = '#4b5b4f'; g.textAlign = 'right'
  g.fillText('Warren Buffett, CNBC, February 2020', right, H - 62); g.fillText('Made by holders. Not affiliated with Mr. Buffett.', right, H - 30); g.textAlign = 'left'
  // the rubber stamp
  g.save(); g.translate(1390, 735); g.rotate(-0.21); g.strokeStyle = 'rgba(178,34,34,.72)'; g.fillStyle = 'rgba(178,34,34,.72)'; g.lineWidth = 6
  g.beginPath(); g.arc(0, 0, 118, 0, Math.PI * 2); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 100, 0, Math.PI * 2); g.stroke()
  g.textAlign = 'center'; g.font = '700 40px "Courier Prime", monospace'; g.fillText('21,000,000', 0, 14)
  g.font = '700 18px "Courier Prime", monospace'; g.fillText(d.sample ? 'SAMPLE' : 'ONLY', 0, -38); g.fillText('NO MORE', 0, 52); g.restore(); g.textAlign = 'left'
  last = d
}

async function make(owner) {
  const msg = $('#msg')
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(owner)) { msg.textContent = 'That is not a Solana address.'; return }
  msg.textContent = 'Reading the chain…'
  try {
    const [units, p] = await Promise.all([balance(owner), price()])
    draw({ no: sheetNo(owner), date: new Date().toISOString().slice(0, 10), holder: owner.slice(0, 4) + '…' + owner.slice(-4), units, usd: p.usd, brk: p.brk })
    msg.textContent = units ? 'There you go. It says you have it.' : 'This wallet holds no $Warren yet. The sheet says so.'
    history.replaceState(null, '', '#' + owner)
    window.READY = true
  } catch { msg.textContent = 'The chain did not answer. Try again in a moment.' }
}
$('#f').onsubmit = (e) => { e.preventDefault(); make($('#w').value.trim()) }
$('#phantom').onclick = async () => {
  const pv = window.phantom?.solana || window.solana; if (!pv) { $('#msg').textContent = 'No Solana wallet found in this browser. Paste the address instead.'; return }
  try { const r = await pv.connect({ onlyIfTrusted: false }); $('#w').value = r.publicKey.toString(); make(r.publicKey.toString()) } catch { $('#msg').textContent = 'Connection cancelled.' }
}
$('#dl').onclick = () => { const a = document.createElement('a'); a.download = `warren-ledger-${last?.no || 'sample'}.png`; a.href = cv.toDataURL('image/png'); a.click() }
$('#post').onclick = () => {
  const t = last && !last.sample && last.units ? `My little ledger sheet says I have ${fmt(last.units / SUPPLY * JOKE, 2)} of the 21 million. $Warren` : `"You can have a little ledger sheet from me... that says you have it." $Warren`
  open('https://x.com/intent/post?text=' + encodeURIComponent(t + '\n' + location.href.split('#')[0]), '_blank')
}
// a sample sheet until a wallet is given; a wallet in the hash makes its sheet straight away
document.fonts.load('400 27px "Courier Prime"').then(() => document.fonts.load('700 54px "Libre Baskerville"')).finally(async () => {
  const h = location.hash.slice(1)
  if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(h)) { $('#w').value = h; return make(h) }
  let p = { usd: 0, brk: null }; try { p = await price() } catch {}
  window.READY = true
  draw({ sample: true, no: '000001', date: new Date().toISOString().slice(0, 10), holder: 'Sample holder', units: 1_000_000, usd: p.usd, brk: p.brk })
})
