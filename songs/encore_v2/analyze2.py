import sys,json,numpy as np,soundfile as sf,librosa
from scipy.signal import resample_poly
D='/tmp/claude-0/s/231147824253/scratchpad/encore2/';i=sys.argv[1]
x,_=sf.read(D+f'take{i}.wav');x=resample_poly(x,147,160);v,sr=sf.read(D+f'voc{i}.wav');n=min(len(x),len(v));x,v=x[:n],v[:n]
b=(x-v).mean(1).astype('float32');vm=v.mean(1).astype('float32');hop=256
on=librosa.onset.onset_strength(y=b,sr=sr,hop_length=hop);on=on/on.max();t=np.arange(len(on))*hop/sr
best=(-1,)
for bpm in np.arange(130,150.01,.05):
  p=60/bpm;z=(on*np.exp(-2j*np.pi*t/p)).sum()+.0;s=abs(z)
  if s>best[0]:best=(s,bpm,(np.angle(z.conjugate())/(2*np.pi)%1)*p)
_,bpm,off=best;p=60/bpm;print('bpm',round(bpm,2),'offset',round(off,3))
s=int(20*sr/hop)
print('phase drift ms per 20s',[round(((np.angle((on[k:k+s]*np.exp(-2j*np.pi*(t[k:k+s]-off)/p)).sum().conjugate())/(2*np.pi))*p*1000)) for k in range(0,len(on)-s//2,s)])
C=librosa.feature.chroma_cqt(y=librosa.effects.harmonic(b),sr=sr,hop_length=512);cv=librosa.feature.chroma_cqt(y=vm,sr=sr,hop_length=512)
lo=librosa.feature.chroma_cqt(y=b,sr=sr,hop_length=512,fmin=librosa.note_to_hz('C1'),n_octaves=3)
nb=int((n/sr-off)/p);fr=lambda k:int((off+k*p)*sr/512)
low=librosa.feature.rms(y=librosa.resample(librosa.effects.percussive(b),orig_sr=sr,target_sr=400).astype('float32'),frame_length=32,hop_length=8)[0]
bc=np.array([C[:,fr(k):fr(k+1)].mean(1) for k in range(nb)]);ch=np.r_[0,np.linalg.norm(np.diff(bc,axis=0),axis=1)]
down=[ch[k::4].mean() for k in range(4)];kick=[np.mean([low[int((off+j*p)*50):int((off+j*p)*50)+5].max(initial=0) for j in range(k,nb,4)]) for k in range(4)]
print('chord change by beat phase',np.round(down,3),'low hit',np.round(kick,4));d=int(np.argmax(down))
N='C C# D D# E F F# G G# A A# B'.split();out=[]
Tm={}
for r in range(12):
  for q,iv in(('',(0,4,7)),('m',(0,3,7))):
    a=np.zeros(12);a[[(r+k)%12 for k in iv]]=1;Tm[N[r]+q]=(a/np.linalg.norm(a),r)
for k in range(d-4 if d else 0,nb,2):
  if k<0:continue
  z=C[:,fr(k):fr(k+2)].mean(1)+.25*cv[:,fr(k):fr(k+2)].mean(1);l=lo[:,fr(k):fr(k+2)].mean(1);z/=np.linalg.norm(z)+1e-9;l/=np.linalg.norm(l)+1e-9
  sc=sorted(((z@a+.35*l[r],m) for m,(a,r) in Tm.items()),reverse=True);out.append((k,sc[0][1],round(float(sc[0][0]-sc[1][0]),2),sc[1][1]))
db=lambda y,a,e:round(float(10*np.log10((y[int(a*sr):int(e*sr)]**2).mean()+1e-12)))
g=[o for o in out if o[0]>=d]
for q in range(0,len(g),2):
  k=g[q][0];a=off+k*p;print('bar',q//2+1,round(a,2),' '.join(f'{o[1]}({o[2]};{o[3]})' for o in g[q:q+2]),'band',db(b,a,a+4*p),'voc',db(vm,a,a+4*p))
json.dump(dict(bpm=float(bpm),off=float(off),down=d,half=[(o[0]-d,o[1]) for o in g]),open(D+f'an{i}.json','w'))
