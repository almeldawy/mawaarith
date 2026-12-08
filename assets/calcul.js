/* Partage des successions selon « Al-Moulakhkhas Al-Fiqhi » (Livre des héritages), Cheikh Sâlih Al-Fawzân.
   Toutes les parts sont des fractions exactes. Les numéros « ch » renvoient aux chapitres du livre (sub-13-N). */
(function (racine) {
'use strict';
const pgcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a < 0n ? -a : a; };
const F = (n, d = 1) => { n = BigInt(n); d = BigInt(d); const g = pgcd(n, d) || 1n; return { n: n / g, d: d / g }; };
const plus = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
const moins = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
const fois = (a, b) => F(a.n * b.n, a.d * b.d);
const div = (a, b) => F(a.n * b.d, a.d * b.n);
const cmp = (a, b) => { const x = a.n * b.d - b.n * a.d; return x < 0n ? -1 : x > 0n ? 1 : 0; };
const max = (...l) => l.reduce((a, b) => (cmp(b, a) > 0 ? b : a));
const min = (...l) => l.reduce((a, b) => (cmp(b, a) < 0 ? b : a));
const ppcm = (a, b) => (a / pgcd(a, b)) * b;
const ZERO = F(0), UN = F(1);
const texte = (f) => (f.d === 1n ? `${f.n}` : `${f.n}/${f.d}`);
const nombre = (f) => Number(f.n * 1000000000000n / f.d) / 1e12;

// s : singulier, p : pluriel, max : nombre maximal
const HERITIERS = {
  epoux: { s: 'Époux', max: 1 }, epouse: { s: 'Épouse', p: 'Épouses', max: 4 },
  fils: { s: 'Fils', p: 'Fils' }, fille: { s: 'Fille', p: 'Filles' },
  pfils: { s: 'Fils du fils', p: 'Fils du fils' }, pfille: { s: 'Fille du fils', p: 'Filles du fils' },
  apfils: { s: 'Fils du fils du fils', p: 'Fils du fils du fils' }, apfille: { s: 'Fille du fils du fils', p: 'Filles du fils du fils' },
  pere: { s: 'Père', max: 1 }, mere: { s: 'Mère', max: 1 }, gpere: { s: 'Grand-père paternel', max: 1 },
  gmm: { s: 'Grand-mère, mère de la mère', max: 1 }, gmp: { s: 'Grand-mère, mère du père', max: 1 }, agm: { s: 'Arrière-grand-mère héritière', p: 'Arrière-grands-mères héritières', max: 3 },
  fg: { s: 'Frère germain', p: 'Frères germains' }, sg: { s: 'Sœur germaine', p: 'Sœurs germaines' },
  fc: { s: 'Frère consanguin', p: 'Frères consanguins' }, sc: { s: 'Sœur consanguine', p: 'Sœurs consanguines' },
  fu: { s: 'Frère utérin', p: 'Frères utérins' }, su: { s: 'Sœur utérine', p: 'Sœurs utérines' },
  nevg: { s: 'Fils de frère germain', p: 'Fils de frère germain' }, nevc: { s: 'Fils de frère consanguin', p: 'Fils de frère consanguin' },
  pnevg: { s: 'Petit-fils de frère germain', p: 'Petits-fils de frère germain' }, pnevc: { s: 'Petit-fils de frère consanguin', p: 'Petits-fils de frère consanguin' },
  ong: { s: 'Oncle paternel germain', p: 'Oncles paternels germains' }, onc: { s: 'Oncle paternel consanguin', p: 'Oncles paternels consanguins' },
  cog: { s: "Fils d'oncle paternel germain", p: "Fils d'oncle paternel germain" }, coc: { s: "Fils d'oncle paternel consanguin", p: "Fils d'oncle paternel consanguin" },
  agnat: { s: 'Agnat plus éloigné', p: 'Agnats plus éloignés' },
};
const LOINTAINS = ['nevg', 'nevc', 'pnevg', 'pnevc', 'ong', 'onc', 'cog', 'coc', 'agnat'];
const FEMININ = new Set(['epouse', 'fille', 'pfille', 'apfille', 'mere', 'gmm', 'gmp', 'agm', 'sg', 'sc', 'su']);
const nom = (k, n) => (n > 1 && HERITIERS[k].p) || HERITIERS[k].s;

/* options.grandPere : 'exclut' (avis retenu par le livre) ou 'partage' (doctrine de Zayd ibn Thâbit) */
function partager(saisie, options = {}) {
  const h = {};
  for (const k in HERITIERS) h[k] = Math.min(HERITIERS[k].max || 99, Math.max(0, Math.trunc(Number(saisie[k]) || 0)));
  const parts = [], exclus = [], notes = [];
  const ajoute = (k, part, mode, raison, ch) => { if (h[k]) parts.push({ k, n: h[k], part, mode, raison, ch }); };
  const ecarte = (k, raison, ch = 14) => { if (h[k]) exclus.push({ k, n: h[k], raison, ch }); };
  const total = () => parts.reduce((s, p) => plus(s, p.part), ZERO);

  const masc = h.fils + h.pfils + h.apfils > 0;
  const desc = masc || h.fille + h.pfille + h.apfille > 0;
  const filles = desc && !masc;
  const fratrie = h.fg + h.sg + h.fc + h.sc + h.fu + h.su;
  const aieul = !h.pere && h.gpere > 0;
  const zayd = options.grandPere === 'partage' && aieul && !masc && h.fg + h.sg + h.fc + h.sc > 0;

  // Conjoint
  ajoute('epoux', desc ? F(1, 4) : F(1, 2), 'fard', desc ? 'Le quart, car la défunte laisse une descendance héritière.' : 'La moitié, car la défunte ne laisse pas de descendance héritière.', 6);
  ajoute('epouse', desc ? F(1, 8) : F(1, 4), 'fard', (desc ? 'Le huitième, car le défunt laisse une descendance héritière.' : 'Le quart, car le défunt ne laisse pas de descendance héritière.') + (h.epouse > 1 ? ' Les épouses se le partagent.' : ''), 6);
  const conjoint = total();

  // Mère et grands-mères
  if (h.mere) {
    if (desc) ajoute('mere', F(1, 6), 'fard', 'Le sixième, en présence de la descendance héritière.', 8);
    else if (fratrie >= 2) ajoute('mere', F(1, 6), 'fard', 'Le sixième, en présence de deux frères ou sœurs ou plus' + (h.pere || (aieul && !zayd) ? ', même si eux-mêmes sont exclus.' : '.'), 8);
    else if (h.pere && conjoint.n) ajoute('mere', fois(moins(UN, conjoint), F(1, 3)), 'fard', "Le tiers du reste après la part du conjoint : c'est l'un des deux cas de 'Umar (Al-'Umariyyatân).", 8);
    else ajoute('mere', F(1, 3), 'fard', 'Le tiers, sans descendance héritière ni groupe de frères et sœurs.', 8);
    for (const k of ['gmm', 'gmp', 'agm']) ecarte(k, 'La mère exclut les grands-mères de tous les côtés.', 9);
  } else {
    const proches = h.gmm + h.gmp, nb = proches || h.agm;
    for (const k of proches ? ['gmm', 'gmp'] : ['agm'])
      ajoute(k, F(h[k], 6 * (nb || 1)), 'fard', (nb > 1 ? 'Le sixième, partagé à égalité entre les grands-mères de même degré.' : "Le sixième, en l'absence de la mère.") + (k === 'gmp' && h.pere ? " La mère du père hérite même si le père est vivant." : ''), 9);
    if (proches) ecarte('agm', 'Une grand-mère plus proche prend seule le sixième.', 9);
  }

  // Descendance féminine à part prescrite, degré par degré
  const niveaux = [['fils', 'fille'], ['pfils', 'pfille'], ['apfils', 'apfille']];
  const rang = niveaux.findIndex(([m]) => h[m]);
  let pris = 0, attente = []; // pris en sixièmes : 0, 3 ou 4
  niveaux.forEach(([m, f], i) => {
    if (rang >= 0 && i >= rang) { if (i > rang) { const r = `Plus proche en degré, le ${nom(niveaux[rang][0], 1).toLowerCase()} l'exclut.`; ecarte(m, r); ecarte(f, r); } return; }
    if (!h[f]) return;
    if (!pris) { pris = h[f] > 1 ? 4 : 3; ajoute(f, F(pris, 6), 'fard', h[f] > 1 ? "Les deux tiers : elles sont deux ou plus, sans mâle qui les rende agnates." : "La moitié : elle est seule, sans mâle qui la rende agnate.", 10); }
    else if (pris === 3) { pris = 4; ajoute(f, F(1, 6), 'fard', "Le sixième, en complément des deux tiers, avec celle qui a la moitié.", 11); }
    else attente.push(f);
  });
  if (rang < 0) attente.forEach((f) => ecarte(f, "Les deux tiers sont déjà pris par les filles d'un degré plus proche, et aucun mâle ne la rend agnate.", 10));

  // Père et grand-père : part prescrite
  const rAieul = (c) => (c === 'pere' ? 'le père' : 'le grand-père');
  const ascendant = h.pere ? 'pere' : aieul ? 'gpere' : null;
  if (h.pere) ecarte('gpere', 'Le père exclut le grand-père.');
  if (ascendant && desc && !zayd) ajoute(ascendant, F(1, 6), 'fard', masc ? "Le sixième, en présence d'un descendant mâle." : 'Le sixième, en présence de filles.', 7);

  // Frères et sœurs utérins
  const ut = h.fu + h.su;
  if (ut) {
    const r = desc ? 'La descendance héritière exclut les utérins.' : ascendant ? `Les utérins sont exclus par ${rAieul(ascendant)}.` : null;
    for (const k of ['fu', 'su']) r ? ecarte(k, r, 12) : ajoute(k, ut === 1 ? F(1, 6) : F(h[k], 3 * ut), 'fard', ut === 1 ? 'Le sixième : utérin unique, sans descendant ni ascendant mâle héritier.' : "Le tiers, partagé à égalité entre tous les utérins, hommes et femmes.", 12);
  }

  // Agnats : groupe = [[classe, poids]...]. Le premier groupe trouvé prend le reste.
  let groupe = null, rGroupe = '', chGroupe = 13, bloqueur = '';
  const prend = (classes, raison, ch, qui) => { groupe = classes.filter(([k]) => h[k]); rGroupe = raison; chGroupe = ch; bloqueur = qui; };
  const DOUBLE = "au mâle l'équivalent de la part de deux femelles";
  let akdariyya = false;

  if (rang >= 0) {
    const [m, f] = niveaux[rang];
    prend([[m, 2], [f, 1], ...attente.map((a) => [a, 1])], h[f] || attente.length ? `Le reste par agnation, ${DOUBLE}.` : 'Le reste par agnation : descendant mâle le plus proche.', 13, `le ${nom(m, 1).toLowerCase()}`);
  } else if (zayd) {
    partageZayd();
    bloqueur = 'le grand-père';
  } else if (ascendant) prend([[ascendant, 1]], desc ? 'Plus le reste par agnation.' : "Le reste par agnation, en l'absence d'enfant et d'enfant du fils.", 7, rAieul(ascendant));

  const exclutFratrie = bloqueur;
  if (!bloqueur) {
    if (h.fg) prend([['fg', 2], ['sg', 1]], h.sg ? `Le reste par agnation, ${DOUBLE}.` : 'Le reste par agnation : agnat mâle le plus proche.', 13, 'le frère germain');
    else if (h.sg && filles) prend([['sg', 1]], 'Le reste : avec les filles, la sœur germaine devient agnate (agnation avec un autre).', 12, 'la sœur germaine, agnate avec les filles,');
    else if (h.sg) ajoute('sg', h.sg > 1 ? F(2, 3) : F(1, 2), 'fard', h.sg > 1 ? 'Les deux tiers : deux sœurs germaines ou plus, sans frère germain, descendant ni ascendant mâle.' : 'La moitié : sœur germaine seule, sans frère germain, descendant ni ascendant mâle.', 11);
    if (!bloqueur) {
      if (h.fc) prend([['fc', 2], ['sc', 1]], h.sc ? `Le reste par agnation, ${DOUBLE}.` : 'Le reste par agnation : agnat mâle le plus proche.', 13, 'le frère consanguin');
      else if (h.sc && filles) prend([['sc', 1]], 'Le reste : avec les filles, la sœur consanguine devient agnate (agnation avec un autre).', 12, 'la sœur consanguine, agnate avec les filles,');
      else if (h.sc) {
        if (h.sg > 1) ecarte('sc', 'Les sœurs germaines ont déjà pris les deux tiers, et aucun frère consanguin ne la rend agnate.', 11);
        else if (h.sg) ajoute('sc', F(1, 6), 'fard', 'Le sixième, en complément des deux tiers, avec la sœur germaine qui a la moitié.', 11);
        else ajoute('sc', h.sc > 1 ? F(2, 3) : F(1, 2), 'fard', h.sc > 1 ? 'Les deux tiers : deux sœurs consanguines ou plus, sans germains ni frère consanguin.' : 'La moitié : sœur consanguine seule, sans germains ni frère consanguin.', 11);
      }
    } else for (const k of ['fc', 'sc']) ecarte(k, `Exclusion par ${bloqueur.replace(/,$/, '')}.`);
  } else if (!zayd) for (const k of ['fg', 'sg', 'fc', 'sc']) ecarte(k, `Exclusion par ${exclutFratrie}${ascendant === 'gpere' && rang < 0 ? ", selon l'avis retenu dans le livre" : ''}.`, ascendant === 'gpere' && rang < 0 ? 7 : 14);

  for (const k of LOINTAINS) {
    if (!h[k]) continue;
    if (bloqueur) ecarte(k, `Exclusion par ${bloqueur.replace(/,$/, '')}.`);
    else prend([[k, 1]], "Le reste par agnation : agnat mâle le plus proche du défunt.", 13, `le ${nom(k, 1).toLowerCase()}`.replace(/^le (agnat|oncle)/, "l'$1"));
  }

  // 'Awl, agnation, radd
  let somme = total(), awl = null, radd = false, reste = ZERO;
  if (cmp(somme, UN) > 0) {
    const base = parts.reduce((b, p) => ppcm(b, p.part.d), 1n);
    awl = { de: base, a: somme.n * (base / somme.d) };
    parts.forEach((p) => { p.part = div(p.part, somme); });
    somme = UN;
    if (akdariyya) {
      const g = parts.find((p) => p.k === 'gpere'), s = parts.find((p) => p.k === 'sg' || p.k === 'sc'), t = plus(g.part, s.part);
      g.part = fois(t, F(2, 3)); s.part = fois(t, F(1, 3));
    }
  }
  if (groupe) {
    const r = moins(UN, somme), tetes = groupe.reduce((t, [k, p]) => t + h[k] * p, 0);
    for (const [k, poids] of groupe) {
      const deja = parts.find((p) => p.k === k), part = fois(r, F(h[k] * poids, tetes));
      if (deja) { if (r.n) { deja.part = plus(deja.part, part); deja.mode = 'fard + agnation'; deja.raison += ' ' + rGroupe; } }
      else if (r.n) ajoute(k, part, 'agnation', rGroupe, chGroupe);
      else ecarte(k, "Agnat, mais les parts prescrites ont épuisé la succession : il ne reste rien.", 13);
    }
    if (!r.n && ut && !exclus.some((e) => e.k === 'fu' || e.k === 'su') && h.epoux && (h.mere || h.gmm + h.gmp + h.agm) && ut > 1 && groupe[0][0] === 'fg')
      notes.push("Ce cas est connu sous le nom d'Al-Mushtarakah. Le livre ne le nomme pas : sa règle générale est appliquée (l'agnat tombe s'il ne reste rien). D'autres savants, dont Mâlik et Ach-Châfi'î, associent les germains au tiers des utérins.");
  } else if (cmp(somme, UN) < 0) {
    const proches = parts.filter((p) => p.k !== 'epoux' && p.k !== 'epouse');
    if (proches.length) {
      const base = proches.reduce((s, p) => plus(s, p.part), ZERO), dispo = moins(UN, conjoint);
      proches.forEach((p) => { p.part = fois(div(p.part, base), dispo); });
      radd = true;
    } else reste = moins(UN, somme);
  }
  const ordre = Object.keys(HERITIERS);
  parts.sort((a, b) => ordre.indexOf(a.k) - ordre.indexOf(b.k));
  parts.forEach((p) => { p.chacun = div(p.part, F(p.n)); });
  return { parts, exclus, notes, awl, radd, reste, base: parts.reduce((b, p) => ppcm(b, p.chacun.d), reste.d) };

  // Grand-père avec les frères et sœurs, doctrine de Zayd (chapitres 15 et 16)
  function partageZayd() {
    const R = moins(UN, total()), six = F(1, 6);
    if (cmp(R, six) <= 0) {
      const g = h.sg + h.sc === 1 && !h.fg && !h.fc && h.epoux && h.mere && !desc;
      ajoute('gpere', six, 'fard', 'Le sixième complet, qui lui est garanti.', 15);
      if (g) {
        akdariyya = true;
        ajoute(h.sg ? 'sg' : 'sc', F(1, 2), 'fard', "Cas d'Al-Akdariyyah : la moitié lui est attribuée, puis sa part et celle du grand-père sont réunies et partagées, deux parts pour lui et une pour elle.", 15);
        notes.push("Al-Akdariyyah : le livre la cite comme exception sans en détailler le calcul. C'est la solution connue de Zayd ibn Thâbit qui est appliquée.");
      } else for (const k of ['fg', 'sg', 'fc', 'sc']) ecarte(k, 'Après les parts prescrites et le sixième du grand-père, il ne reste rien aux frères et sœurs.', 15);
      return;
    }
    const tetes = 2 + 2 * (h.fg + h.fc) + h.sg + h.sc;
    const partage = fois(R, F(2, tetes)), tiers = fois(R, F(1, 3)), seul = cmp(R, UN) === 0, g = max(partage, tiers, six);
    const egal = [[partage, 'le partage avec les frères et sœurs'], [tiers, seul ? 'le tiers du bien' : 'le tiers du reste'], [six, 'le sixième du bien']].filter(([v]) => cmp(v, g) === 0).map(([, t]) => t);
    ajoute('gpere', g, cmp(g, partage) === 0 ? 'agnation' : 'fard', `Le plus avantageux pour lui : ${egal.join(', ou ')}${egal.length > 1 ? ' (égaux ici)' : ''}.`, 15);
    let r = moins(R, g);
    const donne = (m, f, q, raison, ch) => { const t = 2 * h[m] + h[f]; ajoute(m, fois(q, F(2 * h[m], t)), 'agnation', raison, ch); ajoute(f, fois(q, F(h[f], t)), 'agnation', raison, ch); };
    const G = h.fg + h.sg, C = h.fc + h.sc;
    if (G) {
      const q = h.fg ? r : min(r, h.sg > 1 ? F(2, 3) : F(1, 2));
      donne('fg', 'sg', q, C ? "Les consanguins sont comptés face au grand-père (Al-Mu'âddah), puis les germains reprennent leur part." : 'Ce qui reste après la part du grand-père.', C ? 16 : 15);
      r = moins(r, q);
    }
    if (C) {
      if (r.n) donne('fc', 'sc', r, G ? 'Ce qui reste après la part de la sœur germaine.' : 'Ce qui reste après la part du grand-père.', G ? 16 : 15);
      else for (const k of ['fc', 'sc']) ecarte(k, "Comptés face au grand-père (Al-Mu'âddah), puis écartés par les germains.", 16);
    }
  }
}

/* Enfant à naître et héritier disparu : chacun reçoit la moindre part des suppositions, le reste est suspendu (chapitres 19 et 20). */
const A_NAITRE = { defunt: ['fils', 'fille'], fils: ['pfils', 'pfille'], germain: ['fg', 'sg'], consanguin: ['fc', 'sc'], uterin: ['fu', 'su'], neveu: ['nevg', null] };
function partagerAvecPrudence(saisie, { aNaitre, disparu, ...options } = {}) {
  let cas = [{ h: { ...saisie }, t: [] }];
  const multiplie = (supp) => { cas = cas.flatMap((c) => supp.map(([ajouts, t]) => { const h = { ...c.h }; for (const k of ajouts) if (k) h[k] = Math.min(HERITIERS[k].max || 99, (Number(h[k]) || 0) + 1); return { h, t: [...c.t, t] }; })); };
  if (aNaitre) { const [m, f] = A_NAITRE[aNaitre]; multiplie([[[], 'mort-né'], [[m], 'un garçon'], [[f], 'une fille'], [[m, f], 'un garçon et une fille'], [[m, m], 'deux garçons'], [[f, f], 'deux filles']]); }
  if (disparu) multiplie([[[disparu], 'disparu vivant'], [[], 'disparu mort']]);
  const resultats = cas.map((c) => ({ titre: c.t.join(', '), r: partager(c.h, options) }));
  const parts = [];
  for (const k in HERITIERS) {
    const n = Math.min(HERITIERS[k].max || 99, Math.max(0, Math.trunc(Number(saisie[k]) || 0)));
    if (!n) continue;
    const v = resultats.map(({ r }) => { const p = r.parts.find((x) => x.k === k); return p ? p.chacun : ZERO; });
    const bas = min(...v), haut = max(...v);
    parts.push({ k, n, chacun: bas, part: fois(bas, F(n)), haut });
  }
  return { parts, suspendu: moins(UN, parts.reduce((s, p) => plus(s, p.part), ZERO)), cas: resultats };
}

/* Droits liés à la succession, dans l'ordre : frais funéraires, dettes, legs (limite du tiers), puis héritage (chapitre 4). Montants en centimes. */
function actifNet({ biens = 0, frais = 0, dettes = 0, legs = 0, accord = false }) {
  const apresDettes = Math.max(0, biens - frais - dettes), tiers = Math.floor(apresDettes / 3);
  const legsExecute = Math.min(legs, accord ? apresDettes : tiers);
  return { manque: Math.max(0, frais + dettes - biens), apresDettes, tiers, legsExecute, legsReduit: legsExecute < legs, net: apresDettes - legsExecute };
}

const api = { HERITIERS, FEMININ, A_NAITRE, nom, partager, partagerAvecPrudence, actifNet, texte, nombre, F };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else racine.Calcul = api;
})(this);
