/* ============================================================
   STATISTIQUES (onglet « Stats », au-dessus de l'historique)
   ============================================================ */

const nbf = (n) => Number(n).toLocaleString("fr-FR");
const epDuTirage = (t) => (t.gain != null ? t.gain : epDuNombre(t.n));
const jourEnNombre = (d) => { const [a, m, j] = d.split("-").map(Number); return Date.UTC(a, m - 1, j) / 86400000; };

function meilleureSerie(dates) {
    const jours = [...new Set(dates)].map(jourEnNombre).sort((a, b) => a - b);
    let record = 0, courant = 0, avant = null;
    for (const j of jours) { courant = avant !== null && j === avant + 1 ? courant + 1 : 1; record = Math.max(record, courant); avant = j; }
    return record;
}

// Les n derniers jours (du plus ancien au plus récent), au format AAAA-MM-JJ
function derniersJours(n) {
    const liste = [];
    const d = new Date();
    for (let i = n - 1; i >= 0; i--) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i); liste.push(formaterDate(x)); }
    return liste;
}

function calculerStats() {
    const h = etat.historique;
    const total = h.reduce((s, t) => s + epDuTirage(t), 0);
    const rangs = Object.values(RARETES).map(() => 0);
    let meilleur = null;
    for (const t of h) {
        const ep = epDuNombre(t.n);
        rangs[niveau(rangDuNombre(ep))]++;
        if (!meilleur || ep > meilleur.ep) meilleur = { n: t.n, ep };
    }
    const parJour = {};
    for (const t of h) parJour[t.date] = (parJour[t.date] || 0) + epDuTirage(t);
    const favori = Object.entries(etat.trouves).sort((a, b) => b[1] - a[1])[0];
    return {
        tirages: h.length, total, moyenne: h.length ? total / h.length : 0, meilleur, rangs, parJour,
        jours: new Set(h.map((t) => t.date)).size, record: meilleureSerie(h.map((t) => t.date)),
        trouves: BADGES.filter((b) => etat.trouves[b.id]).length,
        favori: favori ? { badge: BADGES.find((b) => b.id === favori[0]), fois: favori[1] } : null,
    };
}

const carteStat = (titre, valeur, sous) => `<div class="carte-stat"><div class="cs-titre">${titre}</div><div class="cs-valeur">${valeur}</div>${sous ? `<div class="cs-sous">${sous}</div>` : ""}</div>`;
const compact = (n) => (n >= 10000 ? Math.round(n / 1000) + " k" : n >= 1000 ? (n / 1000).toFixed(1).replace(".", ",") + " k" : String(n));

function rendreStats() {
    const el = document.getElementById("stats-jeu");
    if (!el || typeof masques === "undefined" || !masques) return;
    const s = calculerStats();
    if (!s.tirages) { el.innerHTML = '<p class="vide">Tes statistiques apparaîtront après ton premier tirage.</p>'; return; }

    const cartes = [
        carteStat("Tirages", nbf(s.tirages)),
        carteStat("EP gagnés", nbf(s.total), `${nbf(Math.round(s.moyenne))} EP en moyenne`),
        carteStat("Meilleur tirage", fmt(s.meilleur.n), `${nbf(s.meilleur.ep)} EP · ${rangDuNombre(s.meilleur.ep).nom}`),
        carteStat("Jours joués", nbf(s.jours)),
        carteStat("Série", `${serie()} j`, `record : ${s.record} j`),
        carteStat("Badges", `${s.trouves} / ${BADGES.length}`, `${Math.round((s.trouves / BADGES.length) * 100)} %`),
        carteStat("Badge favori", s.favori ? s.favori.badge.nom : "—", s.favori ? `obtenu ${s.favori.fois} fois` : ""),
    ];
    if (etat.renaissances > 0) cartes.push(carteStat("Renaissances", "🔁 ×" + etat.renaissances, `${nbEclats()} Éclat${nbEclats() > 1 ? "s" : ""} d'infini`));
    if (etat.ultimes > 0) cartes.push(carteStat("Nombres Ultimes", "∞ ×" + etat.ultimes));

    // Graphique 1 : répartition des rangs (barres horizontales, valeur écrite en bout de barre)
    const noms = Object.values(RARETES);
    const maxRang = Math.max(1, ...s.rangs);
    const lignesRangs = noms.map((r, i) => (i === noms.length - 1 && !s.rangs[i] ? "" : `
        <div class="barre-ligne ${r.cle}">
            <span class="b-nom">${r.nom}</span>
            <span class="b-piste"><span class="b-rempli" style="width:${s.rangs[i] ? Math.max(2, (s.rangs[i] / maxRang) * 100) : 0}%"></span></span>
            <span class="b-val">${nbf(s.rangs[i])}</span>
        </div>`)).join("");

    // Graphique 2 : EP gagnés chaque jour, 14 derniers jours (une seule série, une seule couleur)
    const jours = derniersJours(14);
    const valeurs = jours.map((j) => s.parJour[j] || 0);
    const maxJour = Math.max(1, ...valeurs);
    const totalJours = valeurs.reduce((a, b) => a + b, 0);
    const court = (j) => j.slice(8) + "/" + j.slice(5, 7);
    const barres = jours.map((j, i) => `
        <button class="jour-barre" data-info="${court(j)} : ${nbf(valeurs[i])} EP" aria-label="${court(j)} : ${nbf(valeurs[i])} EP">
            <span class="jb-val">${valeurs[i] ? compact(valeurs[i]) : ""}</span>
            <span class="jb-fut" style="height:${valeurs[i] ? Math.max(3, (valeurs[i] / maxJour) * 100) : 0}%"></span>
            <span class="jb-jour">${j.slice(8)}</span>
        </button>`).join("");
    const tableau = jours.map((j, i) => `<tr><td>${court(j)}</td><td>${nbf(valeurs[i])} EP</td></tr>`).join("");

    el.innerHTML = `
        <div class="cartes-stats">${cartes.join("")}</div>
        <h3 class="titre-stat">Rangs obtenus</h3>
        <div class="graph">${lignesRangs}</div>
        <h3 class="titre-stat">EP gagnés ces 14 derniers jours</h3>
        <div class="graph">
            <div class="lecture-jours" id="lecture-jours" data-defaut="${nbf(totalJours)} EP sur 14 jours">${nbf(totalJours)} EP sur 14 jours</div>
            <div class="jours">${barres}</div>
            <details class="vue-tableau"><summary>Voir en tableau</summary><table><tbody>${tableau}</tbody></table></details>
        </div>
        <h3 class="titre-stat">Derniers tirages</h3>`;
}

function initStats() {
    const el = document.getElementById("stats-jeu");
    if (!el) return;
    const lire = (e) => {
        const b = e.target.closest && e.target.closest(".jour-barre");
        const sortie = document.getElementById("lecture-jours");
        if (b && sortie) sortie.textContent = b.dataset.info;
    };
    el.addEventListener("mouseover", lire);
    el.addEventListener("focusin", lire);
    el.addEventListener("click", lire);
    el.addEventListener("mouseleave", () => { const s = document.getElementById("lecture-jours"); if (s) s.textContent = s.dataset.defaut; });
    el.addEventListener("focusout", () => { const s = document.getElementById("lecture-jours"); if (s) s.textContent = s.dataset.defaut; });
}