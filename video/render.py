import subprocess, pathlib, tempfile, math
from PIL import Image, ImageOps, ImageDraw, ImageFont
ROOT=pathlib.Path(__file__).resolve().parent.parent
OUT=ROOT/'video'/'output'; OUT.mkdir(exist_ok=True)
W,H=1080,1920
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
def run(*args): subprocess.run(args,check=True)
scenes=[('assets/vitrine.jpg','Le Cocon','Pont-l’Évêque'),*[(f'{i:02}.jpg', ['Prenez du temps pour vous','Un instant de douceur','Votre parenthèse bien-être'][min((i-1)//4,2)],'') for i in range(1,13)],('assets/cadeau.jpg','Offrez un moment de détente','Cartes cadeaux'),('assets/logo-le-cocon.png','lecocon14.com','Réservation sur Planity')]
with tempfile.TemporaryDirectory() as tmp:
 p=pathlib.Path(tmp); clips=[]
 for i,(name,title,sub) in enumerate(scenes):
  im=Image.open(ROOT/name).convert('RGBA')
  bg=Image.new('RGB',(W,H),(38,34,31))
  photo=ImageOps.contain(im,(W-80,1400))
  bg.paste(photo,((W-photo.width)//2,(H-photo.height)//2-90),photo)
  d=ImageDraw.Draw(bg)
  for txt,y,size in [(title,1570,48),(sub,1650,36)]:
   f=ImageFont.truetype(font,size)
   while d.textlength(txt,font=f)>W-90:
    size-=2; f=ImageFont.truetype(font,size)
   d.text((W//2,y),txt,font=f,fill=(235,214,174),anchor='mm')
  img=p/f'{i}.png'; bg.save(img)
  clip=p/f'{i}.mp4'
  run('ffmpeg','-loglevel','error','-y','-loop','1','-i',str(img),'-vf','scale=2160:3840,zoompan=z=1+0.00045*on:x=iw/2-iw/zoom/2:y=ih/2-ih/zoom/2:d=75:s=1080x1920:fps=25,fade=t=in:st=0:d=0.3,fade=t=out:st=2.7:d=0.3','-t','3','-c:v','libx264','-preset','fast','-pix_fmt','yuv420p','-threads','2',str(clip))
  clips.append(clip)
 listing=p/'concat.txt'; listing.write_text(''.join("file '"+str(c)+"'\n" for c in clips))
 run('ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',str(listing),'-c','copy','-movflags','+faststart',str(OUT/'le-cocon.mp4'))
