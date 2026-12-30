import sys,torch,numpy as np,soundfile as sf
from scipy.signal import resample_poly
from bs_roformer import MelBandRoformer
torch.set_num_threads(4)
m=MelBandRoformer(dim=384,depth=6,stereo=True,num_stems=1,time_transformer_depth=1,freq_transformer_depth=1,num_bands=60,dim_head=64,heads=8,attn_dropout=0,ff_dropout=0,flash_attn=True,dim_freqs_in=1025,sample_rate=44100,stft_n_fft=2048,stft_hop_length=441,stft_win_length=2048,stft_normalized=False,mask_estimator_depth=2)
sd=torch.load('/home/user/ace-step/run/sep/mel.ckpt',map_location='cpu',weights_only=True);sd=sd.get('state_dict',sd)
print(m.load_state_dict(sd,strict=False));m.eval()
if len(sys.argv)>2:
  x,sr=sf.read(sys.argv[1],dtype='float32')
  if sr==48000:x=resample_poly(x,147,160).astype('float32')
  n=len(x);C=352800;H=C//2;X=np.pad(x,((H,C+H),(0,0)));o=np.zeros_like(X);w=np.hanning(C)[:,None].astype('float32');W=np.zeros((len(X),1),'float32')
  with torch.inference_mode():
    for i in range(0,len(X)-C+1,H):
      y=m(torch.from_numpy(X[i:i+C].T.copy())[None]);y=y.reshape(2,-1).numpy().T
      o[i:i+len(y)]+=y*w[:len(y)];W[i:i+C]+=w;print(i,flush=True)
  sf.write(sys.argv[2],(o/np.maximum(W,1e-3))[H:H+n],44100,subtype='FLOAT')
