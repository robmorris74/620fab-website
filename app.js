const menu=document.querySelector('.menu');const links=document.querySelector('.navlinks');if(menu&&links){menu.addEventListener('click',()=>links.classList.toggle('open'));links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>links.classList.remove('open')))}

const analyticsAllowed = ['620fab.com', 'www.620fab.com'].includes(location.hostname)
  && navigator.doNotTrack !== '1'
  && !navigator.globalPrivacyControl
  && !/bot|crawler|spider|headless/i.test(navigator.userAgent);

function postWebsiteData(table, payload, keepalive = false) {
  return fetch('https://xxkrqtjdydokkszmifpa.supabase.co/rest/v1/' + table, {
    method: 'POST',
    headers: {
      apikey: 'sb_publishable_3Wvw45zmQ-J2fJ3Ot4CyJg_Mm6s8xI_',
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(payload),
    keepalive,
  });
}

/* Private 620 traffic collection: no visible counter, cookies, IPs or form data. */
(()=>{try{
if(!analyticsAllowed)return;
const now=Date.now(),params=new URLSearchParams(location.search);
const clean=v=>(v||'').replace(/[^a-zA-Z0-9 _.-]/g,'').slice(0,100);
let session;try{session=JSON.parse(sessionStorage.getItem('620-visit')||'null')}catch{}
if(!session||now-session.last>1800000)session={id:crypto.randomUUID(),source:clean(params.get('utm_source')),medium:clean(params.get('utm_medium')),campaign:clean(params.get('utm_campaign'))};
session.last=now;try{sessionStorage.setItem('620-visit',JSON.stringify(session))}catch{}
let ref='';try{ref=new URL(document.referrer).hostname}catch{}
const path=location.pathname==='/'||location.pathname==='/index.html'?'/':location.pathname;
const payload={session_id:session.id,page_path:path,referrer_host:ref.slice(0,253),utm_source:session.source,utm_medium:session.medium,utm_campaign:session.campaign,is_test:params.get('analytics_test')==='1'};
postWebsiteData('website_pageviews', payload, true).catch(()=>{});
}catch{}})();

if (analyticsAllowed) {
  document.addEventListener('click', event => {
    if (!event.target.closest('a[href^="tel:"]')) return;

    const path = location.pathname === '/index.html' ? '/' : location.pathname;
    postWebsiteData('website_phone_taps', {
      event_id: crypto.randomUUID(),
      page_path: path.slice(0, 200),
      is_test: new URLSearchParams(location.search).get('analytics_test') === '1',
    }, true).catch(() => {});
  });
}

const viewingForm = document.querySelector('.viewing-form');
if (viewingForm && ['620fab.com', 'www.620fab.com'].includes(location.hostname)) {
  const status = viewingForm.querySelector('.viewing-status');
  const button = viewingForm.querySelector('button');
  let previousRequest;
  viewingForm.hidden = false;

  viewingForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;

    const fields = new FormData(viewingForm);
    if (fields.get('website')) return;

    const details = {
      cabin: Number(viewingForm.dataset.cabin),
      full_name: fields.get('full_name').trim(),
      email: fields.get('email').trim(),
      preferred_time: fields.get('preferred_time').trim(),
    };
    if (!details.full_name) {
      status.textContent = 'Enter your name to request a viewing.';
      return;
    }

    const requestKey = JSON.stringify(details);
    if (previousRequest?.key !== requestKey) {
      previousRequest = { key: requestKey, id: crypto.randomUUID() };
    }

    button.disabled = true;
    status.textContent = 'Sending your viewing request…';
    try {
      const response = await postWebsiteData('website_viewing_requests', {
        ...details,
        request_id: previousRequest.id,
      });
      if (!response.ok) {
        const error = await response.json();
        if (error.code !== '23505') throw new Error('Request failed');
      }
      viewingForm.reset();
      previousRequest = undefined;
      status.textContent = 'Request received. We’ll email you to confirm a viewing time.';
    } catch {
      status.textContent = 'We couldn’t confirm your request. Try again, call, or email us directly.';
    } finally {
      button.disabled = false;
    }
  });
}
