/* ============================================================
   BOUTIQUE

   On y dépense les EP de la banque (les mêmes que pour les compétences) en objets
   à usage unique. Pour changer un prix ou un effet, modifie la liste OBJETS.
   Recharge la page ensuite.
   ============================================================ */

const charge = (id) => (etat.charges && etat.charges[id]) || 0;
const boostActif = () => etat.boostJour === dateDuJour();
const badgesARevoler = () => BADGES.filter((b) => !etat.trouves[b.id] && !(etat.reveles || []).includes(b.id));

const OBJETS = [
    { id: "bonus", icone: "➕", nom: "Tirage bonus", couleur: "#38bdf8",
      prix: () => 300 + 150 * tiragesAchetes(),
      desc: "+1 tirage aujourd'hui. Le prix monte à chaque achat de la journée (3 au maximum).",
      statut: () => `Achetés aujourd'hui : ${tiragesAchetes()} / 3`,
      dispo: () => tiragesAchetes() < 3 },
    { id: "chanceux", icone: "🍀", nom: "Tirage chanceux", couleur: "#22c55e",
      prix: () => 200,
      desc: "Ton prochain tirage lance 5 nombres de plus et garde le meilleur. Se déclenche tout seul.",
      statut: () => `En réserve : ${charge("chanceux")}`,
      dispo: () => true },
    { id: "garanti", icone: "🎯", nom: "Tirage garanti", couleur: "#f97316",
      prix: () => 350,
      desc: "Ton prochain tirage ajoute un nombre pioché parmi ceux qui valent 100 EP ou plus (environ 1 nombre sur 4).",
      statut: () => `En réserve : ${charge("garanti")}`,
      dispo: () => true },
    { id: "boost", icone: "⚡", nom: "Boost du jour", couleur: "#facc15",
      prix: () => 600,
      desc: `+${BOOST_PCT} % d'EP gagnés sur tous tes tirages d'aujourd'hui. Il s'arrête à minuit.`,
      statut: () => (boostActif() ? "Actif aujourd'hui" : "Inactif"),
      dispo: () => !boostActif() },
    { id: "loupe", icone: "🔎", nom: "Loupe", couleur: "#a855f7",
      prix: () => 250,
      desc: "Révèle pour toujours le nom d'un badge que tu n'as pas encore trouvé, choisi au hasard.",
      statut: () => `${(etat.reveles || []).length} révélé${(etat.reveles || []).length > 1 ? "s" : ""} · ${badgesARevoler().length} possible${badgesARevoler().length > 1 ? "s" : ""}`,
      dispo: () => badgesARevoler().length > 0 },
];

let messageBoutique = "";

function acheterObjet(id) {
    const o = OBJETS.find((x) => x.id === id);
    if (!o || !o.dispo()) return;
    const prix = o.prix();
    if (banque() < prix) return;
    etat.boutiqueDepense = (etat.boutiqueDepense || 0) + prix;
    messageBoutique = `${o.icone} ${o.nom} acheté !`;

    if (id === "bonus") etat.bonusTirages = { date: dateDuJour(), n: tiragesAchetes() + 1 };
    else if (id === "chanceux" || id === "garanti") { etat.charges = etat.charges || {}; etat.charges[id] = charge(id) + 1; }
    else if (id === "boost") etat.boostJour = dateDuJour();
    else if (id === "loupe") {
        const liste = badgesARevoler();
        const b = liste[Math.floor(alea() * liste.length)];
        etat.reveles = (etat.reveles || []).concat(b.id);
        messageBoutique = `🔎 Badge révélé : « ${b.nom} » (${b.desc}). Retrouve-le dans la Collection.`;
    }
    sauver();
    if (typeof note === "function") { note(660, 0.1, "triangle", 0.1); note(880, 0.16, "triangle", 0.1, 0.07); }
    if (typeof vibrer === "function") vibrer(20);
    majToutAuxCompetences();
}

function rendreBoutique() {
    const conteneur = document.getElementById("vue-boutique");
    if (!conteneur || typeof masques === "undefined" || !masques) return;
    const solde = banque();
    const reserve = [];
    if (charge("chanceux")) reserve.push(`🍀 chanceux ×${charge("chanceux")}`);
    if (charge("garanti")) reserve.push(`🎯 garanti ×${charge("garanti")}`);
    if (boostActif()) reserve.push(`⚡ boost +${BOOST_PCT} %`);
    const cartes = OBJETS.map((o) => {
        const prix = o.prix();
        const possible = o.dispo();
        const assez = solde >= prix;
        const libelle = !possible ? "Indisponible" : assez ? `Acheter · ${prix.toLocaleString("fr-FR")} EP` : `Il manque ${(prix - solde).toLocaleString("fr-FR")} EP`;
        return `
        <div class="objet" style="--c:${o.couleur}">
            <div class="objet-icone">${o.icone}</div>
            <div class="objet-texte">
                <div class="objet-nom">${o.nom}</div>
                <div class="objet-desc">${o.desc}</div>
                <div class="objet-statut">${o.statut()}</div>
            </div>
            <button class="objet-achat ${possible && assez ? "pret" : ""}" data-objet="${o.id}" ${possible && assez ? "" : "disabled"}>${libelle}</button>
        </div>`;
    }).join("");
    conteneur.innerHTML = `
        <div class="banque">
            <div class="banque-montant">💰 <strong>${solde.toLocaleString("fr-FR")}</strong> EP disponibles</div>
            <div class="banque-detail">${reserve.length ? "Prêts pour le prochain tirage : " + reserve.join(" · ") : "Aucun objet en réserve"}</div>
        </div>
        ${messageBoutique ? `<p class="msg-code ok">${messageBoutique}</p>` : ""}
        <div class="objets">${cartes}</div>`;
}

function initBoutique() {
    const conteneur = document.getElementById("vue-boutique");
    if (!conteneur) return;
    conteneur.addEventListener("click", (e) => {
        const b = e.target.closest("[data-objet]");
        if (b && !b.disabled) acheterObjet(b.dataset.objet);
    });
}