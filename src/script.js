/* Behaviour only: all content lives in index.html and is readable without this file. */
(function(){
  'use strict';
  document.documentElement.classList.add('ready');

  /* ---------- WEB FONTS ---------- */
  var fonts = document.getElementById('fonts');
  var useFonts = function(){ fonts.media = 'all'; };
  if(fonts.sheet) useFonts(); else fonts.addEventListener('load', useFonts);

  /* ---------- NAV: scroll state ---------- */
  var nav = document.getElementById('nav');
  var onScrollNav = function(){ nav.classList.toggle('is-scrolled', window.scrollY > 10); };
  document.addEventListener('scroll', onScrollNav, { passive:true });
  onScrollNav();

  /* ---------- MOBILE MENU ---------- */
  var navToggle = document.getElementById('navToggle');
  var mobilePanel = document.getElementById('mobilePanel');
  var behindMenu = document.querySelectorAll('main, footer');

  function setMenu(open){
    mobilePanel.classList.toggle('is-open', open);
    navToggle.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', navToggle.getAttribute(open ? 'data-label-close' : 'data-label-open'));
    document.body.style.overflow = open ? 'hidden' : '';
    behindMenu.forEach(function(el){ el.inert = open; });
    if(open) mobilePanel.querySelector('a').focus({ preventScroll:true });
  }
  function menuIsOpen(){ return mobilePanel.classList.contains('is-open'); }

  navToggle.addEventListener('click', function(){ setMenu(!menuIsOpen()); });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && menuIsOpen()){ setMenu(false); navToggle.focus(); }
  });
  document.querySelectorAll('a[data-nav], .logo').forEach(function(link){
    link.addEventListener('click', function(){ if(menuIsOpen()) setMenu(false); });
  });
  window.matchMedia('(min-width: 981px)').addEventListener('change', function(e){
    if(e.matches && menuIsOpen()) setMenu(false);
  });

  /* ---------- ACTIVE NAV LINK ---------- */
  var navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  if('IntersectionObserver' in window){
    var navObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(!entry.isIntersecting) return;
        navAnchors.forEach(function(a){
          var on = a.getAttribute('href') === '#' + entry.target.id;
          a.classList.toggle('is-active', on);
          if(on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    ['top','projects','about','skills','journey','certificates','contact'].forEach(function(id){
      navObserver.observe(document.getElementById(id));
    });
  }

  /* ---------- PROJECT FILTER ---------- */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var cards = document.querySelectorAll('#projectGrid [data-category]');
  var filterCount = document.getElementById('filterCount');
  filterBtns.forEach(function(btn){
    btn.addEventListener('click', function(){
      var wanted = btn.getAttribute('data-filter');
      var visible = 0;
      filterBtns.forEach(function(b){
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      cards.forEach(function(card){
        var match = wanted === 'all' || card.getAttribute('data-category') === wanted;
        card.classList.toggle('is-filtered-out', !match);
        if(match) visible++;
        else card.querySelectorAll('video').forEach(function(v){ v.pause(); });
      });
      filterCount.textContent = filterCount.getAttribute('data-template')
        .replace('{shown}', visible).replace('{total}', cards.length);
    });
  });
})();
