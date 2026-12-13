/* =====================================================================
   ESTADO E REGRAS — roteiro da noite, placar e o que cada ação faz.
   O placar nunca é editado na tela: ele muda só por ações daqui.
   ===================================================================== */
window.Jogo = (() => {
  const Z = window.QUIZ;
  const P = Z.perguntas;

  // ---------------- roteiro: a sequência de telas da noite ----------------
  const R = [];
  R.push({ tipo: 'abertura', titulo: 'Abertura' });
  R.push({ tipo: 'regras', titulo: 'Regras da noite' });
  R.push({ tipo: 'torcidas', titulo: 'As torcidas escolhem o nome' });
  // título no controle: a categoria e a posição da pergunta dentro dela
  const tit = (id, k, a) => P[id].rotulo + ' · ' + (k + 1) + ' de ' + a.length;
  R.push({ tipo: 'divisor', titulo: 'Categoria · Melhor citação', round: 1, nome: 'Melhor citação', sub: 'As frases que vocês mesmos escreveram na planilha', mundo: 'cin' });
  Z.r1.forEach((id, k, a) => R.push({ tipo: 'pergunta', id, titulo: tit(id, k, a) }));
  R.push({ tipo: 'placar', titulo: 'Placar · depois de Melhor citação' });
  R.push({ tipo: 'divisor', titulo: 'Categoria · Sinopse ruim', round: 2, nome: 'Sinopse ruim', sub: 'Cada sinopse é verdadeira, só que contada do jeito errado', mundo: 'cin' });
  Z.r2.forEach((id, k, a) => R.push({ tipo: 'pergunta', id, titulo: tit(id, k, a) }));
  R.push({ tipo: 'placar', titulo: 'Placar · depois de Sinopse ruim' });
  R.push({ tipo: 'divisor', titulo: 'Homenagem · Hall da Fama', round: 'hall', cat: 'Homenagem especial', nome: 'Hall da Fama', sub: 'Os recordes do clube desde 2022, valendo 1 ponto na campainha', mundo: 'cin' });
  Z.rh.forEach((id, k, a) => R.push({ tipo: 'pergunta', id, titulo: tit(id, k, a) }));
  R.push({ tipo: 'revelacao', titulo: 'Hall da Fama · Quem escolhe melhor' });
  R.push({ tipo: 'divisor', titulo: 'Rodada das torcidas · Prêmio do Público', round: 'publico', cat: 'Só para as torcidas', nome: 'Prêmio do Público', sub: 'Sola e Rafa descansam. A cena vai abrindo e cada acerto vale ponto e ficha para o Senhor dos Anéis', mundo: 'cin' });
  Z.rp.forEach((id, k, a) => R.push({ tipo: 'pergunta', id, titulo: tit(id, k, a) }));
  R.push({ tipo: 'placar', titulo: 'Placar · depois do Prêmio do Público' });
  R.push({ tipo: 'divisor', titulo: 'Categoria · Melhor fotografia', round: 3, nome: 'Melhor fotografia', sub: 'Um detalhe de um filme do clube. Quanto antes acertar, mais pontos', mundo: 'cin' });
  Z.r3.forEach((id, k, a) => R.push({ tipo: 'pergunta', id, titulo: tit(id, k, a) }));
  R.push({ tipo: 'placar', titulo: 'Placar · depois de Melhor fotografia' });
  R.push({ tipo: 'divisor', titulo: 'Categoria especial · O Senhor dos Anéis', round: 4, nome: 'O Senhor dos Anéis', sub: 'Do Condado ao Monte da Perdição. Só vale o filme, versão estendida', mundo: 'sda' });
  R.push({ tipo: 'itens', titulo: 'Round 4 · Itens da jornada' });
  Z.r4.forEach(e => {
    R.push({ tipo: 'mapa', etapa: e.etapa, titulo: 'Mapa · ' + e.t });
    e.ids.forEach((id, k, a) => R.push({ tipo: 'pergunta', id, titulo: tit(id, k, a) }));
  });
  R.push({ tipo: 'placar', titulo: 'Placar · depois de O Senhor dos Anéis' });
  // retrospectiva: volta ao mundo, ano a ano, recordes e livros (sem pontos)
  R.push({ tipo: 'divisor', titulo: 'Retrospectiva', nome: 'Retrospectiva', cat: 'Clube do Filme Sofinha', sub: 'Desde 2022: 181 filmes, 18 livros e uma volta ao mundo', mundo: 'cin' });
  R.push({ tipo: 'retro', parte: 'mundo', titulo: 'Retrospectiva · A volta ao mundo' });
  window.RETRO.paradas.forEach((p, i) => R.push({ tipo: 'retro', parte: 'parada', i, titulo: 'Retrospectiva · ' + p.nome }));
  R.push({ tipo: 'retro', parte: 'anos', titulo: 'Retrospectiva · Ano a ano' });
  R.push({ tipo: 'retro', parte: 'recordes', titulo: 'Retrospectiva · Recordes' });
  R.push({ tipo: 'retro', parte: 'livros', titulo: 'Retrospectiva · Livros do clube' });
  R.push({ tipo: 'mapa', etapa: 5, titulo: 'Mapa · Monte da Perdição' });
  R.push({ tipo: 'pergunta', id: Z.fin, titulo: 'Round 5 · Monte da Perdição' });
  R.push({ tipo: 'pergunta', id: Z.des, titulo: 'Desempate (só se empatar)' });
  R.push({ tipo: 'placar', titulo: 'Placar final' });
  R.push({ tipo: 'coroacao', titulo: 'Coroação' });

  // ---------------- estado ----------------
  const novo = () => ({
    v: 1, rev: 0, pos: 0, fase: 'inicio',
    placar: { sola: 0, rafa: 0 },
    torcida: { sola: { pts: 0, fichas: 0 }, rafa: { pts: 0, fichas: 0 } },
    nomes: { sola: '', rafa: '' },   // nome que cada torcida escolheu; vazio = "Torcida do Sola"
    itens: { sola: { palantir: 1, anel: 1 }, rafa: { palantir: 1, anel: 1 } },
    gastoEtapa: {},           // "sola-2": fichas gastas pela torcida do Sola na etapa 2
    jornada: { sola: -1, rafa: -1 }, // etapa mais alta em que cada um pontuou
    res: {},                  // resultado de cada pergunta
    atual: {},                // efeitos da pergunta aberta: anel, nazgul, dica, vez
    apostas: { sola: null, rafa: null },
    timer: { running: false, remaining: 30000, total: 30000 },
    som: true
  });

  let S = novo();
  let fimLocal = 0;           // relógio do cronômetro, só deste aparelho
  const hist = [];
  const ouvintes = [];

  const passo = () => R[S.pos];
  const pergunta = () => { const p = passo(); return p && p.id ? P[p.id] : null; };
  const outro = (w) => (w === 'sola' ? 'rafa' : 'sola');
  const vezAtual = () => { const q = pergunta(); return q ? (S.atual.vez || q.vez) : null; };

  function restante() {
    if (!S.timer.running) return S.timer.remaining;
    return Math.max(0, fimLocal - Date.now());
  }
  function snapshot() { const c = JSON.parse(JSON.stringify(S)); c.timer.remaining = restante(); return c; }

  function aplicar(novoS, origem) {
    S = novoS;
    if (S.timer.running) fimLocal = Date.now() + S.timer.remaining;
    ouvintes.forEach(f => f(S, origem));
  }
  function mudar(fn, semHistorico) {
    if (!semHistorico) { hist.push(snapshot()); if (hist.length > 80) hist.shift(); }
    const s = snapshot();
    fn(s);
    s.rev = (S.rev || 0) + 1;
    aplicar(s, 'local');
  }

  // ---------------- navegação ----------------
  function abrirPasso(s, i) {
    s.pos = Math.max(0, Math.min(R.length - 1, i));
    s.atual = {};
    const p = R[s.pos];
    const q = p.id ? P[p.id] : null;
    const total = (q && q.tempo ? q.tempo : 30) * 1000;
    s.timer = { running: false, remaining: total, total };
    if (!q) s.fase = 'inicio';
    else if (s.res[q.id]) s.fase = 'revelacao';
    else if (q.tipo === 'sda') s.fase = 'preparo';
    else if (q.tipo === 'final') s.fase = 'apostas';
    else s.fase = 'pergunta';
  }
  const irPara = (i) => mudar(s => abrirPasso(s, i));
  const voltar = () => mudar(s => abrirPasso(s, s.pos - 1));
  function avancar() {
    const q = pergunta();
    mudar(s => {
      if (q && s.fase === 'preparo') { s.fase = 'pergunta'; return; }
      if (q && s.fase === 'apostas') { s.fase = 'pergunta'; return; }
      if (q && (s.fase === 'pergunta' || s.fase === 'roubo')) { s.fase = 'revelacao'; s.timer.running = false; return; }
      abrirPasso(s, s.pos + 1);
    });
  }

  // ---------------- cronômetro ----------------
  const tempo = {
    iniciar: () => mudar(s => { if (s.timer.remaining <= 0) s.timer.remaining = s.timer.total; s.timer.running = true; }, true),
    pausar: () => mudar(s => { s.timer.running = false; }, true),
    alternar: () => (S.timer.running ? tempo.pausar() : tempo.iniciar()),
    zerar: () => mudar(s => { s.timer = { running: false, remaining: s.timer.total, total: s.timer.total }; }, true)
  };

  // ---------------- pontuação ----------------
  function valorAcerto(q, s) {
    let v = q.pts || 0;
    if (q.tipo === 'ampliada') {
      const r = s.timer.remaining, t = s.timer.total;
      v = r > t * 2 / 3 ? 3 : r > t / 3 ? 2 : 1;
    }
    if (s.atual.anel) v *= 2;
    return v;
  }
  function marcarJornada(s, q, w) { if (q.tipo === 'sda') s.jornada[w] = Math.max(s.jornada[w], q.etapa); }

  function acertou() {
    const q = pergunta(); if (!q || !['texto', 'ampliada', 'sda'].includes(q.tipo)) return;
    mudar(s => {
      const w = s.atual.vez || q.vez, v = valorAcerto(q, s);
      s.placar[w] += v; marcarJornada(s, q, w);
      s.res[q.id] = { quem: w, ok: true, pts: v, anel: !!s.atual.anel };
      s.fase = 'revelacao'; s.timer.running = false;
    });
  }
  function errou() {
    const q = pergunta(); if (!q || !['texto', 'ampliada', 'sda'].includes(q.tipo)) return;
    mudar(s => {
      const w = s.atual.vez || q.vez;
      const perda = s.atual.anel ? q.pts : 0;
      s.placar[w] -= perda;
      s.res[q.id] = { quem: w, ok: false, pts: -perda, anel: !!s.atual.anel };
      s.fase = 'roubo';
      const t = 15000; s.timer = { running: false, remaining: t, total: t };
    });
  }
  function roubo(ok) {
    const q = pergunta(); if (!q || S.fase !== 'roubo') return;
    mudar(s => {
      const time = outro(s.res[q.id].quem);
      if (ok) { s.torcida[time].pts += 1; s.torcida[time].fichas += 1; s.res[q.id].roubo = time; }
      s.fase = 'revelacao'; s.timer.running = false;
    });
  }
  function campainha(w) { // w: 'sola' | 'rafa' | 'empate' | null
    const q = pergunta(); if (!q) return;
    mudar(s => {
      const v = q.pts || 1;
      if (w === 'empate') { s.placar.sola += 1; s.placar.rafa += 1; }
      else if (w) s.placar[w] += v;
      s.res[q.id] = { quem: w, ok: !!w, pts: w === 'empate' ? 1 : (w ? v : 0) };
      s.fase = 'revelacao'; s.timer.running = false;
    });
  }
  function publico(quem) { // Prêmio do Público: 'sola' | 'rafa' | 'ambas' | null (torcida, não jogador)
    const q = pergunta(); if (!q || q.tipo !== 'publico') return;
    mudar(s => {
      const ts = quem === 'ambas' ? ['sola', 'rafa'] : quem ? [quem] : [];
      ts.forEach(t => { s.torcida[t].pts += 1; s.torcida[t].fichas += 1; });
      s.res[q.id] = { quem: quem || null, ok: !!quem, publico: true };
      s.fase = 'revelacao'; s.timer.running = false;
    });
  }
  function livre(w, d) { // pontos soltos (Duelo dos Testículos)
    const q = pergunta(); if (!q) return;
    mudar(s => { s.placar[w] += d; const r = s.res[q.id] || { livre: { sola: 0, rafa: 0 } }; r.livre = r.livre || { sola: 0, rafa: 0 }; r.livre[w] += d; s.res[q.id] = r; });
  }

  // ---------------- itens do Senhor dos Anéis ----------------
  function podeGastar(s, time, n) {
    const q = pergunta(); const et = q && q.etapa != null ? q.etapa : 'x';
    const k = time + '-' + et;
    return s.torcida[time].fichas >= n && (s.gastoEtapa[k] || 0) + n <= 3;
  }
  function gastar(s, time, n) {
    const q = pergunta(); const k = time + '-' + (q && q.etapa != null ? q.etapa : 'x');
    s.torcida[time].fichas -= n; s.gastoEtapa[k] = (s.gastoEtapa[k] || 0) + n;
  }
  function anel() {
    const q = pergunta(); if (!q || q.tipo !== 'sda' || S.fase !== 'preparo') return;
    const w = vezAtual(); if (S.itens[w].anel < 1 || S.atual.anel) return;
    mudar(s => { s.itens[w].anel -= 1; s.atual.anel = true; });
  }
  function palantir() {
    const q = pergunta(); if (!q || q.tipo !== 'sda' || S.atual.dica) return;
    const w = vezAtual(); if (S.itens[w].palantir < 1) return;
    mudar(s => { s.itens[w].palantir -= 1; s.atual.dica = true; });
  }
  function comprarPalantir() { // a torcida do jogador da vez gasta 1 ficha
    const w = vezAtual(); if (!w || !podeGastar(S, w, 1)) return;
    mudar(s => { gastar(s, w, 1); s.itens[w].palantir += 1; });
  }
  function nazgul() { // a torcida do adversário gasta 2 fichas
    const q = pergunta(); if (!q || q.tipo !== 'sda' || S.atual.nazgul || S.fase === 'revelacao') return;
    const rival = outro(vezAtual()); if (!podeGastar(S, rival, 2)) return;
    mudar(s => { gastar(s, rival, 2); s.atual.nazgul = rival; s.timer = { running: false, remaining: 15000, total: 15000 }; });
  }

  // ---------------- aposta final ----------------
  function aposta(w, valor) {
    mudar(s => { const v = Math.max(0, Math.min(Math.max(0, s.placar[w]), Math.round(Number(valor) || 0))); s.apostas[w] = v; }, true);
  }
  function resultadoFinal(w, ok) {
    const q = pergunta(); if (!q || q.tipo !== 'final') return;
    mudar(s => {
      const r = s.res[q.id] || {};
      if (r[w] != null) return; // já marcado
      const v = s.apostas[w] || 0;
      s.placar[w] += ok ? v : -v; r[w] = ok; s.res[q.id] = r;
      if (r.sola != null && r.rafa != null) s.fase = 'revelacao';
    });
  }

  // ---------------- correções ----------------
  function ajuste(alvo, d) { // alvo: sola | rafa | tsola | trafa | fsola | frafa
    mudar(s => {
      if (alvo === 'sola' || alvo === 'rafa') s.placar[alvo] += d;
      else if (alvo[0] === 't') s.torcida[alvo.slice(1)].pts += d;
      else if (alvo[0] === 'f') s.torcida[alvo.slice(1)].fichas = Math.max(0, s.torcida[alvo.slice(1)].fichas + d);
    });
  }
  function batizar(nomes) { // { sola: 'Os Hobbits', rafa: '...' }
    mudar(s => {
      s.nomes = Object.assign({ sola: '', rafa: '' }, s.nomes);
      ['sola', 'rafa'].forEach(w => { if (nomes[w] != null) s.nomes[w] = String(nomes[w]).replace(/\s+/g, ' ').trim().slice(0, 32); });
    });
  }
  const trocarVez = () => { const q = pergunta(); if (!q || ['ambos'].includes(q.vez)) return; mudar(s => { s.atual.vez = outro(s.atual.vez || q.vez); }); };
  const som = () => mudar(s => { s.som = !s.som; }, true);
  function desfazer() { const h = hist.pop(); if (!h) return; h.rev = (S.rev || 0) + 1; aplicar(h, 'local'); }
  function reiniciar() { hist.length = 0; const n = novo(); n.rev = (S.rev || 0) + 1; aplicar(n, 'local'); }

  // ---------------- consultas para as telas ----------------
  function campeao() {
    const a = S.placar.sola, b = S.placar.rafa;
    const ta = S.torcida.sola.pts, tb = S.torcida.rafa.pts;
    return { duelo: a === b ? null : (a > b ? 'sola' : 'rafa'), torcida: ta === tb ? null : (ta > tb ? 'sola' : 'rafa') };
  }

  return {
    R, P, Z, get S() { return S; }, passo, pergunta, vezAtual, outro, restante, podeGastar: (t, n) => podeGastar(S, t, n),
    irPara, voltar, avancar, tempo, acertou, errou, roubo, campainha, publico, livre,
    anel, palantir, comprarPalantir, nazgul, aposta, resultadoFinal, ajuste, batizar, trocarVez, som, desfazer, reiniciar, campeao,
    snapshot, aplicarRemoto: (s) => { if ((s.rev || 0) > (S.rev || 0)) aplicar(s, 'remoto'); },
    carregar: (s) => { if (s && s.v === 1) aplicar(s, 'carregado'); },
    ouvir: (f) => ouvintes.push(f),
    temHistorico: () => hist.length > 0
  };
})();
