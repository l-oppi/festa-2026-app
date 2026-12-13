/* =====================================================================
   TELAS DA TV — noite de premiação: letreiro, ingressos de cinema,
   envelope lacrado. Um desenho por tipo de tela, todos lendo o mesmo estado.
   ===================================================================== */
window.Telas = (() => {
  const J = window.Jogo;
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NOME = { sola: 'Sola', rafa: 'Rafa' };
  const num = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));
  const pontos = (n) => n + (Math.abs(n) === 1 ? ' ponto' : ' pontos');
  // nome que a torcida escolheu; sem nome, "Torcida do Sola"
  const torcida = (w) => { const n = J.S.nomes && J.S.nomes[w]; return n || 'Torcida do ' + NOME[w]; };

  // ---------------- peças ----------------
  const foto = (w, cls) => `<div class="foto ${w} ${cls || ''}"><img src="img/${w}.jpg" data-base="${w}" alt="" onerror="Telas.alt(this)"><span>${NOME[w][0]}</span></div>`;
  // aceita a imagem em .jpg, .png, .jpeg ou .webp: tenta uma extensão depois da outra
  const EXTS = ['jpg', 'png', 'jpeg', 'webp'];
  function alt(el) {
    const i = Number(el.dataset.i || 0) + 1;
    if (i < EXTS.length) { el.dataset.i = i; el.src = 'img/' + el.dataset.base + '.' + EXTS[i]; return; }
    if (el.dataset.caixa) el.parentNode.classList.add('vazio');
    el.remove();
  }
  function imagem(arq, tipo, extra) {
    const base = esc(String(arq).replace(/\.(jpe?g|png|webp)$/i, ''));
    // se o arquivo não existir, a TV mostra só uma moldura discreta (o nome do arquivo fica no title, para quem prepara)
    return `<div class="imgbox ${tipo}" ${extra || ''} title="img/${base}.jpg ou .png"><img src="img/${base}.jpg" data-base="${base}" data-caixa="1" alt="" onerror="Telas.alt(this)"><div class="falta">Imagem não encontrada</div></div>`;
  }
  function cron(S, q) {
    const tot = S.timer.total, r = J.restante();
    const fr = tot ? r / tot : 0, C = 2 * Math.PI * 88;
    // o arco fica na cor de quem está respondendo: amarelo do Sola, azul do Rafa, dourado quando são os dois
    const cor = S.fase === 'roubo' ? J.outro(S.res[q.id].quem) : q.vez === 'ambos' ? 'ouro' : J.vezAtual();
    return `<div class="cron ${cor} ${r <= 5000 && S.timer.running ? 'acabando' : ''}"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88" class="trilho"/><circle id="cron-arco" cx="100" cy="100" r="88" class="arco" stroke-dasharray="${(C * fr).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 100 100)"/></svg><div><b id="cron-num">${Math.ceil(r / 1000)}</b><span>segundos</span></div></div>`;
  }
  // ampliação de cada imagem: a do Editor (neste navegador), senão a do arquivo ampliacoes.js, senão 5× no centro
  function ampCfg(q) {
    const c = (window.AMP_LOCAL && AMP_LOCAL[q.id]) || (window.AMPLIACOES && AMPLIACOES[q.id]);
    return c && c.z > 1 ? c : { z: 5, ox: 50, oy: 50 };
  }
  // a imagem abre de z até 1 ao longo do tempo; parada, fica onde estava
  function zoomAgora(q, S) {
    const c = ampCfg(q), tot = S.timer.total, r = J.restante();
    const p = tot ? Math.min(1, Math.max(0, 1 - r / tot)) : 0;
    return Math.pow(c.z, 1 - p);
  }
  const logo = () => (window.App && App.logo ? `<img class="logo" src="${App.logo}" alt="">` : '');

  // estatueta simples, dourada
  const estatueta = `<svg class="estatueta" viewBox="0 0 60 150" aria-hidden="true"><circle cx="30" cy="14" r="9"/><path d="M22 26h16l-3 44 5 4-4 34h-12l-4-34 5-4z"/><rect x="14" y="112" width="32" height="10" rx="2"/><rect x="8" y="124" width="44" height="22" rx="3"/></svg>`;

  // ingressos de cinema: o progresso dentro da categoria. Os usados viram canhoto, o da vez fica inteiro e dourado
  function ingressos(q) {
    const ids = J.R.filter(r => r.tipo === 'pergunta' && J.P[r.id].round === q.round && J.P[r.id].etapa === q.etapa).map(r => r.id);
    const i = ids.indexOf(q.id), n = ids.length;
    if (n < 2 || i < 0) return '';
    return `<ol class="ingressos" aria-label="Pergunta ${i + 1} de ${n}">${ids.map((_, k) =>
      `<li class="${k < i ? 'usado' : k === i ? 'atual' : ''}"></li>`).join('')}</ol>`;
  }
  // desenhos dos itens do Senhor dos Anéis, em traço fino
  const GLIFO = {
    palantir: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="26" r="19"/><path d="M20 24c5-9 17-11 24-3M25 31c5 4 12 4 16-1"/><path d="M22 45h20l4 11H18z"/></svg>',
    anel: '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="34" rx="22" ry="13"/><ellipse cx="32" cy="31" rx="14" ry="7"/></svg>'
  };

  // ---------------- telas fixas ----------------
  // capa: o letreiro do cinema, com lâmpadas acesas em volta
  function lampadas(n) { return '<i></i>'.repeat(n); }
  function abertura() {
    return `<section class="tela gala capa"><div class="cortina e"></div><div class="cortina d"></div>${logo()}
      <div class="letreiro"><div class="lamp topo">${lampadas(22)}</div><div class="lamp base">${lampadas(22)}</div>
        <div class="lamp lado e">${lampadas(7)}</div><div class="lamp lado d">${lampadas(7)}</div>
        <div class="let-texto"><p>Clube do Filme Sofinha apresenta</p><h1>Quiz de<br>fim de ano</h1></div></div>
      <p class="duelo"><span class="sola">Sola</span><em>×</em><span class="rafa">Rafa</span></p>
      <p class="data">19 de dezembro de 2026 · seis categorias, um campeão</p></section>`;
  }
  function regras() {
    const cs = [['1', 'Melhor citação', 'Duelo, a torcida pode roubar'], ['2', 'Sinopse ruim', 'Duelo, a torcida pode roubar'], ['3', 'Hall da Fama', 'Recordes do clube, na campainha'], ['4', 'Melhor fotografia', 'Duelo, a torcida pode roubar'], ['5', 'O Senhor dos Anéis', 'Palantír, Anel e a jornada'], ['6', 'Monte da Perdição', 'Aposta final']];
    const rg = [['Duelo', 'Sola e Rafa respondem alternados, sem campainha, com 30 segundos cada'], ['Roubo', 'Errou, a torcida do outro escolhe entre 4 alternativas. Acertou, 1 ponto para o seu jogador'], ['Torcidas', 'Roubos e o Prêmio do Público, a rodada só delas, decidem a torcida campeã']];
    return `<section class="tela gala regras"><p class="kick">Como funciona a noite</p><h2>Seis categorias até o campeão</h2>
      <ol class="cats">${cs.map((c, i) => `<li class="${i === cs.length - 1 ? 'fim' : ''}"><b>${c[0]}</b><strong>${c[1]}</strong><span>${c[2]}</span></li>`).join('')}</ol>
      <div class="rg">${rg.map(r => `<div><strong>${r[0]}</strong><span>${r[1]}</span></div>`).join('')}</div></section>`;
  }
  function divisor(p) {
    const cortina = p.mundo === 'cin' ? '<div class="cortina e"></div><div class="cortina d"></div>' : '';
    return `<section class="tela ${p.mundo === 'cin' ? 'gala' : p.mundo} divisor">${cortina}<div class="div-texto">${p.cat ? `<p class="kick">${esc(p.cat)}</p>` : ''}<h1>${esc(p.nome)}</h1><p class="sub">${esc(p.sub)}</p></div></section>`;
  }
  function placar(S, titulo) {
    const card = (w) => `<div class="pc ${w}"><h3>${NOME[w]}</h3><b class="grande">${num(S.placar[w])}</b>
      <p>${esc(torcida(w))}<span>${S.torcida[w].pts} ${S.torcida[w].pts === 1 ? 'ponto' : 'pontos'} da torcida</span></p></div>`;
    return `<section class="tela gala placar">${logo()}<p class="kick">${esc((s => s.charAt(0).toUpperCase() + s.slice(1))(titulo.replace('Placar · ', '')))}</p><h2>Placar</h2><div class="pcs">${card('sola')}${card('rafa')}</div></section>`;
  }
  function revelacaoHall() {
    const c = (w, m, rest) => `<div class="pc ${w}"><h3>Filmes do ${NOME[w]} em 2026</h3><b class="grande">${m}</b><p>${rest}</p></div>`;
    return `<section class="tela gala placar"><p class="kick">Hall da Fama · a revelação</p><h2>Quem escolhe filmes melhores</h2>
      <div class="pcs">${c('sola', '8,46', 'Média de 19 filmes. Desde 2022: 7,51')}${c('rafa', '7,92', 'Média de 18 filmes. Desde 2022: 7,83')}</div>
      <p class="pe">Antes de mostrar, cada torcida dá um palpite. Quem acertar ganha 1 ponto da torcida</p></section>`;
  }
  function itens() {
    const it = [['palantir', 'Palantír', 'Pede uma dica na hora da pergunta. Um para cada jogador'], ['anel', 'O Um Anel', 'Anuncie antes de ver a pergunta. Acerto vale o dobro; erro tira os pontos da pergunta']];
    return `<section class="tela sda itens"><p class="kick">O Senhor dos Anéis · itens da jornada</p><h2>Dois itens para a viagem</h2>
      <div class="it2">${it.map(r => `<div>${GLIFO[r[0]]}<strong>${r[1]}</strong><span>${r[2]}</span></div>`).join('')}</div></section>`;
  }
  // as torcidas escolhem o nome do time
  function batismo(S) {
    const card = (w) => { const n = S.nomes && S.nomes[w];
      return `<div class="pc ${w} batismo"><p>Torcida do ${NOME[w]}</p>${n ? `<h3 class="nome-t">${esc(n)}</h3>` : '<h3 class="nome-t vazio">Escolhendo o nome…</h3>'}</div>`; };
    return `<section class="tela gala placar">${logo()}<p class="kick">Antes da primeira categoria</p><h2>Cada torcida escolhe o nome do seu time</h2>
      <div class="pcs">${card('sola')}${card('rafa')}</div>
      <p class="pe">Combinem o nome e contem para quem está no controle</p></section>`;
  }
  // coroação: o envelope final
  function coroacao(S) {
    const c = J.campeao();
    const nome = c.duelo ? NOME[c.duelo] : 'Empate';
    const tor = c.torcida ? 'Torcida campeã: ' + esc(torcida(c.torcida)) : 'As torcidas empataram';
    return `<section class="tela gala coroa"><div class="cortina e"></div><div class="cortina d"></div>${logo()}
      <div class="lamp topo solta">${lampadas(22)}</div>
      <div class="envelope grande"><i class="lacre" aria-hidden="true"></i>${estatueta}
        <p class="env-k">E o campeão do Clube do Filme 2026 é</p><h1 class="${c.duelo || ''}">${nome}</h1>
        <p class="nota">${num(S.placar.sola)} a ${num(S.placar.rafa)} · ${tor}</p></div></section>`;
  }

  // ---------------- mapa da jornada ----------------
  const STOPS = [
    { n: 'O Condado', x: 439, y: 242, lado: 'b' }, { n: 'Valfenda', x: 783, y: 236, lado: 'd' },
    { n: 'Moria', x: 765, y: 341, lado: 'e' }, { n: 'Abismo de Helm', x: 778, y: 544, lado: 'e' },
    { n: 'Minas Tirith', x: 1033, y: 624, lado: 'e' }, { n: 'Monte da Perdição', x: 1143, y: 593, lado: 'b longe', fim: true }
  ];
  const LEGS = [
    [[541, 246], [630, 238], [713, 243], [783, 236]], [[753, 282], [765, 341]],
    [[802, 343], [836, 384], [917, 427], [939, 533], [870, 525], [778, 544]],
    [[825, 571], [887, 589], [973, 606], [1033, 624]], [[1046, 625], [1084, 616], [1143, 593]]
  ];
  // só o trecho novo da viagem: da parada anterior até a atual
  const trecho = (et) => `M${STOPS[et - 1].x} ${STOPS[et - 1].y}` + LEGS[et - 1].map(p => ` L${p[0]} ${p[1]}`).join('');
  const rota = (n) => { let d = `M${STOPS[0].x} ${STOPS[0].y}`; for (let i = 0; i < n; i++) d += LEGS[i].map(p => ` L${p[0]} ${p[1]}`).join(''); return d; };
  function mapa(S, p) {
    const et = p.etapa;
    const stops = STOPS.map((s, i) => `<div class="st ${s.fim ? 'fim' : i <= et ? 'ok' : ''} ${i === et ? 'atual' : ''}" style="left:${s.x}px;top:${s.y}px"><b>${i + 1}</b></div>
        <div class="rot ${s.lado} ${s.fim ? 'fim' : ''}" style="left:${s.x}px;top:${s.y}px"><strong>${s.n}</strong></div>`).join('');
    // Sola e Rafa viajam juntos: começam na parada anterior e andam na ponta da linha (animarMapa)
    const ini = STOPS[Math.max(0, et - 1)];
    const marc = (w, dx) => `<div class="marc ${w}" style="left:${ini.x + dx}px;top:${ini.y - 62}px">${foto(w)}</div>`;
    const tit = STOPS[et];
    return `<section class="tela sda mapa"><img class="fundo" src="mapa.jpg" alt="Mapa da Terra-média">
      <svg viewBox="0 0 1280 720" aria-hidden="true"><path d="${rota(5)}" class="toda"/><path d="${rota(5)}" class="pont"/>${et > 0 ? `<path d="${rota(et - 1)}" class="feita"/><path d="${trecho(et)}" class="nova" id="trilha-nova" style="stroke-dasharray:0 99999"/>` : ''}</svg>
      ${stops}${marc('sola', -30)}${marc('rafa', 30)}
      <div class="cartao ${tit.fim ? 'fim' : ''}"><p class="kick">A Jornada</p><h2>${tit.n}</h2></div></section>`;
  }

  // anima o trecho novo e leva as fotos junto com a ponta da linha.
  // Se a tela for redesenhada no meio (sincronia), continua de onde estava em vez de recomeçar.
  let viagem = { pos: -1, t0: 0, raf: 0 };
  const DUR_VIAGEM = 5000;
  function animarMapa(raiz) {
    cancelAnimationFrame(viagem.raf);
    const tr = raiz.querySelector('#trilha-nova');
    const ms = [...raiz.querySelectorAll('.mapa .marc')];
    if (!tr || !ms.length) return;
    if (viagem.pos !== J.S.pos) viagem = { pos: J.S.pos, t0: performance.now() + 150, raf: 0 };
    const L = tr.getTotalLength();
    tr.style.strokeDasharray = L + ' ' + L;
    const passo = (agora) => {
      const k = Math.max(0, Math.min(1, (agora - viagem.t0) / DUR_VIAGEM));
      const e = 0.7 * k + 0.3 * (1 - Math.cos(Math.PI * k)) / 2;   // quase constante, suaviza só nas pontas
      tr.style.strokeDashoffset = L * (1 - e);
      const pt = tr.getPointAtLength(L * e);
      ms.forEach((m, i) => { m.style.left = (pt.x + (i ? 30 : -30)) + 'px'; m.style.top = (pt.y - 62) + 'px'; });
      if (k < 1) viagem.raf = requestAnimationFrame(passo);
    };
    passo(performance.now());
  }

  // ---------------- perguntas ----------------
  // o resultado, escrito na base do envelope, com um ponto na cor de quem levou
  function selo(S, q) {
    const r = S.res[q.id]; if (!r || q.tipo === 'final') return '';
    const linha = (cor, txt) => `<p class="env-res">${cor ? `<i class="${cor}"></i>` : '<i></i>'}${txt}</p>`;
    if (r.publico) return r.quem === 'ambas' ? linha('ambas', 'As duas torcidas acertaram') : r.quem ? linha(r.quem, 'Ponto para ' + esc(torcida(r.quem))) : linha('', 'Nenhuma torcida acertou');
    if (r.livre) return linha('', `Sola acertou ${r.livre.sola} · Rafa acertou ${r.livre.rafa}`);
    if (r.quem === 'empate') return linha('ambas', 'Empate');
    if (r.fora) return linha('', 'Os dois erraram');
    if (!r.quem) return linha('', 'Ninguém acertou');
    if (r.ok) return linha(r.quem, `${NOME[r.quem]} acertou${r.anel ? ' com o Anel' : ''}`);
    if (r.roubo) return linha(r.roubo, `${NOME[r.quem]} errou · ${esc(torcida(r.roubo))} roubou`);
    return linha('', `${NOME[r.quem]} errou${r.anel ? ' com o Anel' : ''} · ninguém roubou`);
  }
  function rodape(S, q) {
    const w = J.vezAtual();
    const errou = S.fase === 'roubo' && S.res[q.id] ? S.res[q.id].quem : null;
    const fora = S.atual.fora || {};
    const so = q.tipo === 'ampliada' && (fora.sola || fora.rafa) ? (fora.sola ? 'rafa' : 'sola') : null;
    const vez = so ? `${NOME[J.outro(so)]} errou · só o ${NOME[so]} responde` : errou ? NOME[errou] + ' errou' : q.tipo === 'publico' ? 'Só as torcidas' : q.vez === 'ambos' ? 'Os dois respondem' : 'Vez do ' + NOME[w];
    return `<footer><p><span class="vez ${so || (errou || q.vez === 'ambos' ? '' : w)}">${esc(vez)}</span>${q.rodape ? `<span class="rod">${esc(q.rodape)}</span>` : ''}</p>${ingressos(q)}</footer>`;
  }
  function itensJogador(S, w) {
    const i = S.itens[w];
    return `<div class="inv ${w}"><b>${NOME[w]}</b><span class="${i.palantir ? '' : 'usado'}">Palantír</span><span class="${i.anel ? '' : 'usado'}">Anel</span></div>`;
  }
  const mundoCls = (q) => (q.mundo === 'cin' ? 'gala' : q.mundo);

  function telaPergunta(S, q) {
    const f = S.fase;
    const head = `<header><p class="kick">${esc(q.rotulo)}</p></header>`;

    // revelação: o envelope
    if (f === 'revelacao' && q.tipo !== 'final') {
      const lista = q.respostaItens ? `<ol class="resp-lista">${q.respostaItens.map(r => `<li>${esc(r)}</li>`).join('')}</ol>` : `<h2 class="resp">${esc(q.a)}</h2>`;
      const zoom = q.tipo === 'ampliada' || q.tipo === 'publico';
      const img = zoom ? imagem(q.frame, 'frame', 'style="--z:1"') : q.img ? imagem(q.img.arq, q.img.tipo) : '';
      const formato = img ? (zoom ? 'frame' : q.img.tipo) : 'sem';
      return `<section class="tela ${mundoCls(q)} revela ${formato}">${head}
        <div class="corpo"><div class="envelope"><i class="lacre" aria-hidden="true"></i>${lista}${q.nota ? `<p class="nota">${esc(q.nota)}</p>` : ''}${selo(S, q)}</div>${img}</div>
        <footer>${ingressos(q)}</footer></section>`;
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
      return `<section class="tela sda preparo">${head}<div class="corpo-centro">${foto(w, 'g')}
        <h1>Vez do ${NOME[w]}</h1><p class="sub">${esc(J.Z.etapas[q.etapa].t)}</p>
        ${S.atual.anel ? `<p class="selo-anel">${GLIFO.anel}Com O Um Anel</p>` : ''}
        <p class="pe">${S.atual.anel ? 'Acerto vale o dobro; erro tira os pontos da pergunta' : 'Vai usar O Um Anel antes de ver a pergunta?'}</p>
        <div class="invs">${itensJogador(S, 'sola')}${itensJogador(S, 'rafa')}</div></div></section>`;
    }

    // pergunta (e roubo)
    const roubando = f === 'roubo' && q.opcoes;
    const kind = q.kind ? `<p class="kind">${esc(q.kind)}</p>` : '';
    // citação: as aspas grandes em dourado fazem parte do desenho, então saem do texto
    const cit = q.round === 1 && q.tipo === 'texto';
    const texto = cit ? String(q.q).replace(/^[“"]\s*/, '').replace(/\s*[”"]$/, '') : q.q;
    const tam = (s) => { const n = (s || '').length; return roubando ? (n > 90 ? 'p4' : n > 50 ? 'p3' : 'p2') : (n > 110 ? 'p3' : n > 60 ? 'p2' : ''); };
    let miolo;
    if (q.tipo === 'ampliada' || q.tipo === 'publico') {
      const c = ampCfg(q), z = zoomAgora(q, S);
      miolo = `<div class="amp ${roubando ? 'mini' : ''}">${imagem(q.frame, 'frame', `style="--z:${z.toFixed(3)};--foco:${c.ox}% ${c.oy}%" id="amp"`)}</div>`;
    } else if (q.tipo === 'livre') {
      miolo = `<div class="txt">${kind}<p class="perg-livre">${esc(q.q)}</p><ol class="lista">${q.itens.map(i => `<li>${esc(i)}</li>`).join('')}</ol></div>`;
    } else {
      miolo = `<div class="txt">${kind}<p class="perg-g ${cit ? 'cit' : ''} ${tam(texto)}">${esc(texto)}</p>
        ${S.atual.dica ? `<p class="dica">Palantír: ${esc(q.dica)}</p>` : ''}</div>`;
    }
    const efeitos = q.tipo === 'sda' && S.atual.anel && !roubando ? `<div class="efeitos"><span class="anel">${GLIFO.anel}O Um Anel · vale o dobro</span></div>` : '';
    if (roubando) {
      // a torcida rival escolhe entre 4 alternativas
      const time = J.outro(S.res[q.id].quem);
      const ops = `<ol class="opcoes">${q.opcoes.map((o, k) => `<li><b>${'ABCD'[k]}</b><span>${esc(o)}</span></li>`).join('')}</ol>`;
      return `<section class="tela ${mundoCls(q)} pergunta roubo ${q.tipo}"><header><p class="kick">${esc(q.rotulo)}</p><p class="roubo-chip ${time}"><i></i>Valendo roubo · ${esc(torcida(time))}</p></header>
        <div class="corpo">${miolo}${cron(S, q)}</div>${ops}${rodape(S, q)}</section>`;
    }
    // na Melhor fotografia, quatro marcas ao lado do relógio mostram quanto ainda vale (somem a cada quarto do tempo)
    const lado = q.tipo === 'ampliada' ? `<div class="lado-amp">${cron(S, q)}<div class="fases" id="fases" aria-hidden="true">${[0, 1, 2, 3].map(k => `<i class="${k < J.valorAmp() ? 'on' : ''}"></i>`).join('')}</div></div>` : cron(S, q);
    return `<section class="tela ${mundoCls(q)} pergunta ${q.tipo}">${head}<div class="corpo">${miolo}${lado}</div>${efeitos}${rodape(S, q)}</section>`;
  }

  // ---------------- retrospectiva ----------------
  const RT = window.RETRO;
  const globo = (o) => `<svg class="globo" viewBox="0 0 640 640" role="img" aria-label="Globo com os países dos filmes do clube"
    data-luz="${esc(JSON.stringify(o.luz || {}))}" data-foco="${esc(JSON.stringify(o.foco || []))}"${o.alvo ? ` data-alvo="${o.alvo.join(',')}"` : ''}${o.giro ? ' data-giro="1"' : ''}></svg>`;
  const fatos = (fs) => `<dl class="ret-fatos">${fs.map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>`;
  function rotaRetro(i) {
    return `<ol class="ret-rota">${RT.paradas.map((p, k) => `<li class="${k < i ? 'ok' : k === i ? 'atual' : ''}">${esc(p.curto)}</li>`).join('')}</ol>`;
  }
  function retro(S, p) {
    if (p.parte === 'mundo') {
      return `<section class="tela gala retro">${globo({ luz: RT.filmes, giro: true })}
        <div class="ret-card"><p class="kick">Retrospectiva</p><h1>A volta ao mundo</h1>
          <div class="ret-nums"><p><b>${RT.total}</b><span>filmes</span></p><p><b>${RT.nPaises}</b><span>países</span></p><p><b>5</b><span>anos</span></p></div>
          <p class="sub">Desde 2022. Cada país aceso deu pelo menos um filme ao clube; quanto mais claro, mais filmes.</p>
          <div class="ret-legenda"><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><i class="l5"></i><span>1 filme</span><span>115 filmes</span></div>
          ${rotaRetro(-1)}</div></section>`;
    }
    if (p.parte === 'parada') {
      const pa = RT.paradas[p.i];
      const lista = pa.paises ? `<ul class="ret-paises">${pa.paises.map(x => `<li>${esc(x[0])} <b>${x[1]}</b></li>`).join('')}</ul>` : '';
      return `<section class="tela gala retro">${globo({ luz: RT.filmes, foco: pa.foco, alvo: pa.alvo })}
        <div class="ret-card"><p class="kick">${esc(pa.regiao)}</p><h1>${esc(pa.nome)}</h1>
          <p class="ret-n"><b>${pa.n}</b><span>${pa.n === 1 ? 'filme' : 'filmes'}</span></p>
          ${pa.sub ? `<p class="sub">${esc(pa.sub)}</p>` : ''}${lista}${fatos(pa.fatos)}${rotaRetro(p.i)}</div></section>`;
    }
    if (p.parte === 'livros') {
      const L = RT.livro;
      return `<section class="tela gala retro">${globo({ luz: RT.livros, alvo: [-25, 18], giro: true })}
        <div class="ret-card"><p class="kick">Retrospectiva · o clube também lê</p><h1>Livros do clube</h1>
          <p class="ret-n"><b>${L.n}</b><span>livros</span></p>
          <p class="sub">Desde ${esc(L.desde)}, de autores de ${L.paises} países. Média ${esc(L.media)}.</p>${fatos(L.fatos)}</div></section>`;
    }
    if (p.parte === 'anos') {
      const max = Math.max(...RT.anos.map(a => a[1])), W = 1152, H = 400, base = 300, bw = 150;
      const passo = W / RT.anos.length;
      const barras = RT.anos.map((a, k) => {
        const h = Math.round(a[1] / max * 240), x = Math.round(k * passo + (passo - bw) / 2), cx = x + bw / 2;
        return `<rect x="${x}" y="${base - h}" width="${bw}" height="${h}" rx="6" class="${a[0] === 2025 ? 'top' : ''}"/>
          <text x="${cx}" y="${base - h - 16}" class="v">${a[1]}</text><text x="${cx}" y="${base + 44}" class="a">${a[0]}</text>
          <text x="${cx}" y="${base + 80}" class="m ${a[0] === 2026 ? 'top' : ''}">média ${a[2]}</text>`;
      }).join('');
      return `<section class="tela gala retro-anos"><p class="kick">Retrospectiva · ano a ano</p><h2>2025 teve mais filmes; 2026, as notas mais altas</h2>
        <svg class="ret-barras" viewBox="0 0 ${W} ${H}" role="img" aria-label="Filmes por ano: ${RT.anos.map(a => a[0] + ', ' + a[1]).join('; ')}"><line x1="0" x2="${W}" y1="${base}" y2="${base}"/>${barras}</svg>
        <p class="pe">Filmes vistos em cada ano e a média das notas daquele ano. 2026 conta até novembro.</p></section>`;
    }
    if (p.parte === 'recordes') {
      return `<section class="tela gala retro-rec"><p class="kick">Retrospectiva · recordes</p><h2>Os recordes do clube</h2>
        <div class="rec">${RT.recordes.map(r => `<div><span>${esc(r[0])}</span><strong>${esc(r[1])}</strong></div>`).join('')}</div></section>`;
    }
    return '';
  }

  // ---------------- despachante ----------------
  function render(S) {
    const p = J.R[S.pos];
    switch (p.tipo) {
      case 'abertura': return abertura();
      case 'regras': return regras();
      case 'torcidas': return batismo(S);
      case 'divisor': return divisor(p);
      case 'placar': return placar(S, p.titulo);
      case 'revelacao': return revelacaoHall();
      case 'itens': return itens();
      case 'mapa': return mapa(S, p);
      case 'coroacao': return coroacao(S);
      case 'retro': return retro(S, p);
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
    const q = J.pergunta();
    const amp = document.getElementById('amp');
    if (amp && q && S.fase === 'pergunta') amp.style.setProperty('--z', zoomAgora(q, S).toFixed(3));
    const fs = document.getElementById('fases');
    if (fs) { const v = J.valorAmp(); fs.querySelectorAll('i').forEach((el, k) => el.classList.toggle('on', k < v)); }
  }

  return { render, tique, esc, NOME, alt, torcida, animarMapa, ampCfg };
})();
