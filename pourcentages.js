/* ============================================================
   POURCENTAGES DES BADGES — à modifier librement

   Chaque valeur est un pourcentage de tirages (exemple : 5 veut dire 5 %,
   0.01 veut dire 0,01 %, soit 1 chance sur 10 000).

   Ce pourcentage décide de :
     - la rareté du badge   (Common, Uncommon, Rare, Epic, Anomaly, Mythic, Legendary, Heroic)
     - ses EP               (plus le % est petit, plus le badge rapporte)
     - le rang des nombres  (le rang dépend du total d'EP des badges ; les paliers sont dans script.js,
                             liste PALIERS_EP : Common 1-149, Uncommon 150-299, Rare 300-599,
                             Epic 600-799, Anomaly 800-999, Mythic 1000-1199, Legendary 1200-1499, Heroic 1500 et plus)

   Seuils de rareté d'un badge :
     plus de 10 %      Common
     1 à 10 %          Uncommon
     0,1 à 1 %         Rare
     0,01 à 0,1 %      Epic
     0,001 à 0,01 %    Anomaly
     0,0003 à 0,001 %  Mythic
     0,00006 à 0,0003 % Legendary  (un ou deux nombres sur un million)
     moins de 0,00006 % Heroic     (un seul nombre : le plus rare)

   Attention : ce % est celui AFFICHÉ. La vraie fréquence d'un badge dépend du
   nombre tiré (un palindrome reste un palindrome). La collection indique
   « réel » quand la valeur que tu as mise s'en écarte.

   Pour revenir à la valeur réelle d'un badge, mets null à la place du chiffre.
   Après toute modification, recharge la page.
   ============================================================ */

const POURCENTAGES = {
    palindrome: 0.199,          // Palindrome
    premier: 7.85,              // Nombre premier
    carre: 0.0999,              // Carré parfait
    cube: 0.0099,               // Cube parfait
    repdigit: 0.0045,           // Chiffre répété
    rond: 0.1,                  // Nombre rond
    puissance2: 0.0019,         // Puissance de 2
    fibonacci: 0.0029,          // Fibonacci
    triangulaire: 0.141,        // Triangulaire
    montant: 0.042,             // Escalier montant
    descendant: 0.0792,         // Escalier descendant
    nice: 4.94,                 // Nice
    blaze: 0.4,                 // Blaze it
    diable: 0.37,               // Diabolique
    chance: 0.37,               // Jackpot
    leet: 0.03,                 // Leet
    triple: 3.59,               // Triplé
    quadruple: 0.27,            // Quadruplé
    deuxpaires: 2.53,           // Deux paires
    pairs: 1.56,                // Tout pair
    impairs: 1.95,              // Tout impair
    uniques: 16.3,              // Tous différents
    parfait: 0.0004,            // Nombre parfait
    factorielle: 0.0007,        // Factorielle
    binaire: 0.2,               // Miroir binaire
    solo: 0.001,                // Solo
    neant: 0.0001,              // Le Néant
    million: 0.0001,            // Le Million
    trichance: 0.0999,          // Triple chance
    reponse: 0.0001,            // La Réponse
    pi: 0.4,                    // Pi
    euler: 0.03,                // Euler
    or: 0.03,                   // Nombre d'or
    troisun: 0.4,               // Un, deux, trois
    rebours: 0.4,               // Compte à rebours
    vendredi13: 4.94,           // Vendredi 13
    neufs: 0.37,                // Neuf neuf neuf
    sept: 0.0792,               // Somme chanceuse
    septbouts: 1.11,            // Sept aux deux bouts
    mersenne: 0.0018,           // Mersenne
    jumeaux: 0.817,             // Premier jumeau
    premierpal: 0.0109,         // Premier palindrome
    carrepremier: 0.0168,       // Carré d'un premier
    heureux: 14.3,              // Nombre heureux
    armstrong: 0.0011,          // Armstrong
    kaprekar: 0.0001,           // Constante de Kaprekar
    catalan: 0.0011,            // Catalan
    hexagonal: 0.0706,          // Hexagonal
    millesime: 0.0127,          // Millésime
    alternance: 0.0243,         // Alternance
    parimpair: 3.49,            // Pair-impair
    sandwich: 10,               // Sandwich
    echo: 0.099,                // Écho
    cathedrale: 0.0037,         // Cathédrale
    codebinaire: 0.0061,        // Code binaire
    quintuple: 0.0181,          // Quintuplé
    trounoir: 0.805,            // Trou noir
    sommepremiere: 24.9,        // Somme première
    puissance10: 0.0006,        // Puissance de 10
    semipremier: 21,            // Semi-premier
    germain: 0.432,             // Sophie Germain
    cousin: 0.814,              // Premier cousin
    sexy: 1.64,                 // Premier sexy
    harshad: 9.54,              // Harshad
    abondant: 24.8,             // Nombre abondant
    pentagonal: 0.0815,         // Pentagonal
    tetraedrique: 0.0179,       // Tétraédrique
    sixieme: 0.0008,            // Sixième puissance
    lucas: 0.0027,              // Nombre de Lucas
    carrepal: 0.0011,           // Carré palindrome
    miniescalier: 0.188,        // Mini-escalier
    minidescente: 0.198,        // Mini-descente
    agent: 0.289,               // Agent secret
    annee: 0.03,                // Année en cours
    nuits: 0.03,                // Mille et une nuits
    altitude: 0.108,            // Haute altitude
    chiffrespremiers: 0.544,    // Chiffres premiers
    equilibre: 0.0089,          // Équilibre
    divchiffres: 0.902,         // Divisible par tout
    presquemillion: 0.0001,     // Presque Million
    centmille: 0.0001,          // Cent mille
    motdepasse: 0.0004,         // Mot de passe
    introuvable: 0.0001,        // Introuvable
    troispaires: 0.0729,        // Trois paires
    pyramide: 0.024,            // Pyramide
    puissance3: 0.0012,         // Puissance de 3
    primorielle: 0.0007,        // Primorielle
    automorphe: 0.001,          // Automorphe
    kaprekarcoupe: 0.0053,      // Carré coupé
    somme2carres: 21.6,         // Somme de deux carrés
    taxi: 0.0001,               // Taxi de Ramanujan
    jamaisbaisse: 0.476,        // Jamais en baisse
    jamaishausse: 0.769,        // Jamais en hausse
    presqueidentiques: 0.122,   // Presque identiques
    naissance: 2.58,            // Date de naissance
    heure: 0.084,               // Il est l'heure
    des: 5.57,                  // Lancer de dés
    ticket: 5.1,                // Ticket chanceux
    compteur: 10,               // Compteur
    centaine: 0.9,              // Centaine ronde
    emirp: 1.1,               // Premier miroir
    amis: 0.008,              // Nombres amis
    pell: 0.0014,             // Nombre de Pell
    bell: 0.001,              // Nombre de Bell
    pronique: 0.1,            // Nombre pronique
    fermat: 0.0005,           // Premier de Fermat
    hexspeak: 0.0013,         // Mot hexadécimal
    hexlettres: 0.8,          // Hexa lettres
    huit: 0.37,               // Chance chinoise
    quatrezeros: 0.018,       // Quatre zéros
    montagne: 1.1,            // Montagne
    vallee: 1.6,              // Vallée
    chacundeux: 1.0,          // Chacun deux fois
    dixmille: 0.009,          // Dizaine de milliers
    voisincarre: 0.2,         // Voisin d'un carré
    racines: 0.09,            // Racines
    fiboprem: 0.0009,         // Fibonacci premier
    triangpal: 0.0012,        // Triangle miroir
    cubepal: 0.0002,          // Cube miroir
    carmichael: 0.0043,       // Nombre de Carmichael
    mersenneprem: 0.0007,     // Premier de Mersenne
    leyland: 0.0035,          // Nombre de Leyland
    cullen: 0.0015,           // Nombre de Cullen
    woodall: 0.0014,          // Nombre de Woodall
    jacobsthal: 0.0019,       // Nombre de Jacobsthal
    motzkin: 0.0015,          // Nombre de Motzkin
    doublecubes: 0.0043,      // Double somme de cubes
    fibomiroir: 0.0001,       // Fibonacci miroir
    constantes: 0.001,        // Constante parfaite
    bete: 0.0001,             // Nombre de la Bête
    elite: 0.0002,            // Hacker élite
    escalierpairs: 0.048,     // Escalier pair
    escalierimpairs: 0.058,   // Escalier impair
    cyclique: 0.0001,         // Nombre cyclique
    magique1089: 0.0001,      // Tour de magie
    kaprekar495: 0.0001,      // Kaprekar à trois chiffres
    munchhausen: 0.0001,      // Nombre de Münchhausen
    ppcm: 0.0001,             // Multiple de tout
    lumiere: 0.0001,          // Vitesse de la lumière
    octets: 0.0002,           // Octet plein
    unacinq: 0.00005,         // Un, deux, trois, quatre, cinq (héroïque)
    jackpot: 0.00005,         // Jackpot (héroïque)
    escalier: 0.00005,        // Escalier (héroïque)
    piheroique: 0.00005,      // Décimales de π (héroïque)
    eulerheroique: 0.00005,   // Nombre d'Euler (héroïque)
    nombredor: 0.00005,       // Nombre d'or (héroïque)
    racine2: 0.00005,         // Racine de deux (héroïque)
    milieu: 0.00005,          // Pile au milieu (héroïque)
    decompte: 0.00005,        // Compte à rebours (héroïque)
    avogadro: 0.00005,        // Nombre d'Avogadro (héroïque)
    miroirparfait: 0.00005,   // Miroir parfait (héroïque)
    huitinfini: 0.00005,      // Huit à l'infini (héroïque)
    reponsedouble: 0.00005,   // La Réponse au carré… presque (héroïque)
    decollage: 0.00005,       // Décollage (héroïque)
    sixun: 0.00005,           // Six un (héroïque)
    fibochiffres: 0.00005,    // Fibonacci en chiffres (héroïque)
    premiersdesc: 0.00005,    // Les premiers premiers (héroïque)
    doublements: 0.00005,     // Doublements (héroïque)
};