{
const $ = i => document.getElementById(i), H = window.HOMES, S = window.SITE, TY = ['Detached', 'Semi-detached', 'Terraced', 'Flat'];
const gbp = k => '£' + Math.round(k * 1000).toLocaleString('en-GB'), pct = (x, d = 0) => (x * 100).toFixed(d) + '%';
// home = [lon, lat, type, m2, price k, estimate k, error, fsd, confidence, quarter, district, comparables]
$('me').textContent = window.ME.name;
if (window.ME.codeLink) { const a = document.createElement('a'); a.href = window.ME.codeLink; a.textContent = 'See the code.'; $('code').append(a); }

// ---------- small figures
const bars = f => `<div class="bars">${f.bars.map(([n, v, t, h]) => `<span class="n">${n}</span><span class="track ${h ? 'hl' : ''}"><i class="w" style="flex-basis:calc((100% - 92px)*${Math.max(v, 0) / f.max})"></i><em>${t}</em></span>`).join('')}</div>`;
const table = ([h, ...r]) => `<table><thead><tr>${h.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${r.map(x => `<tr>${x.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const note = n => n ? `<figcaption>${n}</figcaption>` : '';
const seg = (box, items, cur, fn) => { box.innerHTML = items.map((n, i) => `<button type="button" aria-pressed="${i === cur}">${n}</button>`).join(''); [...box.children].forEach((b, i) => b.onclick = () => { [...box.children].forEach(c => c.setAttribute('aria-pressed', c === b)); fn(i); }); };

const EL = {
  calib: b => { b.innerHTML = table([['Score', 'Homes', 'Promised', 'Within 20%', 'Typical error'], ...S.bands.map(r => [r.score_band.replace('0-60', 'Under 60').replace('90-100', '90+').replace('-', '–'), (+r.valuations).toLocaleString('en-GB'), Math.round(r.mean_score) + '%', `<b>${Math.round(r.actual_within_20pct)}%</b>`, (+r.typical_error).toFixed(1) + '%'])]) + note('6,720 sales from 2024 to mid-2026. “Promised” is the average score'); },
  hist: b => { const k = Object.keys(S.hist).map(Number).sort((a, c) => a - c), m = Math.max(...Object.values(S.hist)); b.innerHTML = `<div class="cols" role="img" aria-label="Errors cluster around zero with a longer tail of over-valuations">${k.map(x => `<i class="${x >= -20 && x < 20 ? 'm' : ''}" style="height:${100 * S.hist[x] / m}%" title="${x === 100 ? '100% or more' : x + '% to ' + (x + 5) + '%'}: ${S.hist[x]} homes"></i>`).join('')}</div><div class="ax"><span>50% too low</span><span>100%+ too high</span></div><p class="note">All valuation errors. Darker bars are within 20%. The right-hand tail is the over-valuations.</p>`; },
  area: b => { const R = [['Grew over 25%', 25.8, 19.8], ['Grew 10–25%', 9.8, 4.5], ['Shrank over 10%', -11.4, -2.4]], s = v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(v % 1 ? 1 : 0) + '%'; b.innerHTML = `<div class="bars">${R.map(([n, e, a]) => [[n + ', expected', e, ''], [n + ', actual', a, a < 0 ? 'neg' : 'hl']].map(([l, v, c]) => `<span class="n">${l}</span><span class="track ${c}"><i class="w" style="flex-basis:calc((100% - 92px)*${Math.abs(v) / 26})"></i><em>${s(v)}</em></span>`).join('')).join('')}</div>` + note('Price change expected if the recorded size change were real, against the actual change'); },
  loan: b => {
    b.innerHTML = `<label for="ltv">Loan: <output id="ltvo"></output> of the estimate</label><input type="range" id="ltv" min="50" max="90" value="75"><div class="big" id="lout"></div>` + note('Tested on 6,720 sales from 2024 to mid-2026. A dash means fewer than 50 homes.');
    const go = () => { const L = $('ltv').value, [a, s, r] = S.loan[L], sh = v => v == null ? '–' : v.toFixed(1) + '%';
      $('ltvo').textContent = L + '%'; $('lout').innerHTML = `<div><b>${Math.round(a)}%</b>accepted automatically</div><div><b>${sh(s)}</b>of accepted homes sold for less than the loan</div><div><b>${sh(r)}</b>of referred homes sold for less than the loan</div>`; };
    $('ltv').oninput = go; go(); },
  stress: b => {
    b.innerHTML = `<div class="two"><div><label for="fall">House prices fall by <output id="fo"></output></label><input type="range" id="fall" min="0" max="40" value="28"><p style="margin:8px 0 6px;font-weight:600;font-size:16px">Selling conditions</p><div class="seg" id="cond" role="group" aria-label="Selling conditions"></div><p class="note">Normal, tougher (as in 2022–23) or severe (as in 2007–09)</p></div><div><div class="big" id="so" style="margin-top:0"></div><div id="st"></div></div></div>`;
    let c = 2; const N = ['Today', 'Central', 'Severe'];
    const go = () => { const f = +$('fall').value, r = S.stress[N[c]][f]; $('fo').textContent = f + '%'; $('so').innerHTML = `<div><b>${r[0]}%</b>shortfall if every home were sold</div><div><b>${r[1]}%</b>loans as a share of home values</div><div><b>${r[2]}%</b>of loans exceed the home’s value</div>`; $('st').innerHTML = bars({ bars: TY.map((t, i) => [t, r[5][i], r[5][i] + '%', i === 3]), max: 60 }) + note('Shortfall by property type, as a share of balances'); };
    seg($('cond'), ['Normal', 'Tougher', 'Severe'], c, i => { c = i; go(); }); $('fall').oninput = go; go(); },
  index: b => {
    const COL = ['#007c9c', '#c2410c', '#5b4bb5', '#b8860b'], G = '#a9b6b4';
    const V = [['Property type', { 'Terraced': S.index.type.Terraced, 'Semi-detached': S.index.type.SemiDetached, 'Detached': S.index.type.Detached, 'Flat': S.index.type.Flat }, COL], ['Area', S.index.area, null], ['Price segment', S.index.segment, COL], ['Method', { 'Median price': S.methods['Median price'], 'Regression, rolling': S.methods['Hedonic, rolling window'], 'Repeat sales': S.methods['Repeat sales'], 'Official index': S.methods['Official UK HPI'] }, COL]];
    b.innerHTML = `<div class="seg" id="ixs" role="group" aria-label="Split the index by"></div><div class="chart"><svg role="img" aria-label="Index lines, first quarter of 2016 equals 100"></svg><div class="tip"></div></div>` + note('First quarter of 2016 = 100. Move over the chart for values.') + `<details><summary>Show as a table</summary><div id="ixt" style="overflow-x:auto"></div></details>`;
    const svg = b.querySelector('svg'), tip = b.querySelector('.tip'), Q = S.quarters; let cur = 0;
    const draw = (hv = -1) => {
      const [, d, col] = V[cur], names = Object.keys(d), w = svg.clientWidth, h = svg.clientHeight, L = 36, R = w < 500 ? 134 : 150, T = 12, Bm = 26, all = Object.values(d).flat(), lo = 90, hi = Math.ceil(Math.max(...all) / 10) * 10, X = i => L + i * (w - L - R) / (Q.length - 1), Y = v => T + (hi - v) * (h - T - Bm) / (hi - lo);
      const c = (n, i) => col ? col[i] : n === 'NG1' ? COL[1] : n === 'NG6' ? COL[0] : G; let o = '';
      for (let v = 100; v <= hi; v += 20) o += `<line x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e7e7e7"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
      Q.forEach((q, i) => { if (q.endsWith('Q1') && (+q.slice(0, 4)) % (w < 500 ? 4 : 2) === 0) o += `<text x="${X(i)}" y="${h - 6}" text-anchor="middle">${q.slice(0, 4)}</text>`; });
      const ends = names.map((n, i) => ({ n, i, y: Y(d[n].at(-1)), v: d[n].at(-1) })).sort((a, e) => a.y - e.y); ends.forEach((e, i) => { e.ty = i ? Math.max(e.y, ends[i - 1].ty + 16) : e.y; }); const over = ends.at(-1).ty - (h - Bm); if (over > 0) ends.reverse().forEach((e, i) => { e.ty = Math.min(e.ty, i ? ends[i - 1].ty - 16 : h - Bm); });
      names.map((n, i) => [n, i]).sort((a, e) => (c(...e) === G) - (c(...a) === G)).forEach(([n, i]) => o += `<path d="M${d[n].map((v, k) => X(k).toFixed(1) + ' ' + Y(v).toFixed(1)).join('L')}" fill="none" stroke="${c(n, i)}" stroke-width="2" stroke-linejoin="round"/>`);
      ends.forEach(e => o += `<line x1="${w - R + 1}" y1="${e.y}" x2="${w - R + 9}" y2="${e.ty}" stroke="${c(e.n, e.i)}"/><text x="${w - R + 12}" y="${e.ty + 4}" class="l">${e.n} ${Math.round(e.v)}</text>`);
      if (hv >= 0) { o += `<line x1="${X(hv)}" x2="${X(hv)}" y1="${T}" y2="${h - Bm}" stroke="#56615f"/>`; names.forEach((n, i) => o += `<circle cx="${X(hv)}" cy="${Y(d[n][hv])}" r="4" fill="${c(n, i)}" stroke="#fff" stroke-width="2"/>`); tip.innerHTML = `<b>${Q[hv]}</b><br>` + names.map(n => [n, d[n][hv]]).sort((a, e) => e[1] - a[1]).map(([n, v]) => `${n}: <b>${v.toFixed(0)}</b>`).join('<br>'); tip.style.display = 'block'; tip.style.top = '10px'; const x = X(hv); tip.style.left = Math.max(0, x > (w - R) / 2 ? x - tip.offsetWidth - 12 : x + 12) + 'px'; } else tip.style.display = 'none';
      svg.innerHTML = `<style>text{font:13px "Libre Franklin",system-ui,sans-serif;fill:#56615f}.l{fill:#17201f;font-weight:600}</style>` + o; svg.dataset.g = [L, w - R].join();
      if (hv < 0) $('ixt').innerHTML = table([['Quarter', ...names], ...Q.map((q, k) => [q, ...names.map(n => d[n][k].toFixed(0))]).filter((r, k) => k % 4 === 0 || k === Q.length - 1)]);
    };
    const mv = e => { const [a, z] = svg.dataset.g.split(',').map(Number), x = e.clientX - svg.getBoundingClientRect().left; draw(Math.max(0, Math.min(Q.length - 1, Math.round((x - a) / (z - a) * (Q.length - 1))))); };
    svg.onpointermove = mv; svg.onpointerdown = mv; svg.onpointerleave = () => draw(); seg($('ixs'), V.map(v => v[0]), 0, i => { cur = i; draw(); }); const ro = new ResizeObserver(() => draw()); ro.observe(svg); }
};

// ---------- sections
const tick = '<svg viewBox="0 0 24 24" role="img" aria-label="Answered"><circle cx="12" cy="12" r="12" fill="#007e91"/><path d="M6.5 12.5l3.6 3.6 7.4-8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
$('nav').innerHTML = window.SECTIONS.map(s => `<a href="#${s.id}">${s.title}</a>`).join('');
$('main').innerHTML = window.SECTIONS.map(s => `<section id="${s.id}"><h2>${s.title}</h2><p class="lead">${s.lead}</p>${s.cards.map(c => `<article class="card ${c.fig?.wide ? 'wide' : ''}"><div class="txt"><div class="q">${tick}<h3>${c.q}</h3></div><p>${c.a}</p>${c.more ? `<details><summary>Method and weak points</summary><div>${c.more}</div></details>` : ''}</div>${c.fig ? `<figure>${c.fig.el ? `<div data-el="${c.fig.el}"></div>` : c.fig.bars ? bars(c.fig) + note(c.fig.note) : table(c.fig.table) + note(c.fig.note)}</figure>` : ''}</article>`).join('')}</section>`).join('');
document.querySelectorAll('[data-el]').forEach(b => EL[b.dataset.el](b));

// ---------- map
const cv = $('map'), g = cv.getContext('2d'), RAMP = ['#9cc9d0', '#4fa3b0', '#007e91', '#053b44'], MODES = [
  ['Confidence', h => h[8] < 70 ? 0 : h[8] < 80 ? 1 : h[8] < 87 ? 2 : 3, RAMP, ['Under 70', '70–79', '80–86', '87 or more']],
  ['Error', h => h[6] < -.2 ? 0 : h[6] < -.1 ? 1 : h[6] <= .1 ? 2 : h[6] <= .2 ? 3 : 4, ['#1b64be', '#84b9f3', '#c9cfce', '#f1a274', '#c2410c'], ['20%+ too low', '10–20% too low', 'Within 10%', '10–20% too high', '20%+ too high']],
  ['Price', h => h[4] < 150 ? 0 : h[4] < 200 ? 1 : h[4] < 300 ? 2 : 3, RAMP, ['Under £150k', '£150k–£200k', '£200k–£300k', '£300k or more']]];
let mode = 0, kind = -1, z = 1, px = 0, py = 0, sel = null, shown = H, P = [];
const bx = S.boundary.map(p => p[0]), by = S.boundary.map(p => p[1]), x0 = Math.min(...bx), x1 = Math.max(...bx), y0 = Math.min(...by), y1 = Math.max(...by), KX = Math.cos((y0 + y1) / 2 * Math.PI / 180);
let k, ox, oy; const xy = p => [ox + (p[0] - x0) * KX * k * z + px, oy + (y1 - p[1]) * k * z + py];
const cen = {}; H.forEach(h => { const c = cen[h[10]] ??= [0, 0, 0]; c[0] += h[0]; c[1] += h[1]; c[2]++; });
const paint = () => {
  const w = cv.clientWidth, h = cv.clientHeight, r = devicePixelRatio || 1; if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h);
  k = Math.min((w - 20) / ((x1 - x0) * KX), (h - 20) / (y1 - y0)); ox = (w - (x1 - x0) * KX * k * z) / 2; oy = (h - (y1 - y0) * k * z) / 2;
  g.beginPath(); S.boundary.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...xy(p))); g.closePath(); g.fillStyle = '#f1f5f4'; g.fill(); g.strokeStyle = '#7d8d8a'; g.lineWidth = 1.5; g.stroke();
  const [, f, c] = MODES[mode], rad = 1.7 + z * .6; P = shown.map(xy); c.forEach((q, b) => { g.fillStyle = q; g.beginPath(); shown.forEach((o, i) => { if (f(o) !== b) return; const [x, y] = P[i]; if (x < -5 || y < -5 || x > w + 5 || y > h + 5) return; g.moveTo(x + rad, y); g.arc(x, y, rad, 0, 7); }); g.fill(); });
  g.font = '700 14px "Libre Franklin",system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#fff'; g.fillStyle = '#17201f'; for (const n in cen) { const [x, y] = xy([cen[n][0] / cen[n][2], cen[n][1] / cen[n][2]]); g.strokeText(n, x, y); g.fillText(n, x, y); }
  if (sel) { const [x, y] = xy(sel); g.beginPath(); g.arc(x, y, 8, 0, 7); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#17201f'; g.stroke(); } };
const key = () => { const [, , c, t] = MODES[mode]; $('key').innerHTML = t.map((n, i) => `<span><i style="background:${c[i]}"></i>${n}</span>`).join(''); };
const card = h => { sel = h; const [, , t, m, p, e, er, fsd, cf, q, d, cm] = h, lo = e * Math.exp(-fsd), hi = e * Math.exp(fsd), a = Math.min(lo, p) * .93, b = Math.max(hi, p) * 1.07, X = v => Math.max(9, Math.min(91, (v - a) / (b - a) * 100));
  $('home').innerHTML = `<div><h2 style="font-size:26px">${TY[t]}, about ${m} m², ${d}</h2><p style="margin-top:8px">Sold in ${q} for <b>${gbp(p)}</b>. Estimate: <b>${gbp(e)}</b>, ${Math.abs(er) < .005 ? 'spot on' : pct(Math.abs(er)) + (er > 0 ? ' too high' : ' too low')}.</p>
  <div class="range"><span class="t" style="left:${X(e)}%">Estimate</span><i class="bar" style="left:${X(lo)}%;width:${X(hi) - X(lo)}%"></i><b style="left:${X(e)}%"></b><b class="sold" style="left:${X(p)}%"></b><span class="u" style="left:${X(p)}%">Sold</span></div>
  <p class="note">Likely range (two in three): ${gbp(Math.round(lo))} to ${gbp(Math.round(hi))}. FSD ${pct(fsd)}. Confidence score <b>${cf}</b>.</p><button type="button" id="next" style="margin-top:12px">Show another home</button></div>
  <div><h3 style="margin-bottom:6px">Its five strongest comparables</h3><div class="comps" style="overflow-x:auto">${table([['Weight', 'Distance', 'Months earlier', 'Size', 'Price, updated', 'Adjusted'], ...cm.map(c => [c[0] + '%', c[1] + ' m', c[2], c[3] + ' m²', gbp(c[4]), gbp(c[5])])])}</div><p class="note">Up to 25 comparables are used, then the regression and any earlier sale are blended in. Prices are rounded to £5,000, sizes to 5 m² and distances to 50 m.</p></div>`;
  $('next').onclick = () => { card(shown[Math.floor(Math.random() * shown.length)]); $('next').focus(); }; paint(); };
seg($('mode'), MODES.map(m => m[0]), 0, i => { mode = i; key(); paint(); });
seg($('kind'), ['All', ...TY], 0, i => { kind = i - 1; shown = kind < 0 ? H : H.filter(h => h[2] === kind); paint(); });
const zoom = f => { const n = Math.max(1, Math.min(10, z * f)); px *= n / z; py *= n / z; z = n; if (z === 1) px = py = 0; cv.style.touchAction = z > 1 ? 'none' : 'pan-y'; paint(); }; $('in').onclick = () => zoom(1.7); $('out').onclick = () => zoom(1 / 1.7);
let drag = null; cv.onpointerdown = e => { drag = [e.clientX, e.clientY, px, py, 0]; cv.setPointerCapture(e.pointerId); };
cv.onpointermove = e => { if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; if (Math.hypot(dx, dy) > 5) drag[4] = 1; if (z > 1 && drag[4]) { px = drag[2] + dx; py = drag[3] + dy; paint(); } };
cv.onpointercancel = () => drag = null;
cv.onpointerup = e => { if (drag && !drag[4]) { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let m = 400, s = null; P.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < m) { m = d; s = shown[i]; } }); if (s) card(s); } drag = null; };
key(); card(H.find(h => h[2] === 1 && Math.abs(h[6]) > .03 && Math.abs(h[6]) < .06 && h[8] > 84 && h[11].every(c => c[1] < 400)) || H[0]);
const mo = new ResizeObserver(paint); mo.observe(cv); document.fonts?.ready.then(paint);
}
