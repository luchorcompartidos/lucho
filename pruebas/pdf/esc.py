import unicodedata,sys
def esc(s):
    out=[]
    for c in s:
        cat=unicodedata.category(c)
        if ord(c)>0x7F and (cat in ('Cf','Mn','Co','Zs','Cc','Zl','Zp') or 0xE000<=ord(c)<=0xF8FF):
            out.append('\\u%04X'%ord(c))
        else: out.append(c)
    return ''.join(out)
for p in sys.argv[1:]:
    s=open(p,encoding='utf-8').read();open(p,'w',encoding='utf-8').write(esc(s))
