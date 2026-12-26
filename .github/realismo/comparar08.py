from PIL import Image,ImageDraw,ImageChops,ImageStat
from pathlib import Path
import json,os,sys
os.chdir(Path(__file__).parent)
ids=sys.argv[1:]
hoja=Image.new('RGB',(1200,len(ids)*324),'#201e1a')
g=ImageDraw.Draw(hoja)
for j,id in enumerate(ids):
    rutas=[s+'08-'+id for s in ('base','volumen','masas')]
    obras=[Image.open(r+'.png').convert('RGB') for r in rutas]
    assert len(set(a.size for a in obras))==1
    def media(a,b):
        return round(sum(ImageStat.Stat(ImageChops.difference(a,b)).mean)/3,2)
    tam=(200,round(200*obras[0].height/obras[0].width))
    datos=[json.loads(Path(r+'.json').read_text()) for r in rutas]
    print(id,[d['n'] for d in datos], [media(obras[0].resize(tam),b.resize(tam)) for b in obras[1:]],datos[-1])
    for k,im in enumerate(obras):
        im.thumbnail((394,286),Image.Resampling.LANCZOS)
        hoja.paste(im,(k*400+(400-im.width)//2,j*324+28))
        g.text((k*400+10,j*324+8),['03 Relieve','08A Gesto','08B Luz y gesto'][k]+'   /   '+id+'   '+str(datos[k]['n']),fill='#e7caa0')
hoja.save('comparacion08-'+ids[0]+'.png')
