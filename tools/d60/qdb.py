import re,json
R='/home/user/questie/questiedb/'
def parse_db(path):
    s=open(path,encoding='utf-8',errors='ignore').read();out={}
    keys={int(b):a for a,b in re.findall(r"(?m)^    \['(\w+)'\]\s*=\s*(\d+),",re.search(r'QuestieDB\.\w+Keys = \{(.*?)\n\}',s,re.S)[1])}
    for m in re.finditer(r"^\[(\d+)\]\s*=\s*\{(.*)\},?\s*$",s,re.M):
        out[int(m[1])]={keys[i+1]:lua(p) for i,p in enumerate(split(m[2])) if i+1 in keys and p.strip()!='nil'}
    return out
def split(b):
    P=[];d=0;c='';q=None;e=False
    for ch in b:
        if q:
            c+=ch
            if e:e=False
            elif ch=='\\':e=True
            elif ch==q:q=None
            continue
        if ch in '"\'':q=ch
        elif ch=='{':d+=1
        elif ch=='}':d-=1
        elif ch==',' and d==0:P.append(c);c='';continue
        c+=ch
    if c.strip():P.append(c)
    return P
def lua(p):
    p=p.strip()
    if p in('nil',''):return None
    if p in('true','false'):return p=='true'
    if p[0] in '"\'':return re.sub(r'\\(.)',r'\1',p[1:-1])
    if p[0]=='{' and p.endswith('}'):
        L=[];D={}
        for x in split(p[1:-1]):
            m=re.match(r'^\s*\[([^\]]+)\]\s*=(.*)$',x,re.S)
            if m:D[m[1].strip('"\' ')]=lua(m[2])
            else:L.append(lua(x))
        return D if D and not L else L
    try:return int(p)
    except:
        try:return float(p)
        except:return p
def corr(path,B):
    cur=None;n=0
    for line in open(path,encoding='utf-8',errors='ignore'):
        m=re.match(r'^        \[(\d+)\] = \{',line)
        if m:cur=int(m[1]);B.setdefault(cur,{});n+=1;continue
        m=re.match(r'^            \[\w+Keys\.(\w+)\]\s*=\s*(.*?),?\s*(--.*)?$',line)
        if m and cur is not None:
            k,v=m[1],lua(m[2].rstrip(', '))
            if k.endswith('_add'):
                k=k[:-4]
                if isinstance(v,list):
                    o=B[cur].get(k) or []
                    B[cur][k]=(o if isinstance(o,list) else [])+[x for x in v if x not in (o or [])]
            else:B[cur][k]=v
    return B
def load():
    o={}
    for k,K in(('item','Item'),('npc','Npc'),('quest','Quest'),('object','Object')):
        b=parse_db(R+'data/Forever/forever%sDB.lua'%K)
        corr(R+'src/corrections/Forever/generated/foreverBase%s.lua'%K,b)
        o[k]=b
    corr(R+'src/corrections/Forever/traces/foreverItemTraces.lua',o['item'])
    corr(R+'src/corrections/Forever/foreverQuestFixes.lua',o['quest'])
    return o
if __name__=='__main__':
    import pickle
    d=load();pickle.dump(d,open('q.pkl','wb'));print({k:len(v) for k,v in d.items()})
    print(d['item'][280020],d['npc'].get(261812),d['quest'].get(94982),d['quest'].get(8272),sep='\n')
