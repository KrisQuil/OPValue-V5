// Interactions du site. Sans JavaScript, tous les textes restent visibles et les liens fonctionnent.
(function () {
  'use strict';
  var html = document.documentElement;
  var reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tous = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // En-tête : fond blanc au défilement
  var entete = document.querySelector('.entete');
  var surDefilement = function () { entete.classList.toggle('plein', window.scrollY > 24); };
  window.addEventListener('scroll', surDefilement, { passive: true }); surDefilement();

  // Méga-menu
  var entrees = tous('.nav .entree').filter(function (e) { return e.querySelector('.mega'); });
  var ouvrir = function (cible) {
    entrees.forEach(function (e) { var o = e === cible; e.classList.toggle('ouvert', o); e.querySelector('.nav-lien').setAttribute('aria-expanded', o); });
    entete.classList.toggle('menu-ouvert', !!cible);
  };
  var minuterie, survolDepuis = 0;
  entrees.forEach(function (e) {
    var b = e.querySelector('.nav-lien');
    e.addEventListener('pointerenter', function (ev) { if (ev.pointerType !== 'mouse') return; clearTimeout(minuterie); if (!e.classList.contains('ouvert')) survolDepuis = Date.now(); ouvrir(e); });
    e.addEventListener('pointerleave', function (ev) { if (ev.pointerType !== 'mouse') return; minuterie = setTimeout(function () { ouvrir(null); }, 180); });
    b.addEventListener('click', function () { if (Date.now() - survolDepuis < 400) return; ouvrir(e.classList.contains('ouvert') ? null : e); });
    e.addEventListener('focusout', function (ev) { if (ev.relatedTarget && !e.contains(ev.relatedTarget) && e.classList.contains('ouvert')) ouvrir(null); });
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    var o = document.querySelector('.nav .entree.ouvert'); if (o) { ouvrir(null); o.querySelector('.nav-lien').focus(); }
    var m = document.querySelector('.mobile[open]'); if (m) { m.open = false; m.querySelector('summary').focus(); }
  });
  document.addEventListener('click', function (ev) { if (!ev.target.closest('.nav') || ev.target.closest('.mega a')) { clearTimeout(minuterie); ouvrir(null); } });
  tous('.mobile a').forEach(function (a) { a.addEventListener('click', function () { document.querySelector('.mobile').open = false; }); });

  // Portes : la couleur du parcours recouvre l'écran, puis la page s'ouvre
  tous('[data-porte]').forEach(function (p) {
    p.addEventListener('click', function (e) {
      if (reduit || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      var r = p.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
      var d = document.createElement('div');
      d.className = 'rideau ' + p.dataset.porte; d.setAttribute('aria-hidden', 'true');
      d.style.setProperty('--x', x + 'px'); d.style.setProperty('--y', y + 'px');
      var titre = document.createElement('p'); titre.innerHTML = p.querySelector('.porte-titre').innerHTML; d.appendChild(titre);
      document.body.appendChild(d);
      try { sessionStorage.setItem('opv-rideau', p.dataset.porte); } catch (err) { /* stockage indisponible */ }
      setTimeout(function () { window.location.href = p.href; }, 680);
    });
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { tous('.rideau').forEach(function (r) { r.remove(); }); try { sessionStorage.removeItem('opv-rideau'); } catch (err) { /* rien */ } } });
  if (html.classList.contains('arrivee')) setTimeout(function () { html.classList.remove('arrivee', 'arrivee-dg', 'arrivee-inv'); }, 900);

  // Roue des situations
  tous('[data-roue]').forEach(function (z) {
    var ongletz = tous('.onglet', z), icos = tous('.roue-ico', z), panneaux = tous('.panneau', z), arcs = tous('.anneau path', z);
    var anneau = z.querySelector('.anneau'), a = z.querySelector('.moyeu [data-a]'), b = z.querySelector('.moyeu [data-b]');
    var n = panneaux.length, pas = 360 / n, rot = 30, actif = 0;
    var dessiner = function () {
      anneau.style.transform = 'rotate(' + rot + 'deg)';
      icos.forEach(function (i, k) { var g = k * pas + rot; i.style.transform = 'rotate(' + g + 'deg) translateY(calc(var(--taille) * -.4)) rotate(' + (-g) + 'deg) scale(' + (k === actif ? 1.12 : 1) + ')'; i.classList.toggle('actif', k === actif); });
      arcs.forEach(function (p, k) { p.classList.toggle('actif', k === actif); });
      ongletz.forEach(function (o, k) { o.classList.toggle('actif', k === actif); if (k === actif) o.setAttribute('aria-current', 'true'); else o.removeAttribute('aria-current'); });
      panneaux.forEach(function (p, k) { p.classList.toggle('actif', k === actif); });
      nommer(actif);
    };
    var nommer = function (k) { a.textContent = panneaux[k].dataset.a; b.textContent = panneaux[k].dataset.b; };
    var choisir = function (k) { var d = 30 - k * pas - rot; rot += ((d % 360) + 540) % 360 - 180; actif = k; dessiner(); };
    [ongletz, icos].forEach(function (l) { l.forEach(function (o, k) { o.addEventListener('click', function (e) { e.preventDefault(); choisir(k); }); }); });
    icos.forEach(function (o, k) { o.addEventListener('pointerenter', function () { nommer(k); }); o.addEventListener('pointerleave', function () { nommer(actif); }); });
    var ancre = function () { var k = panneaux.findIndex(function (p) { return '#' + p.id === window.location.hash; }); if (k >= 0) { choisir(k); z.scrollIntoView({ block: 'center' }); } };
    dessiner(); ancre(); window.addEventListener('hashchange', ancre);
  });

  // Parcours : la ligne se trace à l'arrivée, puis se colore jusqu'à l'étape cliquée
  tous('[data-parcours]').forEach(function (z) {
    var details = tous('.detail', z), voies = tous('.voie', z);
    var choisir = function (cible) {
      voies.forEach(function (v) {
        var etapes = tous('.etape', v), k = etapes.indexOf(cible);
        v.style.setProperty('--p', k > 0 ? k / (etapes.length - 1) : 0);
        etapes.forEach(function (e, i) { e.classList.toggle('actif', i === k); e.classList.toggle('passee', i < k); if (i === k) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); });
      });
      details.forEach(function (d) { d.classList.toggle('actif', '#' + d.id === cible.getAttribute('href')); });
    };
    tous('.etape', z).forEach(function (e) {
      e.addEventListener('click', function (ev) {
        ev.preventDefault(); choisir(e);
        if (window.innerWidth <= 760) z.querySelector('.detail.actif').scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' });
      });
    });
    choisir(z.querySelector('.etape'));
    if (reduit || !('IntersectionObserver' in window)) { voies.forEach(function (v) { v.classList.add('vu'); }); return; }
    var io = new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } }); }, { threshold: 0.3 });
    voies.forEach(function (v) { io.observe(v); });
  });

  // Rubans : défilement lent en boucle, arrêté au survol, au clavier, au toucher et par le bouton pause
  tous('[data-ruban]').forEach(function (z) {
    var piste = z.querySelector('.ruban-piste'), cartes = tous('li', piste).filter(function (l) { return l.parentNode === piste; });
    var commandes = z.querySelector('.ruban-commandes'), pause = z.querySelector('[data-pause]');
    var arret = reduit, survol = false, visible = false, attente = 0, pos = 0, avant = 0;
    var copier = function () { cartes.forEach(function (l) { var k = l.cloneNode(true); k.removeAttribute('id'); k.setAttribute('aria-hidden', 'true'); k.inert = true; piste.appendChild(k); }); };
    copier();
    var tour = function () { return piste.children[cartes.length].offsetLeft - cartes[0].offsetLeft; };
    while (piste.scrollWidth < tour() + window.innerWidth * 2) copier();
    var etat = function () { z.classList.toggle('arret', arret); pause.setAttribute('aria-label', arret ? 'Reprendre le défilement' : 'Mettre en pause'); };
    commandes.hidden = false; etat();
    // Une copie est inactive pour le clavier ; un clic dessus ouvre la carte d'origine
    piste.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      var l = tous('li', piste).filter(function (x) { var r = x.getBoundingClientRect(); return x.parentNode === piste && x.inert && e.clientX >= r.left && e.clientX <= r.right; })[0];
      if (!l) return;
      var lien = tous('a', l).filter(function (a) { var r = a.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; })[0] || l.querySelector('.etendu');
      if (lien) { if (lien.target === '_blank') window.open(lien.href, '_blank', 'noopener'); else window.location.href = lien.href; }
    });
    var avancer = function (h) {
      var dt = Math.min(h - avant, 60); avant = h;
      if (visible && !arret && !survol && h > attente) {
        if (Math.abs(piste.scrollLeft - pos) > 2) pos = piste.scrollLeft;
        pos += dt * 0.028; if (pos >= tour()) pos -= tour();
        piste.scrollLeft = pos;
      } else pos = piste.scrollLeft;
      if (visible) requestAnimationFrame(avancer);
    };
    piste.addEventListener('scroll', function () { if (piste.scrollLeft >= tour() * 1.02 && performance.now() > attente) { piste.scrollLeft -= tour(); pos = piste.scrollLeft; } }, { passive: true });
    z.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') survol = true; });
    z.addEventListener('pointerleave', function () { survol = false; });
    piste.addEventListener('touchstart', function () { attente = Infinity; }, { passive: true });
    piste.addEventListener('touchend', function () { attente = performance.now() + 4000; }, { passive: true });
    piste.addEventListener('focusin', function () { attente = Infinity; }); piste.addEventListener('focusout', function () { attente = performance.now() + 1500; });
    pause.addEventListener('click', function () { arret = !arret; attente = 0; survol = false; etat(); });
    tous('[data-sens]', z).forEach(function (b) {
      b.addEventListener('click', function () {
        var pas = cartes[1].offsetLeft - cartes[0].offsetLeft, sens = +b.dataset.sens;
        if (sens < 0 && piste.scrollLeft < pas) piste.scrollLeft += tour(); else if (sens > 0 && piste.scrollLeft >= tour()) piste.scrollLeft -= tour();
        attente = performance.now() + 5000; piste.scrollTo({ left: Math.round(piste.scrollLeft / pas + sens) * pas, behavior: reduit ? 'auto' : 'smooth' });
      });
    });
    // Arrivée sur un membre précis (equipe.html#cq)
    var ancre = function () {
      var l = cartes.filter(function (x) { return x.id && '#' + x.id === window.location.hash; })[0]; if (!l) return;
      cartes.forEach(function (x) { x.classList.toggle('cible', x === l); }); arret = true; etat();
      piste.scrollLeft = l.offsetLeft - cartes[0].offsetLeft; z.scrollIntoView({ block: 'center' });
    };
    ancre(); window.addEventListener('hashchange', ancre);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (l) { var v = l[0].isIntersecting; if (v && !visible) { visible = true; avant = performance.now(); requestAnimationFrame(avancer); } visible = v; }).observe(z);
  });

  // Expertises et familles de questions : le lien du menu ouvre le bon volet
  var ouvrirVolet = function () {
    var d = window.location.hash.length > 1 && document.getElementById(window.location.hash.slice(1));
    if (!d || d.tagName !== 'DETAILS') return;
    d.open = true;
    var z = d.closest('[data-expertises]');
    if (z) { tous('details', z).forEach(function (x) { x.classList.toggle('cible', x === d); if (x !== d) x.open = false; }); d.closest('section').scrollIntoView(); }
    else { tous('.famille').forEach(function (x) { if (x !== d) x.open = false; }); d.scrollIntoView(); }
  };
  ouvrirVolet(); window.addEventListener('hashchange', ouvrirVolet);
  // Ouvrir une famille referme la précédente : on garde le titre cliqué à l'écran
  tous('.famille > summary').forEach(function (s) {
    s.addEventListener('click', function () {
      if (s.parentNode.open) return;
      setTimeout(function () { var h = s.getBoundingClientRect().top; if (h < 90 || h > window.innerHeight - 120) window.scrollBy(0, h - 100); }, 30);
    });
  });
  // Le navigateur se replace sur l'ancre à la fin du chargement : on repasse après lui
  window.addEventListener('load', function () { setTimeout(ouvrirVolet, 60); });

  // Cas clients : filtres, repris dans l'adresse de la page
  tous('[data-filtres]').forEach(function (f) {
    var lignes = tous('.missions li'), aucun = document.querySelector('.aucun'), cles = ['secteur', 'situation', 'membre'];
    var params = new URLSearchParams(window.location.search);
    cles.forEach(function (k) { var v = params.get(k) || '', o = tous('option', f.elements[k]).filter(function (x) { return v && (x.value === v || x.textContent === v); })[0]; if (o) o.selected = true; });
    var filtrer = function (ev) {
      var vus = 0;
      lignes.forEach(function (l) { var ok = cles.every(function (k) { var v = f.elements[k].value; return !v || l.dataset[k] === v; }); l.hidden = !ok; if (ok) vus++; });
      aucun.hidden = vus > 0;
      if (!ev) return;
      var q = new URLSearchParams(); cles.forEach(function (k) { if (f.elements[k].value) q.set(k, f.elements[k].value); });
      window.history.replaceState(null, '', window.location.pathname + (q.toString() ? '?' + q : ''));
    };
    f.addEventListener('change', filtrer); f.addEventListener('submit', function (e) { e.preventDefault(); });
    f.addEventListener('reset', function (e) { setTimeout(function () { cles.forEach(function (k) { f.elements[k].value = ''; }); filtrer(e); }); });
    filtrer();
    if (cles.some(function (k) { return f.elements[k].value; })) document.getElementById('tous').scrollIntoView();
  });

  // Formulaire de contact
  var f = document.getElementById('formulaire');
  if (f) {
    var params = new URLSearchParams(window.location.search), retour = f.querySelector('.retour');
    var o = f.querySelector('option[data-cle="' + (params.get('situation') || '').replace(/[^a-z]/g, '') + '"]'); if (o) o.selected = true;
    f.elements.t.value = Date.now(); f.elements.origine.value = document.referrer.slice(0, 200);
    var dire = function (texte, erreur) { retour.textContent = texte; retour.classList.toggle('erreur', !!erreur); };
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var invalide = ['nom', 'email', 'message'].map(function (n) { return f.elements[n]; }).filter(function (c) { var ko = !c.value.trim() || !c.checkValidity(); c.setAttribute('aria-invalid', ko); return ko; })[0];
      if (invalide) { dire(invalide.name === 'email' && invalide.value.trim() ? "L’adresse e-mail ne semble pas valide." : 'Merci de renseigner votre nom, votre e-mail et votre message.', true); invalide.focus(); return; }
      if (f.hasAttribute('data-preprod')) { dire('Préproduction : le formulaire est complet, mais aucun message n’est envoyé.'); return; }
      var b = f.querySelector('button'); b.disabled = true; dire('Envoi en cours…');
      fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j.ok) throw new Error(); f.reset(); dire('Votre message est envoyé. Un associé vous répondra.');
      }).catch(function () { dire('L’envoi n’a pas abouti. Vous pouvez écrire directement à l’un des membres, dont l’adresse figure sur cette page.', true); }).then(function () { b.disabled = false; });
    });
  }
})();
