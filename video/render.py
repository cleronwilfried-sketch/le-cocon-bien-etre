import pathlib, subprocess, tempfile, math, wave, array, random
from PIL import Image, ImageOps, ImageDraw, ImageFont, ImageEnhance
ROOT=pathlib.Path(__file__).resolve().parent.parent
OUT=ROOT/'video/output'; OUT.mkdir(exist_ok=True)
W,H=1080,1920
def run(*a): subprocess.run(a,check=True)
serif='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
sans='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
scenes=[
(None,'Et si le temps','vous appartenait ?',5),
('assets/head-spa.webp','L’eau.','HEAD SPA',6),
('assets/massage-bien-etre.webp','Le toucher.','MASSAGES BIEN-ÊTRE',6),
('assets/massage-pierres-chaudes.webp','La chaleur.','PIERRES CHAUDES',5),
('assets/reflexologie-plantaire.webp','L’équilibre.','RÉFLEXOLOGIE',5),
('assets/lieu.jpg','Votre parenthèse.','PONT-L’ÉVÊQUE',5),
('assets/cadeau.jpg','Offrez du temps.','CARTES CADEAUX',5),
(None,'Le luxe de prendre','du temps pour soi.',8)]
with tempfile.TemporaryDirectory() as tmp:
 p=pathlib.Path(tmp); clips=[]
 for i,(name,title,sub,dur) in enumerate(scenes):
  bg=Image.new('RGB',(W,H),(17,16,15))
  if name:
   im=ImageOps.fit(Image.open(ROOT/name).convert('RGB'),(W,H),centering=(.5,.43))
   im=ImageEnhance.Color(im).enhance(.72); im=ImageEnhance.Contrast(im).enhance(1.06)
   bg=im
  shade=Image.new('RGBA',(W,H)); dr=ImageDraw.Draw(shade)
  for y in range(H):
   a=int(35+180*(abs(y-H*.40)/H)**1.4) if name else 0
   dr.line((0,y,W,y),fill=(12,10,9,a))
  bg=Image.alpha_composite(bg.convert('RGBA'),shade)
  img=p/f'bg{i}.png'; bg.convert('RGB').save(img)
  overlay=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(overlay)
  gold=(224,199,157,255); ivory=(250,244,232,255)
  def label(t,y,size,face,color):
   f=ImageFont.truetype(face,size)
   while d.textlength(t,font=f)>W-120:
    size-=2; f=ImageFont.truetype(face,size)
   d.text((W/2,y),t,font=f,fill=color,anchor='mm')
  if i==7:
   logo=ImageOps.contain(Image.open(ROOT/'assets/logo-le-cocon.png').convert('RGBA'),(620,380))
   overlay.alpha_composite(logo,((W-logo.width)//2,430))
   label(title,1010,66,serif,ivory); label(sub,1100,66,serif,ivory)
   label('lecocon14.com',1450,43,sans,gold); label('Réservation sur Planity',1520,32,sans,ivory)
  else:
   y=850 if i==0 else 1350
   label(title,y,83,serif,ivory); label(sub,y+110,43 if i==0 else 28,serif if i==0 else sans,gold)
   d.line((470,y+175,610,y+175),fill=gold,width=2)
  ov=p/f'ov{i}.png'; overlay.save(ov)
  clip=p/f'{i}.mp4'
  filt=f"[0:v]scale=2160:3840,zoompan=z='1.025+0.00035*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={dur*25}:s=1080x1920:fps=25[b];[1:v]format=rgba,fade=t=in:st=0.5:d=1:alpha=1[t];[b][t]overlay,fade=t=in:st=0:d=0.55,fade=t=out:st={dur-.55}:d=0.55"
  run('ffmpeg','-loglevel','error','-y','-loop','1','-i',str(img),'-loop','1','-framerate','25','-i',str(ov),'-filter_complex_threads','2','-filter_complex',filt,'-t',str(dur),'-c:v','libx264','-preset','fast','-pix_fmt','yuv420p','-threads','2',str(clip))
  clips.append(clip)
 listing=p/'concat.txt'; listing.write_text(''.join("file '"+str(c)+"'\n" for c in clips))
 silent=p/'silent.mp4'; run('ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',str(listing),'-c','copy',str(silent))
 # Original synthesized ambient score, no third-party music.
 rate=22050; rng=random.Random(4); samples=array.array('h')
 chords=[(130.81,164.81,196),(110,130.81,164.81),(87.31,130.81,174.61),(98,146.83,196)]
 for n in range(rate*45):
  t=n/rate; k=int(t/6)%4; u=t%6; env=math.sin(math.pi*u/6)**.7
  val=sum(math.sin(2*math.pi*f*t+.13*math.sin(t*.6))+.15*math.sin(4*math.pi*f*t) for f in chords[k])*env*.055
  val+=.008*rng.uniform(-1,1); val*=min(1,t/2,(45-t)/3)
  samples.append(int(val*32767))
 music=p/'music.wav'
 with wave.open(str(music),'wb') as w: w.setparams((1,2,rate,0,'NONE','not compressed')); w.writeframes(samples.tobytes())
 run('ffmpeg','-loglevel','error','-y','-i',str(silent),'-i',str(music),'-c:v','copy','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart',str(OUT/'le-cocon.mp4'))
