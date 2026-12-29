/* MOTOKAP V14 — Consent/Pixel compatibility bridge, one tracker per new page.
 Reuses existing window.MOTOKAP from production /content.js and the existing consent key.
 Existing legacy pages continue to use their own runtime.js unchanged.
*/
(() => {
  'use strict';
  const storageKey='motokap-measurement';
  let consent='unset'; try {consent=localStorage.getItem(storageKey)||'unset'} catch(_){}
  let enabled=false,tagFailed=false,startGa=()=>{};
  const cfg=()=>window.MOTOKAP||{};
  const current=location.pathname;
  const productionHost=/^(www\.)?motokap\.com$/i.test(location.hostname);
  const slug=current.includes('/orta-boy/')?'orta-boy':current.includes('/buyuk-boy/')?'buyuk-boy':current.startsWith('/modeller/iki-motosiklet-atv/')?'xxl':current.startsWith('/modeller/premium-xl/')?'premium-xl':current.startsWith('/modeller/besinci-model/')?'besinci-model':null;
  const model=()=>slug?(cfg().models||[]).find(x=>x.slug===slug):null;
  function load(){
    if(enabled || consent!=='granted' || !productionHost || window.MotokapCampaign?.isPreview) return;
    enabled=true;
    const analytics=cfg().analytics||{};
    const ga4=(analytics.ga4Id||'').trim(),pixel=(analytics.metaPixelId||'').trim(),clarity=(analytics.clarityId||'').trim();
    if(/^G-[A-Za-z0-9]+$/i.test(ga4)&&!window.gtag){
      window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
      window.gtag('js',new Date());window.gtag('config',ga4,{allow_google_signals:false,allow_ad_personalization_signals:false});
      window['ga-disable-'+ga4]=false;
      // Events wait in dataLayer; the tag itself is fetched after the page has loaded and is idle,
      // or at the first touch/key press, reducing the risk of losing early contact actions.
      let added=false;
      const add=()=>{if(added||consent!=='granted')return;added=true;const el=document.createElement('script');el.async=true;el.onerror=()=>{tagFailed=true};el.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ga4);document.head.append(el)};
      startGa=add;
      const idle=()=>window.requestIdleCallback?window.requestIdleCallback(add,{timeout:2000}):setTimeout(add,200);
      if(document.readyState==='complete')idle();else window.addEventListener('load',idle,{once:true});
      for(const type of ['pointerdown','keydown'])window.addEventListener(type,add,{once:true,capture:true,passive:true});
    }
    if(/^\d+$/.test(pixel)&&!window.fbq){
      window.fbq=function(){if(window.fbq.callMethod)window.fbq.callMethod.apply(window.fbq,arguments);else window.fbq.queue.push(arguments)};
      window._fbq=window.fbq;window.fbq.queue=[];window.fbq.push=window.fbq;window.fbq.loaded=true;window.fbq.version='2.0';
      const el=document.createElement('script');el.async=true;el.src='https://connect.facebook.net/en_US/fbevents.js';document.head.append(el);
      window.fbq('init',pixel);
    }
    if(/^[a-z0-9]{6,15}$/i.test(clarity)&&!window.clarity){
      (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,'clarity','script',clarity);
    }
    if(window.fbq){
      window.fbq('track','PageView');
      const m=model();if(m)window.fbq('track','ViewContent',{content_name:m.name,content_category:'Motosiklet Garajı',content_ids:[slug],value:m.price,currency:'TRY'});
    }
  }
  // GA4 only: one click = one event. Repeats of the same action within a second are ignored.
  const lastSent={};
  // Never simulate page lifecycle events. Native phone/WhatsApp navigation stays immediate.
  // The tag is requested on first interaction, with a click fallback for early contact actions.
  function sendGa(name,data){
    if(!window.gtag)return;
    const key=name+'|'+(data.model||'')+'|'+(data.button||''),now=Date.now();
    if(now-(lastSent[key]||0)<1000)return;
    lastSent[key]=now;startGa();window.gtag('event',name,data);
  }
  // gaName/gaData let GA4 separate product questions; Meta Pixel events stay as they were.
  function measure(name,data,gaName,gaData){
    window.dispatchEvent(new CustomEvent('motokap:'+name,{detail:data}));
    if(!enabled||consent!=='granted'||!productionHost)return;
    if(window.fbq){
      if(name==='whatsapp_click'||name==='phone_click')window.fbq('track','Contact',{content_name:data.model||'MOTOKAP',contact_channel:name==='phone_click'?'phone':'whatsapp'});
    }
    sendGa(gaName||name,gaData||data);
    if(window.clarity)window.clarity('event',name);
  }
  // The model consultation form navigates directly to WhatsApp (no anchor click).
  // Count that as Contact intent, not a completed order or qualified Lead.
  let formPending=false;
  window.addEventListener('motokap:fit_whatsapp_click',e=>{
    const {go,...data}=e.detail||{page:current,model:'Model seçim formu'};
    const gaData={...data,button:'model_formu',button_position:'form'};
    // Only the model form (same-tab navigation) can wait. Do not rely on undocumented tag internals.
    // Callback or bounded timeout: continue exactly once, even when the tracker is blocked.
    if(go&&enabled&&consent==='granted'&&window.gtag&&!tagFailed){
      e.preventDefault();
      if(formPending)return;
      formPending=true;
      let done=false,timer;
      const leave=()=>{if(done)return;done=true;clearTimeout(timer);formPending=false;go()};
      gaData.event_callback=leave;gaData.event_timeout=1000;
      timer=setTimeout(leave,1000);
    }
    measure('whatsapp_click',data,'whatsapp_click',gaData);
  });
  document.addEventListener('click',e=>{
    const link=e.target.closest('a');if(!link)return;
    // Do not preempt the existing V14 click handler or replace the WhatsApp message.
    const href=link.getAttribute('href')||'';
    const place=link.closest('header,#drawer')?'menu':link.closest('.dock')?'sabit_buton':'genel';
    const currentModel=model()?.name||'Genel bilgi';
    if(href.startsWith('tel:')||link.hasAttribute('data-call')) measure('phone_click',{page:current},'phone_click',{page:current,model:currentModel,button:place,button_position:place});
    else if((href.includes('wa.me/')||href.includes('api.whatsapp.com/')||href.startsWith('whatsapp:'))||link.hasAttribute('data-wa-order')||link.hasAttribute('data-wa-question')||link.hasAttribute('data-wa')){
      const order=link.getAttribute('data-wa-order'),question=link.getAttribute('data-wa-question'),named=link.getAttribute('data-wa');
      const data={model:order||question||named||'Genel bilgi',page:current};
      // Model-specific "Bilgi al / Sor / soru sorun" buttons in the page content. Header, menu and sticky buttons stay whatsapp_click.
      const info=!order&&!!(question||named)&&!!link.closest('main');
      // Place of the button: header and side menu, fixed bottom bar, or any other general contact link.
      // A click is contact intent only; no purchase, value or lead event is sent from the website.
      measure('whatsapp_click',data,info?'product_info_click':'whatsapp_click',{...data,model:order||question||named||currentModel,button:info?'bilgi':order?'siparis':place,button_position:place});
    }
  },true);
  const style=document.createElement('style');style.textContent=`
    #motokap-cookie-panel{position:fixed;z-index:1200;bottom:12px;left:12px;right:12px;margin:auto;max-width:760px;border-radius:16px;background:#fff;color:#1d1d1d;box-shadow:0 12px 60px #0004;padding:20px;font:14px/1.6 system-ui,sans-serif}
    #motokap-cookie-panel p{margin:8px 0 14px}
    #motokap-cookie-panel .actions{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}
    #motokap-cookie-panel button{padding:10px 16px;border-radius:8px;border:1px solid #888;cursor:pointer;background:#fff;color:#111;font-weight:700}
    #motokap-cookie-panel button.accept{background:#ad512c;border-color:#ad512c;color:white}
    @media(max-width:430px){#motokap-cookie-panel{bottom:8px;left:8px;right:8px;padding:14px}#motokap-cookie-panel button{flex:1}}
  `;document.head.append(style);
  // Consent withdrawn: remove first-party measurement cookies (same rule as the legacy runtime.js).
  function clearTrackingCookies(){
    const gone='=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
    document.cookie.split(';').forEach(c=>{
      const n=c.split('=')[0].trim();if(!/^(_ga|_gid|_gat|_fbp|_fbc|_clck|_clsk)/.test(n))return;
      const h=location.hostname.split('.');document.cookie=n+gone;
      for(let i=0;i<h.length-1;i++)document.cookie=n+gone+';domain=.'+h.slice(i).join('.');
    });
  }
  function stopGa(){const id=(cfg().analytics?.ga4Id||'').trim();if(id)window['ga-disable-'+id]=true}
  // Consent withdrawn in another tab applies here too.
  window.addEventListener('storage',e=>{
    if(e.key!==storageKey||e.newValue==='granted')return;
    consent=e.newValue||'unset';stopGa();
    if(enabled)location.reload();
  });
  function chooser(){
    document.getElementById('motokap-cookie-panel')?.remove();
    const panel=document.createElement('aside');panel.id='motokap-cookie-panel';panel.setAttribute('role','region');panel.setAttribute('aria-label','Çerez tercihleri');
    panel.innerHTML='<strong>Çerez ve Gizlilik Tercihleri</strong><p>Sitemizde isteğe bağlı ölçüm ve reklam teknolojilerini yalnızca onayınızla kullanıyoruz. <a href="/cerezler/">Çerez bilgilendirmesi</a></p><div class="actions"><button data-choice="denied" type="button">Yalnızca gerekli</button><button class="accept" data-choice="granted" type="button">Kabul et</button></div>';
    panel.addEventListener('click',e=>{
      const b=e.target.closest('button[data-choice]');if(!b)return;
      const before=consent;consent=b.dataset.choice;
      try{localStorage.setItem(storageKey,consent)}catch(_){}
      panel.remove();
      if(consent==='granted')load();
      if(consent==='denied'){stopGa();clearTrackingCookies();if(before==='granted')location.reload()}
    });
    document.body.append(panel);
  }
  document.addEventListener('DOMContentLoaded',()=>{
    if(consent==='unset')chooser();else load();
    const b=document.createElement('button');b.className='motokap-cookie-settings';b.type='button';b.textContent='Çerez tercihleri';
    b.style.cssText='border:0;background:transparent;color:inherit;text-decoration:underline;cursor:pointer;font:inherit;margin:4px';
    b.onclick=chooser;document.querySelector('footer')?.append(b);
  });
})();
