import numpy as np,soundfile as sf,librosa
from scipy.signal import resample_poly,butter,sosfiltfilt,fftconvolve
from scipy.ndimage import maximum_filter1d,uniform_filter1d
D='/tmp/claude-0/s/231147824253/scratchpad/encore2/';S=44100;BAR=60/144.95*4;T0=1.0596
v,s=sf.read(D+'voc1.wav');assert s==S
x,s0=sf.read(D+'take1.wav');x=resample_poly(x,147,160)
db=lambda a:float(10*np.log10((a**2).mean()+1e-12))
def ld(k):
  a,r=sf.read(D+f's_{k}.wav',always_2d=True)
  if a.shape[1]==1:a=np.repeat(a,2,1)
  if r!=S:
    from math import gcd;g=gcd(S,r);a=resample_poly(a,S//g,r//g)
  return a
st={k:ld(k) for k in('drums','bass','gtrL','gtrR','lead','keys')}
n=int((T0+57*BAR+1.5)*S)
fit=lambda a:np.pad(a[:n],((0,max(0,n-len(a))),(0,0)))
seg=lambda a,b0,b1:a[int((T0+(b0-1)*BAR)*S):int((T0+b1*BAR)*S)]
m=n
om=min(len(x),len(v));ob=(x[:om]-v[:om]).mean(1).astype('float32')
on=lambda y:librosa.onset.onset_strength(y=y.astype('float32'),sr=S,hop_length=128)
def lag(y):
  a,b=on(seg(ob[:,None],17,24)[:,0]),on(seg(y,17,24).mean(1));L=min(len(a),len(b));a=a[:L]-a[:L].mean();b=b[:L]-b[:L].mean()
  r=range(-40,41);c=[float((a[max(0,k):L+min(0,k)]*b[max(0,-k):L-max(0,k)]).sum()) for k in r];return r[int(np.argmax(c))]*128/S
shift=T0-BAR
place=lambda a,sh:fit(a[int(-sh*S):] if sh<0 else np.pad(a,((int(sh*S),0),(0,0))))
l=lag(place(st['drums'],shift));print('lag ms before',round(l*1000,1))
if abs(l)<.06:shift+=l
st={k:place(a,shift) for k,a in st.items()};print('lag ms after',round(lag(st['drums'])*1000,1))
hp=lambda a,f:sosfiltfilt(butter(2,f,'hp',fs=S,output='sos'),a,axis=0)
bp=lambda a,f,g:sosfiltfilt(butter(1,(f,g),'bp',fs=S,output='sos'),a,axis=0)
v=fit(hp(v,90));e=np.sqrt(uniform_filter1d((v**2).mean(1),int(.02*S))+1e-12)
ref=10**(-20/20);g=np.minimum(3,np.maximum(e/ref,.05)**-.4);g[e<10**(-45/20)]=.5
g=uniform_filter1d(g,int(.05*S));v=v*g[:,None];v+=.18*bp(v,3000,9000)
ir=np.random.default_rng(1).normal(size=(int(1.4*S),2))*np.exp(-np.arange(int(1.4*S))/S*5)[:,None];ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(hp(v,250)[:,c],ir[:,c])[:n] for c in(0,1)],1);v=v+.13*wet
v*=10**((-15.5-db(seg(v,17,24)))/20)
st['gtr']=st.pop('gtrL');g2=st.pop('gtrR');lead=st.pop('lead')
st['gtr']=st['gtr']/np.sqrt((seg(st['gtr'],17,24)**2).mean())+g2/np.sqrt((seg(g2,17,24)**2).mean())
tg={'drums':-19.5,'bass':-22.5,'gtr':-21,'keys':-26}
st['gtr']=hp(st['gtr'],90);st['keys']=hp(st['keys'],80)
for k in st:st[k]=st[k]*10**((tg[k]-db(seg(st[k],17,24)))/20)
lead=hp(lead,150);lead*=10**((-20.5-db(seg(lead,25,32)))/20)
duck=1-.22*uniform_filter1d((e>10**(-35/20)).astype(float),int(.15*S));mus=st['gtr']+st['keys'];mus-=0.25*bp(mus,1500,4500)*(1-duck)[:,None]/.22
band=lead+st['drums']+st['bass']+mus*duck[:,None]
y=v+band
# quiet verses: lift the thin accompaniment so it is audible under the voice
y=y*10**(4.5/20)
pk=maximum_filter1d(abs(y).max(1),int(.006*S));gr=np.minimum(1,.89/np.maximum(pk,1e-6));gr=uniform_filter1d(gr,int(.004*S));y*=gr[:,None];y=np.clip(y,-.95,.95)
f=int(1.5*S);y[-f:]*=np.linspace(1,0,f)[:,None]
sf.write(D+'encore2_oscilla_band_ace_vocal.wav',y,S);sf.write(D+'encore2_oscilla_band_ace_vocal.mp3',y,S,format='MP3')
print('sec',round(n/S,1),'peak',round(abs(y).max(),3),'limiter min dB',round(20*np.log10(gr.min()),1),'% limited>3dB',round(100*(gr<.707).mean(),1))
for nm,a,b in(('intro',1,2),('verse1',3,12),('pre',13,16),('chorus1',17,24),('solo',25,32),('verse2',33,40),('final',41,48),('outro',49,56)):print(nm,'mix',round(db(seg(y,a,b)),1),'voc-band',round(db(seg(v,a,b))-db(seg(band,a,b)),1),{k:round(db(seg(q,a,b))) for k,q in st.items()})
# harmony check: our band versus the original accompaniment
h=(st['bass']+st['gtr']+st['keys']).mean(1).astype('float32');C=[librosa.feature.chroma_cqt(y=q.astype('float32'),sr=S,hop_length=1024) for q in(h,librosa.effects.harmonic(ob))]
F=lambda b:int((T0+(b-1)*BAR)*S/1024);c=lambda i,b:(lambda z:z/np.linalg.norm(z))(C[i][:,F(b):F(b+1)].mean(1)-C[i].mean(1)*0)
M=[float(c(0,b)@c(1,b)) for b in range(3,57)];W=[float(c(0,b)@c(1,(b+6)%54+3)) for b in range(3,57)]
print('chroma match mean',round(np.mean(M),3),'shifted control',round(np.mean(W),3),'low bars',[(b+3,round(q,2)) for b,q in enumerate(M) if q<.7])
