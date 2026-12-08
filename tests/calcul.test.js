const test = require('node:test'), assert = require('node:assert/strict');
const C = require('../assets/calcul.js');
const t = (nom, saisie, attendu, opt, base) => test(nom, () => {
  const r = C.partager(saisie, opt), vu = Object.fromEntries(r.parts.map((p) => [p.k, C.texte(p.part)]));
  assert.deepEqual(vu, attendu); if (base) assert.equal(Number(r.base), base);
});
const Z = { grandPere: 'partage' };
// Exemples du livre
t("ch. 10, filles de Sa'd", { epouse: 1, fille: 2, ong: 1 }, { epouse: '1/8', fille: '2/3', ong: '5/24' });
t("ch. 12, jugement d'Ibn Mas'ûd", { fille: 1, pfille: 1, sg: 1 }, { fille: '1/2', pfille: '1/6', sg: '1/3' });
t("ch. 8, 'Umariyya avec époux", { epoux: 1, pere: 1, mere: 1 }, { epoux: '1/2', pere: '1/3', mere: '1/6' });
t("ch. 8, 'Umariyya avec épouse", { epouse: 1, pere: 1, mere: 1, fg: 1 }, { epouse: '1/4', pere: '1/2', mere: '1/4' });
t('ch. 8, grand-père : la mère garde le tiers', { epoux: 1, gpere: 1, mere: 1 }, { epoux: '1/2', mere: '1/3', gpere: '1/6' });
t('ch. 9, mère du père avec le père', { pere: 1, gmp: 1, gmm: 1 }, { pere: '5/6', gmm: '1/12', gmp: '1/12' });
t('ch. 9, la plus proche écarte', { gmp: 1, agm: 2, fils: 1 }, { gmp: '1/6', fils: '5/6' });
t('ch. 7, grand-père avec fils', { gpere: 1, fils: 1 }, { gpere: '1/6', fils: '5/6' });
t('ch. 7, père avec fille', { pere: 1, fille: 1 }, { pere: '1/2', fille: '1/2' });
t('ch. 7, grand-père exclut les frères', { gpere: 1, fg: 2, sc: 1 }, { gpere: '1' });
t('ch. 11, sœur consanguine : sixième', { sg: 1, sc: 2, ong: 1 }, { sg: '1/2', sc: '1/6', ong: '1/3' });
t('ch. 11, sœur consanguine avec son frère', { sg: 1, sc: 1, fc: 1 }, { sg: '1/2', fc: '1/3', sc: '1/6' });
t('ch. 11, deux germaines écartent la consanguine', { sg: 2, sc: 1, ong: 1 }, { sg: '2/3', ong: '1/3' });
t('ch. 12, utérins à égalité', { fu: 1, su: 2, ong: 1 }, { fu: '1/9', su: '2/9', ong: '2/3' });
t('ch. 13, mâle plus bas rend agnate', { fille: 2, pfille: 1, apfils: 1 }, { fille: '2/3', pfille: '1/9', apfils: '2/9' });
t('ch. 13, mâle plus bas, sans besoin', { fille: 1, pfille: 1, apfils: 1 }, { fille: '1/2', pfille: '1/6', apfils: '1/3' });
t('ch. 14, germaine agnate exclut le consanguin', { fille: 1, sg: 1, fc: 1 }, { fille: '1/2', sg: '1/2' });
t('ch. 22, radd sur la fille seule', { fille: 1 }, { fille: '1' });
t('ch. 22, pas de radd au conjoint', { epouse: 1, mere: 1, fille: 1 }, { epouse: '1/8', fille: '21/32', mere: '7/32' });
t('sœurs seules', { sg: 2 }, { sg: '1' });
// Tableaux du chapitre 15
[[{ sg: 1 }, '2/3'], [{ fg: 1 }, '1/2'], [{ sg: 2 }, '1/2'], [{ sg: 3 }, '2/5'], [{ fg: 1, sg: 1 }, '2/5'], [{ fg: 2 }, '1/3'], [{ fc: 1, sc: 2 }, '1/3'], [{ sg: 4 }, '1/3'], [{ fg: 2, sg: 1 }, '1/3'], [{ sg: 5 }, '1/3']].forEach(([s, g], i) =>
  test('ch. 15, sans part prescrite ' + (i + 1), () => assert.equal(C.texte(C.partager({ gpere: 1, ...s }, Z).parts.find((p) => p.k === 'gpere').part), g)));
t('ch. 15, 1re situation', { epoux: 1, gpere: 1, fg: 1 }, { epoux: '1/2', gpere: '1/4', fg: '1/4' }, Z, 4);
t('ch. 15, 2e', { mere: 1, gpere: 1, fg: 5 }, { mere: '1/6', gpere: '5/18', fg: '5/9' }, Z, 18);
t('ch. 15, 3e', { epoux: 1, mere: 1, gpere: 1, fg: 2 }, { epoux: '1/2', mere: '1/6', gpere: '1/6', fg: '1/6' }, Z, 12);
t('ch. 15, 4e', { mere: 1, gpere: 1, fg: 2 }, { mere: '1/6', gpere: '5/18', fg: '5/9' }, Z, 18);
t('ch. 15, 5e', { epoux: 1, gmm: 1, gpere: 1, fg: 1 }, { epoux: '1/2', gpere: '1/6', gmm: '1/6', fg: '1/6' }, Z, 6);
t('ch. 15, 6e', { epoux: 1, gpere: 1, fg: 3 }, { epoux: '1/2', gpere: '1/6', fg: '1/3' }, Z, 18);
t('ch. 15, 7e', { epoux: 1, gpere: 1, fg: 2 }, { epoux: '1/2', gpere: '1/6', fg: '1/3' }, Z, 6);
// Les quatre Zaydiyyât du chapitre 16
t("Al-'Ashriyyah", { gpere: 1, sg: 1, fc: 1 }, { gpere: '2/5', sg: '1/2', fc: '1/10' }, Z, 10);
t("Al-'Ishrîniyyah", { gpere: 1, sg: 1, sc: 2 }, { gpere: '2/5', sg: '1/2', sc: '1/10' }, Z, 20);
t('Mukhtasarat Zayd', { mere: 1, gpere: 1, sg: 1, fc: 1, sc: 1 }, { mere: '1/6', gpere: '5/18', sg: '1/2', fc: '1/27', sc: '1/54' }, Z, 54);
t("Tis'îniyyat Zayd", { mere: 1, gpere: 1, sg: 1, fc: 2, sc: 1 }, { mere: '1/6', gpere: '5/18', sg: '1/2', fc: '2/45', sc: '1/90' }, Z, 90);
t('Al-Akdariyyah', { epoux: 1, mere: 1, gpere: 1, sg: 1 }, { epoux: '1/3', mere: '2/9', gpere: '8/27', sg: '4/27' }, Z, 27);
// Cas classiques de 'awl et d'agnat sans reste
t("'awl de 6 à 7", { epoux: 1, sg: 2 }, { epoux: '3/7', sg: '4/7' });
t("'awl de 24 à 27", { epouse: 1, pere: 1, mere: 1, fille: 2 }, { epouse: '1/9', fille: '16/27', pere: '4/27', mere: '4/27' });
t('agnat sans reste', { epoux: 1, mere: 1, fu: 2, fg: 1 }, { epoux: '1/2', mere: '1/6', fu: '1/3' });
test("base du 'awl", () => { const { awl } = C.partager({ epouse: 1, pere: 1, mere: 1, fille: 2 }); assert.deepEqual([Number(awl.de), Number(awl.a)], [24, 27]); });
test('épouse seule : le reste aux dhawû al-arhâm', () => assert.equal(C.texte(C.partager({ epouse: 1 }).reste), '3/4'));
test('enfant à naître (ch. 19)', () => {
  const r = C.partagerAvecPrudence({ epouse: 1, pere: 1, mere: 1 }, { aNaitre: 'defunt' });
  // la plus petite part vient de « deux filles » ('awl à 27)
  assert.deepEqual(r.parts.map((p) => [p.k, C.texte(p.part)]), [['epouse', '1/9'], ['pere', '4/27'], ['mere', '4/27']]);
  assert.equal(r.cas.length, 6); assert.equal(C.texte(r.suspendu), '16/27');
});
test('disparu (ch. 20)', () => {
  const r = C.partagerAvecPrudence({ epoux: 1, sg: 1, ong: 1 }, { disparu: 'fils' });
  assert.deepEqual(r.parts.map((p) => C.texte(p.part)), ['1/4', '0', '0']); assert.equal(C.texte(r.suspendu), '3/4');
});
test('legs limité au tiers après dettes', () => {
  assert.deepEqual(C.actifNet({ biens: 10000, frais: 500, dettes: 500, legs: 5000 }), { manque: 0, apresDettes: 9000, tiers: 3000, legsExecute: 3000, legsReduit: true, net: 6000 });
  assert.equal(C.actifNet({ biens: 9000, legs: 5000, accord: true }).net, 4000);
});
test('20 000 familles au hasard : total exact, personne oublié', () => {
  let g = 7; const al = (n) => (g = (g * 48271) % 2147483647) % n;
  for (let i = 0; i < 20000; i++) {
    const s = {}; for (const k in C.HERITIERS) if (!al(4)) s[k] = 1 + al(C.HERITIERS[k].max || 4);
    if (s.epoux) delete s.epouse;
    const r = C.partager(s, i % 2 ? Z : {});
    const somme = r.parts.reduce((x, p) => x + p.part.n * (r.base / p.part.d), 0n) + r.reste.n * (r.base / r.reste.d);
    assert.equal(somme, r.base, JSON.stringify(s));
    assert.deepEqual([...r.parts, ...r.exclus].map((p) => p.k).sort(), Object.keys(s).sort(), JSON.stringify(s));
    assert.ok(r.parts.every((p) => p.part.n > 0n), JSON.stringify(s));
  }
});
