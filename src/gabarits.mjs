// Gabarits HTML du site. Les textes viennent de src/contenus.
const NB = '\u00a0';
const t = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;').replace(/'/g, '’')
  .replace(/ ([?:;!»%€])/g, NB + '$1').replace(/« /g, '«' + NB).replace(/(\d) (M€|M\$)/g, '$1' + NB + '$2');
const duo = ([a, b]) => `<span class="fin">${t(a)}</span> <span class="gras">${t(b)}</span>`;

export function gabarits(c, html) {
  const S = c.site;
  const v = encodeURIComponent(S.version);
  const ico = (n, k = 22) => {
    if (!c.icones[n]) throw new Error('Icône inconnue : ' + n);
    return `<svg viewBox="0 0 24 24" width="${k}" height="${k}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${c.icones[n]}"/></svg>`;
  };
  const fleche = '<span class="fleche" aria-hidden="true">→</span>';
  const img = (v, l, h) => `<img class="logo-${v}" src="images/logo-opvalue-${v}.webp" alt="" width="${l}" height="${h}">`;
  const logoClair = img('clair', 681, 180), logoSombre = img('sombre', 681, 180);
  const h2 = (d, id = '') => `<h2${id ? ` id="${id}"` : ''}>${duo(d)}</h2>`;
  const puces = (l) => `<ul class="puces">${l.map((x) => `<li>${t(x)}</li>`).join('')}</ul>`;

  // ---------- Menu ----------
  const mega = (m, i) => `
        <li class="entree">
          <button type="button" class="nav-lien" aria-expanded="false" aria-controls="mega-${i}">${t(m.nom)}<svg class="chevron" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
          <div class="mega" id="mega-${i}"><div class="mega-grille">
            <div class="phares">${m.phares.map((p) => `<a class="phare" href="${p.lien}"><span class="pastille">${ico(p.icone)}</span><span><strong>${t(p.titre)}</strong><span>${t(p.texte)}</span></span></a>`).join('')}</div>
            <div class="colonnes">${m.colonnes.map((k) => `<div><p class="mega-titre">${t(k.titre)}</p><ul>${k.liens.map(([n, l]) => `<li><a href="${l}">${t(n)}<span aria-hidden="true">›</span></a></li>`).join('')}</ul></div>`).join('')}</div>
            ${m.carte ? `<div class="mega-carte"><p class="mega-carte-titre">${duo(m.carte.titre)}</p><p>${t(m.carte.texte)}</p><a class="bouton" href="${m.carte.lien}">${t(m.carte.bouton)} ${fleche}</a></div>` : ''}
          </div></div>
        </li>`;
  const mobile = S.menu.map((m) => m.lien
    ? `<li><a class="mob-direct" href="${m.lien}">${t(m.nom)}</a></li>`
    : `<li><details name="mob"><summary>${t(m.nom)}</summary><ul>${[...m.phares.map((p) => [p.titre, p.lien]), ...m.colonnes.flatMap((k) => k.liens)].map(([n, l]) => `<li><a href="${l}">${t(n)}</a></li>`).join('')}</ul></details></li>`).join('');
  const entete = `
<a class="evitement" href="#contenu">Aller au contenu</a>
<header class="entete">
  <div class="entete-in">
    <a class="logo" href="./" aria-label="OPValue+, accueil">${logoClair}${logoSombre}</a>
    <nav class="nav" aria-label="Navigation principale"><ul>${S.menu.map((m, i) => m.lien ? `<li class="entree"><a class="nav-lien" href="${m.lien}">${t(m.nom)}</a></li>` : mega(m, i)).join('')}</ul></nav>
    <a class="bouton bouton-entete" href="contact.html">Prendre contact</a>
    <details class="mobile"><summary aria-label="Menu"><span></span><span></span><span></span></summary><nav aria-label="Navigation mobile"><ul>${mobile}<li><a class="bouton" href="contact.html">Prendre contact</a></li></ul></nav></details>
  </div>
</header>`;
  const pied = `
<footer class="pied"><div class="large">
  <div class="pied-haut"><a class="logo" href="./" aria-label="OPValue+, accueil">${logoSombre}</a>
  <nav aria-label="Pied de page"><ul>${[['Dirigeant', 'dirigeant.html'], ['Investisseur', 'investisseur.html'], ['Operating Partner', 'operating-partner.html'], ['Notre démarche', 'offre.html'], ["L'équipe", 'equipe.html'], ['Secteurs et expertises', 'secteurs.html'], ['Exemples de missions', 'references.html'], ['Questions fréquentes', 'questions-frequentes.html'], ['Contact', 'contact.html']].map(([n, l]) => `<li><a href="${l}">${t(n)}</a></li>`).join('')}</ul></nav></div>
  <p class="pied-bas"><span>© 2026 OPValue+</span><a href="mentions-legales.html">Mentions légales</a><a href="politique-confidentialite.html">Politique de confidentialité</a>${S.preprod ? `<span>Préproduction ${S.version} du ${S.date}</span>` : ''}</p>
</div></footer>`;

  // ---------- Page ----------
  const page = ({ fichier, titre, description, corps, classe = '', fil = null }) => {
    const adresse = S.url + (fichier === 'index.html' ? '' : fichier);
    const donnees = [{ '@context': 'https://schema.org', '@type': 'Organization', name: 'OPValue+', url: S.url, logo: S.url + 'images/apple-touch-icon.png', description: "Collectif d'anciens dirigeants, Operating Partners auprès des dirigeants et des investisseurs de PME et d'ETI.", areaServed: 'FR' }];
    if (fil) donnees.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Accueil', S.url], ...fil.map(([n, l]) => [n, S.url + l])].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
    return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t(titre)}</title>
<meta name="description" content="${t(description)}">
${S.preprod ? '<meta name="robots" content="noindex, nofollow">' : `<link rel="canonical" href="${adresse}">`}
<meta property="og:type" content="website"><meta property="og:locale" content="fr_FR"><meta property="og:site_name" content="OPValue+">
<meta property="og:title" content="${t(titre)}"><meta property="og:description" content="${t(description)}">
<meta property="og:url" content="${adresse}"><meta property="og:image" content="${S.url}images/og-image.jpg">
<link rel="icon" href="images/favicon.ico"><link rel="icon" type="image/png" sizes="32x32" href="images/favicon-32.png"><link rel="apple-touch-icon" href="images/apple-touch-icon.png">
<link rel="preload" href="polices/manrope.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/site.css?v=${v}">
<script>(function(d){d.classList.add('js');try{var r=sessionStorage.getItem('opv-rideau');if(r){sessionStorage.removeItem('opv-rideau');d.classList.add('arrivee','arrivee-'+(r==='inv'?'inv':'dg'))}}catch(e){}})(document.documentElement)</script>
<script src="js/site.js?v=${v}" defer></script>
<script type="application/ld+json">${JSON.stringify(donnees)}</script>
</head>
<body class="${classe}">
${entete}
<main id="contenu">
${corps}
</main>
${pied}
</body>
</html>
`;
  };
  const filAriane = (fil) => `<nav class="fil" aria-label="Fil d’Ariane"><ol><li><a href="./">Accueil</a></li>${fil.map(([n, l], i) => i === fil.length - 1 ? `<li aria-current="page">${t(n)}</li>` : `<li><a href="${l}">${t(n)}</a></li>`).join('')}</ol></nav>`;
  const tetePage = (fil, h1, intro) => `<section class="tete"><div class="large">${filAriane(fil)}<h1>${duo(h1)}</h1>${intro ? `<p class="chapo">${t(intro)}</p>` : ''}</div></section>`;

  // ---------- Blocs ----------
  const roue = (liste, titre, base) => {
    const pas = 360 / liste.length;
    const pt = (deg, r) => { const a = deg * Math.PI / 180; return (50 + r * Math.sin(a)).toFixed(2) + ' ' + (50 - r * Math.cos(a)).toFixed(2); };
    return `<section class="bloc gris" id="situations"><div class="large">
  ${h2(titre)}
  <div class="roue-grille" data-roue>
    <div class="roue" aria-hidden="true">
      <img src="images/rose-des-vents.webp" alt="" width="860" height="860" loading="lazy">
      <svg class="anneau" viewBox="0 0 100 100"><circle cx="50" cy="50" r="33"/>${liste.map((s, i) => `<path d="M ${pt(i * pas - pas / 2 + 3, 46)} A 46 46 0 0 1 ${pt(i * pas + pas / 2 - 3, 46)}"/>`).join('')}</svg>
      <div class="aiguille"><span></span></div>
      <div class="moyeu"><p><span class="fin" data-a>${t(liste[0].nom)}</span><br><span class="gras" data-b>${t(liste[0].suite)}</span></p></div>
      ${liste.map((s) => `<a class="roue-ico" href="#${s.id}" tabindex="-1">${ico(s.icone, 26)}</a>`).join('')}
    </div>
    <div class="roue-textes">
      <div class="onglets" role="group" aria-label="Les ${liste.length} situations">${liste.map((s) => `<a class="onglet" href="#${s.id}">${ico(s.icone, 20)}<span>${t(s.nom)}</span></a>`).join('')}</div>
      <div class="panneaux">${liste.map((s) => `
        <article class="panneau" id="${s.id}" data-a="${t(s.nom)}" data-b="${t(s.suite)}">
          <h3>${duo([s.nom, s.suite])}</h3>
          ${puces(s.points)}
          <p class="actions">${s.page ? `<a class="bouton sombre" href="${s.page}">Voir cette situation ${fleche}</a>` : base ? `<a class="bouton sombre" href="${base}#${s.id}">Voir cette situation ${fleche}</a>` : ''}<a class="lien" href="contact.html">En parler avec un associé ${fleche}</a></p>
        </article>`).join('')}
      </div>
    </div>
  </div>
</div></section>`;
  };

  const voie = (liste, tension) => `<ol class="voie${tension ? ' tension' : ''}" style="--n:${liste.length}">${liste.map((e, i) => `<li style="--i:${i}"><a class="etape${e.tension ? ' en-tension' : ''}" href="#${e.id}"><span class="point">${ico(e.icone, 20)}</span><span>${t(e.nom)}</span></a></li>`).join('')}</ol>`;
  const parcours = (p, titre) => {
    const tous = [...p.etapes, ...p.tensions.map((e) => ({ ...e, tension: true }))];
    return `<section class="bloc" id="parcours"><div class="large" data-parcours>
  ${h2(titre)}
  ${voie(p.etapes, false)}
  ${p.tensions.length ? `<p class="tension-texte"><strong>Périodes de tension.</strong> Elles peuvent survenir à chaque étape. Plus elles sont traitées tôt, plus les solutions amiables restent ouvertes.</p>${voie(p.tensions, true)}` : ''}
  <div class="details">${tous.map((e) => `
    <article class="detail${e.tension ? ' en-tension' : ''}" id="${e.id}">
      <div><h3>${t(e.titre)}</h3>${e.precision ? `<p class="precision">${t(e.precision)}</p>` : e.titre !== e.nom ? `<p class="precision">${t(e.nom)}</p>` : ''}<p>${t(e.texte)}</p></div>
      <div>${puces(e.actions)}${e.exemple ? `<p class="exemple"><strong>Exemple${NB}:</strong> ${t(e.exemple)}</p>` : ''}</div>
    </article>`).join('')}
  </div>
</div></section>`;
  };

  const questions = (l) => `<div class="faq">${l.map((q) => `<details><summary><h3>${t(q.question)}</h3><span class="signe" aria-hidden="true"></span></summary><p>${t(q.reponse)}</p></details>`).join('')}</div>`;
  const faq = (cle, titre) => `<section class="bloc" id="questions"><div class="moyen"><div class="titre-lien">${h2(titre)}<a class="lien" href="questions-frequentes.html">Toutes les questions fréquentes ${fleche}</a></div>${questions(c.faq.filter((q) => q.page === cle))}</div></section>`;
  const appel = (cle) => `<section class="bloc nuit appel" id="contact"><div class="moyen">${h2(['Prendre contact avec', 'un Operating Partner'])}<p>Un associé lit chaque demande et compose l’équipe adaptée à votre situation. Le premier échange est gratuit et sans engagement.</p><a class="bouton" href="contact.html${cle ? '?situation=' + cle : ''}">Prendre contact</a></div></section>`;
  const contact = appel('');

  const pages = {};
  const ajouter = (o) => { pages[o.fichier] = page(o); };

  // ---------- Accueil ----------
  const porte = (cle, href, public_, nom, texte) => `<a class="porte porte-${cle}" href="${href}" data-porte="${cle}"><span class="halo" aria-hidden="true"></span><span class="coeur"><span class="porte-titre">${duo(['Vous êtes', nom])}</span><span class="porte-public">${t(public_)}</span><span class="porte-texte">${t(texte)}</span><span class="porte-lien">Voir votre parcours ${fleche}</span></span></a>`;
  ajouter({
    fichier: 'index.html', classe: 'accueil',
    titre: "OPValue+ | Operating Partners pour dirigeants et investisseurs de PME et ETI",
    description: "Un collectif d'anciens dirigeants, Operating Partners, aux côtés des dirigeants et des investisseurs de PME et d'ETI : croissance, acquisition, retournement, cession.",
    corps: `<section class="hero"><div class="hero-photo" aria-hidden="true"><img src="images/hero.webp" alt="" width="666" height="483" fetchpriority="high"></div>
<div class="large">
  <h1 class="ligne">Operating Partners pour dirigeants et investisseurs de PME et ETI</h1>
  <p class="question">${duo(['Où en est', 'votre entreprise ?'])}</p>
  <p class="chapo">${t("Croissance à structurer, investisseur au capital, acquisition, période de tension, cession ou transmission : d'anciens dirigeants travaillent avec vous dans l'entreprise, à chaque étape, et s'engagent sur les résultats.")}</p>
  <div class="portes">
    ${porte('dg', 'dirigeant.html', "PME ou ETI", 'dirigeant', "Créer, financer, croître, acquérir, céder ou transmettre, et tenir la barre dans les périodes de tension.")}
    ${porte('inv', 'investisseur.html', 'Fonds, family office, club deal, business angel', 'investisseur', "Pré-acquisition, investissement, accélération, périodes de tension, sortie : les étapes clés de la vie d'une participation.")}
  </div>
</div></section>
${roue(c.situations.dirigeant, ['Dans quelle situation', 'êtes-vous ?'], 'dirigeant.html')}
<section class="bloc" id="intervention"><div class="large"><div class="titre-lien">${h2(['Comment intervient', 'un Operating Partner'])}<a class="lien" href="offre.html">Découvrir notre démarche ${fleche}</a></div>
  <div class="cartes quatre">${c.intervention.map((x) => `<article class="carte bord"><span class="pastille">${ico(x.icone)}</span><h3>${t(x.titre)}</h3><p>${t(x.texte)}</p></article>`).join('')}</div></div></section>
<section class="bloc gris" id="exemples"><div class="large"><div class="titre-lien">${h2(['Exemples de missions', 'réalisées'])}<a class="lien" href="references.html">Voir tous les exemples ${fleche}</a></div>
  <div class="cartes trois">${c.exemples.map((x) => `<article class="carte"><p class="chiffre">${t(x.chiffre)}</p><h3>${t(x.mesure)}</h3><p>${t(x.contexte)}</p><p class="secteur">${t(x.secteur)}</p></article>`).join('')}</div></div></section>
<section class="bloc" id="equipe"><div class="large"><div class="titre-lien">${h2(["L'équipe", "d'Operating Partners"])}<a class="lien" href="equipe.html">Voir l’équipe ${fleche}</a></div>
  <p class="chapo sombre">${t("Vous avez un seul interlocuteur : un Operating Partner référent, qui conduit la mission avec vous. Le collectif s'organise autour de lui. Tous les associés sont d'anciens dirigeants, certifiés par l'Operating Partners Academy.")}</p>
  <ul class="membres">${c.equipe.map((m) => `<li><img src="images/portraits/${m.id}.webp" alt="" width="160" height="160" loading="lazy"><div><h3>${t(m.nom)}</h3><p>${t(m.expertises)}</p><p class="secteur">${t(m.secteurs)}</p></div></li>`).join('')}</ul></div></section>
${faq('accueil', ['Questions fréquentes', "sur l'Operating Partner"]).replace('class="bloc"', 'class="bloc gris"')}
${contact}`,
  });

  // ---------- Dirigeant et Investisseur ----------
  const entree = (cle, fichier, nom, h1, intro, tParcours, tSit, tFaq, titre, description) => ajouter({
    fichier, titre, description, classe: 'entree-' + cle, fil: [[nom, fichier]],
    corps: tetePage([[nom, fichier]], h1, intro) + parcours(c.parcours[cle], tParcours) + roue(c.situations[cle], tSit, null) + faq(cle, tFaq) + contact,
  });
  entree('dirigeant', 'dirigeant.html', 'Dirigeant', ['Un Operating Partner aux côtés', "du dirigeant de PME et d'ETI"],
    "Un ancien dirigeant travaille avec vous dans l'entreprise, de la création à la cession et dans les périodes de tension. Il est votre interlocuteur unique ; le collectif mobilise autour de lui les expertises utiles et la connaissance de votre secteur.",
    ['De la création à la cession,', 'y compris dans les périodes de tension'], ['Les situations', 'que nous traitons'], ['Questions fréquentes', 'des dirigeants'],
    "Operating Partner pour dirigeant de PME et d'ETI | OPValue+", "Croissance, financement, acquisition, tension de trésorerie, cession : ce qu'un Operating Partner fait aux côtés du dirigeant à chaque étape de l'entreprise.");
  entree('investisseur', 'investisseur.html', 'Investisseur', ['Un Operating Partner', 'pour vos participations'],
    "Fonds d'investissement, family offices, club deals et business angels : un ancien dirigeant travaille avec le management de la participation, de la pré-acquisition à la sortie, sur des objectifs partagés avec l'actionnaire.",
    ['Sécuriser les étapes clés', "de la vie d'une participation"], ['Les situations', 'de vos participations'], ['Questions fréquentes', 'des investisseurs'],
    'Operating Partner pour fonds, family office et business angel | OPValue+', "Due diligence opérationnelle, 100 premiers jours, pilotage, retournement, sortie : un Operating Partner auprès de vos participations.");

  // ---------- Questions fréquentes ----------
  const themes = [['metier', ['Le métier', "d'Operating Partner"]], ['dirigeants', ['Questions', 'des dirigeants']], ['investisseurs', ['Questions', 'des investisseurs']], ['situations', ['Croissance, retournement', 'et cession']], ['mission', ['Mission', 'et rémunération']]];
  ajouter({
    fichier: 'questions-frequentes.html', fil: [['Questions fréquentes', 'questions-frequentes.html']],
    titre: "Questions fréquentes sur l'Operating Partner | OPValue+", description: "Rôle, différences avec un consultant ou un manager de transition, déroulement d'une mission, rémunération : les réponses des Operating Partners d'OPValue+.",
    corps: tetePage([['Questions fréquentes', 'questions-frequentes.html']], ['Questions fréquentes', "sur l'Operating Partner"], "Le métier, le déroulement d'une mission, la rémunération, et les questions propres aux dirigeants et aux investisseurs.")
      + `<div class="bloc"><div class="moyen themes">${themes.map(([k, titre]) => `<section id="${k}">${h2(titre)}${questions(c.faq.filter((q) => q.theme === k))}</section>`).join('')}</div></div>` + contact,
  });

  // ---------- Pages de situation ----------
  for (const p of c['pages-situation']) {
    const fil = [['Dirigeant', 'dirigeant.html'], [p.court, p.fichier]];
    ajouter({ fichier: p.fichier, fil, titre: p.titre, description: p.description,
      corps: tetePage(fil, p.h1, p.intro)
+ `<section class="bloc"><div class="large deux">${h2(['Les signes', 'à repérer'])}${puces(p.signes)}</div></section>
<section class="bloc gris"><div class="large">${h2(['Ce que fait', "l'Operating Partner"])}<ol class="actions-op">${p.actions.map(([a, b]) => `<li><h3>${t(a)}</h3><p>${t(b)}</p></li>`).join('')}</ol></div></section>
<section class="bloc"><div class="large">${h2(['Durée, format', 'et équipe mobilisée'])}<dl class="cadre">${p.cadre.map(([a, b]) => `<div><dt>${t(a)}</dt><dd>${t(b)}</dd></div>`).join('')}</dl></div></section>
<section class="bloc gris"><div class="large"><div class="titre-lien">${h2(['Exemples', 'de missions'])}<a class="lien" href="references.html">Voir tous les exemples ${fleche}</a></div>
<div class="cartes ${p.exemples.length === 2 ? 'deux-cartes' : 'trois'}">${p.exemples.map((x) => `<article class="carte cas"><h3>${t(x.contexte)}</h3><dl><dt>Situation</dt><dd>${t(x.situation)}</dd><dt>Intervention</dt><dd>${t(x.intervention)}</dd><dt>Résultat</dt><dd class="fort">${t(x.resultat)}</dd></dl><p class="secteur">${t(x.membre)}</p></article>`).join('')}</div></div></section>`
+ faq(p.cle, ['Questions', 'fréquentes']) + appel(p.cle) });
  }

  // ---------- Contact ----------
  const champ = (id, nom, type, requis, auto) => `<div class="champ"><label for="c-${id}">${t(nom)}${requis ? '' : ' <span>(facultatif)</span>'}</label><input id="c-${id}" name="${id}" type="${type}"${requis ? ' required' : ''} autocomplete="${auto}"></div>`;
  const liste = (id, nom, options) => `<div class="champ"><label for="c-${id}">${t(nom)}</label><select id="c-${id}" name="${id}"><option value="">Choisir</option>${options.map(([k, n]) => `<option value="${t(n)}"${k ? ` data-cle="${k}"` : ''}>${t(n)}</option>`).join('')}</select></div>`;
  ajouter({ fichier: 'contact.html', fil: [['Contact', 'contact.html']], titre: 'Contacter un Operating Partner | OPValue+', description: "Écrire au collectif OPValue+ ou contacter directement l'un des six Operating Partners.",
    corps: tetePage([['Contact', 'contact.html']], ['Contacter', 'un Operating Partner'], "Un associé lit chaque demande et compose l'équipe adaptée à votre situation. Le premier échange est gratuit, confidentiel et sans engagement.")
+ `<section class="bloc"><div class="large contact-grille"><div>${h2(['Écrire', 'au collectif'])}
<form class="formulaire" id="formulaire" method="post" action="${S.preprod ? 'contact.html' : 'contact.php'}"${S.preprod ? ' data-preprod' : ''} novalidate>
${liste('profil', 'Vous êtes', [['', 'Dirigeant'], ['', 'Investisseur'], ['', "Conseil ou prescripteur"], ['', 'Autre']])}
${liste('sujet', 'Votre situation', [['croissance', 'Croissance à structurer'], ['retournement', 'Tension ou retournement'], ['cession', 'Cession ou transmission'], ['acquisition', 'Acquisition ou intégration'], ['investissement', "Investissement ou suivi d'une participation"], ['autre', 'Autre situation']])}
${champ('nom', 'Nom', 'text', true, 'name')}${champ('email', 'E-mail', 'email', true, 'email')}${champ('societe', 'Société', 'text', false, 'organization')}
<div class="champ entier"><label for="c-message">Message</label><textarea id="c-message" name="message" rows="5" required></textarea></div>
<div class="piege" aria-hidden="true"><label for="c-site">Ne pas remplir</label><input id="c-site" name="site_web" tabindex="-1" autocomplete="off"></div>
<input type="hidden" name="t"><input type="hidden" name="origine">
<div class="entier"><button class="bouton" type="submit">Envoyer</button><p class="retour" role="status"></p></div>
</form></div>
<div>${h2(['Contacter directement', 'un membre'])}<ul class="annuaire">${c.equipe.map((m) => `<li><img src="images/portraits/${m.id}.webp" alt="" width="160" height="160" loading="lazy"><div><h3>${t(m.nom)}</h3><a href="mailto:${m.email}">${m.email}</a><p><a href="tel:${m.tel.replace(/ /g, '')}">${m.tel}</a><a href="${m.linkedin}" rel="noopener" target="_blank" aria-label="LinkedIn de ${t(m.nom)}">LinkedIn</a></p></div></li>`).join('')}</ul></div></div></section>` });

  // ---------- Qu'est-ce qu'un Operating Partner ? ----------
  const sections = (l) => l.join('\n');
  const listeFaq = (theme, gris) => `<section class="bloc${gris ? ' gris' : ''}" id="questions"><div class="moyen"><div class="titre-lien">${h2(['Questions', 'fréquentes'])}<a class="lien" href="questions-frequentes.html#${theme}">Toutes les questions fréquentes ${fleche}</a></div>${questions(c.faq.filter((q) => q.theme === theme))}</div></section>`;
  const metiers = ['Operating Partner', 'Cabinet de conseil', 'Coach', 'Manager de transition', 'Expert-comptable', 'Administrateur'];
  const lignes = [['Diagnostic stratégique', 'pop.po'], ['Décisions opérationnelles', 'op.o.p'], ['Pilotage de la performance', 'o..opp'], ['Transformation du modèle', 'op.p..'], ['Engagement dans la durée', 'o.o.oo'], ['Engagement sur les résultats', 'o.....']];
  const signe = { o: ['oui', 'Oui'], p: ['partiel', 'En partie'], '.': ['non', 'Non'] };
  ajouter({ fichier: 'operating-partner.html', fil: [['Operating Partner', 'operating-partner.html']], titre: "Qu'est-ce qu'un Operating Partner ? Rôle et différences | OPValue+",
    description: "Définition du métier d'Operating Partner, rôle auprès du dirigeant et de l'investisseur, différences avec un consultant, un coach et un manager de transition.",
    corps: sections([tetePage([['Operating Partner', 'operating-partner.html']], ["Qu'est-ce qu'un", 'Operating Partner ?'], "Un Operating Partner est un ancien dirigeant qui travaille aux côtés d'un chef d'entreprise ou d'un actionnaire, sur la stratégie et sur sa mise en œuvre. Il reste en dehors de l'organigramme et une partie de sa rémunération dépend des résultats obtenus."),
`<section class="bloc"><div class="large">${h2(['Son rôle', 'auprès du dirigeant'])}<ol class="actions-op">${[
  ['Prendre du recul avec le dirigeant', "Il a déjà dirigé une entreprise. Il aide à hiérarchiser les priorités et à préparer les décisions difficiles, dans une relation de pair à pair."],
  ['Construire le plan', "Il établit un diagnostic avec les équipes, puis un plan d'action chiffré que le dirigeant valide."],
  ["Accompagner l'exécution", "Il participe au comité de direction, anime des groupes de travail ou pilote un chantier précis, jusqu'aux résultats."],
  ['Faire le lien avec les partenaires', "Il travaille avec les actionnaires, les banques, l'expert-comptable et les avocats, chacun dans son rôle."]].map(([a, b]) => `<li><h3>${t(a)}</h3><p>${t(b)}</p></li>`).join('')}</ol>
<p class="complement">${t("Le métier est né dans les fonds d'investissement, pour accompagner leurs participations. Il s'est ouvert aux PME et aux ETI familiales ou détenues par leur dirigeant.")}</p></div></section>`,
`<section class="bloc gris"><div class="large">${h2(['Différences avec un consultant,', 'un coach et un manager de transition'])}
<div class="defile" tabindex="0" role="region" aria-label="Tableau comparatif"><table class="comparatif"><thead><tr><td></td>${metiers.map((m) => `<th scope="col">${t(m)}</th>`).join('')}</tr></thead><tbody>${lignes.map(([n, v]) => `<tr><th scope="row">${t(n)}</th>${[...v].map((x) => `<td><span class="${signe[x][0]}">${signe[x][1]}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div>
<p class="complement">${t("Ces métiers sont complémentaires. L'Operating Partner travaille avec eux et relie la stratégie, l'exécution et le suivi des résultats dans la durée.")}</p></div></section>`, listeFaq('metier'), contact]) });

  // ---------- Notre démarche ----------
  ajouter({ fichier: 'offre.html', fil: [['Notre démarche', 'offre.html']], titre: "Comment se déroule une mission d'Operating Partner | OPValue+",
    description: "Premier échange gratuit, diagnostic flash, plan d'action, exécution : les étapes, les durées et la rémunération d'une mission d'Operating Partner.",
    corps: sections([tetePage([['Notre démarche', 'offre.html']], ['Comment se déroule une mission', "d'Operating Partner"], "Une mission commence par un échange gratuit et avance par étapes. Vous décidez de la suite à chaque étape, avec un seul interlocuteur : votre Operating Partner référent."),
`<section class="bloc"><div class="large">${h2(['Les 4 étapes', "d'une mission"])}<ol class="demarche">${[
  ['Premier échange', 'Deux fois une heure, gratuit', "Comprendre votre situation et vérifier que le collectif peut vous être utile.", 'Un avis sur votre situation et sur la suite à donner'],
  ['Diagnostic flash', '1 à 2 jours, selon le besoin', "Entretiens avec vous et 4 à 5 de vos collaborateurs.", 'Les points clés, les besoins et les améliorations possibles'],
  ["Diagnostic et plan d'action", '2 à 4 semaines', "Analyse de l'entreprise et choix des priorités avec vous.", "Un plan d'action précis et des objectifs chiffrés"],
  ['Exécution', '3 à 9 mois', "Mise en œuvre du plan avec vos équipes et suivi des indicateurs.", 'Des résultats mesurés, comparés aux objectifs fixés']].map(([a, d, b, l]) => `<li><h3>${t(a)}</h3><p class="duree">${t(d)}</p><p>${t(b)}</p><p class="livrable"><strong>${t('Vous obtenez :')}</strong> ${t(l.charAt(0).toLowerCase() + l.slice(1))}.</p></li>`).join('')}</ol></div></section>`,
`<section class="bloc gris"><div class="large deux">${h2(['Le diagnostic', 'de départ'])}<div class="texte"><p>${t("Le diagnostic flash convient quand la situation est floue ou urgente. En un à deux jours, l'Operating Partner rencontre le dirigeant et 4 à 5 collaborateurs, puis restitue ce qu'il a compris.")}</p>${puces(['Les points clés de la situation', "Les besoins identifiés, du plus urgent au moins urgent", 'Les améliorations possibles et la façon de les obtenir'])}<p>${t("Vous pouvez vous arrêter là, traiter le sujet avec vos équipes ou poursuivre avec un diagnostic approfondi.")}</p></div></div></section>`,
`<section class="bloc"><div class="large">${h2(['Une rémunération', 'liée aux résultats'])}<dl class="cadre">${[
  ['Une part fixe', "Des honoraires définis selon le périmètre et la durée de la mission."],
  ['Une part variable', "Elle dépend d'objectifs fixés ensemble au démarrage : EBITDA, chiffre d'affaires, trésorerie, tenue du plan."],
  ['Un cadre écrit', "Les seuils et le mode de calcul figurent dans la lettre de mission."]].map(([a, b]) => `<div><dt>${t(a)}</dt><dd>${t(b)}</dd></div>`).join('')}</dl></div></section>`, listeFaq('mission', true), contact]) });

  // ---------- L'équipe ----------
  const R = c.missions;
  const nomDe = (id) => c.equipe.find((m) => m.id === id).nom;
  const conduit = (id, s) => R.missions.some((m) => m.membre === id && m.situation === s);
  ajouter({ fichier: 'equipe.html', fil: [["L'équipe", 'equipe.html']], titre: "Une équipe d'anciens dirigeants devenus Operating Partners | OPValue+",
    description: "Six anciens dirigeants, certifiés par l'Operating Partners Academy, qui combinent leurs expertises et leur connaissance des secteurs pour chaque mission.",
    corps: sections([tetePage([["L'équipe", 'equipe.html']], ["Une équipe d'anciens dirigeants", 'devenus Operating Partners'], "Six anciens dirigeants, certifiés par l'Operating Partners Academy, réunissent leurs expertises et leur connaissance des secteurs pour chaque mission."),
`<section class="bloc"><div class="large"><div class="collectif"><div>${h2(['Un référent unique,', 'un collectif autour de lui'])}<p>${t("Chaque mission est conduite par un Operating Partner référent. C'est votre seul interlocuteur, du premier échange à la fin de la mission.")}</p><p>${t("Selon le sujet, il mobilise un ou plusieurs membres du collectif : une expertise qui complète la sienne, ou une bonne connaissance de votre secteur. Des avocats, des banques d'affaires et des experts-comptables partenaires peuvent aussi intervenir.")}</p></div><img src="images/collectif.webp" alt="Les six Operating Partners du collectif OPValue+" width="1024" height="680" loading="lazy"></div>
<div class="defile" tabindex="0" role="region" aria-label="Situations déjà traitées par chaque membre"><table class="matrice"><caption>Situations déjà traitées par chaque membre, d’après les exemples de missions présentés sur ce site</caption><thead><tr><td></td>${c.equipe.map((m) => `<th scope="col"><img src="images/portraits/${m.id}.webp" alt="" width="160" height="160" loading="lazy"><span>${t(m.nom)}</span></th>`).join('')}</tr></thead><tbody>${Object.entries(R.situations).map(([k, n]) => `<tr><th scope="row">${t(n)}</th>${c.equipe.map((m) => `<td>${conduit(m.id, k) ? '<span class="oui">Oui</span>' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></section>`,
`<section class="bloc gris"><div class="large">${h2(['Les membres', 'du collectif'])}<ul class="fiches">${c.equipe.map((m) => `<li id="${m.id}"><img src="images/portraits/${m.id}.webp" alt="" width="160" height="160" loading="lazy"><div><h3>${t(m.nom)}</h3><dl><dt>Expertises</dt><dd>${t(m.expertises)}</dd><dt>Secteurs</dt><dd>${t(m.secteurs)}</dd><dt>Entreprises</dt><dd>${t(m.entreprises)}</dd></dl><p class="actions"><a class="lien" href="references.html?membre=${m.id}">Exemples de missions ${fleche}</a><a href="${m.linkedin}" rel="noopener" target="_blank" aria-label="LinkedIn de ${t(m.nom)}">LinkedIn</a></p></div></li>`).join('')}</ul></div></section>`, contact]) });

  // ---------- Exemples de missions ----------
  const vedettes = ['retournement', 'croissance', 'cession'].map((k) => c['pages-situation'].find((p) => p.cle === k).exemples[0]);
  const cas = (x) => `<article class="carte cas"><h3>${t(x.contexte)}</h3><dl><dt>Situation</dt><dd>${t(x.situation)}</dd><dt>Intervention</dt><dd>${t(x.intervention)}</dd><dt>Résultat</dt><dd class="fort">${t(x.resultat)}</dd></dl><p class="secteur">${t(x.membre)}</p></article>`;
  const filtre = (id, nom, tout, l) => `<div class="champ"><label for="f-${id}">${t(nom)}</label><select id="f-${id}" name="${id}"><option value="">${t(tout)}</option>${l.map(([k, n]) => `<option value="${k}">${t(n)}</option>`).join('')}</select></div>`;
  ajouter({ fichier: 'references.html', fil: [['Exemples de missions', 'references.html']], titre: "Exemples de missions d'Operating Partner | OPValue+",
    description: "Retournement, croissance, cession, levée de fonds : des exemples de missions réalisées par les Operating Partners, avec la situation de départ et le résultat.",
    corps: sections([tetePage([['Exemples de missions', 'references.html']], ['Exemples de missions', "d'Operating Partner"], "Ces missions ont été conduites par les membres du collectif. Les entreprises ne sont pas nommées, par confidentialité."),
`<section class="bloc"><div class="large">${h2(['Missions', 'détaillées'])}<div class="cartes trois sur-gris">${vedettes.map(cas).join('')}</div></div></section>`,
`<section class="bloc gris" id="tous"><div class="large">${h2(['Tous les exemples', 'par secteur et par situation'])}
<form class="filtres" data-filtres>${filtre('secteur', 'Secteur', 'Tous les secteurs', Object.entries(R.secteurs))}${filtre('situation', 'Situation', 'Toutes les situations', Object.entries(R.situations))}${filtre('membre', 'Membre du collectif', 'Tous les membres', c.equipe.map((m) => [m.id, m.nom]))}<button type="reset" class="effacer">Effacer les filtres</button></form>
<p class="aucun" role="status" hidden>${t("Aucun exemple ne correspond à ces critères. Vous pouvez en élargir un, ou nous décrire votre situation.")}</p>
<ul class="missions">${R.missions.map((m) => `<li data-secteur="${m.secteur}" data-situation="${m.situation}" data-membre="${m.membre}"><div><h3>${t(m.contexte)}</h3><p class="etiquettes">${t(R.situations[m.situation])}<br>${t(R.secteurs[m.secteur])}</p></div><p>${t(m.depart)}</p><p class="fort">${t(m.resultat)}<span>${t(nomDe(m.membre))}</span></p></li>`).join('')}</ul></div></section>`, contact]) });

  // ---------- Secteurs ----------
  const intros = {
    agro: "Restauration, foodtech et groupes de l'agroalimentaire : redressement d'activités, évolution du modèle économique, procédure de sauvegarde.",
    commerce: "Négoce, distribution spécialisée, marché de gros et e-commerce : organisation commerciale, reprise d'entreprise, projets d'intelligence artificielle.",
    finance: "Sociétés d'investissement : stratégie de buy-and-build, recherche et évaluation de cibles.",
    industrie: "Équipement industriel, énergie, ingénierie et drones : performance des opérations, réorganisation, développement international.",
    sante: "Medtech et sciences de la vie : lancement aux États-Unis, levées de fonds, structuration de l'entreprise.",
    services: "Conseil et services aux entreprises ou aux familles : organisation, gouvernance, retour à la rentabilité.",
    tech: "Logiciels, intelligence artificielle et deeptech : lancement commercial, levée de fonds, cession." };
  const membresDe = (s) => c.equipe.filter((m) => R.missions.some((x) => x.membre === m.id && x.secteur === s));
  ajouter({ fichier: 'secteurs.html', fil: [['Secteurs et expertises', 'secteurs.html']], titre: 'Les secteurs que connaissent nos Operating Partners | OPValue+',
    description: "Industrie, tech et IA, santé, agroalimentaire, distribution, services, finance : les secteurs où les Operating Partners du collectif sont intervenus.",
    corps: sections([tetePage([['Secteurs et expertises', 'secteurs.html']], ['Les secteurs que connaissent', 'nos Operating Partners'], "Pour chaque mission, le collectif associe une expertise et un membre qui connaît votre secteur. Voici les secteurs où nous sommes intervenus, et les sujets que nous y avons traités."),
`<div class="bloc"><div class="large secteurs">${Object.entries(R.secteurs).map(([k, n]) => `<section id="${k}"><div><h2>${t(n)}</h2><p>${t(intros[k])}</p><a class="lien" href="references.html?secteur=${k}#tous" aria-label="Exemples de missions, ${t(n)}">Exemples de missions ${fleche}</a></div><ul>${membresDe(k).map((m) => `<li><img src="images/portraits/${m.id}.webp" alt="" width="160" height="160" loading="lazy"><div><h3>${t(m.nom)}</h3><p>${[...new Set(R.missions.filter((x) => x.membre === m.id && x.secteur === k).map((x) => R.situations[x.situation]))].map(t).join('<br>')}</p></div></li>`).join('')}</ul></section>`).join('')}</div></div>`, contact]) });

  // ---------- Revue de presse ----------
  const annees = [...new Set(c.presse.map((p) => p.date.slice(-4)))];
  ajouter({ fichier: 'revue-de-presse.html', fil: [['Revue de presse', 'revue-de-presse.html']], titre: "L'Operating Partner dans la presse | OPValue+",
    description: "Articles, études et tables rondes sur le métier d'Operating Partner, dont plusieurs avec des membres du collectif OPValue+.",
    corps: sections([tetePage([['Revue de presse', 'revue-de-presse.html']], ["L'Operating Partner", 'dans la presse'], "Articles, études et tables rondes sur le métier d'Operating Partner, dont plusieurs avec des membres du collectif."),
`<div class="bloc"><div class="moyen presse">${annees.map((a) => `<section><h2>${a}</h2><ul>${c.presse.filter((p) => p.date.endsWith(a)).map((p) => `<li><h3><a href="${t(p.lien)}" rel="noopener" target="_blank">${t(p.titre)}</a></h3><p>${t(p.source)}, ${t(p.date.toLowerCase())}${p.avec ? `. Avec ${t(p.avec)}` : ''}</p></li>`).join('')}</ul></section>`).join('')}</div></div>`, contact]) });

  // ---------- Pages en préparation ----------
  for (const p of c['pages-a-venir']) {
    const fil = [...(p.parent ? [['Dirigeant', p.parent]] : []), [p.court, p.fichier]];
    ajouter({ fichier: p.fichier, fil, titre: `${p.h1.join(' ')} | OPValue+`, description: `${p.h1.join(' ')}.`,
      corps: tetePage(fil, p.h1, '') + `<section class="bloc"><div class="moyen preparation"><p>Page en préparation. Sections prévues${NB}:</p><ol>${p.h2.map((x) => `<li>${t(x)}</li>`).join('')}</ol></div></section>` });
  }
  // ---------- Pages légales (textes de la V4) ----------
  for (const [f, n] of [['mentions-legales', 'Mentions légales'], ['politique-confidentialite', 'Politique de confidentialité']]) {
    ajouter({ fichier: f + '.html', fil: [[n, f + '.html']], titre: `${n} | OPValue+`, description: `${n} du site OPValue+.`,
      corps: tetePage([[n, f + '.html']], n === 'Mentions légales' ? ['Mentions', 'légales'] : ['Politique de', 'confidentialité'], '') + `<section class="bloc"><div class="moyen legal">${S.preprod ? '<p class="note">Texte repris de la V4, à mettre à jour avant la mise en ligne.</p>' : ''}${html(f)}</div></section>` });
  }
  // ---------- Ancienne adresse ----------
  pages['vos-situations.html'] = '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Vos situations | OPValue+</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=dirigeant.html"></head><body><p><a href="dirigeant.html">Vos situations</a></p></body></html>\n';
  return pages;
}
