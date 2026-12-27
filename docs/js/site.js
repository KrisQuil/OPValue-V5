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
  document.addEventListener('click', function (ev) { if (!ev.target.closest('.nav')) ouvrir(null); });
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

  // Exemples de missions : filtres, repris dans l'adresse de la page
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
