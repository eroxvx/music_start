import sys,numpy as np,soundfile as sf
O='/tmp/claude-0/s/231147824253/scratchpad/aimai2/';i=sys.argv[1]
x,s=sf.read(O+f'take{i}.wav');v,q=sf.read(O+f'voc{i}.wav');sf.write(O+f'aimai_take{i}.mp3',x,s,format='MP3')
d=lambda a:round(float(10*np.log10((a**2).mean()+1e-12)))
L=int(len(x)/s)
print('take',i,'sec',round(len(x)/s,1),'clip',int((abs(x)>=.9999).sum()),'\n mix dB/10s',[d(x[t*s:(t+10)*s]) for t in range(0,L-4,10)],'\n voc dB/10s',[d(v[t*q:(t+10)*q]) for t in range(0,L-4,10)])
