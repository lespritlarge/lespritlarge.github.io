/*  nav.js — Navigation partagée pour esprit-large.com
 *  Charge nav.json et injecte les liens dans :
 *   - <ul class="nav-links">  (barre de navigation + menu déroulant)
 *   - <ul class="f-links">    (footer — tous les liens, pas de dropdown)
 *  Marque la page courante comme active.
 */
(function () {
  var BASE = 'https://esprit-large.com/';

  function currentPage() {
    var p = location.pathname.split('/').pop() || 'index.html';
    return p;
  }

  function injectCSS() {
    if (document.getElementById('nav-dropdown-css')) return;
    var style = document.createElement('style');
    style.id = 'nav-dropdown-css';
    style.textContent = ''
      + '.nav-more { position:relative; }'
      + '.nav-more-btn { font-family:"Raleway",sans-serif; font-size:.72rem; font-weight:600; letter-spacing:.07em; text-transform:uppercase; color:rgba(242,240,239,.72); text-decoration:none; padding:.45rem .75rem; border-radius:3px; transition:color .2s,background .2s; cursor:pointer; background:none; border:none; display:flex; align-items:center; gap:.3rem; }'
      + '.nav-more-btn:hover { color:#f2f0ef; background:rgba(255,255,255,.08); }'
      + '.nav-more-btn svg { width:14px; height:14px; fill:currentColor; transition:transform .2s; }'
      + '.nav-more.open .nav-more-btn svg { transform:rotate(180deg); }'
      + '.nav-dropdown { display:none; position:absolute; right:0; top:100%; margin-top:.35rem; background:var(--wood-dark,#5c1a1a); border-radius:6px; box-shadow:0 8px 24px rgba(0,0,0,.35); min-width:200px; padding:.4rem 0; z-index:200; list-style:none; }'
      + '.nav-more.open .nav-dropdown { display:block; }'
      + '.nav-dropdown li a { display:block; padding:.55rem 1.2rem; font-family:"Raleway",sans-serif; font-size:.75rem; font-weight:600; letter-spacing:.05em; text-transform:uppercase; color:rgba(242,240,239,.75); text-decoration:none; transition:background .15s,color .15s; white-space:nowrap; }'
      + '.nav-dropdown li a:hover { background:rgba(255,255,255,.1); color:#f2f0ef; }'
      + '.nav-dropdown li a.nav-active { background:rgba(255,255,255,.15); color:#f2f0ef; font-weight:700; }'
      ;
    document.head.appendChild(style);
  }

  function buildBarLinks(items) {
    var page = currentPage();
    var html = '';
    items.forEach(function (it) {
      var full = BASE + it.href;
      var label = (it.emoji ? it.emoji + ' ' : '') + it.label;
      var active = (it.href === page) ? ' class="nav-active"' : '';
      html += '<li><a href="' + full + '"' + active + '>' + label + '</a></li>\n';
    });
    return html;
  }

  function buildDropdown(items) {
    var page = currentPage();
    var ddHtml = '';
    items.forEach(function (it) {
      var full = BASE + it.href;
      var label = (it.emoji ? it.emoji + ' ' : '') + it.label;
      var active = (it.href === page) ? ' class="nav-active"' : '';
      ddHtml += '<li><a href="' + full + '"' + active + '>' + label + '</a></li>\n';
    });
    // Check if the active page is in the dropdown
    var hasActive = items.some(function(it) { return it.href === page; });
    var btnClass = hasActive ? ' style="color:#f2f0ef;"' : '';
    return '<li class="nav-more">'
      + '<button class="nav-more-btn"' + btnClass + ' onclick="this.parentElement.classList.toggle(\'open\')" aria-expanded="false" aria-label="Plus">'
      + 'Plus <svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5z"/></svg>'
      + '</button>'
      + '<ul class="nav-dropdown">' + ddHtml + '</ul>'
      + '</li>';
  }

  function buildFooterLinks(items) {
    var html = '';
    items.forEach(function (it) {
      var full = BASE + it.href;
      var label = (it.emoji ? it.emoji + ' ' : '') + it.label;
      html += '<li><a href="' + full + '">' + label + '</a></li>\n';
    });
    return html;
  }

  function inject(items) {
    // Séparer barre / menu
    var barItems = [];
    var menuItems = [];
    items.forEach(function (it) {
      if (it.masque) return;
      if (it.position === 'menu') menuItems.push(it);
      else barItems.push(it);
    });

    injectCSS();

    // Navbar
    var navUl = document.querySelector('nav .nav-links');
    if (navUl) {
      var html = buildBarLinks(barItems);
      if (menuItems.length) html += buildDropdown(menuItems);
      navUl.innerHTML = html;
    }

    // Footer nav — tous les liens, à plat
    var footerUls = document.querySelectorAll('.f-links');
    footerUls.forEach(function (ul) {
      var prev = ul.previousElementSibling;
      if (prev && prev.textContent.trim().toLowerCase().indexOf('navigation') !== -1) {
        ul.innerHTML = buildFooterLinks(barItems.concat(menuItems));
      }
    });

    // Fermer le dropdown si on clique ailleurs
    document.addEventListener('click', function (e) {
      var openMenu = document.querySelector('.nav-more.open');
      if (openMenu && !openMenu.contains(e.target)) {
        openMenu.classList.remove('open');
      }
    });
  }

  // Charger nav.json
  var url = 'nav.json?v=' + Math.floor(Date.now() / 60000);
  fetch(url)
    .then(function (r) { return r.json(); })
    .then(function (items) { inject(items); })
    .catch(function () {});
})();
