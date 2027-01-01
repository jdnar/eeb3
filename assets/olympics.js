// EEB3 ICT — ICT Olympics mini logic games (original, Bebras-style).
// Source: ~/workspace/python-course-site-inspect/ict_olympics.js
// Copied to assets/olympics.js by make_ict_olympics.py; edit the source.
// Score is stored only in the student's browser (localStorage).
(function () {
  'use strict';
  var lang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  if (['en', 'fr', 'es'].indexOf(lang) < 0) lang = 'en';

  var UI = {
    en: { level1: 'Level 1', level2: 'Challenge', hint: 'Hint', giveup: 'Show solution',
      reset: 'Restart', check: 'Check', correct: 'Correct! Well done. 🏅',
      wrong: 'Not yet — try again.', solved: 'Solved ✓', score: 'Your ICT Olympics score',
      points: 'points', round: 'Round', of: 'of', moves: 'Moves', weighs: 'Weighings left',
      weigh: 'Weigh', accuse: 'Accuse a coin', weighMode: 'Place coins',
      leftHeavy: 'Left side is heavier.', rightHeavy: 'Right side is heavier.',
      balanced: 'The balance is level.', run: 'Run ▶', clear: 'Clear', undo: 'Undo',
      program: 'Your program:', start: 'Start', goal: 'Goal', blocked: 'Blocked',
      guess: 'Guess', clearGuess: 'Clear guess', place: 'right place',
      digit: 'right digit, wrong place', noMore: 'No guesses left — restart or show the solution.',
      tooMany: 'Too many moves — restart and find a shorter path.',
      crash: 'Crash! The robot hit a wall or left the maze.',
      notGoal: 'The robot stopped before the star. Add or change moves.',
      coin: 'Coin', light: 'Light', on: 'on', off: 'off', switchBtn: 'Switch',
      orderNext: 'Click who finished in position', backspace: '⌫' },
    fr: { level1: 'Niveau 1', level2: 'Défi', hint: 'Indice', giveup: 'Voir la solution',
      reset: 'Recommencer', check: 'Vérifier', correct: 'Correct ! Bravo. 🏅',
      wrong: 'Pas encore — réessaie.', solved: 'Résolu ✓', score: 'Ton score aux Olympiades ICT',
      points: 'points', round: 'Manche', of: 'sur', moves: 'Déplacements', weighs: 'Pesées restantes',
      weigh: 'Peser', accuse: 'Accuser une pièce', weighMode: 'Placer les pièces',
      leftHeavy: 'Le côté gauche est plus lourd.', rightHeavy: 'Le côté droit est plus lourd.',
      balanced: 'La balance est équilibrée.', run: 'Exécuter ▶', clear: 'Effacer', undo: 'Annuler',
      program: 'Ton programme :', start: 'Départ', goal: 'Arrivée', blocked: 'Bloqué',
      guess: 'Essai', clearGuess: 'Effacer', place: 'bonne place',
      digit: 'bon chiffre, mauvaise place', noMore: 'Plus d\u2019essais — recommence ou regarde la solution.',
      tooMany: 'Trop de déplacements — recommence et trouve un chemin plus court.',
      crash: 'Crash ! Le robot a heurté un mur ou est sorti du labyrinthe.',
      notGoal: 'Le robot s\u2019est arrêté avant l\u2019étoile. Ajoute ou change des déplacements.',
      coin: 'Pièce', light: 'Lampe', on: 'allumée', off: 'éteinte', switchBtn: 'Interrupteur',
      orderNext: 'Clique qui a fini à la position', backspace: '⌫' },
    es: { level1: 'Nivel 1', level2: 'Reto', hint: 'Pista', giveup: 'Ver la solución',
      reset: 'Reiniciar', check: 'Comprobar', correct: '¡Correcto! Muy bien. 🏅',
      wrong: 'Todavía no: inténtalo otra vez.', solved: 'Resuelto ✓', score: 'Tu puntuación en las Olimpiadas ICT',
      points: 'puntos', round: 'Ronda', of: 'de', moves: 'Movimientos', weighs: 'Pesadas restantes',
      weigh: 'Pesar', accuse: 'Acusar una moneda', weighMode: 'Colocar monedas',
      leftHeavy: 'El lado izquierdo pesa más.', rightHeavy: 'El lado derecho pesa más.',
      balanced: 'La balanza está equilibrada.', run: 'Ejecutar ▶', clear: 'Borrar', undo: 'Deshacer',
      program: 'Tu programa:', start: 'Salida', goal: 'Meta', blocked: 'Bloqueado',
      guess: 'Intento', clearGuess: 'Borrar', place: 'en su sitio',
      digit: 'dígito correcto, sitio equivocado', noMore: 'Sin intentos: reinicia o mira la solución.',
      tooMany: 'Demasiados movimientos: reinicia y busca un camino más corto.',
      crash: '¡Choque! El robot tocó una pared o salió del laberinto.',
      notGoal: 'El robot paró antes de la estrella. Añade o cambia movimientos.',
      coin: 'Moneda', light: 'Luz', on: 'encendida', off: 'apagada', switchBtn: 'Interruptor',
      orderNext: 'Haz clic en quién quedó en la posición', backspace: '⌫' }
  }[lang];

  function subjectKey() {
    var p = window.location.pathname;
    var i = p.indexOf('/ict-olympics/');
    return i >= 0 ? p.slice(0, i + 14) : p;
  }
  function loadScore() {
    try { return JSON.parse(localStorage.getItem('eeb3-olympics-v1') || '{}'); }
    catch (e) { return {}; }
  }
  function saveScore(data) {
    try { localStorage.setItem('eeb3-olympics-v1', JSON.stringify(data)); } catch (e) {}
  }
  function totalScore() {
    var all = loadScore(), mine = all[subjectKey()] || {}, t = 0;
    Object.keys(mine).forEach(function (k) { t += mine[k]; });
    return t;
  }
  function refreshScore() {
    var els = document.querySelectorAll('.olym-score');
    var total = totalScore();
    for (var i = 0; i < els.length; i++) {
      els[i].innerHTML = '';
      var medal = document.createElement('img');
      medal.src = 'images/medal.svg'; medal.alt = '';
      els[i].appendChild(medal);
      els[i].appendChild(el('span', '', UI.score + ': ' + total +
        ' / 180 ' + UI.points));
      var bar = el('span', 'olym-progress');
      var fill = el('span', '');
      fill.style.width = Math.round(total / 180 * 100) + '%';
      bar.appendChild(fill);
      els[i].appendChild(bar);
    }
  }
  function award(game, level) {
    var all = loadScore(), key = subjectKey();
    all[key] = all[key] || {};
    all[key][game + '-' + level] = level === 2 ? 10 : 10;
    saveScore(all); refreshScore();
  }
  function isSolved(game, level) {
    var mine = loadScore()[subjectKey()] || {};
    return !!mine[game + '-' + level];
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function btn(text, cls, fn) {
    var b = el('button', 'olym-btn' + (cls ? ' ' + cls : ''), text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }

  // ---- Game definitions -------------------------------------------------
  // Each game: hint/solution per level per language, build(board, ctx).
  // ctx: {level, win(), feedback(msg, ok)}
  var GAMES = {};

  GAMES.pattern = {
    hint: { 1: { en: 'Say the pattern out loud: triangle, circle, triangle, circle…',
                 fr: 'Dis le motif à voix haute : triangle, cercle, triangle, cercle…',
                 es: 'Di el patrón en voz alta: triángulo, círculo, triángulo, círculo…' },
            2: { en: 'Look at the jumps: +4, +6, +8, +10…',
                 fr: 'Regarde les écarts : +4, +6, +8, +10…',
                 es: 'Mira los saltos: +4, +6, +8, +10…' } },
    solution: { 1: { en: '▲ ● ▲ ● ▲ ● — the two shapes take turns. Then ★ ★ ☆ repeats, and 5, 10, 15, 20 counts in fives.',
                     fr: '▲ ● ▲ ● ▲ ● — les deux formes alternent. Puis ★ ★ ☆ se répète, et 5, 10, 15, 20 compte de cinq en cinq.',
                     es: '▲ ● ▲ ● ▲ ●: las dos formas se turnan. Después ★ ★ ☆ se repite, y 5, 10, 15, 20 cuenta de cinco en cinco.' },
                2: { en: '2, 6, 12, 20, 30, 42: the jumps grow by 2 each time (+4, +6, +8, +10, +12). Then ×2, ×3, ×2, ×3 gives 144, and the squares 1, 4, 9, 16, 25 continue with 36.',
                     fr: '2, 6, 12, 20, 30, 42 : les écarts grandissent de 2 (+4, +6, +8, +10, +12). Puis ×2, ×3, ×2, ×3 donne 144, et les carrés 1, 4, 9, 16, 25 continuent avec 36.',
                     es: '2, 6, 12, 20, 30, 42: los saltos crecen de 2 en 2 (+4, +6, +8, +10, +12). Después ×2, ×3, ×2, ×3 da 144, y los cuadrados 1, 4, 9, 16, 25 siguen con 36.' } },
    build: function (board, ctx) {
      var rounds = ctx.level === 1 ? [
        { seq: '▲ ● ▲ ● ▲ ?', opts: ['▲', '●', '★', '■'], ok: 1 },
        { seq: '★ ★ ☆ ★ ★ ?', opts: ['★', '☆', '●', '▲'], ok: 1 },
        { seq: '5, 10, 15, 20, ?', opts: ['21', '24', '25', '30'], ok: 2 }
      ] : [
        { seq: '2, 6, 12, 20, 30, ?', opts: ['36', '40', '42', '44'], ok: 2 },
        { seq: '3, 6, 18, 36, 108, ?', opts: ['144', '216', '324', '111'], ok: 1 },
        { seq: '1, 4, 9, 16, 25, ?', opts: ['30', '35', '36', '49'], ok: 2 }
      ];
      var r = 0;
      function show() {
        board.innerHTML = '';
        board.appendChild(el('p', 'olym-status',
          UI.round + ' ' + (r + 1) + ' ' + UI.of + ' ' + rounds.length));
        var seqEl = el('p', 'olym-big', '');
        rounds[r].seq.split(' ').forEach(function (tok) {
          var colours = { '▲': '#2563eb', '●': '#dc2626', '★': '#d97706',
                          '☆': '#d97706', '■': '#16a34a', '?': '#7c3aed' };
          var span = el('span', '', tok + ' ');
          if (colours[tok]) span.style.color = colours[tok];
          seqEl.appendChild(span);
        });
        board.appendChild(seqEl);
        var row = el('div', 'olym-row');
        rounds[r].opts.forEach(function (o, i) {
          row.appendChild(btn(o, 'olym-opt', function () {
            if (i === rounds[r].ok) {
              r++;
              if (r >= rounds.length) ctx.win();
              else { ctx.feedback(UI.correct, true); show(); }
            } else ctx.feedback(UI.wrong, false);
          }));
        });
        board.appendChild(row);
      }
      show();
    }
  };

  GAMES.order = {
    hint: { 1: { en: 'Start with who must be first: only one runner is before everybody else in the clues.',
                 fr: 'Commence par qui doit être premier : un seul coureur est avant tous les autres dans les indices.',
                 es: 'Empieza por quién debe ser primero: solo un corredor va antes que todos en las pistas.' },
            2: { en: 'One runner is exactly in the middle. Build outwards from there.',
                 fr: 'Un coureur est exactement au milieu. Construis à partir de là.',
                 es: 'Un corredor está justo en el medio. Construye desde ahí.' } },
    solution: { 1: { en: 'Order: Ben, Dan, Ana, Cara. Ben is before Dan, Dan before Ana, and Cara is after Ana.',
                     fr: 'Ordre : Ben, Dan, Ana, Cara. Ben est avant Dan, Dan avant Ana, et Cara après Ana.',
                     es: 'Orden: Ben, Dan, Ana, Cara. Ben va antes que Dan, Dan antes que Ana y Cara después de Ana.' },
                2: { en: 'Order: Eli, Cara, Ana, Dan, Ben. Ana is in the middle, Eli and Cara come before her (Eli first), and Dan then Ben come after her.',
                     fr: 'Ordre : Eli, Cara, Ana, Dan, Ben. Ana est au milieu, Eli et Cara sont avant elle (Eli premier), et Dan puis Ben après elle.',
                     es: 'Orden: Eli, Cara, Ana, Dan, Ben. Ana está en el medio, Eli y Cara van antes (Eli primero), y Dan y después Ben van tras ella.' } },
    build: function (board, ctx) {
      var data = ctx.level === 1 ? {
        names: ['Ana', 'Ben', 'Cara', 'Dan'], answer: ['Ben', 'Dan', 'Ana', 'Cara'],
        clues: { en: ['Ben finished before Dan.', 'Dan finished before Ana.', 'Cara finished after Ana.'],
                 fr: ['Ben a fini avant Dan.', 'Dan a fini avant Ana.', 'Cara a fini après Ana.'],
                 es: ['Ben llegó antes que Dan.', 'Dan llegó antes que Ana.', 'Cara llegó después de Ana.'] }
      } : {
        names: ['Ana', 'Ben', 'Cara', 'Dan', 'Eli'],
        answer: ['Eli', 'Cara', 'Ana', 'Dan', 'Ben'],
        clues: { en: ['Ana finished exactly in the middle.', 'Eli finished before Cara.', 'Cara finished before Ana.', 'Dan finished after Ana.', 'Ben finished after Dan.'],
                 fr: ['Ana a fini exactement au milieu.', 'Eli a fini avant Cara.', 'Cara a fini avant Ana.', 'Dan a fini après Ana.', 'Ben a fini après Dan.'],
                 es: ['Ana llegó justo en el medio.', 'Eli llegó antes que Cara.', 'Cara llegó antes que Ana.', 'Dan llegó después de Ana.', 'Ben llegó después de Dan.'] }
      };
      var picked = [];
      var list = el('ul', 'olym-clues');
      data.clues[lang].forEach(function (c) { list.appendChild(el('li', '', c)); });
      board.appendChild(list);
      var status = el('p', 'olym-status', '');
      var row = el('div', 'olym-row');
      var chosen = el('p', 'olym-big', '—');
      function refresh() {
        status.textContent = UI.orderNext + ' ' + (picked.length + 1) + '.';
        chosen.textContent = picked.length ? picked.join(' → ') : '—';
        Array.prototype.forEach.call(row.children, function (b) {
          b.disabled = picked.indexOf(b.textContent.replace('🏃 ', '')) >= 0;
        });
      }
      data.names.forEach(function (n) {
        row.appendChild(btn('🏃 ' + n, 'olym-opt olymp-runner', function () {
          picked.push(n); refresh();
          if (picked.length === data.answer.length) {
            if (picked.join() === data.answer.join()) ctx.win();
            else { ctx.feedback(UI.wrong, false); picked = []; refresh(); }
          }
        }));
      });
      board.appendChild(status); board.appendChild(row); board.appendChild(chosen);
      refresh();
    }
  };

  GAMES.graph = {
    hint: { 1: { en: 'Go down first, then across the bottom row.',
                 fr: 'Descends d\u2019abord, puis traverse la rangée du bas.',
                 es: 'Baja primero y luego cruza por la fila de abajo.' },
            2: { en: 'The only way through is the middle column, then along the bottom.',
                 fr: 'Le seul passage est la colonne du milieu, puis le bas.',
                 es: 'El único paso es la columna del medio y luego por abajo.' } },
    solution: { 1: { en: 'Down, right, down, right, right reaches the goal in 5 moves.',
                     fr: 'Bas, droite, bas, droite, droite atteint l\u2019arrivée en 5 déplacements.',
                     es: 'Abajo, derecha, abajo, derecha, derecha llega a la meta en 5 movimientos.' },
                2: { en: 'Right, down, down, right, down, right, right reaches the goal in 7 moves.',
                     fr: 'Droite, bas, bas, droite, bas, droite, droite atteint l\u2019arrivée en 7 déplacements.',
                     es: 'Derecha, abajo, abajo, derecha, abajo, derecha, derecha llega a la meta en 7 movimientos.' } },
    build: function (board, ctx) {
      var grid = ctx.level === 1
        ? ['S.#.', '..#.', '#..G'] : ['S.#..', '#.#.#', '...#.', '.#..G'];
      var limit = ctx.level === 1 ? 7 : 9;
      var pos = [0, 0], moves = 0, trail = { '0,0': true };
      var status = el('p', 'olym-status', '');
      var table = el('div', 'olym-grid');
      table.style.gridTemplateColumns = 'repeat(' + grid[0].length + ', 52px)';
      function draw() {
        table.innerHTML = '';
        grid.forEach(function (rowStr, r) {
          rowStr.split('').forEach(function (cell, c) {
            var label = cell === '#' ? '✕' : cell === 'S' ? 'S' : cell === 'G' ? '★' : '·';
            var b = btn(label, 'olym-cell' + (cell === '#' ? ' blocked' : '') +
              (cell === 'G' ? ' goal' : '') +
              (trail[r + ',' + c] ? ' trail' : '') +
              (pos[0] === r && pos[1] === c ? ' here' : ''), function () {
              if (cell === '#') return;
              if (Math.abs(r - pos[0]) + Math.abs(c - pos[1]) !== 1) return;
              pos = [r, c]; moves++; trail[r + ',' + c] = true; draw();
              if (cell === 'G') {
                if (moves <= limit) ctx.win();
                else ctx.feedback(UI.tooMany, false);
              }
            });
            b.setAttribute('aria-label', (cell === '#' ? UI.blocked :
              cell === 'S' ? UI.start : cell === 'G' ? UI.goal : '') +
              ' ' + (r + 1) + ',' + (c + 1));
            table.appendChild(b);
          });
        });
        status.textContent = UI.moves + ': ' + moves + ' / ' + limit;
      }
      board.appendChild(status); board.appendChild(table); draw();
    }
  };

  GAMES.switches = {
    hint: { 1: { en: 'Pressing the middle switch changes all three lights.',
                 fr: 'L\u2019interrupteur du milieu change les trois lampes.',
                 es: 'El interruptor del medio cambia las tres luces.' },
            2: { en: 'Work from the left: decide switch 1, then switch 2, and so on. Each light only depends on its neighbours.',
                 fr: 'Travaille de gauche à droite : décide l\u2019interrupteur 1, puis le 2, etc. Chaque lampe ne dépend que de ses voisines.',
                 es: 'Trabaja de izquierda a derecha: decide el interruptor 1, luego el 2, etc. Cada luz solo depende de sus vecinas.' } },
    solution: { 1: { en: 'Press switch 2, then switches 1 and 3: 101 → 010 → 100 → 111. (Any order of those three presses works.)',
                     fr: 'Appuie sur l\u2019interrupteur 2, puis 1 et 3 : 101 → 010 → 100 → 111. (Ces trois appuis dans n\u2019importe quel ordre marchent.)',
                     es: 'Pulsa el interruptor 2 y luego el 1 y el 3: 101 → 010 → 100 → 111. (Esas tres pulsaciones en cualquier orden funcionan.)' },
                2: { en: 'Press switches 1 and 4 only: each end switch lights itself and its neighbour, giving 1111.',
                     fr: 'Appuie seulement sur les interrupteurs 1 et 4 : chaque extrémité allume elle-même et sa voisine, ce qui donne 1111.',
                     es: 'Pulsa solo los interruptores 1 y 4: cada extremo enciende su luz y la vecina, y queda 1111.' } },
    build: function (board, ctx) {
      var lights = ctx.level === 1 ? [1, 0, 1] : [0, 0, 0, 0];
      var row = el('div', 'olym-row');
      function draw() {
        row.innerHTML = '';
        lights.forEach(function (v, i) {
          var b = btn(v ? '💡' : '⚫', 'olym-cell light' + (v ? ' on' : ''), function () {
            [i - 1, i, i + 1].forEach(function (j) {
              if (j >= 0 && j < lights.length) lights[j] = lights[j] ? 0 : 1;
            });
            draw();
            if (lights.every(function (x) { return x === 1; })) ctx.win();
          });
          b.setAttribute('aria-label', UI.switchBtn + ' ' + (i + 1) + ' — ' +
            UI.light + ' ' + (v ? UI.on : UI.off));
          row.appendChild(b);
        });
      }
      board.appendChild(row); draw();
    }
  };

  GAMES.code = {
    hint: { 1: { en: 'Change only one digit at a time and watch how the feedback changes.',
                 fr: 'Change un seul chiffre à la fois et observe comment le retour change.',
                 es: 'Cambia solo un dígito cada vez y observa cómo cambia la respuesta.' },
            2: { en: 'First find which digits are in the code, then work out their places.',
                 fr: 'Trouve d\u2019abord quels chiffres sont dans le code, puis leurs places.',
                 es: 'Primero averigua qué dígitos están en el código y luego sus sitios.' } },
    solution: { 1: { en: 'The code is 2-4-1.',
                     fr: 'Le code est 2-4-1.', es: 'El código es 2-4-1.' },
                2: { en: 'The code is 5-2-6-3.',
                     fr: 'Le code est 5-2-6-3.', es: 'El código es 5-2-6-3.' } },
    build: function (board, ctx) {
      var secret = ctx.level === 1 ? [2, 4, 1] : [5, 2, 6, 3];
      var maxDigit = ctx.level === 1 ? 4 : 6;
      var maxGuesses = ctx.level === 1 ? 6 : 8;
      var guess = [], used = 0, done = false;
      var display = el('p', 'olym-big', '—');
      var log = el('ul', 'olym-clues');
      var status = el('p', 'olym-status', '');
      function refresh() {
        display.textContent = guess.length ? guess.join(' ') : '—';
        status.textContent = UI.guess + ': ' + used + ' / ' + maxGuesses;
      }
      var pad = el('div', 'olym-row');
      for (var d = 1; d <= maxDigit; d++) {
        (function (digit) {
          pad.appendChild(btn(String(digit), 'olym-opt', function () {
            if (done || guess.length >= secret.length) return;
            if (guess.indexOf(digit) >= 0) return;
            guess.push(digit); refresh();
          }));
        })(d);
      }
      var controls = el('div', 'olym-row');
      controls.appendChild(btn(UI.clearGuess, '', function () { guess = []; refresh(); }));
      controls.appendChild(btn(UI.check, 'olym-primary', function () {
        if (done || guess.length !== secret.length) return;
        used++;
        var place = 0, digitOnly = 0;
        guess.forEach(function (g, i) {
          if (g === secret[i]) place++;
          else if (secret.indexOf(g) >= 0) digitOnly++;
        });
        log.appendChild(el('li', '', guess.join('-') + ' → ' +
          '●'.repeat(place) + '○'.repeat(digitOnly) +
          ' (' + place + ' ' + UI.place + ', ' + digitOnly + ' ' + UI.digit + ')'));
        guess = []; refresh();
        if (place === secret.length) { done = true; ctx.win(); }
        else if (used >= maxGuesses) { done = true; ctx.feedback(UI.noMore, false); }
      }));
      board.appendChild(status); board.appendChild(display);
      board.appendChild(pad); board.appendChild(controls); board.appendChild(log);
      refresh();
    }
  };

  GAMES.balance = {
    hint: { 1: { en: 'Weigh 3 coins against 3. The result tells you which group of 2 or 3 holds the heavy coin.',
                 fr: 'Pèse 3 pièces contre 3. Le résultat dit quel groupe de 2 ou 3 contient la pièce lourde.',
                 es: 'Pesa 3 monedas contra 3. El resultado dice en qué grupo de 2 o 3 está la moneda pesada.' },
            2: { en: 'Weigh 3 against 3, leaving 3 aside. One weighing cuts 9 coins down to 3.',
                 fr: 'Pèse 3 contre 3 en laissant 3 de côté. Une pesée réduit 9 pièces à 3.',
                 es: 'Pesa 3 contra 3 dejando 3 aparte. Una pesada reduce 9 monedas a 3.' } },
    solution: { 1: { en: 'Coin 6 is heavier. Weigh 1-2-3 against 4-5-6: the right side drops. Then weigh 4 against 5: level, so the heavy coin is 6.',
                     fr: 'La pièce 6 est plus lourde. Pèse 1-2-3 contre 4-5-6 : le côté droit descend. Puis 4 contre 5 : équilibré, donc la pièce lourde est la 6.',
                     es: 'La moneda 6 pesa más. Pesa 1-2-3 contra 4-5-6: baja el lado derecho. Luego 4 contra 5: equilibrado, así que la pesada es la 6.' },
                2: { en: 'Coin 3 is heavier. Weigh 1-2-3 against 4-5-6: the left side drops. Then weigh 1 against 2: level, so the heavy coin is 3.',
                     fr: 'La pièce 3 est plus lourde. Pèse 1-2-3 contre 4-5-6 : le côté gauche descend. Puis 1 contre 2 : équilibré, donc la pièce lourde est la 3.',
                     es: 'La moneda 3 pesa más. Pesa 1-2-3 contra 4-5-6: baja el lado izquierdo. Luego 1 contra 2: equilibrado, así que la pesada es la 3.' } },
    build: function (board, ctx) {
      var n = ctx.level === 1 ? 8 : 9;
      var heavy = ctx.level === 1 ? 5 : 2; // 0-based: coin 6 / coin 3
      var state = [], weighsLeft = 2, accusing = false, done = false;
      for (var i = 0; i < n; i++) state.push(0); // 0 aside, 1 left, 2 right
      var status = el('p', 'olym-status', '');
      var beam = el('div', 'olym-beam');
      beam.innerHTML = '<svg viewBox="0 0 340 130" role="img" aria-label="⚖">' +
        '<path d="M170 18 V104" stroke="#374151" stroke-width="9" stroke-linecap="round"/>' +
        '<g class="olym-beam-bar"><path d="M36 34 H304" stroke="#374151" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M52 34 L28 84 M52 34 L76 84 M28 84 a26 14 0 0 0 48 0 Z" fill="none" stroke="#374151" stroke-width="6"/>' +
        '<path d="M288 34 L264 84 M288 34 L312 84 M264 84 a26 14 0 0 0 48 0 Z" fill="none" stroke="#374151" stroke-width="6"/>' +
        '<circle cx="52" cy="72" r="13" fill="#fbbf24" stroke="#d97706" stroke-width="4"/>' +
        '<circle cx="288" cy="72" r="13" fill="#fbbf24" stroke="#d97706" stroke-width="4"/></g>' +
        '<circle cx="170" cy="34" r="11" fill="#f59e0b"/>' +
        '<path d="M118 118 H222" stroke="#374151" stroke-width="10" stroke-linecap="round"/></svg>';
      var row = el('div', 'olym-row');
      function tilt(deg) {
        var bar = beam.querySelector('.olym-beam-bar');
        if (bar) {
          bar.style.transformOrigin = '170px 34px';
          bar.style.transform = 'rotate(' + deg + 'deg)';
          bar.style.transition = 'transform .45s';
        }
      }
      function refresh() {
        status.textContent = UI.weighs + ': ' + weighsLeft +
          (accusing ? ' — ' + UI.accuse : '');
        Array.prototype.forEach.call(row.children, function (b, idx) {
          b.textContent = '🪙' + (idx + 1) +
            (state[idx] === 1 ? ' ◀' : state[idx] === 2 ? ' ▶' : '');
          b.classList.toggle('selected', state[idx] !== 0);
        });
      }
      for (var c = 0; c < n; c++) {
        (function (idx) {
          var b = btn('', 'olym-coin', function () {
            if (done) return;
            if (accusing) {
              if (idx === heavy) { done = true; ctx.win(); }
              else ctx.feedback(UI.wrong, false);
              return;
            }
            state[idx] = (state[idx] + 1) % 3; refresh();
          });
          b.setAttribute('aria-label', UI.coin + ' ' + (idx + 1));
          row.appendChild(b);
        })(c);
      }
      var controls = el('div', 'olym-row');
      controls.appendChild(btn(UI.weigh, 'olym-primary', function () {
        if (done || accusing) return;
        var left = state.filter(function (s) { return s === 1; }).length;
        var right = state.filter(function (s) { return s === 2; }).length;
        if (!left || left !== right || weighsLeft <= 0) {
          ctx.feedback(UI.wrong, false); return;
        }
        weighsLeft--;
        var msg = UI.balanced;
        tilt(0);
        if (state[heavy] === 1) { msg = UI.leftHeavy; tilt(-7); }
        if (state[heavy] === 2) { msg = UI.rightHeavy; tilt(7); }
        ctx.feedback(msg, true); refresh();
      }));
      var modeBtn = btn(UI.accuse, '', function () {
        accusing = !accusing;
        modeBtn.textContent = accusing ? UI.weighMode : UI.accuse;
        refresh();
      });
      controls.appendChild(modeBtn);
      board.appendChild(status); board.appendChild(beam);
      board.appendChild(row); board.appendChild(controls);
      refresh();
    }
  };

  GAMES.maze = {
    hint: { 1: { en: 'Walk the path with your finger first, then write the moves.',
                 fr: 'Suis le chemin avec ton doigt d\u2019abord, puis écris les déplacements.',
                 es: 'Recorre el camino con el dedo primero y luego escribe los movimientos.' },
            2: { en: 'Go right along the top, down the right side, then left along the bottom.',
                 fr: 'Va à droite en haut, descends à droite, puis à gauche en bas.',
                 es: 'Ve a la derecha por arriba, baja por la derecha y luego a la izquierda por abajo.' } },
    solution: { 1: { en: '→ → ↓ ↓ → reaches the star.',
                     fr: '→ → ↓ ↓ → atteint l\u2019étoile.',
                     es: '→ → ↓ ↓ → llega a la estrella.' },
                2: { en: '→ → → → ↓ ↓ ← ← ↓ ↓ → reaches the star.',
                     fr: '→ → → → ↓ ↓ ← ← ↓ ↓ → atteint l\u2019étoile.',
                     es: '→ → → → ↓ ↓ ← ← ↓ ↓ → llega a la estrella.' } },
    build: function (board, ctx) {
      var grid = ctx.level === 1
        ? ['S...', '##.#', '...G', '.##.']
        : ['S....', '.###.', '.#...', '.#.##', '...G.'];
      var start = [0, 0], goal = null;
      grid.forEach(function (rowStr, r) {
        rowStr.split('').forEach(function (cell, c) {
          if (cell === 'G') goal = [r, c];
        });
      });
      var program = [], pos = start.slice(), running = false;
      var table = el('div', 'olym-grid');
      table.style.gridTemplateColumns = 'repeat(' + grid[0].length + ', 52px)';
      var progEl = el('p', 'olym-big', UI.program + ' —');
      function draw() {
        table.innerHTML = '';
        grid.forEach(function (rowStr, r) {
          rowStr.split('').forEach(function (cell, c) {
            var label = cell === '#' ? '🧱' : cell === 'G' ? '★' : '·';
            if (pos[0] === r && pos[1] === c) label = '🤖';
            var d = el('div', 'olym-cell static' + (cell === '#' ? ' blocked' : ''), label);
            table.appendChild(d);
          });
        });
        progEl.textContent = UI.program + ' ' +
          (program.length ? program.join(' ') : '—');
      }
      var arrows = el('div', 'olym-row');
      [['↑', -1, 0], ['↓', 1, 0], ['←', 0, -1], ['→', 0, 1]].forEach(function (a) {
        arrows.appendChild(btn(a[0], 'olym-opt', function () {
          if (running || program.length >= 14) return;
          program.push(a[0]); draw();
        }));
      });
      var controls = el('div', 'olym-row');
      controls.appendChild(btn(UI.undo, '', function () {
        if (!running) { program.pop(); draw(); }
      }));
      controls.appendChild(btn(UI.clear, '', function () {
        if (!running) { program = []; pos = start.slice(); draw(); }
      }));
      controls.appendChild(btn(UI.run, 'olym-primary', function () {
        if (running || !program.length) return;
        running = true; pos = start.slice(); draw();
        var step = 0, dirs = { '↑': [-1, 0], '↓': [1, 0], '←': [0, -1], '→': [0, 1] };
        var timer = setInterval(function () {
          if (step >= program.length) {
            clearInterval(timer); running = false;
            if (pos[0] === goal[0] && pos[1] === goal[1]) ctx.win();
            else ctx.feedback(UI.notGoal, false);
            return;
          }
          var d = dirs[program[step++]];
          var nr = pos[0] + d[0], nc = pos[1] + d[1];
          if (nr < 0 || nc < 0 || nr >= grid.length ||
              nc >= grid[0].length || grid[nr][nc] === '#') {
            clearInterval(timer); running = false;
            ctx.feedback(UI.crash, false); draw(); return;
          }
          pos = [nr, nc]; draw();
        }, 380);
      }));
      board.appendChild(table); board.appendChild(progEl);
      board.appendChild(arrows); board.appendChild(controls); draw();
    }
  };

  GAMES.match = {
    hint: { 1: { en: 'Find the person who can only have one colour left.',
                 fr: 'Trouve la personne qui ne peut avoir qu\u2019une seule couleur.',
                 es: 'Busca la persona a la que solo le puede quedar un color.' },
            2: { en: 'Start with the person whose colour is forced, then cross that colour out for everyone else.',
                 fr: 'Commence par la personne dont la couleur est forcée, puis raye cette couleur pour les autres.',
                 es: 'Empieza por la persona cuyo color está forzado y tacha ese color para los demás.' } },
    solution: { 1: { en: 'Noah must be blue (not red, green or yellow), so Mia is red, Eli is yellow and Zoe is green.',
                     fr: 'Noah doit être bleu (ni rouge, ni vert, ni jaune), donc Mia est rouge, Eli jaune et Zoe verte.',
                     es: 'Noah tiene que ser azul (ni rojo, ni verde, ni amarillo), así que Mia es rojo, Eli amarillo y Zoe verde.' },
                2: { en: 'Eli must be purple, so Dan is orange, Cara is green, Ben is blue and Ana is red.',
                     fr: 'Eli doit être violet, donc Dan est orange, Cara verte, Ben bleu et Ana rouge.',
                     es: 'Eli tiene que ser morado, así que Dan es naranja, Cara verde, Ben azul y Ana rojo.' } },
    build: function (board, ctx) {
      var colours = {
        en: ['red', 'blue', 'green', 'yellow', 'orange', 'purple'],
        fr: ['rouge', 'bleu', 'vert', 'jaune', 'orange', 'violet'],
        es: ['rojo', 'azul', 'verde', 'amarillo', 'naranja', 'morado']
      }[lang];
      var data = ctx.level === 1 ? {
        people: ['Mia', 'Noah', 'Zoe', 'Eli'], answer: [0, 1, 2, 3],
        clues: { en: ['Mia has red or blue.', 'Noah does not have red, green or yellow.',
                       'Zoe has green or yellow.', 'Eli has yellow or red.'],
                 fr: ['Mia a rouge ou bleu.', 'Noah n\u2019a ni rouge, ni vert, ni jaune.',
                       'Zoe a vert ou jaune.', 'Eli a jaune ou rouge.'],
                 es: ['Mia tiene rojo o azul.', 'Noah no tiene rojo, verde ni amarillo.',
                       'Zoe tiene verde o amarillo.', 'Eli tiene amarillo o rojo.'] }
      } : {
        people: ['Ana', 'Ben', 'Cara', 'Dan', 'Eli'], answer: [0, 1, 2, 4, 5],
        clues: { en: ['Ana has red or blue.', 'Ben has blue or green.', 'Cara has green or orange.',
                       'Dan has orange or purple.', 'Eli does not have red, blue, green or orange.'],
                 fr: ['Ana a rouge ou bleu.', 'Ben a bleu ou vert.', 'Cara a vert ou orange.',
                       'Dan a orange ou violet.', 'Eli n\u2019a ni rouge, ni bleu, ni vert, ni orange.'],
                 es: ['Ana tiene rojo o azul.', 'Ben tiene azul o verde.', 'Cara tiene verde o naranja.',
                       'Dan tiene naranja o morado.', 'Eli no tiene rojo, azul, verde ni naranja.'] }
      };
      var choice = data.people.map(function () { return -1; });
      var list = el('ul', 'olym-clues');
      data.clues[lang].forEach(function (c) { list.appendChild(el('li', '', c)); });
      board.appendChild(list);
      var rows = el('div', 'olym-match');
      data.people.forEach(function (person, i) {
        var row = el('div', 'olym-row');
        row.appendChild(el('span', 'olym-person', person));
        var swatches = ['#dc2626', '#2563eb', '#16a34a', '#eab308',
                        '#ea580c', '#7c3aed'];
        var b = btn('?', 'olym-opt', function () {
          var pool = data.answer.slice();
          var cur = pool.indexOf(choice[i]);
          choice[i] = pool[(cur + 1) % pool.length];
          b.innerHTML = '';
          var dot = el('span', 'olym-swatch');
          dot.style.background = swatches[choice[i]];
          b.appendChild(dot);
          b.appendChild(document.createTextNode(colours[choice[i]]));
        });
        row.appendChild(b);
        rows.appendChild(row);
      });
      board.appendChild(rows);
      var controls = el('div', 'olym-row');
      controls.appendChild(btn(UI.check, 'olym-primary', function () {
        if (choice.join() === data.answer.join()) ctx.win();
        else ctx.feedback(UI.wrong, false);
      }));
      board.appendChild(controls);
    }
  };

  GAMES.coding = {
    hint: { 1: { en: 'Count each group of equal letters: how many, then which letter.',
                 fr: 'Compte chaque groupe de lettres égales : combien, puis quelle lettre.',
                 es: 'Cuenta cada grupo de letras iguales: cuántas y luego qué letra.' },
            2: { en: 'Each letter was moved 3 places forward in the alphabet. Move them back.',
                 fr: 'Chaque lettre a été avancée de 3 places dans l\u2019alphabet. Recule-les.',
                 es: 'Cada letra se movió 3 puestos hacia adelante en el alfabeto. Muévelas hacia atrás.' } },
    solution: { 1: { en: 'AAABBCAAA compresses to 3A 2B 1C 3A — run-length encoding.',
                     fr: 'AAABBCAAA se compresse en 3A 2B 1C 3A — codage par plages.',
                     es: 'AAABBCAAA se comprime como 3A 2B 1C 3A: codificación por longitudes de serie.' },
                2: { en: 'KHOOR shifted back by 3 is HELLO (K→H, H→E, O→L, O→L, R→O).',
                     fr: 'KHOOR reculé de 3 donne HELLO (K→H, H→E, O→L, O→L, R→O).',
                     es: 'KHOOR retrocedido 3 puestos es HELLO (K→H, H→E, O→L, O→L, R→O).' } },
    build: function (board, ctx) {
      if (ctx.level === 1) {
        var target = ['3', 'A', '2', 'B', '1', 'C', '3', 'A'];
        var picked = [];
        board.appendChild(el('p', 'olym-big', 'A A A B B C A A A'));
        var out = el('p', 'olym-big', '—');
        var palette = ['1', '2', '3', 'A', 'B', 'C'];
        var row = el('div', 'olym-row');
        palette.forEach(function (t) {
          row.appendChild(btn(t, 'olym-opt', function () {
            if (picked.length >= target.length) return;
            if (t === target[picked.length]) {
              picked.push(t);
              out.textContent = picked.join(' ');
              if (picked.length === target.length) ctx.win();
            } else ctx.feedback(UI.wrong, false);
          }));
        });
        var controls = el('div', 'olym-row');
        controls.appendChild(btn(UI.clear, '', function () {
          picked = []; out.textContent = '—';
        }));
        board.appendChild(out); board.appendChild(row); board.appendChild(controls);
      } else {
        var answer = 'HELLO', typed = '';
        board.appendChild(el('p', 'olym-big', 'K H O O R  (→ +3)'));
        var out2 = el('p', 'olym-big', '—');
        var pad = el('div', 'olym-row');
        'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function (letter) {
          pad.appendChild(btn(letter, 'olym-key', function () {
            if (typed.length >= answer.length) return;
            typed += letter; out2.textContent = typed;
          }));
        });
        var controls2 = el('div', 'olym-row');
        controls2.appendChild(btn(UI.backspace, '', function () {
          typed = typed.slice(0, -1); out2.textContent = typed || '—';
        }));
        controls2.appendChild(btn(UI.check, 'olym-primary', function () {
          if (typed === answer) ctx.win();
          else ctx.feedback(UI.wrong, false);
        }));
        board.appendChild(out2); board.appendChild(pad); board.appendChild(controls2);
      }
    }
  };

  // ---- Engine -----------------------------------------------------------
  function initGame(section) {
    var id = section.getAttribute('data-game');
    var game = GAMES[id];
    if (!game) return;
    var board = section.querySelector('.olym-board');
    var feedbackEl = section.querySelector('.olym-feedback');
    var hintEl = section.querySelector('.olym-hint');
    var solutionEl = section.querySelector('.olym-solution');
    var level = 1;
    var controls = el('div', 'olym-row olymp-controls');
    var lvl1 = btn(UI.level1, 'olym-level selected', function () { setLevel(1); });
    var lvl2 = btn('★ ' + UI.level2, 'olym-level olymp-challenge', function () { setLevel(2); });
    controls.appendChild(lvl1); controls.appendChild(lvl2);
    controls.appendChild(btn(UI.hint, '', function () {
      hintEl.textContent = game.hint[level][lang];
      hintEl.hidden = false;
    }));
    controls.appendChild(btn(UI.giveup, '', function () {
      solutionEl.textContent = game.solution[level][lang];
      solutionEl.hidden = false;
    }));
    controls.appendChild(btn(UI.reset, '', function () { setLevel(level); }));
    section.insertBefore(controls, feedbackEl);
    function setLevel(n) {
      level = n;
      lvl1.classList.toggle('selected', n === 1);
      lvl2.classList.toggle('selected', n === 2);
      hintEl.hidden = true; solutionEl.hidden = true;
      feedbackEl.textContent = isSolved(id, n) ? UI.solved : '';
      feedbackEl.className = 'olym-feedback ok';
      board.innerHTML = '';
      game.build(board, {
        level: n,
        feedback: function (msg, ok) {
          feedbackEl.textContent = msg;
          feedbackEl.className = 'olym-feedback ' + (ok ? 'ok' : 'bad');
        },
        win: function () {
          award(id, n);
          feedbackEl.innerHTML = '';
          var medal = document.createElement('img');
          medal.src = 'images/medal.svg'; medal.alt = '';
          feedbackEl.appendChild(medal);
          feedbackEl.appendChild(el('span', '',
            UI.correct + ' (+10 ' + UI.points + ')'));
          feedbackEl.className = 'olym-feedback ok';
          section.classList.add('olym-done');
        }
      });
    }
    setLevel(1);
  }

  document.addEventListener('DOMContentLoaded', function () {
    refreshScore();
    var sections = document.querySelectorAll('.olym-game[data-game]');
    for (var i = 0; i < sections.length; i++) initGame(sections[i]);
  });
})();
