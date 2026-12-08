(() => {
  'use strict';
  // Keep the tag away from the top-level DOM: its enhanced measurement listeners
  // must not see full outbound links, form data, anchor changes or page query strings.
  if (window.parent === window) return;
  const ID = 'G-7DXVK89KNP';
  const disable = 'ga-disable-' + ID;
  const noAds = { ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' };
  const cookieSeconds = 15552000;
  const pages = { home:'/', restaurant:'/restaurant/', experience:'/experience/', aura:'/aura/' };
  const contexts = { home:'CostaBots', restaurant:'CostaBots Restaurant', experience:'CostaBots Restaurant Experience', aura:'Aura by CostaBots' };
  const refs = ['instagram.com','facebook.com','linkedin.com','google.com','google.es','bing.com'].map(domain => 'https://' + domain + '/');
  const sources = ['instagram','facebook','linkedin','google','whatsapp','newsletter'];
  const mediums = ['organic_social','referral','email','organic'];
  const campaigns = ['aura_demo','restaurant_demo','costabots_launch'];
  const products = ['restaurant','aura'];
  let settings;
  let ready = false;
  let halted = false;
  let pending = [];
  window[disable] = true;
  const queue = function() { (window.dataLayer ||= []).push(arguments); };

  function send(name, data = {}) {
    queue('event', name, { ...settings.context, surface:settings.surface, ...data, send_to:ID });
  }
  function init(config) {
    if (settings || halted || !Object.hasOwn(pages, config?.surface)) return;
    const { surface, campaign } = config;
    const ref = config?.context?.page_referrer;
    settings = { surface, context: {
      page_location:'https://costabots.com' + pages[surface],
      page_title:contexts[surface],
      page_referrer:refs.includes(ref) ? ref : '',
    }, campaign: {} };
    if (sources.includes(campaign?.campaign_source) && mediums.includes(campaign?.campaign_medium)) {
      settings.campaign.campaign_source = campaign.campaign_source;
      settings.campaign.campaign_medium = campaign.campaign_medium;
      if (campaigns.includes(campaign.campaign_name)) settings.campaign.campaign_name = campaign.campaign_name;
    }
    window[disable] = false;
    queue('consent','default',{ ...noAds, analytics_storage:'denied' });
    queue('consent','update',{ ...noAds, analytics_storage:'granted' });
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    script.addEventListener('load', () => {
      if (halted) return;
      queue('js', new Date());
      queue('config', ID, { ...settings.context, ...settings.campaign, send_page_view:false,
        allow_google_signals:false, allow_ad_personalization_signals:false, cookie_domain:'none', cookie_prefix:'cbweb',
        cookie_expires:cookieSeconds, cookie_update:false });
      ready = true;
      send('page_view');
      for (const [name, data] of pending) send(name, data);
      pending = [];
    }, { once:true });
    script.addEventListener('error', () => { pending = []; }, { once:true });
    document.head.append(script);
  }
  function event(name, value) {
    if (halted || !settings || !products.includes(value?.product)) return;
    const { product, channel } = value;
    let valid = false;
    if (name === 'product_open') valid = !channel;
    if (name === 'demo_open') valid = (product === 'restaurant' ? ['website','assistant','chat'] : ['salon','barber','nails','onboarding']).includes(channel);
    if (name === 'demo_channel_select' || name === 'demo_complete') valid = product === 'restaurant' && ['widget','assistant'].includes(channel);
    if (name === 'contact_intent') valid = ['whatsapp','email','phone'].includes(channel);
    if (!valid) return;
    const data = { product, ...(channel ? {channel} : {}) };
    if (ready) send(name,data);
    else if (pending.length < 20) pending.push([name,data]);
  }
  function stop() {
    halted = true;
    window[disable] = true;
    pending = [];
    // The parent destroys this frame. No cookieless consent update is sent on denial.
  }
  window.cbMeasurement = Object.freeze({ init, event, stop });
})();
