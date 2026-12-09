import os
os.makedirs(os.path.join(os.path.dirname(os.path.abspath(__file__)),'fonts'),exist_ok=True)
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import sys
from fontTools.ttLib import TTFont, newTable
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools import subset
from fontTools.varLib import instancer
UNI="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
def otf2ttf(f):
    gs=f.getGlyphSet(); order=f.getGlyphOrder(); glyf={}
    for n in order:
        p=TTGlyphPen(gs); gs[n].draw(Cu2QuPen(p,1.0,reverse_direction=True)); glyf[n]=p.glyph()
    f["loca"]=newTable("loca"); g=f["glyf"]=newTable("glyf"); g.glyphOrder=order; g.glyphs=glyf
    del f["CFF "]
    if "VORG" in f: del f["VORG"]
    f["maxp"]=newTable("maxp"); m=f["maxp"]; m.tableVersion=0x00010000
    for a in "maxZones maxTwilightPoints maxStorage maxFunctionDefs maxInstructionDefs maxStackElements maxSizeOfInstructions maxComponentElements".split(): setattr(m,a,0)
    m.maxZones=1
    f["head"].glyphDataFormat=0
    for n in order: glyf[n].recalcBounds(g)
    f["post"].formatType=2.0; f["post"].extraNames=[]; f["post"].mapping={}; f["post"].glyphOrder=order
    f.sfntVersion="\x00\x01\x00\x00"
    m.numGlyphs=len(order); m.recalc(f)
def sub(f,out):
    o=subset.Options(); o.layout_features=['*']; o.name_IDs=['*']; o.notdef_outline=True
    s=subset.Subsetter(o); s.populate(unicodes=subset.parse_unicodes(UNI)); s.subset(f)
    f.flavor=None; f.save(out+'.ttf'); f.flavor='woff'; f.save(out+'.woff')
for w,n in [(300,'Light'),(400,'Regular'),(500,'Medium'),(600,'SemiBold'),(700,'Bold')]:
    f=TTFont(f'/usr/share/fonts/opentype/inter/Inter-{n}.otf'); otf2ttf(f); sub(f,f'fonts/inter-latin-{w}-normal')
for w in [300,400,500,700]:
    f=TTFont('/usr/share/fonts/truetype/google-fonts/ofl/roboto/Roboto[wdth,wght].ttf')
    f=instancer.instantiateVariableFont(f,{'wght':w,'wdth':100}); sub(f,f'fonts/roboto-latin-{w}-normal')
# Foto de prueba (reemplaza la de Unsplash del CV de ejemplo)
from PIL import Image, ImageDraw
im=Image.new('RGB',(400,400),(180,140,110));d=ImageDraw.Draw(im);d.ellipse((120,60,280,240),fill=(230,190,160));d.rectangle((80,250,320,400),fill=(40,60,120));im.save('photo.jpg',quality=90)
