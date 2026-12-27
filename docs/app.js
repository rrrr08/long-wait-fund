(function () {
  const M = window.MODEL, R = window.RESULTS, C = window.Core, $ = id => document.getElementById(id), KEY = 'long-wait-fund-v1';
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), rm = n => 'RM ' + Math.round(n).toLocaleString('en-MY'), pc = v => Math.round(v * 100) + '%';
  const today = () => new Date().toISOString().slice(0, 10);
  const fresh = () => ({ pets: window.DEMO_PETS.map(p => ({ ...p })), pool: 500, ledger: [] });
  let S; try { S = JSON.parse(localStorage.getItem(KEY)); if (!S || !Array.isArray(S.pets) || !Array.isArray(S.ledger) || !Number.isFinite(S.pool)) S = null; } catch (e) { S = null; }
  S = S || fresh();
  const score = () => S.pets.forEach(p => { p.pred = C.predict(p, M); });
  try { score(); } catch (e) { S = fresh(); score(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: the session still works */ } };
  const byId = id => S.pets.find(p => p.id === id), used = () => S.ledger.filter(l => l.day === today()).reduce((a, l) => a + l.match, 0);
  let first = null; // the pet a donor chose to help first, if any
  const amount = () => Number($('amount').value || NaN);
  const age = m => m < 12 ? m + (m === 1 ? ' month' : ' months') : Math.floor(m / 12) + (m < 24 ? ' year' : ' years');
  const plan = a => { const m = C.match(a, used(), S.pool); const open = S.pets.reduce((t, p) => t + C.gap(p), 0); const mm = Math.max(0, Math.min(m, open - a)); return { m: mm, open, r: C.allocate(a + mm, S.pets, first) }; };
  const lines = r => '<table><tbody>' + r.lines.map(l => `<tr><td>${esc(byId(l.id).name)}</td><td>${rm(l.rm)}</td></tr>`).join('') + '</tbody></table>';

  function drawGive() {
    const a = amount(), e = C.checkGift(a), btn = $('give').querySelector('.primary');
    document.querySelectorAll('#chips button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === a)));
    $('err').textContent = e; btn.disabled = !!e; if (e) { $('preview').innerHTML = ''; return; }
    drawFirst(); const p = plan(a); if (a > p.open) { $('err').textContent = p.open ? `Only ${rm(p.open)} is still needed. Please choose a smaller gift.` : 'Every pet has reached its goal. Thank you.'; btn.disabled = true; $('preview').innerHTML = ''; return; }
    btn.textContent = `Give ${rm(a)} (demo)`;
    $('preview').innerHTML = `<p>${p.m ? `A sponsor adds <strong>${rm(p.m)}</strong>, so <strong>${rm(a + p.m)}</strong> goes to:` : `<strong>${rm(a)}</strong> goes to:`}</p>` + lines(p.r);
  }
  function drawFirst() {
    const p = first && byId(first); if (!p || !C.gap(p)) first = null;
    $('first').hidden = !first; $('first').innerHTML = first ? `<strong>${esc(p.name)}</strong> comes first, up to the ${rm(C.gap(p))} still needed. The rest follows the queue. <button type="button" id="unfirst">Use the queue only</button>` : '';
    if (first) $('unfirst').onclick = () => { first = null; drawFirst(); drawGive(); $('amount').focus(); };
  }
  function drawPet(id) {
    const p = byId(id); if (!p) { $('petbody').innerHTML = '<h1>Pet not found</h1><p class="lead">This link may be from another device, or the pet may have left the fund.</p><p><a href="#fund">See all pets</a></p>'; return; }
    const g = C.goal(p), left = C.gap(p), next = C.shortlist(S.pets).some(q => q.id === id), many = p.quantity > 1, local = !id.startsWith('demo');
    $('petbody').innerHTML = `<h1>Help ${esc(p.name)}</h1><p class="lead">${p.type === 2 ? 'Cat' : 'Dog'}, ${age(p.age)}${many ? ', ' + p.quantity + ' together' : ''}. ${esc(p.story)}</p>
      <div class="panel"><p><strong>${pc(p.pred.long)}</strong> chance of waiting over 100 days. The average listing is ${pc(M.base)}.</p><p class="muted">${left === 0 ? 'The care goal has been reached. Thank you.' : next ? 'Next in line for gifts.' : 'Other pets here are likely to wait longer, so they come first in the queue. You can still choose to help here first.'}</p>
      <div class="bar" role="img" aria-label="${rm(p.raised)} of ${rm(g)} raised"><i style="width:${Math.min(100, p.raised / g * 100)}%"></i></div><p class="muted">${rm(p.raised)} of ${rm(g)}: about ${Math.round(p.pred.days)} days of care at ${rm(p.daily)} a day${many ? ' each' : ''}</p>
      ${left ? `<button class="primary" type="button" id="p-give">Give to ${esc(p.name)} first</button> ` : ''}<button type="button" id="p-copy">Copy link</button><p id="p-msg" class="muted" role="status"></p>
      <p class="muted">${local ? 'This pet was added on this device only, so in this demo its link will not open for other people.' : 'Put this link on the pet\u2019s listing or in a group chat. It opens this page.'}</p></div><p><a href="#fund">See all pets</a></p>`;
    if (left) $('p-give').onclick = () => { first = id; location.hash = 'fund'; drawGive(); };
    $('p-copy').onclick = async () => { const u = location.href.split('#')[0] + '#pet=' + encodeURIComponent(id); try { await navigator.clipboard.writeText(u); $('p-msg').textContent = 'Link copied.'; } catch (e) { $('p-msg').textContent = 'Copy this link: ' + u; } };
  }
  function drawPets() {
    const top = new Set(C.shortlist(S.pets).map(p => p.id));
    $('poolnote').textContent = `Gifts go first to the ${top.size} pets marked "Next in line". The rest follow as goals are met.`;
    $('pets').innerHTML = [...S.pets].sort((a, b) => b.pred.long - a.pred.long).map(p => { const g = C.goal(p); return `<article class="pet">${top.has(p.id) ? '<span class="tag">Next in line</span>' : ''}<h3><a href="#pet=${encodeURIComponent(p.id)}">${esc(p.name)}</a></h3><p class="muted">${p.type === 2 ? 'Cat' : 'Dog'}, ${age(p.age)}${p.quantity > 1 ? ', ' + p.quantity + ' together' : ''}</p><p>${esc(p.story)}</p><p><strong>${pc(p.pred.long)}</strong> chance of waiting over 100 days</p><div class="bar" role="img" aria-label="${rm(p.raised)} of ${rm(g)} raised"><i style="width:${Math.min(100, p.raised / g * 100)}%"></i></div><p class="muted">${rm(p.raised)} of ${rm(g)} for expected care</p></article>`; }).join('');
  }
  function drawSponsor() {
    $('pool').textContent = rm(S.pool) + ' left'; const t = S.ledger.reduce((a, l) => [a[0] + l.gift, a[1] + l.match], [0, 0]);
    $('poolstat').textContent = `${rm(t[1])} matched against ${rm(t[0])} in gifts so far.`;
    $('ledger').innerHTML = S.ledger.length ? '<div class="scroll"><table><thead><tr><th>Date</th><th>To</th><th>Gift + match</th></tr></thead><tbody>' + [...S.ledger].reverse().slice(0, 50).map(l => `<tr><td>${l.day}</td><td>${l.lines.map(x => esc(x.name)).join(', ')}</td><td>${rm(l.gift)} + ${rm(l.match)}</td></tr>`).join('') + '</tbody></table></div>' : '<p class="muted">No gifts yet.</p>';
  }
  const num = (id, lo, hi, label) => { const v = $(id).value.trim() === '' ? NaN : Number($(id).value); if (!Number.isFinite(v) || v < lo || v > hi) throw new Error(`${label} must be between ${lo} and ${hi}.`); return v; };
  const whole = (...a) => { const v = num(...a); if (v !== Math.floor(v)) throw new Error(a[3] + ' must be a whole number.'); return v; };
  function formPet() {
    return { id: 'new' + Date.now().toString(36), name: $('f-name').value.trim(), type: +$('f-type').value, age: whole('f-age', 0, 255, 'Age'), gender: +$('f-gender').value, breed: +$('f-breed').value, crossbreed: false, size: +$('f-size').value, fur: +$('f-fur').value, vaccinated: +$('f-vaccinated').value, dewormed: +$('f-dewormed').value, sterilized: +$('f-sterilized').value, health: +$('f-health').value, quantity: whole('f-quantity', 1, 20, 'Number of animals'), photos: whole('f-photos', 0, 30, 'Photos'), colors: +$('f-colors').value, fee: num('f-fee', 0, 3000, 'Adoption fee'), daily: num('f-daily', 1, 200, 'Daily care cost'), story: $('f-story').value.trim(), raised: 0 };
  }
  function drawEstimate() {
    try { const p = formPet(); p.pred = C.predict(p, M); $('adderr').textContent = '';
      $('estimate').innerHTML = `<p class="muted">Chance of waiting over 100 days</p><p class="big">${pc(p.pred.long)}</p><p>${p.pred.pct >= 80 ? 'Among the fifth of past listings most likely to wait.' : `Higher than ${Math.max(0, p.pred.pct)} in 100 past listings.`} The average is ${pc(M.base)}.</p><hr><p class="muted">Suggested care goal</p><p class="big">${rm(C.goal(p))}</p><p class="muted">${Math.round(p.pred.days)} expected care days, counted up to day 100, times ${rm(p.daily)} a day${p.quantity > 1 ? ' for each of ' + p.quantity + ' animals' : ''}.</p><p class="muted">This is an estimate from past listings. It can be wrong for any one pet, and changing the form will not by itself change how long a pet waits.</p>`; return p;
    } catch (e) { $('adderr').textContent = e.message; $('estimate').innerHTML = '<p class="muted">Fix the form to see an estimate.</p>'; return null; }
  }
  const breedList = () => { const t = +$('f-type').value; const l = M.breeds.filter(b => b.type === t || (t === 1 && b.id === 307)); $('f-breed').innerHTML = l.sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)).map(b => `<option value="${b.id}">${esc(b.name)}</option>`).join(''); };
  function drawProof() {
    const e = Object.entries(R.policy).sort((a, b) => b[1].share_long - a[1].share_long), mx = 0.7, L = R.policy['Long Wait model'], Q = R.policy['Chance / equal split'];
    $('evidence').innerHTML = `<p class="lead">We replayed past listings from shelters the model had never seen. With money for one pet in five, <strong>${pc(L.share_long)}</strong> of the pets it chose were still waiting after 100 days, against <strong>${pc(Q.share_long)}</strong> by chance.</p><h2>Share of chosen pets still waiting after 100 days</h2>` + e.map(([k, v]) => `<div class="hb ${k === 'Long Wait model' ? 'on' : ''}"><span>${esc(k)}</span><div><i style="width:${v.share_long / mx * 100}%"></i></div><span>${pc(v.share_long)}</span></div>`).join('') + `<h2>What it cannot do</h2><ul><li>It is often wrong about a single pet. It helps when spread over many gifts.</li><li>It learned from older Malaysian listings, so it should be rechecked on current data before real money depends on it.</li><li>It reads too low for people listing a single pet and too high for the largest rescuers. Asking how many pets someone has listed would fix that, but it did not reliably choose better pets and would be easy to fake, so we do not ask.</li><li>It has not been shown that donors give more because of it. That needs a live trial.</li></ul>`;
  }
  const all = () => { drawPets(); drawGive(); drawSponsor(); };
  function route() { const h = location.hash.slice(1), isPet = h.startsWith('pet='); if (isPet) { let id = ''; try { id = decodeURIComponent(h.slice(4)); } catch (e) { /* malformed link: shows not found */ } drawPet(id); }
    const t = isPet ? 'pet' : ['fund', 'shelter', 'sponsor', 'proof'].includes(h) ? h : 'fund'; document.querySelectorAll('main>section').forEach(s => { s.hidden = s.id !== t; }); document.querySelectorAll('nav a').forEach(a => a.getAttribute('href') === '#' + t ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); window.scrollTo(0, 0); }

  $('chips').innerHTML = [10, 20, 50, 100].map(v => `<button type="button" data-v="${v}">${rm(v)}</button>`).join('');
  $('chips').onclick = e => { if (e.target.dataset.v) { $('amount').value = e.target.dataset.v; drawGive(); } }; $('amount').oninput = drawGive;
  $('give').onsubmit = e => { e.preventDefault(); const a = amount(); if (C.checkGift(a)) return drawGive(); const p = plan(a); if (a > p.open) return drawGive();
    p.r.lines.forEach(l => { byId(l.id).raised += l.rm; }); S.pool -= p.m; S.ledger.push({ day: today(), gift: a, match: p.m, lines: p.r.lines.map(l => ({ name: byId(l.id).name, rm: l.rm })) }); save();
    $('r-body').innerHTML = `<p>Your ${rm(a)}${p.m ? ` and ${rm(p.m)} from a sponsor` : ''} went to:</p>` + lines(p.r) + '<p class="muted">Pretend payment. In a live version a payment provider confirms the gift first, then pays the shelter.</p>'; first = null; $('receipt').showModal(); all(); };
  $('r-close').onclick = () => $('receipt').close();
  $('add').oninput = drawEstimate; $('f-type').onchange = () => { breedList(); $('f-daily').value = $('f-type').value === '2' ? 4 : 6; drawEstimate(); };
  $('add').onsubmit = e => { e.preventDefault(); const p = drawEstimate(); if (!p) return; if (!p.name) { $('adderr').textContent = 'Give the pet a name first.'; $('f-name').focus(); return; } S.pets.push(p); save(); $('add').reset(); breedList(); drawEstimate(); all(); location.hash = 'fund'; };
  $('topbtn').onclick = () => { const v = Number($('topup').value); if (!Number.isInteger(v) || v < 1 || v > 100000) { $('toperr').textContent = 'Enter a whole amount from RM 1 to RM 100,000.'; return; } $('toperr').textContent = ''; S.pool += v; save(); all(); };
  $('reset').onclick = () => { S = fresh(); first = null; score(); save(); all(); };
  window.addEventListener('hashchange', route); breedList(); drawEstimate(); drawProof(); all(); route();
})();
