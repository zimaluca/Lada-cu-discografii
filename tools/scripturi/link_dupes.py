# Leaga acelasi proiect/single aparut la mai multi artisti (colaborari): seteaza 'g' = id-ul canonic
import json,re,collections,unicodedata,sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import date_lada
d=date_lada.load()
def nt(s):
    s=unicodedata.normalize('NFKD',s.lower()); s=''.join(c for c in s if not unicodedata.combining(c))
    s=re.sub(r'\((feat|with|ft)[^)]*\)|\[(feat|with)[^\]]*\]','',s); return re.sub(r'[^a-z0-9]','',s)
def arts(s):
    s=unicodedata.normalize('NFKD',(s or '').lower()); s=''.join(c for c in s if not unicodedata.combining(c))
    return {re.sub(r'[^a-z0-9$]','',x) for x in re.split(r',|&|\band\b|\bfeat\.?|\bwith\b|\(|\)',s) if x.strip()}
par={}
def find(x):
    while par.setdefault(x,x)!=x: par[x]=par[par[x]]; x=par[x]
    return x
def uni(a,b):
    ra,rb=find(a),find(b)
    if ra!=rb: par[rb]=ra  # primul ramane canonic
order=[]; info={}
# bifele userilor stau pe id-ul canonic, deci el nu are voie sa se schimbe cand apare o piesa noua la alt artist
canonice={p['g'] for a in d['artists'] for p in a['projects']+a['singles']+a['features'] if p.get('g')}
try:
    import subprocess
    r=subprocess.run(['git','show','HEAD:tools/date/lada.json'],cwd=os.path.dirname(os.path.abspath(date_lada.MASTER)),capture_output=True)
    vechi={p['id'] for a in json.loads(r.stdout)['artists'] for p in a['projects']+a['singles']+a['features'] if 'id' in p}
except Exception: vechi=set()
for a in d['artists']:
    for p in a['projects']+a['singles']+a['features']:
        p.pop('g',None)
for a in d['artists']:
    for kind in ('projects','singles','features'):
        for p in a[kind]:
            if 'id' not in p: continue
            order.append(p['id']); find(p['id'])
            info[p['id']]=(a['key'],a['name'],kind,p)
# proiecte: acelasi album Spotify la artisti diferiti
by=collections.defaultdict(list)
for i in order:
    k,n,kind,p=info[i]
    if kind=='projects' and p.get('sp'): by[p['sp']].append(i)
for L in by.values():
    for x in L[1:]:
        if info[x][0]!=info[L[0]][0]: uni(L[0],x)
# single-uri si featuring-uri: acelasi titlu+an, artisti compatibili
by=collections.defaultdict(list)
for i in order:
    k,n,kind,p=info[i]
    if kind!='projects': by[(nt(p['t']),p.get('y'))].append(i)
def compat(x,y):
    kx,nx,cx,px=info[x]; ky,ny,cy,py=info[y]
    if cx=='singles' and cy=='singles': return kx!=ky
    if cx=='singles': kx,nx,cx,px,ky,ny,cy,py=ky,ny,cy,py,kx,nx,cx,px
    if cy=='singles': return bool(arts(ny)&arts(px.get('lead')))
    return bool(arts(px.get('lead'))&arts(py.get('lead')))
for L in by.values():
    for i in range(len(L)):
        for j in range(i+1,len(L)):
            if compat(L[i],L[j]): uni(L[i],L[j])
# aceeasi piesa cu titlu/credit scris diferit; pana acum le lega o intrare ascunsa, stearsa intre timp
for x,y in [('future-s-dum-dumb-and-dumber-2025','young-thug-f-dum-dumb-and-dumber-with-young-thug-future-2025-lil-baby'),
            ('swae-lee-s-calling-spider-man-across-the-spider-verse-metro-boomin-swae-lee-nav-feat-a-boogie-wit-da-hoodie-2023','a-boogie-f-calling-spider-man-across-the-spider-verse-metro-boomin-swae-lee-nav-feat-a-boogie-wit-da-hoodie-2023-metro-boomin'),
            ('quavo-s-why-not-2026','quavo-f-why-not-feat-quavo-loe-shimmy-2026-offset'),
            ('travis-scott-f-nee-nah-2024-21-savage','metro-boomin-s-nee-nah-2024')]:
    if x in info and y in info: uni(x,y)
groups=collections.defaultdict(list)
for i in order: groups[find(i)].append(i)
n=0
for root,L in groups.items():
    if len(L)<2: continue
    canon=next((x for x in L if x in canonice),None) or next((x for x in L if x in vechi),L[0])
    for x in L:
        if x!=canon: info[x][3]['g']=canon; n+=1
    if '-v' in sys.argv: print([f"{info[x][0]}:{info[x][3]['t']}" for x in L])
date_lada.save(d)
print('legate',n,'grupuri',sum(1 for L in groups.values() if len(L)>1))
