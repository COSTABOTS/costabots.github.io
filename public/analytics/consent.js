(() => {
  'use strict';
  const ID = 'G-7DXVK89KNP';
  const disable = 'ga-disable-' + ID;
  const key = 'costabots-analytics-consent-v1';
  const maxAge = 15552000000; // Reconfirm after 180 days.
  const path = location.pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '') + '/';
  const pages = { '/': ['home', 'CostaBots'], '/restaurant/': ['restaurant', 'CostaBots Restaurant'], '/experience/': ['experience', 'CostaBots Restaurant Experience'], '/aura/': ['aura', 'Aura by CostaBots'] };
  if (!Object.hasOwn(pages, path)) return;
  const [surface, title] = pages[path];
  const canonical = 'https://costabots.com' + path;
  const from = (() => {
    try {
      const url = new URL(document.referrer);
      const domains = { 'instagram.com':'instagram.com', 'l.instagram.com':'instagram.com', 'www.instagram.com':'instagram.com',
        'facebook.com':'facebook.com', 'www.facebook.com':'facebook.com', 'm.facebook.com':'facebook.com', 'l.facebook.com':'facebook.com',
        'linkedin.com':'linkedin.com', 'www.linkedin.com':'linkedin.com', 'lnkd.in':'linkedin.com', 'www.google.com':'google.com',
        'www.google.es':'google.es', 'www.bing.com':'bing.com' };
      return Object.hasOwn(domains, url.hostname) ? 'https://' + domains[url.hostname] + '/' : '';
    } catch { return ''; }
  })();
  const campaign = (() => {
    const q = new URLSearchParams(location.search);
    const param = (name, choices) => choices.includes(q.get(name)) ? q.get(name) : undefined;
    const source = param('utm_source', ['instagram','facebook','linkedin','google','whatsapp','newsletter']);
    const medium = param('utm_medium', ['organic_social','referral','email','organic']);
    const name = param('utm_campaign', ['aura_demo','restaurant_demo','costabots_launch']);
    return source && medium ? { campaign_source: source, campaign_medium: medium, ...(name ? {campaign_name:name} : {}) } : {};
  })();
  // Attribute the next same-origin product page without storing a campaign identifier
  // or forwarding arbitrary query parameters when consent has not yet been given.
  if (surface === 'home' && campaign.campaign_source) {
    for (const link of document.querySelectorAll('a[href]')) {
      const url = new URL(link.href);
      if (url.origin !== location.origin || !['/aura/','/restaurant/'].includes(url.pathname)) continue;
      url.search = '';
      for (const [field, key] of [['campaign_source','utm_source'],['campaign_medium','utm_medium'],['campaign_name','utm_campaign']]) {
        if (campaign[field]) url.searchParams.set(key, campaign[field]);
      }
      link.href = url.pathname + url.search + url.hash;
    }
  }
  const context = { page_location:canonical, page_title:title, page_referrer:from };
  let granted = false;
  let frame;
  let bridge;
  let pending = [];
  let expirationTimer;

  const readChoice = () => {
    try {
      const item = JSON.parse(localStorage.getItem(key));
      return Number.isFinite(item?.expires) && item.expires > Date.now() &&
        ['accepted','rejected'].includes(item.choice) ? item : null;
    } catch { return null; }
  };
  window[disable] = true;
  function measure(name, fields = {}) {
    if (!granted) return;
    if (bridge) bridge.event(name, fields);
    else if (pending.length < 20) pending.push([name, fields]);
  }
  function start() {
    granted = true;
    if (frame) return;
    frame = document.createElement('iframe');
    const current = frame;
    frame.hidden = true;
    frame.title = 'CostaBots analytics';
    frame.setAttribute('aria-hidden', 'true');
    frame.referrerPolicy = 'no-referrer';
    frame.addEventListener('load', () => {
      if (!granted || current !== frame) return;
      bridge = current.contentWindow?.cbMeasurement;
      if (!bridge) return;
      bridge.init({ surface, context, campaign });
      for (const values of pending) bridge.event(...values);
      pending = [];
    }, { once:true });
    frame.src = '/public/analytics/frame.html';
    document.body.append(frame);
  }
  function stop() {
    granted = false;
    bridge?.stop();
    bridge = undefined;
    frame?.remove();
    frame = undefined;
    pending = [];
    for (const name of ['cbweb_ga','cbweb_ga_7DXVK89KNP']) {
      document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax';
    }
  }

  const ui = document.createElement('section');
  ui.id = 'cb-analytics-notice';
  ui.className = 'cb-analytics';
  ui.setAttribute('aria-labelledby', 'cb-analytics-heading');
  ui.innerHTML = '<div class="cb-analytics__copy"><h2 id="cb-analytics-heading"></h2><p></p><details><summary></summary><p></p><a href="https://policies.google.com/technologies/partner-sites?hl=es" target="_blank" rel="noopener noreferrer"></a></details></div><div class="cb-analytics__actions"><button type="button" data-choice="rejected"></button><button type="button" data-choice="accepted"></button></div>';
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'cb-analytics-settings';
  open.setAttribute('aria-controls', ui.id);
  const marker = document.createElement('div');
  marker.className = 'cb-analytics-footer';
  marker.append(open);
  const footer = document.querySelector('footer');
  (footer || document.body).append(marker);
  document.body.append(ui);
  const lang = {
    es: ['Analítica opcional','Con tu permiso usamos Google Analytics para entender qué páginas y demos interesan. Puedes rechazar la medición sin perder ninguna función.','Cómo funciona','Se guardará tu elección en este navegador durante un máximo de 180 días. Si aceptas, Google Analytics puede usar cookies de medición durante un máximo de 180 días. No enviamos a Analytics el contenido de formularios ni mensajes. Puedes retirar tu permiso desde Preferencias de analítica.','Rechazar','Aceptar analítica','Preferencias de analítica','Estado: analítica aceptada.','Estado: analítica rechazada.'],
    en: ['Optional analytics','With your permission we use Google Analytics to understand which pages and demos people find useful. You can decline without losing any features.','How it works','Your browser remembers the choice for up to 180 days. If you accept, Google Analytics may use measurement cookies for up to 180 days. We do not send form or message contents to Analytics. You can withdraw permission in Analytics preferences.','Reject','Accept analytics','Analytics preferences','Status: analytics accepted.','Status: analytics rejected.']
  };
  let selection = readChoice();
  const translate = () => {
    const [heading, text, summary, detail, reject, accept, settings, accepted, rejected] = lang[document.documentElement.lang === 'en' ? 'en' : 'es'];
    ui.querySelector('h2').textContent = heading;
    ui.querySelector('.cb-analytics__copy > p').textContent = text;
    ui.querySelector('summary').textContent = summary;
    ui.querySelector('details p').textContent = detail + (selection ? ' ' + (selection.choice === 'accepted' ? accepted : rejected) : '');
    ui.querySelector('[data-choice="rejected"]').textContent = reject;
    ui.querySelector('[data-choice="accepted"]').textContent = accept;
    open.textContent = settings;
    ui.querySelector('details a').textContent = document.documentElement.lang === 'en' ? 'How Google uses data from partner sites' : 'Cómo usa Google los datos de sitios que utilizan sus servicios';
  };
  const show = value => { ui.hidden = !value; open.setAttribute('aria-expanded', String(value)); };
  function applyChoice(item, manageUi = true) {
    selection = item;
    if (item?.choice === 'accepted') start(); else stop();
    translate();
    if (manageUi) show(!item && surface !== 'home');
    clearTimeout(expirationTimer);
    if (item) expirationTimer = setTimeout(() => applyChoice(readChoice()), Math.min(2147483647, Math.max(item.expires - Date.now(), 1)));
  }
  function reconcile() {
    let next;
    try {
      localStorage.getItem(key);
      next = readChoice();
    } catch { return; }
    if (next?.choice !== selection?.choice || next?.expires !== selection?.expires) applyChoice(next);
  }
  function choose(choice) {
    const item = { choice, expires:Date.now() + maxAge };
    try { localStorage.setItem(key, JSON.stringify(item)); } catch {}
    applyChoice(item);
    open.focus({preventScroll:true});
  }
  open.addEventListener('click', () => {
    show(ui.hidden);
    if (!ui.hidden) ui.querySelector('[data-choice="rejected"]').focus({preventScroll:true});
  });
  ui.addEventListener('click', event => {
    const choice = event.target.closest('button[data-choice]')?.dataset.choice;
    if (choice === 'accepted' || choice === 'rejected') choose(choice);
  });
  ui.addEventListener('keydown', event => {
    if (event.key === 'Escape' && selection) { show(false); open.focus({preventScroll:true}); }
  });
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) reconcile(); });
  window.addEventListener('pageshow', event => { if (event.persisted) reconcile(); });
  new MutationObserver(translate).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  applyChoice(selection);

  function trackLink(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const node = event.target?.closest?.('a[href]');
    if (!node) return;
    const href = new URL(node.href);
    const isRoute = href.origin === location.origin;
    const targetPath = href.pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '') + '/';
    if (href.protocol === 'mailto:' || href.protocol === 'tel:' || (href.protocol === 'https:' && href.hostname === 'wa.me')) {
      measure('contact_intent', { product:surface === 'aura' ? 'aura' : 'restaurant',
        channel:href.protocol === 'mailto:' ? 'email' : href.protocol === 'tel:' ? 'phone' : 'whatsapp' });
    } else if (isRoute && targetPath === '/experience/' && href.hash === '#reserva') {
      measure('demo_open', {product:'restaurant', channel:'website'});
    } else if (isRoute && ['/aura/','/restaurant/'].includes(targetPath) && canonical !== 'https://costabots.com' + targetPath) {
      measure('product_open', {product:targetPath === '/aura/' ? 'aura' : 'restaurant'});
    } else if (isRoute && surface === 'experience' && href.hash === '#widget' && ['Widget','Assistant'].includes(node.dataset.channel)) {
      measure('demo_channel_select', {product:'restaurant', channel:node.dataset.channel.toLowerCase()});
    } else if (href.protocol === 'https:' && ['demo-assistant.costabots.com','demo.costabots.com'].includes(href.hostname) && surface !== 'aura') {
      measure('demo_open', {product:'restaurant', channel:href.hostname.startsWith('demo-assistant.') ? 'assistant' : 'chat'});
    } else if (surface === 'aura' && href.protocol === 'https:' && href.hostname === 'costabots-aura-prueba-261207.pages.dev') {
      const value = href.searchParams.get('studio');
      const channel = href.pathname === '/assistant' && ['salon','barber','nails'].includes(value) ? value :
        href.pathname === '/alta' ? 'onboarding' : '';
      if (channel) measure('demo_open', {product:'aura', channel});
    }
  }
  document.addEventListener('click', trackLink, true);
  document.addEventListener('auxclick', trackLink, true);
  if (surface === 'experience') document.addEventListener('cb:restaurant-demo-complete', event => {
    if (['Widget','Assistant'].includes(event.detail)) measure('demo_complete', {product:'restaurant', channel:event.detail.toLowerCase()});
  });
})();
