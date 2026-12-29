/* MOTOKAP boy bulucu — yönetilebilir veri dosyası. Kod bilgisi gerekmeden buradan düzenlenir.

   NASIL ÇALIŞIR
   - motosikletler: marka → tip → model adları. Yeni motosiklet eklemek için adını doğru tipin listesine yazın.
     Buradaki tip yalnız motosikletin sınıfıdır; ölçü ya da uyum bilgisi DEĞİLDİR.
   - tipler: her tip için başlangıç önerisi. Yalnız sitede zaten yayımlanmış yönlendirmelerden alınmıştır (kaynak alanı).
     oneri:null ise boy önerilmez, müşteri ölçü teyidine yönlendirilir.
   - teyitli: marka sahibinin gerçek teslimatla doğruladığı motosikletler. ŞU AN BOŞTUR; bilgi geldikçe doldurulur.
     Örnek: 'Yamaha XMAX 250': {garaj:'buyuk', tarih:'2027-01'}
     Dolu olan kayıt, tip önerisinin önüne geçer ve müşteriye "teyitli" olarak gösterilir.
   - Fiyat burada tutulmaz: /content.js ve kampanya durumundan okunur. */
window.MOTOKAP_BOY={
  garajlar:{
    orta:   {ad:'Orta Boy',slug:'orta-boy',url:'/modeller/orta-boy/',olcu:'110 × 150 × 300 cm',foto:'/assets/motokap-v14/orta-boy/01-sr450-studyo-sm.webp'},
    buyuk:  {ad:'Büyük Boy',slug:'buyuk-boy',url:'/modeller/buyuk-boy/',olcu:'120 × 175 × 350 cm',foto:'/assets/motokap-v14/buyuk-boy/01-bmw-gs-studyo-sm.webp'},
    ikili:  {ad:"İki Motosikletlik / ATV'lik",slug:'xxl',url:'/modeller/iki-motosiklet-atv/',olcu:'180 × 175 × 350 cm',foto:'/assets/motokap-v14/iki-motosiklet-atv/02-kapali-studyo-sm.webp'},
    xl:     {ad:'Premium XL',slug:'premium-xl',url:'/modeller/premium-xl/',olcu:'140 × 195 × 390 cm',foto:'/assets/motokap-v14/detay/premium-xl-kart.webp',premium:true},
    xxl:    {ad:'Premium XXL',slug:'besinci-model',url:'/modeller/besinci-model/',olcu:'200 × 195 × 390 cm',foto:'/assets/motokap-v14/detay/premium-xxl-kart.webp',premium:true}
  },
  /* aksesuarli: arka çanta, yan çanta veya yüksek cam işaretlendiğinde kullanılacak öneri.
     genis: "daha geniş alan isterseniz" satırında gösterilen seçenek. */
  tipler:{
    naked:    {ad:'Naked / racing',oneri:'orta',aksesuarli:'buyuk',kaynak:'/modeller/orta-boy/'},
    scooter:  {ad:'Scooter',oneri:'buyuk',genis:null,kaynak:'/rehber/maxi-scooter/'},
    maxi:     {ad:'Maxi scooter',oneri:'buyuk',kaynak:'/rehber/maxi-scooter/'},
    touring:  {ad:'Adventure / touring',oneri:'buyuk',genis:'xl',kaynak:'/modeller/buyuk-boy/'},
    buyuktur: {ad:'Büyük touring (Gold Wing sınıfı)',oneri:'xl',kaynak:'/modeller/premium-xl/'},
    kapali:   {ad:'Üstü kapalı elektrikli araç',oneri:'xl',kaynak:'/modeller/premium-xl/'},
    atv:      {ad:'ATV / üç tekerlekli',oneri:'ikili',genis:'xxl',kaynak:'/modeller/iki-motosiklet-atv/'},
    cruiser:  {ad:'Cruiser / chopper',oneri:null,kaynak:null}
  },
  ikiArac:{oneri:'ikili',genis:'xxl',kaynak:'/rehber/iki-motosiklet-atv/'},
  motosikletler:{
    'Aprilia':{naked:['RS 457','RS 660','Tuono 660'],scooter:['SR GT 200'],touring:['Tuareg 660']},
    'Benelli':{naked:['251S','302S','Leoncino 250','Leoncino 500'],touring:['TRK 251','TRK 502','TRK 502X','TRK 702']},
    'BMW':{naked:['F 900 R','G 310 R','S 1000 R','S 1000 RR'],maxi:['C 400 GT','C 400 X'],touring:['F 750 GS','F 850 GS','F 900 GS','F 900 XR','G 310 GS','R 1200 GS','R 1250 GS','R 1300 GS'],buyuktur:['K 1600','R 1250 RT','R 1300 GS Adventure']},
    'Can-Am':{atv:['Ryker','Spyder']},
    'CFMoto':{naked:['250NK','250SR','450NK','450SR','650NK','675SR','800NK'],touring:['450MT','650GT','650MT','700MT','800MT'],atv:['CForce']},
    'Ducati':{naked:['Monster','Panigale','Streetfighter'],touring:['DesertX','Multistrada']},
    'Harley-Davidson':{touring:['Pan America'],buyuktur:['Electra Glide','Road Glide','Street Glide'],cruiser:['Softail','Sportster']},
    'Honda':{naked:['CB 125F','CB 250R','CB 650R','CB 750 Hornet','CBR 250R','CBR 500R','CBR 650R'],scooter:['Activa','Dio','PCX 125','SH 125i'],maxi:['ADV 350','Forza 125','Forza 250','Forza 350','Forza 750','X-ADV 750'],touring:['CB 500X','CRF 1100L Africa Twin','NC 750X','NT 1100','NX 500','XL 750 Transalp'],buyuktur:['Gold Wing'],cruiser:['Rebel']},
    'Kawasaki':{naked:['Ninja 400','Ninja 500','Ninja 650','Ninja ZX-6R','Z 650','Z 900'],touring:['Versys 650','Versys 1000'],cruiser:['Vulcan S']},
    'KTM':{naked:['250 Duke','390 Duke','790 Duke','990 Duke','RC 390'],touring:['390 Adventure','790 Adventure','890 Adventure','1290 Super Adventure']},
    'Kymco':{scooter:['Agility'],maxi:['AK 550','Downtown 250i','Xciting S 400']},
    'Peugeot':{scooter:['Django','Tweet'],maxi:['XP 400']},
    'Royal Enfield':{touring:['Himalayan'],cruiser:['Classic 350','Meteor 350']},
    'Suzuki':{naked:['GSX-8R','GSX-8S','GSX-R','SV 650'],scooter:['Address 125','Burgman 125'],maxi:['Burgman 400'],touring:['V-Strom 250','V-Strom 650','V-Strom 800','V-Strom 1050']},
    'SYM':{scooter:['Jet 14','Symphony'],maxi:['Joymax Z 250','Maxsym TL']},
    'Triumph':{naked:['Speed Triple','Street Triple','Trident 660'],touring:['Tiger 660 Sport','Tiger 900','Tiger 1200']},
    'Vespa':{scooter:['GTS','Primavera','Sprint']},
    'Voge':{naked:['500R'],maxi:['SR4'],touring:['500DS','525DSX','650DSX','900DSX']},
    'Yamaha':{naked:['MT-07','MT-09','MT-25','R1','R25','R6','R7'],scooter:['NMAX 125','NMAX 155','RayZR'],maxi:['TMAX','XMAX 250','XMAX 300'],touring:['Ténéré 700','Tracer 7','Tracer 9']},
    'Zontes':{maxi:['350D','350E']}
  },
  teyitli:{}
};
