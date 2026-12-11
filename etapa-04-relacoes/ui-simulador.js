/**
 * Paçoca Ops — Simulador de Relações (Módulo 4)
 * Parte 4: Geometria SVG, Renderização, Interação e Simulador de Produção
 * ECAA08 Automática (2026.2) — UNIFEI | Grupo 7
 */

/* ============ REFERÊNCIAS SVG E GEOMETRIA ============ */
const svg = $('#svg');
const gE = $('#gE');
const gG = $('#gG');
const gR = $('#gR');
const gN = $('#gN');
const gT = $('#gT');

const R = 30;
let pathEls = {};

function geo(a, b, curved) {
  const A = nd(a), B = nd(b);
  if (!A || !B) return '';
  if (a === b) {
    const x = A.x, y = A.y;
    return `M ${x - R * 0.55} ${y - R * 0.83} C ${x - R * 1.7} ${y - R * 2.9}, ${x + R * 1.7} ${y - R * 2.9}, ${x + R * 0.55} ${y - R * 0.83 - 5}`;
  }
  const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
  const dx = B.x - A.x, dy = B.y - A.y;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d;
  const off = curved ? 44 : 0;
  const cx = mx - uy * off, cy = my + ux * off;
  let wx = cx - A.x, wy = cy - A.y, wl = Math.hypot(wx, wy) || 1;
  wx /= wl; wy /= wl;
  let vx = cx - B.x, vy = cy - B.y, vl = Math.hypot(vx, vy) || 1;
  vx /= vl; vy /= vl;
  return `M ${A.x + wx * R} ${A.y + wy * R} Q ${cx} ${cy} ${B.x + vx * (R + 6)} ${B.y + vy * (R + 6)}`;
}

function defsHTML() {
  const m = (id, c) =>
    `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="13" markerHeight="13" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`;
  return (
    m('a-n', '#7c8da3') +
    m('a-bi', '#a78bfa') +
    m('a-lp', '#f472b6') +
    m('a-hot', '#38bdf8') +
    m('a-bad', '#ef4444') +
    m('a-gh', '#f5a524') +
    m('a-sel', '#ffffff')
  );
}
$('#defs').innerHTML = defsHTML();

/* ============ RENDERIZAÇÃO DA INTERFACE ============ */
function render() {
  const P = props();
  const badE = new Set(), badN = new Set(), ghosts = [];

  if (hl === 'refl') P.reflV.forEach(a => { badN.add(a); ghosts.push([a, a]); });
  if (hl === 'sym') P.symV.forEach(([a, b]) => { badE.add(K(a, b)); ghosts.push([b, a]); });
  if (hl === 'anti') P.antiV.forEach(([a, b]) => { badE.add(K(a, b)); badE.add(K(b, a)); });
  if (hl === 'trans') P.transV.forEach(([a, c, b]) => { badE.add(K(a, b)); badE.add(K(b, c)); ghosts.push([a, c]); });
  if (hl === 'total') P.totV.forEach(([a, b]) => { badN.add(a); badN.add(b); ghosts.push([a, b]); });

  let h = '';
  for (const [a, b] of edges) {
    const k = K(a, b), bi = a !== b && has(b, a), sl = a === b;
    const c = badE.has(k) ? '#ef4444' : sl ? '#f472b6' : bi ? '#a78bfa' : '#7c8da3';
    const mk = badE.has(k) ? 'a-bad' : sl ? 'a-lp' : bi ? 'a-bi' : 'a-n';
    const d = geo(a, b, bi), s = sel && sel.t === 'e' && sel.a === a && sel.b === b;
    h += `<g class="edge${badE.has(k) ? ' bad' : ''}${s ? ' sel' : ''}" data-a="${a}" data-b="${b}"><path class="v" data-k="${k}" d="${d}" stroke="${c}" marker-end="url(#${s ? 'a-sel' : mk})"/><path class="hit" d="${d}"/></g>`;
  }
  gE.innerHTML = h;
  pathEls = {};
  gE.querySelectorAll('path.v').forEach(p => (pathEls[p.dataset.k] = p));

  gG.innerHTML = ghosts.map(([a, b]) => {
    const d = geo(a, b, has(b, a) && a !== b);
    return `<g class="ghost" data-ga="${a}" data-gb="${b}"><path class="v" d="${d}" marker-end="url(#a-gh)"/><path class="hit" d="${d}"/></g>`;
  }).join('');

  gN.innerHTML = nodes.map(n => {
    const c = col(n);
    let cls = 'node';
    if (sel && sel.t === 'n' && sel.id === n.id) cls += ' sel';
    if (edgeSrc === n.id) cls += ' src';
    if (badN.has(n.id)) cls += ' badn';
    return `<g class="${cls}" data-id="${n.id}" transform="translate(${n.x},${n.y})"><circle class="body" r="${R}" stroke="${c}"/><text class="ico">${n.ico}</text><text class="lbl" y="${R + 17}">${n.label}</text></g>`;
  }).join('');

  applyHover();
  renderProps(P);
  renderMat();
  renderPalette();
  renderInfo(P);
  renderBanner(P);
  renderMiss();

  svg.className.baseVal = 'm-' + mode;
  document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
  $('#bUndo').disabled = !hist.length;
  saveFree();
  checkMission(P);
}

function applyHover() {
  const hn = hoverN, he = hoverE;
  gN.querySelectorAll('.node').forEach(g => {
    g.classList.remove('dim', 'hot');
    const id = g.dataset.id;
    if (hn) {
      if (id === hn || edges.some(e => (e[0] === hn && e[1] === id) || (e[1] === hn && e[0] === id))) {
        g.classList.add('hot');
      } else {
        g.classList.add('dim');
      }
    } else if (he) {
      if (id === he[0] || id === he[1]) g.classList.add('hot');
      else g.classList.add('dim');
    }
  });
  gE.querySelectorAll('.edge').forEach(g => {
    g.classList.remove('dim', 'hot');
    const a = g.dataset.a, b = g.dataset.b;
    if (hn) {
      if (a === hn || b === hn) g.classList.add('hot');
      else g.classList.add('dim');
    } else if (he) {
      if (a === he[0] && b === he[1]) g.classList.add('hot');
      else g.classList.add('dim');
    }
  });
  gE.querySelectorAll('.edge.hot').forEach(g =>
    g.querySelector('path.v').setAttribute('marker-end', 'url(#a-hot)')
  );
}

function renderProps(P) {
  const cl = classify(P);
  const card = (k, name, f, ok, why) =>
    `<div class="prop ${ok ? 'ok' : 'no'}"><div class="h"><b>${name}</b><span class="badge ${ok ? 'ok' : 'no'}">${ok ? '✔ SIM' : '✘ NÃO'}</span></div><div class="f">${f}</div>${
      ok ? '' : `<div class="why">${why}</div><div class="mini"><button data-act="show" data-k="${k}">${hl === k ? '🙈 Ocultar' : '🔍 Mostrar'}</button><button data-act="fix" data-k="${k}" title="+5 ações">🔧 Corrigir (+5)</button></div>`
    }</div>`;

  $('#p-props').innerHTML =
    `<div class="verdict ${cl.c}"><h2>${cl.t}</h2><div>${cl.d}</div><div class="f" style="margin-top:6px">|V| = ${P.n} · |R| = ${P.m}</div></div>` +
    card('refl', 'Reflexiva', '∀a: (a,a) ∈ R', P.refl, 'Sem laço em: ' + L(P.reflV.map(lab))) +
    card('sym', 'Simétrica', '(a,b) ∈ R ⇒ (b,a) ∈ R', P.sym, 'Sem retorno: ' + L(P.symV.map(e => lab(e[0]) + '→' + lab(e[1])))) +
    card('anti', 'Antissimétrica', '(a,b),(b,a) ∈ R ⇒ a = b', P.anti, 'Pares bidirecionais: ' + L(P.antiV.map(e => lab(e[0]) + '⇄' + lab(e[1])))) +
    card('trans', 'Transitiva', '(a,b),(b,c) ∈ R ⇒ (a,c) ∈ R', P.trans, 'Faltam: ' + L(P.transV.map(t => lab(t[0]) + '→' + lab(t[1]) + ' (via ' + lab(t[2]) + ')'))) +
    card('total', 'Total / conexa (p/ ordem total)', '∀a≠b: aRb ∨ bRa', P.total, 'Incomparáveis: ' + L(P.totV.map(p => lab(p[0]) + ' ∥ ' + lab(p[1]))));
}

function renderPalette() {
  const used = new Set(nodes.map(n => n.id));
  const items = Object.keys(CAT).filter(id => !used.has(id));
  $('#palette').innerHTML =
    `<span class="sub">Paleta:</span>` +
    items.map(id => `<button data-pal="${id}" class="${armed && armed.id === id ? 'on' : ''}" style="border-color:${SEC[CAT[id][2]][0]}88">${CAT[id][1]} ${CAT[id][0]}</button>`).join('') +
    `<input id="cName" placeholder="Nome (genérico)" value="${armed && armed.custom ? armed.label : ''}"><button data-pal="__c" class="${armed && armed.custom ? 'on' : ''}">➕ Genérico</button>`;
}

function renderInfo(P) {
  const el = $('#info');
  if (!sel) {
    el.innerHTML = 'Selecione um vértice ou aresta para inspecionar. <span class="chip">Dica: clique 2× no mesmo nó no modo aresta = laço</span>';
    return;
  }
  if (sel.t === 'n') {
    const n = nd(sel.id);
    if (!n) { sel = null; return renderInfo(P); }
    const o = edges.filter(e => e[0] === n.id && e[1] !== n.id).length;
    const i = edges.filter(e => e[1] === n.id && e[0] !== n.id).length;
    el.innerHTML = `<b style="color:${col(n)}">${n.ico} ${n.label}</b><span class="chip">${SEC[n.sec][1]}</span><span class="chip">entram ${i}</span><span class="chip">saem ${o}</span><span class="chip">${has(n.id, n.id) ? 'tem laço ↻' : 'sem laço'}</span><button data-act="loop">↻ ${has(n.id, n.id) ? 'Remover' : 'Criar'} laço</button><button data-act="rm">🗑️ Remover</button>`;
  } else {
    if (!has(sel.a, sel.b)) { sel = null; return renderInfo(P); }
    el.innerHTML = `<b>(${lab(sel.a)}, ${lab(sel.b)}) ∈ R</b>` +
      (sel.a === sel.b ? '<span class="chip">laço</span>' : has(sel.b, sel.a) ? '<span class="chip">bidirecional</span>' : '<span class="chip">unidirecional</span>') +
      `<button data-act="rme">🗑️ Remover aresta</button>` +
      (sel.a !== sel.b && !has(sel.b, sel.a) ? `<button data-act="rev">⇄ Criar retorno</button>` : '');
  }
}

function renderMat() {
  if (!nodes.length) { $('#p-mat').innerHTML = 'Sem vértices.'; return; }
  let t = `<p class="sub">Matriz de adjacência de R. Clique numa célula para alternar o par (linha→coluna).</p><div style="overflow:auto"><table class="mx"><tr><th></th>${nodes.map(x => `<th title="${x.label}">${x.ico}</th>`).join('')}</tr>`;
  for (const a of nodes) {
    t += `<tr><th title="${a.label}" style="text-align:right">${a.ico} ${a.label.split(' ')[0]}</th>`;
    for (const b of nodes) {
      t += `<td class="${a.id === b.id ? 'd' : ''}" data-a="${a.id}" data-b="${b.id}" title="${a.label} → ${b.label}">${has(a.id, b.id) ? '●' : ''}</td>`;
    }
    t += '</tr>';
  }
  $('#p-mat').innerHTML = t + '</table></div>';
}

function renderMiss() {
  let tot = 0;
  MIS.forEach((m, i) => (tot += prog[i] || 0));
  $('#starTot').textContent = `⭐ ${tot}/${MIS.length * 3}`;
  $('#p-miss').innerHTML =
    MIS.map((m, i) => {
      const s = prog[i] || 0;
      return `<div class="mission ${mission === i ? 'cur' : ''}" data-m="${i}"><div class="t"><span>${i + 1}. ${m.t}</span><span>${'⭐'.repeat(s)}${'☆'.repeat(3 - s)}</span></div><p>${m.d}</p><p>Par: ${m.par} ações</p></div>`;
    }).join('') +
    `<p class="sub">Dicas: ★★★ ≤ par · ★★ ≤ 1,5×par · ★ concluir. Você não pode apagar vértices (nem arestas, exceto na missão 4).</p>`;
}

function renderBanner(P) {
  const b = $('#banner');
  if (mission === null) { b.className = 'banner'; return; }
  const m = MIS[mission];
  b.className = 'banner show';
  b.innerHTML = `<b>🎯 Missão ${mission + 1}: ${m.t}</b><span class="chip">Ações: ${actions} (par ${m.par})</span><span class="chip ${P.refl ? 'ok' : ''}">reflexiva</span><span class="chip ${P.sym ? 'ok' : ''}">simétrica</span><span class="chip ${P.anti ? 'ok' : ''}">antissimétrica</span><span class="chip ${P.trans ? 'ok' : ''}">transitiva</span><span class="chip ${P.total ? 'ok' : ''}">total</span>`;
}

/* ============ INTERAÇÃO (PONTEIRO, TECLADO E CONTROLES) ============ */
function pt(e) {
  const p = svg.createSVGPoint();
  p.x = e.clientX;
  p.y = e.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}
const nodeOf = t => t.closest && t.closest('.node');
const edgeOf = t => t.closest && t.closest('.edge');
const ghostOf = t => t.closest && t.closest('.ghost');

svg.addEventListener('pointerdown', e => {
  const g = ghostOf(e.target);
  if (g) { addEdge(g.dataset.ga, g.dataset.gb); return; }
  const n = nodeOf(e.target), ed = edgeOf(e.target), p = pt(e);

  if (mode === 'select') {
    if (n) {
      sel = { t: 'n', id: n.dataset.id };
      const o = nd(n.dataset.id);
      drag = { id: o.id, dx: p.x - o.x, dy: p.y - o.y };
      render();
    } else if (ed) {
      sel = { t: 'e', a: ed.dataset.a, b: ed.dataset.b };
      render();
    } else {
      sel = null;
      render();
    }
  } else if (mode === 'node') {
    if (n || ed) return;
    const a = armed;
    if (!a || a.custom) {
      const nm = ($('#cName') && $('#cName').value.trim()) || 'Estação ' + customN;
      let id = 'c' + customN++;
      while (nd(id)) id = 'c' + customN++;
      addNode(id, nm, '🏭', 'cus', p.x, p.y);
      if (armed && armed.custom) armed.label = '';
    } else {
      const c = CAT[a.id];
      addNode(a.id, c[0], c[1], c[2], p.x, p.y);
      armed = null;
      mode = 'select';
    }
  } else if (mode === 'edge') {
    if (!n) { edgeSrc = null; render(); return; }
    const id = n.dataset.id;
    if (!edgeSrc) { edgeSrc = id; dragFlag = true; render(); }
    else { const s = edgeSrc; edgeSrc = null; dragFlag = false; addEdge(s, id); gR.innerHTML = ''; }
  } else if (mode === 'delete') {
    if (n) delNode(n.dataset.id);
    else if (ed) delEdge(ed.dataset.a, ed.dataset.b);
  }
});

svg.addEventListener('pointermove', e => {
  const p = pt(e);
  if (drag) {
    const o = nd(drag.id);
    if (o) {
      o.x = Math.max(40, Math.min(1000, p.x - drag.dx));
      o.y = Math.max(50, Math.min(560, p.y - drag.dy));
      render();
    }
  }
  if (edgeSrc) {
    const s = nd(edgeSrc);
    if (s) gR.innerHTML = `<line x1="${s.x}" y1="${s.y}" x2="${p.x}" y2="${p.y}" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6 5"/>`;
  }

  const n = nodeOf(e.target), ed = edgeOf(e.target), tip = $('#tip');
  let nh = null, eh = null, txt = '';
  if (n) {
    nh = n.dataset.id;
    const o = nd(nh);
    const out = edges.filter(x => x[0] === nh && x[1] !== nh).map(x => lab(x[1]));
    const inn = edges.filter(x => x[1] === nh && x[0] !== nh).map(x => lab(x[0]));
    txt = `<b>${o.ico} ${o.label}</b> · ${SEC[o.sec][1]}<br>Entra de: ${inn.join(', ') || '—'}<br>Segue para: ${out.join(', ') || '—'}${has(nh, nh) ? '<br>↻ possui laço' : ''}`;
  } else if (ed) {
    eh = [ed.dataset.a, ed.dataset.b];
    txt = `<b>(${lab(eh[0])}, ${lab(eh[1])}) ∈ R</b><br>${eh[0] === eh[1] ? 'Laço — reflexividade' : has(eh[1], eh[0]) ? 'Bidirecional ⇄' : 'Unidirecional →'}`;
  }
  if (nh !== hoverN || String(eh) !== String(hoverE)) {
    hoverN = nh;
    hoverE = eh;
    gE.querySelectorAll('.edge').forEach(g => {
      const a = g.dataset.a, b = g.dataset.b, sl = a === b, bi = !sl && has(b, a);
      if (!g.classList.contains('bad') && !g.classList.contains('sel')) {
        g.querySelector('path.v').setAttribute('marker-end', `url(#${sl ? 'a-lp' : bi ? 'a-bi' : 'a-n'})`);
      }
    });
    applyHover();
  }
  if (txt) {
    const r = $('#stage').getBoundingClientRect();
    tip.style.display = 'block';
    tip.innerHTML = txt;
    tip.style.left = Math.min(e.clientX - r.left + 14, r.width - 270) + 'px';
    tip.style.top = (e.clientY - r.top + 14) + 'px';
  } else {
    tip.style.display = 'none';
  }
});

svg.addEventListener('pointerleave', () => {
  hoverN = null;
  hoverE = null;
  $('#tip').style.display = 'none';
  if (gE.children.length) render();
});

window.addEventListener('pointerup', e => {
  drag = null;
  if (mode === 'edge' && dragFlag && edgeSrc) {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const n = el && nodeOf(el);
    if (n && n.dataset.id !== edgeSrc) {
      const s = edgeSrc;
      edgeSrc = null;
      addEdge(s, n.dataset.id);
      gR.innerHTML = '';
    }
  }
  dragFlag = false;
});

window.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'Escape') { edgeSrc = null; armed = null; sel = null; gR.innerHTML = ''; render(); }
  else if ((e.key === 'Delete' || e.key === 'Backspace') && sel) {
    if (sel.t === 'n') delNode(sel.id);
    else delEdge(sel.a, sel.b);
  } else if (e.ctrlKey && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
  else if (e.key === 'v') setMode('select');
  else if (e.key === 'n') setMode('node');
  else if (e.key === 'a') setMode('edge');
  else if (e.key === 'd') setMode('delete');
});

function setMode(m) {
  mode = m;
  edgeSrc = null;
  gR.innerHTML = '';
  if (m !== 'node') armed = armed && armed.custom ? armed : null;
  render();
}

function setTab(t) {
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  ['props', 'miss', 'mat'].forEach(x => $('#p-' + x).classList.toggle('show', x === t));
}

document.querySelectorAll('[data-mode]').forEach(b => (b.onclick = () => setMode(b.dataset.mode)));
document.querySelectorAll('[data-tab]').forEach(b => (b.onclick = () => setTab(b.dataset.tab)));

$('#palette').addEventListener('click', e => {
  const b = e.target.closest('[data-pal]');
  if (!b) return;
  const id = b.dataset.pal;
  if (id === '__c') armed = { custom: true, label: $('#cName').value.trim() };
  else armed = { id };
  mode = 'node';
  render();
  toast('Clique no mapa para posicionar');
});

$('#info').addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || !sel) return;
  const a = b.dataset.act;
  if (a === 'loop') has(sel.id, sel.id) ? delEdge(sel.id, sel.id) : addEdge(sel.id, sel.id);
  else if (a === 'rm') delNode(sel.id);
  else if (a === 'rme') delEdge(sel.a, sel.b);
  else if (a === 'rev') addEdge(sel.b, sel.a);
});

$('#p-props').addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const k = b.dataset.k;
  if (b.dataset.act === 'show') { hl = hl === k ? null : k; render(); }
  else autoFix(k);
});

$('#p-miss').addEventListener('click', e => {
  const m = e.target.closest('[data-m]');
  if (m) startMission(+m.dataset.m);
});

$('#p-mat').addEventListener('click', e => {
  const td = e.target.closest('td[data-a]');
  if (!td) return;
  const a = td.dataset.a, b = td.dataset.b;
  has(a, b) ? delEdge(a, b) : addEdge(a, b);
});

$('#bUndo').onclick = undo;
$('#bFree').onclick = goFree;
$('#bHelp').onclick = () => $('#mHelp').classList.add('show');
$('#bSnd').onclick = () => { sound = !sound; $('#bSnd').textContent = sound ? '🔊' : '🔇'; };
$('#bReset').onclick = () => {
  if (mission !== null) startMission(mission);
  else { loadFull(); hist = []; actions = 0; sel = null; hl = null; resetSim(); render(); toast('Planta reiniciada'); }
};

function closeM(id) { $('#' + id).classList.remove('show'); }

let tt;
function toast(m) {
  const t = $('#toast');
  t.textContent = m;
  t.style.display = 'block';
  clearTimeout(tt);
  tt = setTimeout(() => (t.style.display = 'none'), 2200);
}

let ac;
function beep(f) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = f;
    o.type = 'triangle';
    g.gain.value = 0.05;
    o.connect(g);
    g.connect(ac.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.15);
    o.stop(ac.currentTime + 0.16);
  } catch (e) {}
}

/* ============ SIMULAÇÃO DE PRODUÇÃO (lotes percorrendo o grafo) ============ */
let run = false, tokens = [], last = 0, spawnT = 0, sDone = 0, sRew = 0, sLost = 0;

function resetSim() {
  tokens.forEach(t => t.el && t.el.remove());
  tokens = [];
  sDone = sRew = sLost = 0;
  stats();
}

function stats() {
  $('#stDone').textContent = 'Lotes ✔ ' + sDone;
  $('#stRew').textContent = 'Retrabalho ↻ ' + sRew;
  $('#stLost').textContent = 'Presos em ciclo ⚠ ' + sLost;
}

$('#bRun').onclick = () => {
  run = !run;
  $('#bRun').textContent = run ? '⏸️ Pausar produção' : '▶️ Rodar produção';
  $('#bRun').classList.toggle('on', run);
  if (run) {
    last = performance.now();
    requestAnimationFrame(loop);
  }
};

function pickNext(t) {
  const out = edges.filter(e => e[0] === t.at);
  if (!out.length) return null;
  const fw = out.filter(e => e[1] !== t.at), lp = out.filter(e => e[1] === t.at);
  if (lp.length && (!fw.length || Math.random() < 0.25) && t.lp < 2) {
    t.lp++;
    sRew++;
    return lp[0];
  }
  if (!fw.length) return null;
  return fw[Math.floor(Math.random() * fw.length)];
}

function loop(now) {
  if (!run) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  spawnT -= dt;

  if (spawnT <= 0 && tokens.length < 22 && nodes.length) {
    spawnT = 1.1;
    const src = nodes.filter(n => !edges.some(e => e[1] === n.id && e[0] !== n.id));
    const pool = src.length ? src : nodes;
    const s = pool[Math.floor(Math.random() * pool.length)];
    const t = { at: s.id, e: null, p: 0, hops: 0, lp: 0 };
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    el.textContent = '🥜';
    el.setAttribute('font-size', '20');
    el.setAttribute('text-anchor', 'middle');
    el.setAttribute('dominant-baseline', 'central');
    el.style.pointerEvents = 'none';
    gT.appendChild(el);
    t.el = el;
    tokens.push(t);
  }

  for (const t of tokens.slice()) {
    if (!t.e) {
      const nx = pickNext(t);
      if (!nx) { sDone++; kill(t); stats(); flash(t.at); continue; }
      t.e = nx;
      t.p = 0;
    }
    const pe = pathEls[K(t.e[0], t.e[1])];
    if (!pe) { kill(t); continue; }
    const len = pe.getTotalLength() || 1;
    t.p += (dt * 150) / len;
    if (t.p >= 1) {
      t.at = t.e[1];
      t.e = null;
      t.hops++;
      flash(t.at);
      if (t.hops > 45) { sLost++; kill(t); stats(); }
      continue;
    }
    const q = pe.getPointAtLength(t.p * len);
    t.el.setAttribute('x', q.x);
    t.el.setAttribute('y', q.y);
  }

  stats();
  requestAnimationFrame(loop);
}

function kill(t) {
  t.el && t.el.remove();
  tokens = tokens.filter(x => x !== t);
}

function flash(id) {
  const g = gN.querySelector(`[data-id="${id}"]`);
  if (!g) return;
  g.classList.add('pulse');
  setTimeout(() => g.classList.remove('pulse'), 220);
}

/* ============ INICIALIZAÇÃO ============ */
(function init() {
  let ok = false;
  try {
    const s = JSON.parse(localStorage.getItem('g7-free') || 'null');
    if (s && s.nodes && s.nodes.length) {
      nodes = s.nodes;
      edges = s.edges;
      customN = s.customN || 1;
      ok = true;
    }
  } catch (e) {}
  if (!ok) loadFull();
  render();
  if (!localStorage.getItem('g7-seen')) {
    $('#mHelp').classList.add('show');
    try { localStorage.setItem('g7-seen', '1'); } catch (e) {}
  }
})();
