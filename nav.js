/*  nav.js — Navigation partagée pour esprit-large.com
 *  Charge nav.json et injecte les liens dans :
 *   - <ul class="nav-links">  (barre de navigation)
 *   - <ul class="f-links">    (premier bloc du footer, s'il a la classe f-nav)
 *  Marque la page courante comme active.
 */
(function () {
  var BASE = 'https://esprit-large.com/';

  function currentPage() {
    var p = location.pathname.split('/').pop() || 'index.html';
    return p;
  }

  function buildLinks(items, forFooter) {
    var page = currentPage();
    var html = '';
    items.forEach(function (it) {
      if (it.masque) return;                       // lien masqué dans l'admin
      var full = BASE + it.href;
      var label = (it.emoji ? it.emoji + ' ' : '') + it.label;
      var active = (it.href === page) ? ' class="nav-active"' : '';
      if (forFooter) active = '';                   // pas d'active dans le footer
      html += '<li><a href="' + full + '"' + active + '>' + label + '</a></li>\n';
    });
    return html;
  }

  function inject(items) {
    // Navbar
    var navUl = document.querySelector('nav .nav-links');
    if (navUl) navUl.innerHTML = buildLinks(items, false);

    // Footer nav (premier <ul class="f-links"> qui suit un titre "Navigation")
    var footerUls = document.querySelectorAll('.f-links');
    footerUls.forEach(function (ul) {
      var prev = ul.previousElementSibling;
      if (prev && prev.textContent.trim().toLowerCase().indexOf('navigation') !== -1) {
        ul.innerHTML = buildLinks(items, true);
      }
    });
  }

  // Charger nav.json (cache-bust léger)
  var url = 'nav.json?v=' + Math.floor(Date.now() / 60000);  // cache 1 min
  fetch(url)
    .then(function (r) { return r.json(); })
    .then(function (items) { inject(items); })
    .catch(function () {
      // Si nav.json n'est pas disponible, on laisse les liens en dur
    });
})();
