/* Teme pe zile: [id, de la LL-ZZ, până la LL-ZZ, mesaj pe Acasă]. Se pornesc și se opresc singure.
   O temă nouă = un rând aici + fișierul teme/<id>.css. Prima potrivire câștigă (Revelionul stă înaintea Crăciunului).
   Pentru test: ?tema=revelion, ?tema=craciun (sau ?tema= ca să le oprești). */
(function(){var T=[["revelion","12-31","01-02","La mulți ani de la Lada! 🎆|Ce album îți deschide anul {y}? Dacă nu te hotărăști, apasă „Alege-mi”."],["craciun","12-06","01-07","Crăciun fericit și sărbători binecuvântate! 🎄|Nu uita de adevăratul motiv al Crăciunului: nașterea lui Isus Cristos."]];
try{var q=new URLSearchParams(location.search),t=null;if(q.has("tema")){var w=q.get("tema");t=w?[w,"","",""]:null;for(var j=0;j<T.length;j++)if(T[j][0]===w)t=T[j];}
else{var d=new Date(),m=("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);for(var i=0;i<T.length;i++){var a=T[i][1],b=T[i][2];if(a<=b?(m>=a&&m<=b):(m>=a||m<=b)){t=T[i];break;}}}
if(t){var h=document.documentElement;h.dataset.tema=t[0];window.LADA_TEMA={id:t[0],msg:t[3]};if(localStorage.getItem("lada-fx-off"))h.classList.add("fx-off");
var l=document.createElement("link");l.rel="stylesheet";l.href="/teme/"+t[0]+".css";document.head.appendChild(l);}}catch(e){}})();
