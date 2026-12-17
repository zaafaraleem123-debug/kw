/* KW Building Services: a simple help chat with set answers. Nothing leaves the page until the visitor taps WhatsApp or call. */
(function () {
  'use strict';
  const S = window.SITE || {};
  const css = `
.lt-btn{position:fixed;right:18px;bottom:18px;z-index:70;display:flex;align-items:center;gap:10px;padding:9px 18px 9px 9px;border:0;border-radius:14px;background:#0f4c4c;color:#fff;font:600 .95rem 'Manrope',system-ui,sans-serif;cursor:pointer;box-shadow:0 14px 30px -12px rgba(7,42,42,.75);transition:transform .35s cubic-bezier(.22,.7,.2,1),background .3s}
.lt-btn:hover{transform:translateY(-3px);background:#0b3b3b}.lt-btn i{width:34px;height:34px;border-radius:10px;background:#ff6b4a;color:#0f4c4c;display:grid;place-items:center;font-style:normal;font-size:1rem;transition:transform .5s cubic-bezier(.22,.7,.2,1)}.lt-btn:hover i{transform:rotate(-12deg)}
.lt-box{position:fixed;right:18px;bottom:84px;z-index:80;width:min(370px,calc(100vw - 24px));height:min(520px,calc(100vh - 120px));display:flex;flex-direction:column;background:#f6f1ea;border-radius:16px;overflow:hidden;box-shadow:0 30px 60px -20px rgba(7,42,42,.6);transform-origin:bottom right;animation:ltIn .35s cubic-bezier(.22,.7,.2,1)}
@keyframes ltIn{from{opacity:0;transform:scale(.92) translateY(10px)}to{opacity:1;transform:none}}
.lt-head{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#0f4c4c;color:#fff;border-bottom:3px solid #ff6b4a}
.lt-head b{font:700 1.1rem 'Space Grotesk',system-ui,sans-serif;display:block}.lt-head small{color:#ffa48c;font:500 .76rem 'Manrope',sans-serif}
.lt-head button{margin-left:auto;background:transparent;border:0;color:#fff;font-size:1.5rem;cursor:pointer;width:36px;height:36px;border-radius:50%}.lt-head button:hover{background:rgba(255,255,255,.15)}
.lt-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
.lt-msg{max-width:86%;padding:10px 14px;border-radius:12px;font:.93rem/1.5 'Manrope',system-ui,sans-serif;white-space:pre-line;animation:ltIn .3s ease}
.lt-bot{background:#fff;color:#122222;border:1px solid #e5ddd1;border-bottom-left-radius:4px;align-self:flex-start}.lt-bot a{color:#0f4c4c;font-weight:600;text-decoration-color:#ff6b4a;text-decoration-thickness:2px}
.lt-me{background:#0f4c4c;color:#fff;border-bottom-right-radius:4px;align-self:flex-end}
.lt-chips{display:flex;flex-wrap:wrap;gap:6px}.lt-chips button{border:1.5px solid #0f4c4c;background:#fff;color:#0f4c4c;border-radius:999px;padding:6px 12px;font:500 .84rem 'Manrope',system-ui,sans-serif;cursor:pointer;transition:background .25s,color .25s}.lt-chips button:hover{background:#0f4c4c;color:#fff}
.lt-form{display:flex;gap:8px;padding:12px;border-top:1px solid #e5ddd1;background:#fff}.lt-form input{flex:1;min-width:0;border:2px solid #e5ddd1;border-radius:10px;padding:10px 12px;font:inherit}.lt-form input:focus{outline:0;border-color:#0f4c4c}
.lt-form button{border:0;background:#ff6b4a;color:#0f4c4c;border-radius:10px;padding:0 14px;font-weight:700;cursor:pointer}
.lt-typing{display:inline-flex;gap:4px}.lt-typing span{width:6px;height:6px;border-radius:50%;background:#8b948e;animation:ltDot 1s infinite}.lt-typing span:nth-child(2){animation-delay:.15s}.lt-typing span:nth-child(3){animation-delay:.3s}
@keyframes ltDot{0%,100%{opacity:.3}50%{opacity:1}}
@media(max-width:640px){.lt-btn{bottom:84px;right:12px;padding:8px}.lt-btn span{display:none}.lt-box{right:12px;bottom:144px;height:min(480px,calc(100vh - 170px))}}
@media(prefers-reduced-motion:reduce){.lt-box,.lt-msg{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const btn = document.createElement('button');
  btn.className = 'lt-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Chat with KW Building Services'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<i aria-hidden="true">⌂</i><span>Ask KW</span>';
  document.body.appendChild(btn);
  let box, log, input, started = false;

  const tel = () => `<a href="${S.phoneHref}">${S.phone}</a>`;
  const wa = (t) => `<a href="https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t || `Hi ${S.name}, I’d like a quote for `)}" target="_blank" rel="noopener">WhatsApp</a>`;
  const MAIN = ['Services', 'Get a quote', 'Areas', 'Contact'];
  const MAP = { 'Services': 'services', 'Get a quote': 'quote', 'Areas': 'area', 'Contact': 'contact', 'Extensions': 'extension', 'Kitchens & bathrooms': 'kitchen', 'Planning': 'planning permission', 'What to send': 'what do you need' };
  const intents = [
    { re: /leak|drip|water (coming|getting)|coming through|burst|flood/i, run: () => say(`Sorry to hear that. If water is coming in:\n1. Turn off the water at the stopcock if it’s a pipe.\n2. Keep water away from sockets and lights. Switch that circuit off at the fuse board if it’s safe to.\n3. Take photos.\nThen call ${tel()} or send the photos on ${wa('Hi KW Building Services, I have a leak. ')}.`).then(() => chips(['Contact', 'Services'])) },
    { re: /planning|permission|building reg|building control|architect|approval/i, run: () => say(`Some extensions need planning permission and most need Building Regulations approval. Check with your local council or an architect. If you already have plans, send them on ${wa('Hi KW Building Services, I have plans for a project. ')}.`).then(() => chips(['Extensions', 'Get a quote'])) },
    { re: /extension|extend|orangery|single.?storey|knock.?through|open.?plan/i, run: () => say(`Extensions: single-storey and kitchen extensions, from the groundwork to the finishing touches, built to your plans. <a href="services.html?tab=build#extensions">Extensions</a>`).then(() => chips(['Planning', 'Get a quote'])) },
    { re: /renovat|refurb|gut|whole house|do up|modernis/i, run: () => say(`Renovations: full refurbishments, knock-throughs and room-by-room updates, done in the right order. <a href="services.html?tab=build#renovations">Renovations</a>`).then(() => chips(['Get a quote', 'What to send'])) },
    { re: /brick|block|wall|point|mortar/i, run: () => say(`Brickwork: new walls, garden walls, repairs and repointing. <a href="services.html?tab=build#brickwork">Brickwork & blockwork</a>`).then(() => chips(['Get a quote', 'Services'])) },
    { re: /foundation|groundwork|dig|footing|slab|base|clearance/i, run: () => say(`Groundwork: digging out, foundations, bases and slabs. <a href="services.html?tab=build#groundwork">Groundwork & foundations</a>`).then(() => chips(['Get a quote', 'Services'])) },
    { re: /roof|gutter|fascia|soffit|flat roof/i, run: () => say(`Roofing: flat roofs for extensions, roof repairs and replacements, fascias and guttering. <a href="services.html?tab=build#roofing">Roofing</a>`).then(() => chips(['Get a quote', 'Services'])) },
    { re: /kitchen|worktop|cupboard|unit/i, run: () => say(`Kitchens: new kitchens fitted, or a refresh with new worktops, tiling and fronts. <a href="services.html?tab=home#kitchens">Kitchens</a>`).then(() => chips(['Get a quote', 'What to send'])) },
    { re: /bath|shower|toilet|tiling|tile/i, run: () => say(`Bathrooms: full refits, shower rooms, and wall and floor tiling. <a href="services.html?tab=home#bathrooms">Bathrooms</a>`).then(() => chips(['Get a quote', 'What to send'])) },
    { re: /plaster|skim|crack|ceiling|board/i, run: () => say(`Plastering: skimming, patch repairs and plasterboard, ready for decorating. <a href="services.html?tab=home#plastering">Plastering</a>`).then(() => chips(['Get a quote', 'Services'])) },
    { re: /door|skirting|stud|carpent|joiner|storage|wood/i, run: () => say(`Carpentry: doors, skirting, stud walls and fitted storage. <a href="services.html?tab=home#carpentry">Carpentry</a>`).then(() => chips(['Get a quote', 'Services'])) },
    { re: /patio|drive|path|paving|slab|garden/i, run: () => say(`Patios and driveways laid on a proper base, with falls so the water runs away. <a href="services.html?tab=home#landscaping">Patios & driveways</a>`).then(() => chips(['Get a quote', 'Services'])) },
    { re: /stage|go up|drawing|picture|animation/i, run: () => say(`On our <a href="index.html#top">home page</a>, the drawing builds an extension stage by stage: ground, walls, roof, finished. Tap a stage to see what’s involved.`).then(() => chips(MAIN)) },
    { re: /prepar|ready|measure|photo|what do you need|what to send/i, run: () => say(`For a quicker price: rough sizes, photos of the space, any plans or drawings, and your timing. <a href="index.html#ready">See the checklist</a>`).then(() => chips(['Get a quote', 'Contact'])) },
    { re: /insur|guarantee|warrant|qualif|accredit|certif|review|how long|experience|trading/i, run: () => say(`Please ask us about that directly for your job. Call ${tel()} or message us on ${wa()}.`).then(() => chips(MAIN)) },
    { re: /quote|price|cost|how much|estimate|£|cheap|budget/i, run: () => say(`Every job is different, so we price it once we know what’s involved. The quickest way: send photos on ${wa()}, or use the <a href="quote.html">quote form</a>.`).then(() => chips(['What to send', 'Contact'])) },
    { re: /area|where|cover|near|local|postcode|location|based/i, run: () => say(`Send us your postcode on ${wa('Hi KW Building Services, do you cover my area? My postcode is ')} and we’ll confirm.`).then(() => chips(MAIN)) },
    { re: /small job|odd job|handyman|little job|minor/i, run: () => say(`Smaller jobs are welcome. Tell us what it is on ${wa()} and we’ll let you know.`).then(() => chips(MAIN)) },
    { re: /service|what do you do|offer|help with|do you do/i, run: () => say(`Building work: extensions, renovations, brickwork, groundwork and roofing. Home improvements: kitchens, bathrooms, plastering, carpentry, patios and driveways. <a href="services.html">All services</a>`).then(() => chips(['Extensions', 'Kitchens & bathrooms', 'Get a quote'])) },
    { re: /contact|phone|call|number|whatsapp|text|message|hours|open|facebook/i, run: () => say(`📞 Call ${tel()}\n💬 ${wa()}\n✉️ Text the same number\nOr <a href="contact.html">see all the ways to reach us</a>.`).then(() => chips(MAIN)) },
    { re: /^(hi|hello|hey|hiya|alright|yo|good (morning|afternoon|evening))\b/i, run: () => say('Hi! What are you planning?').then(() => chips(MAIN)) },
    { re: /thank|cheers|\bta\b|great|perfect|nice/i, run: () => say('No problem. Speak soon!').then(() => chips(MAIN)) },
  ];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function say(html, ms = 550) {
    const t = document.createElement('div'); t.className = 'lt-msg lt-bot'; t.innerHTML = '<span class="lt-typing"><span></span><span></span><span></span></span>';
    log.appendChild(t); log.scrollTop = log.scrollHeight; await wait(ms); t.innerHTML = html; log.scrollTop = log.scrollHeight;
  }
  function me(text) { const m = document.createElement('div'); m.className = 'lt-msg lt-me'; m.textContent = text; log.appendChild(m); log.scrollTop = log.scrollHeight; }
  function chips(list) {
    const c = document.createElement('div'); c.className = 'lt-chips';
    list.forEach((l) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.addEventListener('click', () => { c.remove(); me(l); handle(MAP[l] || l); }); c.appendChild(b); });
    log.appendChild(c); log.scrollTop = log.scrollHeight;
  }
  async function handle(q) {
    const hit = intents.find((i) => i.re.test(q));
    if (hit) return hit.run();
    await say(`Best to ask us directly. Message us on ${wa()} or call ${tel()}.`); chips(MAIN);
  }
  function open() {
    if (!box) {
      box = document.createElement('div'); box.className = 'lt-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Chat with KW Building Services');
      box.innerHTML = '<div class="lt-head"><div><b>KW Building Services</b><small>Building questions? Ask away</small></div><button type="button" aria-label="Close chat">×</button></div><div class="lt-log" aria-live="polite"></div><form class="lt-form"><label for="lt-in" style="position:absolute;left:-9999px">Your message</label><input id="lt-in" autocomplete="off" placeholder="Type a question…" maxlength="300"><button type="submit">Send</button></form>';
      document.body.appendChild(box); log = box.querySelector('.lt-log'); input = box.querySelector('#lt-in');
      box.querySelector('.lt-head button').addEventListener('click', close);
      box.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ''; log.querySelectorAll('.lt-chips').forEach((c) => c.remove()); me(v); handle(v); });
    }
    box.hidden = false; btn.setAttribute('aria-expanded', 'true'); input.focus();
    if (!started) { started = true; say('Hi! Welcome to <strong>KW Building Services</strong>. Ask about extensions, renovations, brickwork, kitchens, bathrooms, or how to get a quote.', 300).then(() => chips(MAIN)); }
  }
  function close() { if (!box) return; box.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  btn.addEventListener('click', () => (box && !box.hidden ? close() : open()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box && !box.hidden) close(); });
})();
