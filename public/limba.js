/* Limba: pe /en e engleza. Altfel: alegerea salvată (lada-lang), apoi browserul: română dacă browserul are româna sau ora României/Moldovei, engleză în rest.
   Roboții (Google etc.) văd mereu româna pe / și engleza pe /en. Dicționarul englez (i18n/en.js) se cere din timp, doar pentru engleză. */
(function(){var h=document.documentElement,p=h.lang||"ro",l="ro";try{var s=null;try{s=localStorage.getItem("lada-lang")}catch(e){}var n=navigator.languages||[navigator.language||""],z="";try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
if(/^\/en\/?$/.test(location.pathname))l="en";else if(s==="en"||s==="ro")l=s;else if(/bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent))l="ro";else l=(n.some(function(x){return/^ro\b/i.test(x)})||/^Europe\/(Bucharest|Chisinau)$/.test(z))?"ro":"en";}catch(e){}
h.lang=l;window.LADA_LANG=l;window.LADA_PAG=p;if(l==="en"){var k=document.createElement("link");k.rel="preload";k.as="script";k.href="/i18n/en.js";document.head.appendChild(k);}})();
/* Cât se încarcă aplicația: „js” = arată începutul primului ecran, cu lista de artiști mai jos, sub ecran; „inc” = trei puncte, pentru cine deschide altă pagină, are deja lada lui sau citește în altă limbă decât fișierul.
   Textul din HTML rămâne întreg pentru motoare de căutare, pentru AI și pentru cine n-are JavaScript. Dacă aplicația nu pornește în 12 secunde, se vede tot. Tema (închisă / deschisă) se pune tot de aici, ca să nu clipească. */
(function(){var h=document.documentElement,a=false,t=null;try{t=localStorage.getItem("lada-theme");for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-.+-auth-token$/.test(k)||k==="lada-oaspete")a=true;}}catch(e){}
try{h.dataset.theme=t||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");}catch(e){}
h.classList.add("js");if(a||location.hash.length>2||h.lang!==window.LADA_PAG||/^\/u\//.test(location.pathname))h.classList.add("inc");
setTimeout(function(){if(document.querySelector(".seo-home"))h.classList.remove("js","inc");},12000);})();
/* /u/username deschis direct (fără funcția api/u): trimite în aplicație */
(function(){var m=location.pathname.match(/^\/u\/([^\/?#]+)/);if(m)location.replace("/#/u/"+m[1]);})();
