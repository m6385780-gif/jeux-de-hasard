const MAX = 1000000;
const N = MAX + 1;

/* ---------- Outils mathématiques ---------- */

const crible = new Uint8Array(N).fill(1);
crible[0] = 0; crible[1] = 0;
for (let i = 2; i * i <= MAX; i++) {
    if (crible[i]) for (let j = i * i; j <= MAX; j += i) crible[j] = 0;
}

const estCarre = (x) => { const r = Math.round(Math.sqrt(x)); return r * r === x; };

const FIBO = new Set();
{ let a = 1, b = 2; FIBO.add(1); while (a <= MAX) { FIBO.add(a); [a, b] = [b, a + b]; } }

const PUISSANCES_2 = new Set();
for (let p = 2; p <= MAX; p *= 2) PUISSANCES_2.add(p);

const PARFAITS = new Set([6, 28, 496, 8128]);
const FACTORIELLES = new Set([6, 24, 120, 720, 5040, 40320, 362880]);
const ARMSTRONG = new Set([153, 370, 371, 407, 1634, 8208, 9474, 54748, 92727, 93084, 548834]);
const CATALAN = new Set([5, 14, 42, 132, 429, 1430, 4862, 16796, 58786, 208012, 742900]);
const MERSENNE = new Set();
for (let k = 2; 2 ** k - 1 <= MAX; k++) MERSENNE.add(2 ** k - 1);

// Nombres heureux : on répète « somme des carrés des chiffres » jusqu'à tomber sur 1
const HEUREUX = new Uint8Array(1000);
for (let i = 1; i < 1000; i++) {
    let x = i;
    const vus = new Set();
    while (x !== 1 && !vus.has(x)) {
        vus.add(x);
        let s = 0, y = x;
        while (y > 0) { const d = y % 10; s += d * d; y = (y - d) / 10; }
        x = s;
    }
    HEUREUX[i] = x === 1 ? 1 : 0;
}
function sommeCarres(n) {
    let s = 0;
    while (n > 0) { const d = n % 10; s += d * d; n = (n - d) / 10; }
    return s;
}
function sommeChiffres(n) {
    let s = 0;
    while (n > 0) { const d = n % 10; s += d; n = (n - d) / 10; }
    return s;
}

// Plus petit facteur premier de chaque nombre (sert aux semi-premiers)
const PPFP = new Int32Array(N);
for (let i = 2; i <= MAX; i++) {
    if (PPFP[i] === 0) for (let j = i; j <= MAX; j += i) if (PPFP[j] === 0) PPFP[j] = i;
}

// Somme des diviseurs propres de chaque nombre (sert aux nombres abondants)
const SOMME_DIVISEURS = new Int32Array(N);
for (let d = 1; d <= MAX / 2; d++) {
    for (let m = 2 * d; m <= MAX; m += d) SOMME_DIVISEURS[m] += d;
}

const PUISSANCES_10 = new Set([10, 100, 1000, 10000, 100000, 1000000]);
const SIXIEMES = new Set([64, 729, 4096, 15625, 46656, 117649, 262144, 531441]);
const MOTS_DE_PASSE = new Set([1234, 12345, 123456, 654321]);

const TETRAEDRIQUES = new Set();
for (let k = 2; (k * (k + 1) * (k + 2)) / 6 <= MAX; k++) TETRAEDRIQUES.add((k * (k + 1) * (k + 2)) / 6);

const LUCAS = new Set();
{ let a = 3, b = 4; while (a <= MAX) { LUCAS.add(a); [a, b] = [b, a + b]; } }

function sommeEgaleProduit(s) {
    if (s.length < 2) return false;
    let somme = 0, produit = 1;
    for (const c of s) { const d = +c; somme += d; produit *= d; }
    return somme === produit;
}

function divisibleParSesChiffres(n, s) {
    if (s.length < 3 || s.includes("0")) return false;
    for (const c of s) if (n % +c !== 0) return false;
    return true;
}

// Palindrome dont la première moitié est strictement croissante (ex. 12321, 1221)
function pyramide(n, s) {
    if (s.length < 3 || !palindromeDecimal(n)) return false;
    const moitie = s.slice(0, Math.ceil(s.length / 2));
    for (let i = 1; i < moitie.length; i++) if (moitie[i] <= moitie[i - 1]) return false;
    return true;
}

function palindromeDecimal(n) {
    if (n < 10) return false;
    let r = 0, x = n;
    while (x > 0) { const c = x % 10; r = r * 10 + c; x = (x - c) / 10; }
    return r === n;
}

function palindromeBinaire(n) {
    if (n < 3) return false;
    let r = 0, x = n;
    while (x > 0) { r = (r << 1) | (x & 1); x >>= 1; }
    return r === n;
}

function chiffresStrictement(s, sens) {
    if (s.length < 3) return false;
    for (let i = 1; i < s.length; i++) {
        if (sens > 0 ? s[i] <= s[i - 1] : s[i] >= s[i - 1]) return false;
    }
    return true;
}

/* ---------- Outils pour la quatrième vague de badges ---------- */

const PUISSANCES_3 = new Set();
for (let p = 3; p <= MAX; p *= 3) PUISSANCES_3.add(p);
const PRIMORIELLES = new Set([2, 6, 30, 210, 2310, 30030, 510510]);
const AUTOMORPHES = new Set([5, 6, 25, 76, 376, 625, 9376, 90625, 109376, 890625]);   // n² se termine par n
// Nombres dont le carré, coupé en deux, redonne le nombre en additionnant les deux parties (9 : 81 → 8 + 1)
const KAPREKAR_COUPE = new Set([9, 45, 55, 99, 297, 703, 999, 2223, 2728, 4879, 4950, 5050, 5292, 7272, 7777, 9999, 17344, 22222, 38962, 77778, 82656, 95121, 99999, 142857, 148149, 181819, 187110, 208495, 318682, 329967, 351352, 356643, 390313, 461539, 466830, 499500, 500500, 533170, 538461, 609687, 627615, 643357, 648648, 670033, 681318, 791505, 812890, 818181, 851851, 857143, 961038, 994708, 999999]);

// Somme de deux carrés : tout nombre premier de la forme 4k+3 doit apparaître un nombre pair de fois
function sommeDeuxCarres(n) {
    if (n < 1) return n === 0;
    while (n > 1) {
        const p = PPFP[n];
        let e = 0;
        while (n % p === 0) { n /= p; e++; }
        if (p % 4 === 3 && e % 2 === 1) return false;
    }
    return true;
}

function nonDecroissant(s) { for (let i = 1; i < s.length; i++) if (s[i] < s[i - 1]) return false; return true; }
function nonCroissant(s) { for (let i = 1; i < s.length; i++) if (s[i] > s[i - 1]) return false; return true; }

// Tous les chiffres identiques sauf un
function presqueIdentiques(s) {
    if (s.length < 4) return false;
    const freq = {};
    for (const c of s) freq[c] = (freq[c] || 0) + 1;
    return Math.max(...Object.values(freq)) === s.length - 1;
}

const JOURS_PAR_MOIS = [0, 31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function dateJJMMAA(s) {
    if (s.length !== 6) return false;
    const jj = +s.slice(0, 2), mm = +s.slice(2, 4);
    return mm >= 1 && mm <= 12 && jj >= 1 && jj <= JOURS_PAR_MOIS[mm];
}

function heureHHMM(s) {
    if (s.length !== 4) return false;
    return +s.slice(0, 2) <= 23 && +s.slice(2) <= 59;
}

// Somme des chiffres de la première moitié = somme de la seconde (le « ticket chanceux »)
function ticketChanceux(s) {
    if (s.length < 4 || s.length % 2 !== 0) return false;
    const h = s.length / 2;
    let a = 0, b = 0;
    for (let i = 0; i < h; i++) { a += +s[i]; b += +s[i + h]; }
    return a === b;
}

/* ---------- Outils pour la cinquième vague de badges ---------- */

const inverseNombre = (n) => +String(n).split("").reverse().join("");
const FERMAT = new Set([3, 5, 17, 257, 65537]);
const PELL = new Set();
{ let a = 1, b = 2; while (a <= MAX) { PELL.add(a); [a, b] = [b, 2 * b + a]; } }
const BELL = new Set([2, 5, 15, 52, 203, 877, 4140, 21147, 115975, 678570]);
const HEXSPEAK = new Set(["BEEF", "DEAD", "CAFE", "BABE", "FACE", "FEED", "FADE", "DEAF", "DEED", "ABBA", "ACED", "BADE", "ADDED"]
    .map((m) => parseInt(m, 16)).filter((v) => v <= MAX));

// Nombres amis : la somme des diviseurs propres de n est m, et celle de m est n (220 et 284)
function nombreAmi(n) {
    const m = SOMME_DIVISEURS[n];
    return m !== n && m >= 2 && m <= MAX && SOMME_DIVISEURS[m] === n;
}

// sens 1 : les chiffres montent puis redescendent ; sens -1 : ils descendent puis remontent
function montagne(s, sens) {
    if (s.length < 6) return false;
    let i = 0;
    while (i < s.length - 1 && (sens > 0 ? s[i + 1] > s[i] : s[i + 1] < s[i])) i++;
    if (i === 0 || i === s.length - 1) return false;
    while (i < s.length - 1 && (sens > 0 ? s[i + 1] < s[i] : s[i + 1] > s[i])) i++;
    return i === s.length - 1;
}

function chacunDeuxFois(s) {
    if (s.length < 4) return false;
    const freq = {};
    for (const c of s) freq[c] = (freq[c] || 0) + 1;
    return Object.values(freq).every((v) => v === 2);
}

/* ---------- Outils pour la sixième vague de badges (très rares) ---------- */

// Nombre de Carmichael : composé, sans facteur au carré, et p − 1 divise n − 1 pour chaque facteur premier p
function carmichael(n) {
    if (n < 561 || n % 2 === 0 || crible[n] === 1) return false;
    let m = n;
    while (m > 1) {
        const p = PPFP[m];
        m /= p;
        if (m % p === 0) return false;
        if ((n - 1) % (p - 1) !== 0) return false;
    }
    return true;
}

const LEYLAND = new Set();   // x^y + y^x avec x > y > 1
for (let x = 3; x <= 40; x++) for (let y = 2; y < x; y++) { const v = x ** y + y ** x; if (v <= MAX) LEYLAND.add(v); }
const CULLEN = new Set();    // k × 2^k + 1
const WOODALL = new Set();   // k × 2^k − 1
for (let k = 1; k * 2 ** k - 1 <= MAX; k++) { if (k * 2 ** k + 1 <= MAX) CULLEN.add(k * 2 ** k + 1); if (k >= 2) WOODALL.add(k * 2 ** k - 1); }
const JACOBSTHAL = new Set();   // 3, 5, 11, 21, 43…
for (let k = 3; (2 ** k) / 3 <= MAX; k++) { const v = (2 ** k - (k % 2 === 0 ? 1 : -1)) / 3; if (v <= MAX) JACOBSTHAL.add(v); }
const MOTZKIN = new Set([2, 4, 9, 21, 51, 127, 323, 835, 2188, 5798, 15511, 41835, 113634, 310572, 853467]);
const CONSTANTES = new Set([31415, 314159, 27182, 271828, 14142, 141421, 16180, 161803, 17320, 173205]);   // début de π, e, √2, φ, √3
const ELITE = new Set([1337, 31337]);

// Somme de deux cubes de (au moins) deux façons différentes, comme 1729 et 4104
const DOUBLE_CUBES = new Set();
{
    const nb = new Map();
    for (let b = 1; b <= 100; b++) for (let a = 1; a <= b; a++) { const v = a ** 3 + b ** 3; if (v <= MAX) nb.set(v, (nb.get(v) || 0) + 1); }
    for (const [v, c] of nb) if (c >= 2) DOUBLE_CUBES.add(v);
}

/* ---------- Outils de la vague 8 ---------- */

// Puissant : chaque facteur premier apparaît au moins deux fois
function estPuissant(n) {
    if (n < 4) return false;
    while (n > 1) {
        const p = PPFP[n];
        let e = 0;
        while (n % p === 0) { n /= p; e++; }
        if (e < 2) return false;
    }
    return true;
}
// Smith : composé dont la somme des chiffres égale celle des chiffres de ses facteurs premiers
function estSmith(n) {
    if (n < 4 || crible[n]) return false;
    const cible = sommeChiffres(n);
    let s = 0, m = n;
    while (m > 1) {
        const p = PPFP[m];
        const sp = p < 10 ? p : sommeChiffres(p);
        do { m /= p; s += sp; } while (m % p === 0);
        if (s > cible) return false;
    }
    return s === cible;
}

// Nombres hautement composés : plus de diviseurs que tous les nombres plus petits
const HAUTEMENT_COMPOSES = new Set();
{
    const nb = new Uint8Array(N);
    for (let d = 1; d <= MAX; d++) for (let m = d; m <= MAX; m += d) nb[m]++;
    let record = 0;
    for (let n = 1; n <= MAX; n++) if (nb[n] > record) { record = nb[n]; HAUTEMENT_COMPOSES.add(n); }
}

// Nombres de Hamming : 2^a × 3^b × 5^c
const HAMMING = new Set();
for (let a = 1; a <= MAX; a *= 2) for (let b = a; b <= MAX; b *= 3) for (let c = b; c <= MAX; c *= 5) HAMMING.add(c);

// Suites récurrentes : Padovan (P(n) = P(n-2) + P(n-3)), Tribonacci
const PADOVAN = new Set();
{ let [a, b, c] = [1, 1, 1]; while (a <= MAX) { PADOVAN.add(a); [a, b, c] = [b, c, a + b]; } }
const TRIBONACCI = new Set();
{ let [a, b, c] = [1, 1, 2]; while (a <= MAX) { TRIBONACCI.add(a); [a, b, c] = [b, c, a + b + c]; } }

// Nombres figurés
const figure = (f) => { const s = new Set(); for (let k = 1; f(k) <= MAX; k++) s.add(f(k)); return s; };
const HEPTAGONAUX = figure((k) => k * (5 * k - 3) / 2);
const OCTOGONAUX = figure((k) => k * (3 * k - 2));
const ETOILES = figure((k) => 6 * k * (k - 1) + 1);
const PYRAMIDAUX = figure((k) => k * (k + 1) * (2 * k + 1) / 6);
const CARRES_TRIANGULAIRES = new Set([0, 1, 36, 1225, 41616]);   // à la fois carrés et triangulaires

// Pseudo-premiers de Fermat (base 2) : composés qui se font passer pour des premiers
function puissMod(a, e, m) { let r = 1; a %= m; while (e > 0) { if (e & 1) r = (r * a) % m; a = (a * a) % m; e = Math.floor(e / 2); } return r; }
const PSEUDOPREMIERS = new Set();
for (let n = 341; n <= MAX; n += 2) if (!crible[n] && puissMod(2, n - 1, n) === 1) PSEUDOPREMIERS.add(n);

// Nombres vampires : produit de deux « crocs » qui utilisent exactement ses chiffres
const VAMPIRES = new Set();
{
    const tri = (x) => String(x).split("").sort().join("");
    for (let a = 10; a <= 99; a++) for (let b = a; b <= 99; b++) {
        const p = a * b;
        if (p >= 1000 && p < 10000 && !(a % 10 === 0 && b % 10 === 0) && tri("" + a + b) === tri(p)) VAMPIRES.add(p);
    }
    for (let a = 100; a <= 999; a++) for (let b = a; b <= 999; b++) {
        const p = a * b;
        if (p < 100000 || p >= 1000000 || (a + b - p) % 9 !== 0) continue;
        if (!(a % 10 === 0 && b % 10 === 0) && tri("" + a + b) === tri(p)) VAMPIRES.add(p);
    }
}

// Premiers dont tous les chiffres sont premiers (2, 3, 5, 7)
const chiffresTousPremiers = (s) => /^[2357]+$/.test(s);
// Chiffres en progression arithmétique de raison 2 ou plus (2468, 13579, 9630…)
function progression(s) {
    if (s.length < 4) return false;
    const d = s.charCodeAt(1) - s.charCodeAt(0);
    if (Math.abs(d) < 2) return false;
    for (let i = 2; i < s.length; i++) if (s.charCodeAt(i) - s.charCodeAt(i - 1) !== d) return false;
    return true;
}
function palindromeBase3(n) {
    if (n < 3) return false;
    let r = 0, x = n;
    while (x > 0) { r = r * 3 + (x % 3); x = (x - (x % 3)) / 3; }
    return r === n;
}
const BINAIRE_ALTERNE = /^(10)+1?$/;

/* ---------- Outils de la vague 9 ---------- */

const listeSet = (...v) => new Set(v);
const SYLVESTER = listeSet(2, 3, 7, 43, 1807);
const EUCLIDE = listeSet(3, 7, 31, 211, 2311, 30031, 510511);
const FACTORIONS = listeSet(1, 2, 145, 40585);
const DUDENEY = listeSet(1, 512, 4913, 5832, 17576, 19683);
const SOCIABLES = listeSet(12496, 14288, 15472, 14536, 14264);
const DELANNOY = listeSet(1, 3, 13, 63, 321, 1683, 8989, 48639, 265729);
const FUBINI = listeSet(1, 3, 13, 75, 541, 4683, 47293, 545835);
const EULER_ZIGZAG = listeSet(1, 2, 5, 16, 61, 272, 1385, 7936, 50521, 353792);
const KYNEA = new Set(); for (let k = 1; (2 ** k + 1) ** 2 - 2 <= MAX; k++) KYNEA.add((2 ** k + 1) ** 2 - 2);
const THABIT = new Set(); for (let k = 0; 3 * 2 ** k - 1 <= MAX; k++) THABIT.add(3 * 2 ** k - 1);
const PERRIN = new Set();
{ let [a, b, c] = [3, 0, 2]; while (a <= MAX) { PERRIN.add(a); [a, b, c] = [b, c, a + b]; } PERRIN.delete(0); }
const DEUX_BITS = new Set(); for (let i = 0; i < 20; i++) for (let j = 0; j < i; j++) if ((1 << i) + (1 << j) <= MAX) DEUX_BITS.add((1 << i) + (1 << j));
const PRESQUE_MERSENNE = new Set(); for (let i = 2; i <= 20; i++) for (let j = 0; j < i - 1; j++) { const v = (1 << i) - 1 - (1 << j); if (v > 3 && v <= MAX) PRESQUE_MERSENNE.add(v); }
const CUBES_PREMIERS = new Set(); for (let p = 2; p ** 3 <= MAX; p++) if (crible[p]) for (let v = p ** 3; v <= MAX; v *= p) CUBES_PREMIERS.add(v);
const SOMMES_DEUX_CUBES = new Set(); for (let a = 1; a ** 3 <= MAX; a++) for (let b = a; a ** 3 + b ** 3 <= MAX; b++) SOMMES_DEUX_CUBES.add(a ** 3 + b ** 3);
const PROTH = new Set(); for (let e = 1; 2 ** e < MAX; e++) for (let k = 1; k < 2 ** e && k * 2 ** e + 1 <= MAX; k += 2) PROTH.add(k * 2 ** e + 1);
// Nombres trimorphes : le cube se termine par le nombre lui-même
const TRIMORPHES = new Set();
for (let n = 1; n <= MAX; n++) { const m = 10 ** String(n).length; if (((n * n) % m) * n % m === n % m) TRIMORPHES.add(n); }

// Premiers équilibrés : la moyenne de ses deux voisins premiers
const EQUILIBRES = new Set();
{
    const pr = []; for (let i = 2; i <= MAX; i++) if (crible[i]) pr.push(i);
    for (let i = 1; i < pr.length - 1; i++) if (pr[i - 1] + pr[i + 1] === 2 * pr[i]) EQUILIBRES.add(pr[i]);
}
// Premiers de Chen : p + 2 est premier ou semi-premier
const chen = (n) => crible[n] === 1 && n + 2 <= MAX && (crible[n + 2] === 1 || (n + 2 >= 4 && crible[(n + 2) / PPFP[n + 2]] === 1));

function palindromeHexa(n) {
    if (n < 16) return false;
    let r = 0, x = n;
    while (x > 0) { r = r * 16 + (x & 15); x >>= 4; }
    return r === n;
}
function nbChiffresDistincts(s) {
    let masque = 0;
    for (let i = 0; i < s.length; i++) masque |= 1 << (s.charCodeAt(i) - 48);
    masque = masque - ((masque >> 1) & 0x55555555);
    masque = (masque & 0x33333333) + ((masque >> 2) & 0x33333333);
    return (((masque + (masque >> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}
// Zuckerman : divisible par le produit de ses chiffres (sans zéro)
function zuckerman(n, s) {
    if (n < 10 || s.includes("0")) return false;
    let p = 1;
    for (let i = 0; i < s.length; i++) p *= s.charCodeAt(i) - 48;
    return n % p === 0;
}

/* ---------- Outils de la vague 10 ---------- */

// Nombres de Keith : apparaissent dans la suite dont chaque terme est la somme des k précédents (k = nombre de chiffres)
const KEITH = new Set();
for (let n = 10; n <= MAX; n++) {
    const arr = String(n).split("").map(Number), k = arr.length;
    let somme = 0, i = 0;
    for (const d of arr) somme += d;
    for (;;) {
        const suivant = somme;
        if (suivant === n) { KEITH.add(n); break; }
        if (suivant > n) break;
        somme += suivant - arr[i];
        arr[i] = suivant;
        i = (i + 1) % k;
    }
}

// Nombres auto (colombiens) : pas de la forme m + somme des chiffres de m
const NOMBRES_AUTO = new Uint8Array(N);
for (let m = 1; m <= MAX; m++) { const g = m + sommeChiffres(m); if (g <= MAX) NOMBRES_AUTO[g] = 1; }

const PIERPONT = new Set();
for (let a = 1; 2 ** a < MAX; a++) for (let b = 0; 2 ** a * 3 ** b < MAX; b++) { const v = 2 ** a * 3 ** b + 1; if (crible[v]) PIERPONT.add(v); }
const QUADRUPLETS = new Set();
for (let p = 5; p + 8 <= MAX; p += 6) if (crible[p] && crible[p + 2] && crible[p + 6] && crible[p + 8]) [p, p + 2, p + 6, p + 8].forEach((v) => QUADRUPLETS.add(v));
const CUBAINS = new Set(); for (let k = 1; 3 * k * (k + 1) + 1 <= MAX; k++) if (crible[3 * k * (k + 1) + 1]) CUBAINS.add(3 * k * (k + 1) + 1);
const PRIMORIELS_PREMIERS = new Set();
{ let p = 1; for (const q of [2, 3, 5, 7, 11, 13, 17]) { p *= q; for (const v of [p - 1, p + 1]) if (v <= MAX && crible[v]) PRIMORIELS_PREMIERS.add(v); } }
const PREMIERS_LUCAS = listeSet(2, 3, 7, 11, 29, 47, 199, 521, 2207, 3571, 9349);
const PREMIERS_PELL = listeSet(2, 5, 29, 5741);
const PREMIERS_FACTORIELS = listeSet(2, 3, 5, 7, 23, 719, 5039);
const PREMIERS_MILLS = listeSet(2, 11, 1361);
const PREMIERS_NSW = listeSet(7, 41, 239);
const URGENCES = listeSet(15, 17, 18, 112);
const MYTHES_US = listeSet(51, 54, 66);
const PIZZA = figure((k) => k * (k + 1) / 2 + 1);
const PENTATOPES = figure((k) => k * (k + 1) * (k + 2) * (k + 3) / 24);
const CUBES_CENTRES = figure((k) => k ** 3 + (k + 1) ** 3);
const CARRES_CENTRES = figure((k) => 2 * k * (k + 1) + 1);
const TRIANGLES_CENTRES = figure((k) => 3 * k * (k + 1) / 2 + 1);
const OCTAEDRIQUES = figure((k) => k * (2 * k * k + 1) / 3);
const DECAGONAUX = figure((k) => 4 * k * k - 3 * k);
const STELLAS = figure((k) => k * (2 * k * k - 1));

/* ---------- Badges ---------- */

const BADGES = [
    { id: "palindrome", nom: "Palindrome", desc: "Se lit pareil dans les deux sens", test: (n) => palindromeDecimal(n) },
    { id: "premier", nom: "Nombre premier", desc: "Divisible seulement par 1 et lui-même", test: (n) => crible[n] === 1 },
    { id: "carre", nom: "Carré parfait", desc: "Le carré d'un entier", test: (n) => n >= 2 && estCarre(n) },
    { id: "cube", nom: "Cube parfait", desc: "Le cube d'un entier", test: (n) => { const r = Math.round(Math.cbrt(n)); return n >= 2 && r * r * r === n; } },
    { id: "repdigit", nom: "Chiffre répété", desc: "Tous les chiffres sont identiques", test: (n, s) => s.length >= 2 && /^(\d)\1+$/.test(s) },
    { id: "rond", nom: "Nombre rond", desc: "Multiple de 1 000", test: (n) => n > 0 && n % 1000 === 0 },
    { id: "puissance2", nom: "Puissance de 2", desc: "2, 4, 8, 16, 32…", liste: PUISSANCES_2, test: (n) => PUISSANCES_2.has(n) },
    { id: "fibonacci", nom: "Fibonacci", desc: "Appartient à la suite de Fibonacci", liste: FIBO, test: (n) => FIBO.has(n) },
    { id: "triangulaire", nom: "Triangulaire", desc: "Somme 1 + 2 + 3 + … + k", test: (n) => n >= 3 && estCarre(8 * n + 1) },
    { id: "montant", nom: "Escalier montant", desc: "Chiffres strictement croissants", test: (n, s) => chiffresStrictement(s, 1) },
    { id: "descendant", nom: "Escalier descendant", desc: "Chiffres strictement décroissants", test: (n, s) => chiffresStrictement(s, -1) },
    { id: "nice", nom: "Nice", desc: "Contient 69", test: (n, s) => s.includes("69") },
    { id: "blaze", nom: "Blaze it", desc: "Contient 420", test: (n, s) => s.includes("420") },
    { id: "diable", nom: "Diabolique", desc: "Contient 666", test: (n, s) => s.includes("666") },
    { id: "chance", nom: "Jackpot", desc: "Contient 777", test: (n, s) => s.includes("777") },
    { id: "leet", nom: "Leet", desc: "Contient 1337", test: (n, s) => s.includes("1337") },
    { id: "triple", nom: "Triplé", desc: "Trois chiffres identiques de suite", test: (n, s) => /(\d)\1\1/.test(s) },
    { id: "quadruple", nom: "Quadruplé", desc: "Quatre chiffres identiques de suite", test: (n, s) => /(\d)\1{3}/.test(s) },
    { id: "deuxpaires", nom: "Deux paires", desc: "Du type 1122 ou 7733", test: (n, s) => /(\d)\1(?!\1)(\d)\2/.test(s) },
    { id: "pairs", nom: "Tout pair", desc: "Que des chiffres pairs", test: (n, s) => s.length >= 2 && /^[02468]+$/.test(s) },
    { id: "impairs", nom: "Tout impair", desc: "Que des chiffres impairs", test: (n, s) => s.length >= 2 && /^[13579]+$/.test(s) },
    { id: "uniques", nom: "Tous différents", desc: "5 chiffres ou plus, aucun en double", test: (n, s) => s.length >= 5 && new Set(s).size === s.length },
    { id: "parfait", nom: "Nombre parfait", desc: "Égal à la somme de ses diviseurs", liste: PARFAITS, test: (n) => PARFAITS.has(n) },
    { id: "factorielle", nom: "Factorielle", desc: "3!, 4!, 5!, 6!…", liste: FACTORIELLES, test: (n) => FACTORIELLES.has(n) },
    { id: "binaire", nom: "Miroir binaire", desc: "Palindrome en écriture binaire", test: (n) => palindromeBinaire(n) },
    { id: "solo", nom: "Solo", desc: "Un seul chiffre", test: (n) => n < 10 },
    { id: "neant", nom: "Le Néant", desc: "Exactement 0", liste: [0], test: (n) => n === 0 },
    { id: "million", nom: "Le Million", desc: "Exactement 1 000 000", test: (n) => n === MAX },
    { id: "trichance", nom: "Triple chance", desc: "Multiple de 1 001 (7 × 11 × 13)", test: (n) => n > 0 && n % 1001 === 0 },
    { id: "reponse", nom: "La Réponse", desc: "Exactement 42", liste: [42], test: (n) => n === 42 },

    // --- Nouveaux badges ---
    { id: "pi", nom: "Pi", desc: "Contient 314", test: (n, s) => s.includes("314") },
    { id: "euler", nom: "Euler", desc: "Contient 2718 (le début de e)", test: (n, s) => s.includes("2718") },
    { id: "or", nom: "Nombre d'or", desc: "Contient 1618", test: (n, s) => s.includes("1618") },
    { id: "troisun", nom: "Un, deux, trois", desc: "Contient 123", test: (n, s) => s.includes("123") },
    { id: "rebours", nom: "Compte à rebours", desc: "Contient 321", test: (n, s) => s.includes("321") },
    { id: "vendredi13", nom: "Vendredi 13", desc: "Contient 13", test: (n, s) => s.includes("13") },
    { id: "neufs", nom: "Neuf neuf neuf", desc: "Contient 999", test: (n, s) => s.includes("999") },
    { id: "sept", nom: "Somme chanceuse", desc: "La somme des chiffres vaut 7", test: (n) => sommeChiffres(n) === 7 },
    { id: "septbouts", nom: "Sept aux deux bouts", desc: "Commence et finit par 7", test: (n, s) => s.length >= 2 && s[0] === "7" && s[s.length - 1] === "7" },
    { id: "mersenne", nom: "Mersenne", desc: "De la forme 2^k − 1", liste: MERSENNE, test: (n) => MERSENNE.has(n) },
    { id: "jumeaux", nom: "Premier jumeau", desc: "Premier, et n + 2 est premier aussi", test: (n) => crible[n] === 1 && crible[n + 2] === 1 },
    { id: "premierpal", nom: "Premier palindrome", desc: "Premier ET palindrome", test: (n) => crible[n] === 1 && palindromeDecimal(n) },
    { id: "carrepremier", nom: "Carré d'un premier", desc: "Le carré d'un nombre premier", test: (n) => n >= 4 && estCarre(n) && crible[Math.round(Math.sqrt(n))] === 1 },
    { id: "heureux", nom: "Nombre heureux", desc: "Finit par tomber sur 1 (carrés des chiffres)", test: (n) => n > 0 && HEUREUX[sommeCarres(n)] === 1 },
    { id: "armstrong", nom: "Armstrong", desc: "Égal à la somme de ses chiffres élevés à la puissance du nombre de chiffres", liste: ARMSTRONG, test: (n) => ARMSTRONG.has(n) },
    { id: "kaprekar", nom: "Constante de Kaprekar", desc: "Exactement 6174", liste: [6174], test: (n) => n === 6174 },
    { id: "catalan", nom: "Catalan", desc: "Nombre de Catalan (5, 14, 42, 132…)", liste: CATALAN, test: (n) => CATALAN.has(n) },
    { id: "hexagonal", nom: "Hexagonal", desc: "Nombre hexagonal (6, 15, 28, 45…)", test: (n) => { if (n < 6) return false; const r = Math.round(Math.sqrt(8 * n + 1)); return r * r === 8 * n + 1 && (r + 1) % 4 === 0; } },
    { id: "millesime", nom: "Millésime", desc: "Une année entre 1900 et 2026", test: (n) => n >= 1900 && n <= 2026 },
    { id: "alternance", nom: "Alternance", desc: "Deux chiffres qui alternent (ex. 5252)", test: (n, s) => /^(\d)(?!\1)(\d)(?:\1\2)+\1?$/.test(s) },
    { id: "parimpair", nom: "Pair-impair", desc: "Pair et impair en alternance (4 chiffres ou plus)", test: (n, s) => s.length >= 4 && /^(?:[02468][13579])+[02468]?$|^(?:[13579][02468])+[13579]?$/.test(s) },
    { id: "sandwich", nom: "Sandwich", desc: "Même chiffre au début et à la fin", test: (n, s) => s.length >= 3 && s[0] === s[s.length - 1] },
    { id: "echo", nom: "Écho", desc: "Deux moitiés identiques (ex. 123123)", test: (n, s) => s.length >= 4 && s.length % 2 === 0 && s.slice(0, s.length / 2) === s.slice(s.length / 2) },
    { id: "cathedrale", nom: "Cathédrale", desc: "Un chiffre suivi uniquement de zéros", test: (n, s) => /^[1-9]0{2,}$/.test(s) },
    { id: "codebinaire", nom: "Code binaire", desc: "Uniquement des 0 et des 1", test: (n, s) => s.length >= 3 && /^[01]+$/.test(s) },
    { id: "quintuple", nom: "Quintuplé", desc: "Cinq chiffres identiques de suite", test: (n, s) => /(\d)\1{4}/.test(s) },
    { id: "trounoir", nom: "Trou noir", desc: "Au moins trois zéros", test: (n, s) => (s.match(/0/g) || []).length >= 3 },

    // --- Troisième vague ---
    { id: "sommepremiere", nom: "Somme première", desc: "La somme des chiffres est un nombre premier", test: (n) => crible[sommeChiffres(n)] === 1 },
    { id: "puissance10", nom: "Puissance de 10", desc: "10, 100, 1 000…", liste: PUISSANCES_10, test: (n) => PUISSANCES_10.has(n) },
    { id: "semipremier", nom: "Semi-premier", desc: "Produit de deux nombres premiers", test: (n) => n >= 4 && crible[n / PPFP[n]] === 1 },
    { id: "germain", nom: "Sophie Germain", desc: "Premier p tel que 2p + 1 est aussi premier", test: (n) => crible[n] === 1 && crible[2 * n + 1] === 1 },
    { id: "cousin", nom: "Premier cousin", desc: "Premier, et n + 4 est premier aussi", test: (n) => crible[n] === 1 && crible[n + 4] === 1 },
    { id: "sexy", nom: "Premier sexy", desc: "Premier, et n + 6 est premier aussi", test: (n) => crible[n] === 1 && crible[n + 6] === 1 },
    { id: "harshad", nom: "Harshad", desc: "Divisible par la somme de ses chiffres", test: (n) => n >= 10 && n % sommeChiffres(n) === 0 },
    { id: "abondant", nom: "Nombre abondant", desc: "Ses diviseurs propres font plus que lui", test: (n) => n >= 12 && SOMME_DIVISEURS[n] > n },
    { id: "pentagonal", nom: "Pentagonal", desc: "Nombre pentagonal (5, 12, 22, 35…)", test: (n) => { if (n < 5) return false; const r = Math.round(Math.sqrt(24 * n + 1)); return r * r === 24 * n + 1 && (r + 1) % 6 === 0; } },
    { id: "tetraedrique", nom: "Tétraédrique", desc: "Nombre tétraédrique (4, 10, 20, 35…)", liste: TETRAEDRIQUES, test: (n) => TETRAEDRIQUES.has(n) },
    { id: "sixieme", nom: "Sixième puissance", desc: "À la fois un carré et un cube (64, 729…)", liste: SIXIEMES, test: (n) => SIXIEMES.has(n) },
    { id: "lucas", nom: "Nombre de Lucas", desc: "3, 4, 7, 11, 18, 29…", liste: LUCAS, test: (n) => LUCAS.has(n) },
    { id: "carrepal", nom: "Carré palindrome", desc: "Un carré parfait qui est aussi un palindrome", test: (n) => n >= 10 && palindromeDecimal(n) && estCarre(n) },
    { id: "miniescalier", nom: "Mini-escalier", desc: "Contient 4 chiffres qui montent (1234, 5678…)", test: (n, s) => /0123|1234|2345|3456|4567|5678|6789/.test(s) },
    { id: "minidescente", nom: "Mini-descente", desc: "Contient 4 chiffres qui descendent (4321, 9876…)", test: (n, s) => /9876|8765|7654|6543|5432|4321|3210/.test(s) },
    { id: "agent", nom: "Agent secret", desc: "Contient 007", test: (n, s) => s.includes("007") },
    { id: "annee", nom: "Année en cours", desc: "Contient 2026", test: (n, s) => s.includes("2026") },
    { id: "nuits", nom: "Mille et une nuits", desc: "Contient 1001", test: (n, s) => s.includes("1001") },
    { id: "altitude", nom: "Haute altitude", desc: "Uniquement des 7, 8 et 9 (3 chiffres ou plus)", test: (n, s) => s.length >= 3 && /^[789]+$/.test(s) },
    { id: "chiffrespremiers", nom: "Chiffres premiers", desc: "Uniquement des 2, 3, 5 et 7 (3 chiffres ou plus)", test: (n, s) => s.length >= 3 && /^[2357]+$/.test(s) },
    { id: "equilibre", nom: "Équilibre", desc: "Somme des chiffres = produit des chiffres", test: (n, s) => sommeEgaleProduit(s) },
    { id: "divchiffres", nom: "Divisible par tout", desc: "Divisible par chacun de ses chiffres", test: (n, s) => divisibleParSesChiffres(n, s) },
    { id: "presquemillion", nom: "Presque Million", desc: "Exactement 999 999", liste: [999999], test: (n) => n === 999999 },
    { id: "centmille", nom: "Cent mille", desc: "Exactement 100 000", liste: [100000], test: (n) => n === 100000 },
    { id: "motdepasse", nom: "Mot de passe", desc: "1234, 12345, 123456 ou 654321", liste: MOTS_DE_PASSE, test: (n) => MOTS_DE_PASSE.has(n) },
    { id: "introuvable", nom: "Introuvable", desc: "Exactement 404", liste: [404], test: (n) => n === 404 },
    { id: "troispaires", nom: "Trois paires", desc: "Du type 112233", test: (n, s) => /(\d)\1(?!\1)(\d)\2(?!\2)(\d)\3/.test(s) },
    { id: "pyramide", nom: "Pyramide", desc: "Palindrome qui monte puis redescend (12321…)", test: (n, s) => pyramide(n, s) },

    // --- Quatrième vague : 100 badges ---
    { id: "puissance3", nom: "Puissance de 3", desc: "3, 9, 27, 81, 243…", liste: PUISSANCES_3, test: (n) => PUISSANCES_3.has(n) },
    { id: "primorielle", nom: "Primorielle", desc: "Produit des premiers nombres premiers (6, 30, 210, 2 310…)", liste: PRIMORIELLES, test: (n) => PRIMORIELLES.has(n) },
    { id: "automorphe", nom: "Automorphe", desc: "Son carré se termine par lui-même (25 → 625, 76 → 5 776)", liste: AUTOMORPHES, test: (n) => AUTOMORPHES.has(n) },
    { id: "kaprekarcoupe", nom: "Carré coupé", desc: "Son carré, coupé en deux, se rajoute à lui (45 → 2025 → 20 + 25)", liste: KAPREKAR_COUPE, test: (n) => KAPREKAR_COUPE.has(n) },
    { id: "somme2carres", nom: "Somme de deux carrés", desc: "Égal à a² + b² (5 = 1 + 4, 13 = 4 + 9…)", test: (n) => n >= 2 && sommeDeuxCarres(n) },
    { id: "taxi", nom: "Taxi de Ramanujan", desc: "Exactement 1 729, somme de deux cubes de deux façons", liste: [1729], test: (n) => n === 1729 },
    { id: "jamaisbaisse", nom: "Jamais en baisse", desc: "Les chiffres ne descendent jamais (112358, 4 chiffres ou plus)", test: (n, s) => s.length >= 4 && s[0] !== s[s.length - 1] && nonDecroissant(s) },
    { id: "jamaishausse", nom: "Jamais en hausse", desc: "Les chiffres ne montent jamais (887420, 4 chiffres ou plus)", test: (n, s) => s.length >= 4 && s[0] !== s[s.length - 1] && nonCroissant(s) },
    { id: "presqueidentiques", nom: "Presque identiques", desc: "Tous les chiffres sont les mêmes sauf un (777577)", test: (n, s) => presqueIdentiques(s) },
    { id: "naissance", nom: "Date de naissance", desc: "Se lit comme une date JJMMAA valide (6 chiffres)", test: (n, s) => dateJJMMAA(s) },
    { id: "heure", nom: "Il est l'heure", desc: "Se lit comme une heure HHMM valide (4 chiffres, ex. 2359)", test: (n, s) => heureHHMM(s) },
    { id: "des", nom: "Lancer de dés", desc: "Uniquement des chiffres de 1 à 6 (4 chiffres ou plus)", test: (n, s) => s.length >= 4 && /^[1-6]+$/.test(s) },
    { id: "ticket", nom: "Ticket chanceux", desc: "Les deux moitiés ont la même somme de chiffres (123 321)", test: (n, s) => ticketChanceux(s) },
    { id: "compteur", nom: "Compteur", desc: "Finit par le nombre de chiffres du nombre (123456 finit par 6)", test: (n, s) => s.length >= 2 && +s[s.length - 1] === s.length },
    { id: "centaine", nom: "Centaine ronde", desc: "Multiple de 100 mais pas de 1 000", test: (n) => n > 0 && n % 100 === 0 && n % 1000 !== 0 },

    // --- Cinquième vague ---
    { id: "emirp", nom: "Premier miroir", desc: "Premier, et son écriture à l'envers est un autre premier (13 et 31)", test: (n) => crible[n] === 1 && inverseNombre(n) !== n && crible[inverseNombre(n)] === 1 },
    { id: "amis", nom: "Nombres amis", desc: "L'un des deux nombres d'une paire amicale (220 et 284)", test: (n) => nombreAmi(n) },
    { id: "pell", nom: "Nombre de Pell", desc: "5, 12, 29, 70, 169…", test: (n) => n >= 5 && PELL.has(n) },
    { id: "bell", nom: "Nombre de Bell", desc: "2, 5, 15, 52, 203…", liste: BELL, test: (n) => BELL.has(n) },
    { id: "pronique", nom: "Nombre pronique", desc: "Produit de deux entiers qui se suivent (6, 12, 20, 30…)", test: (n) => n >= 6 && estCarre(4 * n + 1) },
    { id: "fermat", nom: "Premier de Fermat", desc: "3, 5, 17, 257 ou 65 537", liste: FERMAT, test: (n) => FERMAT.has(n) },
    { id: "hexspeak", nom: "Mot hexadécimal", desc: "S'écrit DEAD, BEEF, CAFE… en hexadécimal", liste: HEXSPEAK, test: (n) => HEXSPEAK.has(n) },
    { id: "hexlettres", nom: "Hexa lettres", desc: "Uniquement des lettres A à F en hexadécimal (3 caractères ou plus)", test: (n) => /^[a-f]{3,}$/.test(n.toString(16)) },
    { id: "huit", nom: "Chance chinoise", desc: "Contient 888", test: (n, s) => s.includes("888") },
    { id: "quatrezeros", nom: "Quatre zéros", desc: "Contient 0000", test: (n, s) => s.includes("0000") },
    { id: "montagne", nom: "Montagne", desc: "Les chiffres montent puis redescendent (6 chiffres, ex. 123421)", test: (n, s) => montagne(s, 1) },
    { id: "vallee", nom: "Vallée", desc: "Les chiffres descendent puis remontent (6 chiffres, ex. 532135)", test: (n, s) => montagne(s, -1) },
    { id: "chacundeux", nom: "Chacun deux fois", desc: "Chaque chiffre apparaît exactement deux fois (4 chiffres ou plus)", test: (n, s) => chacunDeuxFois(s) },
    { id: "dixmille", nom: "Dizaine de milliers", desc: "Multiple de 10 000 mais pas de 100 000", test: (n) => n > 0 && n % 10000 === 0 && n % 100000 !== 0 },
    { id: "voisincarre", nom: "Voisin d'un carré", desc: "Juste avant ou juste après un carré parfait (8, 10, 24, 26…)", test: (n) => n >= 2 && (estCarre(n - 1) || estCarre(n + 1)) },
    { id: "racines", nom: "Racines", desc: "Contient 1414, 1732 ou 2236 (début de √2, √3, √5)", test: (n, s) => /1414|1732|2236/.test(s) },
    { id: "fiboprem", nom: "Fibonacci premier", desc: "À la fois dans la suite de Fibonacci et premier (13, 89, 233…)", test: (n) => FIBO.has(n) && crible[n] === 1 },
    { id: "triangpal", nom: "Triangle miroir", desc: "Triangulaire ET palindrome (55, 66, 171, 595…)", test: (n) => n >= 10 && palindromeDecimal(n) && estCarre(8 * n + 1) },
    { id: "cubepal", nom: "Cube miroir", desc: "Un cube parfait qui est aussi un palindrome (343, 1 331…)", test: (n) => n >= 10 && palindromeDecimal(n) && Math.round(Math.cbrt(n)) ** 3 === n },

    // --- Sixième vague : badges très rares ---
    { id: "carmichael", nom: "Nombre de Carmichael", desc: "Un faux premier : 561, 1 105, 1 729…", test: (n) => carmichael(n) },
    { id: "mersenneprem", nom: "Premier de Mersenne", desc: "Premier de la forme 2^k − 1 (3, 7, 31, 127…)", test: (n) => MERSENNE.has(n) && crible[n] === 1 },
    { id: "leyland", nom: "Nombre de Leyland", desc: "De la forme x^y + y^x (17, 32, 54, 57…)", liste: LEYLAND, test: (n) => LEYLAND.has(n) },
    { id: "cullen", nom: "Nombre de Cullen", desc: "De la forme k × 2^k + 1 (3, 9, 25, 65…)", liste: CULLEN, test: (n) => CULLEN.has(n) },
    { id: "woodall", nom: "Nombre de Woodall", desc: "De la forme k × 2^k − 1 (7, 23, 63, 159…)", liste: WOODALL, test: (n) => WOODALL.has(n) },
    { id: "jacobsthal", nom: "Nombre de Jacobsthal", desc: "3, 5, 11, 21, 43, 85…", liste: JACOBSTHAL, test: (n) => JACOBSTHAL.has(n) },
    { id: "motzkin", nom: "Nombre de Motzkin", desc: "2, 4, 9, 21, 51, 127…", liste: MOTZKIN, test: (n) => MOTZKIN.has(n) },
    { id: "doublecubes", nom: "Double somme de cubes", desc: "Somme de deux cubes de deux façons (1 729, 4 104, 13 832…)", liste: DOUBLE_CUBES, test: (n) => DOUBLE_CUBES.has(n) },
    { id: "fibomiroir", nom: "Fibonacci miroir", desc: "Dans la suite de Fibonacci et palindrome (55…)", test: (n) => FIBO.has(n) && palindromeDecimal(n) },
    { id: "constantes", nom: "Constante parfaite", desc: "Les premiers chiffres de π, e, √2, √3 ou φ (31415, 271828…)", liste: CONSTANTES, test: (n) => CONSTANTES.has(n) },
    { id: "bete", nom: "Nombre de la Bête", desc: "Exactement 666", liste: [666], test: (n) => n === 666 },
    { id: "elite", nom: "Hacker élite", desc: "Exactement 1337 ou 31337", liste: ELITE, test: (n) => ELITE.has(n) },
    { id: "escalierpairs", nom: "Escalier pair", desc: "Contient 0246 ou 2468", test: (n, s) => /0246|2468/.test(s) },
    { id: "escalierimpairs", nom: "Escalier impair", desc: "Contient 1357 ou 3579", test: (n, s) => /1357|3579/.test(s) },

    // --- Septième vague : badges légendaires (un seul nombre, ou presque) ---
    { id: "cyclique", nom: "Nombre cyclique", desc: "Exactement 142 857 : ses multiples par 2 à 6 gardent les mêmes chiffres", liste: [142857], test: (n) => n === 142857 },
    { id: "magique1089", nom: "Tour de magie", desc: "Exactement 1 089, le nombre du célèbre tour de magie", liste: [1089], test: (n) => n === 1089 },
    { id: "kaprekar495", nom: "Kaprekar à trois chiffres", desc: "Exactement 495, la constante de Kaprekar des nombres à 3 chiffres", liste: [495], test: (n) => n === 495 },
    { id: "munchhausen", nom: "Nombre de Münchhausen", desc: "Exactement 3 435 (3³ + 4⁴ + 3³ + 5⁵)", liste: [3435], test: (n) => n === 3435 },
    { id: "ppcm", nom: "Multiple de tout", desc: "Exactement 2 520, divisible par tous les nombres de 1 à 10", liste: [2520], test: (n) => n === 2520 },
    { id: "lumiere", nom: "Vitesse de la lumière", desc: "Exactement 299 792 (en km/s)", liste: [299792], test: (n) => n === 299792 },
    { id: "octets", nom: "Octet plein", desc: "255 ou 65 535 : tous les bits à 1 sur 8 ou 16 bits", liste: [255, 65535], test: (n) => n === 255 || n === 65535 },
    // Héroïques : un seul nombre sur 1 000 001, le plus rare des badges
    { id: "unacinq", nom: "Un, deux, trois, quatre, cinq", desc: "Exactement 12 345", liste: [12345], test: (n) => n === 12345 },
    { id: "jackpot", nom: "Machine à sous", desc: "Exactement 777 777", liste: [777777], test: (n) => n === 777777 },
    { id: "escalier", nom: "Grand escalier", desc: "Exactement 123 456", liste: [123456], test: (n) => n === 123456 },
    { id: "piheroique", nom: "Décimales de π", desc: "Exactement 314 159 (3,14159…)", liste: [314159], test: (n) => n === 314159 },
    { id: "eulerheroique", nom: "Décimales d'e", desc: "Exactement 271 828 (2,71828…)", liste: [271828], test: (n) => n === 271828 },
    { id: "nombredor", nom: "Décimales de φ", desc: "Exactement 161 803 (1,61803…)", liste: [161803], test: (n) => n === 161803 },
    { id: "racine2", nom: "Racine de deux", desc: "Exactement 141 421 (1,41421…)", liste: [141421], test: (n) => n === 141421 },
    { id: "milieu", nom: "Pile au milieu", desc: "Exactement 500 000", liste: [500000], test: (n) => n === 500000 },
    { id: "decompte", nom: "Descente finale", desc: "Exactement 987 654", liste: [987654], test: (n) => n === 987654 },
    // Vague 8 : un peu de tout
    { id: "multiple7", nom: "Multiple de sept", desc: "Divisible par 7", test: (n) => n > 0 && n % 7 === 0 },
    { id: "multiple13", nom: "Treize, pas si malchanceux", desc: "Divisible par 13", test: (n) => n > 0 && n % 13 === 0 },
    { id: "smith", nom: "Nombre de Smith", desc: "Même somme de chiffres que ses facteurs premiers", test: (n) => estSmith(n) },
    { id: "puissant", nom: "Nombre puissant", desc: "Chaque facteur premier apparaît au moins deux fois", test: (n) => estPuissant(n) },
    { id: "premierpremiers", nom: "Premier aux chiffres premiers", desc: "Premier, écrit seulement avec 2, 3, 5 et 7", test: (n, s) => crible[n] === 1 && chiffresTousPremiers(s) },
    { id: "ternaire", nom: "Miroir ternaire", desc: "Palindrome en écriture base 3", test: (n) => palindromeBase3(n) },
    { id: "abondantimpair", nom: "Abondant impair", desc: "Impair, et plus petit que la somme de ses diviseurs", test: (n) => n % 2 === 1 && n > 1 && SOMME_DIVISEURS[n] > n },
    { id: "hamming", nom: "Nombre de Hamming", desc: "Seulement des facteurs 2, 3 et 5", liste: HAMMING, test: (n) => HAMMING.has(n) },
    { id: "heptagonal", nom: "Heptagonal", desc: "Nombre figuré à sept côtés", liste: HEPTAGONAUX, test: (n) => HEPTAGONAUX.has(n) },
    { id: "octogonal", nom: "Octogonal", desc: "Nombre figuré à huit côtés", liste: OCTOGONAUX, test: (n) => OCTOGONAUX.has(n) },
    { id: "etoile", nom: "Nombre étoilé", desc: "Nombre figuré en forme d'étoile à six branches", liste: ETOILES, test: (n) => ETOILES.has(n) },
    { id: "pyramidal", nom: "Pyramide de carrés", desc: "1² + 2² + … + k²", liste: PYRAMIDAUX, test: (n) => PYRAMIDAUX.has(n) },
    { id: "pseudopremier", nom: "Faux premier", desc: "Composé qui réussit le test de Fermat en base 2", liste: PSEUDOPREMIERS, test: (n) => PSEUDOPREMIERS.has(n) },
    { id: "vampire", nom: "Nombre vampire", desc: "Produit de deux « crocs » qui utilisent ses chiffres", liste: VAMPIRES, test: (n) => VAMPIRES.has(n) },
    { id: "hcn", nom: "Hautement composé", desc: "Plus de diviseurs que tout nombre plus petit", liste: HAUTEMENT_COMPOSES, test: (n) => HAUTEMENT_COMPOSES.has(n) },
    { id: "padovan", nom: "Nombre de Padovan", desc: "Suite de Padovan : 1, 1, 1, 2, 2, 3, 4, 5, 7, 9, 12…", liste: PADOVAN, test: (n) => PADOVAN.has(n) },
    { id: "tribonacci", nom: "Nombre de Tribonacci", desc: "Chaque terme est la somme des trois précédents", liste: TRIBONACCI, test: (n) => TRIBONACCI.has(n) },
    { id: "doublepal", nom: "Double miroir", desc: "Palindrome en décimal ET en binaire", test: (n) => n > 2 && palindromeDecimal(n) && palindromeBinaire(n) },
    { id: "zebre", nom: "Zèbre binaire", desc: "En binaire : 1010101… en alternance", test: (n) => { if (n < 2) return false; const x = n ^ (n >> 1); return (x & (x + 1)) === 0; } },
    { id: "progression", nom: "Progression arithmétique", desc: "Quatre chiffres ou plus qui avancent du même pas (2468, 97531…)", test: (n, s) => progression(s) },
    { id: "carretriangle", nom: "Carré triangulaire", desc: "À la fois un carré parfait et un nombre triangulaire", liste: CARRES_TRIANGULAIRES, test: (n) => CARRES_TRIANGULAIRES.has(n) && n > 1 },
    { id: "wilson", nom: "Premier de Wilson", desc: "5, 13 ou 563", liste: [5, 13, 563], test: (n) => n === 5 || n === 13 || n === 563 },
    { id: "wieferich", nom: "Premier de Wieferich", desc: "1 093 ou 3 511", liste: [1093, 3511], test: (n) => n === 1093 || n === 3511 },
    { id: "wolstenholme", nom: "Premier de Wolstenholme", desc: "Exactement 16 843", liste: [16843], test: (n) => n === 16843 },
    { id: "cercle", nom: "Tour complet", desc: "Exactement 360", liste: [360], test: (n) => n === 360 },
    { id: "uneheure", nom: "Une heure en secondes", desc: "Exactement 3 600", liste: [3600], test: (n) => n === 3600 },
    { id: "jour", nom: "Un jour en secondes", desc: "Exactement 86 400", liste: [86400], test: (n) => n === 86400 },
    { id: "iloveyou", nom: "Je t'aime", desc: "Exactement 143 (1 lettre, 4 lettres, 3 lettres)", liste: [143], test: (n) => n === 143 },
    { id: "revolution", nom: "Prise de la Bastille", desc: "Exactement 1 789", liste: [1789], test: (n) => n === 1789 },
    { id: "marignan", nom: "Marignan", desc: "Exactement 1 515", liste: [1515], test: (n) => n === 1515 },
    { id: "colomb", nom: "Découverte du Nouveau Monde", desc: "Exactement 1 492", liste: [1492], test: (n) => n === 1492 },
    { id: "planck", nom: "Constante de Planck", desc: "Exactement 662 607 (6,62607 × 10⁻³⁴)", liste: [662607], test: (n) => n === 662607 },
    { id: "avogadro", nom: "Nombre d'Avogadro", desc: "Exactement 602 214 (6,02214 × 10²³)", liste: [602214], test: (n) => n === 602214 },
    { id: "miroirparfait", nom: "Miroir parfait", desc: "Exactement 123 321", liste: [123321], test: (n) => n === 123321 },
    { id: "huitinfini", nom: "Huit à l'infini", desc: "Exactement 888 888", liste: [888888], test: (n) => n === 888888 },
    // Vague 9 : encore plus de tout
    { id: "blackjack", nom: "Blackjack", desc: "La somme des chiffres vaut exactement 21", test: (n) => sommeChiffres(n) === 21 },
    { id: "bicolore", nom: "Bicolore", desc: "Seulement deux chiffres différents (ex. 373 337)", test: (n, s) => n >= 10 && nbChiffresDistincts(s) === 2 },
    { id: "zuckerman", nom: "Nombre de Zuckerman", desc: "Divisible par le produit de ses chiffres", test: (n, s) => zuckerman(n, s) },
    { id: "troissept", nom: "Triple sept", desc: "Contient 777", test: (n, s) => s.includes("777") },
    { id: "quatrevingt", nom: "Quatre-vingt-quatre", desc: "Contient 1984", test: (n, s) => s.includes("1984") },
    { id: "odyssee", nom: "L'odyssée", desc: "Contient 2001", test: (n, s) => s.includes("2001") },
    { id: "urgence", nom: "Urgence", desc: "Contient 911", test: (n, s) => s.includes("911") },
    { id: "quatrevingtdix", nom: "Quatre-vingt-dix-neuf", desc: "Contient 1999", test: (n, s) => s.includes("1999") },
    { id: "chen", nom: "Premier de Chen", desc: "Premier p tel que p + 2 est premier ou semi-premier", test: (n) => chen(n) },
    { id: "hexapal", nom: "Miroir hexadécimal", desc: "Palindrome en écriture hexadécimale", test: (n) => palindromeHexa(n) },
    { id: "sommecubes", nom: "Somme de deux cubes", desc: "a³ + b³", liste: SOMMES_DEUX_CUBES, test: (n) => SOMMES_DEUX_CUBES.has(n) },
    { id: "equilibre2", nom: "Premier équilibré", desc: "Moyenne de ses deux voisins premiers", liste: EQUILIBRES, test: (n) => EQUILIBRES.has(n) },
    { id: "proth", nom: "Nombre de Proth", desc: "k × 2ⁿ + 1, avec k impair et k < 2ⁿ", liste: PROTH, test: (n) => PROTH.has(n) },
    { id: "deuxbits", nom: "Deux bits", desc: "Exactement deux 1 en écriture binaire", liste: DEUX_BITS, test: (n) => DEUX_BITS.has(n) },
    { id: "presquemersenne", nom: "Presque Mersenne", desc: "Que des 1 en binaire, sauf un seul 0", liste: PRESQUE_MERSENNE, test: (n) => PRESQUE_MERSENNE.has(n) },
    { id: "cubepremier", nom: "Puissance d'un premier", desc: "p³, p⁴… avec p premier", liste: CUBES_PREMIERS, test: (n) => CUBES_PREMIERS.has(n) },
    { id: "perrin", nom: "Nombre de Perrin", desc: "Suite de Perrin : 3, 0, 2, 3, 2, 5, 5, 7, 10…", liste: PERRIN, test: (n) => PERRIN.has(n) },
    { id: "thabit", nom: "Nombre de Thabit", desc: "3 × 2ⁿ − 1", liste: THABIT, test: (n) => THABIT.has(n) },
    { id: "trimorphe", nom: "Nombre trimorphe", desc: "Son cube se termine par lui-même", liste: TRIMORPHES, test: (n) => TRIMORPHES.has(n) },
    { id: "delannoy", nom: "Delannoy central", desc: "1, 3, 13, 63, 321, 1 683…", liste: DELANNOY, test: (n) => DELANNOY.has(n) },
    { id: "fubini", nom: "Nombre de Fubini", desc: "1, 3, 13, 75, 541, 4 683…", liste: FUBINI, test: (n) => FUBINI.has(n) },
    { id: "zigzag", nom: "Zigzag d'Euler", desc: "1, 2, 5, 16, 61, 272, 1 385…", liste: EULER_ZIGZAG, test: (n) => EULER_ZIGZAG.has(n) },
    { id: "euclide", nom: "Nombre d'Euclide", desc: "Primorielle + 1", liste: EUCLIDE, test: (n) => EUCLIDE.has(n) },
    { id: "kynea", nom: "Nombre de Kynea", desc: "(2ⁿ + 1)² − 2", liste: KYNEA, test: (n) => KYNEA.has(n) },
    { id: "sylvester", nom: "Suite de Sylvester", desc: "2, 3, 7, 43, 1 807", liste: SYLVESTER, test: (n) => SYLVESTER.has(n) },
    { id: "factorion", nom: "Factorion", desc: "Égal à la somme des factorielles de ses chiffres", liste: FACTORIONS, test: (n) => FACTORIONS.has(n) },
    { id: "dudeney", nom: "Nombre de Dudeney", desc: "Cube parfait dont la racine vaut la somme des chiffres", liste: DUDENEY, test: (n) => DUDENEY.has(n) },
    { id: "sociable", nom: "Nombres sociables", desc: "L'un des cinq nombres du cycle de 12 496", liste: SOCIABLES, test: (n) => SOCIABLES.has(n) },
    { id: "sonmur", nom: "Mur du son", desc: "Exactement 343 (m/s)", liste: [343], test: (n) => n === 343 },
    { id: "zeroabsolu", nom: "Zéro absolu", desc: "Exactement 273", liste: [273], test: (n) => n === 273 },
    { id: "marathon", nom: "Marathon", desc: "Exactement 42 195 (mètres)", liste: [42195], test: (n) => n === 42195 },
    { id: "lune", nom: "Distance Terre-Lune", desc: "Exactement 384 400 (km)", liste: [384400], test: (n) => n === 384400 },
    { id: "rayonterre", nom: "Rayon de la Terre", desc: "Exactement 6 371 (km)", liste: [6371], test: (n) => n === 6371 },
    { id: "coupe98", nom: "On a gagné !", desc: "Exactement 1 998", liste: [1998], test: (n) => n === 1998 },
    { id: "apollo", nom: "Un petit pas", desc: "Exactement 1 969", liste: [1969], test: (n) => n === 1969 },
    { id: "sacre", nom: "Sacre de Napoléon", desc: "Exactement 1 804", liste: [1804], test: (n) => n === 1804 },
    { id: "hastings", nom: "Bataille d'Hastings", desc: "Exactement 1 066", liste: [1066], test: (n) => n === 1066 },
    { id: "liberation", nom: "Libération", desc: "Exactement 1 944", liste: [1944], test: (n) => n === 1944 },
    { id: "reponsedouble", nom: "La Réponse au carré… presque", desc: "Exactement 424 242", liste: [424242], test: (n) => n === 424242 },
    { id: "decollage", nom: "Décollage", desc: "Exactement 654 321", liste: [654321], test: (n) => n === 654321 },
    { id: "sixun", nom: "Six un", desc: "Exactement 111 111", liste: [111111], test: (n) => n === 111111 },
    // Vague 10 : toujours plus
    { id: "auto", nom: "Nombre auto", desc: "Aucun nombre ne l'engendre en y ajoutant ses propres chiffres", test: (n) => NOMBRES_AUTO[n] === 0 && n > 0 },
    { id: "pythagoricien", nom: "Premier pythagoricien", desc: "Premier de la forme 4k + 1", test: (n) => crible[n] === 1 && n % 4 === 1 },
    { id: "sur", nom: "Premier sûr", desc: "Premier p tel que (p − 1) / 2 est aussi premier", test: (n) => n > 5 && crible[n] === 1 && crible[(n - 1) / 2] === 1 },
    { id: "pizza", nom: "Parts de pizza", desc: "Nombre maximal de parts avec k coups de couteau", liste: PIZZA, test: (n) => PIZZA.has(n) },
    { id: "cubain", nom: "Premier cubain", desc: "Premier de la forme 3k² + 3k + 1", liste: CUBAINS, test: (n) => CUBAINS.has(n) },
    { id: "carrecentre", nom: "Carré centré", desc: "Nombre figuré : 2k(k + 1) + 1", liste: CARRES_CENTRES, test: (n) => CARRES_CENTRES.has(n) },
    { id: "trianglecentre", nom: "Triangle centré", desc: "Nombre figuré : 3k(k + 1) / 2 + 1", liste: TRIANGLES_CENTRES, test: (n) => TRIANGLES_CENTRES.has(n) },
    { id: "octaedrique", nom: "Octaédrique", desc: "Nombre figuré en forme d'octaèdre", liste: OCTAEDRIQUES, test: (n) => OCTAEDRIQUES.has(n) },
    { id: "decagonal", nom: "Décagonal", desc: "Nombre figuré à dix côtés", liste: DECAGONAUX, test: (n) => DECAGONAUX.has(n) },
    { id: "keith", nom: "Nombre de Keith", desc: "Il apparaît dans la suite « somme de ses chiffres » à la Fibonacci", liste: KEITH, test: (n) => KEITH.has(n) },
    { id: "pierpont", nom: "Premier de Pierpont", desc: "Premier de la forme 2ᵃ × 3ᵇ + 1", liste: PIERPONT, test: (n) => PIERPONT.has(n) },
    { id: "quadruplet", nom: "Quadruplet premier", desc: "Fait partie de p, p+2, p+6, p+8 tous premiers", liste: QUADRUPLETS, test: (n) => QUADRUPLETS.has(n) },
    { id: "reveillon", nom: "Réveillon", desc: "Contient 3112", test: (n, s) => s.includes("3112") },
    { id: "noel", nom: "Joyeux Noël", desc: "Contient 1225", test: (n, s) => s.includes("1225") },
    { id: "cyber", nom: "Cyber 2077", desc: "Contient 2077", test: (n, s) => s.includes("2077") },
    { id: "cubecentre", nom: "Cube centré", desc: "k³ + (k + 1)³", liste: CUBES_CENTRES, test: (n) => CUBES_CENTRES.has(n) },
    { id: "pentatope", nom: "Pentatope", desc: "Nombre figuré à quatre dimensions", liste: PENTATOPES, test: (n) => PENTATOPES.has(n) },
    { id: "stella", nom: "Stella octangula", desc: "k(2k² − 1)", liste: STELLAS, test: (n) => STELLAS.has(n) },
    { id: "premierlucas", nom: "Premier de Lucas", desc: "Un nombre de Lucas qui est aussi premier", liste: PREMIERS_LUCAS, test: (n) => PREMIERS_LUCAS.has(n) },
    { id: "premierpell", nom: "Premier de Pell", desc: "Un nombre de Pell qui est aussi premier", liste: PREMIERS_PELL, test: (n) => PREMIERS_PELL.has(n) },
    { id: "premierfact", nom: "Premier factoriel", desc: "Premier de la forme n! ± 1", liste: PREMIERS_FACTORIELS, test: (n) => PREMIERS_FACTORIELS.has(n) },
    { id: "premierprimoriel", nom: "Premier primoriel", desc: "Premier de la forme p# ± 1", liste: PRIMORIELS_PREMIERS, test: (n) => PRIMORIELS_PREMIERS.has(n) && n > 7 },
    { id: "urgences", nom: "Numéros d'urgence", desc: "15, 17, 18 ou 112", liste: URGENCES, test: (n) => URGENCES.has(n) },
    { id: "mills", nom: "Premier de Mills", desc: "2, 11 ou 1 361", liste: PREMIERS_MILLS, test: (n) => PREMIERS_MILLS.has(n) },
    { id: "nsw", nom: "Premier de Newman-Shanks-Williams", desc: "7, 41 ou 239", liste: PREMIERS_NSW, test: (n) => PREMIERS_NSW.has(n) },
    { id: "mythesus", nom: "Mythes américains", desc: "Zone 51, Route 66 ou Studio 54", liste: MYTHES_US, test: (n) => MYTHES_US.has(n) },
    { id: "minitel", nom: "3615 MA VIE", desc: "Exactement 3 615", liste: [3615], test: (n) => n === 3615 },
    { id: "fahrenheit", nom: "Fahrenheit 451", desc: "Exactement 451", liste: [451], test: (n) => n === 451 },
    { id: "paris2024", nom: "Paris 2024", desc: "Exactement 2 024", liste: [2024], test: (n) => n === 2024 },
    { id: "kilo", nom: "Un kilo-octet", desc: "Exactement 1 024", liste: [1024], test: (n) => n === 1024 },
    { id: "everest", nom: "Toit du monde", desc: "Exactement 8 848 (mètres)", liste: [8848], test: (n) => n === 8848 },
    { id: "an2000", nom: "Bug de l'an 2000", desc: "Exactement 2 000", liste: [2000], test: (n) => n === 2000 },
    { id: "mile", nom: "Un mile", desc: "Exactement 1 609 (mètres)", liste: [1609], test: (n) => n === 1609 },
    { id: "fibochiffres", nom: "Fibonacci en chiffres", desc: "Exactement 112 358 (1, 1, 2, 3, 5, 8)", liste: [112358], test: (n) => n === 112358 },
    { id: "premiersdesc", nom: "Les premiers premiers", desc: "Exactement 235 711 (2, 3, 5, 7, 11)", liste: [235711], test: (n) => n === 235711 },
    { id: "doublements", nom: "Doublements", desc: "Exactement 124 816 (1, 2, 4, 8, 16)", liste: [124816], test: (n) => n === 124816 },
];

/* ---------- Raretés ---------- */

const RARETES = {
    trash: { cle: "r-trash", nom: "Trash" },
    commun: { cle: "r-commun", nom: "Common" },
    peucommun: { cle: "r-peucommun", nom: "Uncommon" },
    rare: { cle: "r-rare", nom: "Rare" },
    epique: { cle: "r-epique", nom: "Epic" },
    anomalie: { cle: "r-anomalie", nom: "Anomaly" },
    mythique: { cle: "r-mythique", nom: "Mythic" },
    legendaire: { cle: "r-legendaire", nom: "Legendary" },
    heroique: { cle: "r-heroique", nom: "Heroic" },
    ultime: { cle: "r-ultime", nom: "ULTIME" },
};

// Le Nombre Ultime : un tirage spécial (pas un vrai nombre) qui donne TOUS les badges d'un coup
const ULTIME = -1;
let EP_ULTIME = Infinity;   // total d'EP de tous les badges, calculé au chargement

// Rareté d'un badge selon la part des tirages qui l'obtiennent
function rareteBadge(p) {
    if (p > 0.10) return RARETES.commun;
    if (p > 0.01) return RARETES.peucommun;
    if (p > 0.001) return RARETES.rare;
    if (p > 0.0001) return RARETES.epique;
    if (p > 0.00001) return RARETES.anomalie;
    if (p > 0.000003) return RARETES.mythique;
    if (p > 0.0000006) return RARETES.legendaire;   // 0,0003 % à 0,00006 % : un ou deux nombres sur un million
    return RARETES.heroique;   // moins de 0,00006 % : un seul nombre, plus rare que tout
}

let masques = null;   // badges obtenus par chaque nombre (blocs de 30 bits)
let totauxEP = null;  // total d'EP de chaque nombre (rempli par calculerRaretes)

function aBadge(n, i) {
    return (masques[(i / 30) | 0][n] >> (i % 30)) & 1;
}

// Calcule, sur les 1 000 001 nombres possibles, la probabilité et la valeur de chaque badge
function calculerRaretes() {
    const nbBlocs = Math.ceil(BADGES.length / 30);
    masques = Array.from({ length: nbBlocs }, () => new Int32Array(N));
    const comptes = new Array(BADGES.length).fill(0);

    // Badges « à liste » (nombres exacts, ensembles) : on ne teste que les nombres concernés, c'est bien plus rapide
    const denses = [];
    BADGES.forEach((b, i) => {
        if (!b.liste) { denses.push(i); return; }
        for (const n of b.liste) {
            if (n >= 0 && n <= MAX && b.test(n, String(n))) { masques[(i / 30) | 0][n] |= (1 << (i % 30)); comptes[i]++; }
        }
    });
    for (let n = 0; n <= MAX; n++) {
        const s = String(n);
        for (let k = 0; k < denses.length; k++) {
            const i = denses[k];
            if (BADGES[i].test(n, s)) { masques[(i / 30) | 0][n] |= (1 << (i % 30)); comptes[i]++; }
        }
    }

    BADGES.forEach((b, i) => {
        b.pReel = comptes[i] / N;   // fréquence réelle, calculée sur les 1 000 001 nombres
        // pourcentage choisi dans pourcentages.js (null ou absent : on garde le % réel)
        const choisi = typeof POURCENTAGES !== "undefined" ? POURCENTAGES[b.id] : null;
        if (choisi !== null && choisi !== undefined && !(choisi > 0 && choisi <= 100)) {
            console.warn(`pourcentages.js : valeur invalide pour « ${b.id} » (${choisi}), % réel utilisé.`);
        }
        b.p = choisi > 0 && choisi <= 100 ? choisi / 100 : b.pReel;
        b.ep = Math.max(1, Math.round(Math.log2(1 / b.p) * 10));   // plus c'est rare, plus ça vaut
        b.rar = rareteBadge(b.p);
    });
    EP_ULTIME = BADGES.reduce((somme, b) => somme + b.ep, 0);

    // Total d'EP de chaque nombre, calculé une seule fois (on ne parcourt que les badges réellement gagnés)
    totauxEP = new Int32Array(N);
    for (let n = 0; n <= MAX; n++) {
        let t = 0;
        for (let b = 0; b < nbBlocs; b++) {
            let m = masques[b][n];
            while (m !== 0) {
                const bas = m & -m;                                  // plus petit bit allumé
                t += BADGES[b * 30 + (31 - Math.clz32(bas))].ep;
                m ^= bas;
            }
        }
        totauxEP[n] = t;
    }
}

function epDuNombre(n) {
    if (n === ULTIME) return EP_ULTIME;
    return totauxEP[n];
}

function badgesDuNombre(n) {
    if (n === ULTIME) return BADGES.slice();
    return BADGES.filter((b, i) => aBadge(n, i));
}

// Rang du nombre selon le total d'EP de ses badges — À MODIFIER ICI
// (0 EP = Trash. Common va de 1 à 149 EP, Uncommon de 150 à 299, Rare de 300 à 599, etc.)
const PALIERS_EP = [
    { min: 1500, rang: RARETES.heroique },
    { min: 1200, rang: RARETES.legendaire },
    { min: 1000, rang: RARETES.mythique },
    { min: 800, rang: RARETES.anomalie },
    { min: 600, rang: RARETES.epique },
    { min: 300, rang: RARETES.rare },
    { min: 150, rang: RARETES.peucommun },
    { min: 1, rang: RARETES.commun },
];

function rangDuNombre(ep) {
    if (ep >= EP_ULTIME) return RARETES.ultime;   // seul le Nombre Ultime atteint ce total
    for (const p of PALIERS_EP) if (ep >= p.min) return p.rang;
    return RARETES.trash;   // aucun badge
}

/* ---------- Tirage ---------- */

// Entier uniforme entre 0 et 1 000 000 (sans biais)
function tirerNombre() {
    const limite = 4294967296 - (4294967296 % N);
    const tampon = new Uint32Array(1);
    do { crypto.getRandomValues(tampon); } while (tampon[0] >= limite);
    return tampon[0] % N;
}

// Une chance sur 10^15 (soit 0,0000000000001 %) d'obtenir le Nombre Ultime, sans biais (64 bits)
const UN_SUR_BASE = 1000000000000000n;
function tirerTirage() {
    // Pour le tester : ouvrir la page avec « ?ultime » à la fin de l'adresse
    if (typeof location !== "undefined" && /[?&]ultime(=|&|$)/.test(location.search)) return ULTIME;
    // La compétence « Éclat d'infini » (competences.js) divise le dénominateur
    const facteur = typeof facteurUltime === "function" ? BigInt(Math.max(1, Math.round(facteurUltime()))) : 1n;
    const UN_SUR = UN_SUR_BASE / facteur;
    const limite = (1n << 64n) - ((1n << 64n) % UN_SUR);
    const tampon = new BigUint64Array(1);
    do { crypto.getRandomValues(tampon); } while (tampon[0] >= limite);
    if (tampon[0] % UN_SUR === 0n) return ULTIME;
    return tirerNombre();
}

/* ---------- Sauvegarde ---------- */

const CLE = "rngdle_etat_v1";
let etat = { historique: [], trouves: {}, libre: false, competences: {} };

function charger() {
    try {
        const brut = localStorage.getItem(CLE);
        if (brut) etat = Object.assign(etat, JSON.parse(brut));
    } catch (e) { /* stockage indisponible */ }
}
function sauver() {
    try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* ignoré */ }
}

function dateDuJour() {
    const d = new Date();
    const p = (x) => String(x).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function tirageDuJour() {
    const j = dateDuJour();
    for (let i = etat.historique.length - 1; i >= 0; i--) {
        if (etat.historique[i].date === j) return etat.historique[i];
    }
    return null;
}

const fmt = (n) => (n === ULTIME ? "∞" : n.toLocaleString("fr-FR"));