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
    var n = panneaux.length, pas = 360 / n, rot = 40, actif = 0;
    var dessiner = function () {
      anneau.style.transform = 'rotate(' + rot + 'deg)';
      icos.forEach(function (i, k) { var g = k * pas + rot; i.style.transform = 'rotate(' + g + 'deg) translateY(calc(var(--taille) * -.4)) rotate(' + (-g) + 'deg) scale(' + (k === actif ? 1.12 : 1) + ')'; i.classList.toggle('actif', k === actif); });
      arcs.forEach(function (p, k) { p.classList.toggle('actif', k === actif); });
      ongletz.forEach(function (o, k) { o.classList.toggle('actif', k === actif); if (k === actif) o.setAttribute('aria-current', 'true'); else o.removeAttribute('aria-current'); });
      panneaux.forEach(function (p, k) { p.classList.toggle('actif', k === actif); });
      nommer(actif);
    };
    var nommer = function (k) { a.textContent = panneaux[k].dataset.a; b.textContent = panneaux[k].dataset.b; };
    var choisir = function (k) { var d = 40 - k * pas - rot; rot += ((d % 360) + 540) % 360 - 180; actif = k; dessiner(); };
    [ongletz, icos].forEach(function (l) { l.forEach(function (o, k) { o.addEventListener('click', function (e) { e.preventDefault(); choisir(k); }); }); });
    icos.forEach(function (o, k) { o.addEventListener('pointerenter', function () { nommer(k); }); o.addEventListener('pointerleave', function () { nommer(actif); }); });
    var ancre = function () { var k = panneaux.findIndex(function (p) { return '#' + p.id === window.location.hash; }); if (k >= 0) { choisir(k); z.scrollIntoView({ block: 'center' }); } };
    dessiner(); ancre(); window.addEventListener('hashchange', ancre);
  });

  // Parcours
  tous('[data-parcours]').forEach(function (z) {
    var etapes = tous('.etape', z), details = tous('.detail', z);
    var choisir = function (k) {
      etapes.forEach(function (e, i) { e.classList.toggle('actif', i === k); if (i === k) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); });
      details.forEach(function (d, i) { d.classList.toggle('actif', i === k); });
    };
    etapes.forEach(function (e, k) {
      e.addEventListener('click', function (ev) { ev.preventDefault(); choisir(k); if (window.innerWidth <= 760) details[k].scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' }); });
      e.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') choisir(k); });
      e.addEventListener('focus', function () { if (e.matches(':focus-visible')) choisir(k); });
    });
    choisir(0);
  });
})();
