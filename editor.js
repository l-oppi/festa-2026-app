/* =====================================================================
   EDITOR DE AMPLIAÇÃO — escolhe a parte de cada imagem que a sala vê
   primeiro (Melhor fotografia e Prêmio do Público).
   Clique na imagem para pôr o centro, arraste o retângulo para ajustar e
   use o controle para ampliar mais ou menos. Tudo fica salvo neste
   navegador na hora; "Baixar ampliacoes.js" gera o arquivo que vai para a
   pasta do app (e para o GitHub), para valer em qualquer computador.
   ===================================================================== */
window.Editor = (() => {
  const Z = window.QUIZ, P = Z.perguntas;
  const CHAVE = 'quiz2026-ampliacoes';
  const EXTS = ['jpg', 'png', 'jpeg', 'webp'];
  const grupos = [['Melhor fotografia', Z.r3], ['Prêmio do Público', Z.rp]];
  const itens = grupos.flatMap(g => g[1]);
  const esc = window.Telas.esc;
  const $ = (s) => document.querySelector(s);

  let cfg = {}, atual = itens[0], arrasto = null, previa = 0;

  function carregar() {
    let local = {};
    try { local = JSON.parse(localStorage.getItem(CHAVE) || '{}'); } catch (e) { local = {}; }
    cfg = Object.assign({}, window.AMPLIACOES || {}, local);
  }
  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(cfg)); } catch (e) { /* sem armazenamento */ }
    window.AMP_LOCAL = cfg;
  }

  // o retângulo é guardado como z (quanto amplia), ox e oy (o ponto, em %, de onde a imagem abre).
  // Para editar, convertemos para o centro do retângulo (cx, cy, de 0 a 1).
  function centro(c) {
    const lado = 1 / c.z, k = 1 - lado;
    return { cx: c.ox / 100 * k + lado / 2, cy: c.oy / 100 * k + lado / 2 };
  }
  function guardar(id, z, cx, cy) {
    const lado = 1 / z;
    cx = Math.min(1 - lado / 2, Math.max(lado / 2, cx));
    cy = Math.min(1 - lado / 2, Math.max(lado / 2, cy));
    const k = 1 - lado;
    cfg[id] = { z: +z.toFixed(2), ox: +((cx - lado / 2) / k * 100).toFixed(1), oy: +((cy - lado / 2) / k * 100).toFixed(1) };
    salvar();
  }
  const daVez = () => cfg[atual] || { z: 5, ox: 50, oy: 50 };

  function arquivo(q) { return String(q.frame).replace(/\.(jpe?g|png|webp)$/i, ''); }

  function lista() {
    return grupos.map(([nome, ids]) => `<p class="ed-grupo">${nome}</p>` + ids.map((id, k) =>
      `<button type="button" data-id="${id}" class="${id === atual ? 'atual' : ''}"><i class="${cfg[id] ? 'ok' : ''}"></i>${k + 1}. ${esc(P[id].a)}</button>`).join('')).join('');
  }

  function desenhar() {
    const q = P[atual], base = arquivo(q), c = daVez();
    document.body.innerHTML = `<main class="ed">
      <header class="ed-top"><div><p>Editor de ampliação</p><h1>Escolha a parte que a sala vê primeiro</h1></div>
        <div class="ed-acoes"><button type="button" id="ed-baixar" class="pri">Baixar ampliacoes.js</button><button type="button" id="ed-copiar">Copiar</button><a href="#tv">Abrir a TV</a></div></header>
      <div class="ed-corpo">
        <nav class="ed-lista">${lista()}</nav>
        <section class="ed-area">
          <p class="ed-nome">${esc(q.a)} <span>img/${esc(base)}.jpg ou .png</span></p>
          <div class="ed-quadro" id="quadro"><img id="ed-img" src="img/${esc(base)}.jpg" data-i="0" alt="">
            <div class="ed-ret" id="ret"></div><p class="ed-vazio" hidden>Coloque o arquivo img/${esc(base)}.jpg (ou .png) na pasta do app e recarregue a página</p></div>
          <div class="ed-ctrl"><label for="zoom">Quanto ampliar no começo</label><input type="range" id="zoom" min="1.5" max="12" step="0.1" value="${c.z}"><output id="zv">${c.z.toFixed(1)}×</output>
            <button type="button" id="ed-ver">Ver animação</button><button type="button" id="ed-padrao">Voltar ao padrão</button></div>
          <p class="ed-dica">Clique na imagem para escolher o centro e arraste o retângulo para ajustar. O que está dentro dele é o que aparece primeiro; na TV, a imagem abre até o tamanho normal em 40 segundos. Cada mudança fica salva neste navegador. Para valer na TV da festa, baixe o arquivo e coloque na pasta do app, no lugar do ampliacoes.js.</p>
        </section>
      </div></main>`;
    ligar();
    posicionar();
  }

  function posicionar() {
    const r = $('#ret'); if (!r) return;
    const c = daVez(), { cx, cy } = centro(c), lado = 1 / c.z;
    r.style.left = ((cx - lado / 2) * 100) + '%'; r.style.top = ((cy - lado / 2) * 100) + '%';
    r.style.width = r.style.height = (lado * 100) + '%';
    $('#zv').textContent = c.z.toFixed(1) + '×';
    document.querySelectorAll('.ed-lista button').forEach(b => { const i = b.querySelector('i'); if (i) i.classList.toggle('ok', !!cfg[b.dataset.id]); });
  }

  function ponto(e) {
    const q = $('#quadro').getBoundingClientRect();
    return { x: (e.clientX - q.left) / q.width, y: (e.clientY - q.top) / q.height };
  }

  function ligar() {
    const img = $('#ed-img');
    img.onerror = () => { const i = +img.dataset.i + 1; if (i < EXTS.length) { img.dataset.i = i; img.src = 'img/' + arquivo(P[atual]) + '.' + EXTS[i]; } else { img.remove(); $('.ed-vazio').hidden = false; } };
    document.querySelectorAll('.ed-lista button').forEach(b => { b.onclick = () => { parar(); atual = b.dataset.id; desenhar(); }; });
    const quadro = $('#quadro');
    quadro.onpointerdown = (e) => {
      parar();
      const p = ponto(e), c = daVez(), ct = centro(c);
      if (e.target.id === 'ret') arrasto = { dx: p.x - ct.cx, dy: p.y - ct.cy };
      else { arrasto = { dx: 0, dy: 0 }; guardar(atual, c.z, p.x, p.y); posicionar(); }
      quadro.setPointerCapture(e.pointerId);
    };
    quadro.onpointermove = (e) => { if (!arrasto) return; const p = ponto(e); guardar(atual, daVez().z, p.x - arrasto.dx, p.y - arrasto.dy); posicionar(); };
    quadro.onpointerup = () => { arrasto = null; };
    $('#zoom').oninput = (e) => { parar(); const c = daVez(), ct = centro(c); guardar(atual, +e.target.value, ct.cx, ct.cy); posicionar(); };
    $('#ed-padrao').onclick = () => { parar(); delete cfg[atual]; salvar(); $('#zoom').value = 5; posicionar(); };
    $('#ed-ver').onclick = verAnimacao;
    $('#ed-baixar').onclick = baixar;
    $('#ed-copiar').onclick = () => { try { navigator.clipboard.writeText(texto()); $('#ed-copiar').textContent = 'Copiado'; } catch (e) { /* sem área de transferência */ } };
  }

  // prévia acelerada: 8 segundos em vez de 40, no próprio quadro
  function verAnimacao() {
    const img = $('#ed-img'); if (!img) return;
    parar();
    const c = daVez(), ret = $('#ret'), t0 = performance.now(), dur = 8000;
    ret.hidden = true; img.style.transformOrigin = `${c.ox}% ${c.oy}%`; $('#ed-ver').textContent = 'Parar';
    $('#ed-ver').onclick = () => { parar(); };
    const passo = (agora) => {
      const p = Math.min(1, (agora - t0) / dur);
      img.style.transform = `scale(${Math.pow(c.z, 1 - p)})`;
      if (p < 1) previa = requestAnimationFrame(passo); else previa = setTimeout(parar, 1200);
    };
    previa = requestAnimationFrame(passo);
  }
  function parar() {
    cancelAnimationFrame(previa); clearTimeout(previa); previa = 0;
    const img = $('#ed-img'), ret = $('#ret'), b = $('#ed-ver');
    if (img) img.style.transform = '';
    if (ret) ret.hidden = false;
    if (b) { b.textContent = 'Ver animação'; b.onclick = verAnimacao; }
  }

  function texto() {
    const so = {}; itens.forEach(id => { if (cfg[id]) so[id] = cfg[id]; });
    const linhas = Object.keys(so).map(id => `  ${JSON.stringify(id)}: ${JSON.stringify(so[id])}, // ${P[id].a}`);
    return `/* =====================================================================
   AMPLIAÇÕES — a parte de cada imagem que aparece primeiro.
   Este arquivo é gerado pelo Editor de ampliação (abra o app e escolha
   "Editor de ampliação"). z: quanto amplia no começo; ox e oy: o ponto
   (em %) de onde a imagem abre. Imagem sem entrada aqui: 5× no centro.
   ===================================================================== */
window.AMPLIACOES = {
${linhas.join('\n')}
};
`;
  }
  function baixar() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([texto()], { type: 'text/javascript' }));
    a.download = 'ampliacoes.js'; document.body.appendChild(a); a.click(); a.remove();
  }

  function iniciar() {
    document.body.className = 'modo-editor';
    carregar();
    if (location.hash.split('-')[1] && P[location.hash.split('-')[1]]) atual = location.hash.split('-')[1];
    desenhar();
  }

  return { iniciar };
})();
