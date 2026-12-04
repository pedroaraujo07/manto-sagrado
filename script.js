/* =====================================================================
   MANTO SAGRADO — script.js
   Módulos (em ordem):
   1. Utilitários e storage      7. Duelo de Mantos
   2. Banco de dados de camisas  8. Catálogo (busca + filtros)
   3. Gerador de SVG de camisas  9. Coleção e Lista de Desejos
   4. Acessibilidade/preferências 10. Contato (validação)
   5. Login simulado             11. Navegação e inicialização
   6. Carrossel
   ===================================================================== */
   'use strict';

   /* ---------------------------------------------------------------------
      1. UTILITÁRIOS E STORAGE
      --------------------------------------------------------------------- */
   const $  = (sel, root = document) => root.querySelector(sel);
   const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
   
   const KEYS = {
     user: 'ms_user',
     prefs: 'ms_prefs',
     votes: 'ms_votes',
     collection: 'ms_collection',
     wishlist: 'ms_wishlist',
     messages: 'ms_messages'
   };
   
   /** Acesso seguro ao localStorage (não quebra se estiver bloqueado). */
   const store = {
     get(key, fallback) {
       try {
         const raw = localStorage.getItem(key);
         return raw ? JSON.parse(raw) : fallback;
       } catch (e) { return fallback; }
     },
     set(key, value) {
       try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignora */ }
     }
   };
   
   /** Escapa HTML para evitar injeção ao exibir texto digitado pelo usuário. */
   /** Chaves isoladas por conta: cada colecionador tem coleção e desejos próprios. */
   const userStorageKey = (kind, username) =>
     `ms_${kind}_user_${encodeURIComponent(String(username || '').trim().toLowerCase())}`;

   const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (
     { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
   ));
   
   /** Normaliza texto: minúsculas e sem acentos (para busca). */
   const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
   
   /** Toast acessível (região aria-live). */
   let toastTimer = null;
   function toast(msg) {
     const el = $('#toast');
     el.textContent = msg;
     el.classList.add('show');
     clearTimeout(toastTimer);
     toastTimer = setTimeout(() => el.classList.remove('show'), 3500);
   }
   
   const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   
   /* ---------------------------------------------------------------------
      2. BANCO DE DADOS DE CAMISAS (16 itens)
      colors: main = cor principal · second = listras/detalhes · trim = gola/punhos/estampas
      style:  plain | hoops (faixas horizontais) | stripes (listras verticais) | sash (faixa diagonal)
      --------------------------------------------------------------------- */
   const SHIRTS = [
     { id: 1,  team: 'Brasil',          year: 2002, player: 'Ronaldo',   number: 9,  country: 'Brasil',    league: 'Copa do Mundo',    type: 'Retrô',   category: 'Seleção', style: 'plain',   colors: { main: '#FACC15', second: '#FACC15', trim: '#15803D' } },
     { id: 2,  team: 'França',          year: 1998, player: 'Zidane',    number: 10, country: 'França',    league: 'Copa do Mundo',    type: 'Retrô',   category: 'Seleção', style: 'plain',   colors: { main: '#1E3A8A', second: '#1E3A8A', trim: '#DC2626' } },
     { id: 3,  team: 'Argentina',       year: 1986, player: 'Maradona',  number: 10, country: 'Argentina', league: 'Copa do Mundo',    type: 'Retrô',   category: 'Seleção', style: 'stripes', colors: { main: '#FFFFFF', second: '#7DD3FC', trim: '#0C4A6E' } },
     { id: 4,  team: 'Brasil',          year: 1970, player: 'Pelé',      number: 10, country: 'Brasil',    league: 'Copa do Mundo',    type: 'Retrô',   category: 'Seleção', style: 'plain',   colors: { main: '#FDE047', second: '#FDE047', trim: '#166534' } },
     { id: 5,  team: 'Flamengo',        year: 2019, player: 'Gabigol',   number: 9,  country: 'Brasil',    league: 'Libertadores',     type: 'Titular', category: 'Clube',   style: 'hoops',   colors: { main: '#DC2626', second: '#111827', trim: '#FFFFFF' } },
     { id: 6,  team: 'Corinthians',     year: 2012, player: 'Emerson',   number: 11, country: 'Brasil',    league: 'Libertadores',     type: 'Retrô',   category: 'Clube',   style: 'plain',   colors: { main: '#FFFFFF', second: '#111827', trim: '#111827' } },
     { id: 7,  team: 'Palmeiras',       year: 2021, player: 'Dudu',      number: 7,  country: 'Brasil',    league: 'Brasileirão',      type: 'Titular', category: 'Clube',   style: 'plain',   colors: { main: '#166534', second: '#166534', trim: '#FFFFFF' } },
     { id: 8,  team: 'Santos',          year: 1962, player: 'Pelé',      number: 10, country: 'Brasil',    league: 'Brasileirão',      type: 'Retrô',   category: 'Clube',   style: 'plain',   colors: { main: '#FFFFFF', second: '#FFFFFF', trim: '#111827' } },
     { id: 9,  team: 'Real Madrid',     year: 2002, player: 'Raúl',      number: 7,  country: 'Espanha',   league: 'Champions League', type: 'Retrô',   category: 'Clube',   style: 'plain',   colors: { main: '#FFFFFF', second: '#FFFFFF', trim: '#A16207' } },
     { id: 10, team: 'Barcelona',       year: 2011, player: 'Messi',     number: 10, country: 'Espanha',   league: 'Champions League', type: 'Retrô',   category: 'Clube',   style: 'stripes', colors: { main: '#1D4ED8', second: '#9F1239', trim: '#FACC15' } },
     { id: 11, team: 'Manchester United', year: 1999, player: 'Beckham', number: 7,  country: 'Inglaterra', league: 'Premier League',  type: 'Retrô',   category: 'Clube',   style: 'plain',   colors: { main: '#DC2626', second: '#DC2626', trim: '#FFFFFF' } },
     { id: 12, team: 'Liverpool',       year: 2019, player: 'Salah',     number: 11, country: 'Inglaterra', league: 'Premier League',  type: 'Titular', category: 'Clube',   style: 'plain',   colors: { main: '#B91C1C', second: '#B91C1C', trim: '#FDE68A' } },
     { id: 13, team: 'Arsenal',         year: 2004, player: 'Henry',     number: 14, country: 'Inglaterra', league: 'Premier League',  type: 'Retrô',   category: 'Clube',   style: 'plain',   colors: { main: '#DC2626', second: '#FFFFFF', trim: '#FFFFFF' } },
     { id: 14, team: 'Brasil',          year: 2024, player: 'Vinícius Jr.', number: 7, country: 'Brasil',  league: 'Copa América',     type: 'Reserva', category: 'Seleção', style: 'plain',   colors: { main: '#1D4ED8', second: '#1D4ED8', trim: '#FACC15' } },
     { id: 15, team: 'Inter Miami',     year: 2024, player: 'Messi',     number: 10, country: 'Estados Unidos', league: 'MLS',         type: 'Titular', category: 'Clube',   style: 'plain',   colors: { main: '#F9A8D4', second: '#F9A8D4', trim: '#111827' } },
     { id: 16, team: 'Itália',          year: 2006, player: 'Pirlo',     number: 21, country: 'Itália',    league: 'Copa do Mundo',    type: 'Retrô',   category: 'Seleção', style: 'plain',   colors: { main: '#1D4ED8', second: '#1D4ED8', trim: '#FFFFFF' } }
   ];
   
   const shirtById = (id) => SHIRTS.find((s) => s.id === Number(id));
   const shirtName = (s) => `${s.team} ${s.year}`;
   const shirtAlt  = (s) => `Camisa ${s.type.toLowerCase()} ${s.category === 'Seleção' ? 'da seleção' : 'do'} ${s.team} de ${s.year}`;
   
   /* ---------------------------------------------------------------------
      3. GERADOR DE SVG DE CAMISAS (ilustrações estilizadas, sem imagens externas)
      back = { name, number } desenha o verso personalizado do usuário
      --------------------------------------------------------------------- */
   function shirtSVG(s, back) {
     const { main, second, trim } = s.colors;
     const body = 'M62 18 L18 50 L38 84 L56 72 L56 184 L144 184 L144 72 L162 84 L182 50 L138 18 Q100 46 62 18 Z';
     let pattern = '';
   
     if (s.style === 'hoops') {
       for (let y = 40; y < 190; y += 28) pattern += `<rect x="0" y="${y}" width="200" height="14" fill="${second}"/>`;
     } else if (s.style === 'stripes') {
       for (let x = 56; x < 150; x += 22) pattern += `<rect x="${x}" y="0" width="11" height="200" fill="${second}"/>`;
     } else if (s.style === 'sash') {
       pattern = `<polygon points="56,60 144,130 144,160 56,90" fill="${second}"/>`;
     }
   
     let detail;
     if (back) {
       // Verso: nome e número estampados
       const name = esc(String(back.name).toUpperCase().slice(0, 14));
       const size = name.length > 9 ? 12 : 15;
       detail = `
         <text x="100" y="82" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="${size}" fill="${trim}" stroke="#0F172A" stroke-width=".4">${name}</text>
         <text x="100" y="140" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="54" fill="${trim}" stroke="#0F172A" stroke-width="1">${esc(back.number)}</text>`;
     } else {
       // Frente: ano + escudo simples
       detail = `
         <circle cx="82" cy="78" r="9" fill="${trim}" stroke="#0F172A" stroke-width="1.5"/>
         <text x="100" y="146" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="20" fill="${trim}" stroke="#0F172A" stroke-width=".6">${s.year}</text>`;
     }
   
     const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
       <defs><clipPath id="c"><path d="${body}"/></clipPath></defs>
       <path d="${body}" fill="${main}"/>
       <g clip-path="url(#c)">${pattern}
         <line x1="18" y1="50" x2="38" y2="84" stroke="${trim}" stroke-width="10"/>
         <line x1="182" y1="50" x2="162" y2="84" stroke="${trim}" stroke-width="10"/>
       </g>
       <path d="M62 18 Q100 46 138 18" fill="none" stroke="${trim}" stroke-width="7" stroke-linecap="round"/>
       ${detail}
       <path d="${body}" fill="none" stroke="#0F172A" stroke-width="2.5" stroke-linejoin="round"/>
     </svg>`;
     return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
   }
   
   /* ---------------------------------------------------------------------
      4. ACESSIBILIDADE E PREFERÊNCIAS (tema, fonte, alto contraste)
      --------------------------------------------------------------------- */
   const Prefs = (() => {
     const FONT_MIN = -2, FONT_MAX = 5;           // 80% … 150%
     const root = document.documentElement;
     const defaults = {
       theme: window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
       fontStep: 0,
       contrast: false
     };
     let prefs = Object.assign({}, defaults, store.get(KEYS.prefs, {}));
   
     function apply() {
       root.setAttribute('data-theme', prefs.theme);
       if (prefs.contrast) root.setAttribute('data-contrast', 'high');
       else root.removeAttribute('data-contrast');
   
       const scale = 1 + prefs.fontStep * 0.1;
       root.style.setProperty('--fs-scale', scale.toFixed(2));
   
       const themeBtn = $('#themeToggle');
       const dark = prefs.theme === 'dark';
       themeBtn.setAttribute('aria-pressed', String(dark));
       $('#themeLabel').textContent = dark ? 'Modo claro' : 'Modo escuro';
       themeBtn.firstElementChild.textContent = dark ? '☀️' : '🌙';
   
       $('#contrastToggle').setAttribute('aria-pressed', String(prefs.contrast));
       $('#fontValue').textContent = Math.round(scale * 100) + '%';
       $('#fontDec').disabled = prefs.fontStep <= FONT_MIN;
       $('#fontInc').disabled = prefs.fontStep >= FONT_MAX;
       store.set(KEYS.prefs, prefs);
     }
   
     function init() {
       $('#themeToggle').addEventListener('click', () => {
         prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark';
         apply();
       });
       $('#contrastToggle').addEventListener('click', () => {
         prefs.contrast = !prefs.contrast;
         apply();
       });
       $('#fontInc').addEventListener('click', () => { prefs.fontStep = Math.min(FONT_MAX, prefs.fontStep + 1); apply(); });
       $('#fontDec').addEventListener('click', () => { prefs.fontStep = Math.max(FONT_MIN, prefs.fontStep - 1); apply(); });
       $('#fontReset').addEventListener('click', () => { prefs.fontStep = 0; apply(); });
       apply();
     }
     return { init };
   })();
   
   /* ---------------------------------------------------------------------
      5. LOGIN SIMULADO (contas individuais no navegador)
      A senha é armazenada como hash SHA-256 com salt; nunca em texto puro.
      Isto é adequado para demonstração acadêmica, não para autenticação real.
      --------------------------------------------------------------------- */
   const Auth = (() => {
     let user = store.get(KEYS.user, null);
     const dialog = () => $('#loginDialog');
     const nameInput = () => $('#loginName');
     const passwordInput = () => $('#loginPassword');
     const ACCOUNT_KEY = 'ms_accounts';
     const normalize = (name) => name.trim().toLocaleLowerCase('pt-BR');

     const randomSalt = () => {
       const bytes = new Uint8Array(16);
       crypto.getRandomValues(bytes);
       return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
     };
     async function hashPassword(password, salt) {
       if (!window.crypto?.subtle) {
         throw new Error('Este navegador não oferece Web Crypto neste contexto. Abra o site em localhost ou HTTPS.');
       }
       const data = new TextEncoder().encode(`${salt}:${password}`);
       const digest = await crypto.subtle.digest('SHA-256', data);
       return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
     }

     function updateUI() {
       $('#loginLabel').textContent = user || 'Entrar';
       $('#loginBtn').setAttribute('aria-label', user ? `Perfil de ${user}` : 'Entrar');
       $('#vestLead').textContent = user
         ? `Olá, ${user}! Esta é a sua coleção pessoal e a sua lista de desejos.`
         : 'Entre na sua conta para acessar seu vestiário pessoal.';
       $('#loginTitulo').textContent = user ? 'Acessar uma conta' : 'Entrar no vestiário';
       $('#loginIntro').textContent = user
         ? `Sessão atual: ${user}. Informe outra conta para alternar ou saia para encerrar a sessão.`
         : 'Entre com seu nome de usuário e senha. Se for seu primeiro acesso, sua conta será criada automaticamente neste navegador.';
       $('#loginSubmit').textContent = 'Entrar / Criar conta';
       $('#logoutBtn').hidden = !user;
     }

     function open() {
       nameInput().value = user || '';
       passwordInput().value = '';
       setError(nameInput(), '');
       setError(passwordInput(), '');
       updateUI();
       dialog().showModal();
       (user ? passwordInput() : nameInput()).focus();
     }

     async function submit(e) {
       e.preventDefault();
       const name = nameInput().value.trim();
       const password = passwordInput().value;
       if (name.length < 3 || !/^[\p{L}0-9._-]{3,30}$/u.test(name)) {
         setError(nameInput(), 'Use de 3 a 30 caracteres: letras, números, ponto, hífen ou sublinhado.');
         return;
       }
       setError(nameInput(), '');
       if (password.length < 8 || password.length > 72) {
         setError(passwordInput(), 'A senha deve ter entre 8 e 72 caracteres.');
         return;
       }
       setError(passwordInput(), '');

       const submitButton = $('#loginSubmit');
       submitButton.disabled = true;
       submitButton.textContent = 'Verificando…';
       try {
         const accounts = store.get(ACCOUNT_KEY, {});
         const key = normalize(name);
         const account = accounts[key];

         if (account) {
           const candidate = await hashPassword(password, account.salt);
           if (candidate !== account.passwordHash) {
             setError(passwordInput(), 'Nome de usuário ou senha incorretos.');
             passwordInput().focus();
             return;
           }
           user = account.displayName;
           toast(`Bem-vindo(a) de volta, ${user}!`);
         } else {
           const salt = randomSalt();
           const passwordHash = await hashPassword(password, salt);
           accounts[key] = { displayName: name, salt, passwordHash, createdAt: new Date().toISOString() };
           store.set(ACCOUNT_KEY, accounts);
           user = name;
           toast(`Conta criada. Bem-vindo(a), ${user}!`);
         }

         store.set(KEYS.user, user);
         Collection.setUser(user);
         updateUI();
         dialog().close();
         Locker.render();
       } catch (error) {
         setError(passwordInput(), error.message || 'Não foi possível validar a conta neste navegador.');
       } finally {
         submitButton.disabled = false;
         submitButton.textContent = 'Entrar / Criar conta';
       }
     }

     function logout() {
       user = null;
       try { localStorage.removeItem(KEYS.user); } catch (e) { /* storage indisponível */ }
       Collection.setUser(null);
       updateUI();
       dialog().close();
       toast('Você saiu da sua conta. Seus dados continuam salvos na conta.');
       Locker.render();
     }

     function init() {
       $('#loginBtn').addEventListener('click', open);
       $('#loginForm').addEventListener('submit', submit);
       $('#logoutBtn').addEventListener('click', logout);
       updateUI();
     }
     return { init, get user() { return user; } };
   })();

   /* ---------------------------------------------------------------------
      Validação genérica: marca campo inválido e mostra mensagem
      --------------------------------------------------------------------- */
   function setError(field, msg) {
     const out = document.getElementById(field.id + '-error');
     if (out) out.textContent = msg;
     if (msg) field.setAttribute('aria-invalid', 'true');
     else field.removeAttribute('aria-invalid');
     return !msg;   // true se válido
   }
   
   /* ---------------------------------------------------------------------
      6. CARROSSEL (com pausa, teclado e prefers-reduced-motion)
      --------------------------------------------------------------------- */
   const Carousel = (() => {
     let slides, dotsWrap, dots = [], current = 0, timer = null, playing = !prefersReducedMotion;
     const INTERVAL = 6500;
   
     function show(n) {
       current = (n + slides.length) % slides.length;
       slides.forEach((s, i) => { s.hidden = i !== current; });
       dots.forEach((d, i) => {
         if (i === current) d.setAttribute('aria-current', 'true');
         else d.removeAttribute('aria-current');
       });
     }
   
     function start() { stop(); if (playing) timer = setInterval(() => show(current + 1), INTERVAL); }
     function stop() { clearInterval(timer); timer = null; }
   
     function updatePlayButton() {
       const btn = $('#carPlay');
       btn.textContent = playing ? '⏸ Pausar' : '▶ Reproduzir';
       btn.setAttribute('aria-label', playing ? 'Pausar rotação automática' : 'Retomar rotação automática');
       btn.setAttribute('aria-pressed', String(!playing));
       // Quando parado, leitores de tela anunciam a troca de slide
       $('#carouselSlides').setAttribute('aria-live', playing ? 'off' : 'polite');
     }
   
     function init() {
       const root = $('#carousel');
       slides = $$('.slide', root);
       dotsWrap = $('#carDots');
   
       // Gera ilustrações das camisas dentro dos slides
       $$('img[data-shirt]', root).forEach((img) => {
         img.src = shirtSVG(shirtById(img.dataset.shirt));
       });
   
       // Pontos de navegação
       slides.forEach((_, i) => {
         const b = document.createElement('button');
         b.type = 'button';
         b.className = 'dot';
         b.setAttribute('aria-label', `Ir para o slide ${i + 1} de ${slides.length}`);
         b.addEventListener('click', () => { show(i); start(); });
         dotsWrap.appendChild(b);
         dots.push(b);
       });
   
       $('#carPrev').addEventListener('click', () => { show(current - 1); start(); });
       $('#carNext').addEventListener('click', () => { show(current + 1); start(); });
       $('#carPlay').addEventListener('click', () => { playing = !playing; updatePlayButton(); start(); });
   
       // Pausa enquanto o mouse ou o foco estão no carrossel (WCAG 2.2.2)
       root.addEventListener('mouseenter', stop);
       root.addEventListener('mouseleave', start);
       root.addEventListener('focusin', stop);
       root.addEventListener('focusout', start);
   
       // Setas do teclado
       root.addEventListener('keydown', (e) => {
         if (e.key === 'ArrowLeft')  { show(current - 1); start(); }
         if (e.key === 'ArrowRight') { show(current + 1); start(); }
       });
   
       // Botão do slide retrô aplica filtro "Retrô" no catálogo
       $$('[data-filter-preset]', root).forEach((a) => {
         a.addEventListener('click', () => {
           $('#fType').value = a.dataset.filterPreset;
           Catalog.render();
         });
       });
   
       show(0);
       updatePlayButton();
       start();
     }
     return { init };
   })();
   
   /* ---------------------------------------------------------------------
      7. DUELO DE MANTOS (votos + ranking em tempo real)
      votes = { [id]: { wins, matches } }
      --------------------------------------------------------------------- */
   const Duel = (() => {
     let votes = store.get(KEYS.votes, null);
     let pair = null;
     let lastKey = '';
   
     /** Cria votos iniciais "da comunidade" para o ranking não começar vazio. */
     function seedVotes() {
       const v = {};
       SHIRTS.forEach((s) => {
         const matches = 40 + ((s.id * 13) % 35);
         const wins = Math.round(matches * (0.35 + ((s.id * 17) % 45) / 100));
         v[s.id] = { wins, matches };
       });
       return v;
     }
     if (!votes) { votes = seedVotes(); store.set(KEYS.votes, votes); }
   
     const rate = (id) => {
       const v = votes[id] || { wins: 0, matches: 0 };
       return v.matches ? Math.round((v.wins / v.matches) * 100) : 0;
     };
   
     function newPair() {
       let a, b, key;
       do {
         a = SHIRTS[Math.floor(Math.random() * SHIRTS.length)];
         b = SHIRTS[Math.floor(Math.random() * SHIRTS.length)];
         key = [a.id, b.id].sort().join('-');
       } while (a.id === b.id || key === lastKey);
       lastKey = key;
       pair = [a, b];
     }
   
     function renderArena(focusFirst) {
       const arena = $('#duelArena');
       arena.innerHTML = pair.map((s) => {
         const v = votes[s.id];
         return `
         <article class="card duel-card" aria-label="${esc(shirtName(s))}">
           <img src="${shirtSVG(s)}" alt="${esc(shirtAlt(s))}" width="200" height="200">
           <h3>${esc(s.team)} ${s.year}</h3>
           <p class="duel-meta">${esc(s.league)} · ${esc(s.type)}</p>
           <p class="winrate">Taxa de vitória: ${rate(s.id)}% (${v.matches} duelos)</p>
           <button type="button" class="btn" data-action="vote" data-id="${s.id}">
             Votar neste Manto<span class="sr-only">: ${esc(shirtName(s))}</span>
           </button>
         </article>`;
       }).join('');
       if (focusFirst) $('button', arena).focus();
     }
   
     function renderRanking() {
       const top = SHIRTS.slice()
         .sort((a, b) => (votes[b.id].wins - votes[a.id].wins) || (rate(b.id) - rate(a.id)))
         .slice(0, 5);
       $('#rankList').innerHTML = top.map((s, i) => `
         <li class="rank-item">
           <span class="rank-pos" aria-label="${i + 1}º lugar">${i + 1}</span>
           <img src="${shirtSVG(s)}" alt="" width="48" height="48">
           <span>
             <span class="rank-name">${esc(s.team)} ${s.year}</span>
             <span class="rank-stats">${votes[s.id].wins} votos · ${rate(s.id)}% de vitórias</span>
           </span>
         </li>`).join('');
     }
   
     function vote(winnerId) {
       const [a, b] = pair;
       const loserId = a.id === Number(winnerId) ? b.id : a.id;
       votes[winnerId].wins += 1;
       votes[winnerId].matches += 1;
       votes[loserId].matches += 1;
       store.set(KEYS.votes, votes);
   
       const winner = shirtById(winnerId);
       $('#duelStatus').textContent = `Voto registrado para ${shirtName(winner)}! Novo confronto carregado.`;
       renderRanking();
       newPair();
       renderArena(true);
     }
   
     function init() {
       newPair();
       renderArena(false);
       renderRanking();
   
       $('#duelArena').addEventListener('click', (e) => {
         const btn = e.target.closest('[data-action="vote"]');
         if (btn) vote(btn.dataset.id);
       });
       $('#skipDuel').addEventListener('click', () => {
         newPair(); renderArena(false);
         $('#duelStatus').textContent = 'Novo confronto carregado.';
       });
       $('#resetVotes').addEventListener('click', () => {
         if (!window.confirm('Reiniciar o ranking para os valores iniciais?')) return;
         votes = seedVotes();
         store.set(KEYS.votes, votes);
         renderRanking(); renderArena(false);
         toast('Ranking reiniciado.');
       });
     }
     return { init };
   })();
   
   /* ---------------------------------------------------------------------
      8. CATÁLOGO: busca por texto + filtros combinados
      --------------------------------------------------------------------- */
   const Catalog = (() => {
     const grid = () => $('#catalogGrid');
   
     function fillSelect(select, values) {
       values.forEach((v) => {
         const o = document.createElement('option');
         o.textContent = v;
         select.appendChild(o);
       });
     }
   
     /** HTML de um card de camisa (reutilizado no catálogo e na lista de desejos). */
     function cardHTML(s) {
       const wished = Collection.isWished(s.id);
       return `
       <li class="card shirt-card">
         <div class="shirt-img">
           <img src="${shirtSVG(s)}" alt="${esc(shirtAlt(s))}" width="200" height="200" loading="lazy">
           <button type="button" class="wish-btn" data-action="wish" data-id="${s.id}"
             aria-pressed="${wished}" aria-label="Lista de desejos: ${esc(shirtName(s))}">
             <span class="ico" aria-hidden="true">${wished ? '★' : '☆'}</span>
           </button>
         </div>
         <div class="shirt-body">
           <h3>${esc(s.team)}</h3>
           <p class="shirt-meta">${s.year} · ${esc(s.league)} · ${esc(s.country)}</p>
           <p class="shirt-meta">Ídolo: ${esc(s.player)} (nº ${s.number})</p>
           <div class="badges">
             <span class="badge ${s.type === 'Retrô' ? 'badge-retro' : ''}">${esc(s.type)}</span>
             <span class="badge">${esc(s.category)}</span>
           </div>
           <div class="shirt-actions">
             <button type="button" class="btn" data-action="collect" data-id="${s.id}">
               + Minha Coleção<span class="sr-only"> — ${esc(shirtName(s))}</span>
             </button>
           </div>
         </div>
       </li>`;
     }
   
     function render() {
       const q = norm($('#searchInput').value.trim());
       const f = {
         country: $('#fCountry').value,
         league: $('#fLeague').value,
         type: $('#fType').value,
         category: $('#fCategory').value
       };
   
       const list = SHIRTS.filter((s) => {
         const hay = norm([s.team, s.player, s.year, s.league, s.country, s.type, s.category].join(' '));
         return (!q || hay.includes(q)) &&
           (f.country === 'all' || s.country === f.country) &&
           (f.league === 'all' || s.league === f.league) &&
           (f.type === 'all' || s.type === f.type) &&
           (f.category === 'all' || s.category === f.category);
       });
   
       grid().innerHTML = list.map(cardHTML).join('');
       $('#catalogEmpty').hidden = list.length > 0;
       $('#resultsCount').textContent = `Mostrando ${list.length} de ${SHIRTS.length} mantos.`;
     }
   
     function clear() {
       $('#searchInput').value = '';
       ['#fCountry', '#fLeague', '#fType', '#fCategory'].forEach((id) => { $(id).value = 'all'; });
       render();
     }
   
     function init() {
       fillSelect($('#fCountry'), [...new Set(SHIRTS.map((s) => s.country))].sort((a, b) => a.localeCompare(b, 'pt-BR')));
       fillSelect($('#fLeague'),  [...new Set(SHIRTS.map((s) => s.league))].sort((a, b) => a.localeCompare(b, 'pt-BR')));
   
       $('#filterForm').addEventListener('input', render);
       $('#filterForm').addEventListener('change', render);
       $('#filterForm').addEventListener('submit', (e) => e.preventDefault());
       $('#clearFilters').addEventListener('click', clear);
       render();
     }
     return { init, render, cardHTML };
   })();
   
   /* ---------------------------------------------------------------------
      9. COLEÇÃO ("MEU VESTIÁRIO") E LISTA DE DESEJOS
      collection: [{ uid, shirtId, name, number, size, note, addedAt }]
      wishlist:   [shirtId, ...]
      --------------------------------------------------------------------- */
   const Collection = (() => {
     let activeUser = store.get(KEYS.user, null);
     let collection = activeUser ? store.get(userStorageKey('collection', activeUser), []) : [];
     let wishlist = activeUser ? store.get(userStorageKey('wishlist', activeUser), []) : [];
     let pendingShirt = null;

     function persistCollection() {
       if (activeUser) store.set(userStorageKey('collection', activeUser), collection);
     }
     function persistWishlist() {
       if (activeUser) store.set(userStorageKey('wishlist', activeUser), wishlist);
     }
     function setUser(username) {
       if (username && !store.get('ms_legacy_data_migrated', false)) {
         const oldCollection = store.get(KEYS.collection, []);
         const oldWishlist = store.get(KEYS.wishlist, []);
         const collectionKey = userStorageKey('collection', username);
         const wishlistKey = userStorageKey('wishlist', username);
         try {
           if (!localStorage.getItem(collectionKey) && oldCollection.length) store.set(collectionKey, oldCollection);
           if (!localStorage.getItem(wishlistKey) && oldWishlist.length) store.set(wishlistKey, oldWishlist);
         } catch (e) { /* o restante do site continua utilizável sem persistência */ }
         store.set('ms_legacy_data_migrated', true);
       }
       activeUser = username || null;
       collection = activeUser ? store.get(userStorageKey('collection', activeUser), []) : [];
       wishlist = activeUser ? store.get(userStorageKey('wishlist', activeUser), []) : [];
       syncWishButtons();
     }
   
     const isWished = (id) => wishlist.includes(Number(id));
   
     /* ----- Lista de desejos ----- */
     function toggleWish(id) {
       if (!activeUser) {
         toast('Entre na sua conta para salvar sua lista de desejos.');
         $('#loginBtn').click();
         return;
       }
       id = Number(id);
       const s = shirtById(id);
       if (isWished(id)) {
         wishlist = wishlist.filter((w) => w !== id);
         toast(`${shirtName(s)} removida da lista de desejos.`);
       } else {
         wishlist.push(id);
         toast(`${shirtName(s)} adicionada à lista de desejos!`);
       }
       persistWishlist();
       syncWishButtons();
       Locker.render();
     }
   
     /** Atualiza as estrelas já na tela, sem perder o foco do teclado. */
     function syncWishButtons() {
       $$('[data-action="wish"]').forEach((btn) => {
         const on = isWished(btn.dataset.id);
         btn.setAttribute('aria-pressed', String(on));
         btn.firstElementChild.textContent = on ? '★' : '☆';
       });
     }
   
     /* ----- Modal de adicionar à coleção ----- */
     const dlg = () => $('#collectDialog');
     const F = {
       name: () => $('#fName'), number: () => $('#fNumber'),
       size: () => $('#fSize'), note: () => $('#fNote')
     };
   
     function updatePreview() {
       if (!pendingShirt) return;
       const name = F.name().value.trim();
       const num = F.number().value.trim();
       $('#collectPreview').src = shirtSVG(pendingShirt, (name || num) ? { name: name || '—', number: num || '#' } : null);
     }
   
     function openCollect(id) {
       if (!activeUser) {
         toast('Entre na sua conta para montar seu vestiário.');
         $('#loginBtn').click();
         return;
       }
       pendingShirt = shirtById(id);
       $('#collectForm').reset();
       Object.values(F).forEach((f) => setError(f(), ''));
       $('#collectTitulo').textContent = 'Adicionar à minha coleção';
       $('#collectCaption').textContent = `${shirtName(pendingShirt)} · ${pendingShirt.type}`;
       $('#collectPreview').alt = `Pré-visualização do verso da camisa ${shirtName(pendingShirt)} com o nome e o número digitados`;
       // Sugere o ídolo da camisa (o usuário pode trocar)
       F.name().value = pendingShirt.player.toUpperCase().slice(0, 14);
       F.number().value = pendingShirt.number;
       updatePreview();
       dlg().showModal();
       F.name().focus();
       F.name().select();
     }
   
     function validateCollect() {
       let ok = true;
       const name = F.name().value.trim();
       if (!name) ok = setError(F.name(), 'Informe o nome estampado nas costas.') && ok;
       else if (!/^[\p{L}0-9 .'\-]{2,14}$/u.test(name)) ok = setError(F.name(), 'Use de 2 a 14 caracteres (letras, números, espaço, ponto ou hífen).') && ok;
       else setError(F.name(), '');
   
       const num = F.number().value.trim();
       if (num === '') ok = setError(F.number(), 'Informe o número da camisa.') && ok;
       else if (!/^\d{1,2}$/.test(num)) ok = setError(F.number(), 'O número deve ser de 0 a 99.') && ok;
       else setError(F.number(), '');
   
       if (!F.size().value) ok = setError(F.size(), 'Selecione o tamanho.') && ok;
       else setError(F.size(), '');
   
       if (F.note().value.length > 80) ok = setError(F.note(), 'Máximo de 80 caracteres.') && ok;
       else setError(F.note(), '');
   
       if (!ok) {
         // Leva o foco ao primeiro campo com erro
         const bad = $('[aria-invalid="true"]', $('#collectForm'));
         if (bad) bad.focus();
       }
       return ok;
     }
   
     function saveCollect(e) {
       e.preventDefault();
       if (!validateCollect()) return;
       collection.push({
         uid: Date.now() + '-' + Math.floor(Math.random() * 1000),
         shirtId: pendingShirt.id,
         name: F.name().value.trim().toUpperCase(),
         number: String(Number(F.number().value)),
         size: F.size().value,
         note: F.note().value.trim(),
         addedAt: new Date().toISOString()
       });
       persistCollection();
       dlg().close();
       toast(`${shirtName(pendingShirt)} entrou no seu vestiário!`);
       Locker.render();
     }
   
     function removeItem(uid) {
       const item = collection.find((c) => c.uid === uid);
       if (!item) return;
       collection = collection.filter((c) => c.uid !== uid);
       persistCollection();
       toast(`${shirtName(shirtById(item.shirtId))} removida do vestiário.`);
       Locker.render();
     }
   
     function init() {
       $('#collectForm').addEventListener('submit', saveCollect);
       ['input', 'change'].forEach((ev) => $('#collectForm').addEventListener(ev, updatePreview));
     }
   
     return {
       init, isWished, toggleWish, openCollect, removeItem, setUser,
       get items() { return collection; },
       get wishes() { return wishlist; }
     };
   })();
   
   /* ---------------------------------------------------------------------
      9b. RENDERIZAÇÃO DO "MEU VESTIÁRIO" (estatísticas + listas)
      --------------------------------------------------------------------- */
   const Locker = (() => {
     const level = (n) => {
       if (n >= 12) return 'Lenda do Vestiário';
       if (n >= 7) return 'Craque';
       if (n >= 3) return 'Titular';
       if (n >= 1) return 'Promessa';
       return 'Novato';
     };
   
     /** Retorna o valor mais frequente de uma lista (empate: ordem alfabética). */
     function mostFrequent(values) {
       if (!values.length) return '—';
       const count = {};
       values.forEach((v) => { count[v] = (count[v] || 0) + 1; });
       return Object.keys(count).sort((a, b) => (count[b] - count[a]) || a.localeCompare(b, 'pt-BR'))[0];
     }
   
     function renderStats() {
       const items = Collection.items;
       const shirts = items.map((i) => shirtById(i.shirtId));
       const stats = [
         ['Total de camisas', items.length, false],
         ['País mais frequente', mostFrequent(shirts.map((s) => s.country)), false],
         ['Tipo mais comum', mostFrequent(shirts.map((s) => s.type)), false],
         ['Na lista de desejos', Collection.wishes.length, false],
         ['Nível do colecionador', level(items.length), true]
       ];
       $('#statsBox').innerHTML = stats.map(([label, value, gold]) =>
         `<div class="stat ${gold ? 'stat-gold' : ''}"><dt>${label}</dt><dd>${esc(value)}</dd></div>`
       ).join('');
     }
   
     function collectionCard(item) {
       const s = shirtById(item.shirtId);
       return `
       <li class="card shirt-card">
         <div class="shirt-img">
           <img src="${shirtSVG(s, { name: item.name, number: item.number })}"
                alt="Verso da camisa ${esc(shirtName(s))} com o nome ${esc(item.name)} e o número ${esc(item.number)}" width="200" height="200" loading="lazy">
         </div>
         <div class="shirt-body">
           <h3>${esc(s.team)} ${s.year}</h3>
           <p class="shirt-meta">${esc(s.league)} · ${esc(s.country)}</p>
           <p><span class="custom-tag">${esc(item.name)} · nº ${esc(item.number)}</span></p>
           <div class="badges">
             <span class="badge">Tam. ${esc(item.size)}</span>
             <span class="badge ${s.type === 'Retrô' ? 'badge-retro' : ''}">${esc(s.type)}</span>
           </div>
           ${item.note ? `<p class="shirt-meta">Obs.: ${esc(item.note)}</p>` : ''}
           <div class="shirt-actions">
             <button type="button" class="btn btn-outline remove-btn" data-action="remove-collection" data-uid="${esc(item.uid)}">
               Remover<span class="sr-only"> ${esc(shirtName(s))} do vestiário</span>
             </button>
           </div>
         </div>
       </li>`;
     }
   
     function wishCard(id) {
       const s = shirtById(id);
       return `
       <li class="card shirt-card">
         <div class="shirt-img">
           <img src="${shirtSVG(s)}" alt="${esc(shirtAlt(s))}" width="200" height="200" loading="lazy">
         </div>
         <div class="shirt-body">
           <h3>${esc(s.team)} ${s.year}</h3>
           <p class="shirt-meta">${esc(s.league)} · ${esc(s.country)}</p>
           <div class="badges">
             <span class="badge ${s.type === 'Retrô' ? 'badge-retro' : ''}">${esc(s.type)}</span>
             <span class="badge">${esc(s.category)}</span>
           </div>
           <div class="shirt-actions">
             <button type="button" class="btn" data-action="collect" data-id="${s.id}">Já conquistei!<span class="sr-only"> ${esc(shirtName(s))}</span></button>
             <button type="button" class="btn btn-outline remove-btn" data-action="wish" data-id="${s.id}" data-locker="1">Remover<span class="sr-only"> ${esc(shirtName(s))} da lista de desejos</span></button>
           </div>
         </div>
       </li>`;
     }
   
     function render() {
       renderStats();
       const items = Collection.items;
       const wishes = Collection.wishes;
   
       $('#collCount').textContent = items.length;
       $('#wishCount').textContent = wishes.length;
       $('#collectionGrid').innerHTML = items.slice().reverse().map(collectionCard).join('');
       $('#wishGrid').innerHTML = wishes.map(wishCard).join('');
       $('#collectionEmpty').hidden = items.length > 0;
       $('#wishEmpty').hidden = wishes.length > 0;
     }
     return { render };
   })();
   
   /* ---------------------------------------------------------------------
      10. CONTATO / SUGESTÃO DE MANTO (validação completa via JS)
      --------------------------------------------------------------------- */
   const Contact = (() => {
     const form = () => $('#contactForm');
     const el = {
       name: () => $('#cName'), email: () => $('#cEmail'), subject: () => $('#cSubject'),
       team: () => $('#cTeam'), year: () => $('#cYear'), msg: () => $('#cMessage'), consent: () => $('#cConsent')
     };
     const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
   
     function validate() {
       let ok = true;
       const bad = (field, msg) => { ok = false; setError(field, msg); };
   
       const name = el.name().value.trim();
       if (!name) bad(el.name(), 'Informe seu nome.');
       else if (name.length < 3) bad(el.name(), 'O nome deve ter pelo menos 3 caracteres.');
       else setError(el.name(), '');
   
       const email = el.email().value.trim();
       if (!email) bad(el.email(), 'Informe seu e-mail.');
       else if (!EMAIL_RE.test(email)) bad(el.email(), 'Digite um e-mail válido, como nome@exemplo.com.');
       else setError(el.email(), '');
   
       const subject = el.subject().value;
       if (!subject) bad(el.subject(), 'Escolha o assunto.');
       else setError(el.subject(), '');
   
       if (subject === 'sugestao') {
         if (el.team().value.trim().length < 2) bad(el.team(), 'Informe o time ou seleção da camisa.');
         else setError(el.team(), '');
         const y = el.year().value.trim();
         const yNum = Number(y);
         if (!/^\d{4}$/.test(y) || yNum < 1900 || yNum > 2027) bad(el.year(), 'Digite um ano válido entre 1900 e 2027.');
         else setError(el.year(), '');
       } else {
         setError(el.team(), ''); setError(el.year(), '');
       }
   
       const msg = el.msg().value.trim();
       if (!msg) bad(el.msg(), 'Escreva sua mensagem.');
       else if (msg.length < 10) bad(el.msg(), 'A mensagem deve ter pelo menos 10 caracteres.');
       else setError(el.msg(), '');
   
       if (!el.consent().checked) bad(el.consent(), 'É necessário concordar para enviar.');
       else setError(el.consent(), '');
   
       if (!ok) {
         const first = $('[aria-invalid="true"]', form());
         if (first) first.focus();
       }
       return ok;
     }
   
     function init() {
       // Mostra campos extras quando o assunto é "sugestão"
       el.subject().addEventListener('change', () => {
         $('#suggestionFields').hidden = el.subject().value !== 'sugestao';
       });
   
       // Contador de caracteres
       el.msg().addEventListener('input', () => {
         $('#cMessage-count').textContent = `${el.msg().value.length} / 600`;
       });
   
       // Validação ao sair do campo (feedback imediato)
       ['name', 'email', 'msg'].forEach((k) => {
         el[k]().addEventListener('blur', () => { if (el[k]().value) validate(); });
       });
   
       form().addEventListener('submit', (e) => {
         e.preventDefault();
         const success = $('#contactSuccess');
         success.hidden = true;
         if (!validate()) return;
   
         const list = store.get(KEYS.messages, []);
         list.push({
           nome: el.name().value.trim(),
           email: el.email().value.trim(),
           assunto: el.subject().value,
           time: el.team().value.trim(),
           ano: el.year().value.trim(),
           mensagem: el.msg().value.trim(),
           data: new Date().toISOString()
         });
         store.set(KEYS.messages, list);
   
         const wasSuggestion = el.subject().value === 'sugestao';
         form().reset();
         $('#suggestionFields').hidden = true;
         $('#cMessage-count').textContent = '0 / 600';
         success.textContent = wasSuggestion
           ? 'Sugestão enviada! Nossa equipe vai avaliar a camisa para o catálogo.'
           : 'Mensagem enviada com sucesso! Responderemos em breve.';
         success.hidden = false;
       });
     }
     return { init };
   })();
   
   /* ---------------------------------------------------------------------
      11. NAVEGAÇÃO, MODAIS E EVENTOS GLOBAIS
      --------------------------------------------------------------------- */
   function initNavigation() {
     const toggle = $('#menuToggle');
     const menu = $('#navMenu');
   
     toggle.addEventListener('click', () => {
       const open = menu.classList.toggle('open');
       toggle.setAttribute('aria-expanded', String(open));
     });
     // Fecha o menu ao escolher um link (mobile)
     $$('.nav-link', menu).forEach((a) => a.addEventListener('click', () => {
       menu.classList.remove('open');
       toggle.setAttribute('aria-expanded', 'false');
     }));
     // ESC fecha o menu
     document.addEventListener('keydown', (e) => {
       if (e.key === 'Escape' && menu.classList.contains('open')) {
         menu.classList.remove('open');
         toggle.setAttribute('aria-expanded', 'false');
         toggle.focus();
       }
     });
   
     // Destaque do link da seção visível (aria-current)
     const links = $$('.nav-link');
     const map = new Map(links.map((l) => [l.getAttribute('href').slice(1), l]));
     if ('IntersectionObserver' in window) {
       const obs = new IntersectionObserver((entries) => {
         entries.forEach((en) => {
           if (en.isIntersecting && map.has(en.target.id)) {
             links.forEach((l) => l.removeAttribute('aria-current'));
             map.get(en.target.id).setAttribute('aria-current', 'true');
           }
         });
       }, { rootMargin: '-40% 0px -55% 0px' });
       map.forEach((_, id) => { const sec = document.getElementById(id); if (sec) obs.observe(sec); });
     }
   }
   
   /** Fecha <dialog> com botões [data-close] ou clique no fundo. */
   function initDialogs() {
     $$('dialog').forEach((d) => {
       d.addEventListener('click', (e) => {
         if (e.target === d || e.target.closest('[data-close]')) d.close();
       });
     });
   }
   
   /** Delegação de eventos para botões de ação dentro de cards (catálogo, vestiário, lista de desejos). */
   function initActions() {
     document.addEventListener('click', (e) => {
       const btn = e.target.closest('[data-action]');
       if (!btn) return;
       const { action, id, uid } = btn.dataset;
       if (action === 'wish') Collection.toggleWish(id);
       if (action === 'collect') Collection.openCollect(id);
       if (action === 'remove-collection') Collection.removeItem(uid);
     });
   }
   
   /* ---------- Inicialização ---------- */
   document.addEventListener('DOMContentLoaded', () => {
     Prefs.init();
     Auth.init();
     Carousel.init();
     Duel.init();
     Catalog.init();
     Collection.init();
     Locker.render();
     Contact.init();
     initNavigation();
     initDialogs();
     initActions();
   });