/* ============================================================
   Interface, animations, sons et confettis
   (la logique des badges est dans script.js)
   ============================================================ */

const $ = (id) => document.getElementById(id);
const elCarte = document.querySelector(".carte-nombre");
const elNombre = $("nombre"), elRang = $("rang"), elEp = $("ep");
const elBadgesJour = $("badges-jour"), elLancer = $("btn-lancer"), elCompte = $("compte");
const elPartager = $("btn-partager"), elLibre = $("mode-libre");
const elSon = $("btn-son"), elConfettis = $("btn-confettis"), elAnim = $("btn-anim"), elSerie = $("serie"), elApp = document.querySelector(".app");
const elFlash = $("flash"), canvas = $("confetti");
const elInfoGain = $("info-gain"), elInfoChance = $("info-chance"), elToutTirer = $("btn-tout-tirer");

const reduit = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const ORDRE = ["r-trash", "r-commun", "r-peucommun", "r-rare", "r-epique", "r-anomalie", "r-mythique", "r-legendaire", "r-heroique", "r-ultime"];
const niveau = (rar) => ORDRE.indexOf(rar.cle);
const couleur = (rar) => getComputedStyle(document.documentElement).getPropertyValue("--" + rar.cle).trim() || "#fff";

let animEnCours = false;
let muet = false;     // vrai pendant un tirage sans animation : seul le son du verdict est joué
let rapide = false;   // vrai pendant « Tout tirer » : les tirages s'enchaînent sans animation ni son
let passer = false;   // devient vrai si on clique pour passer l'animation
const dormir = (ms) => new Promise((ok) => { if (passer || reduit) ok(); else setTimeout(ok, ms); });

/* ---------- Sons (synthétisés, aucun fichier) ---------- */

let ctxAudio = null;
function audio() {
    if (!ctxAudio) {
        try { ctxAudio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    }
    if (ctxAudio.state === "suspended") ctxAudio.resume();
    return ctxAudio;
}

function note(freq, duree = 0.15, type = "sine", vol = 0.12, delai = 0) {
    if (etat.son === false || rapide || muet) return;
    const c = audio();
    if (!c) return;
    const t = c.currentTime + delai;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + duree + 0.05);
}

const GAMME = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3, 784.0, 880.0, 1046.5, 1318.5];

function sonTick(i) { note(220 + i * 45, 0.05, "square", 0.05); }
function sonVerrou(i) { note(330 + i * 55, 0.12, "triangle", 0.14); note(660 + i * 110, 0.08, "sine", 0.06, 0.02); }
function sonBadge(niv, i) {
    const f = GAMME[Math.min(GAMME.length - 1, niv * 2 + Math.min(i, 3))];
    note(f, 0.22, "sine", 0.14);
    if (niv >= 3) note(f * 1.5, 0.3, "triangle", 0.08, 0.06);
    if (niv >= 5) note(f * 2, 0.4, "sine", 0.08, 0.12);
}
function sonRang(niv) {
    if (niv === 0) { note(196, 0.25, "sawtooth", 0.06); note(147, 0.4, "sawtooth", 0.06, 0.2); return; }
    const arpege = [0, 2, 4, 5, 7, 9, 11].slice(0, 2 + niv);
    arpege.forEach((d, k) => {
        note(GAMME[Math.min(d, GAMME.length - 1)], 0.35, "triangle", 0.12, k * 0.09);
        if (niv >= 4) note(GAMME[Math.min(d, GAMME.length - 1)] * 2, 0.3, "sine", 0.06, k * 0.09 + 0.03);
    });
    if (niv === 7) {
        // Légendaire : l'arpège est suivi d'un scintillement doré
        [0, 2, 4, 7, 9, 11].forEach((d, k) => note(GAMME[d] * 2, 0.9, "sine", 0.09, 0.75 + k * 0.1));
    }
    if (niv === 8) {
        // Héroïque : deux gammes scintillantes qui montent, puis accord cristallin
        for (let k = 0; k < 10; k++) note(GAMME[(k * 2) % GAMME.length] * 2, 0.6, "sine", 0.09, 0.7 + k * 0.08);
        [0, 4, 7, 9].forEach((d) => note(GAMME[d] * 2, 1.4, "triangle", 0.1, 1.6));
    }
    if (niv >= 9) {
        // Nombre Ultime : grande fanfare qui monte sur trois octaves, puis accord final
        for (let k = 0; k < 18; k++) note(GAMME[k % GAMME.length] * (1 + Math.floor(k / 6)), 0.5, "triangle", 0.1, 0.7 + k * 0.07);
        [0, 2, 4, 7].forEach((d) => note(GAMME[d] * 2, 1.8, "sine", 0.12, 2.1));
    }
}

function vibrer(motif) {
    if (reduit || etat.son === false || rapide) return;
    try { if (navigator.vibrate) navigator.vibrate(motif); } catch (e) { /* ignoré */ }
}

/* ---------- Confettis ---------- */

let particules = [];
let animConfetti = false;

function ajusterCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener("resize", ajusterCanvas);

function confettis(couleurs, quantite, x = 0.5, y = 0.4, force = 1) {
    if (reduit || rapide || etat.confettis === false) return;
    ajusterCanvas();
    for (let i = 0; i < quantite; i++) {
        const angle = Math.random() * Math.PI * 2;
        const vitesse = (3 + Math.random() * 9) * force;
        particules.push({
            x: x * canvas.width, y: y * canvas.height,
            vx: Math.cos(angle) * vitesse, vy: Math.sin(angle) * vitesse - 4 * force,
            taille: 5 + Math.random() * 6, rot: Math.random() * 6, vrot: (Math.random() - 0.5) * 0.4,
            c: couleurs[(Math.random() * couleurs.length) | 0], vie: 1,
        });
    }
    if (!animConfetti) { animConfetti = true; requestAnimationFrame(boucleConfetti); }
}

function boucleConfetti() {
    const g = canvas.getContext("2d");
    g.clearRect(0, 0, canvas.width, canvas.height);
    particules = particules.filter((p) => p.vie > 0 && p.y < canvas.height + 30);
    for (const p of particules) {
        p.vy += 0.28; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vrot; p.vie -= 0.006;
        g.save();
        g.globalAlpha = Math.max(0, Math.min(1, p.vie * 1.5));
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.fillStyle = p.c;
        g.fillRect(-p.taille / 2, -p.taille / 4, p.taille, p.taille / 2);
        g.restore();
    }
    if (particules.length) requestAnimationFrame(boucleConfetti);
    else { animConfetti = false; g.clearRect(0, 0, canvas.width, canvas.height); }
}

function declencher(el, classe, duree) {
    if (classe === "secoue" && etat.animations === false) return;   // pas de secousse quand l'animation est coupée
    el.classList.remove(classe);
    void el.offsetWidth;   // relance l'animation
    el.classList.add(classe);
    setTimeout(() => el.classList.remove(classe), duree);
}

function eclair(rar) {
    if (reduit || rapide || etat.animations === false) return;
    elFlash.style.setProperty("--c", couleur(rar));
    declencher(elFlash, "eclair", 700);
}

/* ---------- Affichage ---------- */

function formaterDate(d) {
    const p = (x) => String(x).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function serie() {
    const jours = new Set(etat.historique.map((t) => t.date));
    const d = new Date();
    if (!jours.has(formaterDate(d))) d.setDate(d.getDate() - 1);
    let c = 0;
    let grace = serieProtegee();   // compétence « Série blindée » : un seul jour manqué est toléré
    while (true) {
        if (jours.has(formaterDate(d))) { c++; d.setDate(d.getDate() - 1); continue; }
        if (grace) {
            const avant = new Date(d);
            avant.setDate(avant.getDate() - 1);
            if (jours.has(formaterDate(avant))) { grace = false; d.setDate(d.getDate() - 1); continue; }
        }
        break;
    }
    return c;
}

function nbTiragesDuJour() {
    const j = dateDuJour();
    return etat.historique.filter((t) => t.date === j).length;
}

// Affiche les EP gagnés et, avec la compétence Chance, les nombres écartés
function afficherInfos(t, ecartes) {
    elInfoGain.textContent = "";
    elInfoChance.textContent = "";
    if (t && t.gain != null) elInfoGain.textContent = `💰 +${t.gain.toLocaleString("fr-FR")} EP ajoutés à ta banque`;
    if (ecartes && ecartes.length) {
        elInfoChance.textContent = `🍀 Meilleur de ${ecartes.length + 1} tirages. Écartés : ` +
            ecartes.slice().sort((a, b) => epDuNombre(b) - epDuNombre(a)).slice(0, 5).map((e) => `${fmt(e)} (${epDuNombre(e)} EP)`).join(", ") +
            (ecartes.length > 5 ? ` et ${ecartes.length - 5} autres` : "");
    }
}

function majSerie() {
    const s = serie();
    if (!s) { elSerie.textContent = ""; return; }
    const tireAujourdhui = !!tirageDuJour();
    elSerie.textContent = `🔥 ${s} jour${s > 1 ? "s" : ""} d'affilée` + (tireAujourdhui ? " — reviens demain pour la garder !" : " — tire aujourd'hui pour la garder !");
}

function htmlBadge(b, extra, nouveau) {
    const brillant = niveau(b.rar) >= 4 ? " brillant" : "";
    return `
    <div class="badge ${b.rar.cle}${brillant}">
        <div>
            <div class="nom">${b.nom}${nouveau ? ' <span class="tag-nouveau">NOUVEAU</span>' : ""}</div>
            <div class="desc">${b.desc}</div>
        </div>
        <div class="droite">
            <div class="rar">${b.rar.nom}</div>
            <div>+${b.ep} EP${extra || ""}</div>
        </div>
    </div>`;
}

function elementBadge(b, nouveau) {
    const tmp = document.createElement("div");
    tmp.innerHTML = htmlBadge(b, "", nouveau).trim();
    return tmp.firstElementChild;
}

// Écrit le nombre sous forme de chiffres individuels pour pouvoir les animer un par un
function ecrireNombre(texte, spans) {
    elNombre.innerHTML = "";
    const liste = [];
    for (const c of texte) {
        const s = document.createElement("span");
        s.textContent = c;
        if (/\d/.test(c)) { s.className = "chiffre"; liste.push(s); }
        else s.className = "sep";
        elNombre.appendChild(s);
    }
    return liste;
}

function reinitialiserCarte() {
    elInfoGain.textContent = "";
    elInfoChance.textContent = "";
    elCarte.className = "carte-nombre";
    elRang.className = "rang";
    elRang.textContent = "";
    elEp.textContent = "";
    elBadgesJour.innerHTML = "";
    elPartager.hidden = true;
}

// Affichage immédiat (au chargement de la page), sans animation
function afficherTirage(t) {
    reinitialiserCarte();
    if (!t) {
        elNombre.textContent = "—";
        elEp.textContent = "Pas encore de tirage aujourd'hui";
        return;
    }
    const ep = epDuNombre(t.n);
    const rang = rangDuNombre(ep);
    elCarte.classList.add(rang.cle);
    if (niveau(rang) >= 4) elCarte.classList.add("halo");
    if (niveau(rang) === 6) elCarte.classList.add("mythique-glow");
    if (niveau(rang) === 7) elCarte.classList.add("legendaire-glow");
    if (niveau(rang) === 8) elCarte.classList.add("heroique-glow");
    if (niveau(rang) === 9) elCarte.classList.add("ultime-glow");
    elRang.className = "rang " + rang.cle;
    elNombre.textContent = fmt(t.n);
    elRang.textContent = rang.nom;
    elEp.textContent = `${ep} EP`;

    const liste = badgesDuNombre(t.n).sort((a, b) => b.p - a.p);
    if (liste.length) liste.forEach((b) => elBadgesJour.appendChild(elementBadge(b, false)));
    else elBadgesJour.innerHTML = `<p class="compte">Aucun badge pour ce nombre. Retente ta chance !</p>`;
    elPartager.hidden = false;
    afficherInfos(t);
}

function compter(de, vers, ms) {
    return new Promise((ok) => {
        if (passer || reduit || de === vers) { elEp.textContent = `${vers} EP`; ok(); return; }
        const debut = performance.now();
        const pas = (t) => {
            const k = Math.min(1, (t - debut) / ms);
            elEp.textContent = `${Math.round(de + (vers - de) * k)} EP`;
            if (k < 1) requestAnimationFrame(pas); else ok();
        };
        requestAnimationFrame(pas);
    });
}

/* ---------- La séquence de tirage ---------- */

// 1. Les chiffres tournent, puis se verrouillent un par un de gauche à droite
async function rouler(texte, ultime) {
    // Pour le Nombre Ultime, on fait tourner un faux nombre à 7 chiffres avant de révéler « ∞ »
    const chiffres = ecrireNombre(ultime ? "0 000 000" : texte);
    elCarte.classList.add("roule");
    const iv = setInterval(() => {
        chiffres.forEach((s) => {
            if (!s.classList.contains("fixe")) s.textContent = Math.floor(Math.random() * 10);
        });
        if (!passer) sonTick(Math.floor(Math.random() * 8));
    }, 70);

    if (ultime) {
        // les chiffres s'emballent, le son monte, puis tout se fige
        for (let k = 0; k < 16; k++) {
            await dormir(170 - k * 7);
            note(200 + k * 55, 0.12, "sawtooth", 0.05);
            vibrer(8);
        }
        clearInterval(iv);
        elNombre.textContent = "∞";
        elCarte.classList.remove("roule");
        declencher(elNombre, "pop", 400);
        return;
    }

    const final = texte.replace(/\D/g, "");
    await dormir(700);
    for (let i = 0; i < chiffres.length; i++) {
        chiffres[i].textContent = final[i];
        chiffres[i].classList.add("fixe");
        sonVerrou(i);
        vibrer(12);
        // le dernier chiffre se fait désirer
        await dormir(i === chiffres.length - 2 ? 650 : 230);
    }
    clearInterval(iv);
    elCarte.classList.remove("roule");
    declencher(elNombre, "pop", 400);
}

// 2. Les badges arrivent un par un, du plus commun au plus rare
async function reveler(n, nouveaux) {
    const ultime = n === ULTIME;
    const liste = badgesDuNombre(n).sort((a, b) => b.p - a.p);
    let total = 0;

    if (!liste.length) {
        elBadgesJour.innerHTML = `<p class="compte">Aucun badge pour ce nombre. Retente ta chance !</p>`;
        await dormir(400);
    }

    for (let i = 0; i < liste.length; i++) {
        const b = liste[i];
        const niv = niveau(b.rar);
        const el = elementBadge(b, nouveaux.includes(b.id));
        el.classList.add("entre");
        elBadgesJour.appendChild(el);
        const avant = total;
        total += b.ep;

        if (ultime) {
            // Nombre Ultime : les 85 badges tombent en cascade rapide
            if (i % 4 === 0 || i === liste.length - 1) el.scrollIntoView({ block: "nearest", behavior: "auto" });
            if (i % 3 === 0) sonBadge(Math.min(6, Math.floor(i / 12)), i % 4);
            if (i % 10 === 0) vibrer(10);
            if (i % 12 === 0) {
                const r = el.getBoundingClientRect();
                confettis([couleur(b.rar), "#ffffff"], 20, (r.left + r.width / 2) / window.innerWidth, (r.top + r.height / 2) / window.innerHeight, 0.7);
            }
            compter(avant, total, 60);
            await dormir(70);
            continue;
        }

        el.scrollIntoView({ block: "nearest", behavior: reduit ? "auto" : "smooth" });
        sonBadge(niv, i);
        vibrer(niv >= 4 ? [25, 30, 25] : 15);
        compter(avant, total, 400);

        if (niv >= 4) {
            const r = el.getBoundingClientRect();
            confettis([couleur(b.rar), "#ffffff"], 18 + niv * 8, (r.left + r.width / 2) / window.innerWidth, (r.top + r.height / 2) / window.innerHeight, 0.7);
        }
        if (niv >= 5) declencher(elApp, "secoue", 450);
        await dormir(420 + niv * 90);
    }
    await compter(total, total, 0);
    if (ultime) await dormir(500);
    return total;
}

// 3. Le verdict
async function verdict(ep) {
    const rang = rangDuNombre(ep);
    const niv = niveau(rang);
    await dormir(600);

    elCarte.classList.add(rang.cle);
    elRang.className = "rang " + rang.cle;
    elRang.textContent = rang.nom;
    declencher(elRang, "apparait", 700);
    sonRang(niv);

    if (niv >= 4) elCarte.classList.add("halo");
    if (niv >= 4) {
        vibrer([40, 40, 80]);
        confettis([couleur(rang), "#ffffff", "#fde68a"], 60 + (niv - 4) * 60, 0.5, 0.3, 1 + (niv - 4) * 0.25);
    }
    if (niv >= 5) { eclair(rang); declencher(elApp, "secoue", 500); }
    if (niv === 6) {
        elCarte.classList.add("mythique-glow");
        vibrer([60, 40, 60, 40, 160]);
        setTimeout(() => confettis([couleur(rang), "#ffffff", "#f97316", "#a855f7"], 160, 0.5, 0.35, 1.6), 450);
    }
    if (niv === 7) {
        // Légendaire : cascade de confettis dorés
        elCarte.classList.add("legendaire-glow");
        vibrer([60, 40, 60, 40, 60, 40, 200]);
        for (let k = 0; k < 3; k++) setTimeout(() => confettis([couleur(rang), "#ffffff", "#fde68a", "#f59e0b"], 130, 0.2 + k * 0.3, 0.25, 1.6), 300 + k * 450);
    }
    if (niv === 8) {
        // Héroïque : pluie de confettis blancs, trois salves
        elCarte.classList.add("heroique-glow");
        vibrer([80, 30, 80, 30, 80, 30, 80, 30, 260]);
        for (let k = 0; k < 4; k++) setTimeout(() => confettis([couleur(rang), "#ffffff", "#e2e8f0", "#cbd5e1"], 150, 0.15 + k * 0.23, 0.25, 1.8), 250 + k * 380);
    }
    if (niv >= 9) {
        // Nombre Ultime : pluie de confettis multicolores en plusieurs vagues
        elCarte.classList.add("ultime-glow");
        vibrer([80, 40, 80, 40, 80, 40, 300]);
        const arcEnCiel = ["#f43f5e", "#f59e0b", "#facc15", "#22c55e", "#3b82f6", "#a855f7", "#ffffff"];
        for (let k = 0; k < 6; k++) {
            setTimeout(() => {
                confettis(arcEnCiel, 140, 0.15 + Math.random() * 0.7, 0.2 + Math.random() * 0.3, 1.7);
                if (k % 2 === 0) { eclair(rang); declencher(elApp, "secoue", 450); }
            }, 400 + k * 500);
        }
    }
}

// Enchaîne tous les tirages restants du jour : les premiers sans animation, le dernier en grand
async function toutTirer() {
    if (animEnCours) return;
    const restants = tiragesParJour() - nbTiragesDuJour();
    if (restants < 2) return;
    const debut = etat.historique.length;
    rapide = true;
    try { for (let i = 0; i < restants - 1; i++) await lancer(); }
    finally { rapide = false; }
    await lancer();
    const faits = etat.historique.slice(debut);
    const total = faits.reduce((s, t) => s + t.gain, 0);
    const best = faits.reduce((m, t) => (epDuNombre(t.n) > epDuNombre(m.n) ? t : m), faits[0]);
    elInfoGain.textContent = `⚡ ${faits.length} tirages : +${total.toLocaleString("fr-FR")} EP au total`;
    elInfoChance.textContent = `Meilleur : ${fmt(best.n)} (${epDuNombre(best.n)} EP)`;
}

// Code secret qui déclenche un tirage Ultime (majuscules ou minuscules, peu importe).
// Pour le changer, modifie simplement le mot entre guillemets.
const CODE_ULTIME = "INFINI";

// Code secret qui débloque toutes les compétences d'un coup (sans dépenser d'EP).
const CODE_COMPETENCES = "RECHERCHE";

// forcerUltime = true : le tirage est un Nombre Ultime, même si tous les tirages du jour sont faits
async function lancer(forcerUltime = false) {
    if (animEnCours || (elLancer.disabled && !forcerUltime)) return;
    animEnCours = true;
    const sansAnim = etat.animations === false;   // réglage « Tirage instantané »
    passer = reduit || rapide || sansAnim;
    muet = sansAnim;
    elLancer.disabled = true;
    elLancer.classList.remove("pret");
    elLancer.textContent = "Tirage en cours…";
    elCompte.textContent = "Touche la carte pour passer l'animation";
    audio();   // débloque le son (demande un geste de l'utilisateur)
    reinitialiserCarte();

    // Compétences Chance : on lance plusieurs nombres et on garde celui qui rapporte le plus d'EP
    // Compétence « Filet de sécurité » : un nombre sans aucun badge est relancé (jusqu'à N fois)
    // Compétences Fortune : chaque nombre peut être pioché parmi les meilleurs nombres
    const tirerUn = () => {
        let c = tirerAvecFortune();
        for (let i = 0; i < filetEssais() && epDuNombre(c) === 0; i++) c = tirerAvecFortune();
        return c;
    };
    // Objets de la boutique : consommés par ce tirage
    const charges = etat.charges || (etat.charges = {});
    let extra = 0, garanti = false;
    if (!forcerUltime) {
        if (charges.chanceux > 0) { charges.chanceux--; extra = 5; }
        if (charges.garanti > 0) { charges.garanti--; garanti = true; }
    }
    const candidats = forcerUltime ? [ULTIME] : Array.from({ length: candidatsParTirage() + extra }, tirerUn);
    if (garanti) { const pool = poolMinEp(100); candidats.push(pool[Math.floor(alea() * pool.length)]); }
    let meilleur = 0;
    candidats.forEach((c, i) => { if (epDuNombre(c) > epDuNombre(candidats[meilleur])) meilleur = i; });
    const n = candidats[meilleur];
    const ecartes = candidats.filter((_, i) => i !== meilleur);

    const texte = fmt(n);
    const nouveaux = badgesDuNombre(n).filter((b) => !etat.trouves[b.id]).map((b) => b.id);

    // EP crédités dans la banque (EP du nombre + bonus des compétences de richesse)
    const epBase = epDuNombre(n);
    const gain = calculerGain(epBase, nouveaux.length, nbTiragesDuJour() === 0, niveau(rangDuNombre(epBase)), badgesDuNombre(n).length);

    // On enregistre tout de suite : même si la page est fermée en cours d'animation, le tirage compte
    etat.historique.push({ date: dateDuJour(), n, gain });
    badgesDuNombre(n).forEach((b) => { etat.trouves[b.id] = (etat.trouves[b.id] || 0) + 1; });
    if (n === ULTIME) etat.ultimes = (etat.ultimes || 0) + 1;
    sauver();

    await rouler(texte, n === ULTIME);
    const total = await reveler(n, nouveaux);
    muet = false;   // on joue quand même le son du verdict
    await verdict(total);

    elPartager.hidden = false;
    animEnCours = false;
    passer = false;
    afficherInfos(etat.historique[etat.historique.length - 1], ecartes);
    majToutAuxCompetences();   // bouton, série, collection, historique, banque et arbre
}

/* ---------- Boutons, onglets, listes ---------- */

function majBouton() {
    const faits = nbTiragesDuJour();
    const permis = tiragesParJour();   // 1 par jour, plus les compétences de la branche Temps
    const bloque = faits >= permis && !etat.libre;
    const restants = permis - faits;
    elToutTirer.hidden = animEnCours || restants < 2;
    elToutTirer.textContent = `⚡ Tout tirer d'un coup (${restants} tirages)`;
    elLancer.disabled = bloque || animEnCours;
    elLancer.classList.toggle("pret", !elLancer.disabled);
    if (animEnCours) return;
    if (bloque) elLancer.textContent = permis > 1 ? "Tous tes tirages sont faits" : "Déjà tiré aujourd'hui";
    else if (faits === 0) elLancer.textContent = "Tirer mon nombre";
    else if (faits >= permis) elLancer.textContent = "Relancer (mode libre)";
    else elLancer.textContent = `Tirage bonus (${faits + 1}/${permis})`;

    if (bloque) {
        const maintenant = new Date();
        const minuit = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + 1);
        const reste = Math.max(0, Math.floor((minuit - maintenant) / 1000));
        const p = (x) => String(x).padStart(2, "0");
        elCompte.textContent = `Prochain tirage dans ${p(Math.floor(reste / 3600))}:${p(Math.floor(reste % 3600 / 60))}:${p(reste % 60)}`;
    } else {
        elCompte.textContent = permis > 1 ? `Tirages du jour : ${faits}/${permis}` : "";
    }
}

let filtreCollection = "tous";   // tous, trouves ou manquants

function rendreCollection() {
    const trouves = BADGES.filter((b) => etat.trouves[b.id]);
    document.querySelectorAll("#filtres-collection .section").forEach((b) => b.classList.toggle("actif", b.dataset.filtre === filtreCollection));
    const pct = Math.round((trouves.length / BADGES.length) * 100);
    $("progression").innerHTML = `${trouves.length} / ${BADGES.length} badges découverts (${pct} %)
        <div class="barre-collection"><div style="width:${pct}%"></div></div>`;
    const fait = etat.ultimes > 0;
    const tuileUltime = `
        <div class="badge tuile-ultime r-ultime ${fait ? "brillant" : "inconnu"}">
            <div>
                <div class="nom">${fait ? "∞ Le Nombre Ultime" : "???"}</div>
                <div class="desc">${fait ? "Réunit les " + BADGES.length + " badges d'un coup" : "Un tirage spécial qui réunit tous les badges"}</div>
            </div>
            <div class="droite">
                <div class="rar">ULTIME</div>
                <div>${fait ? "×" + etat.ultimes : "0,0000000000001 % des tirages"}</div>
            </div>
        </div>`;
    const montrerUltime = filtreCollection === "tous" || (filtreCollection === "trouves") === fait;
    const liste = BADGES.slice().sort((a, b) => a.p - b.p).filter((b) => filtreCollection === "tous" || (filtreCollection === "trouves") === !!etat.trouves[b.id]);
    $("grille-badges").innerHTML = (montrerUltime ? tuileUltime : "") + (liste.length || montrerUltime ? "" : '<p class="vide">Rien à afficher ici pour l\'instant.</p>') + liste
        .map((b) => {
            const fois = etat.trouves[b.id];
            if (fois) return htmlBadge(b, ` · ×${fois}`, false);
            const pourcent = (p) => (p * 100).toLocaleString("fr-FR", { maximumSignificantDigits: 2 });
            const proba = `${pourcent(b.p)} %`;
            // Compétences Découverte : on révèle le nom (et la description) des badges non trouvés
            const flair = flairNiveau();
            const revele = (etat.reveles || []).includes(b.id);   // révélé par la Loupe de la boutique
            const nomAff = niveau(b.rar) <= flair || revele ? b.nom : "???";
            const descAff = flair >= 99 || revele ? `${b.desc} · ${proba} des tirages` : `${proba} des tirages`;
            return `
            <div class="badge inconnu ${b.rar.cle}">
                <div><div class="nom">${nomAff}</div><div class="desc">${descAff}</div></div>
                <div class="droite"><div class="rar">${b.rar.nom}</div><div>+${b.ep} EP</div></div>
            </div>`;
        }).join("");
}

function rendreHistorique() {
    const liste = $("liste-historique");
    if (typeof rendreStats === "function") rendreStats();
    $("total-ep").textContent = `${etat.historique.length} tirage(s) · ${gainsTotaux().toLocaleString("fr-FR")} EP gagnés au total`;

    if (!etat.historique.length) {
        liste.innerHTML = `<li><span>Aucun tirage pour l'instant.</span></li>`;
        return;
    }
    liste.innerHTML = etat.historique.slice().reverse().slice(0, 60).map((t) => {
        const ep = epDuNombre(t.n);
        const rang = rangDuNombre(ep);
        return `<li class="${rang.cle}">
            <div><div class="n">${fmt(t.n)}</div><div class="date">${t.date}</div></div>
            <div style="text-align:right"><strong>${rang.nom}</strong><div class="date">${ep} EP</div></div>
        </li>`;
    }).join("");
}

function partager() {
    const t = tirageDuJour();
    if (!t) return;
    const ep = epDuNombre(t.n);
    const rang = rangDuNombre(ep);
    const noms = t.n === ULTIME ? "TOUS les badges !" : (badgesDuNombre(t.n).map((b) => b.nom).join(", ") || "aucun badge");
    const texte = `Un Million de Chances ${t.date}\n${fmt(t.n)} — ${rang.nom} (${ep} EP)\nBadges : ${noms}`;
    const ok = () => { elPartager.textContent = "Copié !"; setTimeout(() => { elPartager.textContent = "Copier pour partager"; }, 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(texte).then(ok).catch(() => prompt("Copie ce texte :", texte));
    else prompt("Copie ce texte :", texte);
}

let vuePrete = false;   // devient vrai une fois la page démarrée (on ne mémorise pas l'onglet avant)
function changerVue(nom) {
    if (vuePrete) { try { localStorage.setItem("rngdle_vue", nom); } catch (e) { /* ignoré */ } }
    document.querySelectorAll(".onglet").forEach((o) => o.classList.toggle("actif", o.dataset.vue === nom));
    document.querySelectorAll(".vue").forEach((v) => { v.hidden = v.id !== "vue-" + nom; });
}

function majBoutonSon() {
    elSon.textContent = etat.son === false ? "🔇 Son coupé" : "🔊 Son";
    elSon.classList.toggle("coupe", etat.son === false);
    elConfettis.textContent = etat.confettis === false ? "🚫 Confettis coupés" : "🎊 Confettis";
    elConfettis.classList.toggle("coupe", etat.confettis === false);
    elAnim.textContent = etat.animations === false ? "⏩ Tirage instantané" : "🎬 Animation";
    elAnim.classList.toggle("coupe", etat.animations === false);
    document.body.classList.toggle("sans-anim", etat.animations === false);
}

/* ---------- Démarrage ---------- */

document.querySelectorAll(".onglet").forEach((o) => o.addEventListener("click", () => changerVue(o.dataset.vue)));
elLancer.addEventListener("click", () => lancer());
elToutTirer.addEventListener("click", toutTirer);
$("filtres-collection").addEventListener("click", (e) => {
    const b = e.target.closest("[data-filtre]");
    if (!b) return;
    filtreCollection = b.dataset.filtre;
    rendreCollection();
});

// Barre d'espace : lance le tirage (ou passe l'animation si elle est en cours)
document.addEventListener("keydown", (e) => {
    if (e.code !== "Space" || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const cible = e.target;
    if (cible.closest && cible.closest("input, textarea, select, [contenteditable]")) return;   // on est en train d'écrire
    if (cible.closest && cible.closest("button, .noeud, summary") && cible !== elLancer && !cible.closest(".onglet")) return;       // l'espace garde son rôle sur les autres boutons
    if ($("vue-aujourdhui").hidden) return;                                                  // seulement sur l'onglet du tirage
    e.preventDefault();
    if (animEnCours) { passer = true; return; }
    lancer();
});

// Bouton Réinitialiser : efface tirages, badges, compétences et Nombres Ultimes (le son et le mode libre sont gardés)
$("btn-reset").addEventListener("click", () => {
    if (animEnCours) return;
    if (!confirm("Réinitialiser la partie ?\n\nTous tes tirages, badges, EP et compétences seront effacés. Cette action est définitive.")) return;
    etat.historique = [];
    etat.trouves = {};
    etat.competences = {};
    etat.ultimes = 0;
    etat.epPerdu = 0;
    etat.renaissances = 0;
    etat.boutiqueDepense = 0;
    etat.charges = {};
    etat.bonusTirages = null;
    etat.boostJour = null;
    etat.reveles = [];
    sauver();
    selectionComp = null;
    afficherTirage(null);
    $("msg-code").textContent = "";
    majToutAuxCompetences();
    changerVue("aujourdhui");
});

// Champ « Code secret »
$("form-code").addEventListener("submit", (e) => {
    e.preventDefault();
    const champ = $("champ-code"), msg = $("msg-code");
    if (animEnCours) return;
    const saisi = champ.value.trim().toUpperCase();
    if (!saisi) return;
    champ.value = "";
    if (saisi === CODE_COMPETENCES.toUpperCase()) {
        COMPETENCES.forEach((c) => { etat.competences[c.id] = true; });
        sauver();
        selectionComp = null;
        majToutAuxCompetences();
        msg.className = "msg-code ok";
        msg.textContent = "🔓 Toutes les compétences sont débloquées !";
        if (typeof note === "function") [523.3, 659.3, 784.0, 1046.5].forEach((f, k) => note(f, 0.2, "triangle", 0.12, k * 0.08));
    } else if (saisi === CODE_ULTIME.toUpperCase()) {
        msg.className = "msg-code ok";
        msg.textContent = "✨ Code accepté : le Nombre Ultime arrive !";
        lancer(true);
    } else {
        msg.className = "msg-code erreur";
        msg.textContent = "Code incorrect.";
        declencher(msg, "secoue-msg", 400);
    }
});
elPartager.addEventListener("click", partager);
elLibre.addEventListener("change", () => { etat.libre = elLibre.checked; sauver(); majBouton(); });
elConfettis.addEventListener("click", () => {
    etat.confettis = etat.confettis === false;   // bascule (vrai par défaut)
    if (etat.confettis === false) particules = [];
    sauver();
    majBoutonSon();
    if (etat.confettis !== false) confettis(["#facc15", "#a855f7", "#22d3ee", "#ffffff"], 40, 0.5, 0.2, 0.8);
});
elAnim.addEventListener("click", () => {
    etat.animations = etat.animations === false;
    sauver();
    majBoutonSon();
});
elSon.addEventListener("click", () => {
    etat.son = etat.son === false;
    sauver();
    majBoutonSon();
    if (etat.son !== false) note(660, 0.15, "triangle", 0.12);
});
elCarte.addEventListener("click", () => { if (animEnCours) passer = true; });   // toucher la carte passe l'animation

charger();
elLibre.checked = !!etat.libre;
majBoutonSon();
changerVue("aujourdhui");
$("vue-aujourdhui").hidden = true;
elLancer.disabled = true;

// Le calcul des raretés bloque un instant la page : on laisse d'abord le texte « Calcul… » s'afficher
setTimeout(() => {
    calculerRaretes();
    $("chargement").hidden = true;
    $("vue-aujourdhui").hidden = false;
    afficherTirage(tirageDuJour());
    majBouton();
    majSerie();
    rendreCollection();
    rendreHistorique();
    initArbre();
    initBoutique();
    initStats();
    rendreBoutique();
    rendreArbre();
    majPointComp();
    // on revient sur l'onglet où le joueur s'était arrêté
    try {
        const v = localStorage.getItem("rngdle_vue");
        if (v && v !== "aujourdhui" && $("vue-" + v)) changerVue(v);
    } catch (e) { /* ignoré */ }
    vuePrete = true;
    setInterval(() => { if (!animEnCours) majBouton(); }, 1000);
}, 50);