/* Lada cu discografii: desenatorul de discuri. Îl folosesc și site-ul (app.js), și cardurile de story (api/_disc.js), ca discul să arate la fel peste tot.
   disc({...}) întoarce un SVG întreg. Fără fonturi și fără color-mix, ca să meargă și în imaginile făcute pe server. */
(function (W) {
'use strict';
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`,C=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`,R=(x,y,w,h,f,r=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`,L=(d,s,w=2,e='')=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`,G=(t,b)=>`<g transform="${t}">${b}</g>`,
rays=(n,f,r=70)=>Array.from({length:n},(_,i)=>P(`M50 50L${50+r*Math.cos(i*6.2832/n)} ${50+r*Math.sin(i*6.2832/n)}L${50+r*Math.cos((i+.5)*6.2832/n)} ${50+r*Math.sin((i+.5)*6.2832/n)}z`,f)).join(''),
rec=(x,y,r,c)=>C(x,y,r,'#17171b')+C(x,y,r*.72,'none','stroke="#4a4a55" stroke-width=".8"')+C(x,y,r*.4,c)+C(x,y,1.2,'#17171b'),
LT={B:'M-3-10V0H1a2.6 2.6 0 0 0 0-5.200H-3H.6a2.4 2.4 0 0 0 0-4.800z',A:'M-3.5 0L0-10L3.5 0M-2.3-3.500H2.3',S:'M3-8.500C1.5-11-3-10.5-3-7.500S3-5 3-2.500S-1.5 1-3-1.5',C:'M3-8C1-11.5-3-10-3-5S1 1.5 3-2'},
ART={
colectia:R(0,0,100,100,'#ffc93c')+rays(14,'#ffd968')+rec(33,37,17,'#ff5a3c')+rec(67,36,17,'#3cc6b4')+rec(50,30,18,'#ff7ac0')+R(18,46,64,34,'#a85a24',2)+R(18,46,64,8,'#c9722f')+R(18,58,64,8,'#c9722f')+R(18,70,64,8,'#c9722f')+R(18,46,6,34,'#7c3e14')+R(76,46,6,34,'#7c3e14')+R(38,45,24,10,'#f7ead0',5),
orele:R(0,0,100,100,'#ff9e3d')+rays(18,'#ffb55e')+R(50,0,50,100,'#1d2560')+P('M50 24A26 26 0 0 0 50 76z','#ffe27a')+P('M50 24A26 26 0 0 1 50 76z','#e9ecff')+C(62,40,3.4,'#bfc6ee')+C(66,56,5,'#bfc6ee')+C(56,66,2.6,'#bfc6ee')+C(84,28,1.6,'#fff')+C(88,58,1.2,'#fff')+C(76,80,1.6,'#fff')+C(70,14,1.2,'#fff')+L('M50 50V31M50 50L63 57','#17171b',3.6),
capcoada:(()=>{const q=Array.from({length:60},(_,i)=>{const t=i/59,a=.6+t*10.2,d=13+t*21;return[50+d*Math.cos(a),51+d*Math.sin(a)]}),pth=(a,b)=>'M'+q.slice(a,b).map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L'),[hx,hy]=q[59];
return R(0,0,100,100,'#0e6b4f')+[[14,20,5],[88,16,6],[92,70,5],[10,76,6],[50,94,5]].map(([x,y,z])=>C(x,y,z,'#17906b')).join('')+L(pth(0,8),'#b6e34a',3)+L(pth(6,16),'#b6e34a',5.5)+L(pth(14,60),'#b6e34a',8.5)+L(pth(8,56),'#5f9a16',3,'stroke-dasharray=".1 6.5"')+G(`translate(${hx} ${hy}) rotate(-20)`,L('M8 0H16M16 0l3-2.500M16 0l3 2.5','#ff4d5e',1.6)+`<ellipse cx="2" cy="0" rx="9" ry="6.8" fill="#d6f56b"/>`+C(4,-2.5,1.7,'#17171b')+C(4,2.5,1.7,'#17171b'))})(),
faraskip:R(0,0,100,100,'#ff4d5e')+C(50,50,34,'#e23349')+P('M27 34L49 50L27 66zM49 34L71 50L49 66z','#fff')+R(71,34,7,32,'#fff',1.5)+G('rotate(-32 50 50)',R(8,43,84,14,'#ffd84c')+Array.from({length:9},(_,i)=>P(`M${10+i*10} 43h5l-5 14h-5z`,'#17171b')).join('')),
vanatorul:R(0,0,100,100,'#17324d')+C(50,50,37,'#f7ead0')+C(50,50,29,'#ff6b35')+C(50,50,20,'#f7ead0')+C(50,50,11,'#ff6b35')+L('M53 47L82 18','#7c3e14',3.4)+P('M80 20l2-12 6 4 4 6-12 2z','#3cc6b4')+P('M50 50l8-3-5-5z','#17171b')+G('translate(17 58) rotate(-10)',C(5,18,5,'#17171b')+C(19,15,5,'#17171b')+P('M8 18V2l16-3v16h-3V4L11 6v12z','#17171b')),
ureche:R(0,0,100,100,'#6a35c9')+[44,37].map((r,i)=>C(50,50,r,'none',`stroke="${i?'#a97bff':'#8a55e6'}" stroke-width="3" stroke-dasharray="${i?'9 6':'5 7'}"`)).join('')+P('M37 47C36 28 50 20 60 25C73 31 71 47 63 55C57 61 60 70 52 75C44 80 36 73 39 65','#ffc2a1')+L('M44 45C44 34 53 30 58 34C64 39 61 47 55 50C51 52 52 57 49 60','#d9805a',3.4)+R(30,40,10,20,'#17171b',5)+L('M35 41C32 14 70 10 73 36','#17171b',4)+R(68,34,8,15,'#ffd84c',4),
dinprima:R(0,0,100,100,'#101a5c')+rays(16,'#1c2a86')+P('M'+Array.from({length:28},(_,i)=>{const d=i%2?30:43,a=i*.2244;return(50+d*Math.cos(a)).toFixed(1)+' '+(50+d*Math.sin(a)).toFixed(1)}).join('L')+'z','#ff5a3c')+P('M58 14L28 54H46L38 87L74 42H54z','#ffd84c','stroke="#17171b" stroke-width="3" stroke-linejoin="round"'),
epoci:R(0,0,50,50,'#ff6fae')+R(50,0,50,50,'#35c4d7')+R(0,50,50,50,'#ffd84c')+R(50,50,50,50,'#7a5cff')+R(14,22,31,21,'#17171b',3)+R(18,25,23,8,'#f7ead0',1)+C(24,37,3,'#fff')+C(35,37,3,'#fff')+rec(71,31,14,'#ff6b35')+C(30,69,14,'#dfe6ee')+P('M30 69L42 62A14 14 0 0 1 43 73z','#ff9ed2')+P('M30 69L19 78A14 14 0 0 1 17 66z','#8fe3ff')+C(30,69,4,'#ffd84c')+R(62,56,18,29,'#17171b',4)+R(64,59,14,20,'#b6e34a',1)+P('M69 64l6 5-6 5z','#17171b')+C(71,82,1.3,'#fff'),
prima:R(0,0,100,100,'#0fa3b1')+P('M50 4C58 18 76 22 76 44C84 38 82 30 82 30C94 46 86 78 50 80C14 78 8 46 20 28C22 38 27 40 27 40C26 22 46 20 50 4z','#ff6b35')+P('M50 18C56 30 68 34 68 50H32C31 36 47 32 50 18z','#ffd84c')+R(24,40,52,40,'#fff',4)+P('M24 52V44a4 4 0 0 1 4-4H72a4 4 0 0 1 4 4V52z','#e23349')+L('M35 36V45M65 36V45','#17171b',3.4)+[0,1,2,3,4,5,6].map(i=>R(29+(i%4)*11.3,57+(i>3?11:0),8.5,8.5,i?'#d5dde0':'#ff6b35',2)).join(''),
legaturi:R(0,0,100,100,'#ff3d81')+P('M0 0H100L0 100z','#22c3a6')+L('M31.5 74C22 96 44 97 50 86S78 96 68.5 74','#17171b',3)+G('rotate(38 50 50)',R(45.5,40,9,40,'#17171b',3)+R(43,34,14,8,'#ffd84c',2)+C(50,24,12,'#f7ead0')+L('M40 20H60M39 25H61M42 30H58M46 13V35M54 13V35','#b9aa88',1.2))+G('rotate(-38 50 50)',R(45.5,40,9,40,'#2b2b33',3)+R(43,34,14,8,'#ff9e3d',2)+C(50,24,12,'#dfe6ee')+L('M40 20H60M39 25H61M42 30H58M46 13V35M54 13V35','#97a3b3',1.2)),
turistul:R(0,0,100,100,'#6cc7ff')+C(80,22,10,'#ffe27a')+C(15,24,5,'#fff')+C(22,21,6.5,'#fff')+C(29,25,4.5,'#fff')+R(12,24,20,5.5,'#fff',2.7)+P('M0 76Q30 62 60 74T100 70V100H0z','#3da35d')+L('M40 34V27a3 3 0 0 1 3-3H57a3 3 0 0 1 3 3V34','#7c3e14',4)+R(20,33,60,44,'#c9722f',6)+R(29,33,5,44,'#7c3e14')+R(66,33,5,44,'#7c3e14')+G('rotate(-12 45 44)',R(37,38,15,11,'#ffd84c',2)+P('M41 41l6 2.5-6 2.500z','#17171b'))+C(59,62,8,'#ff4d5e')+P('M59 56l2 4 4 .5-3 3 1 4-4-2-4 2 1-4-3-3 4-.5z','#fff')+R(36,60,13,9,'#3cc6b4',4)+C(60,43,4.5,'#a97bff'),
arhitectul:R(0,0,100,100,'#1f4fd8')+L(Array.from({length:9},(_,i)=>`M${10+i*10} 0V100M0 ${10+i*10}H100`).join(''),'#4a74ea',.7)+R(12,62,17,40,'#3cc6b4')+R(31,48,17,54,'#ffd84c')+R(52,30,18,72,'#ff5a3c')+R(72,56,16,46,'#ff9ed2')+Object.entries({B:[20.5,79],A:[39.5,65],S:[61,49],C:[80,74]}).map(([k,[x,y]])=>G(`translate(${x} ${y})`,L(LT[k],'#17171b',2.4))).join('')+L('M61 30V12M44 16H84M61 12L46 16M61 12L80 16M78 16V25','#f7ead0',2)+R(73,25,10,7,'#f7ead0',1),
noapte:R(0,0,100,100,'#141a4a')+C(74,24,15,'#ffe9a8')+C(80,20,13,'#141a4a')+[[18,22,1.6],[34,12,1.2],[52,18,1],[88,48,1.4],[12,52,1.2]].map(([x,y,z])=>C(x,y,z,'#fff')).join('')+P('M0 80Q30 72 60 80T100 78V100H0z','#0b1033')+P('M30 82V46Q28 32 30 26L40 33Q50 28 60 33L70 26Q72 32 70 46V82Q50 92 30 82z','#a8693a')+P('M36 82V60Q50 50 64 60V82Q50 88 36 82z','#e8c08a')+C(41,48,10,'#fff')+C(59,48,10,'#fff')+C(42,48,5.4,'#17171b')+C(58,48,5.4,'#17171b')+P('M46 55h8l-4 8z','#ffb12e')+L('M42 85v4M46 86v4M54 86v4M58 85v4','#ffb12e',2),
maraton:R(0,0,100,100,'#7a1fd1')+rays(12,'#8d38e0')+P('M50 4C60 20 84 30 82 60C80 84 66 94 50 94S20 84 18 60C18 44 30 40 32 26C40 30 44 36 44 42C52 34 54 20 50 4z','#ff6b35')+P('M50 34C56 46 70 50 69 66C68 80 60 88 50 88S32 80 31 66C31 56 40 54 42 44C48 46 50 40 50 34z','#ffd84c')+rec(36,64,13,'#3cc6b4')+rec(64,64,13,'#ff7ac0')+rec(50,54,14,'#f7ead0'),
intoarcere:R(0,0,100,100,'#ff8f5a')+C(50,50,36,'#ffb58c')+L('M50 22a28 28 0 1 1-26 18','#17171b',7)+P('M10 45L25 21L38 46z','#17171b')+C(50,50,15,'#3cc6b4')+C(50,50,8,'#f7ead0'),
prima_editie:R(0,0,100,100,'#0c3b2e')+P('M'+Array.from({length:40},(_,i)=>{const d=i%2?37:42,x=i*.15708;return(50+d*Math.cos(x)).toFixed(1)+' '+(50+d*Math.sin(x)).toFixed(1)}).join('L')+'z','#e9c46a')+C(50,50,32,'#0c3b2e')+C(50,50,29,'none','stroke="#e9c46a" stroke-width="1.6"')+P('M50 24l7.6 15.5 17 2.5-12.3 12 2.9 17L50 63l-15.2 8 2.9-17-12.3-12 17-2.500z','#e9c46a')+P('M50 24V63l-15.2 8 2.9-17-12.3-12 17-2.500z','#f6dd9a')
},
hsh=s=>[...s].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);

/* amestec de culori fără color-mix (merge și în Safari vechi, și în imaginea de story) */
const mix=(a,b,t)=>{const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),p=h(a),q=h(b);return'#'+p.map((v,i)=>Math.round(v*t+q[i]*(1-t)).toString(16).padStart(2,'0')).join('')};
const rng=s=>{let h=hsh(s);return()=>(h=(Math.imul(h,1664525)+1013904223)>>>0)/4294967296};
const ACC=['#ffd84c','#ff5a3c','#f7ead0','#3cc6b4','#ff7ac0','#b6e34a','#6cc7ff'];
/* Etichetă de artist: fundal cu model + emblemă în jurul găurii, alese din nume; culoarea e a artistului */
const own=(n,c)=>{const r=rng(n),k=hsh(n)%7,e=(hsh(n+'!')>>>3)%7,a=Math.floor(r()*180),dk=mix(c,'#000000',.5),vd=mix(c,'#000000',.22),lt=mix(c,'#ffffff',.42),ac=ACC[(hsh(n+'?')>>>2)%7];let b='';
if(k==0)for(let i=0;i<7;i++)b+=R(-30+i*24,-40,8+r()*10,180,i%2?dk:lt);
if(k==1)for(let i=6;i>0;i--)b+=C(50+(r()-.5)*10,50+(r()-.5)*10,i*9,i%2?dk:i%3?lt:c);
if(k==2)for(let i=0;i<6;i++)b+=L(`M-20 ${8+i*17}q17.5 ${-14-r()*12} 35 0t35 0t35 0t35 0`,i%2?dk:lt,6+r()*4);
if(k==3)b+=rays(8+Math.floor(r()*8),dk);
if(k==4)for(let i=0;i<30;i++){const x=i%6*20,y=Math.floor(i/6)*24,q=r();b+=q<.35?R(x,y,18,18,dk,4):q<.7?C(x+9,y+10,8,lt):P(`M${x} ${y+18}L${x+9} ${y}L${x+18} ${y+18}z`,vd)}
if(k==5)for(let i=0;i<64;i++)b+=C(i%8*14+(Math.floor(i/8)%2?7:0),Math.floor(i/8)*14,2+r()*3.6,i%3?dk:lt);
if(k==6)for(let i=0;i<9;i++)b+=L(`M-10 ${i*13}l15 -10l15 10l15 -10l15 10l15 -10l15 10l15 -10l15 10`,i%2?dk:lt,4+r()*3);
const pt=(m,d,t=0)=>[(50+d*Math.cos(m*6.2832+t)).toFixed(1),(50+d*Math.sin(m*6.2832+t)).toFixed(1)],N=5+Math.floor(r()*4);let m='';
if(e==0)m=P('M'+Array.from({length:N*2},(_,i)=>pt(i/N/2,i%2?14:29,-1.57).join(' ')).join('L')+'z',ac);
if(e==1)m=Array.from({length:N+2},(_,i)=>{const[x,y]=pt(i/(N+2),18);return C(x,y,8.5,ac)}).join('')+C(50,50,13,vd);
if(e==2)m=P('M20 50Q50 20 80 50Q50 80 20 50z','#f7ead0')+C(50,50,14,c)+C(50,50,7,vd);
if(e==3)m=C(50,50,25,ac)+Array.from({length:12},(_,i)=>{const[x,y]=pt(i/12,19);return C(x,y,2.6,vd)}).join('');
if(e==4)m=P('M'+Array.from({length:N},(_,i)=>pt(i/N,28,-1.57).join(' ')).join('L')+'z',vd)+P('M'+Array.from({length:N},(_,i)=>pt(i/N,20,-1.57).join(' ')).join('L')+'z',ac);
if(e==5)m=C(50,50,26,vd)+L('M'+Array.from({length:40},(_,i)=>pt(i/40*2.6,5+i*.45).join(' ')).join('L'),ac,3.6);
if(e==6)m=P('M50 76C22 56 24 30 40 30Q48 30 50 38Q52 30 60 30C76 30 78 56 50 76z',ac)+C(50,50,8,vd);
return R(0,0,100,100,c)+G(`rotate(${k==3||k==1?0:a} 50 50)`,b)+m};
/* Materiale: 0 neînceput, 1 vinil, 2 argint, 3 aur, 4 platină, 5 diamant */
const MAT=[['#1b1b20','#3a3a42'],['#0c0c10','#8d8da0'],['#8a919c','#ffffff'],['#c48f18','#fff0b0'],['#7f9ab8','#ffffff'],['#8fb4e6','#ffffff']];
const wedge=(a,b,r,f,o)=>`<path d="M100 100L${(100+r*Math.cos(a)).toFixed(1)} ${(100+r*Math.sin(a)).toFixed(1)}A${r} ${r} 0 0 1 ${(100+r*Math.cos(b)).toFixed(1)} ${(100+r*Math.sin(b)).toFixed(1)}z" fill="${f}" fill-opacity="${o.toFixed(2)}"/>`;
const shine=l=>{const n=120,q=6.2832/n;let s='';for(let i=0;i<n;i++){const a=i/n*6.2832,m=(a+.55)%3.1416,p=Math.max(0,1-Math.abs(m-.75)/.62);
if(l==5)s+=wedge(a,a+q,98,`hsl(${Math.round(i*15)%360},90%,78%)`,.55);
if(l==4&&m>1.4&&m<2.1)s+=wedge(a,a+q,98,'#4d6f96',.3);
if(p>0)s+=wedge(a,a+q,98,MAT[l][1],p*(l<2?.55:l==5?.5:.8))}return s};
/* Stropii: fiecare album lasă o pată în culoarea artistului, cât de lung e albumul */
const splat=(items,seed)=>{const r=rng(seed);let o='',z='';items.forEach(([c,m])=>{const big=m>12,n=big?3+Math.round(m/9):1;const a=r()*6.2832;for(let i=0;i<n;i++){const t=a+(r()-.5)*(big?1.1:6.28),d=52+r()*44,w=big?3+r()*Math.min(9,m/8):1+r()*1.6,ln=w*(1.2+r()*2.2),x=100+d*Math.cos(t),y=100+d*Math.sin(t);o+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${ln.toFixed(1)}" ry="${w.toFixed(1)}" fill="${c}" transform="rotate(${(t*57.3).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`}
if(big)for(let i=0;i<4;i++){const t=a+(r()-.5)*2.2,d=50+r()*47,w=.5+r()*1.7;z+=`<circle cx="${(100+d*Math.cos(t)).toFixed(1)}" cy="${(100+d*Math.sin(t)).toFixed(1)}" r="${w.toFixed(1)}" fill="${c}"/>`}});return o+z};
let UID=0;
/* disc: SVG întreg, 200×200. l nivel, art desenul, f progres 0..1, big = etichetă cu text în jur, press = [stropi, culoare de bază, sămânță] */
const disc=({l=1,art='',f=1,k=.67,press=null,ring='',rot=0,sh=true})=>{const u='d'+UID++,R0=100*k,g0=97-(97-R0-2)*f;let gr='';
for(let r=96;r>R0+1;r-=k>.6?3.4:3)if(r>=g0)gr+=`<circle cx="100" cy="100" r="${r.toFixed(1)}" fill="none" stroke="#000" stroke-opacity="${l<2||press?.55:.34}" stroke-width=".9"/>`;
if(press&&press[0].length>900){const c=Math.ceil(press[0].length/900);press=[press[0].filter((_,i)=>i%c===0),press[1],press[2]];} // la mii de bife desenez o parte din stropi, altfel discul cântărește megabytes
const base=press?press[1]:MAT[l][0];
return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" aria-hidden="true"><defs><clipPath id="${u}"><circle cx="100" cy="100" r="98"/></clipPath><clipPath id="${u}l"><circle cx="50" cy="50" r="${ring?41:50}"/></clipPath></defs><g class="spin"${rot?` transform="rotate(${rot} 100 100)"`:''}><circle cx="100" cy="100" r="98" fill="${base}"/>${press?`<g clip-path="url(#${u})">${splat(press[0],press[2])}</g>`:''}${gr}</g>${sh==='use'?`<use href="#sh${press?1:l}"${press?' opacity=".5"':''}/>`:sh?`<g shape-rendering="crispEdges"${press?' opacity=".5"':''}>${shine(press?1:l)}</g>`:''}<circle cx="100" cy="100" r="98" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.2"/><g class="spin"${rot?` transform="rotate(${rot} 100 100)"`:''}><circle cx="100" cy="100" r="${R0+1}" fill="#000" fill-opacity=".35"/><g transform="translate(${100-R0} ${100-R0}) scale(${R0/50})">${ring?C(50,50,50,'#f7ead0'):''}<g clip-path="url(#${u}l)">${art}</g>${ring}${C(50,50,2.6,'#0d0d10','stroke="#000" stroke-opacity=".25" stroke-width="1.5"')}</g></g>${l==0&&!press?'<circle cx="100" cy="100" r="98" fill="#101014" fill-opacity=".62"/>':''}</svg>`};

/* ---------- regulile discurilor (aceleași pe site și pe carduri) ---------- */
const ZERO_PANA = '2026-12-31'; // ce e bifat până în ziua asta, sau fără dată, intră în Discul zero; după ea, fiecare lună are discul ei
/* Din bife fac „presele”: { zero: [...], '2027-01': [...] }, fiecare cu [culoare, minute, artist, id, ts], în ordinea bifării */
function prese(checks, get) {
  const o = { zero: [] };
  Object.keys(checks || {}).forEach(id => {
    const c = checks[id], it = c && c.done !== false && get(id); if (!it) return;
    const k = typeof c.date === 'string' && /^\d{4}-\d\d-\d\d$/.test(c.date) && c.date > ZERO_PANA ? c.date.slice(0, 7) : 'zero';
    (o[k] = o[k] || []).push([it.color, it.min || 3, it.a, id, c.ts || 0]);
  });
  for (const k in o) o[k].sort((x, y) => x[4] - y[4] || (x[3] < y[3] ? -1 : 1));
  return o;
}
// artiștii de pe un disc, de la cel mai ascultat; un proiect cântărește cât 4 single-uri
function topArt(L2) { const n = {}; L2.forEach(x => { n[x[2]] = (n[x[2]] || 0) + (x[1] > 12 ? 4 : 1); }); return Object.entries(n).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(x => x[0]); }
const BAZE = ['#0f3a4c', '#2a1030', '#101014', '#3a1a5c', '#10302a', '#3b1414', '#1b2450', '#2f2408'];
const bazaPresei = k => k === 'zero' ? BAZE[0] : BAZE[hsh('baza' + k) % BAZE.length];
const LUCIU = [0, 1, 2, 3, 4, 5].map(l => `<symbol id="sh${l}" viewBox="0 0 200 200" overflow="visible"><g shape-rendering="crispEdges">${shine(l)}</g></symbol>`).join('');
/* Trasee: liste scurte, cu un disc de aur la capăt. [id, română, engleză, descriere, descriere în engleză, culoare, proiecte] */
const TRASEE = [
  ['baza', 'Baza', 'The Foundations', 'Șase albume din care se trage aproape tot ce asculți azi.', 'Six albums that almost everything you play today comes from.', '#ffb13d', ['dr-dre-p-album-the-chronic-1992', 'snoop-dogg-p-album-doggystyle-1993', 'nas-p-album-illmatic-1994', '2pac-p-album-all-eyez-on-me-1996', 'jay-z-p-album-the-blueprint-2001', 'eminem-p-album-the-marshall-mathers-lp-2001']],
  ['trap', 'De unde vine trapul', 'Where Trap Comes From', 'Din Atlanta anilor 2000 până la Migos.', 'From 2000s Atlanta all the way to Migos.', '#7ee08a', ['ti-p-album-trap-muzik-2003', 'jeezy-p-album-let-s-get-it-thug-motivation-101-2005', 'gucci-mane-p-album-the-state-vs-radric-davis-2009', 'future-p-album-ds2-2015', 'young-thug-p-mixtape-barter-6-2015', 'migos-p-album-culture-2017']],
  ['rage', 'Rage', 'Rage', 'De la Die Lit la gălăgia de acum.', 'From Die Lit to the noise of today.', '#ff4d5e', ['playboi-carti-p-album-die-lit-2018', 'playboi-carti-p-album-whole-lotta-red-2020', 'yeat-p-album-2-alive-2022', 'destroy-lonely-p-album-if-looks-could-kill-2023', 'ken-carson-p-album-a-great-chaos-2023', 'osamason-p-album-jump-out-2025']],
  ['povesti', 'Albume care spun o poveste', 'Albums That Tell a Story', 'Se ascultă cap-coadă, în ordine, fără shuffle.', 'Front to back, in order, no shuffle.', '#5fd4ff', ['kendrick-lamar-p-album-good-kid-m-a-a-d-city-2012', 'childish-gambino-p-album-because-the-internet-2013', 'j-cole-p-album-2014-forest-hills-drive-2014', 'tyler-the-creator-p-album-igor-2019', 'jid-p-album-the-forever-story-2022']],
  ['noapte', 'Pentru noapte', 'For the Night', 'Lente, triste, bune pe întuneric.', 'Slow, sad, better in the dark.', '#8f7bff', ['kanye-west-p-album-808s-heartbreak-2008', 'kid-cudi-p-album-man-on-the-moon-the-end-of-day-2009', 'lil-uzi-vert-p-album-luv-is-rage-2-2017', 'juice-wrld-p-album-goodbye-good-riddance-2018', 'mac-miller-p-album-swimming-2018']],
  ['scurte', 'Sub 25 de minute', 'Under 25 Minutes', 'Cinci proiecte care încap într-un drum cu autobuzul.', 'Five projects that fit into one bus ride.', '#ffd84c', ['pusha-t-p-album-daytona-2018', 'kanye-west-p-collab-kids-see-ghosts-2018', 'ian-p-mixtape-valedictorian-2024', 'esdeekid-p-album-rebel-2025', 'yeat-p-ep-cocoon-2026']],
  ['cd', 'Era CD-ului', 'The CD Era', 'Ce se auzea din fiecare mașină între 2000 și 2008.', 'What every car was playing between 2000 and 2008.', '#ff9a3c', ['nelly-p-album-country-grammar-2000', 'eminem-p-album-the-eminem-show-2002', '50-cent-p-album-get-rich-or-die-tryin-2003', 'ludacris-p-album-chicken-n-beer-2003', 'kanye-west-p-album-graduation-2007', 'lil-wayne-p-album-tha-carter-iii-2008']],
  ['doi', 'Doi pe un album', 'Two on One Album', 'Șase albume făcute în doi.', 'Six albums made by two.', '#ff6fb5', ['jay-z-p-collab-watch-the-throne-2011', 'future-p-collab-what-a-time-to-be-alive-2015', '21-savage-p-collab-without-warning-2017', 'lil-baby-p-collab-drip-harder-2018', 'drake-p-collab-her-loss-2022', 'future-p-collab-we-don-t-trust-you-2024']]
];
W.LadaDisc = { disc, own, ART, LUCIU, mix, prese, topArt, bazaPresei, ZERO_PANA, eticheta: C, TRASEE };
})(typeof window === 'undefined' ? globalThis : window);
