/* MOTOKAP | 2026 yıl sonu — tek kampanya kaynağı.
   Canlı yayın ve son 30 günlük referans fiyatlar marka sahibi tarafından 22.12.2026 tarihinde teyit edildi. */
(function(root){
  'use strict';
  const config=Object.freeze({
    enabled:true,
    productionApproved:true,
    referencePricesVerified:true,
    startsAt:'2026-12-22T00:00:00+03:00',
    endsAtExclusive:'2027-01-01T00:00:00+03:00',
    discount:1000,
    image:Object.freeze({
      src:'/assets/motokap-v14/kampanya/yilsonu-2026-desktop.webp',
      width:1760,height:790,
      mobile:'/assets/motokap-v14/kampanya/yilsonu-2026-mobile.webp',
      mobileWidth:1020,mobileHeight:1530,
      alt:"2026'nın son kampanyası. 1.000 TL net indirim. Yeni yıla yeni garajınla gir. Tüm modellerde, son gün 31 Aralık. Gerçek MOTOKAP garajları."
    }),
    references:Object.freeze({'orta-boy':13990,'buyuk-boy':15490,xxl:19990,'premium-xl':21990,'besinci-model':24990})
  });
  const start=Date.parse(config.startsAt),end=Date.parse(config.endsAtExclusive);
  function isActiveAt(now,preview=false){
    return config.enabled && Number.isFinite(now) && now<end &&
      (preview || (config.productionApproved && config.referencePricesVerified && now>=start));
  }
  function remainingAt(now){
    let s=Math.max(0,Math.ceil((end-now)/1000));
    const days=Math.floor(s/86400);s%=86400;
    const hours=Math.floor(s/3600);s%=3600;
    return {days,hours,minutes:Math.floor(s/60),seconds:s%60};
  }
  function priceAt(slug,regular,now,preview=false){
    return isActiveAt(now,preview)&&config.references[slug]===regular?regular-config.discount:regular;
  }
  const fmt=n=>new Intl.NumberFormat('tr-TR',{maximumFractionDigits:0}).format(n)+' TL';
  if(typeof module==='object'&&module.exports){module.exports={config,isActiveAt,remainingAt,priceAt,fmt};return}
  const doc=root.document;
  if(!doc)return;
  // Preview URLs are isolated from the official domain. Never activate a draft on production.
  const hostname=root.location.hostname;
  const preview=hostname==='localhost'||hostname==='127.0.0.1'||/^motokap2-vw7a-.*\.vercel\.app$/.test(hostname);
  const regularPrices=new Map();
  const models=root.MOTOKAP?.models||[];
  for(const model of models)if(Number.isFinite(model.price))regularPrices.set(model.slug,model.price);
  // Fail closed for every model if the reference catalogue ever differs.
  const match=slug=>regularPrices.has(slug)&&regularPrices.get(slug)===config.references[slug];
  const allPricesMatch=Object.keys(config.references).every(match);
  const active=()=>allPricesMatch&&isActiveAt(Date.now(),preview);
  const price=slug=>active()&&match(slug)?regularPrices.get(slug)-config.discount:regularPrices.get(slug);
  for(const model of models)if(regularPrices.has(model.slug))
    Object.defineProperty(model,'price',{enumerable:true,configurable:true,get:()=>price(model.slug)});
  root.MotokapCampaign=Object.freeze({config,isPreview:preview,isActive:active,price,remainingAt});
  let wasActive=null,strip,cover,productClock,originalHero,priceNodes=[],schemaNodes=[],metaNodes=[];
  let timer=null;
  const units=[['days','Gün'],['hours','Saat'],['minutes','Dakika'],['seconds','Saniye']];
  const make=(tag,cls,txt)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
  // Only UTM campaign parameters continue to internal model links; no personal data or click IDs.
  function trackLink(a){
    try{
      const href=a.getAttribute('href');if(!href||href.startsWith('#'))return;
      const url=new URL(href,root.location.href);
      if(url.origin!==root.location.origin||(!url.pathname.startsWith('/modeller')&&url.pathname!=='/'))return;
      const src=new URLSearchParams(root.location.search);
      let changed=false;
      for(const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id']){
        if(src.has(key)&&!url.searchParams.has(key)){url.searchParams.set(key,src.get(key));changed=true}
      }
      if(changed){a.setAttribute('href',url.pathname+url.search+url.hash)}
    }catch(_){}
  }
  function makeStrip(){
    const bar=make('aside','mk-campaign-strip');
    bar.setAttribute('aria-label','Yıl sonu kampanyası');
    const link=make('a','mk-campaign-strip-link');
    link.href='/modeller/';
    const first=make('span','','2026’nın Son Kampanyası');
    const divider=make('span','mk-campaign-separator','|');divider.setAttribute('aria-hidden','true');
    link.append(first,divider,make('strong','','1.000 TL Net İndirim'));bar.append(link);trackLink(link);
    return bar;
  }
  function makeClock(){
    const clock=make('div','mk-campaign-clock');clock.setAttribute('role','timer');clock.setAttribute('aria-label','Kampanyanın bitmesine kalan süre');clock.setAttribute('aria-live','off');
    for(const [key,label] of units){
      const unit=make('div','mk-campaign-unit'),num=make('strong','','00');num.dataset.campaignUnit=key;
      unit.append(num,make('span','',label));clock.append(unit);
    }
    return clock;
  }
  function makeProductClock(){
    const bar=make('aside','mk-campaign-products-clock');
    bar.setAttribute('aria-label','Ürün kampanyası bitiş süresi');
    const copy=make('div','mk-campaign-products-copy');
    copy.append(make('strong','','1.000 TL indirim için kalan süre'),make('span','','Son gün 31 Aralık · 23.59'));
    bar.append(copy,makeClock());
    return bar;
  }
  function makeCover(){
    const el=make('section','mk-campaign-cover');el.setAttribute('aria-labelledby','mk-campaign-heading');
    const inner=make('div','mk-campaign-inner'),body=make('div','mk-campaign-copy');
    const title=make(config.image?'h1':'h2',config.image?'mk-campaign-sr':'mk-campaign-title',config.image?'MOTOKAP katlanır motosiklet garajı – 1.000 TL NET İNDİRİM':'1.000 TL NET İNDİRİM');
    title.id='mk-campaign-heading';
    if(config.image){
      el.classList.add('mk-campaign-cover-image');
      // The supplied artwork already includes the full offer and slogan. Don't repeat it in HTML.
      const banner=make('a','mk-campaign-banner');banner.href='#modeller';banner.setAttribute('aria-label','2026 yıl sonu kampanyası — 1.000 TL net indirimli modelleri incele');
      const picture=make('picture');
      if(config.image.mobile){
        const source=make('source');source.media='(max-width: 767px)';source.srcset=config.image.mobile;
        source.setAttribute('width',String(config.image.mobileWidth));source.setAttribute('height',String(config.image.mobileHeight));picture.append(source);
      }
      const img=make('img');img.alt=config.image.alt;img.width=config.image.width;img.height=config.image.height;img.decoding='async';img.fetchPriority='high';img.loading='eager';
      // Build the responsive picture before assigning the fallback URL.
      picture.append(img);banner.append(picture);img.src=config.image.src;
      el.append(title,banner);
      inner.classList.add('mk-campaign-actionbar');
    }else{
      body.append(make('p','mk-campaign-eyebrow',"2026'NIN SON KAMPANYASI"),title,make('p','mk-campaign-lead','Yeni yıla motosikletiniz güvende girsin.'));
    }
    const actions=make('div','mk-campaign-actions'),cta=make('a','mk-campaign-cta','Kampanyalı Modelleri İncele');
    cta.href='#modeller';actions.append(cta);
    const details=make('p','mk-campaign-terms',config.image?'Kapıda ödeme · Kargo dahil':'Tüm modellerde · Kapıda ödeme · Kargo dahil');
    if(config.image){body.append(actions,details)}
    else{body.append(details,actions)}
    const deadline=make('div','mk-campaign-deadline');deadline.append(make('span','','22–31 Aralık 2026 · Son gün: 31 Aralık, 23.59'),makeClock());
    if(config.image){inner.append(body,deadline)}
    else{body.append(deadline);inner.append(body)}
    el.append(inner);return el;
  }
  function setPrices(on){
    for(const {el,slug,normal,plain} of priceNodes){
      const regular=regularPrices.get(slug);
      if(!on||!match(slug)){el.textContent=normal;el.classList.remove('mk-campaign-price-active');continue}
      if(plain){el.textContent=fmt(regular-config.discount);continue}
      const old=make('del','mk-campaign-old',fmt(config.references[slug]));
      old.setAttribute('aria-label','İndirim öncesi fiyat '+fmt(config.references[slug]));
      const sale=make('span','mk-campaign-new',fmt(regular-config.discount));sale.setAttribute('aria-label','Kampanyalı fiyat '+fmt(regular-config.discount));
      el.replaceChildren(old,sale);el.classList.add('mk-campaign-price-active');
    }
    // Keep Product/Offer schema and descriptions in sync with the currently displayed price.
    for(const {el,normal} of schemaNodes){
      if(!on){el.textContent=normal;continue}
      try{
        const data=JSON.parse(normal);
        function visit(value){
          if(!value||typeof value!=='object')return;
          if('price' in value){
            const slug=Object.keys(config.references).find(s=>match(s)&&Number(value.price)===config.references[s]);
            if(slug){const n=config.references[slug]-config.discount;value.price=typeof value.price==='string'?String(n):n;value.priceValidUntil='2026-12-31'}
          }
          Object.values(value).forEach(visit);
        }
        visit(data);el.textContent=JSON.stringify(data);
      }catch(_){}
    }
    for(const {el,normal} of metaNodes){
      let text=normal;
      if(on)for(const slug of Object.keys(config.references))if(match(slug))text=text.replaceAll(fmt(config.references[slug]),fmt(config.references[slug]-config.discount));
      el.content=text;
    }
  }
  // Idempotent: inserts whatever can already be placed. Runs while the page is still being
  // parsed (so nothing moves after first paint) and again once the document is ready.
  function place(){
    const header=doc.querySelector('header');
    if(header&&!strip){strip=makeStrip();header.before(strip)}
    if(root.location.pathname==='/'||root.location.pathname==='/index.html'){
      const main=doc.querySelector('main');
      if(main){
        if(!cover){
          cover=makeCover();main.prepend(cover);
          if(config.image)main.classList.add('mk-has-cover');
        }
        if(config.image&&!originalHero){
          originalHero=main.querySelector('.hero');
          originalHero?.classList.add('mk-campaign-replaced');
        }
      }
    }
    if(!productClock){
      // A single shared deadline directly above the product collection, including direct ad landings.
      const productList=doc.querySelector('#modeller .models, main .mlistpg');
      if(productList){productClock=makeProductClock();productList.before(productClock)}
      else if(/^\/modeller\/[^/]+(?:\/|\/index\.html)?$/.test(root.location.pathname)){
        // Product detail: show the same timer above the primary price, not the related-model cards.
        const primary=doc.querySelector('main .price [data-campaign-price], main .product-price[data-price]');
        const slug=primary?.dataset.campaignPrice||primary?.dataset.price;
        const priceBlock=primary?.closest('.price,.product-price');
        if(priceBlock&&match(slug)){
          productClock=makeProductClock();
          productClock.classList.add('mk-campaign-detail-clock');
          priceBlock.before(productClock);
        }
      }
    }
  }
  function tick(){
    const remain=remainingAt(Date.now());
    for(const group of [cover,productClock])if(group)
      for(const [key] of units){const n=group.querySelector('[data-campaign-unit="'+key+'"]');if(n)n.textContent=String(remain[key]).padStart(2,'0')}
  }
  function collectPrices(){
    for(const el of doc.querySelectorAll('[data-campaign-price],[data-price]')){
      const slug=el.dataset.campaignPrice||el.dataset.price;
      if(!regularPrices.has(slug)||!match(slug)||priceNodes.some(n=>n.el===el))continue;
      priceNodes.push({el,slug,normal:el.hasAttribute('data-price')?new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY',maximumFractionDigits:0}).format(regularPrices.get(slug)):el.textContent,plain:el.hasAttribute('data-campaign-plain')});
    }
  }
  function mount(){
    if(!active())return;
    place();collectPrices();setPrices(true);tick();
  }
  function update(){
    const on=active();
    if(on!==wasActive){
      wasActive=on;setPrices(on);
      if(on){
        place();
        doc.querySelectorAll('a[href]').forEach(trackLink);
      }else{
        strip?.remove();cover?.remove();productClock?.remove();strip=null;cover=null;productClock=null;
        originalHero?.classList.remove('mk-campaign-replaced');originalHero=null;
        doc.querySelector('main')?.classList.remove('mk-has-cover');
      }
    }
    if(on)tick();
    if(Date.now()>=end&&timer!==null){root.clearInterval(timer);timer=null}
  }
  function init(){
    // Static price nodes retain their regular numeric fallback when JS is disabled.
    collectPrices();
    schemaNodes=[...doc.querySelectorAll('script[type="application/ld+json"]')].map(el=>({el,normal:el.textContent}));
    metaNodes=[...doc.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]')].map(el=>({el,normal:el.content}));
    update();
    if(Date.now()<end)timer=root.setInterval(update,1000);
    root.addEventListener('pageshow',update);
    doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)update()});
  }
  if(doc.readyState==='loading'){
    root.MotokapCampaignMount=mount;
    mount();
    doc.addEventListener('DOMContentLoaded',init,{once:true});
  }else init();
})(typeof window!=='undefined'?window:globalThis);
