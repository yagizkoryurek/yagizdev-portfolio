/* Behaviour only: all content lives in index.html and is readable without this file. */
(function(){
  'use strict';
  var root = document.documentElement;
  root.classList.add('ready');

  /* ---------- WEB FONTS ---------- */
  var fonts = document.getElementById('fonts');
  var useFonts = function(){ fonts.media = 'all'; };
  if(fonts.sheet) useFonts(); else fonts.addEventListener('load', useFonts);

  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduceMotion = motionQuery.matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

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
    ['top','about','skills','journey','projects','certificates','contact'].forEach(function(id){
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

  /* ---------- ONE-TIME SCROLL EFFECTS: reveals, journey line ---------- */
  function once(selector, className){
    var els = document.querySelectorAll(selector);
    if(!('IntersectionObserver' in window) || reduceMotion){
      els.forEach(function(el){ el.classList.add(className); });
      return;
    }
    var observer = new IntersectionObserver(function(entries, obs){
      entries.forEach(function(entry){
        if(!entry.isIntersecting) return;
        entry.target.classList.add(className);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function(el){ observer.observe(el); });
  }
  once('.reveal:not(.is-in)', 'is-in');
  once('.journey-log', 'is-drawn');

  /* ---------- CUSTOM CURSOR: amber dot with a trailing ring ----------
     Mouse only, never with reduced motion. The system cursor is hidden only once
     the replacement is on screen. Frames run only while the ring is catching up. */
  var dot = document.querySelector('.cursor-dot');
  var ring = document.querySelector('.cursor-ring');
  var mx = 0, my = 0, rx = 0, ry = 0, ringFrame = 0;
  function showCursor(on){
    dot.hidden = ring.hidden = !on;
    document.body.classList.toggle('has-cursor', on);
  }
  function moveRing(){
    rx += (mx-rx)*0.16; ry += (my-ry)*0.16;
    ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
    ringFrame = (Math.abs(mx-rx) > 0.1 || Math.abs(my-ry) > 0.1) ? requestAnimationFrame(moveRing) : 0;
  }
  if(fine){
    window.addEventListener('mousemove', function(e){
      if(reduceMotion) return;
      mx = e.clientX; my = e.clientY;
      if(dot.hidden){ rx = mx; ry = my; showCursor(true); moveRing(); }
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px) translate(-50%,-50%)';
      if(!ringFrame) ringFrame = requestAnimationFrame(moveRing);
    }, { passive:true });
    document.documentElement.addEventListener('mouseleave', function(){ showCursor(false); });
    document.addEventListener('mouseover', function(e){
      ring.classList.toggle('is-active', !!e.target.closest('a, button, .card-featured, .card-project, .cert-card, .hero-shots img'));
    });
  }

  /* ---------- MAGNETIC BUTTONS ---------- */
  if(fine){
    document.querySelectorAll('.btn, .nav-cta, .social-btn').forEach(function(el){
      el.addEventListener('mousemove', function(e){
        if(reduceMotion) return;
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width/2;
        var y = e.clientY - r.top - r.height/2;
        el.style.transform = 'translate(' + (x*0.18) + 'px,' + (y*0.35) + 'px)';
      });
      el.addEventListener('mouseleave', function(){ el.style.transform = ''; });
    });
  }

  /* ---------- HERO CANVAS: parallax grid + scan line ----------
     Runs at ~30 fps, only while the hero is on screen and the tab is visible.
     With reduced motion it draws one still frame. */
  var canvas = document.getElementById('hero-canvas');
  var ctx = canvas.getContext('2d');
  var heroSection = document.querySelector('.hero');
  var hudCoords = document.getElementById('hudCoords');
  var W, H, DPR = Math.min(window.devicePixelRatio || 1, 2);
  var mouseX = 0.5, mouseY = 0.5, targetX = 0.5, targetY = 0.5;
  var scanY = 0, spacing = 46, frame = 0, last = 0, heroVisible = true;

  function paint(){
    var offsetX = (mouseX - 0.5) * 26;
    var offsetY = (mouseY - 0.5) * 26;
    ctx.clearRect(0,0,W,H);

    ctx.fillStyle = 'rgba(255,255,255,0.055)';
    ctx.beginPath();
    var cols = Math.ceil(W/spacing)+2, rows = Math.ceil(H/spacing)+2;
    for(var i=-1;i<cols;i++){
      for(var j=-1;j<rows;j++){
        var x = i*spacing + offsetX*0.4 + spacing/2;
        var y = j*spacing + offsetY*0.4 + spacing/2;
        ctx.moveTo(x+1.1,y);
        ctx.arc(x,y,1.1,0,Math.PI*2);
      }
    }
    ctx.fill();

    var gx = mouseX*W, gy = mouseY*H;
    var grad = ctx.createRadialGradient(gx,gy,0,gx,gy,220);
    grad.addColorStop(0,'rgba(255,180,84,0.10)');
    grad.addColorStop(1,'rgba(255,180,84,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0,0,W,H);

    if(!reduceMotion){
      var scanGrad = ctx.createLinearGradient(0,scanY-40,0,scanY+40);
      scanGrad.addColorStop(0,'rgba(94,234,212,0)');
      scanGrad.addColorStop(0.5,'rgba(94,234,212,0.10)');
      scanGrad.addColorStop(1,'rgba(94,234,212,0)');
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0,scanY-40,W,80);
    }
  }

  function tick(now){
    frame = requestAnimationFrame(tick);
    if(now - last < 32) return;
    last = now;
    mouseX += (targetX - mouseX) * 0.1;
    mouseY += (targetY - mouseY) * 0.1;
    scanY += 1.1;
    if(scanY > H+80) scanY = -80;
    paint();
    if(hudCoords) hudCoords.textContent = 'X ' + mouseX.toFixed(3) + ' · Y ' + mouseY.toFixed(3);
  }

  function updateLoop(){
    var run = heroVisible && !document.hidden && !reduceMotion;
    if(run && !frame) frame = requestAnimationFrame(tick);
    if(!run && frame){ cancelAnimationFrame(frame); frame = 0; }
  }

  function resize(){
    var rect = heroSection.getBoundingClientRect();
    W = rect.width; H = rect.height;
    canvas.width = W * DPR; canvas.height = H * DPR;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(DPR,0,0,DPR,0,0);
    paint();
  }

  resize();
  window.addEventListener('resize', resize);
  heroSection.addEventListener('mousemove', function(e){
    var rect = heroSection.getBoundingClientRect();
    targetX = (e.clientX - rect.left) / rect.width;
    targetY = (e.clientY - rect.top) / rect.height;
  }, { passive:true });
  document.addEventListener('visibilitychange', updateLoop);
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(entries){
      heroVisible = entries[0].isIntersecting;
      updateLoop();
    }, { rootMargin: '-' + (nav.offsetHeight + 1) + 'px 0px 0px 0px' }).observe(heroSection);   // behind the header is not visible
  }
  updateLoop();

  motionQuery.addEventListener('change', function(e){
    reduceMotion = e.matches;
    if(reduceMotion) showCursor(false);
    if(reduceMotion){ mouseX = mouseY = targetX = targetY = 0.5; }
    updateLoop();
    paint();
  });
})();
