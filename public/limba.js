/* Limba: pe /en e engleza. Altfel: alegerea salvată (lada-lang), apoi browserul: română dacă browserul are româna sau ora României/Moldovei, engleză în rest.
   Roboții (Google etc.) văd mereu româna pe / și engleza pe /en. Dicționarul englez (i18n/en.js) se cere din timp, doar pentru engleză. */
(function(){var h=document.documentElement,l="ro";try{var s=null;try{s=localStorage.getItem("lada-lang")}catch(e){}var n=navigator.languages||[navigator.language||""],z="";try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
if(/^\/en\/?$/.test(location.pathname))l="en";else if(s==="en"||s==="ro")l=s;else if(/bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent))l="ro";else l=(n.some(function(x){return/^ro\b/i.test(x)})||/^Europe\/(Bucharest|Chisinau)$/.test(z))?"ro":"en";}catch(e){}
h.lang=l;window.LADA_LANG=l;if(l==="en"){var k=document.createElement("link");k.rel="preload";k.as="script";k.href="/i18n/en.js";document.head.appendChild(k);}})();
/* /u/username deschis direct (fără funcția api/u): trimite în aplicație */
(function(){var m=location.pathname.match(/^\/u\/([^\/?#]+)/);if(m)location.replace("/#/u/"+m[1]);})();
