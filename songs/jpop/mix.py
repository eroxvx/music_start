import numpy as np,soundfile as sf,librosa
J='/tmp/claude-0/s/231147824253/scratchpad/jpop/'
b,_=sf.read(J+'backing.wav');v,_=sf.read(J+'vocals.wav');c,sr=sf.read(J+'jpop_ai_1.0.wav')
from scipy.signal import resample_poly
c=resample_poly(c,147,160);sr=44100;n=min(map(len,(b,v,c)));b,v,c=b[:n],v[:n],c[:n]
hop=256;on=lambda x:librosa.onset.onset_strength(y=x.mean(1).astype('float32'),sr=sr,hop_length=hop)
B,I=on(b),on(c-v);M=int(.3*sr/hop)
def lag(a,d):
  a=a-a.mean();d=d-d.mean();k=range(-M,M+1);r=[(a[M:-M]*np.roll(d,-j)[M:-M]).sum() for j in k];r=np.array(r)/(a.std()*d.std()*len(a)+1e-9);j=int(r.argmax());return round((j-M)*hop/sr*1000),round(float(r[j]),2)
g,gc=lag(B,I);print('global lag ms (AI band later = +)',g,'corr',gc)
s=int(10*sr/hop);print('per 10s',[lag(B[i:i+s],I[i:i+s]) for i in range(0,len(B)-s+1,s)])
print('AI tempo',librosa.beat.beat_track(onset_envelope=I,sr=sr,hop_length=hop,start_bpm=150)[0])
sh=int(g*sr/1000) if gc>.2 else 0
v=np.roll(v,-sh,0)
if sh>0:v[-sh:]=0
elif sh<0:v[:-sh]=0
r=lambda x:np.sqrt((x**2).mean())
e=np.sqrt(np.convolve((v**2).mean(1),np.ones(4410)/4410,'same'));act=e>e.max()*.08
print('vocal active %',round(100*act.mean(),1),'per section intro/verse/pre/chorus/outro',[round(100*act[int(x*sr):int(y*sr)].mean()) for x,y in((0,6.4),(6.4,19.2),(19.2,25.6),(25.6,51.2),(51.2,57))])
from scipy.signal import butter,sosfiltfilt
lo=sosfiltfilt(butter(2,180,fs=sr,output='sos'),b,axis=0);b=b-lo*.6
v*=r(b[act])/r(v[act])*10**(1.5/20)
m=b+v;m=np.tanh(m/abs(m).max()*1.5)/np.tanh(1.5)*.89
sf.write(J+'jpop_oscilla_band_ai_vocal.mp3',m,sr,format='MP3');sf.write(J+'jpop_ai_full.mp3',c,sr,format='MP3')
ch=lambda x:librosa.feature.chroma_stft(y=x.mean(1).astype('float32'),sr=sr)
V,K=ch(v),ch(b);nz=lambda a:a/(np.linalg.norm(a,axis=0)+1e-9);fr=librosa.feature.rms(y=v.mean(1).astype('float32'))[0];ok=fr>fr.max()*.1
f=lambda t:(np.roll(nz(V),t,0)*nz(K))[:,ok].sum(0).mean().round(3);print('vocal/backing harmony by transpose 0..11',[f(t) for t in range(12)])
for k,x in(('mix',m),('ai',c)):print(k,'peak',abs(x).max().round(3),'clip',int((abs(x)>=.9999).sum()),'sec',round(len(x)/sr,1),'rms',[float(round(20*np.log10(r(x[int(p*sr):int(q*sr)])),1)) for p,q in((0,6.4),(6.4,19.2),(19.2,25.6),(25.6,51.2))])
