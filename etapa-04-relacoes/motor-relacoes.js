/**
 * Paçoca Ops — Simulador de Relações (Módulo 4)
 * Parte 3: Catálogo da Planta, Missões, Gestão de Estado e Motor de Relações
 * ECAA08 Automática (2026.2) — UNIFEI | Grupo 7
 */

/* ============ CATÁLOGO DA PLANTA (memorial descritivo do Grupo 7) ============ */
const SEC = {
  log: ['#eab308', 'Logística'],
  s100: ['#3b82f6', 'Setor 100'],
  s200: ['#f97316', 'Setor 200'],
  s300: ['#a855f7', 'Setor 300'],
  s400: ['#22c55e', 'Setor 400'],
  lab: ['#06b6d4', 'Qualidade'],
  cus: ['#94a3b8', 'Personalizado']
};

const CAT = {
  portaria: ['Portaria/Balança', '🚪', 'log'],
  silo: ['Silo LT-101', '🏗️', 's100'],
  peneira: ['Peneira M-101', '〰️', 's100'],
  secador: ['Secador TT-101', '♨️', 's100'],
  selopt: ['Seleção Óptica', '👁️', 's200'],
  forno: ['Forno TS-201', '🔥', 's200'],
  rolos: ['Rolos M-202', '⚙️', 's200'],
  moega: ['Moega WT-301', '⚖️', 's300'],
  moinhoA: ['Moinho A', '🔩', 's300'],
  moinhoB: ['Moinho B', '🔩', 's300'],
  moinhoC: ['Moinho Reserva', '🔧', 's300'],
  homog: ['Homog. HOM-301', '🌀', 's300'],
  pulmao: ['Moega Pulmão', '🫙', 's300'],
  prensa: ['Prensa PS-401', '🔨', 's400'],
  visao: ['Visão/Metal VS-401', '📷', 's400'],
  emb: ['Embaladora M-401', '📦', 's400'],
  palet: ['Paletização', '🧱', 's400'],
  galpaoB: ['Galpão B', '🏬', 'log'],
  docas: ['Docas', '🚚', 'log'],
  lab: ['Laboratório', '🧪', 'lab'],
  agv: ['AGV Amostrador', '🤖', 'lab']
};

const FULL_POS = {
  portaria: [90, 80],
  silo: [270, 80],
  peneira: [450, 80],
  secador: [630, 80],
  selopt: [810, 80],
  forno: [810, 230],
  rolos: [630, 230],
  moinhoA: [450, 190],
  moinhoB: [450, 310],
  moega: [630, 360],
  homog: [270, 250],
  pulmao: [110, 345],
  prensa: [270, 450],
  visao: [450, 520],
  emb: [610, 520],
  palet: [760, 520],
  galpaoB: [900, 440],
  docas: [950, 330]
};

const FULL_E = [
  ['portaria', 'silo'], ['silo', 'peneira'], ['peneira', 'secador'], ['secador', 'selopt'],
  ['selopt', 'forno'], ['forno', 'rolos'], ['rolos', 'moinhoA'], ['rolos', 'moinhoB'],
  ['moega', 'moinhoA'], ['moega', 'moinhoB'], ['moinhoA', 'homog'], ['moinhoB', 'homog'],
  ['homog', 'pulmao'], ['pulmao', 'prensa'], ['prensa', 'visao'], ['visao', 'emb'],
  ['emb', 'palet'], ['palet', 'galpaoB'], ['galpaoB', 'docas']
];

/* ============ DEFINIÇÃO DAS MISSÕES ============ */
const isPO = P => P.refl && P.anti && P.trans;

const MIS = [
  {
    t: 'Estado de operação',
    d: 'Faça a relação REFLEXIVA: toda máquina precisa de um laço (a R a = "está operando"). Não apague nada.',
    par: 4,
    n: [['silo', 150, 300], ['peneira', 400, 300], ['secador', 650, 300], ['forno', 900, 300]],
    e: [['silo', 'peneira'], ['peneira', 'secador'], ['secador', 'forno']],
    ok: P => P.refl
  },
  {
    t: 'Atalhos da esteira',
    d: 'Torne a relação TRANSITIVA: se o lote vai de a→b e b→c, deve existir o trajeto direto a→c. Sem apagar.',
    par: 6,
    n: [['portaria', 100, 260], ['silo', 300, 350], ['peneira', 500, 260], ['secador', 700, 350], ['forno', 900, 260]],
    e: [['portaria', 'silo'], ['silo', 'peneira'], ['peneira', 'secador'], ['secador', 'forno']],
    ok: P => P.trans
  },
  {
    t: 'Telemetria de mão dupla',
    d: 'Os moinhos precisam devolver dados ao CLP. Faça a relação SIMÉTRICA: toda ida deve ter volta.',
    par: 3,
    n: [['moinhoA', 200, 170], ['moinhoB', 200, 440], ['homog', 520, 300], ['pulmao', 840, 300]],
    e: [['moinhoA', 'homog'], ['moinhoB', 'homog'], ['homog', 'pulmao']],
    ok: P => P.sym
  },
  {
    t: 'Anel viário de mão única',
    d: 'Há pares bidirecionais no anel viário. Faça a relação ANTISSIMÉTRICA removendo UMA direção de cada par, mas mantendo todos os pontos conectados.',
    par: 3,
    n: [['portaria', 200, 300], ['silo', 450, 130], ['forno', 780, 200], ['docas', 620, 470]],
    e: [['portaria', 'silo'], ['silo', 'portaria'], ['silo', 'forno'], ['forno', 'silo'], ['forno', 'docas'], ['docas', 'portaria'], ['portaria', 'docas']],
    ok: (P, S) => P.anti && [['portaria', 'silo'], ['silo', 'forno'], ['forno', 'docas'], ['docas', 'portaria']].every(([a, b]) => S.has(a, b) || S.has(b, a)),
    keepE: false
  },
  {
    t: 'Hierarquia de precedência',
    d: 'Transforme em ORDEM PARCIAL: reflexiva + antissimétrica + transitiva. Os moinhos A e B ficam incomparáveis — e tudo bem!',
    par: 10,
    n: [['silo', 120, 300], ['peneira', 340, 300], ['forno', 570, 300], ['moinhoA', 830, 170], ['moinhoB', 830, 440]],
    e: [['silo', 'peneira'], ['peneira', 'forno'], ['forno', 'moinhoA'], ['forno', 'moinhoB']],
    ok: P => isPO(P)
  },
  {
    t: 'Fila única: ordem total',
    d: 'Agora a planta só tem UMA linha de moagem: faça uma ORDEM TOTAL (parcial + quaisquer dois vértices comparáveis).',
    par: 11,
    n: [['silo', 120, 300], ['peneira', 340, 300], ['forno', 570, 300], ['moinhoA', 830, 170], ['moinhoB', 830, 440]],
    e: [['silo', 'peneira'], ['peneira', 'forno'], ['forno', 'moinhoA'], ['forno', 'moinhoB']],
    ok: P => isPO(P) && P.total
  },
  {
    t: 'Moinhos intercambiáveis',
    d: 'Os três moinhos fazem o mesmo trabalho. Construa uma RELAÇÃO DE EQUIVALÊNCIA (reflexiva + simétrica + transitiva).',
    par: 7,
    n: [['moinhoA', 200, 430], ['moinhoB', 520, 170], ['moinhoC', 840, 430]],
    e: [['moinhoA', 'moinhoB'], ['moinhoB', 'moinhoC']],
    ok: P => P.refl && P.sym && P.trans
  }
];

/* ============ ESTADO GLOBAL E PERSISTÊNCIA ============ */
let nodes = [];
let edges = [];
let actions = 0;
let hist = [];
let mode = 'select';
let armed = null;
let sel = null;
let edgeSrc = null;
let dragFlag = false;
let drag = null;
let hoverN = null;
let hoverE = null;
let hl = null;
let mission = null;
let customN = 1;
let sandbox = null;
let sound = true;
let won = false;

const $ = s => document.querySelector(s);
const K = (a, b) => a + '>' + b;
const has = (a, b) => edges.some(e => e[0] === a && e[1] === b);
const nd = id => nodes.find(n => n.id === id);
const lab = id => (nd(id) ? nd(id).label : id);
const col = n => SEC[n.sec][0];
const L = a => (a.length > 4 ? a.slice(0, 4).join(', ') + ` +${a.length - 4}` : a.join(', '));

let prog = {};
try {
  prog = JSON.parse(localStorage.getItem('g7-prog') || '{}');
} catch (e) {}

const saveProg = () => {
  try {
    localStorage.setItem('g7-prog', JSON.stringify(prog));
  } catch (e) {}
};

const saveFree = () => {
  if (!mission) {
    try {
      localStorage.setItem('g7-free', JSON.stringify({ nodes, edges, customN }));
    } catch (e) {}
  }
};

function mkNode(id, x, y) {
  const c = CAT[id];
  return { id, label: c[0], ico: c[1], sec: c[2], x, y };
}

function loadFull() {
  nodes = Object.keys(FULL_POS).map(id => mkNode(id, ...FULL_POS[id]));
  edges = FULL_E.map(e => [...e]);
}

function snap() {
  hist.push(JSON.stringify({ nodes, edges, actions }));
  if (hist.length > 120) hist.shift();
}

function undo() {
  const s = hist.pop();
  if (!s) return toast('Nada para desfazer');
  const o = JSON.parse(s);
  nodes = o.nodes;
  edges = o.edges;
  actions = o.actions;
  sel = null;
  edgeSrc = null;
  render();
  beep(300);
}

/* ============ MUTADORES DO GRAFO ============ */
function addNode(id, label, ico, sec, x, y) {
  snap();
  nodes.push({
    id,
    label,
    ico,
    sec,
    x: Math.max(40, Math.min(1000, x)),
    y: Math.max(50, Math.min(560, y))
  });
  actions++;
  beep(520);
  render();
}

function addEdge(a, b, free) {
  if (has(a, b)) {
    toast('Essa aresta já existe');
    return false;
  }
  snap();
  edges.push([a, b]);
  if (!free) actions++;
  beep(a === b ? 700 : 600);
  render();
  return true;
}

function delEdge(a, b) {
  snap();
  edges = edges.filter(e => !(e[0] === a && e[1] === b));
  actions++;
  sel = null;
  beep(240);
  render();
}

function delNode(id) {
  snap();
  nodes = nodes.filter(n => n.id !== id);
  edges = edges.filter(e => e[0] !== id && e[1] !== id);
  actions++;
  sel = null;
  beep(220);
  render();
}

/* ============ MOTOR DE PROPRIEDADES DAS RELAÇÕES ============ */
function props() {
  const ids = nodes.map(n => n.id);
  const S = new Set(edges.map(e => K(e[0], e[1])));
  const h = (a, b) => S.has(K(a, b));
  const P = { n: ids.length, m: edges.length };

  P.reflV = ids.filter(a => !h(a, a));
  P.symV = edges.filter(([a, b]) => a !== b && !h(b, a));
  P.antiV = edges.filter(([a, b]) => a < b && h(b, a));

  const tv = new Map();
  for (const [a, b] of edges) {
    for (const [b2, c] of edges) {
      if (b === b2 && !h(a, c)) {
        const k = K(a, c);
        if (!tv.has(k)) tv.set(k, [a, c, b]);
      }
    }
  }
  P.transV = [...tv.values()];

  P.totV = [];
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      if (!h(ids[i], ids[j]) && !h(ids[j], ids[i])) {
        P.totV.push([ids[i], ids[j]]);
      }
    }
  }

  P.refl = P.reflV.length === 0;
  P.sym = P.symV.length === 0;
  P.anti = P.antiV.length === 0;
  P.trans = P.transV.length === 0;
  P.total = P.totV.length === 0;
  P.irrefl = !edges.some(e => e[0] === e[1]);
  return P;
}

function classify(P) {
  if (!P.n) return { c: '', t: 'Planta vazia', d: 'Adicione vértices para começar.' };
  if (isPO(P)) {
    return P.total
      ? { c: 'po', t: '🏆 ORDEM TOTAL', d: 'Reflexiva + antissimétrica + transitiva, e quaisquer dois vértices são comparáveis: é uma linha de produção totalmente sequencial (cadeia).' }
      : { c: 'po', t: '🥇 ORDEM PARCIAL', d: `Reflexiva + antissimétrica + transitiva. Existem ${P.totV.length} par(es) incomparável(is) (ramos paralelos), por isso não é total.` };
  }
  if (P.refl && P.sym && P.trans) {
    return { c: 'eq', t: '♻️ RELAÇÃO DE EQUIVALÊNCIA', d: 'Reflexiva + simétrica + transitiva: máquinas intercambiáveis formam classes. Não é ordem (a menos que não haja pares distintos).' };
  }
  if (P.irrefl && P.anti && P.trans) {
    return { c: 'pre', t: '🥈 Ordem parcial ESTRITA', d: 'Irreflexiva + antissimétrica + transitiva. Falta só a reflexividade (laços) para virar ordem parcial (≤).' };
  }
  if (P.refl && P.trans) {
    return { c: 'pre', t: '🥉 Pré-ordem', d: 'Reflexiva + transitiva, mas não antissimétrica: há ciclos entre máquinas distintas.' };
  }
  return {
    c: '',
    t: '❌ Não é ordem',
    d: 'Para ser ordem parcial faltam: ' + [!P.refl && 'reflexiva', !P.anti && 'antissimétrica', !P.trans && 'transitiva'].filter(Boolean).join(', ') + '.'
  };
}

function autoFix(k) {
  const P = props();
  snap();
  if (k === 'refl') P.reflV.forEach(a => edges.push([a, a]));
  if (k === 'sym') P.symV.forEach(([a, b]) => edges.push([b, a]));
  if (k === 'anti') {
    const rm = new Set(P.antiV.map(([a, b]) => K(b, a)));
    edges = edges.filter(e => !rm.has(K(e[0], e[1])));
  }
  if (k === 'trans') {
    let ch = true;
    while (ch) {
      ch = false;
      const q = props().transV;
      q.forEach(([a, c]) => {
        if (!has(a, c)) {
          edges.push([a, c]);
          ch = true;
        }
      });
    }
  }
  if (k === 'total') P.totV.forEach(([a, b]) => edges.push([a, b]));
  actions += 5;
  beep(450);
  hl = null;
  render();
  toast('Correção automática aplicada (+5 ações)');
}

/* ============ CONTROLE DE MISSÕES ============ */
function checkMission(P) {
  if (mission === null || won) return;
  const m = MIS[mission];
  const nodesOk = m.n.every(([id]) => nd(id));
  const edgesOk = m.keepE === false || m.e.every(([a, b]) => has(a, b));
  if (!nodesOk || !edgesOk) return;
  if (m.ok(P, { has })) {
    won = true;
    beep(880);
    setTimeout(() => { beep(1100); }, 120);
    const st = actions <= m.par ? 3 : actions <= Math.ceil(m.par * 1.5) ? 2 : 1;
    prog[mission] = Math.max(prog[mission] || 0, st);
    saveProg();
    renderMiss();
    $('#winBox').innerHTML =
      `<div class="big">${'⭐'.repeat(st)}${'☆'.repeat(3 - st)}</div>` +
      `<h2 style="text-align:center">Missão cumprida!</h2>` +
      `<p style="text-align:center">${classify(P).t}<br>Você usou <b>${actions}</b> ações (par: ${m.par}).</p>` +
      `<p style="text-align:center">` +
      (mission < MIS.length - 1 ? `<button class="pri" id="bNext">Próxima missão ➡️</button> ` : '🎉 Você zerou o jogo! ') +
      `<button id="bRetry">🔁 Tentar de novo</button> ` +
      `<button onclick="closeM('mWin')">Continuar editando</button> ` +
      `<button id="bFree2">🏭 Modo livre</button></p>`;
    $('#mWin').classList.add('show');
    $('#bNext') && ($('#bNext').onclick = () => { closeM('mWin'); startMission(mission + 1); });
    $('#bRetry').onclick = () => { closeM('mWin'); startMission(mission); };
    $('#bFree2').onclick = () => { closeM('mWin'); goFree(); };
  }
}

function startMission(i) {
  if (mission === null) sandbox = { nodes, edges, customN };
  mission = i;
  won = false;
  const m = MIS[i];
  nodes = m.n.map(([id, x, y]) => mkNode(id, x, y));
  edges = m.e.map(e => [...e]);
  actions = 0;
  hist = [];
  sel = null;
  edgeSrc = null;
  hl = null;
  armed = null;
  mode = 'select';
  resetSim();
  render();
  setTab('props');
  toast('Missão ' + (i + 1) + ': ' + m.t);
}

function goFree() {
  if (mission === null) return;
  mission = null;
  won = false;
  if (sandbox) {
    nodes = sandbox.nodes;
    edges = sandbox.edges;
    customN = sandbox.customN;
  } else {
    loadFull();
  }
  hist = [];
  actions = 0;
  sel = null;
  hl = null;
  resetSim();
  render();
  toast('Modo livre');
}
