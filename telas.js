/* =====================================================================
   TELAS DA TV — noite de premiação: tapete vermelho, cordão de veludo,
   envelope lacrado. Um desenho por tipo de tela, todos lendo o mesmo estado.
   ===================================================================== */
window.Telas = (() => {
  const J = window.Jogo;
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NOME = { sola: 'Sola', rafa: 'Rafa' };
  const num = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));
  const pontos = (n) => n + (Math.abs(n) === 1 ? ' ponto' : ' pontos');

  // ---------------- peças ----------------
  const foto = (w, cls) => `<div class="foto ${w} ${cls || ''}"><img src="img/${w}.jpg" alt="" onerror="this.remove()"><span>${NOME[w][0]}</span></div>`;
  function imagem(arq, tipo, extra) {
    return `<div class="imgbox ${tipo}" ${extra || ''}><img src="img/${esc(arq)}" alt="" onerror="this.parentNode.classList.add('vazio');this.remove()"><div class="falta"><b>${tipo === 'poster' ? 'Pôster' : tipo === 'frame' ? 'Frame' : 'Cena'}</b><span>img/${esc(arq)}</span></div></div>`;
  }
  const placarTopo = (S) => `<div class="topo-placar"><span class="sola">Sola <b>${num(S.placar.sola)}</b></span><span class="rafa">Rafa <b>${num(S.placar.rafa)}</b></span></div>`;
  function cron(S) {
    const tot = S.timer.total, r = J.restante();
    const fr = tot ? r / tot : 0, C = 2 * Math.PI * 88;
    const alerta = S.atual.nazgul || S.fase === 'roubo';
    return `<div class="cron ${alerta ? 'alerta' : ''} ${r <= 5000 && S.timer.running ? 'acabando' : ''}"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88" class="trilho"/><circle id="cron-arco" cx="100" cy="100" r="88" class="arco" stroke-dasharray="${(C * fr).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 100 100)"/></svg><div><b id="cron-num">${Math.ceil(r / 1000)}</b><span>segundos</span></div></div>`;
  }
  const logo = () => (window.App && App.logo ? `<img class="logo" src="${App.logo}" alt="">` : '');

  // estatueta simples, dourada
  const estatueta = `<svg class="estatueta" viewBox="0 0 60 150" aria-hidden="true"><circle cx="30" cy="14" r="9"/><path d="M22 26h16l-3 44 5 4-4 34h-12l-4-34 5-4z"/><rect x="14" y="112" width="32" height="10" rx="2"/><rect x="8" y="124" width="44" height="22" rx="3"/></svg>`;

  // tapete vermelho em perspectiva, com balizas e cordões de veludo
  function tapete() {
    const H = 400, B = 720, topoE = 596, topoD = 684, baseE = 250, baseD = 1030;
    const ts = [0.12, 0.3, 0.52, 0.78, 1.04];
    const lado = (x0, x1, dir) => ts.map(t => {
      const y = H + (B - H) * t, x = x0 + (x1 - x0) * t + dir * (14 + 70 * t);
      return { x, y, h: 18 + 96 * t, w: 2 + 6 * t };
    });
    const E = lado(topoE, baseE, -1), D = lado(topoD, baseD, 1);
    const postes = (L) => L.map(p => `<rect x="${(p.x - p.w / 2).toFixed(1)}" y="${(p.y - p.h).toFixed(1)}" width="${p.w.toFixed(1)}" height="${p.h.toFixed(1)}" class="poste"/><circle cx="${p.x.toFixed(1)}" cy="${(p.y - p.h).toFixed(1)}" r="${(p.w * 1.1).toFixed(1)}" class="poste"/><ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="${(p.w * 2.4).toFixed(1)}" ry="${(p.w * 0.7).toFixed(1)}" class="poste"/>`).join('');
    const cordas = (L) => L.slice(0, -1).map((p, i) => {
      const q = L[i + 1], ax = p.x, ay = p.y - p.h * 0.82, bx = q.x, by = q.y - q.h * 0.82;
      return `<path d="M${ax.toFixed(1)} ${ay.toFixed(1)} Q${((ax + bx) / 2).toFixed(1)} ${(Math.max(ay, by) + 10 + 40 * i / 4).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}" class="corda" style="stroke-width:${(2 + i * 1.6).toFixed(1)}"/>`;
    }).join('');
    return `<svg class="cena-tapete" viewBox="0 0 1280 720" aria-hidden="true">
      <defs><linearGradient id="veludo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A0C14"/><stop offset="1" stop-color="#8E1B26"/></linearGradient>
      <radialGradient id="luz" cx="0.5" cy="0" r="1"><stop offset="0" stop-color="#FFF4DC" stop-opacity=".16"/><stop offset="1" stop-color="#FFF4DC" stop-opacity="0"/></radialGradient></defs>
      <path d="M120 0 L420 0 L720 720 L80 720 Z" fill="url(#luz)"/><path d="M860 0 L1160 0 L1200 720 L560 720 Z" fill="url(#luz)"/>
      <path d="M${topoE} ${H} L${topoD} ${H} L${baseD} ${B} L${baseE} ${B} Z" fill="url(#veludo)"/>
      <path d="M${topoE} ${H} L${baseE} ${B}M${topoD} ${H} L${baseD} ${B}" class="borda-tapete"/>
      ${cordas(E)}${cordas(D)}${postes(E)}${postes(D)}</svg>`;
  }

  // cordão de veludo: o progresso dentro da categoria
  function cordao(q) {
    const ids = J.R.filter(r => r.tipo === 'pergunta' && J.P[r.id].round === q.round && J.P[r.id].etapa === q.etapa).map(r => r.id);
    const i = ids.indexOf(q.id), n = ids.length;
    if (n < 2 || i < 0) return '';
    const W = 1152, pad = 10, passo = (W - 2 * pad) / (n - 1);
    const xs = ids.map((_, k) => pad + k * passo);
    const cordas = xs.slice(0, -1).map((x, k) => `<path d="M${x.toFixed(1)} 14 Q${(x + passo / 2).toFixed(1)} 34 ${(x + passo).toFixed(1)} 14" class="${k < i ? 'feita' : ''}"/>`).join('');
    const postes = xs.map((x, k) => `<rect x="${(x - 2).toFixed(1)}" y="12" width="4" height="26" class="${k <= i ? 'ok' : ''}"/><circle cx="${x.toFixed(1)}" cy="11" r="${k === i ? 7 : 5}" class="${k <= i ? 'ok' : ''} ${k === i ? 'atual' : ''}"/>`).join('');
    return `<svg class="cordao" viewBox="0 0 1152 44" aria-label="Pergunta ${i + 1} de ${n}">${cordas}${postes}</svg>`;
  }

  // ---------------- telas fixas ----------------
  function abertura() {
    return `<section class="tela gala tapete-cena">${tapete()}${logo()}
      <div class="ab-texto"><p class="kick">O Clube do Filme apresenta</p><h1>Quiz de fim de ano</h1>
      <p class="data">19 de dezembro de 2026 · cinco categorias, um campeão</p></div>
      <p class="chegada"><span class="sola">Sola</span><em>e</em><span class="rafa">Rafa</span></p></section>`;
  }
  function regras() {
    const cs = [['1', 'Melhor citação', 'Duelo, a torcida pode roubar'], ['2', 'Pior sinopse', 'Duelo, a torcida pode roubar'], ['3', 'Melhor fotografia', 'Duelo, a torcida pode roubar'], ['4', 'O Senhor dos Anéis', 'Categoria especial'], ['5', 'Monte da Perdição', 'Aposta final']];
    const rg = [['Duelo', 'Sola e Rafa respondem alternados, sem campainha, com 30 segundos cada'], ['Roubo', 'Errou, a torcida do outro tenta. Roubo certo vale 1 ficha'], ['Fichas', 'Na categoria especial compram um Palantír ou soltam um Nazgûl no rival']];
    return `<section class="tela gala regras"><p class="kick">Como funciona a noite</p><h2>Cinco categorias até o campeão</h2>
      <ol class="cats">${cs.map((c, i) => `<li class="${i === 4 ? 'fim' : ''}"><b>${c[0]}</b><strong>${c[1]}</strong><span>${c[2]}</span></li>`).join('')}</ol>
      <div class="rg">${rg.map(r => `<div><strong>${r[0]}</strong><span>${r[1]}</span></div>`).join('')}</div></section>`;
  }
  function divisor(p) {
    const cortina = p.mundo === 'cin' ? '<div class="cortina e"></div><div class="cortina d"></div>' : '';
    return `<section class="tela ${p.mundo === 'cin' ? 'gala' : p.mundo} divisor">${cortina}<div class="div-texto"><p class="kick">${esc(p.cat)}</p><h1>${esc(p.nome)}</h1><p class="sub">${esc(p.sub)}</p></div></section>`;
  }
  function placar(S, titulo) {
    const card = (w) => `<div class="pc ${w}"><h3>${NOME[w]}</h3><b class="grande">${num(S.placar[w])}</b>
      <p>Torcida do ${NOME[w]}<span>${S.torcida[w].pts} ${S.torcida[w].pts === 1 ? 'ponto' : 'pontos'} · ${S.torcida[w].fichas} ${S.torcida[w].fichas === 1 ? 'ficha' : 'fichas'}</span></p></div>`;
    return `<section class="tela gala placar">${logo()}<p class="kick">${esc((s => s.charAt(0).toUpperCase() + s.slice(1))(titulo.replace('Placar · ', '')))}</p><h2>Placar</h2><div class="pcs">${card('sola')}${card('rafa')}</div></section>`;
  }
  function revelacaoHall() {
    const c = (w, m, rest) => `<div class="pc ${w}"><h3>Filmes do ${NOME[w]} em 2026</h3><b class="grande">${m}</b><p>${rest}</p></div>`;
    return `<section class="tela gala placar"><p class="kick">Hall da Fama · a revelação</p><h2>Quem escolhe filmes melhores</h2>
      <div class="pcs">${c('sola', '8,46', 'Média de 19 filmes. Desde 2022: 7,51')}${c('rafa', '7,92', 'Média de 18 filmes. Desde 2022: 7,83')}</div>
      <p class="pe">Antes de mostrar, cada torcida aposta 1 ficha. Quem acertar recebe a ficha de volta em dobro</p></section>`;
  }
  function itens() {
    const it = [['Palantír', 'Pede uma dica. Uma vez por jogador; a torcida pode comprar outro por 1 ficha'], ['O Um Anel', 'Anuncie antes de ver a pergunta. Acerto vale o dobro, erro tira o valor da pergunta'], ['Nazgûl', 'A torcida do rival gasta 2 fichas e o tempo cai de 30 para 15 segundos']];
    return `<section class="tela sda itens"><p class="kick">O Senhor dos Anéis · itens da jornada</p><h2>Dois itens para a viagem, e um perigo</h2>
      <div class="rg">${it.map((r, i) => `<div class="${i === 2 ? 'perigo' : ''}"><i></i><strong>${r[0]}</strong><span>${r[1]}</span></div>`).join('')}</div></section>`;
  }
  function coroacao(S) {
    const c = J.campeao();
    const nome = c.duelo ? NOME[c.duelo] : 'Empate';
    const tor = c.torcida ? 'Torcida campeã: Torcida do ' + NOME[c.torcida] : 'As torcidas empataram';
    return `<section class="tela gala tapete-cena coroa">${tapete()}${logo()}
      <div class="co-texto">${estatueta}<p class="kick">E o campeão do Clube do Filme 2026 é</p><h1 class="${c.duelo || ''}">${nome}</h1>
      <p class="data">${num(S.placar.sola)} a ${num(S.placar.rafa)} · ${tor}</p></div></section>`;
  }

  // ---------------- mapa da jornada ----------------
  const STOPS = [
    { n: 'O Condado', p: '1 ponto', x: 439, y: 242, lado: 'b' }, { n: 'Valfenda', p: '2 pontos', x: 783, y: 236, lado: 'd' },
    { n: 'Moria', p: '3 pontos', x: 765, y: 341, lado: 'e' }, { n: 'Abismo de Helm', p: '5 pontos', x: 778, y: 544, lado: 'e' },
    { n: 'Minas Tirith', p: '8 pontos', x: 1033, y: 624, lado: 'e' }, { n: 'Monte da Perdição', p: 'Aposta final', x: 1143, y: 593, lado: 'b', fim: true }
  ];
  const LEGS = [
    [[541, 246], [630, 238], [713, 243], [783, 236]], [[753, 282], [765, 341]],
    [[802, 343], [836, 384], [917, 427], [939, 533], [870, 525], [778, 544]],
    [[825, 571], [887, 589], [973, 606], [1033, 624]], [[1046, 625], [1084, 616], [1143, 593]]
  ];
  const rota = (n) => { let d = `M${STOPS[0].x} ${STOPS[0].y}`; for (let i = 0; i < n; i++) d += LEGS[i].map(p => ` L${p[0]} ${p[1]}`).join(''); return d; };
  function mapa(S, p) {
    const et = p.etapa;
    const posS = Math.max(0, S.jornada.sola), posR = Math.max(0, S.jornada.rafa);
    const stops = STOPS.map((s, i) => `<div class="st ${s.fim ? 'fim' : i <= et ? 'ok' : ''} ${i === et ? 'atual' : ''}" style="left:${s.x}px;top:${s.y}px"><b>${i + 1}</b></div>
        <div class="rot ${s.lado} ${s.fim ? 'fim' : ''}" style="left:${s.x}px;top:${s.y}px"><strong>${s.n}</strong><span>${s.p}</span></div>`).join('');
    const marc = (w, pos, dx) => `<div class="marc ${w}" style="left:${STOPS[pos].x + dx}px;top:${STOPS[pos].y - 62}px">${foto(w)}</div>`;
    const junto = posS === posR;
    const tit = STOPS[et];
    const sub = tit.fim ? 'Aposta final' : pontos(J.Z.etapas[et].pts) + ' por acerto';
    return `<section class="tela sda mapa"><img class="fundo" src="mapa.jpg" alt="Mapa da Terra-média">
      <svg viewBox="0 0 1280 720" aria-hidden="true"><path d="${rota(5)}" class="toda"/><path d="${rota(5)}" class="pont"/><path d="${rota(et)}" class="feita"/></svg>
      ${stops}${marc('sola', posS, junto ? -30 : 0)}${marc('rafa', posR, junto ? 30 : 0)}
      ${placarTopo(S)}<div class="cartao ${tit.fim ? 'fim' : ''}"><p class="kick">Categoria especial · A Jornada</p><h2>${tit.n}</h2><span>${sub}</span></div></section>`;
  }

  // ---------------- perguntas ----------------
  function selo(S, q) {
    const r = S.res[q.id]; if (!r || q.tipo === 'final') return '';
    if (r.livre) return `<p class="selo">Sola +${r.livre.sola} · Rafa +${r.livre.rafa}</p>`;
    if (r.quem === 'empate') return '<p class="selo">Empate, 1 ponto para cada</p>';
    if (!r.quem) return '<p class="selo nada">Ninguém acertou</p>';
    if (r.ok) return `<p class="selo ${r.quem}">${NOME[r.quem]} acertou · +${pontos(r.pts)}${r.anel ? ' com o Anel' : ''}</p>`;
    return `<p class="selo nada">${NOME[r.quem]} errou${r.pts ? ' · ' + num(r.pts) : ''}${r.roubo ? ' · a Torcida do ' + NOME[r.roubo] + ' roubou' : ''}</p>`;
  }
  function rodape(S, q) {
    const w = J.vezAtual();
    const vez = q.vez === 'ambos' ? 'Os dois respondem' : 'Vez do ' + NOME[w];
    const v = q.pts * (S.atual.anel ? 2 : 1);
    const pts = q.tipo === 'final' ? 'Vale a aposta' : q.tipo === 'ampliada' ? 'Até 3 pontos' : pontos(v);
    return `<footer><p><span class="vez ${q.vez === 'ambos' ? '' : w}">${esc(vez)}</span><span>${esc(pts)}</span>${q.rodape ? `<span class="rod">${esc(q.rodape)}</span>` : ''}</p>${cordao(q)}</footer>`;
  }
  function itensJogador(S, w) {
    const i = S.itens[w];
    return `<div class="inv ${w}"><b>${NOME[w]}</b><span class="${i.palantir ? '' : 'usado'}">Palantír${i.palantir > 1 ? ' ×' + i.palantir : ''}</span><span class="${i.anel ? '' : 'usado'}">Anel</span></div>`;
  }
  const mundoCls = (q) => (q.mundo === 'cin' ? 'gala' : q.mundo);

  function telaPergunta(S, q) {
    const f = S.fase;
    const head = `<header><p class="kick">${esc(q.rotulo)}</p>${placarTopo(S)}</header>`;

    // revelação: o envelope
    if (f === 'revelacao' && q.tipo !== 'final') {
      const lista = q.respostaItens ? `<ol class="resp-lista">${q.respostaItens.map(r => `<li>${esc(r)}</li>`).join('')}</ol>` : `<h2 class="resp">${esc(q.a)}</h2>`;
      const img = q.tipo === 'ampliada' ? imagem(q.frame, 'frame', 'style="--z:1"') : q.img ? imagem(q.img.arq, q.img.tipo) : '';
      const formato = img ? (q.tipo === 'ampliada' ? 'frame' : q.img.tipo) : 'sem';
      return `<section class="tela ${mundoCls(q)} revela ${formato}">${head}
        <div class="corpo"><div class="envelope"><i class="lacre" aria-hidden="true"></i><p class="env-k">A resposta é</p>${lista}${q.nota ? `<p class="nota">${esc(q.nota)}</p>` : ''}</div>${img}</div>
        <footer>${selo(S, q)}</footer></section>`;
    }

    // final: apostas e revelação
    if (q.tipo === 'final' && (f === 'apostas' || f === 'revelacao')) {
      const r = S.res[q.id] || {};
      const card = (w) => {
        const a = S.apostas[w];
        const mostra = f === 'revelacao' || r[w] != null;
        return `<div class="aposta ${w}">${foto(w)}<div><span>${NOME[w]} · ${pontos(S.placar[w])}</span><b>${mostra ? 'Aposta: ' + (a || 0) : a == null ? 'Aposta: ?' : 'Aposta feita'}</b>${r[w] != null ? `<em class="${r[w] ? 'ok' : 'err'}">${r[w] ? 'Acertou, +' : 'Errou, −'}${a || 0}</em>` : ''}</div></div>`;
      };
      return `<section class="tela monte final"><p class="kick ac">O prêmio final · aposta</p><h1>Monte da Perdição</h1>
        ${f === 'revelacao' ? `<p class="sub">${esc(q.a)}. ${esc(q.nota)}</p>` : '<p class="sub">Apostem em segredo quanto quiserem dos seus pontos. Acertou, soma a aposta. Errou, perde</p>'}
        <div class="apostas">${card('sola')}${card('rafa')}</div></section>`;
    }

    // preparo do Senhor dos Anéis
    if (f === 'preparo') {
      const w = J.vezAtual();
      return `<section class="tela sda preparo">${head}<div class="corpo-centro">${foto(w, 'g')}<p class="kick">${esc(q.kind)}</p>
        <h1>Vez do ${NOME[w]}</h1><p class="sub">${esc(J.Z.etapas[q.etapa].t)} · ${pontos(q.pts)}${S.atual.anel ? ' · <b class="anel">com O Um Anel, vale ' + q.pts * 2 + '</b>' : ''}</p>
        <p class="pe">${S.atual.anel ? 'O Anel foi colocado. Acerto vale o dobro; erro tira ' + pontos(q.pts) : 'Vai usar O Um Anel antes de ver a pergunta?'}</p>
        ${S.atual.nazgul ? `<p class="aviso">Nazgûl solto pela Torcida do ${NOME[S.atual.nazgul]}: 15 segundos</p>` : ''}
        <div class="invs">${itensJogador(S, 'sola')}${itensJogador(S, 'rafa')}</div></div></section>`;
    }

    // pergunta (e roubo)
    let miolo;
    if (q.tipo === 'ampliada') {
      const tot = S.timer.total, r = J.restante();
      const z = f === 'roubo' ? 2 : (S.timer.running || r < tot ? 1 + 4 * (r / tot) : 5);
      miolo = `<div class="amp">${imagem(q.frame, 'frame', `style="--z:${z.toFixed(3)};--foco:${esc(q.foco || '50% 50%')}" id="amp"`)}</div>`;
    } else if (q.tipo === 'livre') {
      miolo = `<div class="txt"><p class="kind">${esc(q.kind)}</p><p class="perg-livre">${esc(q.q)}</p><ol class="lista">${q.itens.map(i => `<li>${esc(i)}</li>`).join('')}</ol></div>`;
    } else {
      const len = (q.q || '').length;
      miolo = `<div class="txt"><p class="kind">${esc(q.kind)}</p><p class="perg-g ${len > 110 ? 'p3' : len > 60 ? 'p2' : ''}">${esc(q.q)}</p>
        ${S.atual.dica ? `<p class="dica">Palantír: ${esc(q.dica)}</p>` : ''}</div>`;
    }
    const roubo = f === 'roubo' ? `<div class="faixa">${NOME[S.res[q.id].quem]} errou${S.res[q.id].pts ? ' (' + num(S.res[q.id].pts) + ' com o Anel)' : ''}. A Torcida do ${NOME[J.outro(S.res[q.id].quem)]} pode roubar</div>` : '';
    const efeitos = q.tipo === 'sda' && (S.atual.anel || S.atual.nazgul) ? `<div class="efeitos">${S.atual.anel ? '<span class="anel">O Um Anel · vale o dobro</span>' : ''}${S.atual.nazgul ? `<span class="naz">Nazgûl da Torcida do ${NOME[S.atual.nazgul]}</span>` : ''}</div>` : '';
    return `<section class="tela ${mundoCls(q)} pergunta ${q.tipo}">${head}<div class="corpo">${miolo}${cron(S)}</div>${efeitos}${roubo}${rodape(S, q)}</section>`;
  }

  // ---------------- despachante ----------------
  function render(S) {
    const p = J.R[S.pos];
    switch (p.tipo) {
      case 'abertura': return abertura();
      case 'regras': return regras();
      case 'divisor': return divisor(p);
      case 'placar': return placar(S, p.titulo);
      case 'revelacao': return revelacaoHall();
      case 'itens': return itens();
      case 'mapa': return mapa(S, p);
      case 'coroacao': return coroacao(S);
      case 'pergunta': return telaPergunta(S, J.P[p.id]);
    }
    return '';
  }

  // atualiza só o cronômetro e o zoom, sem redesenhar a tela
  function tique(S) {
    const n = document.getElementById('cron-num'); if (!n) return;
    const r = J.restante(), tot = S.timer.total;
    n.textContent = Math.ceil(r / 1000);
    const a = document.getElementById('cron-arco');
    const C = 2 * Math.PI * 88;
    if (a) a.setAttribute('stroke-dasharray', `${(C * (tot ? r / tot : 0)).toFixed(1)} ${C.toFixed(1)}`);
    n.closest('.cron').classList.toggle('acabando', S.timer.running && r <= 5000);
    const amp = document.getElementById('amp');
    if (amp && S.fase === 'pergunta') amp.style.setProperty('--z', (1 + 4 * (r / tot)).toFixed(3));
  }

  return { render, tique, esc, NOME };
})();
