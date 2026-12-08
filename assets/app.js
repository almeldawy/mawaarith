(function () {
'use strict';
const C = window.Calcul, H = C.HERITIERS, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const CLE = 'mawaarith-saisie';
const VIDE = () => ({ sexe: 'h', h: {}, grandPere: 'exclut', aNaitre: '', disparu: '', biens: '', frais: '', dettes: '', legs: '', accord: false });
let E = VIDE();
try { E = Object.assign(VIDE(), JSON.parse(localStorage.getItem(CLE))); } catch (e) {}
const CHAMPS = ['biens', 'frais', 'dettes', 'legs'];
const euros = (c) => (c / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
const pourcent = (f) => (C.nombre(f) * 100).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' %';
const centimes = (v) => { const s = String(v).replace(/[\s  €]/g, '').replace(',', '.'); return s === '' ? 0 : /^\d+(\.\d*)?$/.test(s) ? Math.round(parseFloat(s) * 100) : NaN; };
const lien = (ch) => `<button type="button" class="lien" data-ch="${ch}">${LIVRE.find((c) => c.n === ch).titre}</button>`;

/* Formulaire */
$$('[data-groupe]').forEach((g) => { g.innerHTML = g.dataset.groupe.split(' ').map((k) => `<div class="compte" data-k="${k}"><span>${H[k].max === 1 ? H[k].s : H[k].p}</span><span class="pas"><button type="button" data-d="-1" aria-label="Retirer : ${H[k].s}">−</button><output aria-live="polite">0</output><button type="button" data-d="1" aria-label="Ajouter : ${H[k].s}">+</button></span></div>`).join(''); });
const NAITRE = { defunt: 'Enfant du défunt (son épouse est enceinte)', fils: "Enfant d'un fils du défunt", germain: 'Frère ou sœur germain', consanguin: 'Frère ou sœur consanguin', uterin: 'Frère ou sœur utérin', neveu: "Enfant d'un frère germain" };
const interdit = () => (E.sexe === 'h' ? 'epoux' : 'epouse');

function nettoie() {
  delete E.h[interdit()];
  if (E.sexe === 'f' && E.aNaitre === 'defunt') E.aNaitre = '';
  if (E.disparu === interdit()) E.disparu = '';
}
function affiche() {
  nettoie();
  try { localStorage.setItem(CLE, JSON.stringify(E)); } catch (e) {}
  $$('[name=sexe]').forEach((r) => { r.checked = r.value === E.sexe; });
  $$('[name=grandPere]').forEach((r) => { r.checked = r.value === E.grandPere; });
  CHAMPS.forEach((c) => { const i = $('#' + c); if (document.activeElement !== i) i.value = E[c]; i.setAttribute('aria-invalid', Number.isNaN(centimes(E[c]))); });
  $('#accord').checked = E.accord;
  $$('.compte').forEach((l) => {
    const k = l.dataset.k, n = E.h[k] || 0, b = l.querySelectorAll('button');
    l.hidden = k === interdit(); l.classList.toggle('actif', n > 0);
    l.querySelector('output').textContent = n; b[0].disabled = !n; b[1].disabled = n >= (H[k].max || 99);
  });
  $('#aNaitre').innerHTML = '<option value="">Aucun</option>' + Object.entries(NAITRE).filter(([k]) => k !== 'defunt' || E.sexe === 'h').map(([k, t]) => `<option value="${k}">${t}</option>`).join('');
  $('#aNaitre').value = E.aNaitre;
  $('#disparu').innerHTML = '<option value="">Aucun</option>' + Object.keys(H).filter((k) => k !== interdit() && k !== 'agm' && k !== 'agnat').map((k) => `<option value="${k}">${H[k].s}</option>`).join('');
  $('#disparu').value = E.disparu;
  const fr = ['germain', 'consanguin'].includes(E.aNaitre) || ['fg', 'sg', 'fc', 'sc'].some((k) => E.h[k] || E.disparu === k);
  $('#blocAieul').hidden = !((E.h.gpere || E.disparu === 'gpere') && !E.h.pere && fr);
  resultat();
}

/* Résultat */
function ligne(p, net, extra) {
  const un = p.n > 1 ? `${C.texte(p.chacun)} ${C.FEMININ.has(p.k) ? 'chacune' : 'chacun'}` : '';
  const m = net === null ? '' : euros(Math.round(C.nombre(p.part) * net)) + (p.n > 1 ? `, soit ${euros(Math.round(C.nombre(p.chacun) * net))} ${C.FEMININ.has(p.k) ? 'chacune' : 'chacun'}` : '');
  return `<div class="part"><div class="haut"><b>${p.n > 1 ? p.n + ' ' : ''}${p.n > 1 ? C.nom(p.k, p.n).toLowerCase() : C.nom(p.k, 1)}</b><span class="frac">${C.texte(p.part)}</span></div><div class="trait"><i style="width:${C.nombre(p.part) * 100}%"></i></div><div class="sous"><span>${m || un}</span><span>${pourcent(p.part)}</span></div>${extra}</div>`;
}
function resultat() {
  const v = Object.fromEntries(CHAMPS.map((c) => [c, centimes(E[c])])), faux = CHAMPS.some((c) => Number.isNaN(v[c]));
  const actif = C.actifNet({ ...v, accord: E.accord }), net = !faux && v.biens > 0 ? actif.net : null;
  const nb = Object.values(E.h).reduce((a, b) => a + b, 0), zone = $('#resultat');
  let h = '<h2>Le partage</h2>', bas = '';
  if (faux) h += '<p class="avis">Un montant est illisible. Écrivez par exemple 12500 ou 12500,50.</p>';
  else if (net !== null) {
    h += `<p class="net">À partager entre les héritiers : <b>${euros(net)}</b></p>`;
    if (actif.manque) h += `<p class="avis">Les frais et les dettes dépassent les biens de ${euros(actif.manque)} : il n'y a rien à partager.</p>`;
    else if (actif.legsReduit) h += `<p class="avis">Le legs est ramené à ${euros(actif.legsExecute)}${E.accord ? ', tout ce qui reste après les dettes.' : ', le tiers de ce qui reste après les dettes. Entre plusieurs légataires, la réduction se fait au prorata.'}</p>`;
  }
  if (!nb && !E.aNaitre && !E.disparu) h += '<p>Ajoutez les proches du défunt : le partage s\'affiche ici au fur et à mesure.</p>';
  else if (E.aNaitre || E.disparu) {
    const r = C.partagerAvecPrudence(E.h, { aNaitre: E.aNaitre, disparu: E.disparu, grandPere: E.grandPere });
    h += '<p class="avis">Partage provisoire : chacun reçoit la plus petite part parmi toutes les suppositions.</p>';
    r.parts.forEach((p) => { h += ligne(p, net, `<p>${!p.part.n ? (p.haut.n ? "Rien pour l'instant : sa part dépend de la suite." : "N'hérite dans aucune supposition.") : C.texte(p.haut) === C.texte(p.chacun) ? 'Part identique dans toutes les suppositions.' : `Pourra monter jusqu'à ${C.texte(p.haut)}${p.n > 1 ? ' par personne' : ''}.`}</p>`); });
    h += `<div class="part"><div class="haut"><b>Suspendu</b><span class="frac">${C.texte(r.suspendu)}</span></div><div class="sous"><span>${net === null ? '' : euros(Math.round(C.nombre(r.suspendu) * net))}</span><span>${pourcent(r.suspendu)}</span></div><p>${E.aNaitre ? lien(19) : ''}${E.aNaitre && E.disparu ? ' · ' : ''}${E.disparu ? lien(20) : ''}</p></div>`;
  } else {
    const r = C.partager(E.h, { grandPere: E.grandPere });
    if (r.awl) h += `<p class="avis">Al-'Awl : les parts dépassent la succession. La base passe de ${r.awl.de} à ${r.awl.a}, et chaque part diminue en proportion.</p>`;
    if (r.radd) h += `<p class="avis">Ar-Radd : sans agnat, le surplus revient aux héritiers à part prescrite${E.h.epoux || E.h.epouse ? ', sauf au conjoint' : ''}. ${lien(22)}</p>`;
    r.notes.forEach((n) => { h += `<p class="avis">${n}</p>`; });
    r.parts.forEach((p) => { h += ligne(p, net, `<p>${p.raison} ${lien(p.ch)}</p>`); });
    if (r.reste.n) h += `<div class="part"><div class="haut"><b>Reste</b><span class="frac">${C.texte(r.reste)}</span></div><div class="sous"><span>${net === null ? '' : euros(Math.round(C.nombre(r.reste) * net))}</span><span>${pourcent(r.reste)}</span></div><p>Il revient aux dhawû al-arhâm. Faites établir leur partage par un savant. ${lien(23)}</p></div>`;
    if (r.base > 1n) h += `<p class="net">Le partage tombe juste sur ${r.base} parts.</p>`;
    if (r.exclus.length) h += '<h3>N\'héritent pas ici</h3>' + r.exclus.map((p) => `<div class="part"><b>${p.n > 1 ? p.n + ' ' + C.nom(p.k, p.n).toLowerCase() : C.nom(p.k, 1)}</b><p>${p.raison} ${lien(p.ch)}</p></div>`).join('');
  }
  if (nb || E.aNaitre || E.disparu) bas = '<button type="button" class="clair" id="copier">Copier</button><button type="button" class="clair" id="imprimer">Imprimer</button><button type="button" class="clair" id="vider">Tout effacer</button>';
  zone.innerHTML = h + `<div class="rang">${bas}</div><p class="prive">Faites valider le partage par un savant avant de distribuer les biens. Les montants sont arrondis au centime. Rien n'est envoyé : la saisie reste sur cet appareil.</p>`;
  $('#barreTxt').textContent = nb ? `${nb} proche${nb > 1 ? 's' : ''}` : 'Aucun proche';
}
function enTexte() {
  return [...$('#resultat').children].filter((e) => !e.matches('.rang,.prive')).map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.lien').forEach((l) => l.remove()); return c.matches('.part') ? [...c.children].map((x) => [...x.childNodes].map((y) => y.textContent.trim()).filter(Boolean).join(' : ')).filter(Boolean).join('\n') : c.textContent.trim(); }).join('\n\n');
}

/* Règles et exemples */
const REGLES = [
  ['Époux', '1/2 sans descendance héritière, 1/4 avec elle', 6], ['Épouse(s)', '1/4 sans descendance héritière, 1/8 avec elle', 6],
  ['Père', "1/6 avec un descendant mâle ; 1/6 et le reste avec des filles ; le reste s'il n'y a pas d'enfant", 7], ['Grand-père paternel', "Comme le père en son absence, sauf que la mère garde le tiers entier avec un conjoint", 7],
  ['Mère', '1/6 avec un descendant, ou deux frères et sœurs ou plus ; 1/3 sinon ; le tiers du reste avec le père et un conjoint', 8], ['Grand-mère(s)', '1/6 à partager, sans la mère', 9],
  ['Fille', '1/2 seule, 2/3 à plusieurs, sans fils', 10], ['Fille du fils', 'Comme la fille en son absence ; 1/6 avec une seule fille', 11],
  ['Sœur germaine', '1/2 seule, 2/3 à plusieurs, sans frère germain, descendant, père ni grand-père', 11], ['Sœur consanguine', 'Comme la germaine en son absence ; 1/6 avec une seule germaine', 11],
  ['Frères et sœurs utérins', "1/6 seul, 1/3 à plusieurs, à parts égales, sans descendant, père ni grand-père", 12]];
$('#tRegles').innerHTML = REGLES.map(([a, b, c]) => `<tr><td><button class="lien" data-ch="${c}">${a}</button></td><td>${b}</td></tr>`).join('');
const EXEMPLES = [
  ["Les deux filles de Sa'd ibn ar-Rabî'", 'Épouse, deux filles, oncle paternel', 'h', { epouse: 1, fille: 2, ong: 1 }],
  ["Le jugement d'Ibn Mas'ûd", 'Fille, fille du fils, sœur germaine', 'h', { fille: 1, pfille: 1, sg: 1 }],
  ["Al-'Umariyyatân, avec un époux", 'Époux, père, mère', 'f', { epoux: 1, pere: 1, mere: 1 }], ["Al-'Umariyyatân, avec une épouse", 'Épouse, père, mère', 'h', { epouse: 1, pere: 1, mere: 1 }],
  ["Un cas de 'awl", 'Époux, deux sœurs germaines', 'f', { epoux: 1, sg: 2 }], ['Un cas de radd', 'Épouse, mère, fille', 'h', { epouse: 1, mere: 1, fille: 1 }],
  ["Al-'Ashriyyah, selon Zayd", 'Grand-père, sœur germaine, frère consanguin', 'h', { gpere: 1, sg: 1, fc: 1 }, 1], ["Al-'Ishrîniyyah, selon Zayd", 'Grand-père, sœur germaine, deux sœurs consanguines', 'h', { gpere: 1, sg: 1, sc: 2 }, 1],
  ['Mukhtasarat Zayd', 'Mère, grand-père, sœur germaine, frère et sœur consanguins', 'h', { mere: 1, gpere: 1, sg: 1, fc: 1, sc: 1 }, 1], ["Tis'îniyyat Zayd", 'Mère, grand-père, sœur germaine, deux frères et une sœur consanguins', 'h', { mere: 1, gpere: 1, sg: 1, fc: 2, sc: 1 }, 1],
  ['Al-Akdariyyah, selon Zayd', 'Époux, mère, grand-père, sœur germaine', 'f', { epoux: 1, mere: 1, gpere: 1, sg: 1 }, 1],
  ['Une épouse enceinte', 'Épouse, père, mère, enfant à naître', 'h', { epouse: 1, pere: 1, mere: 1 }, 0, 'defunt']];
$('#lExemples').innerHTML = EXEMPLES.map(([a, b], i) => `<li><button type="button" data-ex="${i}">${a}<small>${b}</small></button></li>`).join('');

/* Livre */
function livre(n) {
  const i = LIVRE.findIndex((c) => c.n === n), c = LIVRE[i], z = $('#livre');
  if (!c) { z.innerHTML = '<h2>Le Livre des héritages</h2><p class="note">Al-Moulakhkhas Al-Fiqhi, Cheikh Sâlih Al-Fawzân. Texte complet, lisible hors ligne.</p><ul class="sommaire">' + LIVRE.map((x) => `<li><button type="button" data-ch="${x.n}">${x.titre}</button></li>`).join('') + '</ul>'; return; }
  const nav = (x, t) => (x ? `<button type="button" class="second" data-ch="${x.n}">${t}</button>` : '');
  z.innerHTML = `<div class="rang"><button type="button" class="second" data-ch="0">Sommaire</button><button type="button" class="second" data-aller="calcul">Retour au calcul</button></div><div class="texte">${c.html}</div><div class="rang">${nav(LIVRE[i - 1], 'Chapitre précédent')}${nav(LIVRE[i + 1], 'Chapitre suivant')}</div>`;
  z.querySelectorAll('.texte table').forEach((t) => { const d = document.createElement('div'); d.className = 'tab'; t.replaceWith(d); d.append(t); });
}

/* Navigation : #calcul, #regles, #exemples, #livre, #livre-7 */
let position = 0, avant = 'calcul';
function route() {
  const m = location.hash.match(/^#(calcul|regles|exemples|livre)(?:-(\d+))?$/);
  if (!m && location.hash === '#resultat') return;
  const v = m ? m[1] : 'calcul';
  $$('.vues>section').forEach((s) => { s.hidden = s.id !== 'v-' + v; });
  $$('[role=tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.vue === v));
  $('main').classList.toggle('large', v !== 'calcul'); $('#barre').hidden = v !== 'calcul';
  if (v === 'livre') livre(Number(m[2]) || 0);
  scrollTo(0, v === 'calcul' && avant !== 'calcul' ? position : 0);
  avant = v;
}
function aller(h) { if (avant === 'calcul') position = scrollY; if (location.hash === '#' + h) route(); else location.hash = h; }
addEventListener('hashchange', route);

document.addEventListener('click', (e) => {
  const b = e.target.closest('button,a'); if (!b) return;
  if (b.id === 'barre') { e.preventDefault(); $('#resultat').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  else if (b.matches('.footnote-ref')) { e.preventDefault(); const d = $('#note'); d.firstElementChild.innerHTML = document.getElementById(b.getAttribute('href').slice(1)).innerHTML; d.showModal(); }
  else if (b.matches('.footnote-back')) { e.preventDefault(); document.getElementById(b.getAttribute('href').slice(1)).scrollIntoView({ block: 'center' }); }
  else if (b.closest('#note')) $('#note').close();
  else if (b.dataset.vue) aller(b.dataset.vue);
  else if (b.dataset.aller) aller(b.dataset.aller);
  else if (b.dataset.ch) { e.preventDefault(); aller(b.dataset.ch === '0' ? 'livre' : 'livre-' + b.dataset.ch); }
  else if (b.dataset.d) { const k = b.closest('.compte').dataset.k; E.h[k] = Math.max(0, (E.h[k] || 0) + Number(b.dataset.d)); affiche(); }
  else if (b.dataset.ex) { const [, , sexe, h, z, n] = EXEMPLES[b.dataset.ex]; Object.assign(E, { sexe, h: { ...h }, grandPere: z ? 'partage' : 'exclut', aNaitre: n || '', disparu: '' }); ouvre(); affiche(); position = 0; avant = 'exemples'; aller('calcul'); $('#resultat').scrollTop = 0; requestAnimationFrame(() => setTimeout(() => { if (innerWidth <= 900) $('#resultat').scrollIntoView(); }, 60)); }
  else if (b.id === 'theme') { const s = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = s; try { localStorage.setItem('mawaarith-theme', s); } catch (x) {} theme(); }
  else if (b.id === 'imprimer') print();
  else if (b.id === 'copier') { const ok = (t) => { b.textContent = t; setTimeout(() => { b.textContent = 'Copier'; }, 2000); }; (navigator.clipboard ? navigator.clipboard.writeText(enTexte()) : Promise.reject()).then(() => ok('Copié'), () => ok('Copie impossible')); }
  else if (b.id === 'vider') { if (b.dataset.sur) { E = VIDE(); affiche(); scrollTo(0, 0); } else { b.dataset.sur = 1; b.textContent = "Confirmer l'effacement"; } }
});
document.addEventListener('input', (e) => { const t = e.target; if (CHAMPS.includes(t.id)) E[t.id] = t.value; else if (t.name === 'sexe' || t.name === 'grandPere') E[t.name] = t.value; else if (t.id === 'accord') E.accord = t.checked; else if (t.id === 'aNaitre' || t.id === 'disparu') E[t.id] = t.value; else return; affiche(); });
const theme = () => { $('#theme').textContent = document.documentElement.dataset.theme === 'dark' ? 'Thème clair' : 'Thème sombre'; };
const ouvre = () => $$('details.bloc').forEach((d) => { d.open = d.id === 'incertain' ? !!(E.aNaitre || E.disparu) : [...d.querySelectorAll('.compte')].some((l) => E.h[l.dataset.k]); });
theme(); ouvre(); affiche(); route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
