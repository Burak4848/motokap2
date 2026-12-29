/* MOTOKAP V15 — boy bulucu ve mobil sipariş çubuğu.
   site-v14.js ve site-measurement-v14.js değişmeden çalışır: bulucu, var olan #fit-form alanlarını doldurur;
   WhatsApp mesajını, CRM sayfa kodunu ve ölçümü yine mevcut form akışı üretir. */
(function(){
  'use strict';
  const $=(s,r=document)=>r.querySelector(s);

  /* ---------- Ürün sayfası, mobil: sipariş düğmesi ekranda değilken alt çubuk görünür ---------- */
  const cta=$('.pdp .buy .cta');
  if(cta&&$('.dock.pd')&&'IntersectionObserver' in window)
    new IntersectionObserver(e=>document.body.classList.toggle('dock-show',!e[0].isIntersecting)).observe(cta);

  /* ---------- Boy bulucu ---------- */
  const D=window.MOTOKAP_BOY,form=$('#fit-form');
  if(!D||!form)return;
  const motor=$('#fit-motor'),details=$('#fit-details'),model=$('#fit-model'),send=$('#fit-send');
  if(!motor||!details||!model||!send)return;
  const el=(tag,props,...kids)=>{const n=Object.assign(document.createElement(tag),props||{});n.append(...kids);return n};
  const option=(v,t)=>el('option',{value:v,textContent:t});
  const field=(label,control)=>{const l=el('label',{className:'field',htmlFor:control.id},label);l.append(control);return l};
  const DIGER='__diger';

  const adet=el('fieldset',{className:'bb-set'},el('legend',{textContent:'Ne için bakıyorsunuz?'}));
  const adetRow=el('div',{className:'bb-row'});
  [['tek','Tek motosiklet'],['iki','İki motosiklet'],['atv','ATV / üç tekerlekli']].forEach(([v,t],i)=>
    adetRow.append(el('label',{className:'bb-opt'},el('input',{type:'radio',name:'bb-adet',value:v,checked:!i}),el('span',{textContent:t}))));
  adet.append(adetRow);

  const marka=el('select',{id:'bb-marka'},option('','Marka seçin'),...Object.keys(D.motosikletler).map(m=>option(m,m)),option(DIGER,'Listede yok'));
  const bike=el('select',{id:'bb-model',disabled:true},option('','Önce marka seçin'));
  const tip=el('select',{id:'bb-tip'},option('','Tipini seçin'),...Object.entries(D.tipler).map(([k,t])=>option(k,t.ad)));
  const fMarka=field('Marka',marka),fBike=field('Model',bike),fTip=field('Motosikletin tipi',tip);
  const secim=el('div',{className:'bb-grid'},fMarka,fBike,fTip);

  const aks=el('fieldset',{className:'bb-set'},el('legend',{textContent:'Üzerinde neler var?'}));
  const aksRow=el('div',{className:'bb-row'});
  const aksList=['Arka çanta','Yan çanta','Yüksek ön cam'].map(t=>{
    const c=el('input',{type:'checkbox',value:t.toLocaleLowerCase('tr')});
    aksRow.append(el('label',{className:'bb-opt'},c,el('span',{textContent:t})));return c});
  aks.append(aksRow);

  const sonuc=el('div',{className:'bb-sonuc',hidden:true});sonuc.setAttribute('aria-live','polite');
  const fMotor=motor.closest('label'),fDetails=details.closest('label'),fModel=model.closest('label');
  const motorHint=motor.placeholder;
  /* Aksesuarlar artık kutucuklardan seçiliyor; metin alanı yalnız not için kalır. */
  fDetails.firstChild.textContent='Park alanı veya notunuz ';details.placeholder='Örn. apartman otoparkı';
  form.classList.add('bb-on');
  form.prepend(adet,secim);
  fMotor.after(aks);
  fDetails.before(sonuc);
  fModel.hidden=true;

  const secilenAdet=()=>$('input[name=bb-adet]:checked',form).value;
  const listeden=()=>!!bike.value&&bike.value!==DIGER;
  const fiyat=slug=>{
    const n=window.MotokapCampaign?window.MotokapCampaign.price(slug):(window.MOTOKAP?.models||[]).find(m=>m.slug===slug)?.price;
    return Number.isFinite(n)?new Intl.NumberFormat('tr-TR').format(n)+' TL':'';
  };
  const hangiTip=()=>secilenAdet()==='atv'?'atv':listeden()?bike.selectedOptions[0].dataset.tip:tip.value;
  function oner(){
    const adetV=secilenAdet(),t=D.tipler[hangiTip()],aksVar=aksList.some(c=>c.checked);
    if(adetV==='iki')return {ana:D.ikiArac.oneri,genis:D.ikiArac.genis};
    if(!t)return null;
    const onay=listeden()&&D.teyitli[marka.value+' '+bike.value];
    if(onay)return {ana:onay.garaj,teyitli:true};
    const ana=aksVar&&t.aksesuarli||t.oneri;
    return {ana,genis:aksVar||adetV==='atv'?t.genis:null};
  }
  const link=(g,cls,txt)=>el('a',{className:cls,href:g.url,textContent:txt});
  function ciz(){
    const v=secilenAdet(),r=oner();
    fTip.hidden=v!=='tek'||listeden()||!(marka.value===DIGER||bike.value===DIGER);
    secim.hidden=v==='atv';
    fBike.hidden=marka.value===DIGER;
    fMotor.hidden=v==='tek'&&!(marka.value===DIGER||bike.value===DIGER);
    fMotor.firstChild.textContent=v==='iki'?(listeden()?'Diğer motosikletiniz ':'Motosikletleriniz '):v==='atv'?'Aracınız ':'Marka ve modeli yazın ';
    motor.placeholder=v==='iki'?'Örn. Honda PCX 125':v==='atv'?'Örn. Can-Am Spyder':motorHint;
    sonuc.replaceChildren();
    sonuc.hidden=!r;
    send.lastChild.textContent=r&&r.ana?"Bu öneriyi WhatsApp'tan teyit edin":"WhatsApp'tan uygun boyu sorun";
    model.value='';
    if(!r)return;
    if(!r.ana){
      sonuc.className='bb-sonuc';
      sonuc.append(el('p',{className:'bb-k',textContent:'Ölçüyle ilerleyelim'}),el('p',{textContent:'Bu tip için boyu motosikletinizin ölçüsüne bakarak öneriyoruz. Aşağıdan yazın, birlikte belirleyelim.'}));
      return;
    }
    const g=D.garajlar[r.ana],burada=location.pathname===g.url,f=fiyat(g.slug);
    model.value=g.ad;
    sonuc.className='bb-sonuc'+(g.premium?' prem':'');
    const text=el('div',{className:'bb-t'},
      el('p',{className:'bb-k',textContent:r.teyitli?'Ölçüsü teyit edilmiş boy':'Başlangıç önerimiz'}),
      el('b',{className:'bb-ad',textContent:g.ad}),
      el('span',{className:'bb-olcu',textContent:g.olcu+' (G × Y × U)'}),
      el('span',{className:'bb-fiyat',textContent:f?f+' · kargo dahil':''}));
    text.append(burada?el('span',{className:'bb-burada',textContent:'Şu an bu modelin sayfasındasınız.'}):link(g,'bb-link','Modeli inceleyin →'));
    sonuc.append(el('img',{src:g.foto,alt:'MOTOKAP '+g.ad,width:720,height:960,decoding:'async'}),text);
    if(r.genis){
      const b=D.garajlar[r.genis],p=el('p',{className:'bb-genis'},'Daha geniş alan isterseniz: ',link(b,'bb-link',b.ad),' · '+b.olcu);
      sonuc.append(p);
    }
    sonuc.append(el('p',{className:'bb-not',textContent:r.teyitli?'Aksesuarlarınız farklıysa ölçüyü yeniden kontrol edelim.':'Bu bir uyum garantisi değildir. Kesin boyu motosikletinizin aksesuarlı ölçüsüyle, siparişten önce birlikte teyit ederiz.'}));
  }
  marka.addEventListener('change',()=>{
    const m=D.motosikletler[marka.value];
    bike.replaceChildren(option('',m?'Model seçin':'Önce marka seçin'));
    if(m){
      Object.entries(m).flatMap(([t,l])=>l.map(ad=>({ad,t}))).sort((a,b)=>a.ad.localeCompare(b.ad,'tr',{numeric:true}))
        .forEach(({ad,t})=>{const o=option(ad,ad);o.dataset.tip=t;bike.append(o)});
      bike.append(option(DIGER,'Listede yok'));
    }
    bike.disabled=!m;ciz();
  });
  [adet,aks].forEach(n=>n.addEventListener('change',ciz));
  [bike,tip].forEach(n=>n.addEventListener('change',ciz));

  /* Gönderimden hemen önce seçimler mevcut form alanlarına yazılır; mesaj hazırlanınca müşterinin yazdığı geri konur. */
  document.addEventListener('submit',e=>{
    if(e.target!==form)return;
    const yazilan=motor.value.trim(),not=details.value,secili=listeden()&&secilenAdet()!=='atv'?marka.value+' '+bike.value:'';
    const mk=marka.value&&marka.value!==DIGER&&!secili&&secilenAdet()!=='atv'&&yazilan&&!yazilan.toLocaleLowerCase('tr').startsWith(marka.value.toLocaleLowerCase('tr'))?marka.value+' ':'';
    if(!secili&&!yazilan){
      /* Eksik seçim: görünür olan ilk alana yönlendir. */
      const eksik=!fMotor.hidden?null:!marka.value?marka:bike;
      if(eksik){
        e.preventDefault();e.stopImmediatePropagation();
        eksik.setCustomValidity(eksik===marka?'Motosikletinizin markasını seçin.':'Motosikletinizin modelini seçin.');
        eksik.reportValidity();eksik.addEventListener('change',()=>eksik.setCustomValidity(''),{once:true});
      }
      return;
    }
    const iki=secilenAdet()==='iki',gizli=fMotor.hidden;
    motor.value=(iki?'İki motosiklet: ':'')+(secili?secili+(iki&&yazilan&&!gizli?' ve '+yazilan:''):mk+yazilan);
    details.value=[aksList.filter(c=>c.checked).map(c=>c.value).join(', '),not.trim()].filter(Boolean).join('; ');
    setTimeout(()=>{motor.value=yazilan;details.value=not},0);
  },true);

  /* Kampanya biterken sayfa açıksa öneri kartındaki fiyat da yenilenir. */
  const bitis=Date.parse(window.MotokapCampaign?.config.endsAtExclusive||'')-Date.now();
  if(bitis>0&&bitis<2147483647)setTimeout(ciz,bitis+1500);
  ciz();
})();
