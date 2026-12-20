/* =====================================================================
   APP — escolhe o modo (TV ou Controle), desenha e liga tudo.
   ===================================================================== */
window.App = (() => {
  const J = window.Jogo, T = window.Telas, C = window.Controle, Y = window.Sincronia;
  const $ = (s) => document.querySelector(s);
  const app = { logo: null, modo: null };
  window.App = app;
  let ligadoTV = false, ligadoCtl = false;

  // logo do clube (img/logo-clube.png), fixo em todas as telas
  app.logo = 'img/logo-clube.png';
  try { localStorage.removeItem('quiz2026-logo'); } catch (e) { /* ok */ }   // a versão antiga guardava aqui
  // ampliações escolhidas no Editor neste navegador valem antes das do arquivo ampliacoes.js
  try { window.AMP_LOCAL = JSON.parse(localStorage.getItem('quiz2026-ampliacoes') || 'null'); } catch (e) { window.AMP_LOCAL = null; }
  // tema da TV: escuro (padrão) ou claro. Guardado neste navegador; ?tema=claro na URL também liga
  try { app.tema = /tema=claro/.test(location.search) ? 'claro' : (localStorage.getItem('quiz2026-tema') || 'escuro'); } catch (e) { app.tema = 'escuro'; }
  const aplicarTema = () => document.documentElement.classList.toggle('claro', app.tema === 'claro');
  // visual aprovado em 15/12 (antes era uma prévia ligada por botão): as regras dele estão em novo.css, sob html.novo
  document.documentElement.classList.add('novo');
  // polimento aprovado em 16/12: as regras dele estão em polido.css, sob html.polido
  document.documentElement.classList.add('polido');
  try { localStorage.removeItem('quiz2026-polido'); } catch (e) {}
  function trocarTema() {
    app.tema = app.tema === 'claro' ? 'escuro' : 'claro';
    try { localStorage.setItem('quiz2026-tema', app.tema); } catch (e) { /* sem armazenamento */ }
    aplicarTema(); const b = $('#b-tema'); if (b) b.textContent = app.tema === 'claro' ? 'Modo escuro' : 'Modo claro';
  }

  // ---------------- sons curtos (Web Audio) ----------------
  let ac = null;
  function tom(freqs, dur, tipo) {
    if (!J.S.som || app.modo !== 'tv') return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + i * dur * 0.6;
        o.type = tipo || 'sine'; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.start(t0); o.stop(t0 + dur + 0.05);
      });
    } catch (e) { /* sem áudio */ }
  }
  const sons = { acerto: () => tom([660, 880, 1320], 0.25), erro: () => tom([220, 165], 0.35, 'sawtooth'), fim: () => tom([392, 392, 262], 0.4, 'triangle') };

  // ---------------- TV ----------------
  let antes = null, fimTocado = false;
  function desenharTV(S) {
    const palco = $('#palco'); if (!palco) return;
    palco.innerHTML = T.render(S);
    // logo do clube no canto de baixo à direita, em todas as telas
    if (app.logo) palco.insertAdjacentHTML('beforeend', `<img class="logo-canto" src="${app.logo}" alt="">`);
    const pj = S.projetor || {};   // correção de cor do projetor (filtros no index.html)
    palco.dataset.proj = pj.cor || 0; palco.classList.toggle('proj-contraste', !!pj.contraste);
    if (window.Globo) Globo.montar(palco); // a retrospectiva gira o globo; nas outras telas só para a animação
    T.animarMapa(palco);                    // no mapa da jornada, a linha anda e leva as fotos junto
    if (antes) {
      const q = J.pergunta();
      if (q && S.pos === antes.pos) {
        if (S.fase === 'roubo' && antes.fase !== 'roubo') sons.erro();
        const r = S.res[q.id], r0 = antes.res[q.id];
        if (r && r.ok && (!r0 || !r0.ok) && S.fase === 'revelacao') { sons.acerto(); palco.insertAdjacentHTML('beforeend', '<div class="flash"></div>'); }
        if (S.placar.sola + S.placar.rafa > antes.placar.sola + antes.placar.rafa && q.tipo === 'livre') sons.acerto();
      }
    }
    fimTocado = false;
    antes = JSON.parse(JSON.stringify(S));
  }
  function escalar() {
    const p = $('#palco'); if (!p) return;
    const k = Math.min(innerWidth / 1280, innerHeight / 720);
    p.style.transform = `translate(-50%,-50%) scale(${k})`;
  }
  function loopTV() {
    const S = J.S;
    if (S.timer.running) {
      T.tique(S);
      if (J.restante() <= 0 && !fimTocado) { fimTocado = true; sons.fim(); }
    }
    requestAnimationFrame(loopTV);
  }
  // pré-carregamento: a TV baixa e decodifica todas as imagens do quiz assim que abre,
  // para nenhuma capa ou cena aparecer pela metade na hora da resposta
  const preCarga = { total: 0, prontas: 0, guardadas: [], prop: {} };   // prop: largura/altura de cada imagem, para o layout das cenas
  function preCarregar() {
    const P = (window.QUIZ && window.QUIZ.perguntas) || {};
    const bases = new Set(['sola', 'rafa']);
    Object.values(P).forEach(q => {
      if (q.img && q.img.arq) bases.add(String(q.img.arq).replace(/\.(jpe?g|png|webp)$/i, ''));
      if (q.frame) bases.add(String(q.frame).replace(/\.(jpe?g|png|webp)$/i, ''));
    });
    const lista = [...bases];
    preCarga.total = lista.length;
    const fim = () => { preCarga.prontas += 1; };
    // poucas de cada vez, na ordem do roteiro, para as primeiras ficarem prontas logo
    let i = 0;
    const proxima = () => {
      if (i >= lista.length) return;
      const base = lista[i++], im = new Image();
      preCarga.guardadas.push(im);   // a referência mantém a imagem decodificada na memória
      const pronto = () => { fim(); proxima(); };
      im.onload = () => (preCarga.prop[base] = im.naturalWidth / im.naturalHeight, im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(pronto);
      im.onerror = () => {
        if (!im.dataset.png) { im.dataset.png = '1'; im.src = 'img/' + base + '.png'; } else pronto();   // não existe: segue
      };
      im.src = 'img/' + base + '.jpg';
    };
    for (let k = 0; k < 6; k++) proxima();
  }
  app.preCarga = preCarga;

  function iniciarTV() {
    preCarregar();
    document.body.className = 'modo-tv';
    // filtros de cor do projetor: tiram vermelho e verde do branco, que fica mais frio e compensa o amarelado
    const mat = (r, g) => `<feColorMatrix type="matrix" values="${r} 0 0 0 0  0 ${g} 0 0 0  0 0 1 0 0  0 0 0 1 0"/>`;
    document.body.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
        <filter id="proj1" color-interpolation-filters="sRGB">${mat(0.95, 0.975)}</filter>
        <filter id="proj2" color-interpolation-filters="sRGB">${mat(0.91, 0.955)}</filter>
        <filter id="proj3" color-interpolation-filters="sRGB">${mat(0.86, 0.93)}</filter></svg>
      <div id="palco" class="palco"></div>
      <div class="barra" id="barra"><span class="status" id="status"></span>
        <button type="button" id="b-cheia">Tela cheia</button>
        <button type="button" id="b-ctl">Controle neste computador</button>
        ${Y.podeCelular() ? '<button type="button" id="b-cel">Conectar celular</button>' : ''}
        <button type="button" id="b-tema">${app.tema === 'claro' ? 'Modo escuro' : 'Modo claro'}</button>
        <button type="button" id="b-ajuda">Atalhos</button>
        <button type="button" id="b-extrair" title="Gera o PDF da apresentação, limpa ou com os resultados da noite">Extrair</button></div>
      <div class="painel-cel" id="painel-cel" hidden></div>
      <div class="ajuda" id="ajuda" hidden><b>Atalhos do teclado</b><p>→ avançar · ← voltar · espaço inicia ou pausa o tempo · A acertou · E errou · T troca a vez · U desfaz · L modo claro ou escuro · na campainha: 1 Sola, 2 Rafa, 0 ninguém · no roubo: 1 a 4 é a alternativa que a torcida escolheu</p></div>`;
    aplicarTema(); escalar(); addEventListener('resize', escalar);
    if (!ligadoTV) { ligadoTV = true; J.ouvir(desenharTV); addEventListener('keydown', (e) => { if (app.modo !== 'tv') return; if (e.key.toLowerCase() === 'l' && !e.target.closest('input, textarea')) return trocarTema(); C.teclado(e); }); }
    desenharTV(J.S);
    let parado;
    // a barra só aparece quando o mouse anda de verdade: o navegador também dispara mousemove quando a tela muda
    // debaixo do cursor parado (animações, troca de tela), e isso deixava a barra sempre visível
    let mx = null, my = null;
    addEventListener('mousemove', (e) => {
      if (mx !== null && Math.abs(e.screenX - mx) + Math.abs(e.screenY - my) < 4) return;
      mx = e.screenX; my = e.screenY;
      const br = $('#barra'); if (!br) return;
      br.classList.add('vis'); clearTimeout(parado);
      parado = setTimeout(() => { if (!br.matches(':hover')) br.classList.remove('vis'); }, 2500);
    });
    // clicou num botão da barra: tira o foco, senão ela fica presa na tela
    document.addEventListener('click', (e) => { const bt = e.target.closest('#barra button'); if (bt) setTimeout(() => bt.blur(), 0); });
    $('#b-cheia').onclick = () => { try { document.documentElement.requestFullscreen().catch(() => {}); } catch (e) { /* sem tela cheia */ } tom([1], 0.01); };
    $('#b-tema').onclick = trocarTema;
    $('#b-ajuda').onclick = () => { const a = $('#ajuda'); a.hidden = !a.hidden; };
    $('#b-extrair').onclick = () => { try { window.open(location.href.split('#')[0] + '#extrair', 'extrair-quiz'); } catch (e) { /* bloqueado */ } };
    $('#b-ctl').onclick = () => { try { window.open(location.href.split('#')[0] + '#controle', 'controle-quiz', 'width=460,height=860'); } catch (e) { /* bloqueado */ } };
    const bc = $('#b-cel'); if (bc) bc.onclick = () => { const p = $('#painel-cel'); p.hidden = !p.hidden; if (!p.hidden) painelCelular(); };
    if (Y.podeCelular()) Y.abrirSalaTV();
    Y.onStatus(s => { const el = $('#status'); if (el) el.textContent = s.texto; const p = $('#painel-cel'); if (p && !p.hidden) painelCelular(); });
  }

  // painel com o código e o QR para o celular entrar
  function painelCelular() {
    const p = $('#painel-cel'); if (!p) return;
    const cod = Y.codigo();
    const web = /^https?:/.test(location.protocol);
    const base = location.href.split('#')[0];
    const gerar = (u) => { try { const q = qrcode(0, 'M'); q.addData(u); q.make(); return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } catch (e) { return ''; } };
    let qr = '';
    if (web && cod && window.qrcode) qr = `<div class="qrs"><figure><div class="qr">${gerar(base + '#controle-' + cod)}</div><figcaption>Controle</figcaption></figure><figure><div class="qr">${gerar(base + '#apresentador-' + cod)}</div><figcaption>Apresentador</figcaption></figure></div>`;
    p.innerHTML = `<h2>Conectar o celular</h2>${cod ? `<p class="cod">${cod}</p>` : '<p>Abrindo a conexão… (precisa de internet)</p>'}
      ${qr ? `${qr}<p>Cada um aponta a câmera para o seu QR. Ou abra o mesmo endereço no celular, escolha o modo e digite as 4 letras. Os celulares precisam de internet; no mesmo Wi-Fi da TV é mais garantido.</p>`
           : '<p>No celular, abra o endereço onde o app está publicado, escolha Controle ou Apresentador e digite as 4 letras.</p>'}
      <form class="senha-tv" id="f-senha-tv"><input id="i-senha-tv" type="text" autocomplete="off" placeholder="${Y.temSenhaTV() ? 'Nova senha' : 'Senha do controle'}" aria-label="Senha do controle"><button type="submit">${Y.temSenhaTV() ? 'Trocar' : 'Salvar'}</button></form>
      <p>${Y.temSenhaTV() ? 'Com senha: só entra no Controle e no Apresentador quem souber a senha.' : 'Sem senha: qualquer pessoa com o código entra. Defina uma acima.'}</p>
      <div class="lin"><button type="button" id="b-novo">Gerar outro código</button><button type="button" id="b-fechar">Fechar</button></div>`;
    $('#f-senha-tv').onsubmit = (e) => { e.preventDefault(); const v = $('#i-senha-tv').value.trim(); if (v) { Y.definirSenhaTV(v); painelCelular(); } };
    $('#b-novo').onclick = () => { Y.trocarCodigoTV(); setTimeout(painelCelular, 1500); };
    $('#b-fechar').onclick = () => { p.hidden = true; };
  }

  // ---------------- Controle ----------------
  function iniciarControle() {
    document.body.className = 'modo-ctl';
    document.body.innerHTML = '<div id="conexao" class="conexao"></div><main id="ctl" class="ctl"></main><p class="ctl-status" id="status"></p>';
    painelConexao();
    const el = $('#ctl');
    const desenhar = (S) => { if (!el.isConnected) return; const ab = [...el.querySelectorAll('details')].map(d => d.open); C.render(S, el); el.querySelectorAll('details').forEach((d, i) => { d.open = !!ab[i]; }); };
    J.ouvir(desenhar); desenhar(J.S); ligadoCtl = true;
    el.addEventListener('click', (e) => { const bt = e.target.closest('[data-act]'); if (bt && !bt.disabled) C.agir(bt.dataset.act); });
    setInterval(() => {
      const n = el.querySelector('[data-act="tempo"]'); if (n && J.S.timer.running) n.textContent = 'Pausar tempo · ' + Math.ceil(J.restante() / 1000) + 's';

    }, 250);
    Y.onStatus(statusCelular);
  }
  // no celular ligado à TV, os botões só aparecem depois que a TV aceita a senha
  function statusCelular(s) {
    const st = $('#status'); if (st) st.textContent = s.texto;
    const cx = $('#conexao'), el = $('#ctl');
    if (s.modo !== 'celular') return;
    if (el) el.hidden = !s.autorizado;
    if (cx) cx.hidden = !!s.autorizado;
    const er = $('#cx-erro'); if (er) { er.hidden = !s.negado; er.textContent = s.semSenha ? 'Digite a senha da TV para entrar.' : 'Senha incorreta. Tente de novo.'; }
    if (s.negado) { const i = $('#i-senha'); if (i) { i.value = ''; i.focus(); } }
  }

  // ---------------- Apresentador ----------------
  function iniciarApresentador() {
    document.body.className = 'modo-ctl modo-ap';
    document.body.innerHTML = '<div id="conexao" class="conexao"></div><main id="ctl" class="ctl"></main><p class="ctl-status" id="status"></p>';
    painelConexao();
    const el = $('#ctl');
    // os controles ficam numa seção que abre e fecha; ela continua aberta quando a tela muda
    const desenhar = (S) => { if (!el.isConnected) return; const ab = [...el.querySelectorAll('details')].map(d => d.open); C.renderApresentador(S, el); el.querySelectorAll('details').forEach((d, i) => { d.open = !!ab[i]; }); };
    J.ouvir(desenhar); desenhar(J.S);
    el.addEventListener('click', (e) => { const bt = e.target.closest('[data-act]'); if (bt && !bt.disabled) C.agir(bt.dataset.act); });
    setInterval(() => {
      const t = $('#ap-tempo'); if (t) t.textContent = (J.S.timer.running ? '⏱ ' : '') + Math.ceil(J.restante() / 1000) + 's';
      const n = el.querySelector('[data-act="tempo"]'); if (n && J.S.timer.running) n.textContent = 'Pausar tempo · ' + Math.ceil(J.restante() / 1000) + 's';
    }, 250);
    Y.onStatus(statusCelular);
  }

  // no celular: digitar o código da TV (só fora do Claude)
  function painelConexao() {
    const cx = $('#conexao'); if (!cx) return;
    if (!Y.podeCelular()) { cx.hidden = true; return; }
    const doLink = (location.hash.match(/^#(?:controle|apresentador)-([A-Za-z]{4})$/) || [])[1];
    const salvo = doLink || Y.alvoSalvo() || '';
    cx.innerHTML = `<form id="f-cod"><label for="i-cod">Código da TV</label><div><input id="i-cod" maxlength="4" autocomplete="off" autocapitalize="characters" value="${salvo.replace(/[^A-Za-z]/g, '')}" placeholder="ABCD"></div>
      <label for="i-senha" style="margin-top:12px">Senha</label><div><input id="i-senha" class="senha" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Senha da TV"><button type="submit">Entrar</button></div>
      <p class="erro" id="cx-erro" hidden>Senha incorreta. Tente de novo.</p>
      <p>Usando no mesmo computador da TV? Não precisa de código nem senha: tudo já está ligado.</p></form>`;
    $('#f-cod').onsubmit = (e) => { e.preventDefault(); if (!Y.conectarControle($('#i-cod').value, $('#i-senha').value)) $('#i-cod').focus(); else { const el = $('#ctl'); if (el) el.hidden = true; } };
    if (doLink) { const el = $('#ctl'); if (el) el.hidden = true; Y.conectarControle(doLink); }
    // no mesmo computador da TV o painel fica recolhido atrás de um botão
    else {
      cx.classList.add('recolhida');
      cx.insertAdjacentHTML('afterbegin', '<button type="button" class="abrir-cx">Conectar a uma TV pelo código</button>');
      cx.querySelector('.abrir-cx').onclick = () => cx.classList.remove('recolhida');
    }
  }

  // ---------------- escolha do modo ----------------
  function escolher() {
    document.body.className = 'modo-escolha';
    document.body.innerHTML = `<main class="escolha"><p>Sofinha Co. Productions · Quiz Sofinha</p><h1>Como este aparelho vai ser usado?</h1>
      <div><a href="#tv" class="op"><b>TV</b><span>Notebook ligado à TV. Mostra as telas para a sala.</span></a>
      <a href="#controle" class="op"><b>Controle</b><span>Celular de quem comanda: avança, marca acertos e cuida do placar.</span></a>
      <a href="#apresentador" class="op"><b>Apresentador</b><span>Celular de quem lê as perguntas. Mostra pergunta e resposta; os botões ficam numa seção que abre se precisar.</span></a></div>
      <p class="dica-esc">Abra este mesmo endereço em cada aparelho e escolha o papel dele. Na TV, o botão Conectar celular mostra o código e os QR codes para o Controle e o Apresentador.</p>
      <p class="dica-esc">Preparando a noite? <a href="#imagens">Checagem de imagens</a>: o que falta e onde procurar. <a href="#ampliacao">Editor de ampliação</a>: a parte de cada imagem que aparece primeiro.</p></main>`;
  }
  function rota() {
    const h = location.hash.replace('#', '');
    if (h === 'ampliacao' || h.startsWith('ampliacao-')) { app.modo = 'editor'; return Editor.iniciar(); }
    if (h === 'imagens') { app.modo = 'imagens'; return Imagens.iniciar(); }
    if (h === 'extrair') { app.modo = 'extrair'; return Exportar.iniciar(); }
    app.modo = h === 'tv' ? 'tv' : (h === 'controle' || /^controle-[A-Za-z]{4}$/.test(h)) ? 'controle' : (h === 'apresentador' || /^apresentador-[A-Za-z]{4}$/.test(h)) ? 'apresentador' : null;
    if (app.modo === 'tv') iniciarTV(); else if (app.modo === 'controle') iniciarControle(); else if (app.modo === 'apresentador') iniciarApresentador(); else escolher();
  }

  Y.iniciar();
  addEventListener('hashchange', rota);
  rota();
  requestAnimationFrame(loopTV);
  return app;
})();
