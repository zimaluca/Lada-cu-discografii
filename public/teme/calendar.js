/* Teme pe zile: [id, de la LL-ZZ, până la LL-ZZ, mesaj pe Acasă, "pixeli" dacă folosește teme/pixeli.css + pixeli.js]. Se pornesc și se opresc singure.
   O temă nouă = un rând aici + fișierul teme/<id>.css (sau o intrare în pixeli). Prima potrivire câștigă (Revelionul stă înaintea Crăciunului).
   Pentru test: ?tema=<id>, de ex. ?tema=hiphop (sau ?tema= ca să le oprești). */
(function(){var T=[["revelion","12-31","01-02","La mulți ani de la Lada! 🎆|Ce album îți deschide anul {y}? Dacă nu te hotărăști, apasă „Alege-mi”."],["craciun","12-06","01-07","Crăciun fericit și sărbători binecuvântate! 🎄|Nu uita de adevăratul motiv al Crăciunului: nașterea lui Isus Cristos."],
["valentine","02-14","02-14","Azi iubirea e pe repeat! 💘|Pune un album cu cineva drag sau unul doar pentru tine.","pixeli"],
["dragobete","02-24","02-24","Dragobetele iubește muzica! 🌸|Ascultați ceva în doi. Cine alege primul album?","pixeli"],
["martisor","03-01","03-01","O primăvară frumoasă! ❤️🤍|Dă un mărțișor cuiva drag, împreună cu un album.","pixeli"],
["femei","03-08","03-08","La mulți ani de 8 Martie! 🌷|Respect pentru toate femeile, chiar și când versurile uită asta. Azi pune un album făcut de o artistă.","pixeli"],
["pamant","04-22","04-22","Azi sărbătorim Pământul! 🌍|Ieși puțin afară și ia un album cu tine.","pixeli"],
["magie","05-02","05-02","Azi muzica face vrăji! 🪄|Închide ochii și lasă „Alege-mi” să-ți ghicească albumul.","pixeli"],
["spatiu","05-03","05-05","Fie ca muzica să fie cu tine! 🪐|Alege un album și decolează.","pixeli"],
["copii","06-01","06-01","La mulți ani de 1 Iunie! 🎈|Pune azi albumul cu care ai crescut.","pixeli"],
["vara","06-21","06-21","E Ziua Mondială a Muzicii! ☀️|Deschide geamul și dă volumul mai tare.","pixeli"],
["hiphop","08-11","08-13","Hip-hop-ul a împlinit {n} de ani! 🎤|Totul a început pe 11 august 1973, la o petrecere din Bronx. Pune un clasic.","pixeli"],
["benzi","08-31","08-31","POW! E ziua supereroilor! 💥|Ce album îți dă superputeri?","pixeli"],
["magie","09-01","09-01","Înapoi la școala de magie! 🪄|Prima lecție: un album nou în căști.","pixeli"],
["note","10-01","10-01","La mulți ani, muzică! 🎶|Azi ascultă un album cap-coadă, fără skip.","pixeli"],
["halloween","10-25","10-31","Halloween fericit de la Lada! 🎃|Stinge lumina și pune cel mai întunecat album pe care îl știi.","pixeli"],
["zmeie","11-20","11-20","E Ziua Internațională a Copilului! 🪁|Ce album te face să te simți iar copil?","pixeli"],
["romania","12-01","12-01","La mulți ani, România! 💙💛❤️|Lada e făcută în România. Mulțumesc că asculți aici.","pixeli"]];
try{var q=new URLSearchParams(location.search),t=null;if(q.has("tema")){var w=q.get("tema");t=w?[w,"","",""]:null;for(var j=0;j<T.length;j++)if(T[j][0]===w)t=T[j];}
else{var d=new Date(),m=("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);for(var i=0;i<T.length;i++){var a=T[i][1],b=T[i][2];if(a<=b?(m>=a&&m<=b):(m>=a||m<=b)){t=T[i];break;}}}
if(t){var h=document.documentElement;h.dataset.tema=t[0];window.LADA_TEMA={id:t[0],msg:t[3],px:!!t[4]};if(localStorage.getItem("lada-fx-off"))h.classList.add("fx-off");
var l=document.createElement("link");l.rel="stylesheet";l.href="/teme/"+(t[4]||t[0])+".css";document.head.appendChild(l);
if(t[4]){var s=document.createElement("script");s.src="/teme/"+t[4]+".js";document.head.appendChild(s);}}}catch(e){}})();
