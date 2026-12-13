(function(){
  const q = document.getElementById('q');
  const clearSearch = document.getElementById('clearSearch');
  const chips = Array.from(document.querySelectorAll('.chip'));
  const sections = Array.from(document.querySelectorAll('.cat'));
  const items = Array.from(document.querySelectorAll('.qa'));
  const empty = document.getElementById('empty');
  const esc = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let active = 'all';

  // Total visits, served by our own Cloudflare Worker (see counter/).
  // Leave empty to keep the footer row hidden (local preview without a server).
  const VISITS_ENDPOINT = 'https://elevator-faq-counter.antbastakis.workers.dev/hit';
  let visitsValue = null;
  function formatVisits() {
    const out = document.getElementById('visitCount');
    if (!out || visitsValue === null) return;
    const locale = document.documentElement.lang === 'en' ? 'en-GB' : 'el-GR';
    try { out.textContent = new Intl.NumberFormat(locale).format(visitsValue); }
    catch (e) { out.textContent = String(visitsValue); }
  }

  const I18N = {
    el: {
      title: 'Ανελκυστήρες: περιοδικός έλεγχος, συντήρηση & άδεια (ΚΥΑ 28425)',
      description: 'Περιοδικός έλεγχος, συντήρηση, άδεια, Μητρώο και μη συμμορφώσεις ανελκυστήρων: 62 απαντήσεις με αναφορές στην ΚΥΑ 28425/2008.',
      placeholder: 'Αναζήτηση, π.χ. «60 ημέρες», «αναβατόριο», «ατύχημα»…',
      clear: 'Καθαρισμός αναζήτησης',
      toTop: 'Επιστροφή στην κορυφή',
      logoAlt: 'Λογότυπο Αντώνη Μπαστάκη — Διπλ. Μηχανολόγος Μηχανικός',
      cardAlt: 'Επαγγελματική κάρτα Αντώνη Μπαστάκη',
      name: 'Ονοματεπώνυμο: ', phone: 'Τηλέφωνο: ', to: 'Προς: ',
      ready: (url, webmail, hint) => 'Το μήνυμα είναι έτοιμο. <a href="' + esc(webmail) + '" target="_blank" rel="noopener">Άνοιγμα στο Gmail ↗</a> · <a href="' + esc(url) + '">Πρόγραμμα e-mail ↗</a>' +
             (hint ? '<span class="small">' + hint + '</span>' : ''),
      autoCopied: 'Αντιγράφηκε αυτόματα. Αν δεν άνοιξε κάτι, επικολλήστε το μήνυμα στο Gmail ή στο πρόγραμμά σας.',
      autoFailed: text => 'Δεν ήταν δυνατή η αυτόματη αντιγραφή. Επιλέξτε και αντιγράψτε το κείμενο:' +
              '<textarea readonly rows="6">' + esc(text) + '</textarea>',
      copied: 'Το μήνυμα αντιγράφηκε. Μπορείτε να το επικολλήσετε σε όποιο e-mail πρόγραμμα χρησιμοποιείτε.',
      failed: text => 'Δεν ήταν δυνατή η αυτόματη αντιγραφή. Επιλέξτε και αντιγράψτε το παρακάτω κείμενο:' +
              '<textarea readonly rows="6">' + esc(text) + '</textarea>'
    },
    en: {
      title: 'Elevators: periodic inspection, maintenance & permits (KYA 28425)',
      description: 'Periodic inspection, maintenance, permits, register and non-compliance for elevators: 62 answers with references to KYA 28425/2008.',
      placeholder: 'Search, e.g. "60 days", "inspector", "accident"…',
      clear: 'Clear search',
      toTop: 'Back to top',
      logoAlt: 'Antonis Bastakis logo — Dipl. Mechanical Engineer',
      cardAlt: 'Business card of Antonis Bastakis',
      name: 'Full name: ', phone: 'Telephone: ', to: 'To: ',
      ready: (url, webmail, hint) => 'Your message is ready. <a href="' + esc(webmail) + '" target="_blank" rel="noopener">Open in Gmail ↗</a> · <a href="' + esc(url) + '">E-mail program ↗</a>' +
             (hint ? '<span class="small">' + hint + '</span>' : ''),
      autoCopied: 'Copied automatically. If nothing opened, paste the message into Gmail or your mail program.',
      autoFailed: text => 'Automatic copying was not possible. Select and copy the text below:' +
              '<textarea readonly rows="6">' + esc(text) + '</textarea>',
      copied: 'Message copied. You can paste it into any e-mail program you use.',
      failed: text => 'Automatic copying was not possible. Select and copy the text below:' +
              '<textarea readonly rows="6">' + esc(text) + '</textarea>'
    }
  };

  const lang = () => document.documentElement.lang === 'el' ? 'el' : 'en';
  function applyLangAttributes(){
    document.querySelectorAll('.i18n.el').forEach(n => { n.lang = 'el'; });
    document.querySelectorAll('.i18n.en').forEach(n => { n.lang = 'en'; });
  }
  const norm = s => (s || '').toLocaleLowerCase(lang() === 'el' ? 'el-GR' : 'en').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function itemText(item){
    return Array.from(item.querySelectorAll('.i18n.' + lang())).map(n => n.textContent).join(' ');
  }
  function apply(){
    const term = norm(q.value.trim());
    let total = 0;
    sections.forEach(sec=>{
      const catOk = active === 'all' || sec.dataset.cat === active;
      let visible = 0;
      Array.from(sec.querySelectorAll('.qa')).forEach(item=>{
        const hit = !term || norm(itemText(item)).includes(term);
        const show = catOk && hit;
        item.hidden = !show;
        if (show) visible++;
      });
      sec.hidden = visible === 0;
      total += visible;
    });
    empty.hidden = total > 0;
  }
  function setLang(next){
    const L = I18N[next];
    if (!L) return;
    document.documentElement.lang = next;
    document.querySelectorAll('.i18n').forEach(n => { n.hidden = !n.classList.contains(next); });
    formatVisits();
    document.title = L.title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', L.description);
    q.placeholder = L.placeholder;
    if (clearSearch) {
      clearSearch.setAttribute('aria-label', L.clear);
      clearSearch.title = L.clear;
    }
    const logo = document.querySelector('.header-brand img');
    if (logo) logo.alt = L.logoAlt;
    const card = document.querySelector('.card-shot img');
    if (card) card.alt = L.cardAlt;
    ['el','en'].forEach(l=>{
      const b = document.getElementById('lang-' + l);
      if (!b) return;
      const on = l === next;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const toTopBtn = document.getElementById('toTop');
    if (toTopBtn) toTopBtn.setAttribute('aria-label', L.toTop);
    try { localStorage.setItem('faq-lang', next); } catch(e) {}
    applyLangAttributes();
    apply();
  }
  document.getElementById('lang-el').addEventListener('click', ()=>setLang('el'));
  document.getElementById('lang-en').addEventListener('click', ()=>setLang('en'));

  function syncClear(){
    if (clearSearch) clearSearch.hidden = !q.value;
  }
  q.addEventListener('input', ()=>{ apply(); syncClear(); });
  if (clearSearch) clearSearch.addEventListener('click', ()=>{
    q.value = '';
    q.focus();
    apply();
    syncClear();
  });
  chips.forEach(chip=>chip.addEventListener('click', ()=>{
    chips.forEach(c=>c.classList.remove('active'));
    chip.classList.add('active');
    active = chip.dataset.filter;
    apply();
  }));

  const SCROLL_GAP = 12;
  function scrollToTarget(target){
    const top = target.getBoundingClientRect().top + window.scrollY - SCROLL_GAP;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }
  function revealTarget(target){
    if (!target) return;
    target.open = true;
    requestAnimationFrame(()=>requestAnimationFrame(()=>scrollToTarget(target)));
  }
  function openHashTarget(){
    if (!location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target && target.classList.contains('qa')) revealTarget(target);
    else if (target && target.classList.contains('cat')) scrollToTarget(target);
  }

  document.querySelectorAll('.qcard').forEach(card=>{
    card.addEventListener('click', (event)=>{
      event.preventDefault();
      q.value = '';
      chips.forEach(c=>c.classList.toggle('active', c.dataset.filter === 'all'));
      active = 'all';
      apply();
      const href = card.getAttribute('href');
      revealTarget(document.querySelector(href));
      try { history.pushState(null, '', href); } catch(e) {}
    });
  });

  document.querySelectorAll('footer .links a[href^="#"]').forEach(link=>{
    link.addEventListener('click', (event)=>{
      event.preventDefault();
      const href = link.getAttribute('href');
      const target = document.querySelector(href);
      if (!target) return;
      q.value = '';
      chips.forEach(c=>c.classList.toggle('active', c.dataset.filter === 'all'));
      active = 'all';
      apply();
      scrollToTarget(target);
      try { history.pushState(null, '', href); } catch(e) {}
    });
  });

  document.getElementById('openAll').addEventListener('click', ()=>{
    items.forEach(i=>{ if(!i.hidden) i.open = true; });
  });
  document.getElementById('closeAll').addEventListener('click', ()=>{
    items.forEach(i=> i.open = false);
  });
  function syncPrintLang(){
    const active = lang();
    document.querySelectorAll('.i18n').forEach(n=>{ n.hidden = !n.classList.contains(active); });
  }
  document.getElementById('printBtn').addEventListener('click', ()=>{ syncPrintLang(); window.print(); });
  window.addEventListener('beforeprint', ()=>{ syncPrintLang(); items.forEach(i=> i.open = true); });
  window.addEventListener('afterprint', ()=> items.forEach(i=> i.open = false));

  const form = document.getElementById('contactForm');
  if (form) {
    const status = document.getElementById('formStatus');
    const addr = 'antbastakis@gmail.com';
    const val = id => document.getElementById(id).value.trim();
    const build = () => {
      const L = I18N[lang()];
      const subject = val('cf-subject');
      const body = L.name + val('cf-name') + '\n' +
                   'E-mail: ' + val('cf-email') + '\n' +
                   L.phone + (val('cf-phone') || '-') + '\n\n' + val('cf-message');
      const url = 'mailto:' + addr + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      const webmail = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(addr) +
                      '&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      return { body: body, url: url, webmail: webmail };
    };
    const show = html => {
      status.innerHTML = html;
      status.hidden = false;
      status.scrollIntoView({ block: 'nearest' });
    };
    const copyText = async text => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch (err) {}
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.opacity = '0';
      let ok = false;
      try {
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
      } catch (err) { ok = false; }
      finally { if (ta.parentNode) ta.parentNode.removeChild(ta); }
      return ok;
    };
    const fullText = body => I18N[lang()].to + addr + '\n' + body;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const L = I18N[lang()];
      const data = build();
      const text = fullText(data.body);
      const copyDone = copyText(text);
      show(L.ready(data.url, data.webmail));
      const link = document.createElement('a');
      link.href = data.url;
      link.hidden = true;
      document.body.appendChild(link);
      link.click();
      link.remove();
      copyDone.then(ok => show(L.ready(data.url, data.webmail, ok ? L.autoCopied : L.autoFailed(text))));
    });

    document.getElementById('copyMsg').addEventListener('click', async () => {
      if (!form.reportValidity()) return;
      const L = I18N[lang()];
      const text = fullText(build().body);
      const ok = await copyText(text);
      show(ok ? L.copied : L.failed(text));
    });
  }

  (function(){
    const row = document.getElementById('visits');
    const out = document.getElementById('visitCount');
    if (!row || !out || !VISITS_ENDPOINT) return;
    fetch(VISITS_ENDPOINT, {
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-store',
      referrerPolicy: 'no-referrer'
    })
      .then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)))
      .then(d => {
        const n = Number(d && d.visits);
        if (!Number.isFinite(n) || n < 0) throw new Error('Unexpected payload');
        visitsValue = n;
        formatVisits();
        row.hidden = false;
      })
      .catch(() => { row.hidden = true; });
  })();

  let initial = 'el';
  try { initial = localStorage.getItem('faq-lang') === 'en' ? 'en' : 'el'; } catch(e) {}
  setLang(initial);
  syncClear();
  openHashTarget();

  // Back to top
  const toTop = document.getElementById('toTop');
  if (toTop) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onScroll = () => { toTop.hidden = window.scrollY < 600; };
    window.addEventListener('scroll', onScroll, { passive: true });
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      const first = document.querySelector('.lang-btn');
      if (first) first.focus();
    });
    onScroll();
  }

  // Keyboard shortcut: / focuses search
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
    e.preventDefault();
    q.focus();
  });
})();
