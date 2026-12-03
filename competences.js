/* ============================================================
   ARBRE DE COMPÉTENCES

   Les EP que tu gagnes à chaque tirage forment ta banque. Tu les dépenses ici
   pour débloquer des améliorations permanentes. Chaque compétence demande que
   celle qui la précède soit débloquée.

   Pour changer un prix ou un effet, modifie la liste COMPETENCES plus bas
   (cout = prix en EP). Recharge la page ensuite.
   ============================================================ */

// L'arbre est découpé en 5 sections (sous-onglets), de 2 branches chacune.
// Les trois premières se terminent par un Éclat d'infini qui demande les deux branches de la section.
// Arcanes se termine par la Couronne, Légende (la dernière) par la Légende : ce sont les compétences de fin de partie.
const SECTIONS = [
    { id: "hasard", nom: "Hasard", icone: "🎲" },
    { id: "economie", nom: "Économie", icone: "💰" },
    { id: "expertise", nom: "Expertise", icone: "🎯" },
    { id: "arcanes", nom: "Arcanes", icone: "🔮" },
    { id: "legende", nom: "Légende", icone: "🌟" },
];

// x = position horizontale dans le dessin d'une section (le dessin fait 600 de large)
const BRANCHES = {
    chance: { nom: "Chance", couleur: "#a855f7", x: 170, section: "hasard" },
    fortune: { nom: "Fortune", couleur: "#22d3ee", x: 430, section: "hasard" },
    temps: { nom: "Temps", couleur: "#3b82f6", x: 170, section: "economie" },
    richesse: { nom: "Richesse", couleur: "#facc15", x: 430, section: "economie" },
    maitrise: { nom: "Maîtrise", couleur: "#f43f5e", x: 170, section: "expertise" },
    flair: { nom: "Découverte", couleur: "#22c55e", x: 430, section: "expertise" },
    sagesse: { nom: "Sagesse", couleur: "#ec4899", x: 170, section: "arcanes" },
    destin: { nom: "Destin", couleur: "#14b8a6", x: 430, section: "arcanes" },
    rarete: { nom: "Rareté", couleur: "#84cc16", x: 170, section: "legende" },
    abondance: { nom: "Abondance", couleur: "#818cf8", x: 430, section: "legende" },
    legende: { nom: "Légende", couleur: "#fb7185", x: 300, section: "legende" },
    couronne: { nom: "Couronne", couleur: "#fde047", x: 300, section: "arcanes" },
    infini: { nom: "Infini", couleur: "#f97316", x: 300 },
};

// La section d'une compétence (les Éclats d'infini indiquent la leur eux-mêmes)
const sectionDe = (c) => (c.branche === "infini" ? c.section : BRANCHES[c.branche].section);

// rang = hauteur dans l'arbre (1 en haut). requis = compétences à débloquer avant.
// effet : candidats, tirages, grace, pct, quotidien, nouveau, parSerie, flair, ultime,
//         filet (nombre de relances d'un nombre sans badge), prime ({ minEp: EP minimum du nombre, ep: EP en plus }),
//         aimant ({ proba: chance par nombre lancé, minEp: le nombre est pioché parmi ceux qui valent au moins ça }),
//         parBadge (EP en plus par badge du nombre), consolation (EP en plus si le nombre n'a aucun badge),
//         suite (EP en plus à chaque tirage après le premier du jour), multRang ({ minEp: EP minimum du nombre, pct: % d'EP en plus })
const COMPETENCES = [
    // --- Branche Chance : tu lances plusieurs nombres et gardes le meilleur ---
    { id: "chance1", branche: "chance", rang: 1, nom: "Double tirage", icone: "🍀", cout: 80, requis: [],
      desc: "Chaque tirage lance 2 nombres et garde celui qui rapporte le plus d'EP (environ 105 EP en moyenne, au lieu de 73).",
      effet: { candidats: 2 } },
    { id: "chance2", branche: "chance", rang: 2, nom: "Triple tirage", icone: "🎲", cout: 250, requis: ["chance1"],
      desc: "3 nombres lancés, tu gardes le meilleur (environ 125 EP en moyenne).",
      effet: { candidats: 3 } },
    { id: "chance3", branche: "chance", rang: 3, nom: "Quintuple", icone: "🎰", cout: 700, requis: ["chance2"],
      desc: "5 nombres lancés, tu gardes le meilleur (environ 152 EP en moyenne).",
      effet: { candidats: 5 } },
    { id: "chance4", branche: "chance", rang: 4, nom: "Décuple", icone: "🔮", cout: 1800, requis: ["chance3"],
      desc: "10 nombres lancés, tu gardes le meilleur (environ 191 EP en moyenne).",
      effet: { candidats: 10 } },

    // --- Branche Temps : plus de tirages, série protégée ---
    { id: "temps1", branche: "temps", rang: 1, nom: "Second souffle", icone: "⏳", cout: 100, requis: [],
      desc: "+1 tirage par jour (2 au total).",
      effet: { tirages: 1 } },
    { id: "temps2", branche: "temps", rang: 2, nom: "Série blindée", icone: "🛡️", cout: 200, requis: ["temps1"],
      desc: "Un jour manqué ne casse plus ta série de jours d'affilée (un seul jour d'écart toléré).",
      effet: { grace: true } },
    { id: "temps3", branche: "temps", rang: 3, nom: "Troisième essai", icone: "⌛", cout: 500, requis: ["temps2"],
      desc: "+1 tirage par jour (3 au total).",
      effet: { tirages: 1 } },
    { id: "temps4", branche: "temps", rang: 4, nom: "Marathon", icone: "🏃", cout: 1400, requis: ["temps3"],
      desc: "+2 tirages par jour (5 au total).",
      effet: { tirages: 2 } },

    // --- Branche Richesse : tu gagnes plus d'EP à dépenser ---
    { id: "eco1", branche: "richesse", rang: 1, nom: "Cagnotte", icone: "💰", cout: 60, requis: [],
      desc: "+10 % d'EP gagnés à chaque tirage. Cela ne change pas le rang du nombre, seulement ta banque.",
      effet: { pct: 10 } },
    { id: "eco2", branche: "richesse", rang: 2, nom: "Cadeau du jour", icone: "🎁", cout: 120, requis: ["eco1"],
      desc: "+15 EP au premier tirage de chaque jour.",
      effet: { quotidien: 15 } },
    { id: "eco3", branche: "richesse", rang: 3, nom: "Gros lot", icone: "💎", cout: 400, requis: ["eco2"],
      desc: "+25 % d'EP gagnés en plus (35 % au total avec la Cagnotte).",
      effet: { pct: 25 } },
    { id: "eco4", branche: "richesse", rang: 4, nom: "Rente de série", icone: "📈", cout: 900, requis: ["eco3"],
      desc: "+5 EP par jour de série à chaque tirage (maximum +100 EP).",
      effet: { parSerie: 5 } },

    // --- Branche Découverte : tu devines les badges que tu n'as pas trouvés ---
    { id: "flair1", branche: "flair", rang: 1, nom: "Petit flair", icone: "👃", cout: 40, requis: [],
      desc: "La collection révèle le nom des badges Common et Uncommon que tu n'as pas encore trouvés.",
      effet: { flair: 2 } },
    { id: "flair2", branche: "flair", rang: 2, nom: "Bon flair", icone: "🔍", cout: 150, requis: ["flair1"],
      desc: "La collection révèle aussi le nom des badges Rare et Epic non trouvés.",
      effet: { flair: 4 } },
    { id: "flair3", branche: "flair", rang: 3, nom: "Collectionneur", icone: "🏆", cout: 300, requis: ["flair2"],
      desc: "+30 EP pour chaque nouveau badge découvert.",
      effet: { nouveau: 30 } },
    { id: "flair4", branche: "flair", rang: 4, nom: "Œil d'Argus", icone: "👁️", cout: 700, requis: ["flair3"],
      desc: "La collection révèle le nom et la description de tous les badges, même les plus rares.",
      effet: { flair: 99 } },

    // --- Branche Maîtrise : tu évites les mauvais tirages et tu touches des primes sur les rares ---
    { id: "maitrise1", branche: "maitrise", rang: 1, nom: "Filet de sécurité", icone: "🪂", cout: 70, requis: [],
      desc: "Un nombre sans aucun badge est relancé automatiquement, jusqu'à 3 fois. Fini la plupart des tirages à 0 EP.",
      effet: { filet: 3 } },
    { id: "maitrise2", branche: "maitrise", rang: 2, nom: "Chasseur de primes", icone: "🎯", cout: 250, requis: ["maitrise1"],
      desc: "+25 EP quand ton nombre vaut 100 EP de badges ou plus (environ 1 nombre sur 4).",
      effet: { prime: { minEp: 100, ep: 25 } } },
    { id: "maitrise3", branche: "maitrise", rang: 3, nom: "Œil de lynx", icone: "🦅", cout: 800, requis: ["maitrise2"],
      desc: "+100 EP quand ton nombre vaut 200 EP de badges ou plus (environ 1 nombre sur 23). S'ajoute à la prime précédente.",
      effet: { prime: { minEp: 200, ep: 100 } } },
    { id: "maitrise4", branche: "maitrise", rang: 4, nom: "Légende vivante", icone: "👑", cout: 2000, requis: ["maitrise3"],
      desc: "+600 EP quand ton nombre vaut 300 EP de badges ou plus (environ 1 nombre sur 106). S'ajoute aux primes précédentes.",
      effet: { prime: { minEp: 300, ep: 600 } } },

    // --- Branche Fortune : plus de chances de tomber sur des nombres à gros badges ---
    // Chaque nombre lancé peut être pioché directement parmi les meilleurs nombres. Les quatre niveaux se cumulent.
    { id: "fortune1", branche: "fortune", rang: 1, nom: "Aimant à badges", icone: "🧲", cout: 120, requis: [],
      desc: "Chaque nombre lancé a 20 % de chances d'être choisi parmi les nombres qui valent 100 EP ou plus (24 % des nombres).",
      effet: { aimant: { proba: 0.20, minEp: 100 } } },
    { id: "fortune2", branche: "fortune", rang: 2, nom: "Arc-en-ciel", icone: "🌈", cout: 400, requis: ["fortune1"],
      desc: "8 % de chances supplémentaires d'être choisi parmi les nombres à 200 EP ou plus (4 % des nombres).",
      effet: { aimant: { proba: 0.08, minEp: 200 } } },
    { id: "fortune3", branche: "fortune", rang: 3, nom: "Étoile filante", icone: "🌠", cout: 1100, requis: ["fortune2"],
      desc: "3 % de chances supplémentaires d'être choisi parmi les nombres à 300 EP ou plus (0,9 % des nombres).",
      effet: { aimant: { proba: 0.03, minEp: 300 } } },
    { id: "fortune4", branche: "fortune", rang: 4, nom: "Bénédiction", icone: "🙏", cout: 2600, requis: ["fortune3"],
      desc: "1 % de chances supplémentaires d'être choisi parmi les nombres à 400 EP ou plus (0,24 % des nombres). Avec les quatre niveaux, un nombre vaut en moyenne environ 117 EP au lieu de 73, et encore plus avec le meilleur de plusieurs tirages.",
      effet: { aimant: { proba: 0.01, minEp: 400 } } },

    // --- Section Arcanes, branche Sagesse : des bonus d'EP qui récompensent les badges et la régularité ---
    { id: "sagesse1", branche: "sagesse", rang: 1, nom: "Chaque badge compte", icone: "📚", cout: 1500, requis: [],
      desc: "+3 EP pour chaque badge du nombre tiré. Un nombre à 6 badges rapporte 18 EP de plus.",
      effet: { parBadge: 3 } },
    { id: "sagesse2", branche: "sagesse", rang: 2, nom: "Lot de consolation", icone: "🧸", cout: 2200, requis: ["sagesse1"],
      desc: "+15 EP quand ton nombre n'a aucun badge. Le tirage à 0 EP n'existe plus.",
      effet: { consolation: 15 } },
    { id: "sagesse3", branche: "sagesse", rang: 3, nom: "Rafale", icone: "💨", cout: 3500, requis: ["sagesse2"],
      desc: "+40 EP à chaque tirage après le premier de la journée (utile avec la branche Temps).",
      effet: { suite: 40 } },
    { id: "sagesse4", branche: "sagesse", rang: 4, nom: "Sommet", icone: "🏔️", cout: 6000, requis: ["sagesse3"],
      desc: "+50 % d'EP sur tout le gain d'un tirage dont le nombre vaut 200 EP de badges ou plus.",
      effet: { multRang: { minEp: 200, pct: 50 } } },

    // --- Section Arcanes, branche Destin : encore plus de nombres lancés, et des nombres plus rares ---
    { id: "destin1", branche: "destin", rang: 1, nom: "Vingtuple", icone: "🃏", cout: 2500, requis: [],
      desc: "20 nombres lancés, tu gardes le meilleur (environ 234 EP en moyenne).",
      effet: { candidats: 20 } },
    { id: "destin2", branche: "destin", rang: 2, nom: "Aimant mythique", icone: "🧿", cout: 4000, requis: ["destin1"],
      desc: "0,5 % de chances supplémentaires d'être choisi parmi les nombres à 500 EP ou plus (environ 0,08 % des nombres).",
      effet: { aimant: { proba: 0.005, minEp: 500 } } },
    { id: "destin3", branche: "destin", rang: 3, nom: "Cinquantuple", icone: "🎴", cout: 6500, requis: ["destin2"],
      desc: "50 nombres lancés, tu gardes le meilleur (environ 295 EP en moyenne).",
      effet: { candidats: 50 } },
    { id: "destin4", branche: "destin", rang: 4, nom: "Filet d'acier", icone: "🕸️", cout: 9000, requis: ["destin3"],
      desc: "Un nombre sans aucun badge est relancé jusqu'à 10 fois (au lieu de 3 avec le Filet de sécurité).",
      effet: { filet: 10 } },

    // --- La Couronne : elle demande les deux branches des Arcanes ---
    { id: "couronne", branche: "couronne", rang: 5, nom: "La Couronne", icone: "👑", cout: 20000,
      requis: ["sagesse4", "destin4"],
      desc: "+50 % d'EP gagnés à chaque tirage, en plus de Cagnotte et Gros lot. Ça ne change pas le rang du nombre, seulement ta banque.",
      effet: { pct: 50 } },

    // --- Section Légende, branche Rareté : de grosses primes pour les nombres les plus rares ---
    { id: "rarete1", branche: "rarete", rang: 1, nom: "Chasseur de légendes", icone: "🗡️", cout: 8000, requis: [],
      desc: "+1 500 EP quand ton nombre vaut 400 EP de badges ou plus. S'ajoute aux autres primes.",
      effet: { prime: { minEp: 400, ep: 1500 } } },
    { id: "rarete2", branche: "rarete", rang: 2, nom: "Touche mythique", icone: "🌋", cout: 14000, requis: ["rarete1"],
      desc: "+5 000 EP quand ton nombre vaut 500 EP de badges ou plus. S'ajoute aux autres primes.",
      effet: { prime: { minEp: 500, ep: 5000 } } },
    { id: "rarete3", branche: "rarete", rang: 3, nom: "Aimant céleste", icone: "☄️", cout: 22000, requis: ["rarete2"],
      desc: "1 % de chances supplémentaires d'être choisi parmi les nombres à 500 EP ou plus (environ 0,08 % des nombres).",
      effet: { aimant: { proba: 0.01, minEp: 500 } } },
    { id: "rarete4", branche: "rarete", rang: 4, nom: "Pluie de primes", icone: "💥", cout: 32000, requis: ["rarete3"],
      desc: "+100 % d'EP sur tout le gain d'un tirage dont le nombre vaut 400 EP de badges ou plus.",
      effet: { multRang: { minEp: 400, pct: 100 } } },

    // --- Section Légende, branche Abondance : plus de tirages et plus d'EP chaque jour ---
    { id: "abondance1", branche: "abondance", rang: 1, nom: "Centuple", icone: "💯", cout: 10000, requis: [],
      desc: "100 nombres lancés, tu gardes le meilleur (environ 345 EP en moyenne).",
      effet: { candidats: 100 } },
    { id: "abondance2", branche: "abondance", rang: 2, nom: "Tirages en rafale", icone: "🌪️", cout: 18000, requis: ["abondance1"],
      desc: "+2 tirages par jour (7 au total avec la branche Temps).",
      effet: { tirages: 2 } },
    { id: "abondance3", branche: "abondance", rang: 3, nom: "Cadeau royal", icone: "🎊", cout: 26000, requis: ["abondance2"],
      desc: "+500 EP au premier tirage de chaque jour.",
      effet: { quotidien: 500 } },
    { id: "abondance4", branche: "abondance", rang: 4, nom: "Grand archiviste", icone: "🗂️", cout: 36000, requis: ["abondance3"],
      desc: "+200 EP pour chaque nouveau badge découvert (en plus de Collectionneur).",
      effet: { nouveau: 200 } },

    // --- La Légende : elle demande les deux branches de la section ---
    { id: "legende", branche: "legende", rang: 5, nom: "La Légende", icone: "🌟", cout: 60000,
      requis: ["rarete4", "abondance4"],
      desc: "+100 % d'EP gagnés à chaque tirage, en plus de toutes les autres bonifications. Ça ne change pas le rang du nombre, seulement ta banque.",
      effet: { pct: 100 } },

    // --- Un Éclat d'infini au bout de chaque section : il demande les deux branches de la section ---
    // Chacun multiplie par 1 000 la chance du Nombre Ultime, et les trois se cumulent.
    { id: "eclat1", branche: "infini", section: "hasard", rang: 5, nom: "Éclat d'infini", icone: "♾️", cout: 500000,
      requis: ["chance4", "fortune4"],
      desc: "La chance d'obtenir le Nombre Ultime est multipliée par 1 000. Les trois Éclats d'infini se cumulent : 1 sur 10¹² avec un seul, 1 sur 10⁹ avec deux, 1 sur 10⁶ avec les trois (au lieu de 1 sur 10¹⁵), pour chaque nombre lancé. S'obtient par RENAISSANCE : 500 000 EP pour le 1er Éclat, 1 000 000 EP pour le 2e, 5 000 000 EP pour le 3e. Tu perds tous tes EP et tes autres compétences, mais tu gardes les Éclats pour toujours.",
      effet: { ultime: 1000 } },
    { id: "eclat2", branche: "infini", section: "economie", rang: 5, nom: "Éclat d'infini", icone: "♾️", cout: 500000,
      requis: ["temps4", "eco4"],
      desc: "La chance d'obtenir le Nombre Ultime est multipliée par 1 000. Les trois Éclats d'infini se cumulent : 1 sur 10¹² avec un seul, 1 sur 10⁹ avec deux, 1 sur 10⁶ avec les trois (au lieu de 1 sur 10¹⁵), pour chaque nombre lancé. S'obtient par RENAISSANCE : 500 000 EP pour le 1er Éclat, 1 000 000 EP pour le 2e, 5 000 000 EP pour le 3e. Tu perds tous tes EP et tes autres compétences, mais tu gardes les Éclats pour toujours.",
      effet: { ultime: 1000 } },
    { id: "eclat3", branche: "infini", section: "expertise", rang: 5, nom: "Éclat d'infini", icone: "♾️", cout: 500000,
      requis: ["maitrise4", "flair4"],
      desc: "La chance d'obtenir le Nombre Ultime est multipliée par 1 000. Les trois Éclats d'infini se cumulent : 1 sur 10¹² avec un seul, 1 sur 10⁹ avec deux, 1 sur 10⁶ avec les trois (au lieu de 1 sur 10¹⁵), pour chaque nombre lancé. S'obtient par RENAISSANCE : 500 000 EP pour le 1er Éclat, 1 000 000 EP pour le 2e, 5 000 000 EP pour le 3e. Tu perds tous tes EP et tes autres compétences, mais tu gardes les Éclats pour toujours.",
      effet: { ultime: 1000 } },
];

const COMP_PAR_ID = Object.fromEntries(COMPETENCES.map((c) => [c.id, c]));

/* ---------- Renaissance : les Éclats d'infini ---------- */

// Un Éclat d'infini ne s'achète pas comme les autres : il s'obtient par RENAISSANCE.
// Tu perds tous tes EP et toutes tes autres compétences, mais tu gardes l'Éclat pour toujours
// (ainsi que ta collection, ton historique et tes Nombres Ultimes).
// Prix : le 1er Éclat coûte 500 000 EP, le 2e 1 000 000 EP, le 3e 5 000 000 EP (peu importe la section).
const COUTS_ECLATS = [500000, 1000000, 5000000];

const estEclat = (c) => c.branche === "infini";
const nbEclats = () => COMPETENCES.filter((c) => estEclat(c) && aComp(c.id)).length;
// Prix actuel d'une compétence : celui du prochain Éclat pour les Éclats, le prix fixe pour les autres
const coutComp = (c) => (estEclat(c) ? COUTS_ECLATS[Math.min(nbEclats(), COUTS_ECLATS.length - 1)] : c.cout);

/* ---------- État et effets ---------- */

const aComp = (id) => !!(etat.competences && etat.competences[id]);

// Boost du jour de la boutique : +50 % d'EP gagnés jusqu'à minuit
const BOOST_PCT = 50;

function effets() {
    const e = { candidats: 1, tirages: 0, grace: false, pct: 0, quotidien: 0, nouveau: 0, parSerie: 0, flair: -1, ultime: 1, filet: 0, primes: [], aimants: [], parBadge: 0, consolation: 0, suite: 0, multRangs: [] };
    for (const c of COMPETENCES) {
        if (!aComp(c.id)) continue;
        const f = c.effet;
        if (f.candidats) e.candidats = Math.max(e.candidats, f.candidats);
        if (f.tirages) e.tirages += f.tirages;
        if (f.grace) e.grace = true;
        if (f.pct) e.pct += f.pct;
        if (f.quotidien) e.quotidien += f.quotidien;
        if (f.nouveau) e.nouveau += f.nouveau;
        if (f.parSerie) e.parSerie += f.parSerie;
        if (f.flair !== undefined) e.flair = Math.max(e.flair, f.flair);
        if (f.ultime) e.ultime *= f.ultime;   // les Éclats d'infini se cumulent
        if (f.filet) e.filet = Math.max(e.filet, f.filet);
        if (f.prime) e.primes.push(f.prime);
        if (f.aimant) e.aimants.push(f.aimant);
        if (f.parBadge) e.parBadge += f.parBadge;
        if (f.consolation) e.consolation += f.consolation;
        if (f.suite) e.suite += f.suite;
        if (f.multRang) e.multRangs.push(f.multRang);
    }
    if (etat.boostJour === dateDuJour()) e.pct += BOOST_PCT;
    return e;
}

const candidatsParTirage = () => effets().candidats;
// Tirages achetés dans la boutique (valables seulement le jour de l'achat)
const tiragesAchetes = () => (etat.bonusTirages && etat.bonusTirages.date === dateDuJour() ? etat.bonusTirages.n : 0);
const tiragesParJour = () => 1 + effets().tirages + tiragesAchetes();
const serieProtegee = () => effets().grace;
const flairNiveau = () => effets().flair;
const facteurUltime = () => effets().ultime;
const filetEssais = () => effets().filet;

/* ---------- Tirage « aimanté » (branche Fortune) ---------- */

// Nombres qui valent au moins `min` EP, calculés une fois par seuil
const POOLS_EP = new Map();
function poolMinEp(min) {
    if (!POOLS_EP.has(min)) {
        const liste = [];
        for (let n = 0; n <= MAX; n++) if (totauxEP[n] >= min) liste.push(n);
        POOLS_EP.set(min, Int32Array.from(liste));
    }
    return POOLS_EP.get(min);
}

function alea() {
    const t = new Uint32Array(1);
    crypto.getRandomValues(t);
    return t[0] / 4294967296;
}

// Un nombre lancé : avec les compétences Fortune, il peut être pioché parmi les meilleurs nombres
function tirerAvecFortune() {
    // le raccourci « ?ultime » doit rester prioritaire
    if (typeof location !== "undefined" && /[?&]ultime(=|&|$)/.test(location.search)) return tirerTirage();
    const aimants = effets().aimants.slice().sort((a, b) => b.minEp - a.minEp);   // du plus rare au plus courant
    for (const a of aimants) {
        if (alea() < a.proba) {
            const pool = poolMinEp(a.minEp);
            if (pool.length) return pool[Math.floor(alea() * pool.length)];
        }
    }
    return tirerTirage();
}

// EP crédités pour un tirage : EP du nombre + bonus des compétences de richesse et de maîtrise
// Les primes et multiplicateurs se déclenchent selon les EP du nombre (minEp), pas selon son rang affiché.
// rangNiveau (0 Trash … 7 Legendary, 8 Heroic, 9 Ultime) n'est plus utilisé ici.
function calculerGain(epBase, nbNouveaux, premierDuJour, rangNiveau = 0, nbBadges = 0) {
    const e = effets();
    let g = epBase * (1 + e.pct / 100);
    g += nbNouveaux * e.nouveau;
    if (premierDuJour) g += e.quotidien;
    if (e.parSerie) g += Math.min(100, e.parSerie * serie());
    for (const p of e.primes) if (epBase >= p.minEp) g += p.ep;
    g += e.parBadge * nbBadges;                    // Arcanes : Chaque badge compte
    if (nbBadges === 0) g += e.consolation;        // Arcanes : Lot de consolation
    if (!premierDuJour) g += e.suite;              // Arcanes : Rafale
    for (const m of e.multRangs) if (epBase >= m.minEp) g *= 1 + m.pct / 100;   // Arcanes : Sommet
    return Math.round(g);
}

/* ---------- Banque ---------- */

// Tous les EP jamais gagnés (l'historique est conservé après une renaissance)
const gainsBruts = () => etat.historique.reduce((s, t) => s + (t.gain != null ? t.gain : epDuNombre(t.n)), 0);
// EP gagnés depuis la dernière renaissance (une renaissance remet ce compteur à zéro)
function gainsTotaux() {
    return Math.max(0, gainsBruts() - (etat.epPerdu || 0));
}
// Les Éclats ne comptent pas : leur prix est payé par la renaissance, qui remet tout à zéro
const depenseTotale = () => COMPETENCES.reduce((s, c) => s + (aComp(c.id) && !estEclat(c) ? c.cout : 0), 0) + (etat.boutiqueDepense || 0);   // compétences + boutique
const banque = () => Math.max(0, gainsTotaux() - depenseTotale());   // jamais négative (le code secret débloque tout gratuitement)

/* ---------- États d'un nœud ---------- */

function etatComp(c) {
    if (aComp(c.id)) return "achete";
    if (!c.requis.every(aComp)) return "verrou";
    return banque() >= coutComp(c) ? "dispo" : "cher";
}

function nbDisponibles() {
    return COMPETENCES.filter((c) => etatComp(c) === "dispo").length;
}

function acheter(id) {
    const c = COMP_PAR_ID[id];
    if (!c || etatComp(c) !== "dispo") return false;
    if (estEclat(c)) return renaitre(c);
    etat.competences[id] = true;
    sauver();
    return true;
}

// Renaissance : on garde les Éclats (dont le nouveau), la collection, l'historique, les Ultimes et les réglages
function renaitre(c) {
    const prix = coutComp(c);
    if (!confirm(`✨ RENAISSANCE ✨\n\nTu paies ${prix.toLocaleString("fr-FR")} EP pour obtenir « ${c.nom} ».\n\nTu perds : tous tes EP, toutes tes autres compétences et les objets de la boutique.\nTu gardes : tes Éclats d'infini (pour toujours), ta collection, ton historique et tes Nombres Ultimes.\n\nContinuer ?`)) return false;
    const gardees = {};
    for (const x of COMPETENCES) if (estEclat(x) && aComp(x.id)) gardees[x.id] = true;
    gardees[c.id] = true;
    etat.competences = gardees;
    etat.epPerdu = gainsBruts();        // la banque repart de zéro
    etat.boutiqueDepense = 0;
    etat.charges = {};
    etat.bonusTirages = null;
    etat.boostJour = null;
    etat.renaissances = (etat.renaissances || 0) + 1;
    selectionComp = null;
    sauver();
    return true;
}

function toutRembourser() {
    // les Éclats d'infini sont définitifs : ils restent
    const gardees = {};
    for (const c of COMPETENCES) if (estEclat(c) && aComp(c.id)) gardees[c.id] = true;
    etat.competences = gardees;
    sauver();
}

/* ---------- Dessin de l'arbre (SVG) ---------- */

const ARBRE = { largeur: 600, yRacine: 48, y1: 150, pas: 105, rayon: 27 };

function posComp(c) {
    return { x: BRANCHES[c.branche].x, y: ARBRE.y1 + (c.rang - 1) * ARBRE.pas };
}

let selectionComp = null;

// Coupe un nom un peu long en deux lignes équilibrées (« Chasseur de primes » → « Chasseur » / « de primes »)
function lignesNom(nom) {
    if (nom.length <= 15 || !nom.includes(" ")) return [nom];
    const mots = nom.split(" ");
    let coupe = 1, ecart = Infinity;
    for (let i = 1; i < mots.length; i++) {
        const d = Math.abs(mots.slice(0, i).join(" ").length - mots.slice(i).join(" ").length);
        if (d < ecart) { ecart = d; coupe = i; }
    }
    return [mots.slice(0, coupe).join(" "), mots.slice(coupe).join(" ")];
}

// Section affichée (indice dans SECTIONS)
let sectionComp = 0;

function svgArbre() {
    const hauteur = ARBRE.y1 + 4 * ARBRE.pas + 95;
    const racine = { x: ARBRE.largeur / 2, y: ARBRE.yRacine };
    let liens = "", noeuds = "";
    const dansSection = COMPETENCES.filter((c) => sectionDe(c) === SECTIONS[sectionComp].id);

    for (const c of dansSection) {
        const p = posComp(c);
        const parents = c.requis.length ? c.requis.map((id) => posComp(COMP_PAR_ID[id])) : [racine];
        parents.forEach((a, i) => {
            const idParent = c.requis[i];
            const ouvert = idParent ? aComp(idParent) : true;
            const actif = ouvert && aComp(c.id);
            const cls = actif ? "lien actif" : ouvert ? "lien ouvert" : "lien";
            liens += `<line class="${cls}" x1="${a.x}" y1="${a.y}" x2="${p.x}" y2="${p.y}" style="--c:${BRANCHES[c.branche].couleur}"/>`;
        });
    }

    for (const c of dansSection) {
        const p = posComp(c);
        const etatC = etatComp(c);
        const sel = selectionComp === c.id ? " selection" : "";
        const prix = etatC === "achete" ? "✓" : `${coutComp(c).toLocaleString("fr-FR")} EP`;
        const lignes = lignesNom(c.nom);
        noeuds += `
        <g class="noeud ${etatC}${sel}" data-id="${c.id}" tabindex="0" role="button" aria-label="${c.nom}, ${prix}" style="--c:${BRANCHES[c.branche].couleur}" transform="translate(${p.x} ${p.y})">
            <circle class="rond" r="${ARBRE.rayon}"/>
            <text class="icone" y="1">${c.icone}</text>
            ${lignes.map((l, i) => `<text class="etiquette" y="${ARBRE.rayon + 17 + i * 13}">${l}</text>`).join("")}
            <text class="prix" y="${ARBRE.rayon + 17 + lignes.length * 13 + 1}">${prix}</text>
        </g>`;
    }

    // Le point de départ
    const depart = `
        <g class="noeud achete depart" transform="translate(${racine.x} ${racine.y})" style="--c:#e2e8f0">
            <circle class="rond" r="22"/>
            <text class="icone" y="1">⭐</text>
        </g>`;

    return `<svg class="arbre" viewBox="0 0 ${ARBRE.largeur} ${hauteur}" role="group" aria-label="Arbre de compétences">${liens}${depart}${noeuds}</svg>`;
}

function resumeEffets() {
    const e = effets();
    const morceaux = [];
    morceaux.push(`${tiragesParJour()} tirage${tiragesParJour() > 1 ? "s" : ""} par jour`);
    if (e.candidats > 1) morceaux.push(`meilleur de ${e.candidats}`);
    const pct = e.pct;
    if (pct) morceaux.push(`+${pct} % d'EP`);
    if (e.quotidien) morceaux.push(`+${e.quotidien} EP/jour`);
    if (e.nouveau) morceaux.push(`+${e.nouveau} EP/nouveau badge`);
    if (e.parSerie) morceaux.push(`+${e.parSerie} EP/jour de série`);
    if (e.grace) morceaux.push("série protégée");
    if (e.filet) morceaux.push("filet de sécurité");
    if (e.aimants.length) morceaux.push(`fortune niveau ${e.aimants.length}`);
    if (e.primes.length) morceaux.push(`primes de rareté (jusqu'à +${e.primes.reduce((s, p) => s + p.ep, 0)} EP)`);
    if (e.parBadge) morceaux.push(`+${e.parBadge} EP/badge`);
    if (e.consolation) morceaux.push(`consolation +${e.consolation} EP`);
    if (e.suite) morceaux.push(`+${e.suite} EP/tirage bonus`);
    if (e.multRangs.length) morceaux.push("sommet +50 % sur les rangs Rare+");
    if (etat.renaissances) morceaux.push(`${etat.renaissances} renaissance${etat.renaissances > 1 ? "s" : ""}`);
    if (e.ultime > 1) morceaux.push(`Ultime ×${e.ultime.toLocaleString("fr-FR")}`);
    return morceaux.join(" · ");
}

function htmlDetail() {
    const c = selectionComp ? COMP_PAR_ID[selectionComp] : null;
    if (!c) return `<p class="detail-vide">Touche une compétence pour voir ce qu'elle fait.</p>`;
    const etatC = etatComp(c);
    const b = BRANCHES[c.branche];
    let action;
    if (etatC === "achete") action = `<p class="detail-etat ok">✓ Débloquée</p>`;
    else if (etatC === "verrou") {
        const manque = c.requis.filter((id) => !aComp(id)).map((id) => COMP_PAR_ID[id].nom);
        action = `<p class="detail-etat">🔒 Il faut d'abord débloquer : ${manque.join(", ")}</p>`;
    } else if (etatC === "cher") {
        action = `<p class="detail-etat">Il te manque ${(coutComp(c) - banque()).toLocaleString("fr-FR")} EP (${coutComp(c).toLocaleString("fr-FR")} EP au total)</p>` + (estEclat(c) ? `<p class="avertissement">🔁 Renaissance : tu perdras tes EP et tes autres compétences.</p>` : "");
    } else {
        action = (estEclat(c) ? `<p class="avertissement">🔁 Renaissance : tu perdras tes EP et tes autres compétences (tu gardes tes Éclats, ta collection et ton historique).</p>` : "") +
            `<button class="gros acheter" data-achat="${c.id}">${estEclat(c) ? "Renaître pour" : "Débloquer pour"} ${coutComp(c).toLocaleString("fr-FR")} EP</button>
        <p class="astuce">Astuce : tu peux aussi double-cliquer sur la compétence.</p>`;
    }
    return `
    <div class="detail" style="--c:${b.couleur}">
        <div class="detail-titre"><span class="detail-icone">${c.icone}</span> <strong>${c.nom}</strong> <span class="detail-branche">${b.nom}</span></div>
        <p class="detail-desc">${c.desc}</p>
        ${action}
    </div>`;
}

function rendreArbre() {
    const conteneur = document.getElementById("vue-competences");
    if (!conteneur || typeof masques === "undefined" || !masques) return;
    const gagnees = gainsTotaux();
    // Une pastille jaune sur chaque section où une compétence est achetable
    const boutonsSections = SECTIONS.map((s, i) => {
        const n = COMPETENCES.filter((c) => sectionDe(c) === s.id && etatComp(c) === "dispo").length;
        return `<button class="section${i === sectionComp ? " actif" : ""}" data-section="${i}">${s.icone} ${s.nom}${n ? `<span class="point">${n}</span>` : ""}</button>`;
    }).join("");
    conteneur.innerHTML = `
        <div class="banque">
            <div class="banque-montant">💰 <strong>${banque().toLocaleString("fr-FR")}</strong> EP disponibles</div>
            <div class="banque-detail">${gagnees.toLocaleString("fr-FR")} EP gagnés · ${depenseTotale().toLocaleString("fr-FR")} EP dépensés</div>
            <div class="banque-effets">${resumeEffets()}</div>
        </div>
        <div class="sections">${boutonsSections}</div>
        ${svgArbre()}
        <div id="detail-comp" class="detail-comp">${htmlDetail()}</div>
        <div class="actions"><button class="secondaire" id="btn-rembourser">Tout rembourser</button></div>`;
}

function majPointComp() {
    const point = document.getElementById("point-comp");
    if (!point) return;
    const n = (typeof masques !== "undefined" && masques) ? nbDisponibles() : 0;
    point.hidden = n === 0;
    point.textContent = n > 0 ? n : "";
}

function majToutAuxCompetences() {
    rendreArbre();
    if (typeof rendreBoutique === "function") rendreBoutique();
    majPointComp();
    if (typeof majBouton === "function") majBouton();
    if (typeof rendreCollection === "function") rendreCollection();
    if (typeof rendreHistorique === "function") rendreHistorique();
    if (typeof majSerie === "function") majSerie();
}

function effetAchat(c) {
    const couleur = BRANCHES[c.branche].couleur;
    if (typeof note === "function") {
        note(523.3, 0.12, "triangle", 0.12);
        note(659.3, 0.12, "triangle", 0.12, 0.08);
        note(784.0, 0.25, "triangle", 0.12, 0.16);
        if (c.branche === "infini") [0, 2, 4, 7].forEach((d, k) => note(GAMME[d] * 2, 1.2, "sine", 0.12, 0.3 + k * 0.1));
    }
    if (typeof vibrer === "function") vibrer([20, 30, 40]);
    if (typeof confettis === "function") {
        const grand = c.branche === "infini";
        confettis([couleur, "#ffffff"], grand ? 220 : 50, 0.5, 0.4, grand ? 1.7 : 0.9);
    }
}

function initArbre() {
    const conteneur = document.getElementById("vue-competences");
    if (!conteneur) return;

    // Double clic (ou double toucher) sur une compétence : on l'achète si on peut.
    // On mesure le délai nous-mêmes, car l'arbre est redessiné entre les deux clics.
    let dernierClic = { id: null, t: 0 };
    const choisir = (el, souris = false) => {
        const noeud = el.closest && el.closest(".noeud[data-id]");
        if (!noeud) return;
        const id = noeud.dataset.id;
        const maintenant = performance.now();
        const double = souris && dernierClic.id === id && maintenant - dernierClic.t < 450;
        dernierClic = { id, t: double ? 0 : maintenant };
        selectionComp = id;
        if (double && acheter(id)) { effetAchat(COMP_PAR_ID[id]); majToutAuxCompetences(); }
        else rendreArbre();
        const refocus = conteneur.querySelector(`.noeud[data-id="${selectionComp}"]`);
        if (refocus) refocus.focus({ preventScroll: true });
    };

    // Ancienne sauvegarde : l'Éclat d'infini unique devient celui de la première section
    if (etat.competences && etat.competences.eclat) {
        delete etat.competences.eclat;
        etat.competences.eclat1 = true;
        sauver();
    }

    conteneur.addEventListener("click", (e) => {
        const onglet = e.target.closest && e.target.closest("[data-section]");
        if (onglet) {
            sectionComp = +onglet.dataset.section;
            selectionComp = null;
            rendreArbre();
            return;
        }
        const achat = e.target.closest && e.target.closest("[data-achat]");
        if (achat) {
            const c = COMP_PAR_ID[achat.dataset.achat];
            if (acheter(c.id)) { effetAchat(c); majToutAuxCompetences(); }
            return;
        }
        if (e.target.closest && e.target.closest("#btn-rembourser")) {
            if (!COMPETENCES.some((c) => !estEclat(c) && aComp(c.id))) return;
            if (confirm("Rembourser toutes les compétences (sauf les Éclats d'infini) ? Tes EP te seront rendus.")) {
                toutRembourser();
                majToutAuxCompetences();
            }
            return;
        }
        choisir(e.target, true);
    });

    conteneur.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            const noeud = e.target.closest && e.target.closest(".noeud[data-id]");
            if (noeud) { e.preventDefault(); choisir(noeud); }
        }
    });
}