/* =====================================================================
   SINCRONIA — leva cada ação do controle para a TV e guarda o estado.
   Funciona de três jeitos, conforme onde o app está rodando:
   1. Mesmo computador (sempre): outra janela do navegador, sem internet.
      Ex.: TV no monitor estendido e o controle na tela do notebook.
   2. Celular pela internet (app aberto fora do Claude): conexão direta
      entre o navegador da TV e o do celular, usando um código de 4 letras.
   3. Dentro do Claude: sala ao vivo e banco de dados do próprio Claude.
   O estado também fica guardado no navegador: se a página recarregar,
   volta exatamente de onde parou.
   ===================================================================== */
window.Sincronia = (() => {
  const J = window.Jogo;
  const CHAVE = 'quiz2026-estado';
  const PREFIXO = 'clubedofilme2026-';
  const noClaude = !!(window.claude && typeof window.claude.use === 'function');
  let sala = null, banco = null, timerBanco = 0;
  let peer = null, conexoes = [], codigo = null, papel = null, alvo = null, tentativa = 0;
  const avisos = [];
  let status = { modo: noClaude ? 'claude' : 'local', texto: 'Só neste aparelho', conectados: 0 };
  const avisar = (patch) => { Object.assign(status, patch); avisos.forEach(f => f(status)); };

  // ---------------- 1. mesmo computador ----------------
  function guardarLocal(s) { try { localStorage.setItem(CHAVE, JSON.stringify(s)); } catch (e) { /* sem armazenamento */ } }
  function lerLocal() { try { return JSON.parse(localStorage.getItem(CHAVE) || 'null'); } catch (e) { return null; } }
  let canal = null;
  try { canal = new BroadcastChannel('quiz2026'); canal.onmessage = (e) => receber(e.data); } catch (e) { canal = null; }
  addEventListener('storage', (e) => { if (e.key === CHAVE && e.newValue) receber(e.newValue); });

  function receber(json) {
    try { const s = typeof json === 'string' ? JSON.parse(json) : json; if (s && s.v === 1) J.aplicarRemoto(s); } catch (e) { /* ignora */ }
  }

  // ---------------- envio de cada mudança ----------------
  function enviar() {
    const s = J.snapshot(), json = JSON.stringify(s);
    guardarLocal(s);
    if (canal) { try { canal.postMessage(json); } catch (e) { /* segue */ } }
    conexoes.forEach(c => { try { if (c.open) c.send(json); } catch (e) { /* segue */ } });
    if (sala) { try { sala.emit('estado', { json, rev: s.rev }); } catch (e) { /* segue */ } }
    if (banco) {
      clearTimeout(timerBanco);
      timerBanco = setTimeout(() => { banco.doc('jogo/estado').set({ json: JSON.stringify(J.snapshot()), rev: J.S.rev }).catch(() => {}); }, 300);
    }
  }

  // ---------------- 2. celular pela internet (PeerJS) ----------------
  const podeCelular = () => !noClaude && typeof window.Peer === 'function';
  function novoCodigo() {
    const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    let c = ''; for (let i = 0; i < 4; i++) c += L[Math.floor(Math.random() * L.length)];
    return c;
  }
  function ligarConexao(c) {
    conexoes = conexoes.filter(x => x.open || x === c);
    conexoes.push(c);
    c.on('data', receber);
    c.on('open', () => {
      if (papel === 'tv') { try { c.send(JSON.stringify(J.snapshot())); } catch (e) { /* segue */ } }
      contar();
    });
    c.on('close', () => { conexoes = conexoes.filter(x => x !== c); contar(); if (papel === 'controle') reconectar(); });
    c.on('error', () => { if (papel === 'controle') reconectar(); });
  }
  function contar() {
    const n = conexoes.filter(c => c.open).length;
    if (papel === 'tv') avisar({ modo: 'celular', conectados: n, texto: n ? (n === 1 ? '1 celular conectado' : n + ' celulares conectados') : 'Código ' + codigo + ' · nenhum celular' });
    else avisar({ modo: 'celular', conectados: n, texto: n ? 'Conectado à TV (' + alvo + ')' : 'Procurando a TV ' + alvo + '…' });
  }

  // a TV abre a "sala" com um código que os celulares digitam
  function abrirSalaTV() {
    if (!podeCelular() || peer) return;
    papel = 'tv';
    try { codigo = localStorage.getItem('quiz2026-codigo'); } catch (e) { codigo = null; }
    if (!codigo) { codigo = novoCodigo(); try { localStorage.setItem('quiz2026-codigo', codigo); } catch (e) { /* ok */ } }
    peer = new Peer(PREFIXO + codigo);
    peer.on('open', () => contar());
    peer.on('connection', ligarConexao);
    peer.on('disconnected', () => { avisar({ texto: 'Sem internet: só neste computador' }); setTimeout(() => { try { peer.reconnect(); } catch (e) { /* ok */ } }, 3000); });
    peer.on('error', (err) => {
      if (err && err.type === 'unavailable-id') { // código ocupado: gera outro
        try { localStorage.removeItem('quiz2026-codigo'); } catch (e) { /* ok */ }
        peer.destroy(); peer = null; abrirSalaTV();
      } else avisar({ texto: 'Sem internet: só neste computador' });
    });
  }
  function trocarCodigoTV() {
    try { localStorage.removeItem('quiz2026-codigo'); } catch (e) { /* ok */ }
    if (peer) { peer.destroy(); peer = null; conexoes = []; }
    abrirSalaTV();
  }

  // o celular se conecta à TV pelo código
  function conectarControle(cod) {
    if (!podeCelular()) return false;
    alvo = String(cod || '').trim().toUpperCase();
    if (!/^[A-Z]{4}$/.test(alvo)) return false;
    papel = 'controle';
    try { localStorage.setItem('quiz2026-alvo', alvo); } catch (e) { /* ok */ }
    if (!peer) {
      peer = new Peer();
      peer.on('open', () => { const c = peer.connect(PREFIXO + alvo, { reliable: true }); ligarConexao(c); });
      peer.on('error', () => reconectar());
      peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { /* ok */ } });
    } else if (peer.open) { ligarConexao(peer.connect(PREFIXO + alvo, { reliable: true })); }
    contar();
    return true;
  }
  function reconectar() {
    clearTimeout(tentativa);
    tentativa = setTimeout(() => {
      if (!peer || conexoes.some(c => c.open)) return;
      if (peer.destroyed) { peer = null; conectarControle(alvo); return; }
      if (peer.open) ligarConexao(peer.connect(PREFIXO + alvo, { reliable: true }));
    }, 2500);
  }
  function alvoSalvo() { try { return localStorage.getItem('quiz2026-alvo'); } catch (e) { return null; } }

  // ---------------- 3. dentro do Claude ----------------
  function iniciarClaude() {
    claude.use('db').then(db => {
      if (!db) return;
      banco = db;
      db.doc('jogo/estado').onSnapshot(snap => {
        if (snap.exists) { const d = snap.data(); if (d && d.json) receber(d.json); }
        if (!sala) avisar({ texto: 'Salvo na nuvem' });
      }, () => {});
    }).catch(() => {});
    claude.use('room').then(r => {
      if (!r) return;
      sala = r;
      r.on('estado', (d) => { if (d && typeof d.json === 'string') receber(d.json); });
      avisar({ texto: 'Ao vivo entre os aparelhos' });
    }).catch(() => {});
  }

  function iniciar() {
    const local = lerLocal();
    if (local) J.carregar(local);
    J.ouvir((s, origem) => {
      if (origem === 'local') return enviar();
      guardarLocal(s);
      if (papel === 'tv' && origem === 'remoto') { const json = JSON.stringify(J.snapshot()); conexoes.forEach(c => { try { if (c.open) c.send(json); } catch (e) { /* segue */ } }); }
    });
    if (noClaude) iniciarClaude();
  }

  return {
    iniciar, enviar, noClaude, podeCelular, abrirSalaTV, trocarCodigoTV, conectarControle, alvoSalvo,
    codigo: () => codigo,
    onStatus: (f) => { avisos.push(f); f(status); }
  };
})();
