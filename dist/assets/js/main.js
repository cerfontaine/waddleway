/* WaddleWay : traces de pas, « Jouer au hasard », sommaire des articles
   et un pingouin qui a d'autres projets.
   Tout est décoratif ou optionnel : sans JavaScript, les pages restent complètes. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  /* ---------- Année du pied de page ---------- */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Jouer au hasard ---------- */
  function setupRandom() {
    var games = Array.prototype.map.call(
      document.querySelectorAll("[data-game]"),
      function (a) { return { name: a.getAttribute("data-game"), url: a.href }; }
    );
    each(document.querySelectorAll("[data-random]"), function (btn) {
      var label = btn.textContent;
      btn.addEventListener("click", function (event) {
        if (!games.length) return;
        event.preventDefault();
        var pick = games[Math.floor(Math.random() * games.length)];
        btn.textContent = "Direction " + pick.name + "…";
        btn.classList.add("is-going");
        window.setTimeout(function () { window.location.href = pick.url; }, reduceMotion ? 150 : 650);
      });
      // Retour arrière depuis un jeu : on remet le bouton dans son état initial
      window.addEventListener("pageshow", function () {
        btn.textContent = label;
        btn.classList.remove("is-going");
      });
    });
  }

  /* ---------- Sommaire des articles : ouvert sur grand écran ---------- */
  function setupToc() {
    var toc = document.querySelector("[data-toc]");
    if (!toc) return;
    var wide = window.matchMedia("(min-width: 1000px)");
    var sync = function () { toc.open = wide.matches; };
    sync();
    if (wide.addEventListener) wide.addEventListener("change", sync);
  }

  /* ---------- Traces de pas ---------- */
  function setupTrails() {
    var trails = document.querySelectorAll("[data-trail]");
    if (!trails.length) return;

    var STEP = 40;      // distance entre deux pas, en pixels
    var SIDE = 7;       // écart gauche / droite
    var SAMPLES = 120;  // précision de la courbe

    function bezier(P, t) {
      var u = 1 - t;
      var a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      return [
        a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0],
        a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]
      ];
    }

    function draw(trail) {
      trail.textContent = "";
      var w = trail.clientWidth, h = trail.clientHeight;
      if (!w || !h) return;

      // Sur petit écran, le chemin serpente moins
      var squeeze = w < 640 ? 0.55 : 1;
      var x = function (v) { return (0.5 + (parseFloat(v) - 0.5) * squeeze) * w; };
      var x0 = x(trail.getAttribute("data-from")), x1 = x(trail.getAttribute("data-to"));
      var P = [[x0, 0], [x0, h * 0.62], [x1, h * 0.38], [x1, h]];

      // Table de longueurs cumulées pour espacer les pas régulièrement
      var pts = [bezier(P, 0)], acc = [0];
      for (var i = 1; i <= SAMPLES; i++) {
        var p = bezier(P, i / SAMPLES);
        acc.push(acc[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]));
        pts.push(p);
      }
      var length = acc[SAMPLES];
      var count = Math.max(3, Math.floor(length / STEP));
      var frag = document.createDocumentFragment();
      var j = 0;

      for (var k = 0; k < count; k++) {
        var s = (k + 0.5) * length / count;
        while (j < SAMPLES - 1 && acc[j + 1] < s) j++;
        var seg = acc[j + 1] - acc[j] || 1;
        var f = (s - acc[j]) / seg;
        var dx = pts[j + 1][0] - pts[j][0], dy = pts[j + 1][1] - pts[j][1];
        var foot = document.createElement("span");
        foot.className = "foot";
        foot.style.left = (pts[j][0] + dx * f).toFixed(1) + "px";
        foot.style.top = (pts[j][1] + dy * f).toFixed(1) + "px";
        // Le talon pointe dans le sens de la marche : la trace se lit comme une flèche vers le bas
        foot.style.setProperty("--a", (Math.atan2(dy, dx) * 180 / Math.PI - 90).toFixed(1) + "deg");
        foot.style.setProperty("--side", (k % 2 ? SIDE : -SIDE) + "px");
        foot.style.setProperty("--d", k * 85 + "ms");
        frag.appendChild(foot);
      }
      trail.appendChild(frag);
    }

    var drawAll = function () { each(trails, draw); };
    drawAll();

    // Les pas apparaissent un à un quand le chemin entre dans l'écran
    if (reduceMotion || !("IntersectionObserver" in window)) {
      each(trails, function (t) { t.classList.add("is-walking"); });
    } else {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-walking");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      each(trails, function (t) { observer.observe(t); });
    }

    // Redessine si la largeur change (pas lors du simple défilement mobile)
    var lastWidth = window.innerWidth, timer;
    window.addEventListener("resize", function () {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      window.clearTimeout(timer);
      timer = window.setTimeout(drawAll, 150);
    });
  }

  /* ---------- Easter egg ---------- */
  // Certains pingouins préfèrent les montagnes.
  // Déclencheurs : cliquer 5 fois sur le pingouin de l'accueil, ou taper « why » (ou « pourquoi »).
  function setupWhy() {
    var DESTINATION = "https://why.waddleway.com/";
    var stage = document.querySelector("[data-penguin-stage]");
    var penguin = stage && stage.querySelector(".penguin");
    var whisper = stage && stage.querySelector(".hero__whisper");
    var leaving = false;

    function leave() {
      if (leaving) return;
      leaving = true;

      if (!stage) { window.location.href = DESTINATION; return; }

      var start = function () {
        stage.classList.remove("is-poked");
        stage.classList.add("is-leaving");
        if (whisper) whisper.textContent = "Mais… pourquoi ?";
        window.setTimeout(function () { window.location.href = DESTINATION; }, reduceMotion ? 1200 : 4300);
      };

      // Si le pingouin n'est pas à l'écran, on remonte d'abord le voir partir
      var box = stage.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) {
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        window.setTimeout(start, reduceMotion ? 0 : 700);
      } else {
        start();
      }
    }

    // Cinq petits coups sur le pingouin
    if (penguin) {
      var pokes = 0, pokeTimer;
      penguin.addEventListener("click", function () {
        if (leaving) return;
        pokes++;
        window.clearTimeout(pokeTimer);
        pokeTimer = window.setTimeout(function () { pokes = 0; }, 1600);
        if (pokes >= 5) { leave(); return; }
        stage.classList.remove("is-poked");
        void stage.offsetWidth; // relance l'animation du saut
        stage.classList.add("is-poked");
      });
    }

    // Taper « why » ou « pourquoi » n'importe où sur la page
    var typed = "";
    document.addEventListener("keydown", function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || !e.key || e.key.length !== 1) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      typed = (typed + e.key.toLowerCase()).slice(-8);
      if (/why$|pourquoi$/.test(typed)) { typed = ""; leave(); }
    });

    // Retour arrière depuis why.waddleway.com : le pingouin est revenu
    window.addEventListener("pageshow", function (e) {
      if (!e.persisted) return;
      leaving = false;
      if (stage) stage.classList.remove("is-leaving", "is-poked");
      if (whisper) whisper.textContent = "";
    });

    if (window.console && console.info) {
      console.info("%cCertains pingouins préfèrent les montagnes.", "font: 600 14px sans-serif; color: #23203F");
    }
  }

  setupRandom();
  setupToc();
  setupTrails();
  setupWhy();
})();
