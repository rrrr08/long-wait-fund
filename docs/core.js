// Pure logic: prediction, goals, allocation, matching. No DOM, so it can be tested in Node.
(function (root) {
  const clip = (v, a, b) => Math.min(b, Math.max(a, v));
  const RULES = { minGift: 1, maxGift: 1000, matchCapPerDay: 20, topShare: 0.2, minPets: 3, windowDays: 100 };

  function features(p, model) {
    const breed = model.breeds.find(b => b.id === p.breed);
    const words = (p.story || '').trim().split(/\s+/).filter(Boolean).length;
    const v = {
      is_cat: p.type === 2 ? 1 : 0, age: clip(p.age, 0, 120), female: p.gender === 2 ? 1 : 0, group: clip(p.quantity, 1, 10),
      size: p.size, fur: p.fur, vaccinated: p.vaccinated, dewormed: p.dewormed, sterilized: p.sterilized, health: clip(p.health, 1, 3),
      fee: clip(p.fee, 0, 1000), photos: clip(p.photos, 0, 15), words: clip(words, 0, 400), breed_n: breed ? breed.n : 0,
      mixed: p.breed === 307 || p.crossbreed ? 1 : 0, colors: clip(p.colors, 1, 3)
    };
    return model.features.map(f => { if (!Number.isFinite(v[f])) throw new Error('Missing value: ' + f); return v[f]; });
  }
  function predictVector(x, model) {
    const s = [0, 0, 0, 0, 0];
    model.trees.forEach((t, k) => { let n = t[0]; while (n.length > 1) n = t[x[n[0]] <= n[1] ? n[2] : n[3]]; s[k % 5] += n[0]; });
    const m = Math.max(...s), e = s.map(z => Math.exp(z - m)), t = e.reduce((a, b) => a + b, 0);
    return e.map(z => z / t);
  }
  function predict(p, model) {
    const probs = predictVector(features(p, model), model);
    const days = probs.reduce((a, q, i) => a + q * model.days[i], 0);
    return { probs, long: probs[4], days, pct: model.pct.filter(q => q <= probs[4]).length - 1 };
  }
  const goal = p => Math.max(1, Math.round(p.pred.days * p.daily)) * p.quantity;
  const gap = p => Math.max(0, goal(p) - p.raised);

  // The rule tested in the notebook: support the fifth of the pool most likely to wait 100+ days.
  function shortlist(pets) {
    const open = pets.filter(p => gap(p) > 0).sort((a, b) => b.pred.long - a.pred.long || (a.id < b.id ? -1 : 1));
    return open.slice(0, Math.max(RULES.minPets, Math.ceil(pets.length * RULES.topShare)));
  }
  // Whole-ringgit split weighted by chance of a long wait, never above a pet's gap. Leftover moves to the next pets.
  // A donor who came for one pet can put that pet first; whatever its goal does not need follows the usual rule.
  function allocate(amount, pets, firstId) {
    let left = Math.floor(amount); const give = new Map(), first = pets.find(p => p.id === firstId);
    if (first && gap(first) > 0 && left > 0) { const g = Math.min(gap(first), left); give.set(first.id, g); left -= g; }
    const room = p => gap(p) - (give.get(p.id) || 0);
    let list = shortlist(pets);
    while (left > 0) {
      list = list.filter(p => room(p) > 0);
      if (!list.length) { list = pets.filter(p => room(p) > 0).sort((a, b) => b.pred.long - a.pred.long).slice(0, RULES.minPets); if (!list.length) break; }
      const w = list.reduce((a, p) => a + p.pred.long, 0); const start = left;
      for (const p of list) { const g = Math.min(room(p), left, Math.max(1, Math.floor(start * p.pred.long / w))); if (g > 0) { give.set(p.id, (give.get(p.id) || 0) + g); left -= g; } if (!left) break; }
    }
    return { lines: [...give].map(([id, rm]) => ({ id, rm })), unspent: left };
  }
  // Matching follows completed gifts only, so clicks and page views earn nothing.
  const match = (amount, usedToday, pool) => Math.max(0, Math.min(Math.floor(amount), RULES.matchCapPerDay - usedToday, pool));
  function checkGift(a) {
    if (!Number.isFinite(a) || a !== Math.floor(a)) return 'Enter a whole number of ringgit.';
    if (a < RULES.minGift) return 'The smallest gift is RM ' + RULES.minGift + '.';
    if (a > RULES.maxGift) return 'The largest single gift is RM ' + RULES.maxGift + '.';
    return '';
  }
  const api = { RULES, features, predictVector, predict, goal, gap, shortlist, allocate, match, checkGift };
  if (typeof module !== 'undefined') module.exports = api; else root.Core = api;
})(this);
