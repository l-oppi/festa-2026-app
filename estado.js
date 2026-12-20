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
  R.push({ tipo: 'torcidas', titulo: 'Competidores e times' });
  // título no controle: a categoria e a posição da pergunta dentro dela
  const tit = (id, k, a) => P[id].rotulo + ' · ' + (k + 1) + ' de ' + a.length;
  R.push({ tipo: 'divisor', titulo: 'Categoria · Melhor citação', round: 1, nome: 'Melhor citação', sub: 'As frases que vocês mesmos escreveram na planilha', mundo: 'cin' });
  Z.r1.forEach((id, k, a) => R.push({ tipo: 'pergunta', id, titulo: tit(id, k, a) }));
  R.push({ tipo: 'placar', titulo: 'Placar · depois de Melhor citação' });
  R.push({ tipo: 'divisor', titulo: 'Categoria · Sinopse ruim', round: 2, nome: 'Sinopse ruim', sub: 'Cada sinopse é verdadeira, só que contada do jeito errado', mundo: 'cin' });
  Z.r2.forEach((id, k, a) => R.push({ tipo: 'pergunta', id, titulo: tit(id, k, a) }));
  R.push({ tipo: 'placar', titulo: 'Placar · depois de Sinopse ruim' });
  R.push({ tipo: 'divisor', titulo: 'Homenagem · Hall da Fama', round: 'hall', cat: 'Só para as torcidas', nome: 'Hall da Fama', sub: 'Os recordes do clube desde 2022', mundo: 'cin' });
  Z.rh.forEach((id, k, a) => R.push({ tipo: 'pergunta', id, titulo: tit(id, k, a) }));
  R.push({ tipo: 'divisor', titulo: 'Categoria · Melhor fotografia', round: 3, nome: 'Melhor fotografia', sub: '', mundo: 'cin' });
  Z.r3.forEach((id, k, a) => R.push({ tipo: 'pergunta', id, titulo: tit(id, k, a) }));
  R.push({ tipo: 'placar', titulo: 'Placar · depois de Melhor fotografia' });
  R.push({ tipo: 'divisor', titulo: 'Rodada das torcidas · Prêmio do Público', round: 'publico', cat: 'Só para as torcidas', nome: 'Prêmio do Público', sub: 'Quebrando a quarta parede.', mundo: 'cin' });
  Z.rp.forEach((id, k, a) => R.push({ tipo: 'pergunta', id, titulo: tit(id, k, a) }));
  R.push({ tipo: 'placar', titulo: 'Placar · depois do Prêmio do Público' });
  R.push({ tipo: 'divisor', titulo: 'Categoria especial · O Senhor dos Anéis', round: 4, nome: 'O Senhor dos Anéis', sub: 'Do Condado ao Monte da Perdição', mundo: 'sda' });
  Z.r4.forEach(e => {
    R.push({ tipo: 'mapa', etapa: e.etapa, titulo: 'Mapa · ' + e.t });
    e.ids.forEach((id, k, a) => R.push({ tipo: 'pergunta', id, titulo: tit(id, k, a) }));
  });
  R.push({ tipo: 'placar', titulo: 'Placar · depois de O Senhor dos Anéis' });
  // retrospectiva: volta ao mundo, ano a ano, recordes e livros (sem pontos)
  R.push({ tipo: 'divisor', titulo: 'Retrospectiva', nome: 'Retrospectiva', cat: 'Clube do Filme Sofinha', sub: '', mundo: 'cin' });
  R.push({ tipo: 'retro', parte: 'mundo', titulo: 'Retrospectiva · A volta ao mundo' });
  window.RETRO.paradas.forEach((p, i) => R.push({ tipo: 'retro', parte: 'parada', i, titulo: 'Retrospectiva · ' + p.nome }));
  R.push({ tipo: 'retro', parte: 'anos', titulo: 'Retrospectiva · Ano a ano' });
  R.push({ tipo: 'retro', parte: 'recordes', titulo: 'Retrospectiva · Recordes' });
  R.push({ tipo: 'retro', parte: 'livros', titulo: 'Retrospectiva · Livros do clube' });
  R.push({ tipo: 'mapa', etapa: 5, titulo: 'Mapa · Monte da Perdição' });
  R.push({ tipo: 'pergunta', id: Z.fin, titulo: 'Monte da Perdição · pergunta final' });
  Z.des.forEach((id, n) => R.push({ tipo: 'pergunta', id, titulo: `Desempate ${n + 1} (só se empatar)` }));
  R.push({ tipo: 'coroacao', quem: 'torcida', titulo: 'A torcida campeã' });
  R.push({ tipo: 'coroacao', titulo: 'Coroação' });

  // ---------------- estado ----------------
  const novo = () => ({
    v: 1, rev: 0, pos: 0, fase: 'inicio',
    placar: { sola: 0, rafa: 0 },
    torcida: { sola: { pts: 0 }, rafa: { pts: 0 } },   // pontos que cada torcida conquistou (roubos e Prêmio do Público)
    nomes: { sola: '', rafa: '' },   // nome que cada torcida escolheu; vazio = "Torcida do Sola"
    itens: { sola: { palantir: 1, anel: 1 }, rafa: { palantir: 1, anel: 1 } },
    jornada: { sola: -1, rafa: -1 }, // etapa mais alta em que cada um pontuou
    res: {},                  // resultado de cada pergunta
    atual: {},                // efeitos da pergunta aberta: anel, dica, vez
    apostas: { sola: null, rafa: null },
    timer: { running: false, remaining: 30000, total: 30000 },
    som: true,
    tempoGeral: null,         // segundos escolhidos no controle para todas as perguntas (null = o de cada uma)
    projetor: { cor: 0, contraste: false }   // correção do amarelado do projetor (0 a 3) e contraste extra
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
    // tempo das perguntas: o que o controle escolheu vale para todas; senão, o de cada pergunta
    const total = (s.tempoGeral || (q && q.tempo) || 30) * 1000;
    s.timer = { running: false, remaining: total, total };
    if (!q) s.fase = 'inicio';
    else if (s.res[q.id]) s.fase = 'revelacao';
    else if (q.tipo === 'final') s.fase = 'apostas';
    else s.fase = 'pergunta';
  }
  const irPara = (i) => mudar(s => abrirPasso(s, i));
  // termina o quiz empatado: vai direto para a coroação (pula os desempates que faltam)
  const terminarEmpate = () => mudar(s => abrirPasso(s, R.findIndex(r => r.tipo === 'coroacao')));
  const voltar = () => mudar(s => abrirPasso(s, s.pos - 1));
  function avancar() {
    const q = pergunta();
    mudar(s => {
      if (q && s.fase === 'preparo') { s.fase = 'pergunta'; return; }
      if (q && s.fase === 'apostas') { s.fase = 'pergunta'; return; }
      if (q && (s.fase === 'pergunta' || s.fase === 'roubo')) { s.fase = 'revelacao'; s.timer.running = false; return; }
      // o desempate só entra na noite se o placar estiver empatado
      // (se ainda estiver empatado depois de um desempate, vem o próximo; se não, pula os que sobraram)
      let i = s.pos + 1;
      if (s.placar.sola !== s.placar.rafa) while (R[i] && Z.des.includes(R[i].id)) i++;
      abrirPasso(s, i);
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
    if (s.atual.anel) v *= 2;
    return v;
  }
  function ampAcertou(w) {
    const q = pergunta(); if (!q || q.tipo !== 'ampliada' || S.fase !== 'pergunta' || (S.atual.fora || {})[w]) return;
    mudar(s => {
      const v = q.pts;   // valor fixo: acertou, leva
      s.placar[w] += v; s.res[q.id] = { quem: w, ok: true, pts: v };
      s.fase = 'revelacao'; s.timer.running = false;
    });
  }
  function ampErrou(w) { // quem erra sai desta imagem; a animação segue para o outro
    const q = pergunta(); if (!q || q.tipo !== 'ampliada' || S.fase !== 'pergunta' || (S.atual.fora || {})[w]) return;
    mudar(s => {
      s.atual.fora = Object.assign({}, s.atual.fora, { [w]: true });
      if (s.atual.fora.sola && s.atual.fora.rafa) { s.res[q.id] = { quem: null, ok: false, fora: true }; s.fase = 'revelacao'; s.timer.running = false; }
      else if (s.timer.remaining > 0) s.timer.running = true;
    });
  }
  function marcarJornada(s, q, w) { if (q.tipo === 'sda') s.jornada[w] = Math.max(s.jornada[w], q.etapa); }

  function acertou() {
    const q = pergunta(); if (!q || !['texto', 'sda'].includes(q.tipo)) return;
    mudar(s => {
      const w = s.atual.vez || q.vez, v = valorAcerto(q, s);
      s.placar[w] += v; marcarJornada(s, q, w);
      s.res[q.id] = { quem: w, ok: true, pts: v, anel: !!s.atual.anel };
      s.fase = 'revelacao'; s.timer.running = false;
    });
  }
  // Errou: no Senhor dos Anéis a resposta aparece e segue o jogo. Nas outras categorias a pergunta vai
  // para as torcidas, que se revezam nas 4 alternativas (começa a do outro jogador) até uma acertar.
  const TEMPO_ROUBO = 15000;
  function errou() {
    const q = pergunta(); if (!q || !['texto', 'sda'].includes(q.tipo)) return;
    mudar(s => {
      const w = s.atual.vez || q.vez;
      const perda = s.atual.anel ? q.pts : 0;
      s.placar[w] -= perda;
      s.res[q.id] = { quem: w, ok: false, pts: -perda, anel: !!s.atual.anel };
      if (q.tipo === 'sda' || !q.opcoes) { s.fase = 'revelacao'; s.timer.running = false; return; }
      s.atual.roubo = { vez: outro(w), fora: [] };
      s.fase = 'roubo';
      s.timer = { running: false, remaining: TEMPO_ROUBO, total: TEMPO_ROUBO };
    });
  }
  // k: a alternativa que a torcida da vez escolheu (0 a 3), ou null para encerrar sem ponto
  function roubo(k) {
    const q = pergunta(); if (!q || S.fase !== 'roubo' || !S.atual.roubo) return;
    if (k != null && S.atual.roubo.fora.includes(k)) return;
    mudar(s => {
      const rb = s.atual.roubo, time = rb.vez;
      if (k === q.certa) {
        // acertou: 1 ponto para o jogador daquela torcida, e a torcida guarda o ponto na conta dela
        s.placar[time] += 1; s.torcida[time].pts += 1; s.res[q.id].roubo = time;
      } else if (k != null) {
        // errou: a alternativa sai e a vez passa para a outra torcida, com o tempo cheio
        rb.fora = rb.fora.concat(k); rb.vez = outro(time);
        s.timer = { running: false, remaining: TEMPO_ROUBO, total: TEMPO_ROUBO };
        return;
      }
      s.fase = 'revelacao'; s.timer.running = false;
    });
  }
  const vezRoubo = () => (S.atual.roubo ? S.atual.roubo.vez : null);
  function campainha(w, pts) { // w: 'sola' | 'rafa' | 'empate' | null; pts: só quando a resposta vale por partes
    const q = pergunta(); if (!q) return;
    mudar(s => {
      const v = pts || q.pts || 1;
      if (w === 'empate') { s.placar.sola += 1; s.placar.rafa += 1; }
      else if (w) s.placar[w] += v;
      s.res[q.id] = { quem: w, ok: !!w, pts: w === 'empate' ? 1 : (w ? v : 0), parcial: q.parcial && w && w !== 'empate' ? v : undefined };
      s.fase = 'revelacao'; s.timer.running = false;
    });
  }
  // Hall da Fama: o palpite certo de cada torcida (quem escolhe filmes melhores) vale 1 ponto da torcida; tocar de novo desfaz
  function palpite(w) {
    mudar(s => {
      s.palpite = Object.assign({}, s.palpite);
      s.palpite[w] = !s.palpite[w];
      s.torcida[w].pts += s.palpite[w] ? 1 : -1;
    });
  }
  function publico(quem) { // Prêmio do Público: 'sola' | 'rafa' | 'ambas' | null (torcida, não jogador)
    const q = pergunta(); if (!q || !['publico', 'torcida'].includes(q.tipo)) return;
    mudar(s => {
      const ts = quem === 'ambas' ? ['sola', 'rafa'] : quem ? [quem] : [];
      ts.forEach(t => { s.torcida[t].pts += 1; });
      s.res[q.id] = { quem: quem || null, ok: !!quem, publico: true };
      s.fase = 'revelacao'; s.timer.running = false;
    });
  }
  function livre(w, d) { // pontos soltos (Duelo dos Testículos)
    const q = pergunta(); if (!q) return;
    mudar(s => { s.placar[w] += d; const r = s.res[q.id] || { livre: { sola: 0, rafa: 0 } }; r.livre = r.livre || { sola: 0, rafa: 0 }; r.livre[w] += d; s.res[q.id] = r; });
  }

  // ---------------- itens do Senhor dos Anéis ----------------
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
  function ajuste(alvo, d) { // alvo: sola | rafa | tsola | trafa
    mudar(s => {
      if (alvo === 'sola' || alvo === 'rafa') s.placar[alvo] += d;
      else if (alvo[0] === 't') s.torcida[alvo.slice(1)].pts += d;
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
  // exportação em PDF: troca o estado só na memória, sem avisar ninguém, sem histórico e sem salvar
  function vitrine(s) { S = s; }
  function desfazer() { const h = hist.pop(); if (!h) return; h.rev = (S.rev || 0) + 1; aplicar(h, 'local'); }
  function reiniciar() { hist.length = 0; const n = novo(); n.rev = (S.rev || 0) + 1; n.tempoGeral = S.tempoGeral || null; n.projetor = S.projetor || n.projetor; aplicar(n, 'local'); }
  // ajuste de cor do projetor: vale para a TV inteira e continua depois de reiniciar o quiz
  function definirProjetor(mud) { mudar(s => { s.projetor = Object.assign({ cor: 0, contraste: false }, s.projetor, mud); }); }
  // o mesmo tempo para todas as perguntas; 0 volta ao tempo de cada uma. Se o cronômetro está parado, já vale para a tela aberta
  function definirTempo(seg) {
    mudar(s => {
      s.tempoGeral = seg > 0 ? seg : null;
      const q = P[(R[s.pos] || {}).id];
      if (q && !s.timer.running && s.fase !== 'roubo') { const t = (s.tempoGeral || q.tempo || 30) * 1000; s.timer = { running: false, remaining: t, total: t }; }
    });
  }

  // ---------------- consultas para as telas ----------------
  function campeao() {
    const a = S.placar.sola, b = S.placar.rafa;
    const ta = S.torcida.sola.pts, tb = S.torcida.rafa.pts;
    return { duelo: a === b ? null : (a > b ? 'sola' : 'rafa'), torcida: ta === tb ? null : (ta > tb ? 'sola' : 'rafa') };
  }

  return {
    R, P, Z, get S() { return S; }, passo, pergunta, vezAtual, outro, restante,
    irPara, terminarEmpate, voltar, avancar, vitrine, tempo, acertou, errou, roubo, vezRoubo, campainha, palpite, publico, livre, ampAcertou, ampErrou,
    anel, palantir, definirTempo, definirProjetor, aposta, resultadoFinal, ajuste, batizar, trocarVez, som, desfazer, reiniciar, campeao,
    snapshot, aplicarRemoto: (s) => { if ((s.rev || 0) > (S.rev || 0)) aplicar(s, 'remoto'); },
    carregar: (s) => { if (s && s.v === 1) aplicar(s, 'carregado'); },
    ouvir: (f) => ouvintes.push(f),
    temHistorico: () => hist.length > 0
  };
})();
